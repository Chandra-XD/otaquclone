import { load, CheerioAPI } from 'cheerio';
import type { episode as episodeType } from '../types/types.js';
import { slugFromUrl, absoluteUrl } from './slug.js';

const scrapeEpisode = (html: string): episodeType | undefined => {
  const $ = load(html);
  const episode = getEpisodeTitle($);
  const stream_url = getStreamUrl($);
  const download_urls = createDownloadData($);
  const previous_episode = getPrevEpisode($);
  const next_episode = getNextEpisode($);
  const anime = getAnimeData($);
  
  if (!episode) return undefined;

  return {
    episode,
    anime,
    has_next_episode: next_episode ? true : false,
    next_episode,
    has_previous_episode: previous_episode ? true : false,
    previous_episode,
    stream_url,
    download_urls,
  };
};

const getEpisodeTitle = ($: CheerioAPI) => {
  return $('.venutama .posttl').text();
};

const getStreamUrl = ($: CheerioAPI) => {
  return $('#pembed iframe').attr('src');
};

const createDownloadData = ($: CheerioAPI) => {
  const mp4 = getMp4DownloadUrls($);
  const mkv = getMkvDownloadUrls($);
  return {
    mp4,
    mkv,
  };
};

const getMp4DownloadUrls = ($: CheerioAPI) => {
  const result = [];
  const mp4DownloadEls = $('.download ul:first li')
    .toString()
    .split('</li>')
    .filter((item) => item.trim() !== '')
    .map((item) => `${item}</li>`);

  for (const el of mp4DownloadEls) {
    const $ = load(el);
    const downloadUrls = $('a')
      .toString()
      .split('</a>')
      .filter((item) => item.trim() !== '')
      .map((item) => `${item}</a>`);
    const urls = [];

    for (const downloadUrl of downloadUrls) {
      const $ = load(downloadUrl);
      urls.push({
        provider: $('a').text(),
        url: $('a').attr('href'),
      });
    }
    result.push({
      resolution: $('strong').text()?.replace(/([A-z][A-z][0-9] )/, ''),
      urls,
    });
  }

  return result;
};

const getMkvDownloadUrls = ($: CheerioAPI) => {
  const result = [];
  const mp4DownloadEls = $('.download ul:last li')
    .toString()
    .split('</li>')
    .filter((item) => item.trim() !== '')
    .map((item) => `${item}</li>`);

  for (const el of mp4DownloadEls) {
    const $ = load(el);
    const downloadUrls = $('a')
      .toString()
      .split('</a>')
      .filter((item) => item.trim() !== '')
      .map((item) => `${item}</a>`);
    const urls = [];

    for (const url of downloadUrls) {
      const $ = load(url);
      urls.push({
        provider: $('a').text(),
        url: $('a').attr('href'),
      });
    }
    result.push({
      resolution: $('strong').text()?.replace(/([A-z][A-z][A-z] )/, ''),
      urls,
    });
  }

  return result;
};

const navEpisode = (href: string | undefined) => {
  const slug = slugFromUrl(href, 'episode');
  return slug ? { slug, otakudesu_url: absoluteUrl(href) } : null;
};

const getPrevEpisode = ($: CheerioAPI) => navEpisode($('.flir a:first').attr('href'));

const getNextEpisode = ($: CheerioAPI) => navEpisode($('.flir a:last').attr('href'));

const getAnimeData = ($: CheerioAPI) => {
  const href = $('.flir a').toArray()
    .map((el) => $(el).attr('href'))
    .find((link) => slugFromUrl(link, 'anime'));
  return { slug: slugFromUrl(href, 'anime'), otakudesu_url: absoluteUrl(href) };
};

export default scrapeEpisode;
