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

function renderLocalSvgAsset({ id, judul, subjudul, poin = [], nomorLabel = 'COVER' }) {
  const isChild = artikel.tampilkanLogo === false;
  const bg = isChild ? '#FFFBEB' : '#F8F8F6';
  const primary = isChild ? '#F97316' : '#1B2A4A';
  const accent = isChild ? '#38BDF8' : '#C9A961';
  const teal = isChild ? '#4ADE80' : '#3D8B8B';
  const textDark = '#1E293B';

  const titleLines = wrapText(judul, 30, 3);
  const subLines = wrapText(subjudul || poin[0] || '', 44, 2);
  const bullets = poin.slice(0, 3);

  const titleSvg = titleLines
    .map(
      (l, i) =>
        `<text x="96" y="${260 + i * 58}" font-family="Segoe UI, Arial, sans-serif" font-size="44" font-weight="800" fill="${primary}">${escapeXml(l)}</text>`
    )
    .join('\n  ');

  const subSvg = subLines
    .map(
      (l, i) =>
        `<text x="96" y="${455 + i * 36}" font-family="Segoe UI, Arial, sans-serif" font-size="25" font-weight="500" fill="#475569">${escapeXml(l)}</text>`
    )
    .join('\n  ');

  const bulletSvg = bullets
    .map((b, i) => {
      const wrapped = wrapText(b, 48, 1)[0] || b;
      const y = 550 + i * 68;
      return `
  <rect x="96" y="${y - 34}" width="1088" height="52" rx="12" fill="#FFFFFF" stroke="${teal}" stroke-width="2"/>
  <circle cx="128" cy="${y - 8}" r="10" fill="${accent}"/>
  <text x="154" y="${y}" font-family="Segoe UI, Arial, sans-serif" font-size="22" font-weight="600" fill="${textDark}">${escapeXml(wrapped)}</text>`;
    })
    .join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720" viewBox="0 0 1280 720">
  <rect width="1280" height="720" fill="${bg}"/>
  <circle cx="1140" cy="110" r="170" fill="${accent}" opacity="0.16"/>
  <circle cx="1200" cy="640" r="140" fill="${teal}" opacity="0.14"/>
  <rect x="96" y="72" width="12" height="620" rx="6" fill="${accent}" opacity="0.25"/>
  <rect x="96" y="88" width="220" height="44" rx="22" fill="${primary}"/>
  <text x="206" y="117" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="20" font-weight="700" fill="#FFFFFF">${escapeXml(nomorLabel)}</text>
  <text x="340" y="117" font-family="Segoe UI, Arial, sans-serif" font-size="22" font-weight="700" fill="${teal}">${escapeXml(artikel.brand || 'Sobat Pengadaan')}</text>
  ${titleSvg}
  ${subSvg}
  ${bulletSvg}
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
