import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma';
import { authenticate, optionalAuth } from '../middleware/auth';
import { getSignedUploadTarget } from '../adapters/providers';
import { generatePersonalizedReelsFeed } from '../lib/recommender';

const router = Router();

router.get('/feed', optionalAuth, async (req, res) => {
  const tab = (req.query.tab as string) || 'for_you';
  const limit = Math.min(Number(req.query.limit) || 15, 50);
  const cursor = req.query.cursor as string | undefined;

  if (tab === 'for_you' && !cursor) {
    const result = await generatePersonalizedReelsFeed({
      userId: req.user?.id,
      limit,
      cursor,
    });
    return res.json(result);
  }

  let followingIds: string[] = [];
  if (tab === 'following' && req.user) {
    const follows = await prisma.follow.findMany({ where: { followerId: req.user.id } });
    followingIds = follows.map((f) => f.followingId);
  }

  const videos = await prisma.video.findMany({
    where: {
      moderationStatus: 'APPROVED',
      visibility: 'PUBLIC',
      ...(tab === 'following' && req.user ? { creatorId: { in: followingIds.length ? followingIds : ['__none__'] } } : {}),
    },
    include: {
      creator: {
        select: { id: true, username: true, displayName: true, avatarUrl: true, isVerified: true },
      },
      ...(req.user
        ? {
            likes: { where: { userId: req.user.id }, select: { id: true } },
            savedBy: { where: { userId: req.user.id }, select: { id: true } },
          }
        : {}),
    },
    orderBy: { createdAt: 'desc' },
    take: limit,
    ...(cursor ? { skip: 1, cursor: { id: cursor } } : {}),
  });

  const formatted = videos.map((v: any) => ({
    ...v,
    isLiked: Array.isArray(v.likes) && v.likes.length > 0,
    isSaved: Array.isArray(v.savedBy) && v.savedBy.length > 0,
    likes: undefined,
    savedBy: undefined,
  }));

  res.json({
    items: formatted,
    nextCursor: videos.length === limit ? videos[videos.length - 1].id : null,
  });
});

router.post('/videos/upload-init', authenticate, async (req, res) => {
  const { filename, contentType, durationSec } = req.body as {
    filename?: string;
    contentType?: string;
    durationSec?: number;
  };
  if (!filename || !contentType) {
    return res.status(400).json({ error: 'VALIDATION_ERROR', message: 'filename and contentType required' });
  }
  const setting = await prisma.appSetting.findUnique({ where: { key: 'max_video_duration_sec' } });
  const maxDuration = Number(setting?.value || 180);
  if (durationSec && durationSec > maxDuration) {
    return res.status(400).json({
      error: 'DURATION_EXCEEDED',
      message: `Maximum allowed video duration is ${maxDuration} seconds (3 minutes).`,
    });
  }
  const target = getSignedUploadTarget(filename, contentType);
  return res.json(target);
});

const createVideoSchema = z.object({
  title: z.string().min(1).max(120),
  caption: z.string().max(500).default(''),
  category: z.string().default('Entertainment'),
  mediaType: z.enum(['VIDEO', 'REEL', 'PHOTO', 'STORY']).default('REEL'),
  playbackUrl: z.string().min(1),
  thumbnailUrl: z.string().optional(),
  durationSec: z.number().int().min(1).max(180).default(15),
  hashtags: z.string().default(''),
  filterStyle: z.string().default('none'),
  soundTitle: z.string().default('Original Sound - TicketFree'),
  locationName: z.string().optional(),
  visibility: z.enum(['PUBLIC', 'FOLLOWERS', 'PRIVATE']).default('PUBLIC'),
  isSponsored: z.boolean().default(false),
  disclosureText: z.string().optional(),
  campaignId: z.string().optional(),
  challengeId: z.string().optional(),
});

router.post('/videos', authenticate, async (req, res) => {
  const parsed = createVideoSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'VALIDATION_ERROR', details: parsed.error.flatten() });
  }
  const data = parsed.data;
  const setting = await prisma.appSetting.findUnique({ where: { key: 'max_video_duration_sec' } });
  const maxDuration = Number(setting?.value || 180);
  if (data.durationSec > maxDuration) {
    return res.status(400).json({
      error: 'DURATION_EXCEEDED',
      message: `Video exceeds maximum duration of ${maxDuration} seconds.`,
    });
  }

  const video = await prisma.video.create({
    data: {
      creatorId: req.user!.id,
      title: data.title,
      caption: data.caption,
      category: data.category,
      mediaType: data.mediaType,
      playbackUrl: data.playbackUrl,
      thumbnailUrl: data.thumbnailUrl || null,
      durationSec: data.durationSec,
      hashtags: data.hashtags,
      filterStyle: data.filterStyle,
      soundTitle: data.soundTitle,
      locationName: data.locationName || null,
      visibility: data.visibility,
      isSponsored: data.isSponsored || Boolean(data.campaignId),
      disclosureText: data.isSponsored || data.campaignId ? data.disclosureText || 'Paid Promotion • TicketFree' : null,
      campaignId: data.campaignId || null,
      challengeId: data.challengeId || null,
      moderationStatus: 'APPROVED', // Auto-approved in dev; moderation queue can takedown/review
    },
  });

  return res.status(201).json(video);
});

router.get('/videos/:id', optionalAuth, async (req, res) => {
  const video = await prisma.video.findUnique({
    where: { id: String(req.params.id) },
    include: {
      creator: { select: { id: true, username: true, displayName: true, avatarUrl: true, isVerified: true } },
    },
  });
  if (!video) return res.status(404).json({ error: 'NOT_FOUND' });
  return res.json(video);
});

// Server-side view & verified-view evaluation
router.post('/videos/:id/view', optionalAuth, async (req, res) => {
  const { watchSec = 0, deviceHash } = req.body as { watchSec?: number; deviceHash?: string };
  const video = await prisma.video.findUnique({ where: { id: String(req.params.id) } });
  if (!video) return res.status(404).json({ error: 'NOT_FOUND' });

  // Verified view rule: >= 5s watch time and no duplicate within 10 mins from same viewer/device
  let isVerified = watchSec >= 5;
  if (isVerified && (req.user?.id || deviceHash)) {
    const recent = await prisma.videoView.findFirst({
      where: {
        videoId: video.id,
        isVerified: true,
        createdAt: { gt: new Date(Date.now() - 10 * 60 * 1000) },
        ...(req.user?.id ? { viewerId: req.user.id } : { deviceHash }),
      },
    });
    if (recent) isVerified = false;
  }

  await prisma.videoView.create({
    data: {
      videoId: video.id,
      viewerId: req.user?.id || null,
      deviceHash: deviceHash || null,
      watchSec,
      isVerified,
    },
  });

  const updated = await prisma.video.update({
    where: { id: video.id },
    data: {
      rawViews: { increment: 1 },
      ...(isVerified ? { verifiedViews: { increment: 1 } } : {}),
    },
  });

  return res.json({ rawViews: updated.rawViews, verifiedViews: updated.verifiedViews, isVerified });
});

router.post('/videos/:id/like', authenticate, async (req, res) => {
  const videoId = String(req.params.id);
  const existing = await prisma.videoLike.findUnique({
    where: { videoId_userId: { videoId, userId: req.user!.id } },
  });

  if (existing) {
    await prisma.videoLike.delete({ where: { id: existing.id } });
    const v = await prisma.video.update({ where: { id: videoId }, data: { likesCount: { decrement: 1 } } });
    return res.json({ liked: false, likesCount: v.likesCount });
  }

  await prisma.videoLike.create({ data: { videoId, userId: req.user!.id } });
  const v = await prisma.video.update({ where: { id: videoId }, data: { likesCount: { increment: 1 } } });

  if (v.creatorId !== req.user!.id) {
    await prisma.notification.create({
      data: {
        userId: v.creatorId,
        type: 'LIKE',
        title: 'New Like',
        body: `@${req.user!.username} liked your video "${v.title}"`,
        deepLink: `/video/${v.id}`,
      },
    });
  }
  return res.json({ liked: true, likesCount: v.likesCount });
});

router.post('/videos/:id/save', authenticate, async (req, res) => {
  const videoId = String(req.params.id);
  const existing = await prisma.savedVideo.findUnique({
    where: { videoId_userId: { videoId, userId: req.user!.id } },
  });
  if (existing) {
    await prisma.savedVideo.delete({ where: { id: existing.id } });
    return res.json({ saved: false });
  }
  await prisma.savedVideo.create({ data: { videoId, userId: req.user!.id } });
  return res.json({ saved: true });
});

router.post('/videos/:id/share', async (req, res) => {
  const v = await prisma.video.update({
    where: { id: String(req.params.id) },
    data: { sharesCount: { increment: 1 } },
  });
  return res.json({ sharesCount: v.sharesCount });
});

router.get('/videos/:id/comments', async (req, res) => {
  const comments = await prisma.comment.findMany({
    where: { videoId: String(req.params.id), isHidden: false },
    include: { user: { select: { id: true, username: true, displayName: true, avatarUrl: true, isVerified: true } } },
    orderBy: { createdAt: 'desc' },
  });
  return res.json({ items: comments });
});

router.post('/videos/:id/comments', authenticate, async (req, res) => {
  const { text } = req.body as { text?: string };
  if (!text || !text.trim()) {
    return res.status(400).json({ error: 'COMMENT_REQUIRED' });
  }
  const comment = await prisma.comment.create({
    data: { videoId: String(req.params.id), userId: req.user!.id, text: text.trim() },
    include: { user: { select: { id: true, username: true, displayName: true, avatarUrl: true, isVerified: true } } },
  });
  const v = await prisma.video.update({ where: { id: String(req.params.id) }, data: { commentsCount: { increment: 1 } } });
  if (v.creatorId !== req.user!.id) {
    await prisma.notification.create({
      data: {
        userId: v.creatorId,
        type: 'COMMENT',
        title: 'New Comment',
        body: `@${req.user!.username}: "${text.trim().slice(0, 60)}"`,
        deepLink: `/video/${v.id}`,
      },
    });
  }
  return res.status(201).json(comment);
});

router.post('/videos/:id/report', authenticate, async (req, res) => {
  const { reason } = req.body as { reason?: string };
  const c = await prisma.moderationCase.create({
    data: {
      reporterId: req.user!.id,
      targetType: 'VIDEO',
      targetId: String(req.params.id),
      reason: reason || 'Inappropriate content',
      source: 'USER_REPORT',
    },
  });
  return res.status(201).json(c);
});

router.post('/videos/:id/signal', authenticate, async (req, res) => {
  const videoId = String(req.params.id);
  const body = req.body as {
    watchedSec?: number;
    durationSec?: number;
    isCompleted?: boolean;
    rewatchCount?: number;
    isSkipped?: boolean;
    isNotInterested?: boolean;
    isReported?: boolean;
    profileVisited?: boolean;
    shared?: boolean;
  };
  const watchedSec = Math.max(0, Number(body.watchedSec || 0));
  const durationSec = Math.max(1, Number(body.durationSec || 15));
  const completionRate = Math.min(1, watchedSec / durationSec);

  const existing = await prisma.userReelSignal.findUnique({
    where: { userId_videoId: { userId: req.user!.id, videoId } },
  });

  const signal = await prisma.userReelSignal.upsert({
    where: { userId_videoId: { userId: req.user!.id, videoId } },
    update: {
      watchedSec: Math.max(existing?.watchedSec || 0, watchedSec),
      completionRate: Math.max(existing?.completionRate || 0, completionRate),
      ...(body.isCompleted !== undefined ? { isCompleted: body.isCompleted || existing?.isCompleted } : {}),
      ...(body.rewatchCount ? { rewatchCount: { increment: body.rewatchCount } } : {}),
      ...(body.isSkipped !== undefined ? { isSkipped: body.isSkipped } : {}),
      ...(body.isNotInterested !== undefined ? { isNotInterested: body.isNotInterested } : {}),
      ...(body.isReported !== undefined ? { isReported: body.isReported } : {}),
      ...(body.profileVisited !== undefined ? { profileVisited: body.profileVisited } : {}),
      ...(body.shared !== undefined ? { shared: body.shared } : {}),
    },
    create: {
      userId: req.user!.id,
      videoId,
      watchedSec,
      completionRate,
      isCompleted: Boolean(body.isCompleted || completionRate >= 0.85),
      rewatchCount: Number(body.rewatchCount || 0),
      isSkipped: Boolean(body.isSkipped),
      isNotInterested: Boolean(body.isNotInterested),
      isReported: Boolean(body.isReported),
      profileVisited: Boolean(body.profileVisited),
      shared: Boolean(body.shared),
    },
  });

  return res.json({ recorded: true, signal });
});

router.post('/videos/reset-recommendations', authenticate, async (req, res) => {
  await Promise.all([
    prisma.userSearchHistory.deleteMany({ where: { userId: req.user!.id } }),
    prisma.userReelSignal.deleteMany({ where: { userId: req.user!.id } }),
  ]);
  return res.json({ reset: true });
});

export default router;
