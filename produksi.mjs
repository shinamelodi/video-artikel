import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const artikel = JSON.parse(fs.readFileSync('./src/artikel.json', 'utf-8'));

const slugJudul = artikel.cover.judul
  .toLowerCase()
  .replace(/[^a-z0-9]+/g, '-')
  .replace(/^-|-$/g, '') || 'video-hasil';

const prefixTemplate = process.argv[2] || 'T4-Explainer';

function validasiAsetVisual() {
  const hilang = [];
  if (artikel.tampilkanLogo !== false && !fs.existsSync(path.resolve('./public/logo.png'))) {
    hilang.push('public/logo.png');
  }

  for (const s of artikel.scenes || []) {
    const media = s.gambar || s.video;
    if (media && !fs.existsSync(path.resolve('./public/images', media))) {
      hilang.push(`public/images/${media} (${s.id})`);
    }
  }

  if (hilang.length > 0) {
    console.warn('⚠️ Aset visual berikut dirujuk di src/artikel.json tetapi belum ditemukan:');
    for (const item of hilang) {
      console.warn(`   - ${item}`);
    }
    if (prefixTemplate === 'T3-Visual') {
      console.warn('   (T3-Visual akan menampilkan kartu cadangan untuk scene yang asetnya belum ada.)\n');
    }
  }
}

validasiAsetVisual();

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
