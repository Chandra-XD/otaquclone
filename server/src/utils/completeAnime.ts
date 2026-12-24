import { load } from 'cheerio';
import { fetchHtml } from '../http.js';
import pagination from '../lib/pagination.js';
import scrapeCompleteAnime from '../lib/scrapeCompleteAnime.js';

const completeAnime = async (page: number | string = 1) => {
  const data = await fetchHtml(`/complete-anime/page/${page}`);
  const $ = load(data);
  const completeAnimeEls = $('.venutama .rseries .rapi .venz ul li').toString();
  return { paginationData: pagination($('.pagination').toString()), completeAnimeData: scrapeCompleteAnime(completeAnimeEls) };
};

export default completeAnime;
