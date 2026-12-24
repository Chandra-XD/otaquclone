import { fetchHtml } from '../http.js';
import getBatch from '../lib/getBatch.js';
import scrapeBatch from '../lib/scrapeBatch.js';

const batch = async ({ batchSlug, animeSlug }: { batchSlug?: string, animeSlug?: string }) => {
  let batch: string | undefined = batchSlug;
  if (animeSlug) {
    const data = await fetchHtml(`/anime/${encodeURIComponent(animeSlug)}`);
    batch = getBatch(data)?.slug;
  }
  if (!batch) return false;
  const data = await fetchHtml(`/batch/${encodeURIComponent(batch)}`);
  return scrapeBatch(data);
};

export default batch;
