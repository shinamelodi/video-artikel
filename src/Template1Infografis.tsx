import React from 'react';
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';

// 1. TAMPILAN SLIDE PEMBUKA (COVER)
export const CoverScene: React.FC<{ brand: string; tagline: string; judul: string; subjudul: string }> = ({
  tagline,
  judul,
  subjudul,
}) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const isVertical = height > width;

  const scale = spring({ frame, fps, from: 0.92, to: 1, config: { damping: 14 } });
  const opacity = interpolate(frame, [0, 20], [0, 1], { extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#1B2A4A',
        color: '#F8F8F6',
        padding: isVertical ? '120px 64px' : '80px 100px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        textAlign: 'center',
        fontFamily: 'system-ui, -apple-system, sans-serif',
      }}
    >
      <div style={{ opacity, transform: `scale(${scale})`, maxWidth: isVertical ? '920px' : '1400px' }}>
        {/* Kartu Pembungkus Logo yang Diperbesar & Dipotong Margin Kosongnya */}
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: '#F8F8F6',
            width: isVertical ? '460px' : '420px',
            height: isVertical ? '160px' : '140px',
            borderRadius: '24px',
            overflow: 'hidden',
            marginBottom: isVertical ? '48px' : '36px',
            boxShadow: '0 10px 25px rgba(0,0,0,0.22)',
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

        <h1
          style={{
            fontSize: isVertical ? '66px' : '74px',
            fontWeight: 800,
            lineHeight: 1.25,
            margin: '0 0 28px 0',
          }}
        >
          {judul}
        </h1>

        <div
          style={{
            width: '120px',
            height: '6px',
            backgroundColor: '#C9A961',
            margin: '0 auto 32px auto',
            borderRadius: '4px',
          }}
        />

        <p style={{ fontSize: isVertical ? '38px' : '36px', lineHeight: 1.4, color: '#CBD5E1', margin: 0 }}>
          {subjudul}
        </p>
      </div>

      <div
        style={{
          position: 'absolute',
          bottom: isVertical ? '110px' : '44px',
          fontSize: isVertical ? '26px' : '24px',
          color: '#C9A961',
          padding: '0 40px',
        }}
      >
        {tagline}
      </div>
    </AbsoluteFill>
  );
};

// 2. TAMPILAN SLIDE MATERI
interface SceneProps {
  judul: string;
  poin: string[];
  nomorSlide: number;
  totalSlide: number;
  brand: string;
}

export const EduScene: React.FC<SceneProps> = ({ judul, poin, nomorSlide, totalSlide }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames, width, height } = useVideoConfig();
  const isVertical = height > width;

  const titleOpacity = interpolate(frame, [0, 15], [0, 1], { extrapolateRight: 'clamp' });
  const titleY = spring({ frame, fps, from: -20, to: 0, config: { damping: 12 } });
  const progressWidth = interpolate(frame, [0, durationInFrames], [0, 100], { extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#F8F8F6',
        color: '#1B2A4A',
        padding: isVertical ? '100px 60px 130px 60px' : '60px 90px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        fontFamily: 'system-ui, -apple-system, sans-serif',
      }}
    >
      {/* Header Atas: Logo Sobat Pengadaan Diperbesar & Nomor Halaman */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div
          style={{
            width: isVertical ? '360px' : '320px',
            height: isVertical ? '110px' : '95px',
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

        <span
          style={{
            fontSize: isVertical ? '26px' : '24px',
            fontWeight: 700,
            backgroundColor: '#1B2A4A',
            color: '#F8F8F6',
            padding: '10px 22px',
            borderRadius: '10px',
          }}
        >
          {String(nomorSlide).padStart(2, '0')} / {String(totalSlide).padStart(2, '0')}
        </span>
      </div>

      {/* Konten Utama Tengah */}
      <div style={{ margin: 'auto 0' }}>
        <div
          style={{
            opacity: titleOpacity,
            transform: `translateY(${titleY}px)`,
            borderLeft: '10px solid #C9A961',
            paddingLeft: isVertical ? '26px' : '32px',
            marginBottom: isVertical ? '52px' : '44px',
          }}
        >
          <h1 style={{ fontSize: isVertical ? '56px' : '60px', fontWeight: 'bold', lineHeight: 1.25, margin: 0 }}>
            {judul}
          </h1>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: isVertical ? '28px' : '22px' }}>
          {poin.map((item, index) => {
            const delay = 15 + index * 15;
            const itemOpacity = interpolate(frame, [delay, delay + 15], [0, 1], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            });
            const itemX = interpolate(frame, [delay, delay + 15], [30, 0], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            });

            return (
              <div
                key={index}
                style={{
                  opacity: itemOpacity,
                  transform: `translateX(${itemX}px)`,
                  backgroundColor: '#FFFFFF',
                  padding: isVertical ? '32px' : '26px 32px',
                  borderRadius: '18px',
                  border: '1px solid #E2E8F0',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '22px',
                  boxShadow: '0 4px 8px rgba(0,0,0,0.04)',
                }}
              >
                <div
                  style={{
                    width: '20px',
                    height: '20px',
                    borderRadius: '50%',
                    backgroundColor: '#3D8B8B',
                    flexShrink: 0,
                  }}
                />
                <p style={{ fontSize: isVertical ? '38px' : '36px', fontWeight: 500, lineHeight: 1.35, margin: 0 }}>
                  {item}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Progress Bar Bawah */}
      <div style={{ width: '100%', height: '10px', backgroundColor: '#E2E8F0', borderRadius: '5px', overflow: 'hidden' }}>
        <div style={{ width: `${progressWidth}%`, height: '100%', backgroundColor: '#C9A961' }} />
      </div>
    </AbsoluteFill>
  );
};

// 3. TAMPILAN SLIDE PENUTUP (OUTRO)
export const OutroScene: React.FC<{ brand: string; tagline: string; judul: string; pesan: string }> = ({
  judul,
  pesan,
}) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const isVertical = height > width;

  const opacity = interpolate(frame, [0, 20], [0, 1], { extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#1B2A4A',
        color: '#F8F8F6',
        padding: isVertical ? '120px 64px' : '100px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        textAlign: 'center',
        fontFamily: 'system-ui, -apple-system, sans-serif',
      }}
    >
      <div style={{ opacity, maxWidth: isVertical ? '900px' : '1200px' }}>
        <h1
          style={{
            fontSize: isVertical ? '64px' : '68px',
            fontWeight: 800,
            lineHeight: 1.25,
            color: '#C9A961',
            margin: '0 0 28px 0',
          }}
        >
          {judul}
        </h1>
        <p
          style={{
            fontSize: isVertical ? '38px' : '36px',
            lineHeight: 1.5,
            color: '#F8F8F6',
            margin: '0 0 56px 0',
          }}
        >
          {pesan}
        </p>

        {/* Kartu Identitas Logo Penutup yang Diperbesar */}
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: '#F8F8F6',
            width: isVertical ? '460px' : '420px',
            height: isVertical ? '160px' : '140px',
            borderRadius: '24px',
            overflow: 'hidden',
            boxShadow: '0 10px 25px rgba(0,0,0,0.22)',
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