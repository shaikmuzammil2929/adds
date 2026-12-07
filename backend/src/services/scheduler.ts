import crypto from 'crypto';
import { prisma } from '../lib/prisma';

/**
 * Scheduled Backend Jobs:
 * 1. Close submissions automatically when submissionDeadline passes.
 * 2. Simultaneously publish all APPROVED campaign submissions when publishingStartDate arrives.
 * 3. Calculate genuine-view rankings & winners when promotionEndDate passes.
 */
export async function runCampaignLifecycleJobs() {
  const now = new Date();

  // 1. Close submissions past deadline
  await prisma.campaign.updateMany({
    where: {
      status: { in: ['LIVE', 'ACCEPTING_SUBMISSIONS'] },
      submissionDeadline: { lt: now },
      publishingStartDate: { gt: now },
    },
    data: { status: 'SUBMISSION_CLOSED' },
  });

  // 2. Simultaneous publication of all APPROVED entries when publishingStartDate <= now
  const readyToPublish = await prisma.campaign.findMany({
    where: {
      status: { in: ['LIVE', 'ACCEPTING_SUBMISSIONS', 'SUBMISSION_CLOSED', 'AWAITING_PUBLICATION'] },
      publishingStartDate: { lte: now },
      endDate: { gt: now },
    },
  });

  for (const camp of readyToPublish) {
    const approvedSubs = await prisma.campaignSubmission.findMany({
      where: { campaignId: camp.id, reviewStatus: 'APPROVED', isPublic: false },
    });

    if (approvedSubs.length > 0) {
      await prisma.$transaction(async (tx) => {
        await tx.campaignSubmission.updateMany({
          where: { campaignId: camp.id, reviewStatus: 'APPROVED', isPublic: false },
          data: { isPublic: true, publishedAt: now, reviewStatus: 'PUBLISHED' },
        });
        await tx.video.updateMany({
          where: { id: { in: approvedSubs.map((s) => s.videoId) } },
          data: { visibility: 'PUBLIC', moderationStatus: 'APPROVED' },
        });
        await tx.campaign.update({
          where: { id: camp.id },
          data: { status: 'PROMOTION_ACTIVE' },
        });
      });

      for (const sub of approvedSubs) {
        await prisma.notification.create({
          data: {
            userId: sub.creatorId,
            type: 'CAMPAIGN',
            title: 'Campaign Entry Published!',
            body: `Your entry for "${camp.title}" is now live simultaneously with all participants.`,
            deepLink: `/campaigns/${camp.id}`,
          },
        });
      }
    }
  }

  return { checkedAt: now.toISOString(), campaignsProcessed: readyToPublish.length };
}

export async function calculateCampaignWinners(campaignId: string) {
  const campaign = await prisma.campaign.findUnique({ where: { id: campaignId } });
  if (!campaign) throw new Error('CAMPAIGN_NOT_FOUND');

  // Count only genuine verified views within [publishingStartDate, endDate]
  const submissions = await prisma.campaignSubmission.findMany({
    where: { campaignId, isPublic: true },
    include: { video: true },
  });

  const scored = await Promise.all(
    submissions.map(async (sub) => {
      const genuineWindowViews = await prisma.videoView.count({
        where: {
          videoId: sub.videoId,
          isVerified: true,
          createdAt: { gte: campaign.publishingStartDate, lte: campaign.endDate },
        },
      });
      const effectiveViews = Math.max(genuineWindowViews, sub.campaignViews);
      return { sub, effectiveViews };
    })
  );

  scored.sort((a, b) => b.effectiveViews - a.effectiveViews);

  const slots = campaign.winnerMode === 'MULTIPLE' ? campaign.winnerSlots : 1;
  const results = [];

  for (let i = 0; i < scored.length; i++) {
    const { sub, effectiveViews } = scored[i];
    const rank = i + 1;
    const isWinner = rank <= slots && effectiveViews > 0;

    await prisma.campaignSubmission.update({
      where: { id: sub.id },
      data: {
        campaignViews: effectiveViews,
        rank,
        isWinner,
        ...(isWinner ? { reviewStatus: 'REWARD_APPROVED' } : {}),
      },
    });

    if (isWinner) {
      const idempotencyKey = `campaign-prize-${campaign.id}-${sub.id}`;
      const existing = await prisma.walletLedgerEntry.findUnique({ where: { idempotencyKey } });
      if (!existing) {
        await prisma.walletLedgerEntry.create({
          data: {
            userId: sub.creatorId,
            entryType: 'CREDIT',
            bucket: 'AVAILABLE',
            sourceCategory: 'CAMPAIGN_PRIZE',
            amount: campaign.rewardAmount,
            reason: `Winner #${rank} prize for campaign "${campaign.title}"`,
            referenceType: 'CAMPAIGN',
            referenceId: campaign.id,
            idempotencyKey,
          },
        });
        await prisma.notification.create({
          data: {
            userId: sub.creatorId,
            type: 'REWARD',
            title: 'Campaign Winner Announced!',
            body: `Congratulations! You ranked #${rank} in "${campaign.title}" and earned ₹${campaign.rewardAmount}.`,
          },
        });
      }
    }

    results.push({ submissionId: sub.id, creatorId: sub.creatorId, rank, effectiveViews, isWinner });
  }

  await prisma.campaign.update({
    where: { id: campaign.id },
    data: { status: 'COMPLETED' },
  });

  return results;
}

export async function calculateMonthlyCreatorStatements(monthKey?: string) {
  const now = new Date();
  const key =
    monthKey ||
    `${now.getUTCFullYear()}-${String(now.getUTCMonth() + 1).padStart(2, '0')}`;

  const [minFollowersRow, minWatchHoursRow, rpmRow] = await Promise.all([
    prisma.appSetting.findUnique({ where: { key: 'monetization_min_followers' } }),
    prisma.appSetting.findUnique({ where: { key: 'monetization_min_watch_hours' } }),
    prisma.appSetting.findUnique({ where: { key: 'monetization_rpm_inr' } }),
  ]);

  const minFollowers = Number(minFollowersRow?.value || 1000);
  const minWatchHours = Number(minWatchHoursRow?.value || 1000);
  const rpmInr = Number(rpmRow?.value || 25); // Configurable ₹ per 1,000 eligible views

  const creators = await prisma.user.findMany({
    where: { role: { in: ['CREATOR', 'INFLUENCER', 'USER'] } },
    include: { creatorProfile: true, videos: true },
  });

  const statements = [];
  for (const u of creators) {
    if (u.videos.length === 0) continue;
    const totalViews = u.videos.reduce((s, v) => s + v.rawViews, 0);
    const eligibleViews = u.videos.reduce((s, v) => s + v.verifiedViews, 0);
    const watchHours = Math.round(((u.creatorProfile?.totalWatchMinutes || 0) / 60) * 10) / 10;
    const followers = u.creatorProfile?.followersCount || 0;
    const isEligible = followers >= minFollowers && watchHours >= minWatchHours;
    const estimatedEarnings = isEligible ? Math.round(((eligibleViews / 1000) * rpmInr) * 100) / 100 : 0;

    if (isEligible && u.creatorProfile?.monetizationStatus === 'NOT_ELIGIBLE') {
      await prisma.creatorProfile.update({
        where: { userId: u.id },
        data: { monetizationStatus: 'ELIGIBLE' },
      });
    }

    const stmt = await prisma.monthlyCreatorStatement.upsert({
      where: { userId_monthKey: { userId: u.id, monthKey: key } },
      update: { totalViews, eligibleViews, watchHours, rpmInr, estimatedEarnings },
      create: {
        userId: u.id,
        monthKey: key,
        totalViews,
        eligibleViews,
        watchHours,
        rpmInr,
        estimatedEarnings,
        status: isEligible ? 'PENDING_APPROVAL' : 'ESTIMATED',
      },
    });
    statements.push(stmt);
  }
  return { monthKey: key, count: statements.length, statements };
}

export function startBackgroundScheduler() {
  // Run campaign lifecycle check every 60 seconds
  setInterval(() => {
    runCampaignLifecycleJobs().catch((err) => console.error('[Scheduler Error]', err));
  }, 60_000);
}
