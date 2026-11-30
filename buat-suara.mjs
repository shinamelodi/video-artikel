import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { MsEdgeTTS, OUTPUT_FORMAT } from 'msedge-tts';

const artikel = JSON.parse(fs.readFileSync('./src/artikel.json', 'utf-8'));
const suara = artikel.suara || 'id-ID-ArdiNeural';

fs.mkdirSync('./public/audio', { recursive: true });

// Hapus hanya file scene berlebih jika artikel baru punya scene lebih sedikit dari sebelumnya
const jumlahScene = artikel.scenes.length;
for (const fileLama of fs.readdirSync('./public/audio')) {
  const cocok = fileLama.match(/^scene-(\d+)\.mp3$/);
  if (cocok && parseInt(cocok[1], 10) > jumlahScene) {
    fs.unlinkSync(path.join('./public/audio', fileLama));
  }
}

function cariFfprobe() {
  const kandidat = [
    path.resolve('./node_modules/@remotion/compositor-win32-x64-msvc/ffprobe.exe'),
    'ffprobe',
  ];
  for (const p of kandidat) {
    if (p === 'ffprobe' || fs.existsSync(p)) return p;
  }
  return 'ffprobe';
}
const ffprobeBin = cariFfprobe();

function ukurDurasiAsli(fileMp3) {
  try {
    const out = execFileSync(
      ffprobeBin,
      ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=noprint_wrappers=1:nokey=1', fileMp3],
      { encoding: 'utf-8' }
    ).trim();
    const detik = parseFloat(out);
    if (!Number.isNaN(detik) && detik > 0) {
      return Math.round((detik + 0.5) * 10) / 10;
    }
  } catch {
    // Fallback
  }
  const ukuran = fs.statSync(fileMp3).size;
  return Math.max(4, Math.round(((ukuran / 4000) + 0.6) * 10) / 10);
}

function rapikanTeksUntukSuara(teks) {
  return teks
    .replace(/\bPBJ\b/g, 'pengadaan barang dan jasa')
    .replace(/\bK\/L\/PD\b/g, 'kementerian, lembaga, dan perangkat daerah')
    .replace(/\bPA\/KPA\b/g, 'pengguna anggaran atau kuasa pengguna anggaran')
    .replace(/\bPPK\b/g, 'Pejabat Pembuat Komitmen')
    .replace(/\bPokja\b/g, 'Kelompok Kerja')
    .replace(/\bRUP\b/g, 'Rencana Umum Pengadaan')
    .replace(/\bHPS\b/g, 'Harga Perkiraan Sendiri')
    .replace(/\bKAK\b/g, 'Kerangka Acuan Kerja')
    .replace(/\bBAST\b/g, 'Berita Acara Serah Terima')
    .replace(/\bPDN\b/g, 'Produk Dalam Negeri')
    .replace(/\bTKDN\b/g, 'Tingkat Komponen Dalam Negeri')
    .replace(/\bSPSE\b/g, 'S-P-S-E')
    .replace(/\bASN\b/g, 'A-S-N')
    .replace(/\bLKPP\b/g, 'L-K-P-P')
    .replace(/\bB3\b/g, 'B tiga')
    .replace(/\bSD\b/g, 'S-D')
    .replace(/(\d+)\/(\d{4})/g, 'nomor $1 tahun $2')
    .replace(/≤\s*Rp\s*/gi, 'maksimal ')
    .replace(/≥\s*Rp\s*/gi, 'minimal ')
    .replace(/(\d+)\+/g, '$1 atau lebih')
    .replace(/\//g, ' atau ');
}

const jeda = (ms) => new Promise((r) => setTimeout(r, ms));

async function buatAudioDenganRetry(teksAsli, fileTujuan, label) {
  const teksSuara = rapikanTeksUntukSuara(teksAsli);
  const fileSementara = `${fileTujuan}.tmp.mp3`;

  for (let percobaan = 1; percobaan <= 5; percobaan++) {
    try {
      console.log(`🎙️ Membuat suara ${label}${percobaan > 1 ? ` (percobaan ${percobaan}/5)` : ''}...`);
      const tts = new MsEdgeTTS();
      await tts.setMetadata(suara, OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3);
      const { audioStream } = tts.toStream(teksSuara);

      await new Promise((resolve, reject) => {
        const writeStream = fs.createWriteStream(fileSementara);
        audioStream.pipe(writeStream);
        audioStream.on('error', reject);
        writeStream.on('error', reject);
        writeStream.on('finish', resolve);
      });

      const ukuran = fs.existsSync(fileSementara) ? fs.statSync(fileSementara).size : 0;
      if (ukuran > 1024) {
        fs.renameSync(fileSementara, fileTujuan);
        const durasiAkurat = ukurDurasiAsli(fileTujuan);
        console.log(`   ⏱️ Durasi asli ${label}: ${durasiAkurat} detik`);
        await jeda(800);
        return durasiAkurat;
      }
      throw new Error('File audio kosong.');
    } catch (err) {
      if (fs.existsSync(fileSementara)) fs.unlinkSync(fileSementara);
      if (percobaan === 5) {
        throw new Error(`Gagal membuat audio ${label} setelah 5 kali percobaan: ${err.message}`);
      }
      await jeda(1500 * percobaan);
    }
  }
}

async function jalankan() {
  console.log(`📋 Terdeteksi ${jumlahScene} scene di src/artikel.json.`);

  artikel.cover.durasiDetik = await buatAudioDenganRetry(
    artikel.cover.narasi,
    './public/audio/cover.mp3',
    'Cover'
  );

  for (let i = 0; i < artikel.scenes.length; i++) {
    const s = artikel.scenes[i];
    s.durasiDetik = await buatAudioDenganRetry(
      s.narasi,
      `./public/audio/${s.id}.mp3`,
      `${s.id} (${i + 1}/${jumlahScene})`
    );
  }

  artikel.outro.durasiDetik = await buatAudioDenganRetry(
    artikel.outro.narasi,
    './public/audio/outro.mp3',
    'Outro'
  );

  fs.writeFileSync('./src/artikel.json', JSON.stringify(artikel, null, 2), 'utf-8');
  console.log('✅ Seluruh audio (Cover, 10 Scene, Outro) selesai & tersinkronisasi!');
}

jalankan();
