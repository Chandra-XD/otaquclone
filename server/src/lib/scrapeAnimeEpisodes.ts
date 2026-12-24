import { load } from 'cheerio';
import type { episode_list } from '../types/types.js';
import { slugFromUrl, absoluteUrl } from './slug.js';

const scrapeAnimeEpisodes = (html: string): episode_list[] | undefined => {
  const result: episode_list[] = [];
  let $ = load(html);
  $ = load(`<div> ${$('.episodelist').toString()}</div>`);
  const episodeList = $('.episodelist:nth-child(2) ul').html()?.split('</li>').filter(item => item.trim() !== '').map(item => `${item}</li>`);

  if (!episodeList) return undefined;

  for (const episode of episodeList) {
    const $ = load(episode);
    result.unshift({
      episode: $('li span:first a')?.text(),
      slug: slugFromUrl($('li span:first a')?.attr('href'), 'episode'),
      otakudesu_url: absoluteUrl($('li span:first a')?.attr('href'))
    });
  }

  return result;
};

export default scrapeAnimeEpisodes;
