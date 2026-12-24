import { load } from 'cheerio';

const pagination = (html: string): false | {
  current_page: number;
  last_visible_page: number;
  has_next_page: boolean;
  next_page: number | null;
  has_previous_page: boolean;
  previous_page: number | null;
} => {
  const $ = load(html);
  const current_page = parseInt($('.pagination .pagenavix .page-numbers.current').first().text());
  if (!current_page) return false;
  const numbers = $('.pagination .pagenavix .page-numbers')
    .map((_, el) => parseInt($(el).text()))
    .get()
    .filter((n) => Number.isFinite(n));
  const last_visible_page = Math.max(current_page, ...numbers);
  const has_next_page = current_page < last_visible_page;
  return {
    current_page,
    last_visible_page,
    has_next_page,
    next_page: has_next_page ? current_page + 1 : null,
    has_previous_page: current_page > 1,
    previous_page: current_page > 1 ? current_page - 1 : null
  };
};

export default pagination;
