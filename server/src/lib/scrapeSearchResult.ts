import { load } from 'cheerio';
import mapGenres from './mapGenres.js';
import type { searchResultAnime } from '../types/types.js';
import { slugFromUrl, absoluteUrl } from './slug.js';

const scrapeSearchResult = (html: string): searchResultAnime[] => {
  const $ = load(html);
  const animes = $('.chivsrc li').toString()
    .split('</li>')
    .filter(item => item.trim() !== '')
    .map(item => `${item}</li>`);
  const searchResult: searchResultAnime[] = [];

  animes.forEach(anime => {
    const $ = load(anime);
    const genres = mapGenres($('.set:nth-child(3)').html()?.replace('<b>Genres</b> : ', ''));

    searchResult.push({
      title: $('h2 a').text(),
      slug: slugFromUrl($('h2 a').attr('href'), 'anime'),
      poster: $('img').attr('src'),
      genres,
      status: $('.set:nth-child(4)').text()?.replace('Status : ', ''),
      rating: $('.set:last-child').text()?.replace('Rating : ', ''),
      url: absoluteUrl($('h2 a').attr('href'))
    });
  });

  return searchResult;
};

export default scrapeSearchResult;
