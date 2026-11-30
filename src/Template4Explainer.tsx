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

const tampilkanLogo = (artikelData as { tampilkanLogo?: boolean }).tampilkanLogo !== false;

// ==========================================
// 1. PUSTAKA IKON VEKTOR THICK-OUTLINE (GAYA EXPLAINER)
// ==========================================
const IkonVektor: React.FC<{ nama: string; ukuran?: number }> = ({ nama, ukuran = 120 }) => {
  const stroke = '#111827';
  const sw = 4;

  switch (nama) {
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
// 2. STRUKTUR DATA ADEGAN EXPLAINER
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
}

// ==========================================
// 3. COVER & OUTRO KHUSUS EXPLAINER BERSIH
// ==========================================
export const ExplainerCover: React.FC<{
  brand: string;
  tagline: string;
  judul: string;
  subjudul: string;
}> = ({ tagline, judul, subjudul }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const isVertical = height > width;

  const pop = spring({ frame, fps, from: 0.85, to: 1, config: { damping: 12 } });
  const opacity = interpolate(frame, [0, 15], [0, 1], { extrapolateRight: 'clamp' });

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
        padding: isVertical ? '80px 56px' : '60px 100px',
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

        <div style={{ display: 'flex', justifyContent: 'center', gap: '28px', marginBottom: '36px' }}>
          <IkonVektor nama="dokumen" ukuran={isVertical ? 110 : 130} />
          <IkonVektor nama="koin" ukuran={isVertical ? 110 : 130} />
          <IkonVektor nama="timbangan" ukuran={isVertical ? 110 : 130} />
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
            fontSize: isVertical ? '26px' : '26px',
            fontWeight: 800,
            color: '#111827',
          }}
        >
          {tagline}
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ==========================================
// 4. ADEGAN UTAMA KINETIC EXPLAINER
// ==========================================
export const ExplainerScene: React.FC<ExplainerSceneProps> = ({
  judul,
  tataLetak = 'baris',
  elemen,
  poin = [],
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
    const scale = spring({
      frame: Math.max(0, frame - startF),
      fps,
      from: 0,
      to: 1,
      config: { damping: 11, stiffness: 140 },
    });
    const isVisible = frame >= startF;
    const ikonSize = customSize ?? (isVertical ? 120 : 145);

    return (
      <div
        key={idx}
        style={{
          opacity: isVisible ? 1 : 0,
          transform: `scale(${isVisible ? scale : 0})`,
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
            fontSize: isVertical ? '28px' : '30px',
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
        padding: isVertical ? '70px 44px' : '44px 72px',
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
            fontSize: isVertical ? '50px' : '62px',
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
          <div style={{ position: 'relative', width: '1100px', height: '680px' }}>
            <svg width="1100" height="680" viewBox="0 0 1100 680" style={{ position: 'absolute', inset: 0 }}>
              <path d="M 380 120 Q 550 75 720 120" fill="none" stroke="#111827" strokeWidth="5" />
              <path d="M 880 260 Q 920 360 880 450" fill="none" stroke="#111827" strokeWidth="5" />
              <path d="M 700 560 Q 550 605 400 560" fill="none" stroke="#111827" strokeWidth="5" />
              <path d="M 220 440 Q 180 350 220 260" fill="none" stroke="#111827" strokeWidth="5" />
            </svg>

            <div style={{ position: 'absolute', left: '470px', top: '245px' }}>
              {daftarElemen[0] && renderItemCard(daftarElemen[0], 0, 130)}
            </div>
            <div style={{ position: 'absolute', left: '120px', top: '65px' }}>
              {daftarElemen[1] && renderItemCard(daftarElemen[1], 1, 125)}
            </div>
            <div style={{ position: 'absolute', right: '120px', top: '65px' }}>
              {daftarElemen[2] && renderItemCard(daftarElemen[2], 2, 125)}
            </div>
            <div style={{ position: 'absolute', right: '120px', bottom: '40px' }}>
              {daftarElemen[3] && renderItemCard(daftarElemen[3], 3, 125)}
            </div>
            <div style={{ position: 'absolute', left: '110px', bottom: '40px' }}>
              {daftarElemen[4] && renderItemCard(daftarElemen[4], 4, 125)}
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
              gap: '32px',
            }}
          >
            {daftarElemen.map((item, idx) => (
              <React.Fragment key={idx}>
                {renderItemCard(item, idx, isVertical ? 130 : 175)}
                {idx < daftarElemen.length - 1 && (
                  <div style={{ fontSize: '54px', fontWeight: 900, color: '#111827' }}>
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
              gap: isVertical ? '40px' : '80px',
              width: '100%',
            }}
          >
            <div
              style={{
                width: isVertical ? '240px' : '270px',
                backgroundColor: '#FDE68A',
                border: '5px solid #111827',
                borderRadius: '22px',
                padding: '34px 24px 24px 24px',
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
                  width: '110px',
                  height: '30px',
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
                  padding: '16px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '16px',
                }}
              >
                {daftarElemen.map((item, idx) => {
                  const aktif = frame >= getAppearFrame(item, idx);
                  return (
                    <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <div
                        style={{
                          width: '32px',
                          height: '32px',
                          borderRadius: '6px',
                          border: '3px solid #111827',
                          backgroundColor: aktif ? '#22C55E' : '#F1F5F9',
                          color: '#FFFFFF',
                          fontWeight: 900,
                          fontSize: '20px',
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
                gap: isVertical ? '28px' : '48px',
                maxWidth: '1150px',
              }}
            >
              {daftarElemen.map((item, idx) => renderItemCard(item, idx, isVertical ? 110 : 145))}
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
              gap: isVertical ? '32px' : '54px',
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
                      fontSize: '48px',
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

      {/* GARIS PROGRESS TIPIS DI BAWAH */}
      <div style={{ width: '100%', height: '8px', backgroundColor: '#F1F5F9', borderRadius: '4px', overflow: 'hidden' }}>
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
// 5. OUTRO EXPLAINER BERSIH
// ==========================================
export const ExplainerOutro: React.FC<{ judul: string; pesan: string }> = ({ judul, pesan }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const isVertical = height > width;

  const scale = spring({ frame, fps, from: 0.9, to: 1, config: { damping: 12 } });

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
        padding: isVertical ? '80px 56px' : '60px 100px',
      }}
    >
      <div style={{ transform: `scale(${scale})`, maxWidth: '1250px' }}>
        <div style={{ marginBottom: '28px' }}>
          <IkonVektor nama="dokumen" ukuran={140} />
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
        <p style={{ fontSize: isVertical ? '34px' : '34px', fontWeight: 600, color: '#374151', margin: '0 0 44px 0' }}>
          {pesan}
        </p>
        {tampilkanLogo && (
          <div style={{ width: '320px', height: '100px', margin: '0 auto', overflow: 'hidden' }}>
            <Img
              src={staticFile('logo.png')}
              style={{ width: '100%', height: '100%', objectFit: 'contain', transform: 'scale(1.5)' }}
            />
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};