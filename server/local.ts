import app from './app.js';

// Entry lokal untuk menjalankan scraper + clone tanpa Vercel:
// API di /v1/... pada port yang sama.
const port = Number(process.env.PORT ?? 3000);
app.listen(port, () => {
  console.log(`Scraper API listening on http://localhost:${port}/v1/home`);
});
