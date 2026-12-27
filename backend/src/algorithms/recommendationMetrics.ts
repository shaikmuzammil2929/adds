export interface RecommendationEvalInput {
  recommendedIds: string[];
  relevantIds: Set<string>;
  categories: string[];
  creatorIds: string[];
  completedCount: number;
  totalImpressions: number;
}

export function evaluateRecommendationQuality(input: RecommendationEvalInput, k = 10) {
  const topK = input.recommendedIds.slice(0, k);
  const hits = topK.filter((id) => input.relevantIds.has(id)).length;
  const precisionAtK = topK.length > 0 ? hits / topK.length : 0;
  const recallAtK = input.relevantIds.size > 0 ? hits / input.relevantIds.size : 0;

  let dcg = 0;
  let idcg = 0;
  for (let i = 0; i < topK.length; i += 1) {
    const rel = input.relevantIds.has(topK[i]) ? 1 : 0;
    dcg += rel / Math.log2(i + 2);
  }
  const idealHits = Math.min(topK.length, input.relevantIds.size);
  for (let i = 0; i < idealHits; i += 1) {
    idcg += 1 / Math.log2(i + 2);
  }
  const ndcgAtK = idcg > 0 ? dcg / idcg : 0;

  const uniqueCreators = new Set(input.creatorIds).size;
  const uniqueCategories = new Set(input.categories).size;

  return {
    precisionAtK: Number(precisionAtK.toFixed(4)),
    recallAtK: Number(recallAtK.toFixed(4)),
    ndcgAtK: Number(ndcgAtK.toFixed(4)),
    creatorDiversity: input.creatorIds.length > 0 ? Number((uniqueCreators / input.creatorIds.length).toFixed(4)) : 0,
    categoryDiversity: input.categories.length > 0 ? Number((uniqueCategories / input.categories.length).toFixed(4)) : 0,
    completionRate:
      input.totalImpressions > 0 ? Number((input.completedCount / input.totalImpressions).toFixed(4)) : 0,
  };
}
