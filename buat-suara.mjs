import fs from 'fs';
import { MsEdgeTTS, OUTPUT_FORMAT } from 'msedge-tts';
import { parseFile } from 'music-metadata';

async function buatSatuAudio(tts, teks, fileAudio) {
  await new Promise((resolve, reject) => {
    const { audioStream } = tts.toStream(teks);
    const writeStream = fs.createWriteStream(fileAudio);
    audioStream.pipe(writeStream);
    writeStream.on('finish', resolve);
    writeStream.on('error', reject);
  });

  const metadata = await parseFile(fileAudio);
  const durasiAsli = metadata.format.duration || 5;
  return Number((durasiAsli + 0.6).toFixed(2));
}

async function prosesOtomatis() {
  const pathJson = 'src/artikel.json';
  const data = JSON.parse(fs.readFileSync(pathJson, 'utf-8'));

  const tts = new MsEdgeTTS();
  // Pilihan suara: 'id-ID-ArdiNeural' (Pria) atau 'id-ID-GadisNeural' (Wanita)
  await tts.setMetadata('id-ID-ArdiNeural', OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3);

  // 1. Suara Cover
  console.log('🎙️ Membuat suara Cover...');
  data.cover.durasiDetik = await buatSatuAudio(tts, data.cover.narasi, 'public/audio/cover.mp3');

  // 2. Suara tiap Scene Materi
  for (let i = 0; i < data.scenes.length; i++) {
    const scene = data.scenes[i];
    console.log(`🎙️ Membuat suara ${scene.id}...`);
    scene.durasiDetik = await buatSatuAudio(tts, scene.narasi, `public/audio/${scene.id}.mp3`);
  }

  // 3. Suara Outro
  console.log('🎙️ Membuat suara Outro...');
  data.outro.durasiDetik = await buatSatuAudio(tts, data.outro.narasi, 'public/audio/outro.mp3');

  fs.writeFileSync(pathJson, JSON.stringify(data, null, 2));
  console.log('✅ Semua suara (Cover, Materi, Outro) selesai & tersinkronisasi!');
}

prosesOtomatis();