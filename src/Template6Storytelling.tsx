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

const config = artikelData as {
  brand?: string;
  tampilkanLogo?: boolean;
  tampilkanSubtitle?: boolean;
  cover?: { narasi?: string; timings?: SubtitleTiming[]; gambar?: string };
  scenes?: {
    id: string;
    judul: string;
    poin: string[];
    tipeCerita?: TipeAdeganCerita;
    kutipan?: string;
    gambar?: string;
    video?: string;
    narasi?: string;
    timings?: SubtitleTiming[];
  }[];
  outro?: { narasi?: string; timings?: SubtitleTiming[] };
};

const tampilkanLogo = config.tampilkanLogo !== false;
const tampilkanSubtitle = config.tampilkanSubtitle !== false;

export const bgStoryGelap = '#13203B';
export const bgStoryTerang = '#F7F5F0';

const palet = {
  navy: '#1B2A4A',
  navyGelap: '#13203B',
  emas: '#C9A961',
  emasMuda: '#FEF3C7',
  teal: '#3D8B8B',
  tealMuda: '#CCFBF1',
  krem: '#F7F5F0',
  putih: '#FFFFFF',
  teksUtama: '#1E293B',
  teksRedup: '#475569',
  hijau: '#16A34A',
  hijauMuda: '#DCFCE7',
  merah: '#DC2626',
  merahMuda: '#FEE2E2',
};

export type TipeAdeganCerita =
  | 'pencarian'      // Karakter mulai mencari tahu tentang PBJ
  | 'urgensi'        // Kenapa penting diketahui (peluang & peran)
  | 'perbandingan'   // Split-screen: Manfaat paham vs Konsekuensi tidak paham
  | 'definisi'       // Penjelasan umum PBJP mengacu Artikel 1
  | 'alur_pbj';      // Siklus dari identifikasi kebutuhan sampai serah terima

const isVideoFile = (filename?: string): boolean => {
  if (!filename) return false;
  const lower = filename.toLowerCase();
  return lower.endsWith('.mp4') || lower.endsWith('.webm') || lower.endsWith('.mov');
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
// 1. PANGGUNG VISUAL CERITA 2D (GAYA YUFID.TV)
// ==========================================
const PanggungCerita2D: React.FC<{
  tipe: TipeAdeganCerita;
  judul: string;
  poin: string[];
}> = ({ tipe, judul, poin }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const isTopikPBJ = /\b(pbj|pbjp|pengadaan|perpres|lkpp|tender|katalog|apbn|apbd)\b/i.test(
    `${judul} ${poin.join(' ')}`
  );

  // Gerakan kamera & karakter halus
  const panLatar = interpolate(frame, [0, durationInFrames], [-14, 14], { extrapolateRight: 'clamp' });
  const napasKarakter = Math.sin(frame * 0.08) * 3;
  const ayunLengan = Math.sin(frame * 0.07) * 5;
  const apungIkon = Math.sin(frame * 0.06) * 7;
  const muncul = spring({ frame, fps, from: 0.92, to: 1, config: { damping: 14 } });

  // ADEGAN 1: TOKOH MULAI MENCARI TAHU TENTANG PBJ
  if (tipe === 'pencarian') {
    const tandaTanyaScale = spring({ frame: Math.max(0, frame - 10), fps, from: 0, to: 1, config: { damping: 10 } });
    const cahayaLayar = 0.75 + Math.sin(frame * 0.12) * 0.2;

    return (
      <svg
        width="100%"
        height="100%"
        viewBox="0 0 640 460"
        preserveAspectRatio="xMidYMid slice"
        style={{ transform: `scale(${muncul})` }}
      >
        {/* Latar Ruangan Kerja Flat 2D */}
        <rect width="640" height="460" fill="#E8EEF5" />
        <g transform={`translate(${panLatar * 0.5}, 0)`}>
          {/* Jendela & Langit */}
          <rect x="64" y="48" width="180" height="150" rx="12" fill="#BAE6FD" stroke={palet.navy} strokeWidth="5" />
          <line x1="154" y1="48" x2="154" y2="198" stroke={palet.navy} strokeWidth="4" />
          <line x1="64" y1="123" x2="244" y2="123" stroke={palet.navy} strokeWidth="4" />
          <circle cx="112" cy="92" r="18" fill="#FDE047" />

          {/* Rak Buku */}
          <rect x="430" y="72" width="150" height="16" rx="4" fill={palet.emas} stroke={palet.navy} strokeWidth="4" />
          <rect x="445" y="34" width="22" height="38" rx="3" fill={palet.teal} stroke={palet.navy} strokeWidth="3" />
          <rect x="472" y="28" width="24" height="44" rx="3" fill={palet.navy} />
          <rect x="502" y="38" width="20" height="34" rx="3" fill="#F97316" stroke={palet.navy} strokeWidth="3" />
        </g>

        {/* Meja Kerja */}
        <rect x="40" y="318" width="560" height="22" rx="8" fill={palet.emas} stroke={palet.navy} strokeWidth="5" />
        <rect x="85" y="340" width="22" height="120" fill={palet.navy} />
        <rect x="530" y="340" width="22" height="120" fill={palet.navy} />

        {/* Karakter Faceless 2D Sedang Membaca & Mencari Tahu */}
        <g transform={`translate(0, ${napasKarakter})`}>
          {/* Badan / Kemeja */}
          <path
            d="M155 318C155 245 190 215 245 215C300 215 335 245 335 318Z"
            fill={palet.teal}
            stroke={palet.navy}
            strokeWidth="5"
          />
          {/* Kerah Putih */}
          <polygon points="225,215 245,244 265,215" fill="#FFFFFF" stroke={palet.navy} strokeWidth="4" />
          {/* Leher & Kepala Faceless */}
          <rect x="232" y="182" width="26" height="36" rx="10" fill="#FDBA74" stroke={palet.navy} strokeWidth="4" />
          <circle cx="245" cy="146" r="44" fill="#FDBA74" stroke={palet.navy} strokeWidth="5" />
          {/* Rambut Rapi */}
          <path
            d="M201 142C201 112 222 96 248 96C276 96 292 114 289 140C274 124 226 122 201 142Z"
            fill={palet.navy}
          />
          {/* Tangan Berpikir / Menunjuk */}
          <g transform={`translate(295, 255) rotate(${ayunLengan})`}>
            <rect x="0" y="0" width="68" height="22" rx="11" fill="#FDBA74" stroke={palet.navy} strokeWidth="4" />
          </g>
        </g>

        {/* Laptop di Atas Meja */}
        <polygon points="345,318 465,318 492,232 372,232" fill={palet.navy} stroke={palet.navy} strokeWidth="5" strokeLinejoin="round" />
        <polygon points="356,310 456,310 480,240 380,240" fill="#38BDF8" opacity={cahayaLayar} />
        <rect x="315" y="310" width="155" height="10" rx="5" fill="#94A3B8" stroke={palet.navy} strokeWidth="4" />

        {/* Gelembung Pikiran */}
        <g transform={`translate(455, 118) scale(${tandaTanyaScale})`}>
          <rect x="-115" y="-56" width="230" height="92" rx="22" fill="#FFFFFF" stroke={palet.navy} strokeWidth="5" />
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

  // ADEGAN 2: KENAPA PERLU MENGETAHUI MATERI (3 PILAR PERAN)
  if (tipe === 'urgensi') {
    const pilarData = isTopikPBJ
      ? [
          { label: 'APARATUR / PPK', sub: 'Kelola Anggaran Negara', warna: palet.navy, teks: '#FFFFFF' },
          { label: 'PELAKU USAHA', sub: 'Peluang Pasar Resmi', warna: palet.teal, teks: '#FFFFFF' },
          { label: 'MASYARAKAT', sub: 'Kawal Layanan Publik', warna: palet.emas, teks: palet.navy },
        ]
      : [
          { label: 'PEMAHAMAN', sub: 'Kenali Konsep Dasar', warna: palet.navy, teks: '#FFFFFF' },
          { label: 'PENERAPAN', sub: 'Praktik Secara Tepat', warna: palet.teal, teks: '#FFFFFF' },
          { label: 'DAMPAK NYATA', sub: 'Hasil Lebih Optimal', warna: palet.emas, teks: palet.navy },
        ];

    return (
      <svg width="100%" height="100%" viewBox="0 0 640 460" style={{ transform: `scale(${muncul})` }}>
        <rect width="640" height="460" fill="#EFF6FF" />
        {/* Matahari / Lampu Ide di Atas */}
        <g transform={`translate(320, 74)`}>
          <circle cx="0" cy="0" r="38" fill="#FDE047" stroke={palet.navy} strokeWidth="5" />
          <text x="0" y="9" textAnchor="middle" fontSize="28" fontWeight="900" fill={palet.navy}>
            !
          </text>
        </g>
        <text x="320" y="142" textAnchor="middle" fontSize="23" fontWeight="900" fill={palet.navy}>
          {isTopikPBJ ? 'MENGAPA HARUS PAHAM PBJ?' : 'MENGAPA PENTING DIPAHAMI?'}
        </text>

        {/* 3 Kartu Karakter Peran */}
        {pilarData.map((item, idx) => {
          const delay = 10 + idx * 14;
          const s = spring({ frame: Math.max(0, frame - delay), fps, from: 0, to: 1, config: { damping: 13 } });
          const x = 52 + idx * 186;
          return (
            <g key={idx} transform={`translate(${x}, ${175 + (1 - s) * 35})`} opacity={s}>
              <rect width="164" height="232" rx="20" fill="#FFFFFF" stroke={palet.navy} strokeWidth="5" />
              <rect x="0" y="0" width="164" height="64" rx="16" fill={item.warna} />
              {/* Siluet Karakter Mini */}
              <circle cx="82" cy="108" r="24" fill="#FDBA74" stroke={palet.navy} strokeWidth="4" />
              <path d="M46 164C46 142 62 134 82 134C102 134 118 142 118 164Z" fill={item.warna} stroke={palet.navy} strokeWidth="4" />
              <text x="82" y="39" textAnchor="middle" fontSize="15" fontWeight="900" fill={item.teks}>
                {item.label}
              </text>
              <text x="82" y="194" textAnchor="middle" fontSize="14" fontWeight="800" fill={palet.teksUtama}>
                {item.sub.split(' ')[0]} {item.sub.split(' ')[1]}
              </text>
              <text x="82" y="214" textAnchor="middle" fontSize="14" fontWeight="800" fill={palet.teal}>
                {item.sub.split(' ')[2] || ''}
              </text>
            </g>
          );
        })}
      </svg>
    );
  }

  // ADEGAN 3: SPLIT-SCREEN PERBANDINGAN (MANFAAT PAHAM VS KONSEKUENSI TIDAK PAHAM)
  if (tipe === 'perbandingan') {
    const bukaKiri = spring({ frame: Math.max(0, frame - 6), fps, from: 0, to: 1, config: { damping: 14 } });
    const bukaKanan = spring({ frame: Math.max(0, frame - 22), fps, from: 0, to: 1, config: { damping: 14 } });

    return (
      <svg width="100%" height="100%" viewBox="0 0 640 460">
        {/* PANEL KIRI: PAHAM ATURAN PBJ (HIJAU / TENANG) */}
        <g opacity={bukaKiri}>
          <rect x="16" y="20" width="294" height="420" rx="22" fill={palet.hijauMuda} stroke={palet.hijau} strokeWidth="5" />
          <rect x="36" y="38" width="254" height="44" rx="12" fill={palet.hijau} />
          <text x="163" y="66" textAnchor="middle" fontSize="19" fontWeight="900" fill="#FFFFFF">
            {isTopikPBJ ? '✓ MANFAAT PAHAM PBJ' : '✓ JIKA DITERAPKAN BENAR'}
          </text>

          {/* Karakter Percaya Diri */}
          <g transform={`translate(0, ${napasKarakter * 0.7})`}>
            <circle cx="163" cy="142" r="32" fill="#FDBA74" stroke={palet.navy} strokeWidth="4" />
            <path d="M126 138C126 114 144 104 165 104C186 104 200 116 198 136C184 124 146 122 126 138Z" fill={palet.navy} />
            <path d="M112 232C112 192 135 176 163 176C191 176 214 192 214 232Z" fill={palet.teal} stroke={palet.navy} strokeWidth="4" />
          </g>

          {/* 3 Poin Manfaat Singkat */}
          {(isTopikPBJ
            ? ['Proses Tepat & Transparan', 'Peluang Tender & Katalog', 'Aman dari Temuan Audit']
            : ['Langkah Terarah & Jelas', 'Hasil Lebih Maksimal', 'Minim Kesalahan Prosedur']
          ).map((t, i) => (
            <g key={i} transform={`translate(34, ${254 + i * 56})`}>
              <rect width="258" height="44" rx="10" fill="#FFFFFF" stroke={palet.hijau} strokeWidth="3" />
              <text x="16" y="28" fontSize="16" fontWeight="800" fill={palet.teksUtama}>
                ✓ {t}
              </text>
            </g>
          ))}
        </g>

        {/* PANEL KANAN: TIDAK PAHAM PBJ (MERAH / RISIKO) */}
        <g opacity={bukaKanan}>
          <rect x="330" y="20" width="294" height="420" rx="22" fill={palet.merahMuda} stroke={palet.merah} strokeWidth="5" />
          <rect x="350" y="38" width="254" height="44" rx="12" fill={palet.merah} />
          <text x="477" y="66" textAnchor="middle" fontSize="19" fontWeight="900" fill="#FFFFFF">
            ✕ RISIKO TIDAK PAHAM
          </text>

          {/* Karakter Bingung & Tumpukan Berkas */}
          <g transform={`translate(0, ${-napasKarakter * 0.7})`}>
            <circle cx="477" cy="142" r="32" fill="#FDBA74" stroke={palet.navy} strokeWidth="4" />
            <path d="M440 138C440 114 458 104 479 104C500 104 514 116 512 136C498 124 460 122 440 138Z" fill={palet.navy} />
            <path d="M426 232C426 192 449 176 477 176C505 176 528 192 528 232Z" fill="#64748B" stroke={palet.navy} strokeWidth="4" />
            <text x="524" y="122" fontSize="28" fontWeight="900" fill={palet.merah}>
              ?
            </text>
          </g>

          {/* 3 Poin Konsekuensi */}
          {(isTopikPBJ
            ? ['Gugur Administrasi Tender', 'Salah Prosedur & Batal', 'Risiko Sanksi & Hukum']
            : ['Bingung Saat Pelaksanaan', 'Salah Langkah & Tertunda', 'Hasil Tidak Sesuai Target']
          ).map((t, i) => (
            <g key={i} transform={`translate(348, ${254 + i * 56})`}>
              <rect width="258" height="44" rx="10" fill="#FFFFFF" stroke={palet.merah} strokeWidth="3" />
              <text x="16" y="28" fontSize="16" fontWeight="800" fill={palet.teksUtama}>
                ✕ {t}
              </text>
            </g>
          ))}
        </g>
      </svg>
    );
  }

  // ADEGAN 4 & 5: DEFINISI UMUM & SIKLUSNYA
  const tahap = isTopikPBJ
    ? [
        { judul: '1. IDENTIFIKASI', ket: 'Kebutuhan K/L/PD' },
        { judul: '2. PERENCANAAN', ket: 'Anggaran APBN/APBD' },
        { judul: '3. PEMILIHAN', ket: 'Swakelola / Penyedia' },
        { judul: '4. SERAH TERIMA', ket: 'Hasil Pekerjaan Sah' },
      ]
    : [
        { judul: '1. KENALI', ket: 'Masalah & Tujuan' },
        { judul: '2. RENCANAKAN', ket: 'Langkah & Sumber' },
        { judul: '3. JALANKAN', ket: 'Proses Sesuai Aturan' },
        { judul: '4. EVALUASI', ket: 'Hasil & Perbaikan' },
      ];
  const progressGaris = interpolate(frame, [10, 55], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  return (
    <svg width="100%" height="100%" viewBox="0 0 640 460" style={{ transform: `scale(${muncul})` }}>
      <rect width="640" height="460" fill="#F8FAFC" />
      {/* Kartu Inti Definisi */}
      <g transform={`translate(44, ${26 + apungIkon * 0.3})`}>
        <rect width="552" height="150" rx="22" fill={palet.navy} stroke={palet.emas} strokeWidth="5" />
        <text x="276" y="46" textAnchor="middle" fontSize="20" fontWeight="900" fill={palet.emas}>
          {isTopikPBJ ? 'DEFINISI UMUM PBJ PEMERINTAH' : 'GAMBARAN UMUM MATERI'}
        </text>
        <text x="276" y="82" textAnchor="middle" fontSize="19" fontWeight="700" fill="#FFFFFF">
          {isTopikPBJ ? 'Kegiatan pengadaan barang/jasa oleh K/L/PD' : judul.slice(0, 42)}
        </text>
        <text x="276" y="110" textAnchor="middle" fontSize="19" fontWeight="700" fill="#CBD5E1">
          {isTopikPBJ ? 'yang dibiayai oleh APBN maupun APBD' : 'Alur terstruktur dari awal hingga hasil akhir'}
        </text>
        <rect x="156" y="124" width="240" height="36" rx="18" fill={palet.teal} stroke="#FFFFFF" strokeWidth="3" />
        <text x="276" y="148" textAnchor="middle" fontSize="16" fontWeight="900" fill="#FFFFFF">
          HULU KE HILIR TERUKUR
        </text>
      </g>

      {/* Garis Alur Tahapan */}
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
            <rect x="-66" y="42" width="132" height="74" rx="12" fill="#FFFFFF" stroke={aktif ? palet.emas : '#CBD5E1'} strokeWidth="3.5" />
            <text x="0" y="72" textAnchor="middle" fontSize="13" fontWeight="900" fill={palet.navy}>
              {item.judul}
            </text>
            <text x="0" y="96" textAnchor="middle" fontSize="12" fontWeight="700" fill={palet.teksRedup}>
              {item.ket}
            </text>
          </g>
        );
      })}

      {/* Catatan Poin Tambahan dari JSON jika ada */}
      {poin[0] && (
        <text x="320" y="428" textAnchor="middle" fontSize="16" fontWeight="800" fill={palet.teal}>
          {isTopikPBJ
            ? 'Mencakup Barang • Pekerjaan Konstruksi • Jasa Konsultansi • Jasa Lainnya'
            : poin[0].slice(0, 68)}
        </text>
      )}
    </svg>
  );
};

// ==========================================
// 2. COVER STORYTELLING (T6)
// ==========================================
export const StorytellingCover: React.FC<{
  brand: string;
  tagline: string;
  judul: string;
  subjudul: string;
  gambarCover?: string;
  narasi?: string;
  timings?: SubtitleTiming[];
}> = ({ brand, tagline, judul, subjudul, gambarCover, narasi, timings }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames, width, height } = useVideoConfig();
  const isVertical = height > width;
  const [mediaError, setMediaError] = useState(false);

  const masuk = spring({ frame, fps, from: 32, to: 0, config: { damping: 14 } });
  const opacity = interpolate(frame, [0, 16], [0, 1], { extrapolateRight: 'clamp' });
  const zoom = interpolate(frame, [0, durationInFrames], [1, 1.06], { extrapolateRight: 'clamp' });
  const hasMedia = Boolean(gambarCover) && !mediaError;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: palet.navyGelap,
        color: '#F8FAFC',
        fontFamily: 'system-ui, -apple-system, sans-serif',
        overflow: 'hidden',
      }}
    >
      {hasMedia && (
        <Img
          src={staticFile(`images/${gambarCover}`)}
          onError={() => setMediaError(true)}
          style={{
            position: 'absolute',
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            opacity: 0.22,
            transform: `scale(${zoom})`,
          }}
        />
      )}

      <div
        style={{
          position: 'relative',
          zIndex: 2,
          height: '100%',
          padding: isVertical ? '84px 50px 180px 50px' : '60px 92px 120px 92px',
          display: 'flex',
          flexDirection: isVertical ? 'column' : 'row',
          alignItems: 'center',
          justifyContent: 'center',
          gap: isVertical ? '32px' : '56px',
        }}
      >
        <div
          style={{
            flex: isVertical ? undefined : 1.1,
            textAlign: isVertical ? 'center' : 'left',
            opacity,
            transform: `translateY(${masuk}px)`,
          }}
        >
          {tampilkanLogo ? (
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: '#F8F8F6',
                width: '300px',
                height: '92px',
                borderRadius: '18px',
                overflow: 'hidden',
                marginBottom: '24px',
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
                display: 'inline-block',
                backgroundColor: palet.teal,
                padding: '10px 26px',
                borderRadius: '999px',
                fontSize: '24px',
                fontWeight: 800,
                marginBottom: '22px',
              }}
            >
              {brand}
            </div>
          )}

          <div
            style={{
              display: 'inline-block',
              backgroundColor: 'rgba(201, 169, 97, 0.2)',
              color: palet.emas,
              border: `2px solid ${palet.emas}`,
              padding: '6px 18px',
              borderRadius: '10px',
              fontSize: '20px',
              fontWeight: 800,
              marginBottom: '16px',
              marginLeft: isVertical ? 0 : '14px',
            }}
          >
            SERI CERITA EDUKASI
          </div>

          <h1 style={{ fontSize: isVertical ? '54px' : '64px', fontWeight: 900, lineHeight: 1.18, margin: '0 0 20px 0' }}>
            {judul}
          </h1>

          <p style={{ fontSize: isVertical ? '30px' : '30px', color: '#CBD5E1', lineHeight: 1.4, margin: '0 0 26px 0' }}>
            {subjudul}
          </p>

          <div style={{ fontSize: '23px', fontWeight: 800, color: palet.emas }}>{tagline}</div>
        </div>

        {/* Panggung Ilustrasi Tokoh Bertanya di Cover */}
        <div
          style={{
            flex: isVertical ? undefined : 0.95,
            width: isVertical ? '92%' : '540px',
            height: isVertical ? '360px' : '420px',
            borderRadius: '26px',
            overflow: 'hidden',
            border: `4px solid ${palet.emas}`,
            boxShadow: '0 22px 45px rgba(0, 0, 0, 0.38)',
          }}
        >
          <PanggungCerita2D tipe="pencarian" judul={judul} poin={[]} />
        </div>
      </div>

      <SubtitleStory narasi={narasi ?? config.cover?.narasi} timings={timings ?? config.cover?.timings} />
    </AbsoluteFill>
  );
};

// ==========================================
// 3. ADEGAN CERITA & PENJELASAN (T6)
// ==========================================
export const StorytellingScene: React.FC<{
  brand?: string;
  nomorSlide: number;
  totalSlide: number;
  judul: string;
  poin: string[];
  tipeCerita?: TipeAdeganCerita;
  kutipan?: string;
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
  const tipeAktif: TipeAdeganCerita =
    tipeCerita ??
    sceneData?.tipeCerita ??
    (['pencarian', 'urgensi', 'perbandingan', 'definisi', 'alur_pbj'][
      (nomorSlide - 1) % 5
    ] as TipeAdeganCerita);
  const kutipanAktif = kutipan ?? sceneData?.kutipan;

  const showMedia = Boolean(gambar) && !mediaError;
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

      {/* Panggung Utama: Ilustrasi Cerita 2D (Kiri) + Kartu Narasi & Kutipan (Kanan) */}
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
        {/* PANGGUNG VISUAL 2D */}
        <div
          style={{
            width: isVertical ? '100%' : '52%',
            height: isVertical ? '430px' : '560px',
            borderRadius: '26px',
            overflow: 'hidden',
            backgroundColor: '#FFFFFF',
            border: `4px solid ${palet.navy}`,
            boxShadow: '0 16px 36px rgba(27, 42, 74, 0.14)',
            flexShrink: 0,
          }}
        >
          {showMedia ? (
            isVideoFile(gambar) ? (
              <Html5Video
                src={staticFile(`images/${gambar}`)}
                muted
                loop
                onError={() => setMediaError(true)}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            ) : (
              <Img
                src={staticFile(`images/${gambar}`)}
                onError={() => setMediaError(true)}
                style={{ width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${zoomMedia})` }}
              />
            )
          ) : (
            <PanggungCerita2D tipe={tipeAktif} judul={judul} poin={poin} />
          )}
        </div>

        {/* NARASI POIN & KOTAK KUTIPAN INTI */}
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
            const mulai = Array.isArray(timingsAktif) && timingsAktif[idx]
              ? Math.round(timingsAktif[idx].mulai * fps)
              : 8 + idx * seg;
            const aktif = Array.isArray(timingsAktif) && timingsAktif[idx]
              ? frameDetik >= timingsAktif[idx].mulai && frameDetik < timingsAktif[idx].selesai
              : frame >= mulai && frame < mulai + seg;

            const anim = spring({ frame: Math.max(0, frame - mulai), fps, from: 0, to: 1, config: { damping: 14 } });

            return (
              <div
                key={idx}
                style={{
                  opacity: frame >= mulai ? anim : 0.2,
                  transform: `translateX(${frame >= mulai ? (1 - anim) * 20 : 20}px) scale(${aktif ? 1.02 : 1})`,
                  backgroundColor: '#FFFFFF',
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
                <p style={{ margin: 0, fontSize: isVertical ? '26px' : '27px', fontWeight: aktif ? 700 : 500, lineHeight: 1.35 }}>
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
// 4. OUTRO STORYTELLING (T6)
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