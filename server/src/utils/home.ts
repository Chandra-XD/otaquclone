import { load } from 'cheerio';
import { fetchHtml } from '../http.js';
import scrapeOngoingAnime from '../lib/scapeOngoingAnime.js';
import scrapeCompleteAnime from '../lib/scrapeCompleteAnime.js';
import type { ongoingAnime as ongoingAnimeType, completeAnime as completeAnimeType } from '../types/types.js';

const home = async (): Promise<{ ongoing_anime: ongoingAnimeType[], complete_anime: completeAnimeType[] }> => {
  const data = await fetchHtml('/');
  const $ = load(data);
  const ongoingAnimeEls = $('.venutama .rseries .rapi:first .venz ul li').toString();
  const completeAnimeEls = $('.venutama .rseries .rapi:last .venz ul li').toString();
  return { ongoing_anime: scrapeOngoingAnime(ongoingAnimeEls), complete_anime: scrapeCompleteAnime(completeAnimeEls) };
};

export default home;
