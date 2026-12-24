import 'dotenv/config';

const trimSlash = (url: string) => url.trim().replace(/\/+$/, '');

const validBaseUrl = (url: string): string | undefined => {
  try {
    const parsed = new URL(trimSlash(url));
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return undefined;
    return trimSlash(parsed.toString());
  } catch {
    return undefined;
  }
};

/** Parse daftar base URL dari env: buang yang tidak valid dan duplikat. */
export const parseBaseUrls = (value: string | undefined, fallback: string[]): string[] => {
  const urls = (value ?? '')
    .split(',')
    .map((url) => validBaseUrl(url))
    .filter((url): url is string => Boolean(url));
  const unique = [...new Set(urls)];
  return unique.length > 0 ? unique : fallback;
};

/** Domain resmi saat ini. Bisa diganti lewat env BASEURL kalau domain pindah lagi. */
export const BASEURL = parseBaseUrls(process.env.BASEURL, ['https://otakudesu.show'])[0];

/** Mirror cadangan, dipakai hanya kalau domain utama menolak request (mis. 403). */
export const FALLBACK_BASEURLS = parseBaseUrls(process.env.FALLBACK_BASEURLS, ['https://otakudesu.site'])
  .filter((base) => base !== BASEURL);
