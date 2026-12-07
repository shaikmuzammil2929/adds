import { Router } from 'express';
import { prisma } from '../lib/prisma';
import { authenticate } from '../middleware/auth';

const router = Router();

router.get('/me', authenticate, async (req, res) => {
  const userId = req.user!.id;
  const now = new Date();
  const currentMonthKey = `${now.getUTCFullYear()}-${String(now.getUTCMonth() + 1).padStart(2, '0')}`;

  const [profile, videos, statements, minFollowersRow, minWatchHoursRow, rpmRow] = await Promise.all([
    prisma.creatorProfile.findUnique({ where: { userId } }),
    prisma.video.findMany({ where: { creatorId: userId } }),
    prisma.monthlyCreatorStatement.findMany({
      where: { userId },
      orderBy: { monthKey: 'desc' },
    }),
    prisma.appSetting.findUnique({ where: { key: 'monetization_min_followers' } }),
    prisma.appSetting.findUnique({ where: { key: 'monetization_min_watch_hours' } }),
    prisma.appSetting.findUnique({ where: { key: 'monetization_rpm_inr' } }),
  ]);

  const minFollowers = Number(minFollowersRow?.value || 1000);
  const minWatchHours = Number(minWatchHoursRow?.value || 1000);
  const rpmInr = Number(rpmRow?.value || 25);

  const followers = profile?.followersCount || 0;
  const watchHours = Math.round(((profile?.totalWatchMinutes || 0) / 60) * 10) / 10;
  const isEligible = followers >= minFollowers && watchHours >= minWatchHours;

  const currentMonthRawViews = videos.reduce((s, v) => s + v.rawViews, 0);
  const currentMonthEligibleViews = videos.reduce((s, v) => s + v.verifiedViews, 0);
  const estimatedEarnings = isEligible
    ? Math.round(((currentMonthEligibleViews / 1000) * rpmInr) * 100) / 100
    : 0;

  res.json({
    eligibility: {
      followers,
      minFollowers,
      watchHours,
      minWatchHours,
      status: isEligible ? (profile?.monetizationStatus === 'APPROVED' ? 'APPROVED' : 'ELIGIBLE') : 'NOT_ELIGIBLE',
    },
    currentMonth: {
      monthKey: currentMonthKey,
      totalViews: currentMonthRawViews,
      eligibleViews: currentMonthEligibleViews,
      watchHours,
      rpmInr,
      estimatedEarnings,
    },
    history: statements,
  });
});

export default router;
