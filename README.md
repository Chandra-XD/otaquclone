# OtaquDesu
Anime streaming website made with otakudesu api/scraper

## Cara jalan

Website dan scraper API berjalan di deployment Vercel yang sama:
halaman statis di root, scraper sebagai serverless function di
`api/[...path].ts` (kode scraper di `server/`, dari repo
[Tjandraaaa/otaqu-scraper](https://github.com/Tjandraaaa/otaqu-scraper)).
Frontend memanggil API lewat domain sendiri, misalnya `GET /v1/home`,
jadi tidak ada host API terpisah yang perlu dirawat.

Domain sumber bisa diganti lewat env `BASEURL` dan mirror cadangan
lewat `FALLBACK_BASEURLS` (dipakai kalau domain utama menolak request).

Jalan lokal:

```bash
npm install
npm run build
npm start          # API di http://localhost:3000/v1/home
```
