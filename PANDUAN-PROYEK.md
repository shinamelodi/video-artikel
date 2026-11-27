# RESUME FINAL PROYEK 1: GENERATOR VIDEO EDUKASI OTOMATIS (REMOTION)

Saya adalah pengguna non-programmer yang telah membangun sistem produksi video edukasi otomatis berbasis Remotion untuk kanal **"Sobat Pengadaan"** (Tagline: *"Memahami Aturan, Memudahkan Pengadaan"*).

## 1. Spesifikasi Lingkungan & Desain
- **Lokasi Folder:** `C:\Users\BP2JK JABAR\Desktop\video-artikel`
- **Framework & Paket:** Remotion (React/TypeScript), `msedge-tts` (suara narator Bahasa Indonesia gratis tanpa batas), `music-metadata` (sinkronisasi durasi audio-slide otomatis).
- **Aset Visual:** `public/logo.png` (logo resmi Sobat Pengadaan), `public/audio/` (tempat file MP3 tergenerate otomatis), `public/images/` (tempat gambar atau klip video ilustrasi).
- **Palet Warna Resmi:** Background terang `#F8F8F6`, Background gelap/Cover `#1B2A4A` (Navy), Aksen utama `#C9A961` (Gold), Aksen sekunder `#3D8B8B` (Muted Teal).

## 2. Arsitektur File Proyek
1. **`src/artikel.json`**: Pusat data tunggal (*single source of truth*) yang berisi `fps` (30), `brand`, `tagline`, `cover` (`judul`, `subjudul`, `narasi`, `durasiDetik`), `scenes` (array berisi `id`, `gambar`/`video` opsional, `judul`, `poin`, `narasi`, `durasiDetik`), dan `outro` (`judul`, `pesan`, `narasi`, `durasiDetik`).
2. **`buat-suara.mjs`**: Skrip otomatis yang membaca `src/artikel.json`, membuat file audio (`cover.mp3`, `scene-1.mp3` dst., `outro.mp3`) via Edge-TTS (`id-ID-ArdiNeural`), mengukur durasi presisi + jeda 0,6 detik, lalu memperbarui `durasiDetik` di `src/artikel.json`.
3. **Tiga Template Modular (Masing-masing mendukung 16:9 Landscape & 9:16 Vertikal):**
   - `src/Template1Infografis.tsx` (`T1-Infografis-Landscape` & `T1-Infografis-Vertikal`): Gaya kartu infografis bersih dengan progress bar.
   - `src/Template2Whiteboard.tsx` (`T2-Whiteboard-Landscape` & `T2-Whiteboard-Vertikal`): Gaya sketsa papan tulis dengan animasi garis stabilo dan tanda centang tergambar otomatis.
   - `src/Template3Visual.tsx` (`T3-Visual-Landscape` & `T3-Visual-Vertikal`): Gaya *split-screen* yang memadukan panel visual (gambar statis maupun klip video animasi MP4) di satu sisi dan poin penjelasan di sisi lain.
4. **`src/Root.tsx`**: Menghubungkan `src/artikel.json` dengan keenam komposisi render dari Template 1, 2, dan 3.

## 3. SOP Produksi Sehari-hari
1. Susun atau perbarui isi konten di `src/artikel.json`.
2. Jalankan `node buat-suara.mjs` di terminal VS Code.
3. Jalankan `npm run dev` dan klik **Render** pada komposisi template yang dipilih di `localhost:3000`.

Jika suatu saat kamu membuka ruang obrolan baru, cukup salin seluruh isi catatan tersebut, tempelkan di chat baru, lalu tambahkan satu kalimat perintah di paling bawah—misalnya:

"Berdasarkan konteks proyek di atas, tolong ubah artikel berikut menjadi format src/artikel.json..." atau
