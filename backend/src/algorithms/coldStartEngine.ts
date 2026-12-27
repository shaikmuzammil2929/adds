import { computeTrendingScore, TrendingCandidate } from './trendingEngine';
import { recencyDecay } from './userInterestEngine';

export interface ColdStartCandidate extends TrendingCandidate {
  language?: string | null;
}

/**
 * Cold-start scoring for newly registered users with no interaction history yet:
 * prioritizes trending videos, preferred language match, and high-quality recent uploads.
 */
export function computeColdStartScore(video: ColdStartCandidate, preferredLanguage?: string): number {
  const trending = computeTrendingScore(video);
  const freshness = recencyDecay(video.createdAt, 7);
  const langMatch =
    preferredLanguage && video.language && video.language.toLowerCase() === preferredLanguage.toLowerCase()
      ? 1
      : 0.2;
  return Math.min(1, 0.55 * trending + 0.3 * freshness + 0.15 * langMatch);
}
