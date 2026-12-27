// eslint-disable-next-line @typescript-eslint/no-var-requires
const { MeiliSearch } = require('meilisearch') as { MeiliSearch: any };

let client: any = null;

export function getMeiliClient(): any | null {
  const host = process.env.MEILISEARCH_HOST;
  if (!host) return null;
  if (!client) {
    client = new MeiliSearch({
      host,
      apiKey: process.env.MEILISEARCH_API_KEY || undefined,
    });
  }
  return client;
}

export async function searchMeiliIndex<T = Record<string, any>>(
  indexName: 'videos' | 'users' | 'hashtags' | 'categories',
  query: string,
  limit = 20
): Promise<T[] | null> {
  const meili = getMeiliClient();
  if (!meili) return null;
  try {
    const res = await meili.index(indexName).search(query, { limit });
    return (res.hits as T[]) || [];
  } catch {
    return null;
  }
}
