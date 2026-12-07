import React, { useState } from 'react';
import {
  AbsoluteFill,
  Html5Video,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import artikelData from './artikel.json';
import { SubtitleDinamis, type SubtitleTiming } from './components/SubtitleDinamis';

export type TipeAdeganCerita =
  | 'pencarian'
  | 'urgensi'
  | 'perbandingan'
  | 'definisi'
  | 'alur_pbj';

export type LayerCerita = {
  file: string;
  peran: 'latar' | 'karakter' | 'objek' | 'tangan';
  x?: number;
  y?: number;
  skala?: number;
  detikMulai?: number;
};

type SceneStoryConfig = {
  id: string;
  judul: string;
  poin: string[];
  tipeCerita?: TipeAdeganCerita;
  kutipan?: string;
  layers?: LayerCerita[];
  gambar?: string;
  video?: string;
  narasi?: string;
  timings?: SubtitleTiming[];
};

const config = artikelData as {
  brand?: string;
  tampilkanLogo?: boolean;
  tampilkanSubtitle?: boolean;
  cover?: {
    judul?: string;
    subjudul?: string;
    narasi?: string;
    timings?: SubtitleTiming[];
    gambar?: string;
    layers?: LayerCerita[];
  };
  scenes?: SceneStoryConfig[];
  outro?: {
    narasi?: string;
    timings?: SubtitleTiming[];
  };
};

const tampilkanLogo = config.tampilkanLogo !== false;
const tampilkanSubtitle = config.tampilkanSubtitle !== false;

export const bgStoryGelap = '#13203B';
export const bgStoryTerang = '#F7F5F0';

const palet = {
  navy: '#1B2A4A',
  navyGelap: '#13203B',
  emas: '#C9A961',
  teal: '#3D8B8B',
  krem: '#F7F5F0',
  putih: '#FFFFFF',
  teksUtama: '#1E293B',
  teksRedup: '#475569',
  hijau: '#16A34A',
  hijauMuda: '#DCFCE7',
  merah: '#DC2626',
  merahMuda: '#FEE2E2',
};

const isVideoFile = (filename?: string): boolean => {
  if (!filename) return false;
  const lower = filename.toLowerCase();
  return lower.endsWith('.mp4') || lower.endsWith('.webm') || lower.endsWith('.mov');
};

const resolveMediaPath = (filename: string): string => {
  const clean = filename.replace(/^\/+/, '');
  return staticFile(clean.startsWith('images/') ? clean : `images/${clean}`);
};

const cekTopikPBJ = (judul: string, poin: string[]): boolean => {
  const gabungan = `${config.brand ?? ''} ${judul} ${poin.join(' ')}`.toLowerCase();
  return /\b(pbj|pbjp|pengadaan|tender|katalog|perpres|lkpp|swakelola|penyedia|kontrak|apbn|apbd|ppk|pokja|rup|hps)\b/.test(
    gabungan
  );
};

const SubtitleStory: React.FC<{ narasi?: string; timings?: SubtitleTiming[] }> = ({
  narasi,
  timings,
}) => (
  <SubtitleDinamis
    narasi={narasi}
    timings={timings}
    tampilkan={tampilkanSubtitle}
    backgroundColor="rgba(19, 32, 59, 0.94)"
    borderColor={palet.emas}
    bottomVertical={76}
    bottomLandscape={28}
    boxShadow="0 10px 26px rgba(0, 0, 0, 0.28)"
  />
);

// ==========================================
// 1. KOMPOSITOR MULTI-LAYER (ASET KUSTOM TERPISAH)
// ==========================================
const PanggungMultiLayer: React.FC<{
  layers: LayerCerita[];
  onSemuaError: () => void;
}> = ({ layers, onSemuaError }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const [errorSet, setErrorSet] = useState<Record<number, boolean>>({});

  const jumlahError = Object.keys(errorSet).length;
  if (jumlahError >= layers.length) {
    onSemuaError();
    return null;
  }

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        overflow: 'hidden',
        backgroundColor: '#E8EEF5',
      }}
    >
      {layers.map((layer, idx) => {
        if (errorSet[idx]) return null;

        const mulaiFrame = Math.round((layer.detikMulai ?? idx * 0.25) * fps);
        const masuk = spring({
          frame: Math.max(0, frame - mulaiFrame),
          fps,
          from: layer.peran === 'latar' ? 1 : 0,
          to: 1,
          config: { damping: 14 },
        });

        const panLatarX = interpolate(frame, [0, durationInFrames], [-16, 16], {
          extrapolateRight: 'clamp',
        });
        const napasY = Math.sin(frame * 0.08) * 4;
        const ayunSudut = Math.sin(frame * 0.09) * 7;
        const apungY = Math.cos(frame * 0.07) * 6;

        const skalaDasar = layer.skala ?? 1;
        let transformasi = `translate(-50%, -50%) scale(${skalaDasar * masuk})`;

        if (layer.peran === 'latar') {
          transformasi = `translate(calc(-50% + ${panLatarX}px), -50%) scale(${1.08 * skalaDasar})`;
        } else if (layer.peran === 'karakter') {
          transformasi += ` translateY(${napasY}px)`;
        } else if (layer.peran === 'tangan') {
          transformasi += ` rotate(${ayunSudut}deg)`;
        } else if (layer.peran === 'objek') {
          transformasi += ` translateY(${apungY}px)`;
        }

        return (
          <Img
            key={`${layer.file}-${idx}`}
            src={resolveMediaPath(layer.file)}
            onError={() => setErrorSet((prev) => ({ ...prev, [idx]: true }))}
            style={{
              position: 'absolute',
              left: `${layer.x ?? 50}%`,
              top: `${layer.y ?? 50}%`,
              width: layer.peran === 'latar' ? '100%' : 'auto',
              height: layer.peran === 'latar' ? '100%' : '72%',
              objectFit: layer.peran === 'latar' ? 'cover' : 'contain',
              opacity: frame >= mulaiFrame ? masuk : 0,
              transform: transformasi,
              transformOrigin: layer.peran === 'tangan' ? '20% 20%' : 'center center',
              zIndex: idx + 1,
            }}
          />
        );
      })}
    </div>
  );
};

// ==========================================
// 2. PANGGUNG VISUAL CERITA 2D BAWAAN (FALLBACK OTOMATIS)
// ==========================================
const PanggungCerita2D: React.FC<{
  tipe: TipeAdeganCerita;
  judul: string;
  poin: string[];
}> = ({ tipe, judul, poin }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const isTopikPBJ = cekTopikPBJ(judul, poin);

  const panLatar = interpolate(frame, [0, durationInFrames], [-14, 14], {
    extrapolateRight: 'clamp',
  });
  const napasKarakter = Math.sin(frame * 0.08) * 3;
  const ayunLengan = Math.sin(frame * 0.07) * 5;
  const apungIkon = Math.sin(frame * 0.06) * 7;
  const muncul = spring({ frame, fps, from: 0.92, to: 1, config: { damping: 14 } });

  // ADEGAN 1: TOKOH MULAI MENCARI TAHU
  if (tipe === 'pencarian') {
    const tandaTanyaScale = spring({
      frame: Math.max(0, frame - 10),
      fps,
      from: 0,
      to: 1,
      config: { damping: 10 },
    });
    const cahayaLayar = 0.75 + Math.sin(frame * 0.12) * 0.2;

    return (
      <svg
        width="100%"
        height="100%"
        viewBox="0 0 640 460"
        preserveAspectRatio="xMidYMid slice"
        style={{ transform: `scale(${muncul})` }}
      >
        <rect width="640" height="460" fill="#E8EEF5" />
        <g transform={`translate(${panLatar * 0.5}, 0)`}>
          <rect x="64" y="48" width="180" height="150" rx="12" fill="#BAE6FD" stroke={palet.navy} strokeWidth="5" />
          <line x1="154" y1="48" x2="154" y2="198" stroke={palet.navy} strokeWidth="4" />
          <line x1="64" y1="123" x2="244" y2="123" stroke={palet.navy} strokeWidth="4" />
          <circle cx="112" cy="92" r="18" fill="#FDE047" />

          <rect x="430" y="72" width="150" height="16" rx="4" fill={palet.emas} stroke={palet.navy} strokeWidth="4" />
          <rect x="445" y="34" width="22" height="38" rx="3" fill={palet.teal} stroke={palet.navy} strokeWidth="3" />
          <rect x="472" y="28" width="24" height="44" rx="3" fill={palet.navy} />
          <rect x="502" y="38" width="20" height="34" rx="3" fill="#F97316" stroke={palet.navy} strokeWidth="3" />
        </g>

        <rect x="40" y="318" width="560" height="22" rx="8" fill={palet.emas} stroke={palet.navy} strokeWidth="5" />
        <rect x="85" y="340" width="22" height="120" fill={palet.navy} />
        <rect x="530" y="340" width="22" height="120" fill={palet.navy} />

        <g transform={`translate(0, ${napasKarakter})`}>
          <path
            d="M155 318C155 245 190 215 245 215C300 215 335 245 335 318Z"
            fill={palet.teal}
            stroke={palet.navy}
            strokeWidth="5"
          />
          <polygon points="225,215 245,244 265,215" fill="#FFFFFF" stroke={palet.navy} strokeWidth="4" />
          <rect x="232" y="182" width="26" height="36" rx="10" fill="#FDBA74" stroke={palet.navy} strokeWidth="4" />
          <circle cx="245" cy="146" r="44" fill="#FDBA74" stroke={palet.navy} strokeWidth="5" />
          <path
            d="M201 142C201 112 222 96 248 96C276 96 292 114 289 140C274 124 226 122 201 142Z"
            fill={palet.navy}
          />
          <g transform={`translate(295, 255) rotate(${ayunLengan})`}>
            <rect x="0" y="0" width="68" height="22" rx="11" fill="#FDBA74" stroke={palet.navy} strokeWidth="4" />
          </g>
        </g>

        <polygon
          points="345,318 465,318 492,232 372,232"
          fill={palet.navy}
          stroke={palet.navy}
          strokeWidth="5"
          strokeLinejoin="round"
        />
        <polygon points="356,310 456,310 480,240 380,240" fill="#38BDF8" opacity={cahayaLayar} />
        <rect x="315" y="310" width="155" height="10" rx="5" fill="#94A3B8" stroke={palet.navy} strokeWidth="4" />

        <g transform={`translate(455, 118) scale(${tandaTanyaScale})`}>
          <rect x="-118" y="-56" width="236" height="92" rx="22" fill="#FFFFFF" stroke={palet.navy} strokeWidth="5" />
          <circle cx="-85" cy="52" r="10" fill="#FFFFFF" stroke={palet.navy} strokeWidth="4" />
          <circle cx="-105" cy="70" r="6" fill="#FFFFFF" stroke={palet.navy} strokeWidth="3" />
          <text x="0" y="-16" textAnchor="middle" fontSize="22" fontWeight="900" fill={palet.navy}>
            {isTopikPBJ ? 'APA ITU PBJ' : 'APA INTI'}
          </text>
          <text x="0" y="14" textAnchor="middle" fontSize="20" fontWeight="800" fill={palet.teal}>
            {isTopikPBJ ? 'PEMERINTAH?' : 'MATERI INI?'}
          </text>
        </g>
      </svg>
    );
  }

  // ADEGAN 2: URGENSI / MENGAPA PENTING DIPAHAMI
  if (tipe === 'urgensi') {
    const pilarData = isTopikPBJ
      ? [
          { label: 'APARATUR / PPK', sub1: 'Kelola Anggaran', sub2: 'Negara', warna: palet.navy, teks: '#FFFFFF' },
          { label: 'PELAKU USAHA', sub1: 'Peluang Pasar', sub2: 'Resmi', warna: palet.teal, teks: '#FFFFFF' },
          { label: 'MASYARAKAT', sub1: 'Kawal Layanan', sub2: 'Publik', warna: palet.emas, teks: palet.navy },
        ]
      : [
          { label: 'PEMAHAMAN', sub1: 'Kuasai Konsep', sub2: 'Dasar', warna: palet.navy, teks: '#FFFFFF' },
          { label: 'PENERAPAN', sub1: 'Praktik Tepat', sub2: 'Sasaran', warna: palet.teal, teks: '#FFFFFF' },
          { label: 'MANFAAT NYATA', sub1: 'Dampak Positif', sub2: 'Bersama', warna: palet.emas, teks: palet.navy },
        ];

    return (
      <svg width="100%" height="100%" viewBox="0 0 640 460" style={{ transform: `scale(${muncul})` }}>
        <rect width="640" height="460" fill="#EFF6FF" />
        <g transform="translate(320, 74)">
          <circle cx="0" cy="0" r="38" fill="#FDE047" stroke={palet.navy} strokeWidth="5" />
          <text x="0" y="9" textAnchor="middle" fontSize="28" fontWeight="900" fill={palet.navy}>
            !
          </text>
        </g>
        <text x="320" y="142" textAnchor="middle" fontSize="23" fontWeight="900" fill={palet.navy}>
          {isTopikPBJ ? 'MENGAPA HARUS PAHAM PBJ?' : 'MENGAPA PENTING DIPAHAMI?'}
        </text>

        {pilarData.map((item, idx) => {
          const delay = 10 + idx * 14;
          const s = spring({ frame: Math.max(0, frame - delay), fps, from: 0, to: 1, config: { damping: 13 } });
          const x = 52 + idx * 186;
          return (
            <g key={idx} transform={`translate(${x}, ${175 + (1 - s) * 35})`} opacity={s}>
              <rect width="164" height="232" rx="20" fill="#FFFFFF" stroke={palet.navy} strokeWidth="5" />
              <rect x="0" y="0" width="164" height="64" rx="16" fill={item.warna} />
              <circle cx="82" cy="108" r="24" fill="#FDBA74" stroke={palet.navy} strokeWidth="4" />
              <path
                d="M46 164C46 142 62 134 82 134C102 134 118 142 118 164Z"
                fill={item.warna}
                stroke={palet.navy}
                strokeWidth="4"
              />
              <text x="82" y="39" textAnchor="middle" fontSize="15" fontWeight="900" fill={item.teks}>
                {item.label}
              </text>
              <text x="82" y="194" textAnchor="middle" fontSize="14" fontWeight="800" fill={palet.teksUtama}>
                {item.sub1}
              </text>
              <text x="82" y="214" textAnchor="middle" fontSize="14" fontWeight="800" fill={palet.teal}>
                {item.sub2}
              </text>
            </g>
          );
        })}
      </svg>
    );
  }

  // ADEGAN 3: SPLIT-SCREEN PERBANDINGAN
  if (tipe === 'perbandingan') {
    const bukaKiri = spring({ frame: Math.max(0, frame - 6), fps, from: 0, to: 1, config: { damping: 14 } });
    const bukaKanan = spring({ frame: Math.max(0, frame - 22), fps, from: 0, to: 1, config: { damping: 14 } });

    const poinKiri = isTopikPBJ
      ? ['Proses Tepat & Transparan', 'Peluang Tender & Katalog', 'Aman dari Temuan Audit']
      : ['Langkah Terarah & Tepat', 'Hasil Optimal & Terukur', 'Terhindar dari Kesalahan'];

    const poinKanan = isTopikPBJ
      ? ['Gugur Administrasi Tender', 'Salah Prosedur & Batal', 'Risiko Sanksi & Hukum']
      : ['Bingung Saat Pelaksanaan', 'Proses Terhambat & Gagal', 'Dampak Buruk Berkelanjutan'];

    return (
      <svg width="100%" height="100%" viewBox="0 0 640 460">
        <g opacity={bukaKiri}>
          <rect x="16" y="20" width="294" height="420" rx="22" fill={palet.hijauMuda} stroke={palet.hijau} strokeWidth="5" />
          <rect x="36" y="38" width="254" height="44" rx="12" fill={palet.hijau} />
          <text x="163" y="66" textAnchor="middle" fontSize="18" fontWeight="900" fill="#FFFFFF">
            {isTopikPBJ ? '✓ MANFAAT PAHAM PBJ' : '✓ JIKA DITERAPKAN'}
          </text>

          <g transform={`translate(0, ${napasKarakter * 0.7})`}>
            <circle cx="163" cy="142" r="32" fill="#FDBA74" stroke={palet.navy} strokeWidth="4" />
            <path
              d="M126 138C126 114 144 104 165 104C186 104 200 116 198 136C184 124 146 122 126 138Z"
              fill={palet.navy}
            />
            <path
              d="M112 232C112 192 135 176 163 176C191 176 214 192 214 232Z"
              fill={palet.teal}
              stroke={palet.navy}
              strokeWidth="4"
            />
          </g>

          {poinKiri.map((t, i) => (
            <g key={i} transform={`translate(34, ${254 + i * 56})`}>
              <rect width="258" height="44" rx="10" fill="#FFFFFF" stroke={palet.hijau} strokeWidth="3" />
              <text x="16" y="28" fontSize="15.5" fontWeight="800" fill={palet.teksUtama}>
                ✓ {t}
              </text>
            </g>
          ))}
        </g>

        <g opacity={bukaKanan}>
          <rect x="330" y="20" width="294" height="420" rx="22" fill={palet.merahMuda} stroke={palet.merah} strokeWidth="5" />
          <rect x="350" y="38" width="254" height="44" rx="12" fill={palet.merah} />
          <text x="477" y="66" textAnchor="middle" fontSize="18" fontWeight="900" fill="#FFFFFF">
            {isTopikPBJ ? '✕ RISIKO TIDAK PAHAM' : '✕ JIKA DIABAIKAN'}
          </text>

          <g transform={`translate(0, ${-napasKarakter * 0.7})`}>
            <circle cx="477" cy="142" r="32" fill="#FDBA74" stroke={palet.navy} strokeWidth="4" />
            <path
              d="M440 138C440 114 458 104 479 104C500 104 514 116 512 136C498 124 460 122 440 138Z"
              fill={palet.navy}
            />
            <path
              d="M426 232C426 192 449 176 477 176C505 176 528 192 528 232Z"
              fill="#64748B"
              stroke={palet.navy}
              strokeWidth="4"
            />
            <text x="524" y="122" fontSize="28" fontWeight="900" fill={palet.merah}>
              ?
            </text>
          </g>

          {poinKanan.map((t, i) => (
            <g key={i} transform={`translate(348, ${254 + i * 56})`}>
              <rect width="258" height="44" rx="10" fill="#FFFFFF" stroke={palet.merah} strokeWidth="3" />
              <text x="16" y="28" fontSize="15.5" fontWeight="800" fill={palet.teksUtama}>
                ✕ {t}
              </text>
            </g>
          ))}
        </g>
      </svg>
    );
  }

  // ADEGAN 4 & 5: GAMBARAN UMUM & ALUR SIKLUS
  const tahap = isTopikPBJ
    ? [
        { judul: '1. IDENTIFIKASI', ket: 'Kebutuhan K/L/PD' },
        { judul: '2. PERENCANAAN', ket: 'Anggaran APBN/APBD' },
        { judul: '3. PEMILIHAN', ket: 'Swakelola / Penyedia' },
        { judul: '4. SERAH TERIMA', ket: 'Hasil Pekerjaan Sah' },
      ]
    : [
        { judul: '1. PERSIAPAN', ket: 'Pahami Dasar Awal' },
        { judul: '2. PERENCANAAN', ket: 'Susun Langkah Kerja' },
        { judul: '3. PELAKSANAAN', ket: 'Terapkan Secara Tertib' },
        { judul: '4. EVALUASI', ket: 'Pastikan Hasil Optimal' },
      ];

  const progressGaris = interpolate(frame, [10, 55], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <svg width="100%" height="100%" viewBox="0 0 640 460" style={{ transform: `scale(${muncul})` }}>
      <rect width="640" height="460" fill="#F8FAFC" />
      <g transform={`translate(44, ${26 + apungIkon * 0.3})`}>
        <rect width="552" height="150" rx="22" fill={palet.navy} stroke={palet.emas} strokeWidth="5" />
        <text x="276" y="46" textAnchor="middle" fontSize="20" fontWeight="900" fill={palet.emas}>
          {isTopikPBJ ? 'DEFINISI UMUM PBJ PEMERINTAH' : 'GAMBARAN UMUM MATERI'}
        </text>
        <text x="276" y="82" textAnchor="middle" fontSize="19" fontWeight="700" fill="#FFFFFF">
          {isTopikPBJ
            ? 'Kegiatan pengadaan barang/jasa oleh K/L/PD'
            : 'Rangkaian konsep dan langkah sistematis'}
        </text>
        <text x="276" y="110" textAnchor="middle" fontSize="19" fontWeight="700" fill="#CBD5E1">
          {isTopikPBJ
            ? 'yang dibiayai oleh APBN maupun APBD'
            : 'untuk mencapai tujuan secara efektif'}
        </text>
        <rect x="156" y="124" width="240" height="36" rx="18" fill={palet.teal} stroke="#FFFFFF" strokeWidth="3" />
        <text x="276" y="148" textAnchor="middle" fontSize="16" fontWeight="900" fill="#FFFFFF">
          {isTopikPBJ ? 'HULU KE HILIR TERUKUR' : 'ALUR TERSTRUKTUR'}
        </text>
      </g>

      <line x1="95" y1="265" x2="545" y2="265" stroke="#CBD5E1" strokeWidth="10" strokeLinecap="round" />
      <line
        x1="95"
        y1="265"
        x2={95 + 450 * progressGaris}
        y2="265"
        stroke={palet.emas}
        strokeWidth="10"
        strokeLinecap="round"
      />

      {tahap.map((item, idx) => {
        const cx = 95 + idx * 150;
        const aktif = progressGaris >= idx / 3;
        return (
          <g key={idx} transform={`translate(${cx}, 265)`}>
            <circle cx="0" cy="0" r="28" fill={aktif ? palet.teal : '#FFFFFF'} stroke={palet.navy} strokeWidth="5" />
            <text x="0" y="8" textAnchor="middle" fontSize="22" fontWeight="900" fill={aktif ? '#FFFFFF' : palet.navy}>
              {idx + 1}
            </text>
            <rect
              x="-66"
              y="42"
              width="132"
              height="74"
              rx="12"
              fill="#FFFFFF"
              stroke={aktif ? palet.emas : '#CBD5E1'}
              strokeWidth="3.5"
            />
            <text x="0" y="72" textAnchor="middle" fontSize="13" fontWeight="900" fill={palet.navy}>
              {item.judul}
            </text>
            <text x="0" y="96" textAnchor="middle" fontSize="12" fontWeight="700" fill={palet.teksRedup}>
              {item.ket}
            </text>
          </g>
        );
      })}

      {poin[0] && (
        <text x="320" y="428" textAnchor="middle" fontSize="16" fontWeight="800" fill={palet.teal}>
          {isTopikPBJ
            ? 'Mencakup Barang • Pekerjaan Konstruksi • Jasa Konsultansi • Jasa Lainnya'
            : 'Pahami Setiap Tahapan Secara Utuh dari Awal Hingga Akhir'}
        </text>
      )}
    </svg>
  );
};

// ==========================================
// 3. COVER STORYTELLING (T6)
// ==========================================
export const StorytellingCover: React.FC<{
  brand: string;
  tagline: string;
  judul: string;
  subjudul: string;
  gambarCover?: string;
  layersCover?: LayerCerita[];
  narasi?: string;
  timings?: SubtitleTiming[];
}> = ({ brand, tagline, judul, subjudul, gambarCover, layersCover, narasi, timings }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames, width, height } = useVideoConfig();
  const isVertical = height > width;
  const [mediaError, setMediaError] = useState(false);

  const masuk = spring({ frame, fps, from: 32, to: 0, config: { damping: 14 } });
  const opacity = interpolate(frame, [0, 16], [0, 1], { extrapolateRight: 'clamp' });
  const zoom = interpolate(frame, [0, durationInFrames], [1, 1.05], { extrapolateRight: 'clamp' });
  const layersAktif = layersCover ?? config.cover?.layers;
  const mediaCoverAktif = gambarCover ?? config.cover?.gambar;
  const hasLayers = Boolean(layersAktif && layersAktif.length > 0) && !mediaError;
  const hasMedia = Boolean(mediaCoverAktif) && !mediaError;
  const tampilkanTaglineTerpisah =
    Boolean(tagline) && tagline.trim().toLowerCase() !== subjudul.trim().toLowerCase();

  return (
    <AbsoluteFill
      style={{
        backgroundColor: palet.navyGelap,
        backgroundImage:
          'radial-gradient(circle at 80% 25%, rgba(61, 139, 139, 0.22) 0%, transparent 55%), radial-gradient(circle at 15% 85%, rgba(201, 169, 97, 0.14) 0%, transparent 50%)',
        color: '#F8FAFC',
        fontFamily: 'system-ui, -apple-system, sans-serif',
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          position: 'relative',
          zIndex: 2,
          height: '100%',
          padding: isVertical ? '84px 52px 180px 52px' : '64px 96px 130px 96px',
          display: 'flex',
          flexDirection: isVertical ? 'column' : 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: isVertical ? '36px' : '64px',
        }}
      >
        {/* Sisi Kiri: Identitas & Judul */}
        <div
          style={{
            flex: isVertical ? undefined : 1.08,
            display: 'flex',
            flexDirection: 'column',
            alignItems: isVertical ? 'center' : 'flex-start',
            textAlign: isVertical ? 'center' : 'left',
            opacity,
            transform: `translateY(${masuk}px)`,
          }}
        >
          {/* Baris Logo + Lencana Sejajar */}
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: isVertical ? 'center' : 'flex-start',
              gap: '18px',
              marginBottom: '28px',
            }}
          >
            {tampilkanLogo ? (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: '#F8F8F6',
                  width: '280px',
                  height: '86px',
                  borderRadius: '16px',
                  overflow: 'hidden',
                  boxShadow: '0 8px 20px rgba(0, 0, 0, 0.25)',
                }}
              >
                <Img
                  src={staticFile('logo.png')}
                  style={{ width: '100%', height: '100%', objectFit: 'contain', transform: 'scale(1.5)' }}
                />
              </div>
            ) : (
              <div
                style={{
                  backgroundColor: palet.teal,
                  padding: '10px 26px',
                  borderRadius: '999px',
                  fontSize: '24px',
                  fontWeight: 800,
                }}
              >
                {brand}
              </div>
            )}

            <div
              style={{
                backgroundColor: 'rgba(201, 169, 97, 0.16)',
                color: palet.emas,
                border: `2px solid ${palet.emas}`,
                padding: '10px 22px',
                borderRadius: '12px',
                fontSize: '20px',
                fontWeight: 800,
                letterSpacing: '0.04em',
              }}
            >
              SERI CERITA EDUKASI
            </div>
          </div>

          <h1
            style={{
              fontSize: isVertical ? '52px' : '60px',
              fontWeight: 900,
              lineHeight: 1.18,
              margin: '0 0 22px 0',
              color: '#FFFFFF',
            }}
          >
            {judul}
          </h1>

          <div
            style={{
              width: '120px',
              height: '6px',
              backgroundColor: palet.emas,
              borderRadius: '4px',
              marginBottom: '22px',
            }}
          />

          <p
            style={{
              fontSize: isVertical ? '30px' : '30px',
              color: '#E2E8F0',
              lineHeight: 1.45,
              margin: 0,
            }}
          >
            {subjudul}
          </p>

          {tampilkanTaglineTerpisah && (
            <div style={{ marginTop: '18px', fontSize: '23px', fontWeight: 800, color: palet.emas }}>
              {tagline}
            </div>
          )}
        </div>

        {/* Sisi Kanan: Panggung Visual Cover */}
        <div
          style={{
            flex: isVertical ? undefined : 0.92,
            width: isVertical ? '92%' : '620px',
            height: isVertical ? '380px' : '470px',
            borderRadius: '26px',
            overflow: 'hidden',
            backgroundColor: '#FFFFFF',
            border: `4px solid ${palet.emas}`,
            boxShadow: '0 22px 45px rgba(0, 0, 0, 0.38)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          {hasLayers && layersAktif ? (
            <PanggungMultiLayer layers={layersAktif} onSemuaError={() => setMediaError(true)} />
          ) : hasMedia && mediaCoverAktif ? (
            isVideoFile(mediaCoverAktif) ? (
              <Html5Video
                src={resolveMediaPath(mediaCoverAktif)}
                loop
                muted
                onError={() => setMediaError(true)}
                style={{ width: '100%', height: '100%', objectFit: 'contain', backgroundColor: '#FFFFFF' }}
              />
            ) : (
              <Img
                src={resolveMediaPath(mediaCoverAktif)}
                onError={() => setMediaError(true)}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'contain',
                  backgroundColor: '#FFFFFF',
                  transform: `scale(${zoom})`,
                }}
              />
            )
          ) : (
            <PanggungCerita2D tipe="pencarian" judul={judul} poin={[subjudul]} />
          )}
        </div>
      </div>

      <SubtitleStory narasi={narasi ?? config.cover?.narasi} timings={timings ?? config.cover?.timings} />
    </AbsoluteFill>
  );
};

// ==========================================
// 4. ADEGAN CERITA & PENJELASAN (T6)
// ==========================================
export const StorytellingScene: React.FC<{
  brand?: string;
  nomorSlide: number;
  totalSlide: number;
  judul: string;
  poin: string[];
  tipeCerita?: TipeAdeganCerita;
  kutipan?: string;
  layers?: LayerCerita[];
  gambar?: string;
  narasi?: string;
  timings?: SubtitleTiming[];
}> = ({
  brand,
  nomorSlide,
  totalSlide,
  judul,
  poin,
  tipeCerita,
  kutipan,
  layers,
  gambar,
  narasi,
  timings,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames, width, height } = useVideoConfig();
  const isVertical = height > width;
  const [mediaError, setMediaError] = useState(false);

  const sceneData = config.scenes?.[nomorSlide - 1];
  const narasiAktif = narasi ?? sceneData?.narasi;
  const timingsAktif = timings ?? sceneData?.timings;
  const layersAktif = layers ?? sceneData?.layers;
  const mediaAktif = gambar ?? sceneData?.gambar ?? sceneData?.video;
  const tipeAktif: TipeAdeganCerita =
    tipeCerita ??
    sceneData?.tipeCerita ??
    (['pencarian', 'urgensi', 'perbandingan', 'definisi', 'alur_pbj'][
      (nomorSlide - 1) % 5
    ] as TipeAdeganCerita);
  const kutipanAktif = kutipan ?? sceneData?.kutipan;

  const showLayers = Boolean(layersAktif && layersAktif.length > 0) && !mediaError;
  const showMedia = Boolean(mediaAktif) && !mediaError;
  const titleSlide = spring({ frame, fps, from: 22, to: 0, config: { damping: 14 } });
  const zoomMedia = interpolate(frame, [0, durationInFrames], [1, 1.07], { extrapolateRight: 'clamp' });
  const progressBar = interpolate(frame, [0, durationInFrames], [0, 100], { extrapolateRight: 'clamp' });
  const frameDetik = frame / fps;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: palet.krem,
        color: palet.teksUtama,
        fontFamily: 'system-ui, -apple-system, sans-serif',
        padding: isVertical
          ? tampilkanSubtitle
            ? '60px 42px 175px 42px'
            : '70px 42px 86px 42px'
          : tampilkanSubtitle
            ? '36px 64px 115px 64px'
            : '46px 64px 64px 64px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
      }}
    >
      {/* Header Atas */}
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <span
              style={{
                backgroundColor: palet.navy,
                color: palet.emas,
                padding: '7px 18px',
                borderRadius: '10px',
                fontWeight: 900,
                fontSize: '20px',
              }}
            >
              BABAK {String(nomorSlide).padStart(2, '0')} / {String(totalSlide).padStart(2, '0')}
            </span>
          </div>

          {tampilkanLogo ? (
            <div style={{ width: '200px', height: '56px', overflow: 'hidden' }}>
              <Img
                src={staticFile('logo.png')}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'contain',
                  objectPosition: 'right center',
                  transform: 'scale(1.5)',
                  transformOrigin: 'right center',
                }}
              />
            </div>
          ) : (
            <span style={{ fontSize: '24px', fontWeight: 800, color: palet.teal }}>{brand || config.brand}</span>
          )}
        </div>

        <h1
          style={{
            fontSize: isVertical ? '40px' : '45px',
            fontWeight: 900,
            lineHeight: 1.18,
            margin: 0,
            color: palet.navy,
            transform: `translateY(${titleSlide}px)`,
          }}
        >
          {judul}
        </h1>
      </div>

      {/* Panggung Utama: Visual Cerita (Kiri) + Kartu Narasi & Kutipan (Kanan) */}
      <div
        style={{
          display: 'flex',
          flexDirection: isVertical ? 'column' : 'row',
          alignItems: 'center',
          gap: isVertical ? '24px' : '40px',
          margin: 'auto 0',
          width: '100%',
        }}
      >
        <div
          style={{
            width: isVertical ? '100%' : '52%',
            height: isVertical ? '430px' : '560px',
            borderRadius: '26px',
            overflow: 'hidden',
            backgroundColor: '#FFFFFF',
            border: `4px solid ${palet.navy}`,
            boxShadow: '10px 12px 0px rgba(27, 42, 74, 0.14)',
            position: 'relative',
            flexShrink: 0,
          }}
        >
          {/* Lencana Tipe Adegan Cerita di Sudut Bingkai */}
          <div
            style={{
              position: 'absolute',
              top: '16px',
              left: '16px',
              zIndex: 4,
              backgroundColor: 'rgba(19, 32, 59, 0.9)',
              color: palet.emas,
              border: `2px solid ${palet.emas}`,
              borderRadius: '999px',
              padding: '6px 16px',
              fontSize: '16px',
              fontWeight: 800,
              textTransform: 'uppercase',
              letterSpacing: '0.04em',
            }}
          >
            Adegan • {tipeAktif.replace('_', ' ')}
          </div>

          {showLayers && layersAktif ? (
            <PanggungMultiLayer layers={layersAktif} onSemuaError={() => setMediaError(true)} />
          ) : showMedia && mediaAktif ? (
            isVideoFile(mediaAktif) ? (
              <Html5Video
                src={resolveMediaPath(mediaAktif)}
                loop
                muted
                onError={() => setMediaError(true)}
                style={{ width: '100%', height: '100%', objectFit: 'contain', backgroundColor: '#FFFFFF' }}
              />
            ) : (
              <Img
                src={resolveMediaPath(mediaAktif)}
                onError={() => setMediaError(true)}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'contain',
                  backgroundColor: '#FFFFFF',
                  transform: `scale(${zoomMedia}) translateX(${Math.sin(frame * 0.04) * 8}px)`,
                }}
              />
            )
          ) : (
            <PanggungCerita2D tipe={tipeAktif} judul={judul} poin={poin} />
          )}
        </div>

        {/* Narasi Poin & Kotak Kutipan Inti */}
        <div
          style={{
            width: isVertical ? '100%' : '48%',
            display: 'flex',
            flexDirection: 'column',
            gap: isVertical ? '14px' : '18px',
          }}
        >
          {kutipanAktif && (
            <div
              style={{
                backgroundColor: palet.navy,
                color: '#FFFFFF',
                borderLeft: `10px solid ${palet.emas}`,
                borderRadius: '16px',
                padding: '18px 22px',
                fontSize: isVertical ? '24px' : '25px',
                fontWeight: 700,
                fontStyle: 'italic',
                lineHeight: 1.38,
                boxShadow: '0 10px 24px rgba(27, 42, 74, 0.16)',
              }}
            >
              “{kutipanAktif}”
            </div>
          )}

          {poin.map((teks, idx) => {
            const seg = Math.max(18, Math.floor((durationInFrames - 20) / Math.max(1, poin.length)));
            const mulai =
              Array.isArray(timingsAktif) && timingsAktif[idx]
                ? Math.round(timingsAktif[idx].mulai * fps)
                : 8 + idx * seg;
            const aktif =
              Array.isArray(timingsAktif) && timingsAktif[idx]
                ? frameDetik >= timingsAktif[idx].mulai && frameDetik < timingsAktif[idx].selesai
                : frame >= mulai && frame < mulai + seg;

            const anim = spring({ frame: Math.max(0, frame - mulai), fps, from: 0, to: 1, config: { damping: 14 } });

            return (
              <div
                key={idx}
                style={{
                  opacity: frame >= mulai ? anim : 0.2,
                  transform: `translateX(${frame >= mulai ? (1 - anim) * 20 : 20}px) scale(${aktif ? 1.02 : 1})`,
                  backgroundColor: aktif ? '#FFFDF7' : '#FFFFFF',
                  border: `2.5px solid ${aktif ? palet.emas : '#E2E8F0'}`,
                  borderLeft: `10px solid ${aktif ? palet.teal : palet.navy}`,
                  borderRadius: '16px',
                  padding: isVertical ? '16px 20px' : '18px 22px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '16px',
                  boxShadow: aktif ? '0 12px 24px rgba(27, 42, 74, 0.12)' : '0 4px 10px rgba(0,0,0,0.04)',
                }}
              >
                <div
                  style={{
                    minWidth: '40px',
                    height: '40px',
                    borderRadius: '10px',
                    backgroundColor: aktif ? palet.teal : palet.navy,
                    color: '#FFFFFF',
                    fontWeight: 900,
                    fontSize: '20px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {idx + 1}
                </div>
                <p
                  style={{
                    margin: 0,
                    fontSize: isVertical ? '26px' : '27px',
                    fontWeight: aktif ? 700 : 500,
                    lineHeight: 1.35,
                  }}
                >
                  {teks}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Progress Bar */}
      <div style={{ width: '100%', height: '8px', backgroundColor: '#CBD5E1', borderRadius: '4px', overflow: 'hidden' }}>
        <div style={{ width: `${progressBar}%`, height: '100%', backgroundColor: palet.emas }} />
      </div>

      <SubtitleStory narasi={narasiAktif} timings={timingsAktif} />
    </AbsoluteFill>
  );
};

// ==========================================
// 5. OUTRO STORYTELLING (T6)
// ==========================================
export const StorytellingOutro: React.FC<{
  brand?: string;
  tagline?: string;
  judul: string;
  pesan: string;
  narasi?: string;
  timings?: SubtitleTiming[];
}> = ({ brand, tagline, judul, pesan, narasi, timings }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const isVertical = height > width;
  const scale = spring({ frame, fps, from: 0.9, to: 1, config: { damping: 13 } });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: palet.navyGelap,
        color: '#F8FAFC',
        fontFamily: 'system-ui, -apple-system, sans-serif',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        textAlign: 'center',
        padding: isVertical ? '80px 52px 180px 52px' : '60px 96px 130px 96px',
      }}
    >
      <div style={{ transform: `scale(${scale})`, maxWidth: '1240px' }}>
        <h1 style={{ fontSize: isVertical ? '54px' : '64px', fontWeight: 900, color: palet.emas, margin: '0 0 22px 0' }}>
          {judul}
        </h1>
        <p style={{ fontSize: '33px', color: '#E2E8F0', lineHeight: 1.45, margin: '0 0 38px 0' }}>{pesan}</p>

        {tampilkanLogo ? (
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: '#F8F8F6',
              width: '340px',
              height: '110px',
              borderRadius: '20px',
              overflow: 'hidden',
              marginBottom: '18px',
            }}
          >
            <Img
              src={staticFile('logo.png')}
              style={{ width: '100%', height: '100%', objectFit: 'contain', transform: 'scale(1.5)' }}
            />
          </div>
        ) : (
          <div style={{ fontSize: '30px', fontWeight: 800, color: palet.teal, marginBottom: '10px' }}>
            {brand || config.brand}
          </div>
        )}

        {tagline && <div style={{ fontSize: '24px', fontWeight: 700, color: palet.emas }}>{tagline}</div>}
      </div>

      <SubtitleStory narasi={narasi ?? config.outro?.narasi} timings={timings ?? config.outro?.timings} />
    </AbsoluteFill>
  );
};