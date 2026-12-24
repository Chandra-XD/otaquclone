import { load } from 'cheerio';
import type { completeAnime } from '../types/types.js';
import { slugFromUrl, absoluteUrl } from './slug.js';

const scrapeCompleteAnime = (html: string): completeAnime[] => {
  const result: completeAnime[] = [];
  const animes = html.split('</li>')
    .filter(item => item.trim() !== '')
    .map(item => `${item}</li>`);

  animes.forEach(anime => {
    const $ = load(anime);

    result.push({
      title: $('.detpost .thumb .thumbz .jdlflm').text(),
      slug: slugFromUrl($('.detpost .thumb a').attr('href'), 'anime'),
      poster: $('.detpost .thumb .thumbz img').attr('src'),
      episode_count: $('.detpost .epz').text().trim().replace(' Episode', ''),
      rating: $('.detpost .epztipe').text().trim(),
      last_release_date: $('.detpost .newnime').text(),
      otakudesu_url: absoluteUrl($('.detpost .thumb a').attr('href'))
    });
  });

  return result;
};

export default scrapeCompleteAnime;
