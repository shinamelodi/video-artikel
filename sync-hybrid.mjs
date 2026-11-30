import fs from 'node:fs';
import path from 'node:path';

const kandidatSumber = [
  path.resolve('../video-manim/output/klip_hybrid'),
  'D:/New folder/video-manim/output/klip_hybrid',
  path.join(process.env.USERPROFILE || '', 'Desktop/video-manim/output/klip_hybrid'),
];

const folderSumber = kandidatSumber.find((p) => fs.existsSync(p));
const folderTujuan = path.resolve('./public/images');

if (!folderSumber) {
  console.log('⚠️ Folder video-manim/output/klip_hybrid belum ditemukan.');
  process.exit(0);
}

fs.mkdirSync(folderTujuan, { recursive: true });
const daftarMp4 = fs.readdirSync(folderSumber).filter((f) => f.endsWith('.mp4'));

for (const file of daftarMp4) {
  fs.copyFileSync(path.join(folderSumber, file), path.join(folderTujuan, file));
  console.log(`✅ Tersalin ke public/images/: ${file}`);
}

console.log(`\n🎬 Total ${daftarMp4.length} klip Manim siap dipakai di Remotion.`);
