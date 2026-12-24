import express from 'express';
import cors from 'cors';
import axios from 'axios';
import routes from './routes/routes.js';
import { BASEURL, FALLBACK_BASEURLS } from './src/config.js';

/**
 * Aplikasi scraper Otakudesu yang berjalan sebagai serverless function
 * di deployment yang sama dengan website, jadi clone memanggil API
 * lewat domain sendiri (path /v1/...) tanpa host terpisah.
 */
const app = express();

app.use(cors());
// Vercel meneruskan /v1/* ke function ini lewat query __path;
// kembalikan path aslinya supaya router scraper cocok.
app.use((req, _res, next) => {
  const parsed = new URL(req.url, 'http://localhost');
  const forwarded = parsed.searchParams.get('__path');
  if (forwarded) {
    parsed.searchParams.delete('__path');
    const query = parsed.searchParams.toString();
    req.url = forwarded + (query ? `?${query}` : '');
  } else if (req.url === '/api') {
    req.url = '/';
  } else if (req.url.startsWith('/api/')) {
    req.url = req.url.slice(4);
  }
  next();
});

const SOURCE_BASES = [...FALLBACK_BASEURLS, BASEURL];
const ALLOWED_HOSTS = new Set([
  ...SOURCE_BASES.map((base) => new URL(base).hostname),
  'otakudesu.show',
  'otakudesu.site'
]);

const browserHeaders = (referer: string) => ({
  'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
  Accept: 'text/html,application/xhtml+xml,image/avif,image/webp,image/apng,*/*;q=0.8',
  'Accept-Language': 'id-ID,id;q=0.9,en-US;q=0.8,en;q=0.7',
  Referer: referer
});

/**
 * URL sumber yang aman diproxy: hanya path di host Otakudesu yang
 * dikenal (domain utama/mirror), bukan URL bebas dari pengunjung.
 */
const parseSourceUrl = (raw: unknown): URL | undefined => {
  if (typeof raw !== 'string' || !raw) return undefined;
  try {
    const parsed = new URL(raw, `${BASEURL}/`);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return undefined;
    if (!ALLOWED_HOSTS.has(parsed.hostname)) return undefined;
    return parsed;
  } catch {
    return undefined;
  }
};

/** Kandidat URL di mirror dulu, baru domain utama, untuk path yang sama. */
const sourceCandidates = (parsed: URL): string[] => {
  const path = `${parsed.pathname}${parsed.search}`;
  return [...new Set([...SOURCE_BASES.map((base) => `${base}${path}`), parsed.toString()])];
};

/**
 * Proxy poster lewat domain sendiri. Poster di domain utama kena
 * 403 Cloudflare dari browser pengunjung maupun image proxy pihak
 * ketiga, sedangkan mirror melayani file yang sama; server yang
 * mengambilkannya dari mirror lalu meneruskan sebagai gambar.
 */
app.get('/v1/poster', async (req, res) => {
  const parsed = parseSourceUrl(req.query.url);
  if (!parsed || !parsed.pathname.startsWith('/wp-content/uploads/')) {
    return res.status(400).json({ status: 'Error', message: 'Invalid poster url' });
  }
  for (const candidate of sourceCandidates(parsed)) {
    try {
      const response = await axios.get<ArrayBuffer>(candidate, {
        headers: browserHeaders(`${new URL(candidate).origin}/`),
        timeout: 15000,
        responseType: 'arraybuffer',
        validateStatus: (status) => status === 200
      });
      const contentType = String(response.headers['content-type'] ?? '');
      if (!contentType.startsWith('image/')) continue;
      res.setHeader('Content-Type', contentType);
      res.setHeader('Cache-Control', 'public, max-age=86400, s-maxage=86400');
      res.setHeader('X-Content-Type-Options', 'nosniff');
      return res.status(200).send(Buffer.from(response.data));
    } catch {
      // coba kandidat berikutnya
    }
  }
  return res.status(502).json({ status: 'Error', message: 'Poster unavailable' });
});

/**
 * Proxy halaman embed player lewat domain sendiri. stream_url dari
 * sumber berbentuk path relatif /embed/...; kalau langsung dipasang
 * ke iframe, browser memuatnya dari domain clone (beranda sendiri),
 * dan kalau diarahkan ke mirror, X-Frame-Options SAMEORIGIN di sana
 * memblokir iframe lintas domain. Server mengambil HTML player dari
 * mirror dan meneruskannya dari domain sendiri supaya bisa diputar.
 */
app.get('/v1/embed', async (req, res) => {
  const parsed = parseSourceUrl(req.query.url);
  if (!parsed || !parsed.pathname.startsWith('/embed/')) {
    return res.status(400).json({ status: 'Error', message: 'Invalid embed url' });
  }
  for (const candidate of sourceCandidates(parsed)) {
    try {
      const response = await axios.get<string>(candidate, {
        headers: browserHeaders(`${new URL(candidate).origin}/`),
        timeout: 15000,
        responseType: 'text',
        validateStatus: (status) => status === 200
      });
      const origin = new URL(candidate).origin;
      const html = String(response.data).replace(
        /<base\s+href="\/([^"]*)">/i,
        `<base href="${origin}/$1">`
      );
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.setHeader('Cache-Control', 'private, max-age=300');
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader(
        'Content-Security-Policy',
        "default-src 'none'; script-src 'unsafe-inline' https: blob:; style-src 'unsafe-inline' https:; img-src https: data: blob:; media-src https: blob: data:; connect-src https: blob: data:; frame-src https:; font-src https: data:"
      );
      return res.status(200).send(html);
    } catch {
      // coba kandidat berikutnya
    }
  }
  return res.status(502).json({ status: 'Error', message: 'Stream unavailable' });
});

/**
 * Poster dan stream_url di respons API diarahkan ke proxy domain
 * sendiri di atas, supaya website tinggal memakainya apa adanya.
 */
const rewriteMediaUrls = (value: unknown): void => {
  if (Array.isArray(value)) {
    value.forEach(rewriteMediaUrls);
  } else if (value && typeof value === 'object') {
    for (const [key, entry] of Object.entries(value as Record<string, unknown>)) {
      if (key === 'poster' && typeof entry === 'string' && entry) {
        const absolute = entry.startsWith('/') ? `${BASEURL}${entry}` : entry;
        (value as Record<string, unknown>)[key] = `/v1/poster?url=${encodeURIComponent(absolute)}`;
      } else if (key === 'stream_url' && typeof entry === 'string' && entry) {
        const parsed = parseSourceUrl(entry);
        if (parsed && parsed.pathname.startsWith('/embed/')) {
          (value as Record<string, unknown>)[key] =
            `/v1/embed?url=${encodeURIComponent(`${parsed.pathname}${parsed.search}`)}`;
        }
      } else {
        rewriteMediaUrls(entry);
      }
    }
  }
};
app.use((_req, res, next) => {
  const json = res.json.bind(res);
  res.json = (body?: unknown) => {
    rewriteMediaUrls(body);
    return json(body);
  };
  next();
});

app.use(routes);

export default app;
