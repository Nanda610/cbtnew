# Rencana Implementasi: Integrasi Aplikasi CBT di Google Blogger (Blogspot)

Rencana ini memaparkan langkah-langkah teknis untuk membuat kode penyematan (embed code) iFrame responsif layar penuh, mengonfigurasi izin akses kamera CCTV/audio, dan menyediakan komponen panduan interaktif di dalam aplikasi.

---

## User Review Required

> [!IMPORTANT]
> - **URL Aplikasi**: Menggunakan URL aplikasi tersinkronisasi `https://ais-pre-3vnzga6meuhtj4ka646czl-281895713608.asia-southeast1.run.app`.
> - **Izin Akses Kamera & Audio**: Kode iFrame dilengkapi dengan atribut `allow="camera; microphone; display-capture; autoplay; clipboard-write; fullscreen"` agar proctoring kamera CCTV dan audio pembaca soal (2761 - Indigo) tetap berfungsi normal saat di-embed di Blogger.

---

## Proposed Changes

### 1. Komponen Panduan Interaktif & Generator Kode Blogger
- **File Baru**: `src/components/admin/BloggerEmbedGuideModal.tsx`
- Menampilkan kode HTML siap pakai yang dapat disalin dengan 1-klik.
- Menyediakan tombol "Buka Layar Penuh" (*Fullscreen Button*) bawaan untuk kenyamanan siswa saat mengerjakan ujian di blog.
- Memberikan panduan bergambar/langkah demi langkah cara memasang kode HTML pada Postingan atau Halaman Baru di Google Blogger.

### 2. Integrasi Menu Dashboard Admin
- **File Modifikasi**: `src/components/admin/AdminDashboard.tsx`
- Menambahkan tombol menu "Integrasi Blogger / Embed HTML" pada header/toolbar dashboard admin agar proktor dapat mengambil kode penyematan kapan saja.

---

## Verification Plan

### Automated Tests & Compilations
- Menjalankan `lint_applet` untuk mengecek sintaks TypeScript dan import.
- Menjalankan `compile_applet` untuk memastikan aplikasi berhasil dikompilasi tanpa error.

### Manual Verification
- Menguji salin-tempel kode HTML generator.
- Memastikan atribut `allow="camera; ..."` bekerja secara aman pada iFrame.
