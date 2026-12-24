import { fetchHtml } from '../http.js';
import scrapeAnimeByGenre from '../lib/scrapeAnimeByGenre.js';

const animeByGenre = async (genre: string, page: number | string = 1) => {
  const data = await fetchHtml(`/genres/${encodeURIComponent(genre)}/page/${page}`);
  return scrapeAnimeByGenre(data);
};

export default animeByGenre;
