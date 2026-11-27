import React from 'react';
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';

// Gaya pola titik-titik papan tulis (dot grid)
const whiteboardPattern: React.CSSProperties = {
  backgroundColor: '#FCFBF9',
  backgroundImage: 'radial-gradient(#CBD5E1 1.5px, transparent 1.5px)',
  backgroundSize: '32px 32px',
};

// 1. COVER PEMBUKA GAYA WHITEBOARD
export const WhiteboardCover: React.FC<{ brand: string; tagline: string; judul: string; subjudul: string }> = ({
  tagline,
  judul,
  subjudul,
}) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const isVertical = height > width;

  const boxScale = spring({ frame, fps, from: 0.9, to: 1, config: { damping: 12 } });
  const highlightWidth = interpolate(frame, [10, 35], [0, 100], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const subOpacity = interpolate(frame, [20, 40], [0, 1], { extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill
      style={{
        ...whiteboardPattern,
        color: '#1B2A4A',
        padding: isVertical ? '110px 60px' : '70px 100px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        textAlign: 'center',
        fontFamily: '"Segoe UI", system-ui, -apple-system, sans-serif',
      }}
    >
      {/* Bingkai Utama Papan Tulis */}
      <div
        style={{
          transform: `scale(${boxScale})`,
          backgroundColor: '#FFFFFF',
          border: '4px solid #1B2A4A',
          borderRadius: '28px',
          boxShadow: '12px 12px 0px #1B2A4A',
          padding: isVertical ? '70px 48px' : '64px 80px',
          maxWidth: isVertical ? '920px' : '1420px',
          width: '100%',
          position: 'relative',
        }}
      >
        {/* Logo Sobat Pengadaan di Atas */}
        <div
          style={{
            width: isVertical ? '420px' : '380px',
            height: isVertical ? '140px' : '125px',
            margin: '0 auto 32px auto',
            overflow: 'hidden',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Img
            src={staticFile('logo.png')}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'contain',
              transform: 'scale(1.55)',
            }}
          />
        </div>

        {/* Judul Besar dengan Efek Stabilo Emas */}
        <div style={{ position: 'relative', display: 'inline-block', marginBottom: '28px' }}>
          <h1
            style={{
              fontSize: isVertical ? '64px' : '74px',
              fontWeight: 900,
              lineHeight: 1.22,
              margin: 0,
              position: 'relative',
              zIndex: 2,
            }}
          >
            {judul}
          </h1>
          {/* Garis Stabilo Tergambar Otomatis */}
          <div
            style={{
              height: '18px',
              width: `${highlightWidth}%`,
              backgroundColor: '#C9A961',
              opacity: 0.45,
              borderRadius: '8px',
              marginTop: '-16px',
              position: 'relative',
              zIndex: 1,
            }}
          />
        </div>

        <p
          style={{
            opacity: subOpacity,
            fontSize: isVertical ? '36px' : '34px',
            lineHeight: 1.45,
            color: '#334155',
            fontWeight: 500,
            margin: '16px 0 0 0',
          }}
        >
          {subjudul}
        </p>
      </div>

      {/* Tagline Bawah */}
      <div
        style={{
          marginTop: '44px',
          backgroundColor: '#3D8B8B',
          color: '#FFFFFF',
          padding: '12px 32px',
          borderRadius: '999px',
          border: '3px solid #1B2A4A',
          fontSize: isVertical ? '26px' : '24px',
          fontWeight: 700,
        }}
      >
        {tagline}
      </div>
    </AbsoluteFill>
  );
};

// 2. SLIDE MATERI GAYA WHITEBOARD SKETCH
interface WhiteboardSceneProps {
  judul: string;
  poin: string[];
  nomorSlide: number;
  totalSlide: number;
}

export const WhiteboardScene: React.FC<WhiteboardSceneProps> = ({ judul, poin, nomorSlide, totalSlide }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames, width, height } = useVideoConfig();
  const isVertical = height > width;

  // Animasi garis bawah judul tergambar dari kiri ke kanan
  const underlineWidth = interpolate(frame, [5, 28], [0, 100], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const titleOpacity = interpolate(frame, [0, 12], [0, 1], { extrapolateRight: 'clamp' });
  const progressWidth = interpolate(frame, [0, durationInFrames], [0, 100], { extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill
      style={{
        ...whiteboardPattern,
        color: '#1B2A4A',
        padding: isVertical ? '100px 56px 130px 56px' : '56px 88px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        fontFamily: '"Segoe UI", system-ui, -apple-system, sans-serif',
      }}
    >
      {/* Header Atas: Logo & Badge Sketsa Nomor Halaman */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div
          style={{
            width: isVertical ? '340px' : '300px',
            height: isVertical ? '105px' : '90px',
            overflow: 'hidden',
            display: 'flex',
            alignItems: 'center',
          }}
        >
          <Img
            src={staticFile('logo.png')}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'contain',
              objectPosition: 'left center',
              transform: 'scale(1.55)',
              transformOrigin: 'left center',
            }}
          />
        </div>

        <div
          style={{
            fontSize: isVertical ? '26px' : '24px',
            fontWeight: 800,
            backgroundColor: '#C9A961',
            color: '#1B2A4A',
            border: '3px solid #1B2A4A',
            boxShadow: '4px 4px 0px #1B2A4A',
            padding: '8px 22px',
            borderRadius: '12px',
          }}
        >
          Bagian {nomorSlide} dari {totalSlide}
        </div>
      </div>

      {/* Area Papan Tulis Tengah */}
      <div style={{ margin: 'auto 0' }}>
        {/* Judul Slide dengan Garis Spidol */}
        <div style={{ opacity: titleOpacity, marginBottom: isVertical ? '48px' : '40px' }}>
          <h1
            style={{
              fontSize: isVertical ? '54px' : '58px',
              fontWeight: 900,
              lineHeight: 1.25,
              margin: '0 0 12px 0',
            }}
          >
            {judul}
          </h1>
          {/* Garis Spidol Dua Warna */}
          <div style={{ width: '100%', maxWidth: '680px', height: '8px', backgroundColor: '#E2E8F0', borderRadius: '4px' }}>
            <div
              style={{
                width: `${underlineWidth}%`,
                height: '100%',
                backgroundColor: '#3D8B8B',
                borderRadius: '4px',
              }}
            />
          </div>
        </div>

        {/* Daftar Kotak Catatan Sketsa */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: isVertical ? '26px' : '22px' }}>
          {poin.map((item, index) => {
            const delay = 18 + index * 18;
            const popScale = spring({
              frame: frame - delay,
              fps,
              from: 0.88,
              to: 1,
              config: { damping: 13 },
            });
            const itemOpacity = interpolate(frame, [delay, delay + 10], [0, 1], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            });

            // Animasi gambar tanda centang SVG
            const checkDraw = interpolate(frame, [delay + 6, delay + 20], [36, 0], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            });

            return (
              <div
                key={index}
                style={{
                  opacity: itemOpacity,
                  transform: `scale(${itemOpacity > 0 ? popScale : 0.88})`,
                  backgroundColor: '#FFFFFF',
                  padding: isVertical ? '28px 30px' : '24px 30px',
                  borderRadius: '18px',
                  border: '3px solid #1B2A4A',
                  boxShadow: '6px 6px 0px #1B2A4A',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '22px',
                }}
              >
                {/* Kotak Centang Sketsa Animasi */}
                <div
                  style={{
                    width: '44px',
                    height: '44px',
                    borderRadius: '12px',
                    backgroundColor: '#3D8B8B',
                    border: '2.5px solid #1B2A4A',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
                    <path
                      d="M5 13L9 17L19 7"
                      stroke="#FFFFFF"
                      strokeWidth="3.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeDasharray="36"
                      strokeDashoffset={checkDraw}
                    />
                  </svg>
                </div>

                <p
                  style={{
                    fontSize: isVertical ? '36px' : '35px',
                    fontWeight: 600,
                    lineHeight: 1.35,
                    margin: 0,
                    color: '#1B2A4A',
                  }}
                >
                  {item}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Indikator Progres Gaya Penggaris Bawah */}
      <div
        style={{
          width: '100%',
          height: '12px',
          backgroundColor: '#FFFFFF',
          border: '2.5px solid #1B2A4A',
          borderRadius: '8px',
          overflow: 'hidden',
        }}
      >
        <div style={{ width: `${progressWidth}%`, height: '100%', backgroundColor: '#C9A961' }} />
      </div>
    </AbsoluteFill>
  );
};

// 3. OUTRO PENUTUP GAYA WHITEBOARD
export const WhiteboardOutro: React.FC<{ judul: string; pesan: string }> = ({ judul, pesan }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const isVertical = height > width;

  const scale = spring({ frame, fps, from: 0.92, to: 1, config: { damping: 14 } });
  const opacity = interpolate(frame, [0, 18], [0, 1], { extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill
      style={{
        ...whiteboardPattern,
        color: '#1B2A4A',
        padding: isVertical ? '110px 60px' : '80px 100px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        textAlign: 'center',
        fontFamily: '"Segoe UI", system-ui, -apple-system, sans-serif',
      }}
    >
      <div
        style={{
          opacity,
          transform: `scale(${scale})`,
          backgroundColor: '#FFFFFF',
          border: '4px solid #1B2A4A',
          borderRadius: '28px',
          boxShadow: '12px 12px 0px #3D8B8B',
          padding: isVertical ? '72px 48px' : '64px 80px',
          maxWidth: isVertical ? '900px' : '1260px',
          width: '100%',
        }}
      >
        <h1
          style={{
            fontSize: isVertical ? '62px' : '66px',
            fontWeight: 900,
            lineHeight: 1.25,
            color: '#1B2A4A',
            margin: '0 0 24px 0',
          }}
        >
          {judul}
        </h1>

        <p
          style={{
            fontSize: isVertical ? '36px' : '35px',
            lineHeight: 1.5,
            color: '#334155',
            fontWeight: 500,
            margin: '0 0 48px 0',
          }}
        >
          {pesan}
        </p>

        {/* Logo Penutup */}
        <div
          style={{
            width: isVertical ? '420px' : '380px',
            height: isVertical ? '140px' : '125px',
            margin: '0 auto',
            overflow: 'hidden',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Img
            src={staticFile('logo.png')}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'contain',
              transform: 'scale(1.55)',
            }}
          />
        </div>
      </div>
    </AbsoluteFill>
  );
};