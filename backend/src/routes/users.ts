import { Router } from 'express';
import { prisma } from '../lib/prisma';
import { authenticate, optionalAuth } from '../middleware/auth';

const router = Router();

export const AVAILABLE_CATEGORIES = [
  'Business Owner', 'Influencer', 'Content Creator', 'Dancer', 'Singer', 'Actor',
  'Film Director', 'Film Producer', 'Writer / Screenwriter', 'Music Director / Musician',
  'Photographer', 'Videographer', 'Video Editor', 'Model', 'Artist', 'Comedian',
  'Chef / Food Creator', 'Tech Reviewer', 'Educator', 'Event Organizer', 'Student',
  'General User', 'Service Provider', 'Other',
];

router.get('/categories', (_req, res) => {
  res.json({ categories: AVAILABLE_CATEGORIES });
});

router.get('/me', authenticate, async (req, res) => {
  const user = await prisma.user.findUnique({
    where: { id: req.user!.id },
    include: {
      categories: true,
      creatorProfile: true,
      _count: { select: { videos: true, followers: true, following: true, savedVideos: true } },
    },
  });
  if (!user) return res.status(404).json({ error: 'NOT_FOUND' });

  const { passwordHash: _pw, ...safeUser } = user;
  return res.json({
    ...safeUser,
    categories: user.categories.map((c) => c.category),
  });
});

router.patch('/me', authenticate, async (req, res) => {
  const { displayName, bio, avatarUrl, language, locationCity, categories, privacySettings } = req.body as {
    displayName?: string;
    bio?: string;
    avatarUrl?: string;
    language?: string;
    locationCity?: string;
    categories?: string[];
    privacySettings?: Record<string, unknown>;
  };

  const updated = await prisma.user.update({
    where: { id: req.user!.id },
    data: {
      ...(displayName !== undefined ? { displayName } : {}),
      ...(bio !== undefined ? { bio } : {}),
      ...(avatarUrl !== undefined ? { avatarUrl } : {}),
      ...(language !== undefined ? { language } : {}),
      ...(locationCity !== undefined ? { locationCity } : {}),
      ...(privacySettings !== undefined ? { privacySettings: JSON.stringify(privacySettings) } : {}),
    },
  });

  if (Array.isArray(categories) && categories.length > 0) {
    await prisma.userCategory.deleteMany({ where: { userId: req.user!.id } });
    await prisma.userCategory.createMany({
      data: categories.map((category) => ({ userId: req.user!.id, category })),
    });
  }

  const cats = await prisma.userCategory.findMany({ where: { userId: req.user!.id } });
  const { passwordHash: _pw, ...safeUser } = updated;
  return res.json({ ...safeUser, categories: cats.map((c) => c.category) });
});

router.post('/me/delete-request', authenticate, async (req, res) => {
  await prisma.user.update({
    where: { id: req.user!.id },
    data: { status: 'DELETION_REQUESTED' },
  });
  return res.json({ status: 'DELETION_REQUESTED', message: 'Your account deletion request has been logged.' });
});

router.get('/:id', optionalAuth, async (req, res) => {
  const user = await prisma.user.findUnique({
    where: { id: String(req.params.id) },
    include: {
      categories: true,
      creatorProfile: true,
      videos: {
        where: { moderationStatus: 'APPROVED', visibility: 'PUBLIC' },
        orderBy: { createdAt: 'desc' },
        take: 24,
      },
      _count: { select: { videos: true, followers: true, following: true } },
    },
  });
  if (!user) return res.status(404).json({ error: 'NOT_FOUND' });

  let isFollowing = false;
  if (req.user) {
    const follow = await prisma.follow.findUnique({
      where: { followerId_followingId: { followerId: req.user.id, followingId: user.id } },
    });
    isFollowing = Boolean(follow);
  }

  return res.json({
    id: user.id,
    username: user.username,
    displayName: user.displayName,
    avatarUrl: user.avatarUrl,
    bio: user.bio,
    isVerified: user.isVerified,
    categories: user.categories.map((c) => c.category),
    counts: user._count,
    isFollowing,
    videos: user.videos,
  });
});

router.post('/:id/follow', authenticate, async (req, res) => {
  const targetId = String(req.params.id);
  if (targetId === req.user!.id) {
    return res.status(400).json({ error: 'SELF_FOLLOW_NOT_ALLOWED' });
  }
  const existing = await prisma.follow.findUnique({
    where: { followerId_followingId: { followerId: req.user!.id, followingId: targetId } },
  });

  if (existing) {
    await prisma.follow.delete({ where: { id: existing.id } });
    return res.json({ following: false });
  }

  await prisma.follow.create({
    data: { followerId: req.user!.id, followingId: targetId },
  });
  await prisma.notification.create({
    data: {
      userId: targetId,
      type: 'FOLLOW',
      title: 'New Follower',
      body: `@${req.user!.username} started following you`,
      deepLink: `/profile/${req.user!.id}`,
    },
  });
  return res.json({ following: true });
});

export default router;
