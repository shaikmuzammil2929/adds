import { Router } from 'express';
import { prisma } from '../lib/prisma';
import { authenticate, optionalAuth } from '../middleware/auth';
import { generatePersonalizedReelsFeed } from '../algorithms/reelRanker';
import { computeTrendingScore } from '../algorithms/trendingEngine';

const router = Router();

const TOXIC_PATTERNS = [/\b(kill yourself|terrorist|scam link|free crypto)\b/i];

function checkCommentModeration(text: string): { flagged: boolean; reason?: string } {
  for (const pat of TOXIC_PATTERNS) {
    if (pat.test(text)) return { flagged: true, reason: 'POLICY_REVIEW' };
  }
  if (/(.)\1{12,}/.test(text)) return { flagged: true, reason: 'SPAM_REPETITION' };
  return { flagged: false };
}

router.get('/reels/feed', optionalAuth, async (req, res) => {
  const limit = Math.min(Number(req.query.limit || 20), 50);
  const page = Math.max(1, Number(req.query.page || 1));
  const cursor = req.query.cursor ? String(req.query.cursor) : undefined;
  const result = await generatePersonalizedReelsFeed({
    userId: req.user?.id,
    limit: limit * page,
    cursor,
  });
  const start = (page - 1) * limit;
  const pagedItems = result.items.slice(start, start + limit);
  res.json({
    ...result,
    page,
    hasMore: result.items.length > start + limit,
    items: pagedItems,
  });
});

router.post('/reels/activity', optionalAuth, async (req, res) => {
  const { reelId, actionType, watchDuration = 0, keyword, category } = req.body as {
    reelId?: string;
    actionType?: string;
    watchDuration?: number;
    keyword?: string;
    category?: string;
  };
  if (!actionType) return res.status(400).json({ error: 'ACTION_TYPE_REQUIRED' });

  const action = String(actionType).toUpperCase();
  if (action === 'SEARCH' && req.user?.id && keyword?.trim()) {
    await prisma.userSearchHistory.upsert({
      where: { userId_keyword: { userId: req.user.id, keyword: keyword.trim().toLowerCase() } },
      update: { searchCount: { increment: 1 }, category: category || undefined, lastSearchedAt: new Date() },
      create: { userId: req.user.id, keyword: keyword.trim().toLowerCase(), category: category || null, searchCount: 1 },
    });
    return res.json({ recorded: true, actionType: action });
  }

  if (!reelId) return res.status(400).json({ error: 'REEL_ID_REQUIRED' });
  const video = await prisma.video.findUnique({ where: { id: reelId } });
  if (!video) return res.status(404).json({ error: 'REEL_NOT_FOUND' });

  const sec = Math.max(0, Math.round(Number(watchDuration || 0)));

  if (req.user?.id) {
    await prisma.userReelSignal.upsert({
      where: { userId_videoId: { userId: req.user.id, videoId: reelId } },
      update: {
        ...(sec > 0 ? { watchedSec: { increment: sec } } : {}),
        ...(action === 'FULL_WATCH' ? { isCompleted: true, completionRate: 1 } : {}),
        ...(action === 'REWATCH' ? { rewatchCount: { increment: 1 } } : {}),
        ...(action === 'SKIP' ? { isSkipped: true } : {}),
        ...(action === 'NOT_INTERESTED' || action === 'HIDE' ? { isNotInterested: true } : {}),
        ...(action === 'REPORT' ? { isReported: true } : {}),
        ...(action === 'PROFILE_VISIT' ? { profileVisited: true } : {}),
        ...(action === 'SHARE' ? { shared: true } : {}),
      },
      create: {
        userId: req.user.id,
        videoId: reelId,
        watchedSec: sec,
        completionRate: action === 'FULL_WATCH' ? 1 : 0,
        isCompleted: action === 'FULL_WATCH',
        rewatchCount: action === 'REWATCH' ? 1 : 0,
        isSkipped: action === 'SKIP',
        isNotInterested: action === 'NOT_INTERESTED' || action === 'HIDE',
        isReported: action === 'REPORT',
        profileVisited: action === 'PROFILE_VISIT',
        shared: action === 'SHARE',
      },
    });
  }

  if (action === 'VIEW' || action === 'FULL_WATCH') {
    await prisma.video.update({
      where: { id: reelId },
      data: { rawViews: { increment: 1 }, ...(sec >= 5 || action === 'FULL_WATCH' ? { verifiedViews: { increment: 1 } } : {}) },
    });
  } else if (action === 'SHARE') {
    await prisma.video.update({ where: { id: reelId }, data: { sharesCount: { increment: 1 } } });
  } else if (action === 'LIKE' && req.user?.id) {
    const existing = await prisma.videoLike.findUnique({
      where: { videoId_userId: { videoId: reelId, userId: req.user.id } },
    });
    if (!existing) {
      await prisma.videoLike.create({ data: { videoId: reelId, userId: req.user.id } });
      await prisma.video.update({ where: { id: reelId }, data: { likesCount: { increment: 1 } } });
    }
  } else if (action === 'SAVE' && req.user?.id) {
    const existing = await prisma.savedVideo.findUnique({
      where: { videoId_userId: { videoId: reelId, userId: req.user.id } },
    });
    if (!existing) {
      await prisma.savedVideo.create({ data: { videoId: reelId, userId: req.user.id } });
    }
  }

  return res.json({ recorded: true, reelId, actionType: action });
});

router.get('/reels/trending', optionalAuth, async (req, res) => {
  const limit = Math.min(Number(req.query.limit || 20), 50);
  const videos = await prisma.video.findMany({
    where: { moderationStatus: 'APPROVED', visibility: 'PUBLIC' },
    include: {
      creator: { select: { id: true, username: true, displayName: true, avatarUrl: true, isVerified: true } },
    },
    orderBy: [{ verifiedViews: 'desc' }, { likesCount: 'desc' }, { createdAt: 'desc' }],
    take: 100,
  });

  const maxEngagement = Math.max(
    1,
    ...videos.map((v) => v.verifiedViews + v.likesCount * 3 + v.commentsCount * 4 + v.sharesCount * 5)
  );
  const ranked = [...videos]
    .map((v) => ({ ...v, trendingScore: Number(computeTrendingScore(v, maxEngagement).toFixed(4)) }))
    .sort((a, b) => b.trendingScore - a.trendingScore)
    .slice(0, limit);

  res.json({ items: ranked });
});

router.get('/reels/:id', optionalAuth, async (req, res) => {
  const video = await prisma.video.findUnique({
    where: { id: String(req.params.id) },
    include: {
      creator: { select: { id: true, username: true, displayName: true, avatarUrl: true, isVerified: true } },
    },
  });
  if (!video) return res.status(404).json({ error: 'NOT_FOUND' });
  res.json(video);
});

router.post('/reels/:id/view', optionalAuth, async (req, res) => {
  const videoId = String(req.params.id);
  const { watchSec = 0, watchDuration, videoDuration = 15, deviceHash } = req.body as {
    watchSec?: number;
    watchDuration?: number;
    videoDuration?: number;
    deviceHash?: string;
  };
  const seconds = Math.max(0, Math.round(Number(watchDuration ?? watchSec ?? 0)));
  const video = await prisma.video.findUnique({ where: { id: videoId } });
  if (!video) return res.status(404).json({ error: 'NOT_FOUND' });

  let isVerified = seconds >= 5;
  if (isVerified && (req.user?.id || deviceHash)) {
    const recent = await prisma.videoView.findFirst({
      where: {
        videoId,
        isVerified: true,
        createdAt: { gt: new Date(Date.now() - 10 * 60 * 1000) },
        ...(req.user?.id ? { viewerId: req.user.id } : { deviceHash }),
      },
    });
    if (recent) isVerified = false;
  }

  await prisma.videoView.create({
    data: {
      videoId,
      viewerId: req.user?.id || null,
      deviceHash: deviceHash || null,
      watchSec: seconds,
      isVerified,
    },
  });

  if (req.user?.id) {
    const dur = Math.max(1, Number(videoDuration || video.durationSec || 15));
    const completionRate = Math.min(1, seconds / dur);
    await prisma.userReelSignal.upsert({
      where: { userId_videoId: { userId: req.user.id, videoId } },
      update: {
        watchedSec: { increment: seconds },
        completionRate,
        isCompleted: completionRate >= 0.85 ? true : undefined,
        isSkipped: seconds <= 2 && completionRate < 0.2 ? true : undefined,
      },
      create: {
        userId: req.user.id,
        videoId,
        watchedSec: seconds,
        completionRate,
        isCompleted: completionRate >= 0.85,
        isSkipped: seconds <= 2 && completionRate < 0.2,
      },
    });
  }

  const updated = await prisma.video.update({
    where: { id: videoId },
    data: {
      rawViews: { increment: 1 },
      ...(isVerified ? { verifiedViews: { increment: 1 } } : {}),
    },
  });

  res.json({ rawViews: updated.rawViews, verifiedViews: updated.verifiedViews, isVerified });
});

router.post('/reels/:id/like', authenticate, async (req, res) => {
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
  return res.json({ liked: true, likesCount: v.likesCount });
});

router.post('/reels/:id/save', authenticate, async (req, res) => {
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

router.post('/reels/:id/share', optionalAuth, async (req, res) => {
  const videoId = String(req.params.id);
  const v = await prisma.video.update({
    where: { id: videoId },
    data: { sharesCount: { increment: 1 } },
  });
  if (req.user?.id) {
    await prisma.userReelSignal.upsert({
      where: { userId_videoId: { userId: req.user.id, videoId } },
      update: { shared: true },
      create: { userId: req.user.id, videoId, shared: true },
    });
  }
  return res.json({ sharesCount: v.sharesCount });
});

router.get('/reels/:id/comments', optionalAuth, async (req, res) => {
  const videoId = String(req.params.id);
  const sort = String(req.query.sort || 'top');
  const limit = Math.min(Number(req.query.limit || 50), 100);

  const comments = await prisma.comment.findMany({
    where: { videoId, isHidden: false, parentId: null },
    include: {
      user: { select: { id: true, username: true, displayName: true, avatarUrl: true, isVerified: true } },
    },
    orderBy:
      sort === 'newest'
        ? [{ isPinned: 'desc' }, { createdAt: 'desc' }]
        : [{ isPinned: 'desc' }, { likesCount: 'desc' }, { createdAt: 'desc' }],
    take: limit,
  });

  const parentIds = comments.map((c) => c.id);
  const replies = parentIds.length
    ? await prisma.comment.findMany({
        where: { parentId: { in: parentIds }, isHidden: false },
        include: {
          user: { select: { id: true, username: true, displayName: true, avatarUrl: true, isVerified: true } },
        },
        orderBy: { createdAt: 'asc' },
      })
    : [];

  const replyMap = new Map<string, typeof replies>();
  for (const r of replies) {
    if (!r.parentId) continue;
    const arr = replyMap.get(r.parentId) || [];
    arr.push(r);
    replyMap.set(r.parentId, arr);
  }

  res.json({
    items: comments.map((c) => ({
      ...c,
      replies: replyMap.get(c.id) || [],
    })),
  });
});

router.post('/reels/:id/comments', authenticate, async (req, res) => {
  const videoId = String(req.params.id);
  const { text } = req.body as { text?: string };
  if (!text || !text.trim()) return res.status(400).json({ error: 'COMMENT_REQUIRED' });

  const recentDup = await prisma.comment.findFirst({
    where: {
      videoId,
      userId: req.user!.id,
      text: text.trim(),
      createdAt: { gt: new Date(Date.now() - 5 * 60 * 1000) },
    },
  });
  if (recentDup) {
    return res.status(409).json({ error: 'DUPLICATE_COMMENT', message: 'Duplicate comment detected.' });
  }

  const mod = checkCommentModeration(text.trim());
  const comment = await prisma.comment.create({
    data: {
      videoId,
      userId: req.user!.id,
      text: text.trim(),
      isHidden: mod.flagged,
    },
    include: {
      user: { select: { id: true, username: true, displayName: true, avatarUrl: true, isVerified: true } },
    },
  });

  if (!mod.flagged) {
    await prisma.video.update({ where: { id: videoId }, data: { commentsCount: { increment: 1 } } });
  }
  res.status(201).json({ ...comment, moderationFlagged: mod.flagged });
});

router.post('/comments/:id/reply', authenticate, async (req, res) => {
  const parentId = String(req.params.id);
  const { text } = req.body as { text?: string };
  if (!text || !text.trim()) return res.status(400).json({ error: 'REPLY_REQUIRED' });

  const parent = await prisma.comment.findUnique({ where: { id: parentId } });
  if (!parent) return res.status(404).json({ error: 'COMMENT_NOT_FOUND' });

  const recentDup = await prisma.comment.findFirst({
    where: {
      videoId: parent.videoId,
      userId: req.user!.id,
      text: text.trim(),
      createdAt: { gt: new Date(Date.now() - 5 * 60 * 1000) },
    },
  });
  if (recentDup) {
    return res.status(409).json({ error: 'DUPLICATE_COMMENT', message: 'Duplicate comment detected.' });
  }

  const mod = checkCommentModeration(text.trim());
  const reply = await prisma.comment.create({
    data: {
      videoId: parent.videoId,
      userId: req.user!.id,
      parentId: parent.id,
      text: text.trim(),
      isHidden: mod.flagged,
    },
    include: {
      user: { select: { id: true, username: true, displayName: true, avatarUrl: true, isVerified: true } },
    },
  });

  if (!mod.flagged) {
    await prisma.video.update({ where: { id: parent.videoId }, data: { commentsCount: { increment: 1 } } });
  }
  res.status(201).json(reply);
});

router.post('/comments/:id/like', authenticate, async (req, res) => {
  const commentId = String(req.params.id);
  const existing = await prisma.commentLike.findUnique({
    where: { commentId_userId: { commentId, userId: req.user!.id } },
  });
  if (existing) {
    await prisma.commentLike.delete({ where: { id: existing.id } });
    const updated = await prisma.comment.update({ where: { id: commentId }, data: { likesCount: { decrement: 1 } } });
    return res.json({ liked: false, likesCount: updated.likesCount });
  }
  await prisma.commentLike.create({ data: { commentId, userId: req.user!.id } });
  const updated = await prisma.comment.update({ where: { id: commentId }, data: { likesCount: { increment: 1 } } });
  return res.json({ liked: true, likesCount: updated.likesCount });
});

router.post('/comments/:id/pin', authenticate, async (req, res) => {
  const commentId = String(req.params.id);
  const comment = await prisma.comment.findUnique({
    where: { id: commentId },
    include: { video: { select: { creatorId: true } } },
  });
  if (!comment) return res.status(404).json({ error: 'NOT_FOUND' });
  if (comment.video.creatorId !== req.user!.id && req.user!.role !== 'ADMIN') {
    return res.status(403).json({ error: 'FORBIDDEN' });
  }
  const updated = await prisma.comment.update({
    where: { id: commentId },
    data: { isPinned: !comment.isPinned },
  });
  return res.json({ isPinned: updated.isPinned });
});

export default router;
