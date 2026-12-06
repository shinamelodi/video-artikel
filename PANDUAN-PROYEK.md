# PANDUAN PROYEK: GENERATOR VIDEO EDUKASI OTOMATIS (REMOTION)

Sistem produksi video edukasi otomatis berbasis Remotion untuk kanal **"Sobat Pengadaan"** (*"Memahami Aturan, Memudahkan Pengadaan"*) maupun materi edukasi umum/anak (`tampilkanLogo: false`). Seluruh video diproduksi dengan **narasi suara bersih tanpa musik latar belakang**.

## 1. Spesifikasi Lingkungan & Desain
- **Folder Proyek:** `D:\Apk\video-artikel` (folder relatif ke `../video-manim` untuk aset hybrid)
- **Framework & Paket:** Remotion 4 (React/TypeScript), `msedge-tts` (TTS Bahasa Indonesia gratis), `music-metadata` & `ffprobe` (pengukuran durasi & sinkronisasi segmen kalimat otomatis).
- **Aset Visual & Audio:**
  - `public/logo.png`: Logo resmi Sobat Pengadaan (aktif saat `tampilkanLogo: true`).
  - `public/audio/`: File MP3 hasil generate (`cover.mp3`, `scene-*.mp3`, `outro.mp3`) beserta cache `.cache-suara.json`.
  - `public/images/`: Gambar atau klip video MP4 ilustrasi (termasuk klip Manim dari `sync-hybrid.mjs`).
  - `out/`: Hasil akhir video render `.mp4` (diabaikan oleh Git).
- **Palet Warna Utama:** Background terang `#F8F8F6`, Navy `#1B2A4A`, Gold `#C9A961`, Muted Teal `#3D8B8B`.

## 2. Arsitektur File Proyek
1. **`src/artikel.json`**: Pusat data tunggal (*single source of truth*) berisi `fps` (30), `brand`, `tagline`, `tampilkanLogo`, `tampilkanSubtitle`, `suara`, `cover`, `scenes` (masing-masing dengan `id`, `judul`, `tataLetak`, `elemen`, `poin`, `narasi`, `timings`, `durasiDetik`, serta opsional `gambar`/`video`), dan `outro`.
2. **`buat-kerangka.mjs`**: Mengonversi file `.docx` atau `naskah.txt` menjadi kerangka `src/artikel.json`, memilih ikon vektor (`pilihIkonOtomatis`) serta tata letak (`alur`, `jembatan`, `siklus`, `peta_konsep`, `checklist`, `baris`) secara otomatis.
3. **`buat-suara.mjs`**: Membaca `src/artikel.json`, menormalkan pelafalan istilah PBJ/regulasi, menghasilkan audio narasi via Edge-TTS (`id-ID-ArdiNeural` / `id-ID-GadisNeural`) tanpa musik latar, mengukur durasi total dan `timings` per kalimat, lalu menyinkronkan `durasiDetik`, `timings`, dan `elemen[].detik` di `src/artikel.json`.
4. **`sync-hybrid.mjs`**: Menyalin klip video `.mp4` dari folder `video-manim/output/klip_hybrid` ke `public/images/`.
5. **`buat-aset.mjs`**: Generator aset visual multi-mode untuk `public/images/` (`--mode prompt` untuk NotebookLM/Gemini/Canva, `--mode svg` untuk aset vektor SVG lokal offline, `--mode gemini` via `GEMINI_API_KEY`, serta `--link` / `--unlink` ke `src/artikel.json`).
6. **`produksi.mjs`**: Memvalidasi ketersediaan aset visual di `public/images/`, menjalankan `buat-suara.mjs`, lalu merender video **Landscape (1920×1080)** dan **Vertikal (1080×1920)** ke folder `out/`.
6. **Enam Template Modular (masing-masing 16:9 Landscape & 9:16 Vertikal, total 12 komposisi):**
   - `src/Template1Infografis.tsx` (`T1-Infografis-*`): Kartu infografis bersih dengan tema adaptif.
   - `src/Template2Whiteboard.tsx` (`T2-Whiteboard-*`): Gaya papan tulis dengan garis stabilo & tanda centang.
   - `src/Template3Visual.tsx` (`T3-Visual-*`): *Split-screen* gambar/video MP4 dengan poin penjelasan dan subtitle.
   - `src/Template4Explainer.tsx` (`T4-Explainer-*`): *2D Vector Explainer* dengan 6 tata letak (`baris`, `siklus`, `jembatan`, `alur`, `checklist`, `peta_konsep`), 29 ikon SVG, dan subtitle otomatis.
   - `src/Template5MotionGraphic.tsx` (`T5-MotionGraphic-*`): Penjelasan *motion graphic* dinamis yang memadukan ilustrasi tematik beranimasi otomatis (atau gambar/video `gambar`/`video` di `public/images/`) dengan sorotan poin aktif per kalimat.
   - `src/Template6Storytelling.tsx` (`T6-Storytelling-*`): *2D Storytelling* bergaya cerita edukasi dengan panggung karakter 2D (`pencarian`, `urgensi`, `perbandingan`, `definisi`, `alur_pbj`), kotak kutipan inti, dan dukungan gambar/video cadangan.
7. **Komponen Bersama (`src/components/`):**
   - `SubtitleDinamis.tsx`: Komponen subtitle bersama yang mendukung sinkronisasi `timings` per kalimat.
   - `SceneTransition.tsx`: Transisi fade halus antar adegan dengan audio narasi tetap terpisah bersih.

## 3. SOP Produksi Sehari-hari
1. Siapkan artikel `.docx` atau `naskah.txt`, lalu susun kerangka:
   `npm run kerangka`
2. (Opsional) Siapkan aset visual untuk `T3-Visual` / `T5-MotionGraphic` / `T6-Storytelling`:
   - Salin klip Manim: `npm run sync-hybrid`
   - Buat prompt NotebookLM/Gemini (`ASET-PROMPTS.md`): `npm run aset -- --mode prompt`
   - Buat aset vektor lokal SVG offline: `npm run aset -- --mode svg --link`
   - Generate gambar via Gemini Imagen (`GEMINI_API_KEY`): `npm run aset -- --mode gemini --link`
3. Generate narasi suara & sinkronisasi timing:
   `npm run suara`
4. Pratinjau di Remotion Studio (`http://localhost:3000`):
   `npm run dev`
5. Render otomatis versi Landscape & Vertikal ke folder `out/`:
   - Template 4 (default): `npm run produksi`
   - Template lain: `npm run produksi -- T1-Infografis` / `T2-Whiteboard` / `T3-Visual` / `T5-MotionGraphic` / `T6-Storytelling`
6. Cek kualitas kode sebelum commit:
   `npm run lint`
