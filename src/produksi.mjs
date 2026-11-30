import { execSync } from 'node:child_process';
import fs from 'node:fs';

const artikel = JSON.parse(fs.readFileSync('./src/artikel.json', 'utf-8'));

// Buat nama file otomatis dari judul cover
const slugJudul = artikel.cover.judul
  .toLowerCase()
  .replace(/[^a-z0-9]+/g, '-')
  .replace(/^-|-$/g, '') || 'video-hasil';

// Pilihan template default: T4-Explainer (bisa diganti lewat argumen, misal: node produksi.mjs T1-Infografis)
const prefixTemplate = process.argv[2] || 'T4-Explainer';

fs.mkdirSync('./out', { recursive: true });

console.log('🎙️ 1/3 Membuat audio narasi bersih tanpa musik latar...');
execSync('node buat-suara.mjs', { stdio: 'inherit' });

const fileLandscape = `out/${slugJudul}-${prefixTemplate}-landscape.mp4`;
console.log(`\n🎬 2/3 Merender ${prefixTemplate}-Landscape -> ${fileLandscape}`);
execSync(`npx remotion render ${prefixTemplate}-Landscape "${fileLandscape}"`, { stdio: 'inherit' });

const fileVertikal = `out/${slugJudul}-${prefixTemplate}-vertikal.mp4`;
console.log(`\n📱 3/3 Merender ${prefixTemplate}-Vertikal -> ${fileVertikal}`);
execSync(`npx remotion render ${prefixTemplate}-Vertikal "${fileVertikal}"`, { stdio: 'inherit' });

console.log('\n🎉 SELESAI! Kedua video siap digunakan di folder out/');