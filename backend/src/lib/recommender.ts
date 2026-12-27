import { prisma } from './prisma';

const KEYWORD_EXPANSIONS: Record<string, string[]> = {
  cars: ['cars', 'automobile', 'auto', 'bike', 'showroom', 'vehicles'],
  food: ['food', 'restaurants', 'recipes', 'street', 'tiffin', 'localbiz'],
  business: ['business', 'startups', 'ideas', 'shop', 'b2b', 'brand'],
  fitness: ['fitness', 'gym', 'workouts', 'health', 'yoga'],
  'real estate': ['real estate', 'properties', 'construction', 'architecture', 'interiors'],
  construction: ['construction', 'architecture', 'interiors', 'real estate'],
  technology: ['technology', 'software', 'gadgets', 'ai', 'tech'],
  dance: ['dance', 'choreography', 'challenge', 'music'],
  movie: ['movie', 'cinema', 'filmmaking', 'trailer', 'song'],
};

function expandTerms(text: string): string[] {
  const lower = text.toLowerCase().trim();
  const tokens = lower.split(/[\s,#]+/).filter(Boolean);
  const out = new Set<string>(tokens);
  if (lower) out.add(lower);
  for (const [key, related] of Object.entries(KEYWORD_EXPANSIONS)) {
    if (lower.includes(key) || tokens.includes(key)) {
      for (const r of related) out.add(r);
    }
  }
  return Array.from(out);
}

function recencyDecay(date: Date | string, halfLifeDays = 7): number {
  const ts = typeof date === 'string' ? new Date(date).getTime() : date.getTime();
  const ageDays = Math.max(0, (Date.now() - ts) / (1000 * 60 * 60 * 24));
  return Math.exp((-Math.LN2 * ageDays) / halfLifeDays);
}

function textMatchScore(terms: string[], reelText: string): number {
  if (!terms.length) return 0;
  const hay = reelText.toLowerCase();
  let hits = 0;
  for (const t of terms) {
    if (t.length >= 2 && hay.includes(t)) hits += 1;
  }
  return Math.min(1, hits / Math.max(1, Math.min(4, terms.length)));
}

export async function getRecommendationConfig() {
  let cfg = await prisma.recommendationConfig.findUnique({ where: { id: 'default' } });
  if (!cfg) {
    cfg = await prisma.recommendationConfig.create({ data: { id: 'default' } });
  }
  return cfg;
}

export async function generatePersonalizedReelsFeed(options: {
  userId?: string;
  userLanguage?: string;
  limit: number;
  cursor?: string;
}) {
  const cfg = await getRecommendationConfig();

  const allApproved = await prisma.video.findMany({
    where: {
      moderationStatus: 'APPROVED',
      visibility: 'PUBLIC',
    },
    include: {
      creator: {
        select: { id: true, username: true, displayName: true, avatarUrl: true, isVerified: true },
      },
      ...(options.userId
        ? {
            likes: { where: { userId: options.userId }, select: { id: true } },
            savedBy: { where: { userId: options.userId }, select: { id: true } },
          }
        : {}),
    },
    orderBy: { createdAt: 'desc' },
    take: 200,
  });

  if (!cfg.isEnabled || !options.userId) {
    const sliced = allApproved.slice(0, options.limit);
    return {
      items: sliced.map((v: any) => ({
        ...v,
        isLiked: Array.isArray(v.likes) && v.likes.length > 0,
        isSaved: Array.isArray(v.savedBy) && v.savedBy.length > 0,
        likes: undefined,
        savedBy: undefined,
      })),
      nextCursor: null,
      algorithmEnabled: cfg.isEnabled,
      personalized: false,
    };
  }

  const [likes, searches, signals, follows, saves] = await Promise.all([
    prisma.videoLike.findMany({
      where: { userId: options.userId },
      include: { video: true },
      orderBy: { createdAt: 'desc' },
      take: 40,
    }),
    prisma.userSearchHistory.findMany({
      where: { userId: options.userId },
      orderBy: { lastSearchedAt: 'desc' },
      take: 30,
    }),
    prisma.userReelSignal.findMany({
      where: { userId: options.userId },
      orderBy: { updatedAt: 'desc' },
      take: 60,
    }),
    prisma.follow.findMany({
      where: { followerId: options.userId },
      select: { followingId: true },
    }),
    prisma.savedVideo.findMany({
      where: { userId: options.userId },
      include: { video: true },
      take: 30,
    }),
  ]);

  const followedIds = new Set(follows.map((f) => f.followingId));
  const signalMap = new Map(signals.map((s) => [s.videoId, s]));
  const excludedIds = new Set(
    signals.filter((s) => s.isNotInterested || s.isReported).map((s) => s.videoId)
  );
  const featuredIds = new Set<string>(JSON.parse(cfg.featuredVideoIdsJson || '[]'));
  const trendingIds = new Set<string>(JSON.parse(cfg.trendingVideoIdsJson || '[]'));

  // Build weighted interest profiles
  const likedTerms: { terms: string[]; weight: number; creatorId: string }[] = likes.map((l) => ({
    terms: expandTerms(`${l.video.category} ${l.video.hashtags} ${l.video.title} ${l.video.caption}`),
    weight: recencyDecay(l.createdAt, 5),
    creatorId: l.video.creatorId,
  }));

  const searchTerms: { terms: string[]; weight: number }[] = searches.map((s) => ({
    terms: expandTerms(`${s.keyword} ${s.category || ''}`),
    weight: recencyDecay(s.lastSearchedAt, 7) * Math.min(1.5, 1 + Math.log10(Math.max(1, s.searchCount))),
  }));

  const savedTerms: string[] = saves.flatMap((sv) =>
    expandTerms(`${sv.video.category} ${sv.video.hashtags}`)
  );

  // Category watch-time / skip affinity from signals
  const videoById = new Map(allApproved.map((v) => [v.id, v]));
  const watchedCategories = new Map<string, number>();
  const skippedCategories = new Map<string, number>();
  for (const sig of signals) {
    const vid = videoById.get(sig.videoId);
    if (!vid) continue;
    const cat = vid.category.toLowerCase();
    if (sig.isSkipped) {
      skippedCategories.set(cat, (skippedCategories.get(cat) || 0) + 1);
    } else if (sig.isCompleted || sig.completionRate >= 0.5 || sig.rewatchCount > 0) {
      const boost = sig.completionRate + (sig.isCompleted ? 0.5 : 0) + sig.rewatchCount * 0.4;
      watchedCategories.set(cat, (watchedCategories.get(cat) || 0) + boost);
    }
  }

  const maxViews = Math.max(1, ...allApproved.map((v) => v.verifiedViews + v.likesCount * 2));
  const hasHistory = likes.length > 0 || searches.length > 0 || signals.length > 0 || follows.length > 0;

  const eligible = allApproved.filter((v) => !excludedIds.has(v.id));

  const scored = eligible.map((reel: any) => {
    const reelText = `${reel.category} ${reel.hashtags} ${reel.title} ${reel.caption}`;
    const catLower = reel.category.toLowerCase();
    const sig = signalMap.get(reel.id);

    // 1. Recent Like Match (0..1)
    let likeMatch = 0;
    if (likedTerms.length > 0) {
      let best = 0;
      for (const lt of likedTerms) {
        const tm = textMatchScore(lt.terms, reelText);
        const creatorBonus = lt.creatorId === reel.creatorId ? 0.25 : 0;
        best = Math.max(best, Math.min(1, (tm + creatorBonus) * lt.weight));
      }
      likeMatch = best;
    }

    // 2. Search History Match (0..1)
    let searchMatch = 0;
    if (searchTerms.length > 0) {
      let best = 0;
      for (const st of searchTerms) {
        best = Math.max(best, Math.min(1, textMatchScore(st.terms, reelText) * st.weight));
      }
      searchMatch = best;
    }

    // 3. Watch Time & Completion Match (0..1)
    const catWatch = watchedCategories.get(catLower) || 0;
    const watchTimeMatch = Math.min(1, catWatch / 3);

    // 4. Frequently Viewed Categories (0..1)
    const categoryMatch = Math.min(1, (catWatch + (likeMatch > 0.3 ? 1 : 0)) / 3);

    // 5. Saved & Shared Match (0..1)
    const saveShareMatch = Math.min(
      1,
      textMatchScore(savedTerms, reelText) + (sig?.shared ? 0.4 : 0)
    );

    // 6. Followed Creator Match (0..1)
    const followedCreatorMatch = followedIds.has(reel.creatorId) ? 1 : 0;

    // 7. Trending Score (0..1)
    const rawTrend = (reel.verifiedViews + reel.likesCount * 2) / maxViews;
    const adminBoost = featuredIds.has(reel.id) || trendingIds.has(reel.id) ? 0.3 : 0;
    const trendingScore = Math.min(1, rawTrend + adminBoost);

    // 8. Discovery Score (0..1) - fresher reels & newer creators
    const discoveryScore = recencyDecay(reel.createdAt, 10);

    // Skip Penalty
    const catSkips = skippedCategories.get(catLower) || 0;
    const skipPenalty = (sig?.isSkipped ? 0.25 : 0) + Math.min(0.2, catSkips * 0.05);

    const score = hasHistory
      ? cfg.weightRecentLikes * likeMatch +
        cfg.weightSearchHistory * searchMatch +
        cfg.weightWatchTime * watchTimeMatch +
        cfg.weightCategory * categoryMatch +
        cfg.weightSaveShare * saveShareMatch +
        cfg.weightFollowedCreator * followedCreatorMatch +
        cfg.weightTrending * trendingScore +
        cfg.weightDiscovery * discoveryScore -
        skipPenalty
      : 0.65 * trendingScore + 0.35 * discoveryScore;

    return {
      reel,
      score,
      trendingScore,
      discoveryScore,
    };
  });

  // Sort by personalized score, then blend 70% personalized / 20% trending / 10% discovery
  const byPersonalized = [...scored].sort((a, b) => b.score - a.score);
  const byTrending = [...scored].sort((a, b) => b.trendingScore - a.trendingScore);
  const byDiscovery = [...scored].sort((a, b) => b.discoveryScore - a.discoveryScore);

  const totalWanted = Math.min(options.limit, eligible.length);
  const pTarget = Math.round((totalWanted * cfg.distPersonalizedPct) / 100);
  const tTarget = Math.round((totalWanted * cfg.distTrendingPct) / 100);

  const pickedIds = new Set<string>();
  const blended: typeof scored = [];

  const addFrom = (list: typeof scored, count: number) => {
    for (const item of list) {
      if (blended.length >= totalWanted) break;
      if (count <= 0) break;
      if (!pickedIds.has(item.reel.id)) {
        pickedIds.add(item.reel.id);
        blended.push(item);
        count -= 1;
      }
    }
  };

  addFrom(byPersonalized, pTarget);
  addFrom(byTrending, tTarget);
  addFrom(byDiscovery, totalWanted - blended.length);
  addFrom(byPersonalized, totalWanted - blended.length);

  // Diversify so same creator doesn't appear back-to-back when avoidable
  const diversified: any[] = [];
  const pool = [...blended];
  while (pool.length > 0) {
    const lastCreator = diversified[diversified.length - 1]?.creatorId;
    const idx = pool.findIndex((x) => x.reel.creatorId !== lastCreator);
    const chosen = pool.splice(idx >= 0 ? idx : 0, 1)[0];
    diversified.push({
      ...chosen.reel,
      recommendationScore: Math.round(chosen.score * 1000) / 1000,
      isLiked: Array.isArray(chosen.reel.likes) && chosen.reel.likes.length > 0,
      isSaved: Array.isArray(chosen.reel.savedBy) && chosen.reel.savedBy.length > 0,
      likes: undefined,
      savedBy: undefined,
    });
  }

  return {
    items: diversified,
    nextCursor: null,
    algorithmEnabled: true,
    personalized: hasHistory,
  };
}
