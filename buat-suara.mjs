import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { MsEdgeTTS, OUTPUT_FORMAT } from 'msedge-tts';
import { parseBuffer, parseFile } from 'music-metadata';

const artikel = JSON.parse(fs.readFileSync('./src/artikel.json', 'utf-8'));
const suara = artikel.suara || 'id-ID-ArdiNeural';

fs.mkdirSync('./public/audio', { recursive: true });

const cachePath = './public/audio/.cache-suara.json';
let cacheSuara = {};
if (fs.existsSync(cachePath)) {
  try {
    cacheSuara = JSON.parse(fs.readFileSync(cachePath, 'utf-8'));
  } catch {
    cacheSuara = {};
  }
}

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

async function ukurDurasiAsli(fileMp3) {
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
    // Fallback ke music-metadata jika ffprobe tidak tersedia
  }
  try {
    const meta = await parseFile(fileMp3);
    if (meta.format.duration && meta.format.duration > 0) {
      return Math.round((meta.format.duration + 0.5) * 10) / 10;
    }
  } catch {
    // Fallback ke estimasi ukuran file
  }
  const ukuran = fs.statSync(fileMp3).size;
  return Math.max(4, Math.round(((ukuran / 4000) + 0.6) * 10) / 10);
}

async function ukurDurasiBuffer(buffer) {
  try {
    const meta = await parseBuffer(buffer, { mimeType: 'audio/mpeg' });
    if (meta.format.duration && meta.format.duration > 0) {
      return meta.format.duration;
    }
  } catch {
    // Fallback berdasarkan bitrate 48 kbps (~6000 byte/detik)
  }
  return Math.max(0.5, buffer.length / 6000);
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
    .replace(/>\s*Rp\s*/gi, 'di atas ')
    .replace(/<\s*Rp\s*/gi, 'di bawah ')
    .replace(/≤/g, 'maksimal ')
    .replace(/≥/g, 'minimal ')
    .replace(/>/g, ' lebih dari ')
    .replace(/</g, ' kurang dari ')
    .replace(/&/g, ' dan ')
    .replace(/\+/g, ' ditambah ')
    .replace(/→/g, ', kemudian ')
    .replace(/\[\s*\]/g, '')
    .replace(/(\d+)\+/g, '$1 atau lebih')
    .replace(/\//g, ' atau ')
    .replace(/[—–]/g, ', ')
    .replace(/[^\w\s.,!?()-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function pecahKalimatUtama(teks) {
  const penandaTitik = '\u0000';
  const teksAman = teks
    .replace(/\b(No|Th|Thn|Rp|dll|dsb|dkk|Prof|Dr|Ir|H|Hj|a\.n|u\.p|s\.d)\./gi, `$1${penandaTitik}`)
    .replace(/(\d)\.(\d)/g, `$1${penandaTitik}$2`);

  const hasil = teksAman
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.replaceAll(penandaTitik, '.').replace(/\s+/g, ' ').trim())
    .filter((s) => /[a-zA-Z0-9]/.test(s));

  return hasil.length > 0 ? hasil : [teks.trim()];
}

function pecahKalimatPendek(teks) {
  const kalimatList = pecahKalimatUtama(teks);

  const hasil = [];
  for (const kal of kalimatList) {
    if (kal.length <= 200) {
      hasil.push(kal);
    } else {
      const sub = kal
        .split(/,\s+/)
        .map((s) => s.trim())
        .filter((s) => /[a-zA-Z0-9]/.test(s));
      hasil.push(...sub);
    }
  }
  return hasil.length > 0 ? hasil : [teks];
}

const jeda = (ms) => new Promise((r) => setTimeout(r, ms));

async function sintesisSatuPotongan(teksPotongan, label) {
  for (let percobaan = 1; percobaan <= 5; percobaan++) {
    try {
      const tts = new MsEdgeTTS();
      await tts.setMetadata(suara, OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3);
      const { audioStream } = tts.toStream(teksPotongan);

      const chunks = [];
      await new Promise((resolve, reject) => {
        audioStream.on('data', (chunk) => chunks.push(chunk));
        audioStream.on('error', reject);
        audioStream.on('end', resolve);
      });

      const buffer = Buffer.concat(chunks);
      if (buffer.length > 512) {
        return buffer;
      }
      throw new Error('Buffer audio terlalu kecil.');
    } catch (err) {
      if (percobaan === 5) {
        throw new Error(`Gagal pada ${label} ("${teksPotongan}"): ${err.message}`);
      }
      console.log(`   ↻ Mengulang ${label} (percobaan ${percobaan + 1}/5)...`);
      await jeda(1500 * percobaan);
    }
  }
}

async function buatAudioStabil(teksAsli, fileTujuan, label) {
  const teksSuara = rapikanTeksUntukSuara(teksAsli);
  const hash = crypto.createHash('md5').update(`${suara}:${teksSuara}`).digest('hex');
  const cacheEntry = cacheSuara[fileTujuan];
  const cacheHash = typeof cacheEntry === 'string' ? cacheEntry : cacheEntry?.hash;

  if (
    cacheHash === hash &&
    Array.isArray(cacheEntry?.timings) &&
    fs.existsSync(fileTujuan) &&
    fs.statSync(fileTujuan).size > 1024
  ) {
    const durasiCache = await ukurDurasiAsli(fileTujuan);
    console.log(`⚡ Melewati ${label} (sudah tersimpan, ${durasiCache} detik)`);
    return { durasiDetik: durasiCache, timings: cacheEntry.timings };
  }

  console.log(`🎙️ Membuat suara ${label}...`);
  const kalimatAsliList = pecahKalimatUtama(teksAsli);
  const gabunganBuffer = [];
  const timings = [];
  let waktuBerjalan = 0;

  for (let kIdx = 0; kIdx < kalimatAsliList.length; kIdx++) {
    const kalAsli = kalimatAsliList[kIdx];
    const teksKalSuara = rapikanTeksUntukSuara(kalAsli);
    const potonganList = pecahKalimatPendek(teksKalSuara);
    let durasiKalimat = 0;

    for (let idx = 0; idx < potonganList.length; idx++) {
      const buf = await sintesisSatuPotongan(
        potonganList[idx],
        `${label} kalimat ${kIdx + 1}/${kalimatAsliList.length}`
      );
      gabunganBuffer.push(buf);
      durasiKalimat += await ukurDurasiBuffer(buf);
      await jeda(500);
    }

    const mulai = Math.round(waktuBerjalan * 100) / 100;
    waktuBerjalan += durasiKalimat;
    const selesai = Math.round(waktuBerjalan * 100) / 100;
    timings.push({ teks: kalAsli, mulai, selesai });
  }

  const fileSementara = `${fileTujuan}.tmp.mp3`;
  fs.writeFileSync(fileSementara, Buffer.concat(gabunganBuffer));
  fs.renameSync(fileSementara, fileTujuan);

  const durasiAkurat = await ukurDurasiAsli(fileTujuan);
  cacheSuara[fileTujuan] = { hash, timings };
  fs.writeFileSync(cachePath, JSON.stringify(cacheSuara, null, 2), 'utf-8');

  console.log(`   ⏱️ Durasi asli ${label}: ${durasiAkurat} detik (${timings.length} segmen)`);
  await jeda(800);
  return { durasiDetik: durasiAkurat, timings };
}

async function jalankan() {
  console.log(`📋 Terdeteksi ${jumlahScene} scene di src/artikel.json.`);

  const resCover = await buatAudioStabil(
    artikel.cover.narasi,
    './public/audio/cover.mp3',
    'Cover'
  );
  artikel.cover.durasiDetik = resCover.durasiDetik;
  artikel.cover.timings = resCover.timings;

  for (let i = 0; i < artikel.scenes.length; i++) {
    const s = artikel.scenes[i];
    const resScene = await buatAudioStabil(
      s.narasi,
      `./public/audio/${s.id}.mp3`,
      `${s.id} (${i + 1}/${jumlahScene})`
    );
    s.durasiDetik = resScene.durasiDetik;
    s.timings = resScene.timings;

    if (Array.isArray(s.elemen) && s.elemen.length === resScene.timings.length) {
      s.elemen.forEach((el, idx) => {
        el.detik = Math.round((resScene.timings[idx].mulai + 0.1) * 10) / 10;
      });
    }
  }

  const resOutro = await buatAudioStabil(
    artikel.outro.narasi,
    './public/audio/outro.mp3',
    'Outro'
  );
  artikel.outro.durasiDetik = resOutro.durasiDetik;
  artikel.outro.timings = resOutro.timings;

  fs.writeFileSync('./src/artikel.json', JSON.stringify(artikel, null, 2), 'utf-8');
  console.log('✅ Seluruh audio & timings kalimat selesai tersinkronisasi!');
}

jalankan();
