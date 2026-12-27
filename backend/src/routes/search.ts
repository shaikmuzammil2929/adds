import { Router } from 'express';
import { prisma } from '../lib/prisma';
import { optionalAuth } from '../middleware/auth';
import { searchMeiliIndex } from '../lib/meili';

const router = Router();

async function logSearch(userId: string | undefined, keyword: string) {
  const q = keyword.trim();
  if (!userId || q.length < 2) return;
  const normalized = q.toLowerCase();
  await prisma.userSearchHistory.upsert({
    where: { userId_keyword: { userId, keyword: normalized } },
    update: { searchCount: { increment: 1 }, lastSearchedAt: new Date() },
    create: { userId, keyword: normalized, searchCount: 1 },
  });
}

function rankTextMatch(query: string, fields: string[], engagement: number): number {
  const q = query.toLowerCase().trim();
  if (!q) return engagement * 0.001;
  let relevance = 0;
  for (const f of fields) {
    const val = (f || '').toLowerCase();
    if (val === q) relevance += 100;
    else if (val.startsWith(q)) relevance += 60;
    else if (val.includes(q)) relevance += 30;
  }
  return relevance + Math.min(20, Math.log1p(Math.max(0, engagement)) * 3);
}

router.get('/', optionalAuth, async (req, res) => {
  const q = String(req.query.q || '').trim();
  await logSearch(req.user?.id, q);

  const [meiliVideos, meiliUsers] = q
    ? await Promise.all([searchMeiliIndex('videos', q, 20), searchMeiliIndex('users', q, 10)])
    : [null, null];

  if (meiliVideos && meiliUsers && (meiliVideos.length > 0 || meiliUsers.length > 0)) {
    return res.json({ query: q, engine: 'meilisearch', videos: meiliVideos, users: meiliUsers, hashtags: [] });
  }

  const [videos, users] = await Promise.all([
    prisma.video.findMany({
      where: {
        moderationStatus: 'APPROVED',
        visibility: 'PUBLIC',
        ...(q
          ? {
              OR: [
                { title: { contains: q } },
                { caption: { contains: q } },
                { hashtags: { contains: q } },
                { category: { contains: q } },
              ],
            }
          : {}),
      },
      include: {
        creator: { select: { id: true, username: true, displayName: true, avatarUrl: true, isVerified: true } },
      },
      take: 40,
    }),
    prisma.user.findMany({
      where: q
        ? {
            OR: [{ username: { contains: q } }, { displayName: { contains: q } }],
          }
        : undefined,
      select: { id: true, username: true, displayName: true, avatarUrl: true, isVerified: true, _count: { select: { followers: true } } },
      take: 20,
    }),
  ]);

  const rankedVideos = [...videos]
    .map((v) => ({
      ...v,
      _score: rankTextMatch(q, [v.title, v.hashtags, v.category, v.caption], v.verifiedViews + v.likesCount * 2),
    }))
    .sort((a, b) => b._score - a._score)
    .slice(0, 20);

  const rankedUsers = [...users]
    .map((u) => ({
      ...u,
      followersCount: u._count.followers,
      _score: rankTextMatch(q, [u.username, u.displayName || ''], u._count.followers),
    }))
    .sort((a, b) => b._score - a._score)
    .slice(0, 10);

  const hashtagCounts = new Map<string, number>();
  for (const v of videos) {
    for (const tag of (v.hashtags || '').split(/\s+/).filter((t) => t.startsWith('#'))) {
      const clean = tag.toLowerCase();
      if (!q || clean.includes(q.toLowerCase())) {
        hashtagCounts.set(clean, (hashtagCounts.get(clean) || 0) + 1);
      }
    }
  }
  const hashtags = Array.from(hashtagCounts.entries())
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 15);

  res.json({ query: q, videos: rankedVideos, users: rankedUsers, hashtags });
});

router.get('/videos', optionalAuth, async (req, res) => {
  const q = String(req.query.q || '').trim();
  await logSearch(req.user?.id, q);
  const videos = await prisma.video.findMany({
    where: {
      moderationStatus: 'APPROVED',
      visibility: 'PUBLIC',
      ...(q
        ? {
            OR: [
              { title: { contains: q } },
              { caption: { contains: q } },
              { hashtags: { contains: q } },
              { category: { contains: q } },
            ],
          }
        : {}),
    },
    include: {
      creator: { select: { id: true, username: true, displayName: true, avatarUrl: true, isVerified: true } },
    },
    take: 30,
  });
  const ranked = [...videos]
    .sort(
      (a, b) =>
        rankTextMatch(q, [b.title, b.hashtags, b.category, b.caption], b.verifiedViews + b.likesCount * 2) -
        rankTextMatch(q, [a.title, a.hashtags, a.category, a.caption], a.verifiedViews + a.likesCount * 2)
    );
  res.json({ items: ranked });
});

router.get('/users', optionalAuth, async (req, res) => {
  const q = String(req.query.q || '').trim();
  await logSearch(req.user?.id, q);
  const users = await prisma.user.findMany({
    where: q
      ? { OR: [{ username: { contains: q } }, { displayName: { contains: q } }] }
      : undefined,
    select: { id: true, username: true, displayName: true, avatarUrl: true, isVerified: true, _count: { select: { followers: true } } },
    take: 25,
  });
  const ranked = [...users].sort(
    (a, b) =>
      rankTextMatch(q, [b.username, b.displayName || ''], b._count.followers) -
      rankTextMatch(q, [a.username, a.displayName || ''], a._count.followers)
  );
  res.json({ items: ranked });
});

router.get('/hashtags', optionalAuth, async (req, res) => {
  const q = String(req.query.q || '').trim().toLowerCase();
  const videos = await prisma.video.findMany({
    where: { moderationStatus: 'APPROVED', visibility: 'PUBLIC' },
    select: { hashtags: true, verifiedViews: true },
    take: 150,
  });
  const counts = new Map<string, { tag: string; count: number; views: number }>();
  for (const v of videos) {
    for (const raw of (v.hashtags || '').split(/\s+/).filter((t) => t.startsWith('#'))) {
      const tag = raw.toLowerCase();
      if (q && !tag.includes(q)) continue;
      const cur = counts.get(tag) || { tag, count: 0, views: 0 };
      cur.count += 1;
      cur.views += v.verifiedViews || 0;
      counts.set(tag, cur);
    }
  }
  const items = Array.from(counts.values()).sort((a, b) => b.count - a.count || b.views - a.views);
  res.json({ items });
});

router.get('/trending', async (_req, res) => {
  const history = await prisma.userSearchHistory.groupBy({
    by: ['keyword'],
    _sum: { searchCount: true },
    orderBy: { _sum: { searchCount: 'desc' } },
    take: 12,
  });
  res.json({
    items: history.map((h) => ({ keyword: h.keyword, searches: h._sum.searchCount || 1 })),
  });
});

export default router;
