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
  cover?: { narasi?: string; timings?: SubtitleTiming[] };
  scenes?: { narasi?: string; timings?: SubtitleTiming[] }[];
  outro?: { narasi?: string; timings?: SubtitleTiming[] };
};

const tampilkanLogo = config.tampilkanLogo !== false;
const tampilkanSubtitle = config.tampilkanSubtitle !== false;

const SubtitleVisual: React.FC<{ narasi?: string; timings?: SubtitleTiming[] }> = ({
  narasi,
  timings,
}) => (
  <SubtitleDinamis
    narasi={narasi}
    timings={timings}
    tampilkan={tampilkanSubtitle}
    backgroundColor="rgba(27, 42, 74, 0.94)"
    borderColor="#C9A961"
    bottomVertical={76}
    bottomLandscape={30}
    boxShadow="0 8px 20px rgba(0, 0, 0, 0.22)"
  />
);

// Fungsi bantu untuk mendeteksi apakah file berformat video (.mp4 / .webm / .mov)
const isVideoFile = (filename?: string): boolean => {
  if (!filename) return false;
  const lower = filename.toLowerCase();
  return lower.endsWith('.mp4') || lower.endsWith('.webm') || lower.endsWith('.mov');
};

// Normalisasi jalur media agar mendukung "images/nama.svg" maupun "nama.svg"
const resolveMediaPath = (filename: string): string => {
  const clean = filename.replace(/^\/+/, '');
  return staticFile(clean.startsWith('images/') ? clean : `images/${clean}`);
};

// 1. COVER PEMBUKA VISUAL EXPLAINER
export const VisualCover: React.FC<{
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

  const scale = spring({ frame, fps, from: 0.94, to: 1, config: { damping: 14 } });
  const opacity = interpolate(frame, [0, 18], [0, 1], { extrapolateRight: 'clamp' });
  const bgZoom = interpolate(frame, [0, durationInFrames], [1, 1.08], { extrapolateRight: 'clamp' });

  const hasCoverMedia = Boolean(gambarCover) && !mediaError;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#1B2A4A',
        color: '#F8F8F6',
        fontFamily: 'system-ui, -apple-system, sans-serif',
        overflow: 'hidden',
      }}
    >
      {/* Latar Belakang Media Opsional (Gambar atau Video Loop) */}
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
                opacity: 0.3,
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
                opacity: 0.28,
              }}
            />
          )}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: 'linear-gradient(180deg, rgba(27,42,74,0.82) 0%, rgba(27,42,74,0.95) 100%)',
            }}
          />
        </>
      )}

      {/* Konten Utama */}
      <div
        style={{
          position: 'relative',
          zIndex: 2,
          height: '100%',
          padding: isVertical ? '110px 64px' : '80px 110px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          textAlign: 'center',
        }}
      >
        <div style={{ opacity, transform: `scale(${scale})`, maxWidth: isVertical ? '920px' : '1380px' }}>
          {tampilkanLogo ? (
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: '#F8F8F6',
                width: isVertical ? '440px' : '400px',
                height: isVertical ? '150px' : '135px',
                borderRadius: '22px',
                overflow: 'hidden',
                marginBottom: isVertical ? '44px' : '34px',
                boxShadow: '0 10px 25px rgba(0,0,0,0.25)',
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
          ) : (
            <div
              style={{
                display: 'inline-block',
                backgroundColor: '#3D8B8B',
                color: '#FFFFFF',
                padding: '12px 32px',
                borderRadius: '999px',
                fontSize: isVertical ? '28px' : '26px',
                fontWeight: 800,
                marginBottom: isVertical ? '38px' : '30px',
                border: '3px solid #C9A961',
              }}
            >
              {brand}
            </div>
          )}

          <h1
            style={{
              fontSize: isVertical ? '64px' : '74px',
              fontWeight: 800,
              lineHeight: 1.24,
              margin: '0 0 28px 0',
            }}
          >
            {judul}
          </h1>

          <div
            style={{
              width: '130px',
              height: '6px',
              backgroundColor: '#C9A961',
              margin: '0 auto 32px auto',
              borderRadius: '4px',
            }}
          />

          <p style={{ fontSize: isVertical ? '38px' : '35px', lineHeight: 1.45, color: '#CBD5E1', margin: 0 }}>
            {subjudul}
          </p>
        </div>

        <div
          style={{
            position: 'absolute',
            bottom: isVertical ? (tampilkanSubtitle ? '170px' : '110px') : tampilkanSubtitle ? '115px' : '46px',
            fontSize: isVertical ? '26px' : '24px',
            color: '#C9A961',
          }}
        >
          {tagline}
        </div>
      </div>

      <SubtitleVisual narasi={narasi ?? config.cover?.narasi} timings={timings ?? config.cover?.timings} />
    </AbsoluteFill>
  );
};

// 2. SLIDE MATERI SPLIT-SCREEN (HYBRID: GAMBAR / KLIP ANIMASI MANIM + POIN PENJELASAN)
interface VisualSceneProps {
  brand?: string;
  judul: string;
  poin: string[];
  nomorSlide: number;
  totalSlide: number;
  gambar?: string;
  narasi?: string;
  timings?: SubtitleTiming[];
}

export const VisualScene: React.FC<VisualSceneProps> = ({
  brand,
  judul,
  poin,
  nomorSlide,
  totalSlide,
  gambar,
  narasi,
  timings,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames, width, height } = useVideoConfig();
  const isVertical = height > width;
  const [mediaError, setMediaError] = useState(false);

  const titleOpacity = interpolate(frame, [0, 15], [0, 1], { extrapolateRight: 'clamp' });
  const titleY = spring({ frame, fps, from: -16, to: 0, config: { damping: 12 } });
  const progressWidth = interpolate(frame, [0, durationInFrames], [0, 100], { extrapolateRight: 'clamp' });

  const imageZoom = interpolate(frame, [0, durationInFrames], [1, 1.09], { extrapolateRight: 'clamp' });
  const cardScale = spring({ frame, fps, from: 0.94, to: 1, config: { damping: 14 } });

  const showMedia = Boolean(gambar) && !mediaError;
  const sceneData = config.scenes?.[nomorSlide - 1];
  const narasiScene = narasi ?? sceneData?.narasi;
  const timingsScene = timings ?? sceneData?.timings;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#F8F8F6',
        color: '#1B2A4A',
        padding: isVertical
          ? tampilkanSubtitle
            ? '80px 56px 175px 56px'
            : '95px 56px 125px 56px'
          : tampilkanSubtitle
            ? '42px 80px 115px 80px'
            : '54px 80px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        fontFamily: 'system-ui, -apple-system, sans-serif',
      }}
    >
      {/* Header Atas */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        {tampilkanLogo ? (
          <div
            style={{
              width: isVertical ? '330px' : '290px',
              height: isVertical ? '100px' : '85px',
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
        ) : (
          <span style={{ fontSize: isVertical ? '28px' : '26px', fontWeight: 800, color: '#3D8B8B' }}>
            {brand || config.brand || 'Edukasi'}
          </span>
        )}

        <span
          style={{
            fontSize: isVertical ? '25px' : '23px',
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

      {/* Area Konten Utama Split-Screen */}
      <div
        style={{
          display: 'flex',
          flexDirection: isVertical ? 'column' : 'row',
          alignItems: 'center',
          gap: isVertical ? '40px' : '56px',
          margin: 'auto 0',
          width: '100%',
        }}
      >
        {/* PANEL VISUAL: OTOMATIS DETEKSI VIDEO MP4 (MANIM) ATAU GAMBAR STATIS */}
        <div
          style={{
            transform: `scale(${cardScale})`,
            width: isVertical ? '100%' : '45%',
            height: isVertical ? '470px' : '640px',
            borderRadius: '24px',
            overflow: 'hidden',
            backgroundColor: '#1B2A4A',
            border: '3px solid #E2E8F0',
            boxShadow: '0 12px 28px rgba(27, 42, 74, 0.12)',
            position: 'relative',
            flexShrink: 0,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
          }}
        >
          {showMedia ? (
            isVideoFile(gambar) ? (
              <Html5Video
                src={resolveMediaPath(gambar!)}
                muted
                loop
                onError={() => setMediaError(true)}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'contain',
                  backgroundColor: '#F8F8F6',
                }}
              />
            ) : (
              <Img
                src={resolveMediaPath(gambar!)}
                onError={() => setMediaError(true)}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'contain',
                  backgroundColor: '#F8F8F6',
                  transform: `scale(${imageZoom})`,
                }}
              />
            )
          ) : (
            /* Tampilan Cadangan Jika Media Belum Diisi */
            <div
              style={{
                padding: '40px',
                textAlign: 'center',
                color: '#F8F8F6',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '20px',
              }}
            >
              <div
                style={{
                  width: '110px',
                  height: '110px',
                  borderRadius: '28px',
                  backgroundColor: '#3D8B8B',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '48px',
                  fontWeight: 800,
                  color: '#FFFFFF',
                  border: '3px solid #C9A961',
                }}
              >
                {String(nomorSlide).padStart(2, '0')}
              </div>
              <div style={{ fontSize: '30px', fontWeight: 700, color: '#C9A961', lineHeight: 1.35 }}>
                {judul}
              </div>
              <div style={{ fontSize: '20px', color: '#CBD5E1' }}>
                {brand || 'Sobat Pengadaan'} • Visual Guide
              </div>
            </div>
          )}
        </div>

        {/* PANEL TEKS & POIN PENJELASAN */}
        <div style={{ width: isVertical ? '100%' : '55%', display: 'flex', flexDirection: 'column' }}>
          <div
            style={{
              opacity: titleOpacity,
              transform: `translateY(${titleY}px)`,
              borderLeft: '8px solid #C9A961',
              paddingLeft: '24px',
              marginBottom: isVertical ? '32px' : '34px',
            }}
          >
            <h1
              style={{
                fontSize: isVertical ? '48px' : '48px',
                fontWeight: 800,
                lineHeight: 1.24,
                margin: 0,
              }}
            >
              {judul}
            </h1>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: isVertical ? '20px' : '18px' }}>
            {poin.map((item, index) => {
              const delay = 14 + index * 14;
              const itemOpacity = interpolate(frame, [delay, delay + 14], [0, 1], {
                extrapolateLeft: 'clamp',
                extrapolateRight: 'clamp',
              });
              const itemX = interpolate(frame, [delay, delay + 14], [24, 0], {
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
                    padding: isVertical ? '24px 26px' : '22px 26px',
                    borderRadius: '16px',
                    border: '1px solid #E2E8F0',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '18px',
                    boxShadow: '0 4px 10px rgba(0,0,0,0.03)',
                  }}
                >
                  <div
                    style={{
                      width: '16px',
                      height: '16px',
                      borderRadius: '50%',
                      backgroundColor: '#3D8B8B',
                      flexShrink: 0,
                    }}
                  />
                  <p
                    style={{
                      fontSize: isVertical ? '32px' : '30px',
                      fontWeight: 500,
                      lineHeight: 1.35,
                      margin: 0,
                    }}
                  >
                    {item}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Progress Bar Bawah */}
      <div style={{ width: '100%', height: '10px', backgroundColor: '#E2E8F0', borderRadius: '5px', overflow: 'hidden' }}>
        <div style={{ width: `${progressWidth}%`, height: '100%', backgroundColor: '#C9A961' }} />
      </div>

      <SubtitleVisual narasi={narasiScene} timings={timingsScene} />
    </AbsoluteFill>
  );
};

// 3. OUTRO PENUTUP VISUAL EXPLAINER
export const VisualOutro: React.FC<{
  brand?: string;
  tagline?: string;
  judul: string;
  pesan: string;
  narasi?: string;
  timings?: SubtitleTiming[];
}> = ({ brand, tagline, judul, pesan, narasi, timings }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const isVertical = height > width;

  const opacity = interpolate(frame, [0, 20], [0, 1], { extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#1B2A4A',
        color: '#F8F8F6',
        padding: isVertical ? '100px 64px 180px 64px' : '80px 100px 130px 100px',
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

        {tampilkanLogo ? (
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: '#F8F8F6',
              width: isVertical ? '440px' : '400px',
              height: isVertical ? '150px' : '135px',
              borderRadius: '22px',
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
        ) : (
          <div>
            <div style={{ fontSize: '30px', fontWeight: 800, color: '#3D8B8B', marginBottom: '8px' }}>
              {brand || config.brand}
            </div>
            {tagline && <div style={{ fontSize: '24px', color: '#C9A961' }}>{tagline}</div>}
          </div>
        )}
      </div>

      <SubtitleVisual narasi={narasi ?? config.outro?.narasi} timings={timings ?? config.outro?.timings} />
    </AbsoluteFill>
  );
};