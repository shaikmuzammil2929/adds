import { recencyDecay } from './userInterestEngine';

export interface TrendingCandidate {
  id: string;
  verifiedViews: number;
  rawViews: number;
  likesCount: number;
  commentsCount: number;
  sharesCount: number;
  createdAt: Date | string;
}

export function computeTrendingScore(video: TrendingCandidate, maxEngagement = 100): number {
  const engagement =
    (video.verifiedViews || video.rawViews || 0) * 1 +
    (video.likesCount || 0) * 3 +
    (video.commentsCount || 0) * 4 +
    (video.sharesCount || 0) * 5;
  const normalized = Math.min(1, engagement / Math.max(1, maxEngagement));
  return Math.min(1, normalized * 0.75 + recencyDecay(video.createdAt, 10) * 0.25);
}
