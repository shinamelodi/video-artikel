import React from 'react';
import {
  AbsoluteFill,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import artikelData from './artikel.json';
import { SubtitleDinamis as SubtitleBersama, type SubtitleTiming } from './components/SubtitleDinamis';

const configGlobal = artikelData as {
  tampilkanLogo?: boolean;
  tampilkanSubtitle?: boolean;
};

const tampilkanLogo = configGlobal.tampilkanLogo !== false;
const tampilkanSubtitle = configGlobal.tampilkanSubtitle !== false;

// ==========================================
// 1. KOMPONEN SUBTITLE OTOMATIS (AUTO-CAPTIONS)
// ==========================================
const SubtitleDinamis: React.FC<{
  narasi?: string;
  timings?: SubtitleTiming[];
  delayFrames?: number;
}> = ({ narasi, timings, delayFrames = 0 }) => {
  const { width, height } = useVideoConfig();
  const isVertical = height > width;

  return (
    <SubtitleBersama
      narasi={narasi}
      timings={timings}
      tampilkan={tampilkanSubtitle}
      delayFrames={delayFrames}
      maxKataPerLayar={isVertical ? 5 : 7}
      bottomVertical={84}
      bottomLandscape={38}
      maxWidth={1320}
      fontSizeVertical={30}
      fontSizeLandscape={28}
    />
  );
};

// ==========================================
// 2. PUSTAKA IKON VEKTOR THICK-OUTLINE (27 IKON)
// ==========================================
const IkonVektor: React.FC<{ nama: string; ukuran?: number }> = ({ nama, ukuran = 120 }) => {
  const stroke = '#111827';
  const sw = 4;

  switch (nama) {
    // --- IKON BARU: EDUKASI SAMPAH & LINGKUNGAN ---
    case 'daun_organik':
      return (
        <svg width={ukuran} height={ukuran} viewBox="0 0 120 120" fill="none">
          <path
            d="M28 84C28 48 56 26 94 26C94 64 72 92 36 92C31 92 28 89 28 84Z"
            fill="#4ADE80"
            stroke={stroke}
            strokeWidth={sw}
            strokeLinejoin="round"
          />
          <path d="M24 96C42 76 62 56 84 36" stroke={stroke} strokeWidth={sw} strokeLinecap="round" />
          <path d="M52 68L68 68" stroke={stroke} strokeWidth={3.5} strokeLinecap="round" />
          <path d="M64 54L64 38" stroke={stroke} strokeWidth={3.5} strokeLinecap="round" />
        </svg>
      );

    case 'botol_plastik':
      return (
        <svg width={ukuran} height={ukuran} viewBox="0 0 120 120" fill="none">
          <rect x="49" y="14" width="22" height="12" rx="3" fill="#2563EB" stroke={stroke} strokeWidth={sw} />
          <path
            d="M44 34L51 26H69L76 34V48L72 54V96C72 100 68 104 64 104H56C52 104 48 100 48 96V54L44 48V34Z"
            fill="#BAE6FD"
            stroke={stroke}
            strokeWidth={sw}
            strokeLinejoin="round"
          />
          <rect x="48" y="60" width="24" height="22" fill="#38BDF8" stroke={stroke} strokeWidth={3} />
          <path d="M55 71L60 66L65 71L60 76Z" fill="#FFFFFF" />
        </svg>
      );

    case 'baterai_b3':
      return (
        <svg width={ukuran} height={ukuran} viewBox="0 0 120 120" fill="none">
          <rect x="48" y="16" width="24" height="10" rx="3" fill="#94A3B8" stroke={stroke} strokeWidth={sw} />
          <rect x="34" y="26" width="52" height="76" rx="8" fill="#F97316" stroke={stroke} strokeWidth={sw} />
          <polygon points="60,42 42,76 78,76" fill="#FDE047" stroke={stroke} strokeWidth={3.5} strokeLinejoin="round" />
          <line x1="60" y1="53" x2="60" y2="63" stroke={stroke} strokeWidth={4} strokeLinecap="round" />
          <circle cx="60" cy="70" r="2.5" fill={stroke} />
        </svg>
      );

    case 'tong_sampah':
      return (
        <svg width={ukuran} height={ukuran} viewBox="0 0 120 120" fill="none">
          <rect x="46" y="18" width="28" height="10" rx="4" fill="#FBBF24" stroke={stroke} strokeWidth={sw} />
          <rect x="26" y="28" width="68" height="14" rx="5" fill="#16A34A" stroke={stroke} strokeWidth={sw} />
          <path d="M32 42H88L82 102H38L32 42Z" fill="#22C55E" stroke={stroke} strokeWidth={sw} strokeLinejoin="round" />
          <line x1="48" y1="56" x2="48" y2="88" stroke="#FFFFFF" strokeWidth={4.5} strokeLinecap="round" />
          <line x1="60" y1="56" x2="60" y2="88" stroke="#FFFFFF" strokeWidth={4.5} strokeLinecap="round" />
          <line x1="72" y1="56" x2="72" y2="88" stroke="#FFFFFF" strokeWidth={4.5} strokeLinecap="round" />
        </svg>
      );

    case 'bumi':
      return (
        <svg width={ukuran} height={ukuran} viewBox="0 0 120 120" fill="none">
          <circle cx="60" cy="60" r="42" fill="#38BDF8" stroke={stroke} strokeWidth={sw} />
          <path
            d="M32 44C40 36 52 40 50 52C48 62 34 64 28 56"
            fill="#4ADE80"
            stroke={stroke}
            strokeWidth={3}
          />
          <path
            d="M72 34C84 38 92 50 86 64C80 76 66 74 64 62C62 52 64 42 72 34Z"
            fill="#4ADE80"
            stroke={stroke}
            strokeWidth={3}
          />
          <circle cx="48" cy="62" r="3.5" fill={stroke} />
          <circle cx="72" cy="62" r="3.5" fill={stroke} />
          <path d="M50 74C54 80 66 80 70 74" stroke={stroke} strokeWidth={4} strokeLinecap="round" />
        </svg>
      );

    case 'tetes_air':
      return (
        <svg width={ukuran} height={ukuran} viewBox="0 0 120 120" fill="none">
          <path
            d="M60 20C60 20 28 56 28 76C28 93.7 42.3 106 60 106C77.7 106 92 93.7 92 76C92 56 60 20 60 20Z"
            fill="#38BDF8"
            stroke={stroke}
            strokeWidth={sw}
            strokeLinejoin="round"
          />
          <path
            d="M44 76C44 84 50 90 58 92"
            stroke="#FFFFFF"
            strokeWidth={4.5}
            strokeLinecap="round"
          />
        </svg>
      );

    case 'kotak_kardus':
      return (
        <svg width={ukuran} height={ukuran} viewBox="0 0 120 120" fill="none">
          <polygon points="60,20 100,38 60,56 20,38" fill="#FBBF24" stroke={stroke} strokeWidth={sw} strokeLinejoin="round" />
          <polygon points="20,38 60,56 60,100 20,82" fill="#D97706" stroke={stroke} strokeWidth={sw} strokeLinejoin="round" />
          <polygon points="100,38 60,56 60,100 100,82" fill="#F59E0B" stroke={stroke} strokeWidth={sw} strokeLinejoin="round" />
          <line x1="40" y1="29" x2="80" y2="47" stroke={stroke} strokeWidth={3.5} />
        </svg>
      );

    case 'kompos':
      return (
        <svg width={ukuran} height={ukuran} viewBox="0 0 120 120" fill="none">
          <path d="M22 96C26 74 42 64 60 64C78 64 94 74 98 96H22Z" fill="#92400E" stroke={stroke} strokeWidth={sw} strokeLinejoin="round" />
          <line x1="60" y1="64" x2="60" y2="34" stroke="#16A34A" strokeWidth={5} strokeLinecap="round" />
          <ellipse cx="46" cy="40" rx="14" ry="8" transform="rotate(-25 46 40)" fill="#4ADE80" stroke={stroke} strokeWidth={3.5} />
          <ellipse cx="74" cy="34" rx="14" ry="8" transform="rotate(25 74 34)" fill="#4ADE80" stroke={stroke} strokeWidth={3.5} />
        </svg>
      );

    case 'banjir':
      return (
        <svg width={ukuran} height={ukuran} viewBox="0 0 120 120" fill="none">
          <polygon points="60,22 28,46 92,46" fill="#F97316" stroke={stroke} strokeWidth={sw} strokeLinejoin="round" />
          <rect x="36" y="46" width="48" height="32" fill="#FEF3C7" stroke={stroke} strokeWidth={sw} />
          <path
            d="M16 74C26 66 36 82 46 74C56 66 66 82 76 74C86 66 96 82 104 74V102H16V74Z"
            fill="#0284C7"
            stroke={stroke}
            strokeWidth={sw}
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'botol_minum':
      return (
        <svg width={ukuran} height={ukuran} viewBox="0 0 120 120" fill="none">
          <rect x="46" y="16" width="28" height="14" rx="5" fill="#1E293B" stroke={stroke} strokeWidth={sw} />
          <path d="M74 22H82C86 22 88 25 88 29V40" stroke={stroke} strokeWidth={4} strokeLinecap="round" />
          <rect x="38" y="30" width="44" height="72" rx="12" fill="#22C55E" stroke={stroke} strokeWidth={sw} />
          <rect x="38" y="54" width="44" height="22" fill="#FDE047" stroke={stroke} strokeWidth={3} />
        </svg>
      );

    // --- IKON BAWAAN SEBELUMNYA ---
    case 'koin':
      return (
        <svg width={ukuran} height={ukuran} viewBox="0 0 120 120" fill="none">
          <ellipse cx="45" cy="85" rx="22" ry="9" fill="#F59E0B" stroke={stroke} strokeWidth={sw} />
          <path d="M23 70V85C23 90 33 94 45 94C57 94 67 90 67 85V70" fill="#FBBF24" stroke={stroke} strokeWidth={sw} />
          <ellipse cx="45" cy="70" rx="22" ry="9" fill="#FDE047" stroke={stroke} strokeWidth={sw} />
          <path d="M23 55V70C23 75 33 79 45 79C57 79 67 75 67 70V55" fill="#FBBF24" stroke={stroke} strokeWidth={sw} />
          <ellipse cx="45" cy="55" rx="22" ry="9" fill="#FDE047" stroke={stroke} strokeWidth={sw} />
          <path d="M60 75V90C60 95 70 99 82 99C94 99 104 95 104 90V75" fill="#F59E0B" stroke={stroke} strokeWidth={sw} />
          <ellipse cx="82" cy="75" rx="22" ry="9" fill="#FDE047" stroke={stroke} strokeWidth={sw} />
        </svg>
      );

    case 'dokumen':
      return (
        <svg width={ukuran} height={ukuran} viewBox="0 0 120 120" fill="none">
          <rect x="28" y="16" width="64" height="86" rx="8" fill="#FFFFFF" stroke={stroke} strokeWidth={sw} />
          <line x1="42" y1="36" x2="78" y2="36" stroke={stroke} strokeWidth={sw} strokeLinecap="round" />
          <line x1="42" y1="52" x2="78" y2="52" stroke={stroke} strokeWidth={sw} strokeLinecap="round" />
          <line x1="42" y1="68" x2="64" y2="68" stroke={stroke} strokeWidth={sw} strokeLinecap="round" />
          <circle cx="84" cy="88" r="16" fill="#22C55E" stroke={stroke} strokeWidth={sw} />
          <path d="M77 88L82 93L92 83" stroke="#FFFFFF" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case 'kalender':
      return (
        <svg width={ukuran} height={ukuran} viewBox="0 0 120 120" fill="none">
          <rect x="22" y="28" width="76" height="72" rx="10" fill="#FFFFFF" stroke={stroke} strokeWidth={sw} />
          <path d="M22 38C22 32.5 26.5 28 32 28H88C93.5 28 98 32.5 98 38V48H22V38Z" fill="#38BDF8" stroke={stroke} strokeWidth={sw} />
          <line x1="42" y1="18" x2="42" y2="34" stroke={stroke} strokeWidth={sw + 1} strokeLinecap="round" />
          <line x1="78" y1="18" x2="78" y2="34" stroke={stroke} strokeWidth={sw + 1} strokeLinecap="round" />
          <rect x="38" y="60" width="12" height="12" rx="2" fill="#E2E8F0" stroke={stroke} strokeWidth={2.5} />
          <rect x="56" y="60" width="12" height="12" rx="2" fill="#E2E8F0" stroke={stroke} strokeWidth={2.5} />
          <rect x="74" y="60" width="12" height="12" rx="2" fill="#22C55E" stroke={stroke} strokeWidth={2.5} />
          <rect x="38" y="78" width="12" height="12" rx="2" fill="#E2E8F0" stroke={stroke} strokeWidth={2.5} />
          <rect x="56" y="78" width="12" height="12" rx="2" fill="#FBBF24" stroke={stroke} strokeWidth={2.5} />
        </svg>
      );

    case 'orang_bingung':
      return (
        <svg width={ukuran} height={ukuran} viewBox="0 0 120 120" fill="none">
          <circle cx="60" cy="36" r="18" fill="#60A5FA" stroke={stroke} strokeWidth={sw} />
          <path d="M30 98C30 76 43 64 60 64C77 64 90 76 90 98" fill="#3B82F6" stroke={stroke} strokeWidth={sw} strokeLinecap="round" />
          <path d="M32 82L18 68L26 58" stroke={stroke} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" />
          <path d="M88 82L102 68L94 58" stroke={stroke} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case 'orang_diskusi':
      return (
        <svg width={ukuran} height={ukuran} viewBox="0 0 120 120" fill="none">
          <circle cx="32" cy="38" r="13" fill="#F97316" stroke={stroke} strokeWidth={sw} />
          <path d="M14 92C14 74 21 62 32 62C43 62 50 74 50 92" fill="#FB923C" stroke={stroke} strokeWidth={sw} />
          <circle cx="88" cy="38" r="13" fill="#38BDF8" stroke={stroke} strokeWidth={sw} />
          <path d="M70 92C70 74 77 62 88 62C99 62 106 74 106 92" fill="#60A5FA" stroke={stroke} strokeWidth={sw} />
          <rect x="44" y="42" width="32" height="42" rx="4" fill="#FEF08A" stroke={stroke} strokeWidth={sw} />
          <path d="M53 64L58 69L68 58" stroke="#16A34A" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case 'kaca_pembesar':
      return (
        <svg width={ukuran} height={ukuran} viewBox="0 0 120 120" fill="none">
          <rect x="24" y="18" width="56" height="76" rx="6" fill="#FFFFFF" stroke={stroke} strokeWidth={sw} />
          <line x1="36" y1="36" x2="66" y2="36" stroke={stroke} strokeWidth={3.5} strokeLinecap="round" />
          <line x1="36" y1="50" x2="60" y2="50" stroke={stroke} strokeWidth={3.5} strokeLinecap="round" />
          <circle cx="68" cy="64" r="20" fill="#BAE6FD" stroke={stroke} strokeWidth={sw} />
          <line x1="83" y1="79" x2="102" y2="98" stroke="#F59E0B" strokeWidth={8} strokeLinecap="round" />
          <line x1="83" y1="79" x2="102" y2="98" stroke={stroke} strokeWidth={sw} strokeLinecap="round" />
        </svg>
      );

    case 'penggaris':
      return (
        <svg width={ukuran} height={ukuran} viewBox="0 0 120 120" fill="none">
          <rect x="24" y="20" width="56" height="78" rx="6" fill="#FFFFFF" stroke={stroke} strokeWidth={sw} />
          <line x1="36" y1="40" x2="64" y2="40" stroke={stroke} strokeWidth={3.5} strokeLinecap="round" />
          <line x1="36" y1="56" x2="64" y2="56" stroke={stroke} strokeWidth={3.5} strokeLinecap="round" />
          <rect x="74" y="24" width="22" height="74" rx="4" fill="#FBBF24" stroke={stroke} strokeWidth={sw} />
          <line x1="74" y1="40" x2="83" y2="40" stroke={stroke} strokeWidth={3} />
          <line x1="74" y1="56" x2="86" y2="56" stroke={stroke} strokeWidth={3} />
          <line x1="74" y1="72" x2="83" y2="72" stroke={stroke} strokeWidth={3} />
        </svg>
      );

    case 'gedung':
      return (
        <svg width={ukuran} height={ukuran} viewBox="0 0 120 120" fill="none">
          <rect x="26" y="24" width="44" height="76" rx="4" fill="#38BDF8" stroke={stroke} strokeWidth={sw} />
          <rect x="70" y="44" width="26" height="56" rx="4" fill="#93C5FD" stroke={stroke} strokeWidth={sw} />
          <rect x="36" y="36" width="10" height="10" fill="#FEF08A" stroke={stroke} strokeWidth={2.5} />
          <rect x="52" y="36" width="10" height="10" fill="#FEF08A" stroke={stroke} strokeWidth={2.5} />
          <rect x="36" y="54" width="10" height="10" fill="#FEF08A" stroke={stroke} strokeWidth={2.5} />
          <rect x="52" y="54" width="10" height="10" fill="#FEF08A" stroke={stroke} strokeWidth={2.5} />
          <rect x="42" y="78" width="14" height="22" fill="#F59E0B" stroke={stroke} strokeWidth={2.5} />
        </svg>
      );

    case 'kontrak':
      return (
        <svg width={ukuran} height={ukuran} viewBox="0 0 120 120" fill="none">
          <rect x="24" y="18" width="60" height="82" rx="6" fill="#FFFFFF" stroke={stroke} strokeWidth={sw} />
          <line x1="36" y1="36" x2="70" y2="36" stroke={stroke} strokeWidth={3.5} strokeLinecap="round" />
          <line x1="36" y1="52" x2="70" y2="52" stroke={stroke} strokeWidth={3.5} strokeLinecap="round" />
          <path d="M36 78C44 70 48 84 56 76C62 70 66 80 72 76" stroke="#0284C7" strokeWidth={3.5} strokeLinecap="round" />
          <path d="M74 68L98 44L106 52L82 76L70 80L74 68Z" fill="#FBBF24" stroke={stroke} strokeWidth={sw} strokeLinejoin="round" />
        </svg>
      );

    case 'laptop':
      return (
        <svg width={ukuran} height={ukuran} viewBox="0 0 120 120" fill="none">
          <rect x="26" y="28" width="68" height="46" rx="6" fill="#E0F2FE" stroke={stroke} strokeWidth={sw} />
          <path d="M48 51L56 59L74 42" stroke="#16A34A" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
          <path d="M16 74H104L96 88H24L16 74Z" fill="#94A3B8" stroke={stroke} strokeWidth={sw} strokeLinejoin="round" />
        </svg>
      );

    case 'sekolah':
      return (
        <svg width={ukuran} height={ukuran} viewBox="0 0 120 120" fill="none">
          <polygon points="60,20 18,48 102,48" fill="#F97316" stroke={stroke} strokeWidth={sw} strokeLinejoin="round" />
          <rect x="26" y="48" width="68" height="50" fill="#FEF3C7" stroke={stroke} strokeWidth={sw} />
          <rect x="50" y="68" width="20" height="30" fill="#38BDF8" stroke={stroke} strokeWidth={sw} />
          <circle cx="60" cy="36" r="6" fill="#FFFFFF" stroke={stroke} strokeWidth={2.5} />
        </svg>
      );

    case 'katup':
      return (
        <svg width={ukuran} height={ukuran} viewBox="0 0 120 120" fill="none">
          <rect x="20" y="56" width="80" height="22" rx="4" fill="#22C55E" stroke={stroke} strokeWidth={sw} />
          <rect x="48" y="40" width="24" height="16" fill="#16A34A" stroke={stroke} strokeWidth={sw} />
          <line x1="60" y1="26" x2="60" y2="40" stroke={stroke} strokeWidth={sw + 1} />
          <line x1="36" y1="26" x2="84" y2="26" stroke="#F59E0B" strokeWidth={7} strokeLinecap="round" />
          <line x1="36" y1="26" x2="84" y2="26" stroke={stroke} strokeWidth={sw} strokeLinecap="round" />
        </svg>
      );

    case 'jangka':
      return (
        <svg width={ukuran} height={ukuran} viewBox="0 0 120 120" fill="none">
          <rect x="44" y="18" width="14" height="84" rx="3" fill="#94A3B8" stroke={stroke} strokeWidth={sw} />
          <path d="M36 34H84V46H58V54H44V46H36V34Z" fill="#38BDF8" stroke={stroke} strokeWidth={sw} strokeLinejoin="round" />
          <path d="M44 64H78V74H44V64Z" fill="#FBBF24" stroke={stroke} strokeWidth={sw} />
        </svg>
      );

    case 'timbangan':
      return (
        <svg width={ukuran} height={ukuran} viewBox="0 0 120 120" fill="none">
          <line x1="60" y1="22" x2="60" y2="94" stroke={stroke} strokeWidth={sw + 1} strokeLinecap="round" />
          <line x1="34" y1="94" x2="86" y2="94" stroke={stroke} strokeWidth={sw + 1} strokeLinecap="round" />
          <line x1="26" y1="38" x2="94" y2="38" stroke={stroke} strokeWidth={sw} strokeLinecap="round" />
          <path d="M16 64H36L26 38L16 64Z" fill="#FBBF24" stroke={stroke} strokeWidth={3} strokeLinejoin="round" />
          <path d="M84 64H104L94 38L84 64Z" fill="#38BDF8" stroke={stroke} strokeWidth={3} strokeLinejoin="round" />
        </svg>
      );

    case 'katalog':
      return (
        <svg width={ukuran} height={ukuran} viewBox="0 0 120 120" fill="none">
          <rect x="22" y="24" width="76" height="52" rx="6" fill="#FFFFFF" stroke={stroke} strokeWidth={sw} />
          <path d="M42 40H74L70 56H46L42 40Z" fill="#F97316" stroke={stroke} strokeWidth={3} strokeLinejoin="round" />
          <circle cx="50" cy="64" r="4" fill={stroke} />
          <circle cx="66" cy="64" r="4" fill={stroke} />
          <path d="M14 76H106L98 90H22L14 76Z" fill="#CBD5E1" stroke={stroke} strokeWidth={sw} />
        </svg>
      );

    case 'jalan_bercabang':
      return (
        <svg width={ukuran} height={ukuran} viewBox="0 0 120 120" fill="none">
          <path d="M52 102V64L22 36H42L60 52L78 36H98L68 64V102H52Z" fill="#334155" stroke={stroke} strokeWidth={sw} strokeLinejoin="round" />
          <rect x="34" y="18" width="52" height="16" rx="4" fill="#FBBF24" stroke={stroke} strokeWidth={3} />
        </svg>
      );

    case 'palu_lelang':
      return (
        <svg width={ukuran} height={ukuran} viewBox="0 0 120 120" fill="none">
          <rect
            x="38"
            y="22"
            width="44"
            height="24"
            rx="6"
            transform="rotate(-28 60 34)"
            fill="#F59E0B"
            stroke={stroke}
            strokeWidth={sw}
          />
          <line x1="60" y1="42" x2="88" y2="74" stroke="#92400E" strokeWidth={9} strokeLinecap="round" />
          <line x1="60" y1="42" x2="88" y2="74" stroke={stroke} strokeWidth={sw} strokeLinecap="round" />
          <rect x="22" y="84" width="58" height="16" rx="6" fill="#CBD5E1" stroke={stroke} strokeWidth={sw} />
        </svg>
      );

    case 'perisai_aturan':
      return (
        <svg width={ukuran} height={ukuran} viewBox="0 0 120 120" fill="none">
          <path
            d="M60 18L94 30V58C94 79 78 96 60 104C42 96 26 79 26 58V30L60 18Z"
            fill="#38BDF8"
            stroke={stroke}
            strokeWidth={sw}
            strokeLinejoin="round"
          />
          <path d="M44 60L55 71L78 48" stroke="#FFFFFF" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case 'grafik_naik':
      return (
        <svg width={ukuran} height={ukuran} viewBox="0 0 120 120" fill="none">
          <rect x="22" y="70" width="16" height="28" rx="3" fill="#93C5FD" stroke={stroke} strokeWidth={sw} />
          <rect x="50" y="52" width="16" height="46" rx="3" fill="#38BDF8" stroke={stroke} strokeWidth={sw} />
          <rect x="78" y="34" width="16" height="64" rx="3" fill="#22C55E" stroke={stroke} strokeWidth={sw} />
          <path d="M24 54L52 34L86 20" stroke="#F59E0B" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
          <polyline points="74,18 88,18 88,32" stroke="#F59E0B" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    default:
      return (
        <svg width={ukuran} height={ukuran} viewBox="0 0 120 120" fill="none">
          <circle cx="60" cy="60" r="38" fill="#38BDF8" stroke={stroke} strokeWidth={sw} />
          <path d="M44 60L55 71L78 48" stroke="#FFFFFF" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
  }
};

// ==========================================
// 3. STRUKTUR DATA ADEGAN EXPLAINER
// ==========================================
export interface ElemenVisual {
  ikon: string;
  label: string;
  detik?: number;
  status?: 'salah' | 'benar';
  posisi?: 'kiri' | 'tengah' | 'kanan';
}

interface ExplainerSceneProps {
  judul: string;
  tataLetak?: 'baris' | 'siklus' | 'jembatan' | 'alur' | 'checklist' | 'peta_konsep';
  elemen?: ElemenVisual[];
  poin?: string[];
  narasi?: string;
  timings?: SubtitleTiming[];
  jedaAudioFrames?: number;
}

// ==========================================
// 4. COVER EXPLAINER BERSIH
// ==========================================
export const ExplainerCover: React.FC<{
  brand: string;
  tagline: string;
  judul: string;
  subjudul: string;
  narasi?: string;
  timings?: SubtitleTiming[];
}> = ({ tagline, judul, subjudul, narasi, timings }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const isVertical = height > width;

  const pop = spring({ frame, fps, from: 0.85, to: 1, config: { damping: 12 } });
  const opacity = interpolate(frame, [0, 15], [0, 1], { extrapolateRight: 'clamp' });
  const floatY = Math.sin(frame * 0.08) * 6;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#FFFFFF',
        color: '#111827',
        fontFamily: 'system-ui, -apple-system, sans-serif',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        textAlign: 'center',
        padding: isVertical ? '80px 56px 190px 56px' : '60px 100px 130px 100px',
      }}
    >
      <div style={{ opacity, transform: `scale(${pop})`, maxWidth: isVertical ? '900px' : '1360px' }}>
        {tampilkanLogo && (
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '320px',
              height: '100px',
              marginBottom: '28px',
              overflow: 'hidden',
            }}
          >
            <Img
              src={staticFile('logo.png')}
              style={{ width: '100%', height: '100%', objectFit: 'contain', transform: 'scale(1.5)' }}
            />
          </div>
        )}

        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            gap: '28px',
            marginBottom: '36px',
            transform: `translateY(${floatY}px)`,
          }}
        >
          <IkonVektor nama="daun_organik" ukuran={isVertical ? 110 : 130} />
          <IkonVektor nama="tong_sampah" ukuran={isVertical ? 110 : 130} />
          <IkonVektor nama="bumi" ukuran={isVertical ? 110 : 130} />
        </div>

        <h1
          style={{
            fontSize: isVertical ? '66px' : '78px',
            fontWeight: 900,
            letterSpacing: '-0.02em',
            textTransform: 'uppercase',
            lineHeight: 1.15,
            margin: '0 0 22px 0',
            color: '#111827',
          }}
        >
          {judul}
        </h1>

        <p
          style={{
            fontSize: isVertical ? '34px' : '36px',
            fontWeight: 600,
            color: '#374151',
            margin: '0 auto 36px auto',
            lineHeight: 1.4,
          }}
        >
          {subjudul}
        </p>

        <div
          style={{
            display: 'inline-block',
            backgroundColor: '#FBBF24',
            border: '4px solid #111827',
            borderRadius: '14px',
            padding: '12px 32px',
            fontSize: '26px',
            fontWeight: 800,
            color: '#111827',
          }}
        >
          {tagline}
        </div>
      </div>

      <SubtitleDinamis narasi={narasi} timings={timings} />
    </AbsoluteFill>
  );
};

// ==========================================
// 5. ADEGAN UTAMA KINETIC EXPLAINER
// ==========================================
export const ExplainerScene: React.FC<ExplainerSceneProps> = ({
  judul,
  tataLetak = 'baris',
  elemen,
  poin = [],
  narasi,
  timings,
  jedaAudioFrames = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames, width, height } = useVideoConfig();
  const isVertical = height > width;

  const daftarElemen: ElemenVisual[] =
    elemen && elemen.length > 0
      ? elemen
      : poin.map((p) => ({
          ikon: 'dokumen',
          label: p.split(':')[0].slice(0, 28),
        }));

  const getAppearFrame = (item: ElemenVisual, idx: number) => {
    if (typeof item.detik === 'number') {
      return Math.max(0, Math.round(item.detik * fps));
    }
    const interval = Math.max(18, Math.floor((durationInFrames - 30) / Math.max(1, daftarElemen.length)));
    return 12 + idx * interval;
  };

  const renderItemCard = (item: ElemenVisual, idx: number, customSize?: number) => {
    const startF = getAppearFrame(item, idx);
    const localF = Math.max(0, frame - startF);
    const scale = spring({
      frame: localF,
      fps,
      from: 0,
      to: 1,
      config: { damping: 11, stiffness: 140 },
    });
    const isVisible = frame >= startF;
    const ikonSize = customSize ?? (isVertical ? 115 : 140);
    // Gerak mengambang halus setelah muncul
    const floatY = isVisible ? Math.sin(localF * 0.08 + idx) * 5 : 0;

    return (
      <div
        key={idx}
        style={{
          opacity: isVisible ? 1 : 0,
          transform: `translateY(${floatY}px) scale(${isVisible ? scale : 0})`,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          maxWidth: isVertical ? '280px' : '320px',
          position: 'relative',
        }}
      >
        <div style={{ position: 'relative', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
          <IkonVektor nama={item.ikon} ukuran={ikonSize} />

          {item.status === 'salah' && (
            <svg
              width={ikonSize * 0.9}
              height={ikonSize * 0.9}
              viewBox="0 0 100 100"
              style={{ position: 'absolute', pointerEvents: 'none' }}
            >
              <line x1="15" y1="15" x2="85" y2="85" stroke="#DC2626" strokeWidth="14" strokeLinecap="round" />
              <line x1="85" y1="15" x2="15" y2="85" stroke="#DC2626" strokeWidth="14" strokeLinecap="round" />
            </svg>
          )}

          {item.status === 'benar' && (
            <div
              style={{
                position: 'absolute',
                right: -6,
                bottom: -4,
                width: 44,
                height: 44,
                borderRadius: '50%',
                backgroundColor: '#22C55E',
                border: '4px solid #111827',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#FFFFFF',
                fontWeight: 900,
                fontSize: '26px',
              }}
            >
              ✓
            </div>
          )}
        </div>

        <span
          style={{
            marginTop: '14px',
            fontSize: isVertical ? '27px' : '29px',
            fontWeight: 900,
            color: '#111827',
            textTransform: 'uppercase',
            lineHeight: 1.2,
            letterSpacing: '0.01em',
          }}
        >
          {item.label}
        </span>
      </div>
    );
  };

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#FFFFFF',
        color: '#111827',
        fontFamily: 'system-ui, -apple-system, sans-serif',
        padding: isVertical ? '64px 44px 175px 44px' : '40px 72px 125px 72px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
      }}
    >
      {/* BARIS ATAS: LOGO OPSIONAL & JUDUL KAPITAL BESAR */}
      <div style={{ position: 'relative', textAlign: 'center', paddingTop: isVertical ? '10px' : '6px' }}>
        {tampilkanLogo && (
          <div
            style={{
              position: 'absolute',
              left: 0,
              top: 0,
              width: isVertical ? '180px' : '210px',
              height: isVertical ? '54px' : '60px',
              overflow: 'hidden',
            }}
          >
            <Img
              src={staticFile('logo.png')}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'contain',
                objectPosition: 'left center',
                transform: 'scale(1.5)',
                transformOrigin: 'left center',
              }}
            />
          </div>
        )}

        <h1
          style={{
            fontSize: isVertical ? '48px' : '60px',
            fontWeight: 900,
            textTransform: 'uppercase',
            letterSpacing: '0.01em',
            margin: isVertical && tampilkanLogo ? '64px 0 0 0' : '0',
            color: '#111827',
            lineHeight: 1.15,
          }}
        >
          {judul}
        </h1>
      </div>

      {/* AREA PANGGUNG VISUAL UTAMA */}
      <div
        style={{
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: '100%',
        }}
      >
        {tataLetak === 'siklus' && !isVertical && (
          <div style={{ position: 'relative', width: '1100px', height: '620px' }}>
            <svg width="1100" height="620" viewBox="0 0 1100 620" style={{ position: 'absolute', inset: 0 }}>
              <path d="M 380 110 Q 550 65 720 110" fill="none" stroke="#111827" strokeWidth="5" />
              <path d="M 880 240 Q 920 330 880 420" fill="none" stroke="#111827" strokeWidth="5" />
              <path d="M 700 510 Q 550 555 400 510" fill="none" stroke="#111827" strokeWidth="5" />
              <path d="M 220 410 Q 180 320 220 230" fill="none" stroke="#111827" strokeWidth="5" />
            </svg>

            <div style={{ position: 'absolute', left: '470px', top: '215px' }}>
              {daftarElemen[0] && renderItemCard(daftarElemen[0], 0, 125)}
            </div>
            <div style={{ position: 'absolute', left: '120px', top: '45px' }}>
              {daftarElemen[1] && renderItemCard(daftarElemen[1], 1, 120)}
            </div>
            <div style={{ position: 'absolute', right: '120px', top: '45px' }}>
              {daftarElemen[2] && renderItemCard(daftarElemen[2], 2, 120)}
            </div>
            <div style={{ position: 'absolute', right: '120px', bottom: '25px' }}>
              {daftarElemen[3] && renderItemCard(daftarElemen[3], 3, 120)}
            </div>
            <div style={{ position: 'absolute', left: '110px', bottom: '25px' }}>
              {daftarElemen[4] && renderItemCard(daftarElemen[4], 4, 120)}
            </div>
          </div>
        )}

        {tataLetak === 'jembatan' && (
          <div
            style={{
              display: 'flex',
              flexDirection: isVertical ? 'column' : 'row',
              alignItems: 'center',
              justifyContent: 'space-around',
              width: '100%',
              gap: '28px',
            }}
          >
            {daftarElemen.map((item, idx) => (
              <React.Fragment key={idx}>
                {renderItemCard(item, idx, isVertical ? 120 : 165)}
                {idx < daftarElemen.length - 1 && (
                  <div style={{ fontSize: '50px', fontWeight: 900, color: '#111827' }}>
                    {isVertical ? '↓' : '→'}
                  </div>
                )}
              </React.Fragment>
            ))}
          </div>
        )}

        {tataLetak === 'checklist' && (
          <div
            style={{
              display: 'flex',
              flexDirection: isVertical ? 'column' : 'row',
              alignItems: 'center',
              justifyContent: 'center',
              gap: isVertical ? '32px' : '72px',
              width: '100%',
            }}
          >
            <div
              style={{
                width: isVertical ? '220px' : '260px',
                backgroundColor: '#FDE68A',
                border: '5px solid #111827',
                borderRadius: '22px',
                padding: '30px 22px 22px 22px',
                position: 'relative',
                boxShadow: '0 10px 0 #111827',
              }}
            >
              <div
                style={{
                  position: 'absolute',
                  top: '-18px',
                  left: '50%',
                  transform: 'translateX(-50%)',
                  width: '105px',
                  height: '28px',
                  backgroundColor: '#94A3B8',
                  border: '4px solid #111827',
                  borderRadius: '8px',
                }}
              />
              <div
                style={{
                  backgroundColor: '#FFFFFF',
                  border: '4px solid #111827',
                  borderRadius: '12px',
                  padding: '14px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '14px',
                }}
              >
                {daftarElemen.map((item, idx) => {
                  const aktif = frame >= getAppearFrame(item, idx);
                  return (
                    <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <div
                        style={{
                          width: '30px',
                          height: '30px',
                          borderRadius: '6px',
                          border: '3px solid #111827',
                          backgroundColor: aktif ? '#22C55E' : '#F1F5F9',
                          color: '#FFFFFF',
                          fontWeight: 900,
                          fontSize: '18px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        {aktif ? '✓' : ''}
                      </div>
                      <div style={{ flex: 1, height: '8px', backgroundColor: '#CBD5E1', borderRadius: '4px' }} />
                    </div>
                  );
                })}
              </div>
            </div>

            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'center',
                gap: isVertical ? '24px' : '44px',
                maxWidth: '1150px',
              }}
            >
              {daftarElemen.map((item, idx) => renderItemCard(item, idx, isVertical ? 105 : 138))}
            </div>
          </div>
        )}

        {(tataLetak === 'baris' ||
          tataLetak === 'alur' ||
          tataLetak === 'peta_konsep' ||
          (tataLetak === 'siklus' && isVertical)) && (
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              flexDirection: isVertical && tataLetak === 'alur' ? 'column' : 'row',
              alignItems: 'center',
              justifyContent: 'center',
              gap: isVertical ? '28px' : '50px',
              width: '100%',
              maxWidth: '1680px',
            }}
          >
            {daftarElemen.map((item, idx) => (
              <React.Fragment key={idx}>
                {renderItemCard(item, idx)}
                {tataLetak === 'alur' && idx < daftarElemen.length - 1 && (
                  <div
                    style={{
                      opacity: frame >= getAppearFrame(daftarElemen[idx + 1], idx + 1) ? 1 : 0,
                      fontSize: '46px',
                      fontWeight: 900,
                      color: '#111827',
                    }}
                  >
                    {isVertical ? '↓' : '→'}
                  </div>
                )}
              </React.Fragment>
            ))}
          </div>
        )}
      </div>

      {/* SUBTITLE OTOMATIS */}
      <SubtitleDinamis narasi={narasi} timings={timings} delayFrames={jedaAudioFrames} />

      {/* GARIS PROGRESS TIPIS DI PALING BAWAH */}
      <div
        style={{
          position: 'absolute',
          bottom: '16px',
          left: '44px',
          right: '44px',
          height: '8px',
          backgroundColor: '#F1F5F9',
          borderRadius: '4px',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            width: `${interpolate(frame, [0, durationInFrames], [0, 100], { extrapolateRight: 'clamp' })}%`,
            height: '100%',
            backgroundColor: '#F59E0B',
          }}
        />
      </div>
    </AbsoluteFill>
  );
};

// ==========================================
// 6. OUTRO EXPLAINER BERSIH
// ==========================================
export const ExplainerOutro: React.FC<{
  judul: string;
  pesan: string;
  narasi?: string;
  timings?: SubtitleTiming[];
  jedaAudioFrames?: number;
}> = ({ judul, pesan, narasi, timings, jedaAudioFrames = 0 }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const isVertical = height > width;

  const scale = spring({ frame, fps, from: 0.9, to: 1, config: { damping: 12 } });
  const floatY = Math.sin(frame * 0.08) * 6;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#FFFFFF',
        color: '#111827',
        fontFamily: 'system-ui, -apple-system, sans-serif',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        textAlign: 'center',
        padding: isVertical ? '80px 56px 190px 56px' : '60px 100px 130px 100px',
      }}
    >
      <div style={{ transform: `scale(${scale})`, maxWidth: '1250px' }}>
        <div style={{ marginBottom: '28px', transform: `translateY(${floatY}px)` }}>
          <IkonVektor nama="bumi" ukuran={150} />
        </div>
        <h1
          style={{
            fontSize: isVertical ? '58px' : '68px',
            fontWeight: 900,
            textTransform: 'uppercase',
            margin: '0 0 22px 0',
          }}
        >
          {judul}
        </h1>
        <p style={{ fontSize: '34px', fontWeight: 600, color: '#374151', margin: '0 0 44px 0' }}>{pesan}</p>
        {tampilkanLogo && (
          <div style={{ width: '320px', height: '100px', margin: '0 auto', overflow: 'hidden' }}>
            <Img
              src={staticFile('logo.png')}
              style={{ width: '100%', height: '100%', objectFit: 'contain', transform: 'scale(1.5)' }}
            />
          </div>
        )}
      </div>

      <SubtitleDinamis narasi={narasi} timings={timings} delayFrames={jedaAudioFrames} />
    </AbsoluteFill>
  );
};