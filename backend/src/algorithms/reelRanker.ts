import { prisma } from '../lib/prisma';
import {
  buildUserInterestProfile,
  recencyDecay,
  textMatchScore,
  UserInterestProfile,
} from './userInterestEngine';
import { computeCollaborativeScores } from './collaborativeFiltering';
import { computeTrendingScore } from './trendingEngine';
import { computeColdStartScore } from './coldStartEngine';
import { diversifyReels } from './diversityReranker';

export interface AlgorithmWeights {
  weightRecentLikes: number;
  weightSearchHistory: number;
  weightWatchTime: number;
  weightCategory: number;
  weightSaveShare: number;
  weightFollowedCreator: number;
  weightTrending: number;
  weightDiscovery: number;
  distPersonalizedPct: number;
  distTrendingPct: number;
  distDiscoveryPct: number;
}

export async function getRecommendationConfig() {
  let cfg = await prisma.recommendationConfig.findUnique({ where: { id: 'default' } });
  if (!cfg) {
    cfg = await prisma.recommendationConfig.create({ data: { id: 'default' } });
  }
  return cfg;
}

export function calculateReelScore(
  profile: UserInterestProfile,
  reel: {
    id: string;
    creatorId: string;
    category: string;
    hashtags: string;
    caption: string;
    title: string;
    language?: string | null;
    verifiedViews: number;
    rawViews: number;
    likesCount: number;
    commentsCount: number;
    sharesCount: number;
    createdAt: Date;
  },
  weights: AlgorithmWeights,
  collabScore: number,
  maxEngagement: number
): number {
  const reelText = `${reel.category} ${reel.hashtags} ${reel.caption} ${reel.title}`;

  let recentLikeMatch = 0;
  for (const l of profile.likedTerms) {
    const match = textMatchScore(l.terms, reelText);
    const creatorBonus = l.creatorId === reel.creatorId ? 0.25 : 0;
    recentLikeMatch = Math.max(recentLikeMatch, Math.min(1, (match + creatorBonus) * l.decay));
  }

  let searchHistoryMatch = 0;
  for (const s of profile.searchTerms) {
    const match = textMatchScore(s.terms, reelText);
    searchHistoryMatch = Math.max(searchHistoryMatch, Math.min(1, match * s.weight));
  }

  const catWeight = profile.categoryWeights.get(reel.category.toLowerCase()) || 0;
  const watchTimeMatch = Math.min(1, catWeight * 0.8 + collabScore * 0.2);
  const categoryMatch = catWeight;

  const saveShareMatch =
    profile.savedOrSharedVideoIds.has(reel.id) || profile.savedOrSharedCategories.has(reel.category.toLowerCase())
      ? 1
      : 0;

  const followedCreatorMatch = profile.followedCreatorIds.has(reel.creatorId) ? 1 : 0;
  const trendingScore = computeTrendingScore(reel, maxEngagement);
  const discoveryScore =
    !profile.watchedIds.has(reel.id) && !profile.followedCreatorIds.has(reel.creatorId)
      ? Math.min(1, 0.6 * recencyDecay(reel.createdAt, 14) + 0.4 * collabScore)
      : 0.1;

  const skipPenalty = profile.skippedIds.has(reel.id) ? 0.35 : 0;

  const score =
    weights.weightRecentLikes * recentLikeMatch +
    weights.weightSearchHistory * searchHistoryMatch +
    weights.weightWatchTime * watchTimeMatch +
    weights.weightCategory * categoryMatch +
    weights.weightSaveShare * saveShareMatch +
    weights.weightFollowedCreator * followedCreatorMatch +
    weights.weightTrending * trendingScore +
    weights.weightDiscovery * discoveryScore -
    skipPenalty;

  return Number(score.toFixed(4));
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

  const [profile, collabMap] = await Promise.all([
    buildUserInterestProfile(options.userId),
    computeCollaborativeScores(options.userId),
  ]);

  const eligible = allApproved.filter((v) => !profile.notInterestedIds.has(v.id));

  const maxEngagement = Math.max(
    1,
    ...eligible.map((v) => v.verifiedViews + v.likesCount * 3 + v.commentsCount * 4 + v.sharesCount * 5)
  );

  if (!profile.hasActivity) {
    const coldRanked = [...eligible]
      .map((v: any) => ({
        ...v,
        recommendationScore: Number(computeColdStartScore(v, options.userLanguage).toFixed(4)),
      }))
      .sort((a, b) => b.recommendationScore - a.recommendationScore);

    const diversified = diversifyReels(coldRanked).slice(0, options.limit);
    return {
      items: diversified.map((v: any) => ({
        ...v,
        isLiked: Array.isArray(v.likes) && v.likes.length > 0,
        isSaved: Array.isArray(v.savedBy) && v.savedBy.length > 0,
        likes: undefined,
        savedBy: undefined,
      })),
      nextCursor: null,
      algorithmEnabled: true,
      personalized: false,
      coldStart: true,
    };
  }

  const scored = eligible.map((v: any) => {
    const collab = collabMap.get(v.id) || 0;
    const score = calculateReelScore(profile, v, cfg, collab, maxEngagement);
    return {
      ...v,
      recommendationScore: score,
      trendingScore: computeTrendingScore(v, maxEngagement),
    };
  });

  const personalSorted = [...scored].sort((a, b) => b.recommendationScore - a.recommendationScore);
  const trendingSorted = [...scored].sort((a, b) => b.trendingScore - a.trendingScore);
  const discoverySorted = [...scored]
    .filter((v) => !profile.watchedIds.has(v.id))
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const totalWanted = Math.min(options.limit, eligible.length);
  const nPersonal = Math.round((totalWanted * cfg.distPersonalizedPct) / 100);
  const nTrending = Math.round((totalWanted * cfg.distTrendingPct) / 100);

  const chosen: typeof scored = [];
  const usedIds = new Set<string>();
  const pushUnique = (list: typeof scored, count: number) => {
    for (const item of list) {
      if (chosen.length >= totalWanted || count <= 0) break;
      if (!usedIds.has(item.id)) {
        usedIds.add(item.id);
        chosen.push(item);
        count -= 1;
      }
    }
  };

  pushUnique(personalSorted, nPersonal);
  pushUnique(trendingSorted, nTrending);
  pushUnique(discoverySorted, totalWanted - chosen.length);
  pushUnique(personalSorted, totalWanted - chosen.length);

  const diversified = diversifyReels(chosen).slice(0, options.limit);

  return {
    items: diversified.map((v: any) => ({
      ...v,
      isLiked: Array.isArray(v.likes) && v.likes.length > 0,
      isSaved: Array.isArray(v.savedBy) && v.savedBy.length > 0,
      likes: undefined,
      savedBy: undefined,
    })),
    nextCursor: null,
    algorithmEnabled: true,
    personalized: true,
  };
}
