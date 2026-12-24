import { load } from 'cheerio';
import { fetchHtml } from '../http.js';
import pagination from '../lib/pagination.js';
import scrapeOngoingAnime from '../lib/scapeOngoingAnime.js';

const ongoingAnime = async (page: number | string = 1) => {
  const data = await fetchHtml(`/ongoing-anime/page/${page}`);
  const $ = load(data);
  const ongoingAnimeEls = $('.venutama .rseries .rapi .venz ul li').toString();
  return { paginationData: pagination($('.pagination').toString()), ongoingAnimeData: scrapeOngoingAnime(ongoingAnimeEls) };
};

export default ongoingAnime;
