import { load } from 'cheerio';
import pagination from './pagination.js';
import mapGenres from './mapGenres.js';
import { slugFromUrl, absoluteUrl } from './slug.js';

const scrapeAnimeByGenre = (html: string) => {
  const $ = load(html);
  const result: {
    title: string | undefined,
    slug: string | undefined,
    poster: string | undefined,
    rating: string | undefined,
    episode_count: string | null,
    season: string | undefined,
    studio: string | undefined,
    genres: ReturnType<typeof mapGenres>,
    synopsis: string | undefined,
    otakudesu_url: string | undefined
  }[] = [];

  $('.venser .page .col-anime-con').each((_, element) => {
    const el = load(element);
    const episodeCount = el('.col-anime .col-anime-eps').text().replace(/[^0-9]/g, '').trim();
    const href = el('.col-anime .col-anime-trailer a').attr('href')
      ?? el('.col-anime .col-anime-title a').attr('href');
    result.push({
      title: el('.col-anime .col-anime-title a').text().trim(),
      slug: slugFromUrl(href, 'anime'),
      poster: el('.col-anime .col-anime-cover img').attr('src'),
      rating: el('.col-anime .col-anime-rating').text().trim() || undefined,
      episode_count: episodeCount === '' ? null : episodeCount,
      season: el('.col-anime .col-anime-date').text().trim(),
      studio: el('.col-anime .col-anime-studio').text().trim(),
      genres: mapGenres(el('.col-anime .col-anime-genre a').toString()),
      synopsis: el('.col-anime .col-synopsis p').text().trim(),
      otakudesu_url: absoluteUrl(href)
    });
  });

  return { anime: result, pagination: pagination(html) };
};

export default scrapeAnimeByGenre;
