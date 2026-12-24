import { fetchHtml } from '../http.js';
import scrapeAnimeEpisodes from '../lib/scrapeAnimeEpisodes.js';
import type { episode_list } from '../types/types.js';

const episodes = async (slug: string): Promise<episode_list[] | undefined> => {
  const data = await fetchHtml(`/anime/${encodeURIComponent(slug)}`);
  return scrapeAnimeEpisodes(data);
};

export default episodes;
