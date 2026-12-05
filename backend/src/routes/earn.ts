import { Router } from 'express';
import { prisma } from '../lib/prisma';
import { authenticate, optionalAuth } from '../middleware/auth';

const router = Router();

router.get('/challenges', optionalAuth, async (req, res) => {
  const challenges = await prisma.challenge.findMany({
    where: { status: 'ACTIVE' },
    include: { _count: { select: { entries: true } } },
    orderBy: { createdAt: 'desc' },
  });
  res.json({ items: challenges });
});

router.get('/challenges/:id', optionalAuth, async (req, res) => {
  const challenge = await prisma.challenge.findUnique({
    where: { id: String(req.params.id) },
    include: { _count: { select: { entries: true } } },
  });
  if (!challenge) return res.status(404).json({ error: 'NOT_FOUND' });

  let participation = null;
  if (req.user) {
    participation = await prisma.challengeParticipation.findUnique({
      where: { challengeId_creatorId: { challengeId: challenge.id, creatorId: req.user.id } },
      include: { video: true },
    });
  }
  return res.json({ ...challenge, participation });
});

router.post('/challenges/:id/participate', authenticate, async (req, res) => {
  const { videoId } = req.body as { videoId?: string };
  const challenge = await prisma.challenge.findUnique({ where: { id: String(req.params.id) } });
  if (!challenge || challenge.status !== 'ACTIVE') {
    return res.status(400).json({ error: 'CHALLENGE_NOT_ACTIVE' });
  }

  const entry = await prisma.challengeParticipation.upsert({
    where: { challengeId_creatorId: { challengeId: challenge.id, creatorId: req.user!.id } },
    update: { ...(videoId ? { videoId } : {}) },
    create: {
      challengeId: challenge.id,
      creatorId: req.user!.id,
      videoId: videoId || null,
      rewardState: 'IN_PROGRESS',
    },
  });
  return res.status(201).json(entry);
});

router.get('/creator/studio', authenticate, async (req, res) => {
  const [videos, submissions, challengeEntries, rewards, profile] = await Promise.all([
    prisma.video.findMany({ where: { creatorId: req.user!.id }, orderBy: { createdAt: 'desc' } }),
    prisma.campaignSubmission.findMany({
      where: { creatorId: req.user!.id },
      include: { campaign: { select: { id: true, title: true, rewardAmount: true, verifiedViewTarget: true } }, video: true },
      orderBy: { submittedAt: 'desc' },
    }),
    prisma.challengeParticipation.findMany({
      where: { creatorId: req.user!.id },
      include: { challenge: true, video: true },
    }),
    prisma.reward.findMany({ where: { userId: req.user!.id }, orderBy: { createdAt: 'desc' } }),
    prisma.creatorProfile.findUnique({ where: { userId: req.user!.id } }),
  ]);

  const totalRawViews = videos.reduce((acc, v) => acc + v.rawViews, 0);
  const totalVerifiedViews = videos.reduce((acc, v) => acc + v.verifiedViews, 0);
  const totalLikes = videos.reduce((acc, v) => acc + v.likesCount, 0);
  const totalShares = videos.reduce((acc, v) => acc + v.sharesCount, 0);

  res.json({
    overview: {
      totalVideos: videos.length,
      totalRawViews,
      totalVerifiedViews,
      totalLikes,
      totalShares,
      totalWatchMinutes: profile?.totalWatchMinutes || 0,
      followersCount: profile?.followersCount || 0,
      verificationStatus: profile?.verificationStatus || 'UNVERIFIED',
    },
    videos,
    submissions,
    challengeEntries,
    rewards,
  });
});

export default router;
