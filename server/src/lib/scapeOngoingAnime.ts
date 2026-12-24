import { load } from 'cheerio';
import type { ongoingAnime } from '../types/types.js';
import { slugFromUrl, absoluteUrl } from './slug.js';

const scrapeOngoingAnime = (html: string): ongoingAnime[] => {
  const result: ongoingAnime[] = [];
  const animes = html.split('</li>')
    .filter(item => item.trim() !== '')
    .map(item => `${item}</li>`);

  animes.forEach(anime => {
    const $ = load(anime);

    result.push({
      title: $('.detpost .thumb .thumbz .jdlflm').text(),
      slug: slugFromUrl($('.detpost .thumb a').attr('href'), 'anime'),
      poster: $('.detpost .thumb .thumbz img').attr('src'),
      current_episode: $('.detpost .epz').text().trim(),
      release_day: $('.detpost .epztipe').text().trim(),
      newest_release_date: $('.detpost .newnime').text(),
      otakudesu_url: absoluteUrl($('.detpost .thumb a').attr('href'))
    });
  });

  return result;
};

export default scrapeOngoingAnime;
