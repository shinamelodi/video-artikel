import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);

function getArgValue(flag, defaultVal = null) {
  const idx = args.indexOf(flag);
  if (idx !== -1 && idx + 1 < args.length) return args[idx + 1];
  return defaultVal;
}

const mode = (getArgValue('--mode', 'prompt') || 'prompt').toLowerCase();
const shouldLink = args.includes('--link');
const shouldUnlink = args.includes('--unlink');
const overwrite = args.includes('--overwrite');

const artikelPath = path.resolve('./src/artikel.json');
if (!fs.existsSync(artikelPath)) {
  console.error('❌ File src/artikel.json tidak ditemukan. Jalankan npm run kerangka terlebih dahulu.');
  process.exit(1);
}

const artikel = JSON.parse(fs.readFileSync(artikelPath, 'utf-8'));
const imagesDir = path.resolve('./public/images');
fs.mkdirSync(imagesDir, { recursive: true });

function loadEnvKey(keyName) {
  if (process.env[keyName]) return process.env[keyName].trim();
  const envPath = path.resolve('./.env');
  if (fs.existsSync(envPath)) {
    const lines = fs.readFileSync(envPath, 'utf-8').split(/\r?\n/);
    for (const line of lines) {
      const m = line.match(/^\s*([A-Za-z0-9_]+)\s*=\s*(.+?)\s*$/);
      if (m && m[1] === keyName) {
        return m[2].replace(/^['"]|['"]$/g, '').trim();
      }
    }
  }
  return '';
}

function escapeXml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function wrapText(text, maxChars = 38, maxLines = 3) {
  const words = String(text || '').trim().split(/\s+/).filter(Boolean);
  const lines = [];
  let cur = '';
  for (const w of words) {
    if ((cur + ' ' + w).trim().length <= maxChars) {
      cur = (cur + ' ' + w).trim();
    } else {
      if (cur) lines.push(cur);
      cur = w;
      if (lines.length >= maxLines - 1) break;
    }
  }
  if (cur && lines.length < maxLines) lines.push(cur);
  return lines;
}

function buildVisualPrompt(item, isCover = false) {
  const brandStyle =
    artikel.tampilkanLogo === false
      ? 'bright cheerful flat vector educational illustration, warm pastel background (#FFFBEB), orange (#F97316) and sky blue (#38BDF8) accents, child-friendly, clean shapes, no text'
      : 'clean modern flat editorial vector illustration for Indonesian government procurement education, navy (#1B2A4A), muted teal (#3D8B8B), warm gold (#C9A961) on soft off-white (#F8F8F6) background, minimal geometric style, no text or watermarks';

  if (isCover) {
    return `16:9 widescreen cover illustration representing "${item.judul}". Context: ${item.subjudul || ''}. Style: ${brandStyle}.`;
  }
  const poinRingkas = Array.isArray(item.poin) ? item.poin.slice(0, 2).join('; ') : '';
  return `16:9 widescreen educational scene illustration for "${item.judul}". Key concepts: ${poinRingkas || item.narasi || ''}. Style: ${brandStyle}.`;
}

function generatePromptPack() {
  const lines = [
    `# Panduan & Prompt Generator Aset Visual`,
    ``,
    `- **Brand:** ${artikel.brand}`,
    `- **Judul Utama:** ${artikel.cover?.judul || ''}`,
    `- **Target Folder Aset:** \`public/images/\``,
    ``,
    `---`,
    ``,
    `## Opsi A: Gunakan dengan Google NotebookLM / Gemini`,
    `Salin ringkasan naskah di bawah ini sebagai sumber di **NotebookLM** (untuk membuat *Slide Deck / Infographic / Briefing*) atau **Gemini**:`,
    ``,
    '```text',
    `JUDUL: ${artikel.cover?.judul || ''}`,
    `SUBJUDUL: ${artikel.cover?.subjudul || ''}`,
    ``,
    ...(artikel.scenes || []).map(
      (s, i) => `${i + 1}. ${s.judul}\n   ${(s.poin || []).join(' | ')}`
    ),
    '```',
    ``,
    `---`,
    ``,
    `## Opsi B: Prompt Gambar per Adegan (Gemini / ImageFX / Canva AI)`,
    `Simpan hasil gambar ke \`public/images/\` sesuai nama file berikut, lalu jalankan \`node buat-aset.mjs --link\`:`,
    ``,
    `### 1. Cover (\`public/images/cover.png\`)`,
    `> ${buildVisualPrompt(artikel.cover || {}, true)}`,
    ``,
  ];

  (artikel.scenes || []).forEach((s, idx) => {
    lines.push(`### ${idx + 2}. ${s.id} — ${s.judul} (\`public/images/${s.id}.png\`)`);
    lines.push(`> ${buildVisualPrompt(s, false)}`);
    lines.push('');
  });

  const outPath = path.resolve('./ASET-PROMPTS.md');
  fs.writeFileSync(outPath, lines.join('\n'), 'utf-8');
  console.log(`✅ Prompt pack dibuat: ASET-PROMPTS.md (${(artikel.scenes || []).length + 1} aset).`);
}

function renderLocalSvgAsset({ id, judul, subjudul, poin = [] }) {
  const isChild = artikel.tampilkanLogo === false;
  const bg = isChild ? '#FFFBEB' : '#F8F8F6';
  const primary = isChild ? '#F97316' : '#1B2A4A';
  const accent = isChild ? '#38BDF8' : '#C9A961';
  const teal = isChild ? '#4ADE80' : '#3D8B8B';
  const card = '#FFFFFF';
  const teks = `${judul} ${subjudul} ${poin.join(' ')}`.toLowerCase();

  // Pilih ilustrasi vektor murni tanpa teks agar tidak menumpuk/terpotong di template
  let motif = '';
  if (id === 'cover') {
    motif = `
    <rect x="260" y="140" width="760" height="440" rx="36" fill="${card}" stroke="${primary}" stroke-width="8"/>
    <rect x="320" y="200" width="260" height="320" rx="22" fill="${primary}"/>
    <circle cx="450" cy="300" r="54" fill="${accent}"/>
    <rect x="365" y="385" width="170" height="22" rx="11" fill="#FFFFFF" opacity="0.9"/>
    <rect x="390" y="425" width="120" height="18" rx="9" fill="${teal}"/>
    <rect x="630" y="210" width="320" height="44" rx="14" fill="${teal}" opacity="0.2"/>
    <rect x="630" y="280" width="290" height="24" rx="12" fill="${primary}" opacity="0.16"/>
    <rect x="630" y="326" width="240" height="24" rx="12" fill="${primary}" opacity="0.12"/>
    <rect x="630" y="390" width="140" height="120" rx="20" fill="${accent}" opacity="0.22" stroke="${accent}" stroke-width="4"/>
    <rect x="795" y="390" width="140" height="120" rx="20" fill="${teal}" opacity="0.22" stroke="${teal}" stroke-width="4"/>`;
  } else if (/\b(aturan|hukum|perpres|manfaat|konsekuensi|perbandingan|vs)\b/.test(teks)) {
    motif = `
    <line x1="640" y1="140" x2="640" y2="550" stroke="${primary}" stroke-width="14" stroke-linecap="round"/>
    <rect x="520" y="540" width="240" height="32" rx="16" fill="${primary}"/>
    <line x1="380" y1="220" x2="900" y2="220" stroke="${accent}" stroke-width="14" stroke-linecap="round"/>
    <circle cx="640" cy="220" r="24" fill="${accent}" stroke="${primary}" stroke-width="6"/>
    <path d="M380 220 L310 380 L450 380 Z" fill="${teal}" opacity="0.22" stroke="${teal}" stroke-width="6"/>
    <path d="M295 380 Q380 445 465 380 Z" fill="${teal}"/>
    <path d="M900 220 L830 380 L970 380 Z" fill="${accent}" opacity="0.25" stroke="${accent}" stroke-width="6"/>
    <path d="M815 380 Q900 445 985 380 Z" fill="${accent}"/>`;
  } else if (/\b(mengapa|penting|tujuan|peluang|anggaran|apbn|apbd|uang|nilai)\b/.test(teks)) {
    motif = `
    <rect x="260" y="160" width="760" height="400" rx="30" fill="${card}" stroke="${primary}" stroke-width="7"/>
    <rect x="340" y="360" width="110" height="140" rx="16" fill="${teal}"/>
    <rect x="495" y="295" width="110" height="205" rx="16" fill="${accent}"/>
    <rect x="650" y="230" width="110" height="270" rx="16" fill="${primary}"/>
    <circle cx="885" cy="285" r="76" fill="${accent}" opacity="0.25" stroke="${accent}" stroke-width="7"/>
    <path d="M850 285 L875 312 L925 258" fill="none" stroke="${primary}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>`;
  } else if (/\b(penasaran|cari|identifikasi|definisi|apa itu|konsep)\b/.test(teks)) {
    motif = `
    <rect x="280" y="150" width="440" height="420" rx="28" fill="${card}" stroke="${primary}" stroke-width="8"/>
    <rect x="340" y="220" width="240" height="28" rx="14" fill="${primary}" opacity="0.22"/>
    <rect x="340" y="275" width="300" height="22" rx="11" fill="${teal}" opacity="0.35"/>
    <rect x="340" y="325" width="270" height="22" rx="11" fill="${primary}" opacity="0.16"/>
    <rect x="340" y="395" width="200" height="95" rx="18" fill="${accent}" opacity="0.25" stroke="${accent}" stroke-width="4"/>
    <circle cx="770" cy="320" r="135" fill="#FFFFFF" stroke="${teal}" stroke-width="18"/>
    <circle cx="770" cy="320" r="88" fill="${teal}" opacity="0.14"/>
    <line x1="868" y1="418" x2="975" y2="525" stroke="${primary}" stroke-width="26" stroke-linecap="round"/>`;
  } else {
    motif = `
    <rect x="260" y="180" width="220" height="340" rx="24" fill="${card}" stroke="${primary}" stroke-width="7"/>
    <rect x="530" y="180" width="220" height="340" rx="24" fill="${card}" stroke="${teal}" stroke-width="7"/>
    <rect x="800" y="180" width="220" height="340" rx="24" fill="${card}" stroke="${accent}" stroke-width="7"/>
    <circle cx="370" cy="275" r="46" fill="${primary}"/>
    <circle cx="640" cy="275" r="46" fill="${teal}"/>
    <circle cx="910" cy="275" r="46" fill="${accent}"/>
    <rect x="305" y="360" width="130" height="20" rx="10" fill="${primary}" opacity="0.2"/>
    <rect x="575" y="360" width="130" height="20" rx="10" fill="${teal}" opacity="0.25"/>
    <rect x="845" y="360" width="130" height="20" rx="10" fill="${accent}" opacity="0.35"/>`;
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720" viewBox="0 0 1280 720">
  <rect width="1280" height="720" fill="${bg}"/>
  <circle cx="150" cy="120" r="160" fill="${accent}" opacity="0.14"/>
  <circle cx="1140" cy="600" r="190" fill="${teal}" opacity="0.14"/>
  ${motif}
</svg>`;
}

function generateLocalSvgAssets() {
  const targets = [
    {
      id: 'cover',
      filename: 'cover.svg',
      judul: artikel.cover?.judul || 'COVER',
      subjudul: artikel.cover?.subjudul || '',
      poin: [],
      nomorLabel: 'COVER',
    },
    ...(artikel.scenes || []).map((s, idx) => ({
      id: s.id,
      filename: `${s.id}.svg`,
      judul: s.judul || s.id,
      subjudul: '',
      poin: s.poin || [],
      nomorLabel: `ADEGAN ${idx + 1}`,
    })),
  ];

  let created = 0;
  for (const item of targets) {
    const outFile = path.join(imagesDir, item.filename);
    if (!overwrite && fs.existsSync(outFile)) {
      console.log(`⏭ Lewati ${item.filename} (sudah ada, gunakan --overwrite untuk menimpa)`);
      continue;
    }
    fs.writeFileSync(outFile, renderLocalSvgAsset(item), 'utf-8');
    console.log(`🎨 Dibuat: public/images/${item.filename}`);
    created++;
  }
  console.log(`✅ Selesai generate ${created} aset vektor lokal SVG.`);
}

async function callGeminiImagen(prompt, outFile, apiKey) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/imagen-3.0-generate-002:predict?key=${encodeURIComponent(apiKey)}`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      instances: [{ prompt }],
      parameters: { sampleCount: 1, aspectRatio: '16:9' },
    }),
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`HTTP ${res.status}: ${body.slice(0, 240)}`);
  }

  const data = await res.json();
  const b64 = data?.predictions?.[0]?.bytesBase64Encoded;
  if (!b64) {
    throw new Error('Respons Gemini API tidak berisi bytesBase64Encoded.');
  }
  fs.writeFileSync(outFile, Buffer.from(b64, 'base64'));
}

async function generateGeminiAssets() {
  const apiKey = loadEnvKey('GEMINI_API_KEY');
  if (!apiKey) {
    console.error('❌ GEMINI_API_KEY tidak ditemukan di environment atau file .env.');
    console.error('   Set GEMINI_API_KEY, atau gunakan: node buat-aset.mjs --mode prompt / --mode svg');
    process.exit(1);
  }

  const jobs = [
    {
      filename: 'cover.png',
      prompt: buildVisualPrompt(artikel.cover || {}, true),
    },
    ...(artikel.scenes || []).map((s) => ({
      filename: `${s.id}.png`,
      prompt: buildVisualPrompt(s, false),
    })),
  ];

  for (const job of jobs) {
    const outFile = path.join(imagesDir, job.filename);
    if (!overwrite && fs.existsSync(outFile)) {
      console.log(`⏭ Lewati ${job.filename} (sudah ada)`);
      continue;
    }
    console.log(`✨ Generating ${job.filename} via Gemini Imagen...`);
    await callGeminiImagen(job.prompt, outFile, apiKey);
    console.log(`✅ Tersimpan: public/images/${job.filename}`);
  }
}

function findMatchingAsset(baseNames) {
  const files = fs.readdirSync(imagesDir);
  const exts = ['.mp4', '.png', '.jpg', '.jpeg', '.webp', '.svg'];
  for (const base of baseNames) {
    for (const ext of exts) {
      const hit = files.find((f) => f.toLowerCase() === `${base.toLowerCase()}${ext}`);
      if (hit) return hit;
    }
  }
  return null;
}

function linkAssetsToArtikelJson() {
  const coverAsset = findMatchingAsset(['cover', '00_cover']);
  if (coverAsset && artikel.cover) {
    artikel.cover.gambar = coverAsset;
    console.log(`🔗 cover -> ${coverAsset}`);
  }

  (artikel.scenes || []).forEach((s, idx) => {
    const num = String(idx + 1).padStart(2, '0');
    const hit = findMatchingAsset([s.id, `${num}_scene_${idx + 1}`, `scene_${idx + 1}`]);
    if (hit) {
      s.gambar = hit;
      console.log(`🔗 ${s.id} -> ${hit}`);
    }
  });

  fs.writeFileSync(artikelPath, JSON.stringify(artikel, null, 2), 'utf-8');
  console.log('✅ src/artikel.json diperbarui dengan referensi aset.');
}

function unlinkAssetsFromArtikelJson() {
  if (artikel.cover && 'gambar' in artikel.cover) delete artikel.cover.gambar;
  for (const s of artikel.scenes || []) {
    if ('gambar' in s) delete s.gambar;
    if ('video' in s) delete s.video;
  }
  fs.writeFileSync(artikelPath, JSON.stringify(artikel, null, 2), 'utf-8');
  console.log('✅ Referensi aset gambar/video dihapus dari src/artikel.json.');
}

async function main() {
  if (shouldUnlink) {
    unlinkAssetsFromArtikelJson();
    return;
  }

  if (mode === 'prompt') {
    generatePromptPack();
  } else if (mode === 'svg' || mode === 'lokal') {
    generateLocalSvgAssets();
  } else if (mode === 'gemini') {
    await generateGeminiAssets();
  } else {
    console.error(`❌ Mode tidak dikenal: ${mode}. Gunakan: prompt | svg | gemini`);
    process.exit(1);
  }

  if (shouldLink) {
    linkAssetsToArtikelJson();
  }
}

main().catch((err) => {
  console.error('❌ Error:', err.message);
  process.exit(1);
});
