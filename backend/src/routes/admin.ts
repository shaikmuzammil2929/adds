import { Router } from 'express';
import crypto from 'crypto';
import { prisma } from '../lib/prisma';
import { authenticate, requireRole, writeAuditLog } from '../middleware/auth';
import { getProviderStatuses } from '../adapters/providers';
import {
  calculateCampaignWinners,
  calculateMonthlyCreatorStatements,
  runCampaignLifecycleJobs,
} from '../services/scheduler';

const router = Router();

router.use(authenticate, requireRole('ADMIN', 'MODERATOR', 'FINANCE_ADMIN'));

// 1. Dashboard Overview
router.get('/dashboard', async (_req, res) => {
  const [
    totalUsers, activeUsers, creators, influencers,
    verifiedBusinesses, pendingBusinesses,
    totalVideos, pendingVideos,
    activeCampaigns, paymentsAgg, payoutsPending,
    openModerationCases, localListings, coinLedgerAgg, reserves,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.user.count({ where: { status: 'ACTIVE' } }),
    prisma.user.count({ where: { role: 'CREATOR' } }),
    prisma.user.count({ where: { role: 'INFLUENCER' } }),
    prisma.business.count({ where: { verificationStatus: 'APPROVED' } }),
    prisma.business.count({ where: { verificationStatus: { in: ['SUBMITTED', 'UNDER_REVIEW'] } } }),
    prisma.video.count(),
    prisma.video.count({ where: { moderationStatus: 'PENDING' } }),
    prisma.campaign.count({ where: { status: 'LIVE' } }),
    prisma.payment.aggregate({ where: { status: 'PAID' }, _sum: { amount: true } }),
    prisma.payoutRequest.count({ where: { status: { in: ['REQUESTED', 'UNDER_REVIEW'] } } }),
    prisma.moderationCase.count({ where: { status: { in: ['OPEN', 'UNDER_REVIEW'] } } }),
    prisma.localListing.count({ where: { status: 'ACTIVE' } }),
    prisma.coinLedger.aggregate({ where: { status: 'APPROVED' }, _sum: { coinDelta: true } }),
    prisma.rewardReserve.findMany(),
  ]);

  res.json({
    metrics: {
      totalUsers,
      activeUsers,
      creators,
      influencers,
      verifiedBusinesses,
      pendingBusinesses,
      totalVideos,
      pendingVideos,
      activeCampaigns,
      campaignRevenueInr: paymentsAgg._sum.amount || 0,
      payoutRequestsPending: payoutsPending,
      openModerationCases,
      localListings,
      approvedCoinsLiabilityCount: coinLedgerAgg._sum.coinDelta || 0,
      rewardReserveInr: reserves.reduce((s, r) => s + (r.fundedAmountInr - r.paidInr), 0),
    },
    providers: getProviderStatuses(),
  });
});

// 2. User Management & 3. Creator Management
router.get('/users', async (req, res) => {
  const q = (req.query.q as string) || '';
  const role = req.query.role as string | undefined;
  const status = req.query.status as string | undefined;

  const users = await prisma.user.findMany({
    where: {
      ...(role && role !== 'ALL' ? { role } : {}),
      ...(status && status !== 'ALL' ? { status } : {}),
      ...(q ? { OR: [{ username: { contains: q } }, { displayName: { contains: q } }, { email: { contains: q } }] } : {}),
    },
    include: { categories: true, creatorProfile: true },
    orderBy: { createdAt: 'desc' },
    take: 100,
  });

  res.json({
    items: users.map(({ passwordHash: _pw, ...u }) => ({
      ...u,
      categories: u.categories.map((c) => c.category),
    })),
  });
});

router.patch('/users/:id/status', requireRole('ADMIN', 'MODERATOR'), async (req, res) => {
  const { status, isVerified, reason } = req.body as { status?: string; isVerified?: boolean; reason?: string };
  const before = await prisma.user.findUnique({ where: { id: String(req.params.id) } });
  if (!before) return res.status(404).json({ error: 'NOT_FOUND' });

  const updated = await prisma.user.update({
    where: { id: String(req.params.id) },
    data: {
      ...(status ? { status } : {}),
      ...(isVerified !== undefined ? { isVerified } : {}),
    },
  });

  await writeAuditLog({
    actorId: req.user!.id,
    action: 'USER_STATUS_UPDATED',
    entity: 'User',
    entityId: updated.id,
    beforeState: { status: before.status, isVerified: before.isVerified },
    afterState: { status: updated.status, isVerified: updated.isVerified },
    reason,
  });

  res.json(updated);
});

// 4. Business Management
router.get('/businesses', async (req, res) => {
  const status = req.query.status as string | undefined;
  const items = await prisma.business.findMany({
    where: { ...(status && status !== 'ALL' ? { verificationStatus: status } : {}) },
    include: {
      owner: { select: { id: true, username: true, displayName: true, email: true } },
      documents: true,
      _count: { select: { campaigns: true, listings: true } },
    },
    orderBy: { createdAt: 'desc' },
  });
  res.json({ items });
});

router.patch('/businesses/:id/verify', requireRole('ADMIN'), async (req, res) => {
  const { verificationStatus, notes } = req.body as { verificationStatus: string; notes?: string };
  const before = await prisma.business.findUnique({ where: { id: String(req.params.id) } });
  if (!before) return res.status(404).json({ error: 'NOT_FOUND' });

  const updated = await prisma.business.update({
    where: { id: String(req.params.id) },
    data: { verificationStatus, verificationNotes: notes || null },
  });

  await writeAuditLog({
    actorId: req.user!.id,
    action: 'BUSINESS_VERIFICATION_UPDATED',
    entity: 'Business',
    entityId: updated.id,
    beforeState: { verificationStatus: before.verificationStatus },
    afterState: { verificationStatus: updated.verificationStatus },
    reason: notes,
  });

  await prisma.notification.create({
    data: {
      userId: updated.ownerUserId,
      type: 'SYSTEM',
      title: `Business Verification: ${verificationStatus}`,
      body: notes || `Your business "${updated.brandName}" status is now ${verificationStatus}.`,
    },
  });

  res.json(updated);
});

// 5. Video & Moderation Management
router.get('/videos', async (req, res) => {
  const status = req.query.status as string | undefined;
  const items = await prisma.video.findMany({
    where: { ...(status && status !== 'ALL' ? { moderationStatus: status } : {}) },
    include: { creator: { select: { id: true, username: true, displayName: true } } },
    orderBy: { createdAt: 'desc' },
    take: 100,
  });
  res.json({ items });
});

router.patch('/videos/:id/moderation', requireRole('ADMIN', 'MODERATOR'), async (req, res) => {
  const { moderationStatus, reason } = req.body as { moderationStatus: string; reason?: string };
  const before = await prisma.video.findUnique({ where: { id: String(req.params.id) } });
  if (!before) return res.status(404).json({ error: 'NOT_FOUND' });

  const updated = await prisma.video.update({
    where: { id: String(req.params.id) },
    data: { moderationStatus },
  });

  await writeAuditLog({
    actorId: req.user!.id,
    action: 'VIDEO_MODERATION_UPDATED',
    entity: 'Video',
    entityId: updated.id,
    beforeState: { moderationStatus: before.moderationStatus },
    afterState: { moderationStatus: updated.moderationStatus },
    reason,
  });

  res.json(updated);
});

router.get('/moderation', async (_req, res) => {
  const cases = await prisma.moderationCase.findMany({ orderBy: { createdAt: 'desc' }, take: 100 });
  res.json({ items: cases });
});

router.patch('/moderation/:id', requireRole('ADMIN', 'MODERATOR'), async (req, res) => {
  const { status, actionTaken, notes } = req.body as { status: string; actionTaken?: string; notes?: string };
  const updated = await prisma.moderationCase.update({
    where: { id: String(req.params.id) },
    data: { status, actionTaken, notes, reviewerId: req.user!.id },
  });
  await writeAuditLog({
    actorId: req.user!.id,
    action: 'MODERATION_CASE_RESOLVED',
    entity: 'ModerationCase',
    entityId: updated.id,
    afterState: { status, actionTaken },
    reason: notes,
  });
  res.json(updated);
});

// 6. Campaign Management
router.get('/campaigns', async (req, res) => {
  const status = req.query.status as string | undefined;
  const items = await prisma.campaign.findMany({
    where: { ...(status && status !== 'ALL' ? { status } : {}) },
    include: {
      business: { select: { id: true, brandName: true } },
      _count: { select: { participations: true, submissions: true } },
    },
    orderBy: { createdAt: 'desc' },
  });
  res.json({ items });
});

router.patch('/campaigns/:id/status', requireRole('ADMIN'), async (req, res) => {
  const { status, reason } = req.body as { status: string; reason?: string };
  const before = await prisma.campaign.findUnique({ where: { id: String(req.params.id) } });
  if (!before) return res.status(404).json({ error: 'NOT_FOUND' });

  if (status === 'LIVE' && before.amountFunded < before.maxLiability) {
    return res.status(400).json({
      error: 'UNDERFUNDED_CAMPAIGN_BLOCKED',
      message: `Cannot publish underfunded campaign. Funded ₹${before.amountFunded} < Max Liability ₹${before.maxLiability}.`,
    });
  }

  const updated = await prisma.campaign.update({ where: { id: String(req.params.id) }, data: { status } });
  await writeAuditLog({
    actorId: req.user!.id,
    action: 'CAMPAIGN_STATUS_UPDATED',
    entity: 'Campaign',
    entityId: updated.id,
    beforeState: { status: before.status },
    afterState: { status: updated.status },
    reason,
  });
  res.json(updated);
});

// 7. Earn Tab Challenge Management
router.get('/challenges', async (_req, res) => {
  const items = await prisma.challenge.findMany({
    include: { _count: { select: { entries: true } } },
    orderBy: { createdAt: 'desc' },
  });
  res.json({ items });
});

router.post('/challenges', requireRole('ADMIN'), async (req, res) => {
  const { title, description, referenceVideoUrl, rewardAmount, verifiedViewTarget, winnerSlots, fundingSource, startDate, endDate } = req.body;
  if (!title || !rewardAmount || !verifiedViewTarget) {
    return res.status(400).json({ error: 'VALIDATION_ERROR' });
  }
  const item = await prisma.challenge.create({
    data: {
      title,
      description: description || title,
      referenceVideoUrl: referenceVideoUrl || null,
      rewardAmount: Number(rewardAmount),
      verifiedViewTarget: Number(verifiedViewTarget),
      winnerSlots: Number(winnerSlots || 5),
      fundingSource: fundingSource || 'TICKETFREE_POOL',
      startDate: startDate ? new Date(startDate) : new Date(),
      endDate: endDate ? new Date(endDate) : new Date(Date.now() + 15 * 86400000),
      status: 'ACTIVE',
    },
  });
  await writeAuditLog({
    actorId: req.user!.id,
    action: 'EARN_CHALLENGE_CREATED',
    entity: 'Challenge',
    entityId: item.id,
    afterState: item,
  });
  res.status(201).json(item);
});

// 8. Business Advertising (Managed Ads & AI Studio)
router.get('/advertising', async (_req, res) => {
  const [managedRequests, aiJobs] = await Promise.all([
    prisma.managedAdRequest.findMany({ include: { business: { select: { brandName: true } } }, orderBy: { createdAt: 'desc' } }),
    prisma.aIStudioJob.findMany({ include: { business: { select: { brandName: true } } }, orderBy: { createdAt: 'desc' } }),
  ]);
  res.json({ managedRequests, aiJobs });
});

router.patch('/advertising/managed/:id', requireRole('ADMIN'), async (req, res) => {
  const { productionState, quotationInr, paymentState } = req.body;
  const updated = await prisma.managedAdRequest.update({
    where: { id: String(req.params.id) },
    data: {
      ...(productionState ? { productionState } : {}),
      ...(quotationInr !== undefined ? { quotationInr: Number(quotationInr) } : {}),
      ...(paymentState ? { paymentState } : {}),
    },
  });
  res.json(updated);
});

// 9. Local Marketplace Management
router.get('/local-listings', async (_req, res) => {
  const items = await prisma.localListing.findMany({
    include: { business: { select: { id: true, brandName: true, city: true, verificationStatus: true } } },
    orderBy: { updatedAt: 'desc' },
  });
  res.json({ items });
});

router.patch('/local-listings/:id/status', requireRole('ADMIN', 'MODERATOR'), async (req, res) => {
  const { status } = req.body as { status: string };
  const updated = await prisma.localListing.update({ where: { id: String(req.params.id) }, data: { status } });
  res.json(updated);
});

// 10. Coin Management
router.get('/coins', async (_req, res) => {
  const [config, reserves, ledger] = await Promise.all([
    prisma.coinConfig.findFirst(),
    prisma.rewardReserve.findMany(),
    prisma.coinLedger.findMany({
      include: { user: { select: { username: true, displayName: true } } },
      orderBy: { createdAt: 'desc' },
      take: 100,
    }),
  ]);
  res.json({ config, reserves, ledger });
});

router.patch('/coins/config', requireRole('ADMIN', 'FINANCE_ADMIN'), async (req, res) => {
  const existing = await prisma.coinConfig.findFirst();
  if (!existing) return res.status(404).json({ error: 'CONFIG_MISSING' });

  const { enabled, cashRedemptionEnabled, conversionRateInr, redemptionThresholdCoins, redemptionCashInr, coinsPerDailyAd, coinsPerReferral, termsVersion, reason } = req.body;
  const updated = await prisma.coinConfig.update({
    where: { id: existing.id },
    data: {
      ...(enabled !== undefined ? { enabled } : {}),
      ...(cashRedemptionEnabled !== undefined ? { cashRedemptionEnabled } : {}),
      ...(conversionRateInr !== undefined ? { conversionRateInr: Number(conversionRateInr) } : {}),
      ...(redemptionThresholdCoins !== undefined ? { redemptionThresholdCoins: Number(redemptionThresholdCoins) } : {}),
      ...(redemptionCashInr !== undefined ? { redemptionCashInr: Number(redemptionCashInr) } : {}),
      ...(coinsPerDailyAd !== undefined ? { coinsPerDailyAd: Number(coinsPerDailyAd) } : {}),
      ...(coinsPerReferral !== undefined ? { coinsPerReferral: Number(coinsPerReferral) } : {}),
      ...(termsVersion ? { termsVersion } : {}),
    },
  });

  await writeAuditLog({
    actorId: req.user!.id,
    action: 'COIN_CONFIG_UPDATED',
    entity: 'CoinConfig',
    entityId: updated.id,
    beforeState: existing,
    afterState: updated,
    reason: reason || 'Admin coin policy update',
  });
  res.json(updated);
});

// 11. Referral Management
router.get('/referrals', async (_req, res) => {
  const items = await prisma.referralAttribution.findMany({
    include: {
      referralCode: { include: { referrer: { select: { id: true, username: true, displayName: true } } } },
    },
    orderBy: { createdAt: 'desc' },
    take: 100,
  });
  res.json({ items });
});

// 12. Wallet & Finance (Payouts & Reconciliation)
router.get('/finance', requireRole('ADMIN', 'FINANCE_ADMIN'), async (_req, res) => {
  const [payouts, payments, walletEntries] = await Promise.all([
    prisma.payoutRequest.findMany({
      include: { user: { select: { id: true, username: true, displayName: true } } },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.payment.findMany({
      include: { business: { select: { id: true, brandName: true } } },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.walletLedgerEntry.findMany({ orderBy: { createdAt: 'desc' }, take: 100 }),
  ]);
  res.json({ payouts, payments, walletEntries });
});

router.patch('/finance/payouts/:id', requireRole('ADMIN', 'FINANCE_ADMIN'), async (req, res) => {
  const { status, failureReason, proofUrl } = req.body as {
    status: string;
    failureReason?: string;
    proofUrl?: string;
  };
  const payout = await prisma.payoutRequest.findUnique({ where: { id: String(req.params.id) } });
  if (!payout) return res.status(404).json({ error: 'NOT_FOUND' });

  const updated = await prisma.$transaction(async (tx) => {
    const resPayout = await tx.payoutRequest.update({
      where: { id: payout.id },
      data: {
        status,
        failureReason: failureReason || null,
        ...(proofUrl ? { proofUrl } : {}),
        reviewedBy: req.user!.id,
      },
    });

    if (status === 'PAID' && payout.sourceLedger === 'CASH') {
      await tx.walletLedgerEntry.create({
        data: {
          userId: payout.userId,
          entryType: 'DEBIT',
          bucket: 'HELD',
          amount: payout.amount,
          reason: 'Payout settled',
          referenceType: 'PAYOUT_REQUEST',
          referenceId: payout.id,
          idempotencyKey: `payout-paid-release-${payout.id}`,
        },
      });
      await tx.walletLedgerEntry.create({
        data: {
          userId: payout.userId,
          entryType: 'CREDIT',
          bucket: 'PAID',
          amount: payout.amount,
          reason: 'Payout completed',
          referenceType: 'PAYOUT_REQUEST',
          referenceId: payout.id,
          idempotencyKey: `payout-paid-credit-${payout.id}`,
        },
      });
    }
    return resPayout;
  });

  await writeAuditLog({
    actorId: req.user!.id,
    action: 'PAYOUT_STATUS_UPDATED',
    entity: 'PayoutRequest',
    entityId: updated.id,
    beforeState: { status: payout.status },
    afterState: { status: updated.status },
    reason: failureReason,
  });

  res.json(updated);
});

// 13. Creator Ecosystem
router.get('/ecosystem', async (_req, res) => {
  const items = await prisma.ecosystemListing.findMany({ orderBy: { createdAt: 'desc' } });
  res.json({ items });
});

router.post('/ecosystem', requireRole('ADMIN'), async (req, res) => {
  const { moduleType, title, subtitle, description, releasePhase, isComingSoon } = req.body;
  const item = await prisma.ecosystemListing.create({
    data: {
      moduleType,
      title,
      subtitle,
      description,
      releasePhase: releasePhase || 'PHASE_2',
      isComingSoon: isComingSoon !== undefined ? Boolean(isComingSoon) : true,
    },
  });
  res.status(201).json(item);
});

// 14. Notifications Broadcast
router.post('/notifications/broadcast', requireRole('ADMIN'), async (req, res) => {
  const { title, body, targetRole } = req.body as { title: string; body: string; targetRole?: string };
  if (!title || !body) return res.status(400).json({ error: 'VALIDATION_ERROR' });

  const users = await prisma.user.findMany({
    where: { status: 'ACTIVE', ...(targetRole && targetRole !== 'ALL' ? { role: targetRole } : {}) },
    select: { id: true },
  });

  await prisma.notification.createMany({
    data: users.map((u) => ({ userId: u.id, type: 'SYSTEM', title, body })),
  });

  await writeAuditLog({
    actorId: req.user!.id,
    action: 'NOTIFICATION_BROADCAST',
    entity: 'Notification',
    entityId: 'BROADCAST',
    afterState: { title, recipients: users.length },
  });

  res.json({ sentCount: users.length });
});

// 15. Content Taxonomy & 16. Reports CSV Export
router.get('/reports/export', requireRole('ADMIN', 'FINANCE_ADMIN'), async (_req, res) => {
  const campaigns = await prisma.campaign.findMany({ include: { business: { select: { brandName: true } } } });
  const header = 'CampaignID,Title,Business,Status,BudgetINR,FundedINR,SpentINR,RewardINR,VerifiedViewTarget\n';
  const rows = campaigns
    .map((c) => `"${c.id}","${c.title.replace(/"/g, '""')}","${c.business.brandName}","${c.status}",${c.totalBudget},${c.amountFunded},${c.amountSpent},${c.rewardAmount},${c.verifiedViewTarget}`)
    .join('\n');
  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename="ticketfree-campaigns-report.csv"');
  res.send(header + rows);
});

// 17. System Settings, Feature Flags & Audit Logs
router.get('/settings', async (_req, res) => {
  const [settings, flags, auditLogs] = await Promise.all([
    prisma.appSetting.findMany(),
    prisma.featureFlag.findMany(),
    prisma.auditLog.findMany({
      include: { actor: { select: { username: true, role: true } } },
      orderBy: { createdAt: 'desc' },
      take: 100,
    }),
  ]);
  res.json({ settings, flags, auditLogs });
});

router.patch('/settings/flag', requireRole('ADMIN'), async (req, res) => {
  const { key, enabled } = req.body as { key: string; enabled: boolean };
  const updated = await prisma.featureFlag.upsert({
    where: { key },
    update: { enabled },
    create: { key, enabled },
  });
  await writeAuditLog({
    actorId: req.user!.id,
    action: 'FEATURE_FLAG_TOGGLED',
    entity: 'FeatureFlag',
    entityId: key,
    afterState: { enabled },
  });
  res.json(updated);
});

// ==========================================================
// MODULE 1, 3, 4, 7 ADMIN CONTROLS (Ads, Simultaneous Publish, Winners, Monetization, Ad Wallet)
// ==========================================================

router.get('/ads', async (_req, res) => {
  const items = await prisma.advertisement.findMany({
    include: { business: { select: { brandName: true } } },
    orderBy: { createdAt: 'desc' },
  });
  res.json({ items });
});

router.post('/ads', requireRole('ADMIN'), async (req, res) => {
  const { title, description, mediaType, mediaUrl, thumbnailUrl, destinationUrl, placement, budgetInr, startDate, endDate } = req.body;
  if (!title || !mediaUrl || !destinationUrl) return res.status(400).json({ error: 'VALIDATION_ERROR' });

  const ad = await prisma.advertisement.create({
    data: {
      title,
      description: description || title,
      mediaType: mediaType || 'IMAGE',
      mediaUrl,
      thumbnailUrl: thumbnailUrl || null,
      destinationUrl,
      placement: placement || 'CREATOR_HUB_BAR',
      budgetInr: Number(budgetInr || 5000),
      status: 'ACTIVE',
      startDate: startDate ? new Date(startDate) : new Date(),
      endDate: endDate ? new Date(endDate) : new Date(Date.now() + 30 * 86400000),
    },
  });
  await writeAuditLog({ actorId: req.user!.id, action: 'AD_CREATED', entity: 'Advertisement', entityId: ad.id, afterState: ad });
  res.status(201).json(ad);
});

router.patch('/ads/:id', requireRole('ADMIN'), async (req, res) => {
  const { status, budgetInr, placement } = req.body;
  const updated = await prisma.advertisement.update({
    where: { id: String(req.params.id) },
    data: {
      ...(status ? { status } : {}),
      ...(budgetInr !== undefined ? { budgetInr: Number(budgetInr) } : {}),
      ...(placement ? { placement } : {}),
    },
  });
  res.json(updated);
});

router.post('/campaigns/:id/publish-submissions', requireRole('ADMIN'), async (req, res) => {
  const id = String(req.params.id);
  await prisma.campaign.update({
    where: { id },
    data: { publishingStartDate: new Date(Date.now() - 1000), status: 'AWAITING_PUBLICATION' },
  });
  const result = await runCampaignLifecycleJobs();
  await writeAuditLog({ actorId: req.user!.id, action: 'CAMPAIGN_SIMULTANEOUS_PUBLISH', entity: 'Campaign', entityId: id });
  res.json(result);
});

router.post('/campaigns/:id/calculate-winners', requireRole('ADMIN'), async (req, res) => {
  const id = String(req.params.id);
  const winners = await calculateCampaignWinners(id);
  await writeAuditLog({ actorId: req.user!.id, action: 'CAMPAIGN_WINNERS_CALCULATED', entity: 'Campaign', entityId: id, afterState: winners });
  res.json({ winners });
});

router.get('/monetization', async (_req, res) => {
  const [minF, minW, rpm, statements] = await Promise.all([
    prisma.appSetting.findUnique({ where: { key: 'monetization_min_followers' } }),
    prisma.appSetting.findUnique({ where: { key: 'monetization_min_watch_hours' } }),
    prisma.appSetting.findUnique({ where: { key: 'monetization_rpm_inr' } }),
    prisma.monthlyCreatorStatement.findMany({
      include: { user: { select: { username: true, displayName: true } } },
      orderBy: { createdAt: 'desc' },
      take: 100,
    }),
  ]);
  res.json({
    config: {
      minFollowers: Number(minF?.value || 1000),
      minWatchHours: Number(minW?.value || 1000),
      rpmInr: Number(rpm?.value || 25),
    },
    statements,
  });
});

router.patch('/monetization/config', requireRole('ADMIN', 'FINANCE_ADMIN'), async (req, res) => {
  const { minFollowers, minWatchHours, rpmInr } = req.body;
  if (minFollowers !== undefined) {
    await prisma.appSetting.upsert({
      where: { key: 'monetization_min_followers' },
      update: { value: String(minFollowers) },
      create: { key: 'monetization_min_followers', value: String(minFollowers) },
    });
  }
  if (minWatchHours !== undefined) {
    await prisma.appSetting.upsert({
      where: { key: 'monetization_min_watch_hours' },
      update: { value: String(minWatchHours) },
      create: { key: 'monetization_min_watch_hours', value: String(minWatchHours) },
    });
  }
  if (rpmInr !== undefined) {
    await prisma.appSetting.upsert({
      where: { key: 'monetization_rpm_inr' },
      update: { value: String(rpmInr) },
      create: { key: 'monetization_rpm_inr', value: String(rpmInr) },
    });
  }
  res.json({ updated: true });
});

router.post('/monetization/calculate-month', requireRole('ADMIN', 'FINANCE_ADMIN'), async (req, res) => {
  const result = await calculateMonthlyCreatorStatements(req.body?.monthKey);
  await writeAuditLog({ actorId: req.user!.id, action: 'MONTHLY_MONETIZATION_CALCULATED', entity: 'MonthlyCreatorStatement', entityId: result.monthKey });
  res.json(result);
});

router.get('/ad-wallet', requireRole('ADMIN', 'FINANCE_ADMIN'), async (_req, res) => {
  const entries = await prisma.adWalletEntry.findMany({
    include: { business: { select: { brandName: true } } },
    orderBy: { createdAt: 'desc' },
    take: 100,
  });
  res.json({ items: entries });
});

export default router;
