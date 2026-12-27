import { prisma } from '../lib/prisma';

const KEYWORD_EXPANSIONS: Record<string, string[]> = {
  cars: ['cars', 'automobile', 'auto', 'bike', 'showroom', 'vehicles'],
  food: ['food', 'restaurants', 'recipes', 'street', 'tiffin', 'localbiz'],
  business: ['business', 'startups', 'ideas', 'shop', 'b2b', 'brand'],
  fitness: ['fitness', 'gym', 'workouts', 'health', 'yoga'],
  technology: ['technology', 'software', 'gadgets', 'ai', 'tech'],
  dance: ['dance', 'choreography', 'challenge', 'music'],
  movie: ['movie', 'cinema', 'filmmaking', 'trailer', 'song'],
};

export function expandTerms(text: string): string[] {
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

export function recencyDecay(date: Date | string, halfLifeDays = 7): number {
  const ts = typeof date === 'string' ? new Date(date).getTime() : date.getTime();
  const ageDays = Math.max(0, (Date.now() - ts) / (1000 * 60 * 60 * 24));
  return Math.exp((-Math.LN2 * ageDays) / halfLifeDays);
}

export function textMatchScore(terms: string[], reelText: string): number {
  if (!terms.length) return 0;
  const hay = reelText.toLowerCase();
  let hits = 0;
  for (const t of terms) {
    if (t.length >= 2 && hay.includes(t)) hits += 1;
  }
  return Math.min(1, hits / Math.max(1, Math.min(4, terms.length)));
}

export interface UserInterestProfile {
  userId: string;
  likedTerms: Array<{ terms: string[]; creatorId: string; decay: number }>;
  searchTerms: Array<{ terms: string[]; weight: number }>;
  categoryWeights: Map<string, number>;
  savedOrSharedVideoIds: Set<string>;
  savedOrSharedCategories: Set<string>;
  followedCreatorIds: Set<string>;
  notInterestedIds: Set<string>;
  skippedIds: Set<string>;
  watchedIds: Set<string>;
  hasActivity: boolean;
}

export async function buildUserInterestProfile(userId: string): Promise<UserInterestProfile> {
  const [likes, searches, signals, follows, saves] = await Promise.all([
    prisma.videoLike.findMany({
      where: { userId },
      include: { video: true },
      orderBy: { createdAt: 'desc' },
      take: 40,
    }),
    prisma.userSearchHistory.findMany({
      where: { userId },
      orderBy: { lastSearchedAt: 'desc' },
      take: 30,
    }),
    prisma.userReelSignal.findMany({
      where: { userId },
      orderBy: { updatedAt: 'desc' },
      take: 100,
    }),
    prisma.follow.findMany({
      where: { followerId: userId },
      select: { followingId: true },
    }),
    prisma.savedVideo.findMany({
      where: { userId },
      include: { video: true },
      take: 40,
    }),
  ]);

  const signalVideoIds = signals.map((s) => s.videoId);
  const signalVideos = signalVideoIds.length
    ? await prisma.video.findMany({
        where: { id: { in: signalVideoIds } },
        select: { id: true, category: true },
      })
    : [];
  const signalVideoMap = new Map(signalVideos.map((v) => [v.id, v]));

  const likedTerms = likes.map((l) => ({
    terms: expandTerms(`${l.video.category} ${l.video.hashtags} ${l.video.caption} ${l.video.title}`),
    creatorId: l.video.creatorId,
    decay: recencyDecay(l.createdAt, 5),
  }));

  const searchTerms = searches.map((s) => ({
    terms: expandTerms(s.keyword),
    weight: Math.min(1, (1 + Math.log1p(s.searchCount)) * recencyDecay(s.lastSearchedAt, 7)),
  }));

  const categoryWeights = new Map<string, number>();
  const notInterestedIds = new Set<string>();
  const skippedIds = new Set<string>();
  const watchedIds = new Set<string>();
  const savedOrSharedVideoIds = new Set<string>(saves.map((s) => s.videoId));
  const savedOrSharedCategories = new Set<string>(saves.map((s) => s.video.category.toLowerCase()));

  for (const sig of signals) {
    const sigVideo = signalVideoMap.get(sig.videoId);
    const cat = (sigVideo?.category || 'general').toLowerCase();
    if (sig.isNotInterested || sig.isReported) notInterestedIds.add(sig.videoId);
    if (sig.isSkipped) skippedIds.add(sig.videoId);
    if (sig.isCompleted || sig.watchedSec >= 3) watchedIds.add(sig.videoId);
    if (sig.shared) {
      savedOrSharedVideoIds.add(sig.videoId);
      savedOrSharedCategories.add(cat);
    }
    const prev = categoryWeights.get(cat) || 0;
    const boost = (sig.isCompleted ? 1.5 : sig.watchedSec >= 5 ? 1.0 : 0.3) * recencyDecay(sig.updatedAt, 7);
    categoryWeights.set(cat, prev + boost);
  }

  for (const l of likes) {
    const cat = l.video.category.toLowerCase();
    categoryWeights.set(cat, (categoryWeights.get(cat) || 0) + 1.2 * recencyDecay(l.createdAt, 5));
  }

  const maxCat = Math.max(1, ...Array.from(categoryWeights.values()));
  for (const [k, v] of categoryWeights.entries()) {
    categoryWeights.set(k, v / maxCat);
  }

  const followedCreatorIds = new Set<string>(follows.map((f) => f.followingId));
  const hasActivity =
    likedTerms.length > 0 ||
    searchTerms.length > 0 ||
    signals.length > 0 ||
    followedCreatorIds.size > 0 ||
    saves.length > 0;

  return {
    userId,
    likedTerms,
    searchTerms,
    categoryWeights,
    savedOrSharedVideoIds,
    savedOrSharedCategories,
    followedCreatorIds,
    notInterestedIds,
    skippedIds,
    watchedIds,
    hasActivity,
  };
}
