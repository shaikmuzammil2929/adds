import { Router } from 'express';
import { prisma } from '../lib/prisma';
import { optionalAuth } from '../middleware/auth';

const router = Router();

router.get('/', optionalAuth, async (req, res) => {
  const q = ((req.query.q as string) || '').trim();
  const category = ((req.query.category as string) || '').trim();

  if (req.user && (q || (category && category !== 'Trending'))) {
    const keyword = (q || category).toLowerCase();
    await prisma.userSearchHistory.upsert({
      where: { userId_keyword: { userId: req.user.id, keyword } },
      update: {
        searchCount: { increment: 1 },
        lastSearchedAt: new Date(),
        ...(category && category !== 'Trending' ? { category } : {}),
      },
      create: {
        userId: req.user.id,
        keyword,
        category: category && category !== 'Trending' ? category : null,
      },
    });
  }

  const [totalViewsAgg, activeChallenges, totalCreators, trendingVideos, trendingCreators] = await Promise.all([
    prisma.video.aggregate({ _sum: { rawViews: true, verifiedViews: true } }),
    prisma.challenge.count({ where: { status: 'ACTIVE' } }),
    prisma.user.count({ where: { role: { in: ['CREATOR', 'INFLUENCER'] } } }),
    prisma.video.findMany({
      where: {
        moderationStatus: 'APPROVED',
        visibility: 'PUBLIC',
        ...(category && category !== 'Trending' ? { category } : {}),
        ...(q
          ? {
              OR: [
                { title: { contains: q } },
                { caption: { contains: q } },
                { hashtags: { contains: q } },
              ],
            }
          : {}),
      },
      include: { creator: { select: { id: true, username: true, displayName: true, isVerified: true } } },
      orderBy: { verifiedViews: 'desc' },
      take: 15,
    }),
    prisma.user.findMany({
      where: {
        role: { in: ['CREATOR', 'INFLUENCER'] },
        ...(q ? { OR: [{ username: { contains: q } }, { displayName: { contains: q } }] } : {}),
      },
      select: { id: true, username: true, displayName: true, avatarUrl: true, isVerified: true, bio: true },
      take: 10,
    }),
  ]);

  const hashtags = ['#ticketfree', '#dance', '#trending', '#comedy', '#music', '#localbiz', '#filmpromo', '#food'];

  res.json({
    globalActivity: {
      viewsToday: totalViewsAgg._sum.rawViews || 0,
      verifiedViews: totalViewsAgg._sum.verifiedViews || 0,
      activeChallenges,
      liveCreators: totalCreators,
    },
    categories: ['Trending', 'Challenge', 'Movie', 'Music', 'Dance', 'Comedy', 'Technology', 'Food', 'Local Business'],
    hashtags,
    trendingVideos,
    trendingCreators,
  });
});

router.get('/places', async (_req, res) => {
  const videos = await prisma.video.findMany({
    where: { locationName: { not: null }, moderationStatus: 'APPROVED' },
    select: { locationName: true },
  });

  const counts = new Map<string, number>();
  for (const v of videos) {
    if (v.locationName) {
      counts.set(v.locationName, (counts.get(v.locationName) || 0) + 1);
    }
  }

  const defaultPlaces = [
    { city: 'Mumbai, India', postsCount: counts.get('Mumbai, India') || 0, tag: 'Entertainment Hub' },
    { city: 'Delhi, India', postsCount: counts.get('Delhi, India') || 0, tag: 'Creator Capital' },
    { city: 'Bangalore, India', postsCount: counts.get('Bangalore, India') || 0, tag: 'Tech & Startups' },
    { city: 'Hyderabad, India', postsCount: counts.get('Hyderabad, India') || 0, tag: 'Film & Tollywood' },
    { city: 'Chennai, India', postsCount: counts.get('Chennai, India') || 0, tag: 'Music & Cinema' },
  ];

  res.json({ places: defaultPlaces });
});

export default router;
