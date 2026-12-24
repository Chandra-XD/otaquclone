import { load } from 'cheerio';
import type { genre as genreType } from '../types/types.js';
import { slugFromUrl, absoluteUrl } from './slug.js';

const scrapeGenreLists = (html: string): genreType[] => {
  const $ = load(html);
  const result: genreType[] = [];
  const genres = $('#venkonten .vezone ul.genres li a').toString()
    .split('</a>')
    .filter((el) => el.trim() !== '')
    .map((el) => `${el}</a>`);

  genres.forEach((genre) => {
    const $ = load(genre);
    result.push({
      name: $('a').text(),
      slug: slugFromUrl($('a').attr('href'), 'genres'),
      otakudesu_url: absoluteUrl($('a').attr('href'))
    });
  });

  return result;
};

export default scrapeGenreLists;
