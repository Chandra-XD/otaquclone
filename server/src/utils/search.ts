import { fetchHtml } from '../http.js';
import scrapesearchresult from '../lib/scrapeSearchResult.js';
import type { searchResultAnime } from '../types/types.js';

const search = async (keyword: string): Promise<searchResultAnime[]> => {
  const html = await fetchHtml(`/?s=${encodeURIComponent(keyword)}&post_type=anime`);
  return scrapesearchresult(html);
};

export default search;
