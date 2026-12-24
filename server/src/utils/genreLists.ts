import { fetchHtml } from '../http.js';
import scrapeGenreLists from '../lib/scrapeGenreLists.js';
import type { genre as genreType } from '../types/types.js';

const genreLists = async (): Promise<genreType[]> => {
  const data = await fetchHtml('/genre-list');
  return scrapeGenreLists(data);
};

export default genreLists;
