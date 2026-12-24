import express from 'express';
import cors from 'cors';
import routes from './routes/routes.js';
import { BASEURL } from './src/config.js';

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

// Mirror kadang memberi URL poster relatif; jadikan absolut supaya
// website bisa menampilkannya lewat image proxy.
const absolutizePosters = (value: unknown): void => {
  if (Array.isArray(value)) {
    value.forEach(absolutizePosters);
  } else if (value && typeof value === 'object') {
    for (const [key, entry] of Object.entries(value as Record<string, unknown>)) {
      if (key === 'poster' && typeof entry === 'string' && entry.startsWith('/')) {
        (value as Record<string, unknown>)[key] = `${BASEURL}${entry}`;
      } else {
        absolutizePosters(entry);
      }
    }
  }
};
app.use((_req, res, next) => {
  const json = res.json.bind(res);
  res.json = (body?: unknown) => {
    absolutizePosters(body);
    return json(body);
  };
  next();
});

app.use(routes);

export default app;
