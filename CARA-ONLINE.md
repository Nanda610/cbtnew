# Cara Meng-onlinekan Aplikasi CBT

Aplikasi ini butuh server Node yang menyimpan data ke disk. Vercel serverless tidak cocok karena
penyimpanan file tidak permanen. Pilih salah satu cara di bawah.

## Opsi 1 - Render (disarankan, ada disk permanen)

1. Push folder ini ke GitHub.
2. Buka https://dashboard.render.com → **New** → **Blueprint**.
3. Pilih repo Anda. Render membaca `render.yaml` otomatis.
4. Tunggu build selesai. Anda mendapat alamat seperti `https://cbt-app.onrender.com`.
5. Bagikan alamat itu. Semua perangkat melihat data yang sama dan berubah realtime.

Catatan: paket dengan disk permanen (`starter`) berbayar. Tanpa disk, data hilang saat server restart.

## Opsi 2 - VPS / komputer sekolah

```bash
npm install --legacy-peer-deps --ignore-scripts
npm run build
CBT_SELF_HOSTED=1 CBT_STATE_FILE=/var/lib/cbt/cbt_live_state.json npx tsx server.ts --prod --self-hosted
```

Buka port 3000 lewat reverse proxy (Nginx) dan domain sekolah.

## Opsi 3 - Jalankan lokal di jaringan sekolah

Klik `jalankan-app.bat`, lalu bagikan alamat `http://<IP-komputer>:3000`.

## Cara kerja sinkronisasi

- Admin menyimpan data → dikirim ke server → server menyimpan ke `cbt_live_state.json`.
- Server menyiarkan perubahan lewat SSE ke semua perangkat yang membuka tautan.
- Perangkat pengunjung menerapkan perubahan tanpa memuat ulang halaman.
- Data tetap ada setelah server restart karena tersimpan di disk.

## Cadangan

Salin berkas `cbt_live_state.json` secara berkala. Berkas ini berisi seluruh data ujian.
