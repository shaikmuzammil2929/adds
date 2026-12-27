import { prisma } from '../lib/prisma';

/**
 * Item-based collaborative filtering:
 * Finds videos liked or saved by users who liked the same videos as the current user.
 */
export async function computeCollaborativeScores(userId: string): Promise<Map<string, number>> {
  const scores = new Map<string, number>();

  const userLikes = await prisma.videoLike.findMany({
    where: { userId },
    select: { videoId: true },
    orderBy: { createdAt: 'desc' },
    take: 25,
  });
  if (userLikes.length === 0) return scores;

  const likedVideoIds = userLikes.map((l) => l.videoId);
  const peerLikes = await prisma.videoLike.findMany({
    where: {
      videoId: { in: likedVideoIds },
      userId: { not: userId },
    },
    select: { userId: true },
    take: 100,
  });

  const peerIds = Array.from(new Set(peerLikes.map((p) => p.userId)));
  if (peerIds.length === 0) return scores;

  const candidateLikes = await prisma.videoLike.findMany({
    where: {
      userId: { in: peerIds },
      videoId: { notIn: likedVideoIds },
    },
    select: { videoId: true },
    take: 300,
  });

  let maxCount = 1;
  for (const row of candidateLikes) {
    const next = (scores.get(row.videoId) || 0) + 1;
    scores.set(row.videoId, next);
    if (next > maxCount) maxCount = next;
  }

  for (const [vid, count] of scores.entries()) {
    scores.set(vid, Math.min(1, count / maxCount));
  }
  return scores;
}
