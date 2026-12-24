# OtaquDesu
Anime streaming website made with otakudesu api/scraper

## Cara jalan

Website dan scraper API berjalan di deployment Vercel yang sama:
halaman statis di root, scraper sebagai serverless function di
`api/index.ts` (kode scraper di `server/`, dari repo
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

## Aplikasi Android

**[Download APK OtakuClone v1.0](https://github.com/Tjandraaaa/otaquclone/releases/download/v1.0/otakuclone.apk)**

Halaman rilis: https://github.com/Tjandraaaa/otaquclone/releases/tag/v1.0


Folder `android/` berisi aplikasi Android ringan yang membuka website
hosting (https://vipp-tv5.vercel.app) full screen di WebView, jadi
tampilannya sama persis dengan website-nya. Hosting tetap di Vercel;
aplikasi hanya memuat situs live, jadi update website langsung tampil
di aplikasi tanpa APK baru.

Fitur native-nya: tombol back mengikuti riwayat halaman, video bisa
fullscreen, ada indikator loading, dan layar coba lagi saat offline.

Build lokal (butuh JDK 17 dan Android SDK):

```bash
cd android
gradle assembleDebug
# APK: app/build/outputs/apk/debug/app-debug.apk
```

Setiap perubahan di `android/` juga dibuild otomatis oleh GitHub
Actions (workflow "Build Android APK") dan APK-nya tersedia sebagai
artifact.
