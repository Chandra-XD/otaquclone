import { fetchHtml } from '../http.js';
import scrapeSingleAnime from '../lib/scrapeSingleAnime.js';
import type { anime as animeType } from '../types/types.js';

const anime = async (slug: string): Promise<animeType | undefined> => {
  const data = await fetchHtml(`/anime/${encodeURIComponent(slug)}`);
  return scrapeSingleAnime(data);
};

export default anime;
