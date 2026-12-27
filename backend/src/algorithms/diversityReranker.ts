/**
 * Ensures creator and category diversity so consecutive reels are varied
 * and new creators retain fair visibility.
 */
export function diversifyReels<T extends { creatorId: string; category: string }>(ranked: T[]): T[] {
  const result: T[] = [];
  const remaining = [...ranked];

  while (remaining.length > 0) {
    const prev = result[result.length - 1];
    let pickIdx = 0;

    if (prev) {
      const altIdx = remaining.findIndex(
        (item) => item.creatorId !== prev.creatorId && item.category.toLowerCase() !== prev.category.toLowerCase()
      );
      if (altIdx !== -1 && altIdx <= 4) {
        pickIdx = altIdx;
      } else {
        const diffCreator = remaining.findIndex((item) => item.creatorId !== prev.creatorId);
        if (diffCreator !== -1 && diffCreator <= 4) pickIdx = diffCreator;
      }
    }

    result.push(remaining.splice(pickIdx, 1)[0]);
  }
  return result;
}
