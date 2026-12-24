import { load } from 'cheerio';
import { slugFromUrl, absoluteUrl } from './slug.js';

const getBatch = (html: string) => {
  const $ = load(html);
  const batch = $('.venser #serieslist ~ .episodelist ul li:first-child span:first-child a').attr('href');
  const uploaded_at = $('.venser #serieslist ~ .episodelist ul li:first-child span.zeebr:first').text();

  return batch?.match('episode') ? null : {
    slug: slugFromUrl(batch, 'batch'),
    otakudesu_url: absoluteUrl(batch),
    uploaded_at
  };
};

export default getBatch;
