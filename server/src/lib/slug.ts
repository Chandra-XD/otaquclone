import { BASEURL } from '../config.js';

/** Ambil slug dari URL absolut maupun relatif, contoh /anime/naruto-sub-indo/ -> naruto-sub-indo. */
export const slugFromUrl = (url: string | undefined, segment: string): string | undefined => {
  if (!url) return undefined;
  return url.match(new RegExp(`/${segment}/([^/?#]+)`))?.[1];
};

/** Jadikan URL relatif absolut terhadap domain utama. */
export const absoluteUrl = (url: string | undefined): string | undefined => {
  if (!url) return undefined;
  return new URL(url, `${BASEURL}/`).toString();
};
