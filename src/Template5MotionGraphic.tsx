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
  scenes?: { narasi?: string; timings?: SubtitleTiming[]; gambar?: string; video?: string }[];
  outro?: { narasi?: string; timings?: SubtitleTiming[] };
};

const tampilkanLogo = config.tampilkanLogo !== false;
const tampilkanSubtitle = config.tampilkanSubtitle !== false;
const isAnak = !tampilkanLogo;

export const bgTemaMotionGelap = isAnak ? '#0F172A' : '#1B2A4A';
export const bgTemaMotionTerang = isAnak ? '#FFFBF0' : '#F8F8F6';

const palet = isAnak
  ? {
      bgGelap: '#0F172A',
      bgTerang: '#FFFBF0',
      kartu: '#FFFFFF',
      teksUtama: '#0F172A',
      teksSekunder: '#475569',
      aksenUtama: '#F97316',
      aksenKedua: '#0EA5E9',
      aksenSukses: '#22C55E',
      aksenBahaya: '#EF4444',
      border: '#FED7AA',
    }
  : {
      bgGelap: '#1B2A4A',
      bgTerang: '#F8F8F6',
      kartu: '#FFFFFF',
      teksUtama: '#1B2A4A',
      teksSekunder: '#475569',
      aksenUtama: '#C9A961',
      aksenKedua: '#3D8B8B',
      aksenSukses: '#16A34A',
      aksenBahaya: '#DC2626',
      border: '#E2E8F0',
    };

export type TemaVisualT5 =
  | 'perencanaan'
  | 'regulasi'
  | 'alur'
  | 'anggaran'
  | 'katalog'
  | 'kontrak'
  | 'swakelola'
  | 'masalah'
  | 'lingkungan';

const LABEL_TEMA: Record<TemaVisualT5, string> = {
  perencanaan: 'PERENCANAAN & IDENTIFIKASI',
  regulasi: 'LANDASAN HUKUM & ATURAN',
  alur: 'TAHAPAN & PROSEDUR',
  anggaran: 'NILAI, HPS & ANGGARAN',
  katalog: 'E-PURCHASING & KATALOG',
  kontrak: 'TENDER & KONTRAK',
  swakelola: 'SWAKELOLA & TIM',
  masalah: 'URGENSI & SOLUSI',
  lingkungan: 'EDUKASI & LINGKUNGAN',
};

function deteksiTemaVisual(judul: string, poin: string[]): TemaVisualT5 {
  const teks = `${judul} ${poin.join(' ')}`.toLowerCase();
  if (/\b(masalah|kenapa|bingung|kesalahan|larangan|bahaya)\b/.test(teks)) return 'masalah';
  if (/\b(dasar aturan|perpres|perlem|keputusan|hukum|pasal|undang)\b/.test(teks)) return 'regulasi';
  if (/\b(e-purchasing|katalog|toko daring|mini kompetisi|spse|elektronik)\b/.test(teks)) return 'katalog';
  if (/\b(batas nilai|hps|rp\d|juta|miliar|anggaran|uang|harga)\b/.test(teks)) return 'anggaran';
  if (/\b(perencanaan|identifikasi|kebutuhan|spesifikasi|kak|rup)\b/.test(teks)) return 'perencanaan';
  if (/\b(swakelola|kelompok masyarakat|ormas|k\/l\/pd)\b/.test(teks)) return 'swakelola';
  if (/\b(kontrak|tender|seleksi|penyedia|bast|serah terima|penunjukan)\b/.test(teks)) return 'kontrak';
  if (/\b(sampah|organik|plastik|kompos|bumi|lingkungan)\b/.test(teks)) return 'lingkungan';
  return 'alur';
}

const isVideoFile = (filename?: string): boolean => {
  if (!filename) return false;
  const lower = filename.toLowerCase();
  return lower.endsWith('.mp4') || lower.endsWith('.webm') || lower.endsWith('.mov');
};

const resolveMediaPath = (filename: string): string => {
  const clean = filename.replace(/^\/+/, '');
  return staticFile(clean.startsWith('images/') ? clean : `images/${clean}`);
};

const SubtitleMotion: React.FC<{ narasi?: string; timings?: SubtitleTiming[] }> = ({
  narasi,
  timings,
}) => (
  <SubtitleDinamis
    narasi={narasi}
    timings={timings}
    tampilkan={tampilkanSubtitle}
    backgroundColor="rgba(15, 23, 42, 0.92)"
    borderColor={palet.aksenUtama}
    bottomVertical={76}
    bottomLandscape={28}
    boxShadow="0 10px 24px rgba(0, 0, 0, 0.24)"
  />
);

// ==========================================
// 1. ILUSTRASI MOTION GRAPHIC TEMATIK (BERANIMASI)
// ==========================================
const IlustrasiMotionTematik: React.FC<{ tema: TemaVisualT5 }> = ({ tema }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const masuk = spring({ frame, fps, from: 0.88, to: 1, config: { damping: 13 } });
  const apung = Math.sin(frame * 0.07) * 7;
  const apungBalik = Math.cos(frame * 0.06) * 6;
  const ayun = Math.sin(frame * 0.08) * 6;
  const denyut = 1 + Math.sin(frame * 0.1) * 0.04;
  const pindaiX = interpolate(Math.sin(frame * 0.06), [-1, 1], [-18, 22]);
  const bar1 = interpolate(frame, [6, 26], [0, 72], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const bar2 = interpolate(frame, [14, 34], [0, 112], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const bar3 = interpolate(frame, [22, 42], [0, 152], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const garisProgress = interpolate(frame, [8, 45], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const renderSvgTema = () => {
    switch (tema) {
      case 'regulasi':
        return (
          <svg width="360" height="320" viewBox="0 0 360 320" fill="none">
            <circle cx="180" cy="160" r="126" fill="rgba(201,169,97,0.14)" />
            {/* Buku Perpres */}
            <g transform={`translate(0, ${apung * 0.6})`}>
              <rect x="75" y="138" width="210" height="122" rx="14" fill="#FFFFFF" stroke="#1B2A4A" strokeWidth="6" />
              <line x1="180" y1="138" x2="180" y2="260" stroke="#1B2A4A" strokeWidth="5" />
              <line x1="98" y1="168" x2="158" y2="168" stroke="#3D8B8B" strokeWidth="6" strokeLinecap="round" />
              <line x1="98" y1="190" x2="150" y2="190" stroke="#94A3B8" strokeWidth="5" strokeLinecap="round" />
              <line x1="98" y1="212" x2="142" y2="212" stroke="#94A3B8" strokeWidth="5" strokeLinecap="round" />
              <line x1="202" y1="168" x2="262" y2="168" stroke="#C9A961" strokeWidth="6" strokeLinecap="round" />
              <line x1="202" y1="190" x2="254" y2="190" stroke="#94A3B8" strokeWidth="5" strokeLinecap="round" />
              <rect x="202" y="210" width="52" height="24" rx="6" fill="#DCFCE7" stroke="#16A34A" strokeWidth="3" />
            </g>
            {/* Timbangan Berayun */}
            <g transform={`translate(180, 74) rotate(${ayun}) translate(-180, -74)`}>
              <line x1="112" y1="74" x2="248" y2="74" stroke="#C9A961" strokeWidth="8" strokeLinecap="round" />
              <circle cx="180" cy="74" r="10" fill="#1B2A4A" stroke="#C9A961" strokeWidth="4" />
              <path d="M112 74L92 114H132L112 74Z" fill="#FDE68A" stroke="#1B2A4A" strokeWidth="4" strokeLinejoin="round" />
              <path d="M248 74L228 114H268L248 74Z" fill="#BAE6FD" stroke="#1B2A4A" strokeWidth="4" strokeLinejoin="round" />
            </g>
            <line x1="180" y1="44" x2="180" y2="138" stroke="#1B2A4A" strokeWidth="7" strokeLinecap="round" />
          </svg>
        );

      case 'perencanaan':
        return (
          <svg width="360" height="320" viewBox="0 0 360 320" fill="none">
            <circle cx="180" cy="160" r="126" fill="rgba(61,139,139,0.14)" />
            {/* Blueprint / Rencana */}
            <rect x="78" y="54" width="184" height="214" rx="16" fill="#FFFFFF" stroke="#1B2A4A" strokeWidth="6" />
            <rect x="132" y="38" width="76" height="26" rx="8" fill="#C9A961" stroke="#1B2A4A" strokeWidth="5" />
            {[0, 1, 2].map((i) => {
              const aktif = frame >= 14 + i * 16;
              return (
                <g key={i} transform={`translate(0, ${i * 52})`}>
                  <rect
                    x="104"
                    y="92"
                    width="30"
                    height="30"
                    rx="7"
                    fill={aktif ? '#22C55E' : '#F1F5F9'}
                    stroke="#1B2A4A"
                    strokeWidth="4"
                  />
                  {aktif && (
                    <path
                      d="M111 107L117 113L127 101"
                      stroke="#FFFFFF"
                      strokeWidth="4.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  )}
                  <rect x="148" y="99" width="90" height="14" rx="7" fill={aktif ? '#1B2A4A' : '#CBD5E1'} />
                </g>
              );
            })}
            {/* Kaca Pembesar Memindai */}
            <g transform={`translate(${pindaiX}, ${apung})`}>
              <circle cx="248" cy="198" r="38" fill="rgba(56,189,248,0.32)" stroke="#1B2A4A" strokeWidth="6" />
              <line x1="276" y1="226" x2="306" y2="256" stroke="#C9A961" strokeWidth="12" strokeLinecap="round" />
              <line x1="276" y1="226" x2="306" y2="256" stroke="#1B2A4A" strokeWidth="5" strokeLinecap="round" />
            </g>
          </svg>
        );

      case 'katalog':
        return (
          <svg width="360" height="320" viewBox="0 0 360 320" fill="none">
            <circle cx="180" cy="160" r="126" fill="rgba(56,189,248,0.14)" />
            {/* Laptop E-Katalog */}
            <rect x="64" y="66" width="232" height="150" rx="14" fill="#FFFFFF" stroke="#1B2A4A" strokeWidth="6" />
            <rect x="64" y="66" width="232" height="32" rx="10" fill="#1B2A4A" />
            <circle cx="84" cy="82" r="5" fill="#F87171" />
            <circle cx="100" cy="82" r="5" fill="#FBBF24" />
            <circle cx="116" cy="82" r="5" fill="#4ADE80" />
            {/* 3 Kartu Produk */}
            {[0, 1, 2].map((i) => (
              <g key={i} transform={`translate(${i * 68}, ${i === 1 ? apung * 0.5 : 0})`}>
                <rect
                  x="84"
                  y="114"
                  width="56"
                  height="82"
                  rx="8"
                  fill={i === 1 ? '#FEF3C7' : '#F1F5F9'}
                  stroke={i === 1 ? '#C9A961' : '#94A3B8'}
                  strokeWidth="4"
                />
                <rect x="94" y="126" width="36" height="28" rx="4" fill={i === 1 ? '#3D8B8B' : '#CBD5E1'} />
                <rect x="94" y="164" width="36" height="8" rx="4" fill="#1B2A4A" />
                <rect x="94" y="178" width="24" height="8" rx="4" fill="#22C55E" />
              </g>
            ))}
            <path d="M44 222H316L298 250H62L44 222Z" fill="#94A3B8" stroke="#1B2A4A" strokeWidth="5" strokeLinejoin="round" />
            {/* Badge Keranjang */}
            <g transform={`translate(0, ${apungBalik})`}>
              <circle cx="282" cy="84" r="28" fill="#22C55E" stroke="#1B2A4A" strokeWidth="5" />
              <path d="M270 84L278 92L294 76" stroke="#FFFFFF" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" />
            </g>
          </svg>
        );

      case 'anggaran':
        return (
          <svg width="360" height="320" viewBox="0 0 360 320" fill="none">
            <circle cx="180" cy="160" r="126" fill="rgba(245,158,11,0.15)" />
            {/* Grafik Batang Naik */}
            <line x1="68" y1="248" x2="292" y2="248" stroke="#1B2A4A" strokeWidth="6" strokeLinecap="round" />
            <rect x="86" y={248 - bar1} width="44" height={bar1} rx="8" fill="#93C5FD" stroke="#1B2A4A" strokeWidth="5" />
            <rect x="154" y={248 - bar2} width="44" height={bar2} rx="8" fill="#3D8B8B" stroke="#1B2A4A" strokeWidth="5" />
            <rect x="222" y={248 - bar3} width="44" height={bar3} rx="8" fill="#C9A961" stroke="#1B2A4A" strokeWidth="5" />
            {/* Koin Emas Melayang */}
            <g transform={`translate(0, ${apung})`}>
              <circle cx="110" cy="96" r="30" fill="#FBBF24" stroke="#1B2A4A" strokeWidth="5" />
              <text x="110" y="105" textAnchor="middle" fontSize="26" fontWeight="900" fill="#1B2A4A">
                Rp
              </text>
            </g>
            {/* Panah Tren */}
            <path
              d="M84 148L164 102L254 62"
              stroke="#16A34A"
              strokeWidth="7"
              strokeLinecap="round"
              strokeDasharray="220"
              strokeDashoffset={220 * (1 - garisProgress)}
            />
          </svg>
        );

      case 'kontrak':
        return (
          <svg width="360" height="320" viewBox="0 0 360 320" fill="none">
            <circle cx="180" cy="160" r="126" fill="rgba(61,139,139,0.14)" />
            <rect x="88" y="48" width="166" height="220" rx="14" fill="#FFFFFF" stroke="#1B2A4A" strokeWidth="6" />
            <line x1="114" y1="86" x2="224" y2="86" stroke="#1B2A4A" strokeWidth="7" strokeLinecap="round" />
            <line x1="114" y1="116" x2="210" y2="116" stroke="#94A3B8" strokeWidth="6" strokeLinecap="round" />
            <line x1="114" y1="146" x2="196" y2="146" stroke="#94A3B8" strokeWidth="6" strokeLinecap="round" />
            <path
              d="M114 218C134 196 144 232 162 212C174 198 184 222 204 212"
              stroke="#3D8B8B"
              strokeWidth="6"
              strokeLinecap="round"
            />
            {/* Pena / Stempel Bergerak */}
            <g transform={`translate(${pindaiX * 0.6}, ${apung})`}>
              <circle cx="258" cy="204" r="34" fill="#C9A961" stroke="#1B2A4A" strokeWidth="5" />
              <path d="M242 204L253 215L274 192" stroke="#FFFFFF" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
            </g>
          </svg>
        );

      case 'swakelola':
        return (
          <svg width="360" height="320" viewBox="0 0 360 320" fill="none">
            <circle cx="180" cy="160" r="126" fill="rgba(61,139,139,0.14)" />
            {/* Gedung / Komunitas */}
            <polygon points="180,52 96,104 264,104" fill="#C9A961" stroke="#1B2A4A" strokeWidth="6" strokeLinejoin="round" />
            <rect x="112" y="104" width="136" height="96" fill="#FFFFFF" stroke="#1B2A4A" strokeWidth="6" />
            <rect x="162" y="146" width="36" height="54" fill="#3D8B8B" stroke="#1B2A4A" strokeWidth="5" />
            {/* Tim Kolaborasi */}
            <g transform={`translate(0, ${apung * 0.5})`}>
              <circle cx="96" cy="214" r="22" fill="#F97316" stroke="#1B2A4A" strokeWidth="5" />
              <path d="M64 274C64 248 78 236 96 236C114 236 128 248 128 274" fill="#FB923C" stroke="#1B2A4A" strokeWidth="5" />
            </g>
            <g transform={`translate(0, ${apungBalik * 0.5})`}>
              <circle cx="264" cy="214" r="22" fill="#38BDF8" stroke="#1B2A4A" strokeWidth="5" />
              <path d="M232 274C232 248 246 236 264 236C282 236 296 248 296 274" fill="#60A5FA" stroke="#1B2A4A" strokeWidth="5" />
            </g>
          </svg>
        );

      case 'masalah':
        return (
          <svg width="360" height="320" viewBox="0 0 360 320" fill="none">
            <circle cx="180" cy="160" r="126" fill="rgba(239,68,68,0.12)" />
            {/* Kartu Salah vs Benar */}
            <g transform={`translate(0, ${apung * 0.5})`}>
              <rect x="52" y="96" width="112" height="132" rx="16" fill="#FEF2F2" stroke="#DC2626" strokeWidth="5" />
              <line x1="88" y1="138" x2="128" y2="178" stroke="#DC2626" strokeWidth="10" strokeLinecap="round" />
              <line x1="128" y1="138" x2="88" y2="178" stroke="#DC2626" strokeWidth="10" strokeLinecap="round" />
            </g>
            <path d="M170 162H194" stroke="#1B2A4A" strokeWidth="6" strokeLinecap="round" />
            <g transform={`translate(0, ${apungBalik * 0.5}) scale(${denyut})`} style={{ transformOrigin: '252px 162px' }}>
              <rect x="196" y="84" width="112" height="156" rx="16" fill="#F0FDF4" stroke="#16A34A" strokeWidth="5" />
              <path d="M228 164L246 182L280 144" stroke="#16A34A" strokeWidth="11" strokeLinecap="round" strokeLinejoin="round" />
            </g>
          </svg>
        );

      case 'lingkungan':
        return (
          <svg width="360" height="320" viewBox="0 0 360 320" fill="none">
            <circle cx="180" cy="160" r="126" fill="rgba(34,197,94,0.15)" />
            <g transform={`translate(0, ${apung * 0.7})`}>
              <circle cx="180" cy="162" r="82" fill="#38BDF8" stroke="#1B2A4A" strokeWidth="6" />
              <path d="M132 132C148 114 176 126 168 152C160 176 130 178 120 158" fill="#4ADE80" stroke="#1B2A4A" strokeWidth="5" />
              <path d="M204 114C230 124 246 150 230 182C214 210 184 204 182 178C180 154 186 132 204 114Z" fill="#4ADE80" stroke="#1B2A4A" strokeWidth="5" />
            </g>
            <g transform={`translate(${apungBalik}, ${-apung})`}>
              <path d="M242 96C242 66 268 46 300 46C300 78 280 102 250 102C245 102 242 99 242 96Z" fill="#22C55E" stroke="#1B2A4A" strokeWidth="5" />
            </g>
          </svg>
        );

      case 'alur':
      default:
        return (
          <svg width="360" height="320" viewBox="0 0 360 320" fill="none">
            <circle cx="180" cy="160" r="126" fill="rgba(61,139,139,0.14)" />
            <line x1="72" y1="160" x2="288" y2="160" stroke="#CBD5E1" strokeWidth="10" strokeLinecap="round" />
            <line
              x1="72"
              y1="160"
              x2={72 + 216 * garisProgress}
              y2="160"
              stroke="#C9A961"
              strokeWidth="10"
              strokeLinecap="round"
            />
            {[0, 1, 2, 3].map((i) => {
              const cx = 72 + i * 72;
              const aktif = garisProgress >= i / 3;
              const dy = i % 2 === 0 ? apung * 0.4 : apungBalik * 0.4;
              return (
                <g key={i} transform={`translate(0, ${dy})`}>
                  <circle
                    cx={cx}
                    cy="160"
                    r="26"
                    fill={aktif ? '#3D8B8B' : '#FFFFFF'}
                    stroke="#1B2A4A"
                    strokeWidth="5"
                  />
                  <text
                    x={cx}
                    y="168"
                    textAnchor="middle"
                    fontSize="22"
                    fontWeight="900"
                    fill={aktif ? '#FFFFFF' : '#1B2A4A'}
                  >
                    {i + 1}
                  </text>
                </g>
              );
            })}
          </svg>
        );
    }
  };

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        transform: `scale(${masuk})`,
        position: 'relative',
      }}
    >
      {renderSvgTema()}
      <div
        style={{
          marginTop: '10px',
          backgroundColor: palet.bgGelap,
          color: palet.aksenUtama,
          border: `2px solid ${palet.aksenUtama}`,
          borderRadius: '999px',
          padding: '8px 22px',
          fontSize: '18px',
          fontWeight: 800,
          letterSpacing: '0.06em',
        }}
      >
        {LABEL_TEMA[tema]}
      </div>
    </div>
  );
};

// ==========================================
// 2. COVER MOTION GRAPHIC (T5)
// ==========================================
export const MotionCover: React.FC<{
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

  const masukJudul = spring({ frame: Math.max(0, frame - 6), fps, from: 40, to: 0, config: { damping: 14 } });
  const opacityJudul = interpolate(frame, [4, 22], [0, 1], { extrapolateRight: 'clamp' });
  const lebarGaris = interpolate(frame, [10, 34], [0, 160], { extrapolateRight: 'clamp' });
  const orbFloat = Math.sin(frame * 0.05) * 18;
  const gridShift = (frame * 0.6) % 48;
  const bgZoom = interpolate(frame, [0, durationInFrames], [1, 1.07], { extrapolateRight: 'clamp' });
  const hasCoverMedia = Boolean(gambarCover) && !mediaError;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: palet.bgGelap,
        color: '#F8FAFC',
        fontFamily: 'system-ui, -apple-system, sans-serif',
        overflow: 'hidden',
      }}
    >
      {/* Latar Media Opsional */}
      {hasCoverMedia && (
        <>
          {isVideoFile(gambarCover) ? (
            <Html5Video
              src={resolveMediaPath(gambarCover!)}
              muted
              loop
              onError={() => setMediaError(true)}
              style={{
                position: 'absolute',
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                opacity: 0.25,
              }}
            />
          ) : (
            <Img
              src={resolveMediaPath(gambarCover!)}
              onError={() => setMediaError(true)}
              style={{
                position: 'absolute',
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                transform: `scale(${bgZoom})`,
                opacity: 0.25,
              }}
            />
          )}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: 'linear-gradient(135deg, rgba(27,42,74,0.88) 0%, rgba(15,23,42,0.95) 100%)',
            }}
          />
        </>
      )}

      {/* Grid Geometris Bergerak & Cahaya Ambien */}
      <div
        style={{
          position: 'absolute',
          inset: '-48px',
          backgroundImage: 'radial-gradient(rgba(201,169,97,0.18) 1.5px, transparent 1.5px)',
          backgroundSize: '48px 48px',
          transform: `translate(${gridShift}px, ${gridShift}px)`,
        }}
      />
      <div
        style={{
          position: 'absolute',
          top: '-120px',
          right: '-80px',
          width: '420px',
          height: '420px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(61,139,139,0.35) 0%, transparent 70%)',
          transform: `translateY(${orbFloat}px)`,
        }}
      />

      {/* Konten Cover */}
      <div
        style={{
          position: 'relative',
          zIndex: 2,
          height: '100%',
          padding: isVertical ? '90px 54px 180px 54px' : '64px 96px 120px 96px',
          display: 'flex',
          flexDirection: isVertical ? 'column' : 'row',
          alignItems: 'center',
          justifyContent: 'center',
          gap: isVertical ? '36px' : '64px',
        }}
      >
        {/* Sisi Teks */}
        <div
          style={{
            flex: isVertical ? undefined : 1.15,
            textAlign: isVertical ? 'center' : 'left',
            opacity: opacityJudul,
            transform: `translateY(${masukJudul}px)`,
          }}
        >
          {tampilkanLogo ? (
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: '#F8F8F6',
                width: isVertical ? '320px' : '300px',
                height: isVertical ? '100px' : '92px',
                borderRadius: '18px',
                overflow: 'hidden',
                marginBottom: '26px',
                boxShadow: '0 10px 25px rgba(0,0,0,0.25)',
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
                backgroundColor: palet.aksenKedua,
                color: '#FFFFFF',
                padding: '10px 26px',
                borderRadius: '999px',
                fontSize: '24px',
                fontWeight: 800,
                marginBottom: '24px',
              }}
            >
              {brand}
            </div>
          )}

          <h1
            style={{
              fontSize: isVertical ? '58px' : '66px',
              fontWeight: 900,
              lineHeight: 1.18,
              margin: '0 0 22px 0',
            }}
          >
            {judul}
          </h1>

          <div
            style={{
              width: `${lebarGaris}px`,
              height: '7px',
              backgroundColor: palet.aksenUtama,
              borderRadius: '4px',
              margin: isVertical ? '0 auto 24px auto' : '0 0 24px 0',
            }}
          />

          <p style={{ fontSize: isVertical ? '32px' : '31px', lineHeight: 1.4, color: '#CBD5E1', margin: '0 0 28px 0' }}>
            {subjudul}
          </p>

          <div
            style={{
              display: 'inline-block',
              border: `2px solid ${palet.aksenUtama}`,
              color: palet.aksenUtama,
              padding: '10px 24px',
              borderRadius: '12px',
              fontSize: '22px',
              fontWeight: 700,
            }}
          >
            {tagline}
          </div>
        </div>

        {/* Sisi Motion Graphic Hero */}
        <div
          style={{
            flex: isVertical ? undefined : 0.85,
            width: isVertical ? '82%' : '420px',
            height: isVertical ? '320px' : '400px',
            backgroundColor: 'rgba(248, 248, 246, 0.96)',
            borderRadius: '28px',
            border: `4px solid ${palet.aksenUtama}`,
            boxShadow: '0 22px 45px rgba(0,0,0,0.35)',
            padding: '20px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <IlustrasiMotionTematik tema={deteksiTemaVisual(judul, [subjudul])} />
        </div>
      </div>

      <SubtitleMotion narasi={narasi ?? config.cover?.narasi} timings={timings ?? config.cover?.timings} />
    </AbsoluteFill>
  );
};

// ==========================================
// 3. ADEGAN PENJELASAN MOTION GRAPHIC + GAMBAR (T5)
// ==========================================
interface MotionSceneProps {
  brand?: string;
  nomorSlide: number;
  totalSlide: number;
  judul: string;
  poin: string[];
  gambar?: string;
  narasi?: string;
  timings?: SubtitleTiming[];
}

export const MotionScene: React.FC<MotionSceneProps> = ({
  brand,
  nomorSlide,
  totalSlide,
  judul,
  poin,
  gambar,
  narasi,
  timings,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames, width, height } = useVideoConfig();
  const isVertical = height > width;
  const [mediaError, setMediaError] = useState(false);

  const sceneData = config.scenes?.[nomorSlide - 1];
  const narasiScene = narasi ?? sceneData?.narasi;
  const timingsScene = timings ?? sceneData?.timings;

  const showMedia = Boolean(gambar) && !mediaError;
  const temaVisual = deteksiTemaVisual(judul, poin);

  const titleSlide = spring({ frame, fps, from: 24, to: 0, config: { damping: 14 } });
  const titleOpacity = interpolate(frame, [0, 14], [0, 1], { extrapolateRight: 'clamp' });
  const barWidth = interpolate(frame, [6, 26], [0, 140], { extrapolateRight: 'clamp' });
  const progressWidth = interpolate(frame, [0, durationInFrames], [0, 100], { extrapolateRight: 'clamp' });
  const imageZoom = interpolate(frame, [0, durationInFrames], [1, 1.08], { extrapolateRight: 'clamp' });
  const frameDetik = frame / fps;

  const getPoinTiming = (idx: number) => {
    if (Array.isArray(timingsScene) && timingsScene[idx]) {
      return {
        mulaiFrame: Math.round(timingsScene[idx].mulai * fps),
        isAktif: frameDetik >= timingsScene[idx].mulai && frameDetik < timingsScene[idx].selesai,
      };
    }
    const segDurasi = Math.max(18, Math.floor((durationInFrames - 20) / Math.max(1, poin.length)));
    const mulaiFrame = 8 + idx * segDurasi;
    const selesaiFrame = idx === poin.length - 1 ? durationInFrames : 8 + (idx + 1) * segDurasi;
    return {
      mulaiFrame,
      isAktif: frame >= mulaiFrame && frame < selesaiFrame,
    };
  };

  return (
    <AbsoluteFill
      style={{
        backgroundColor: palet.bgTerang,
        backgroundImage: 'radial-gradient(rgba(27,42,74,0.08) 1.5px, transparent 1.5px)',
        backgroundSize: '30px 30px',
        color: palet.teksUtama,
        padding: isVertical
          ? tampilkanSubtitle
            ? '64px 44px 175px 44px'
            : '74px 44px 90px 44px'
          : tampilkanSubtitle
            ? '38px 68px 115px 68px'
            : '48px 68px 64px 68px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        fontFamily: 'system-ui, -apple-system, sans-serif',
      }}
    >
      {/* Header */}
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <span
              style={{
                backgroundColor: palet.bgGelap,
                color: palet.aksenUtama,
                padding: '8px 18px',
                borderRadius: '10px',
                fontWeight: 800,
                fontSize: isVertical ? '22px' : '20px',
              }}
            >
              BAGIAN {String(nomorSlide).padStart(2, '0')} / {String(totalSlide).padStart(2, '0')}
            </span>
            <span
              style={{
                backgroundColor: 'rgba(61,139,139,0.14)',
                color: palet.aksenKedua,
                padding: '8px 16px',
                borderRadius: '10px',
                fontWeight: 800,
                fontSize: isVertical ? '19px' : '18px',
              }}
            >
              {LABEL_TEMA[temaVisual]}
            </span>
          </div>

          {tampilkanLogo ? (
            <div style={{ width: isVertical ? '210px' : '200px', height: '58px', overflow: 'hidden' }}>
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
            <span style={{ fontSize: '24px', fontWeight: 800, color: palet.aksenKedua }}>
              {brand || config.brand || 'Edukasi'}
            </span>
          )}
        </div>

        {/* Judul */}
        <div style={{ opacity: titleOpacity, transform: `translateY(${titleSlide}px)` }}>
          <h1
            style={{
              fontSize: isVertical ? '42px' : '46px',
              fontWeight: 900,
              lineHeight: 1.18,
              margin: '0 0 12px 0',
            }}
          >
            {judul}
          </h1>
          <div
            style={{
              width: `${barWidth}px`,
              height: '6px',
              backgroundColor: palet.aksenUtama,
              borderRadius: '4px',
            }}
          />
        </div>
      </div>

      {/* Konten Split: Visual Motion Graphic / Gambar + Penjelasan */}
      <div
        style={{
          display: 'flex',
          flexDirection: isVertical ? 'column' : 'row',
          alignItems: 'center',
          gap: isVertical ? '28px' : '44px',
          margin: 'auto 0',
          width: '100%',
        }}
      >
        {/* PANEL VISUAL: GAMBAR/VIDEO CUSTOM ATAU ILUSTRASI MOTION GRAPHIC TEMATIK */}
        <div
          style={{
            width: isVertical ? '100%' : '44%',
            height: isVertical ? '430px' : '560px',
            borderRadius: '26px',
            overflow: 'hidden',
            backgroundColor: showMedia ? palet.bgTerang : '#FFFFFF',
            border: `3px solid ${palet.border}`,
            boxShadow: '0 16px 36px rgba(27, 42, 74, 0.1)',
            position: 'relative',
            flexShrink: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {showMedia ? (
            isVideoFile(gambar) ? (
              <Html5Video
                src={resolveMediaPath(gambar!)}
                muted
                loop
                onError={() => setMediaError(true)}
                style={{ width: '100%', height: '100%', objectFit: 'contain', backgroundColor: palet.bgTerang }}
              />
            ) : (
              <Img
                src={resolveMediaPath(gambar!)}
                onError={() => setMediaError(true)}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'contain',
                  backgroundColor: palet.bgTerang,
                  transform: `scale(${imageZoom})`,
                }}
              />
            )
          ) : (
            <IlustrasiMotionTematik tema={temaVisual} />
          )}
        </div>

        {/* PANEL PENJELASAN BERTAHAP DENGAN SOROTAN AKTIF */}
        <div
          style={{
            width: isVertical ? '100%' : '56%',
            display: 'flex',
            flexDirection: 'column',
            gap: isVertical ? '16px' : '18px',
          }}
        >
          {poin.map((item, idx) => {
            const { mulaiFrame, isAktif } = getPoinTiming(idx);
            const muncul = spring({
              frame: Math.max(0, frame - mulaiFrame),
              fps,
              from: 0,
              to: 1,
              config: { damping: 14 },
            });
            const sudahTampil = frame >= mulaiFrame;

            return (
              <div
                key={idx}
                style={{
                  opacity: sudahTampil ? muncul : 0.18,
                  transform: `translateX(${sudahTampil ? (1 - muncul) * 24 : 24}px) scale(${isAktif ? 1.02 : 1})`,
                  backgroundColor: isAktif ? '#FFFFFF' : 'rgba(255,255,255,0.82)',
                  border: `2px solid ${isAktif ? palet.aksenUtama : palet.border}`,
                  borderLeft: `10px solid ${isAktif ? palet.aksenKedua : palet.aksenUtama}`,
                  borderRadius: '18px',
                  padding: isVertical ? '18px 22px' : '20px 24px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '18px',
                  boxShadow: isAktif ? '0 12px 26px rgba(27,42,74,0.12)' : '0 4px 10px rgba(0,0,0,0.03)',
                }}
              >
                <div
                  style={{
                    minWidth: '44px',
                    height: '44px',
                    borderRadius: '12px',
                    backgroundColor: isAktif ? palet.aksenKedua : palet.bgGelap,
                    color: '#FFFFFF',
                    fontWeight: 900,
                    fontSize: '22px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {idx + 1}
                </div>
                <p
                  style={{
                    fontSize: isVertical ? '27px' : '28px',
                    fontWeight: isAktif ? 700 : 500,
                    lineHeight: 1.35,
                    margin: 0,
                    color: palet.teksUtama,
                  }}
                >
                  {item}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Progress Bar */}
      <div style={{ width: '100%', height: '8px', backgroundColor: '#E2E8F0', borderRadius: '4px', overflow: 'hidden' }}>
        <div style={{ width: `${progressWidth}%`, height: '100%', backgroundColor: palet.aksenUtama }} />
      </div>

      <SubtitleMotion narasi={narasiScene} timings={timingsScene} />
    </AbsoluteFill>
  );
};

// ==========================================
// 4. OUTRO MOTION GRAPHIC (T5)
// ==========================================
export const MotionOutro: React.FC<{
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

  const pop = spring({ frame, fps, from: 0.9, to: 1, config: { damping: 13 } });
  const floatY = Math.sin(frame * 0.08) * 6;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: palet.bgGelap,
        color: '#F8FAFC',
        padding: isVertical ? '80px 54px 180px 54px' : '60px 100px 130px 100px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        textAlign: 'center',
        fontFamily: 'system-ui, -apple-system, sans-serif',
      }}
    >
      <div style={{ transform: `scale(${pop})`, maxWidth: '1250px' }}>
        <div
          style={{
            width: '110px',
            height: '110px',
            borderRadius: '28px',
            backgroundColor: palet.aksenKedua,
            border: `4px solid ${palet.aksenUtama}`,
            margin: '0 auto 28px auto',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transform: `translateY(${floatY}px)`,
            fontSize: '54px',
            fontWeight: 900,
            color: '#FFFFFF',
          }}
        >
          ✓
        </div>

        <h1
          style={{
            fontSize: isVertical ? '56px' : '66px',
            fontWeight: 900,
            lineHeight: 1.2,
            color: palet.aksenUtama,
            margin: '0 0 22px 0',
          }}
        >
          {judul}
        </h1>

        <p style={{ fontSize: isVertical ? '34px' : '34px', lineHeight: 1.45, color: '#E2E8F0', margin: '0 0 40px 0' }}>
          {pesan}
        </p>

        {tampilkanLogo ? (
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: '#F8F8F6',
              width: isVertical ? '360px' : '340px',
              height: isVertical ? '120px' : '110px',
              borderRadius: '20px',
              overflow: 'hidden',
              marginBottom: '18px',
              boxShadow: '0 10px 25px rgba(0,0,0,0.22)',
            }}
          >
            <Img
              src={staticFile('logo.png')}
              style={{ width: '100%', height: '100%', objectFit: 'contain', transform: 'scale(1.5)' }}
            />
          </div>
        ) : (
          <div style={{ fontSize: '30px', fontWeight: 800, color: palet.aksenKedua, marginBottom: '10px' }}>
            {brand || config.brand}
          </div>
        )}

        {tagline && <div style={{ fontSize: '24px', fontWeight: 700, color: palet.aksenUtama }}>{tagline}</div>}
      </div>

      <SubtitleMotion narasi={narasi ?? config.outro?.narasi} timings={timings ?? config.outro?.timings} />
    </AbsoluteFill>
  );
};