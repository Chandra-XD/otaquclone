import { load } from 'cheerio';
import type { genre as genreType } from '../types/types.js';
import { slugFromUrl, absoluteUrl } from './slug.js';

const mapGenres = (html: string | undefined): genreType[] => {
  if (!html) return [];
  const result: genreType[] = [];
  const genres = html.split('</a>')
    .filter(item => item.trim() !== '')
    .map(item => `${item}</a>`);

  genres.forEach(genre => {
    const $ = load(genre);

    result.push({
      name: $('a').text(),
      slug: slugFromUrl($('a').attr('href'), 'genres'),
      otakudesu_url: absoluteUrl($('a').attr('href'))
    });
  });

  return result;
};

export default mapGenres;