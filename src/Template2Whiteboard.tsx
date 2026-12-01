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
import { SubtitleDinamis, type SubtitleTiming } from './components/SubtitleDinamis';

const config = artikelData as {
  tampilkanLogo?: boolean;
  tampilkanSubtitle?: boolean;
  cover?: { narasi?: string; timings?: SubtitleTiming[] };
  scenes?: { narasi?: string; timings?: SubtitleTiming[] }[];
  outro?: { narasi?: string; timings?: SubtitleTiming[] };
};

const tampilkanLogo = config.tampilkanLogo !== false;
const tampilkanSubtitle = config.tampilkanSubtitle !== false;
const isAnak = !tampilkanLogo;

const SubtitleWhiteboard: React.FC<{ narasi?: string; timings?: SubtitleTiming[] }> = ({
  narasi,
  timings,
}) => (
  <SubtitleDinamis
    narasi={narasi}
    timings={timings}
    tampilkan={tampilkanSubtitle}
    backgroundColor="#1E293B"
    borderColor={isAnak ? '#F97316' : '#2563EB'}
    boxShadow="none"
  />
);

export const WhiteboardCover: React.FC<{
  brand: string;
  tagline: string;
  judul: string;
  subjudul: string;
}> = ({ brand, tagline, judul, subjudul }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const isVertical = height > width;
  const pop = spring({ frame, fps, from: 0.9, to: 1, config: { damping: 13 } });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#F8FAFC',
        backgroundImage: 'radial-gradient(#CBD5E1 1.5px, transparent 1.5px)',
        backgroundSize: '28px 28px',
        color: '#0F172A',
        fontFamily: 'system-ui, -apple-system, sans-serif',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        padding: isVertical ? '72px 48px 180px 48px' : '56px 90px 120px 90px',
      }}
    >
      <div
        style={{
          transform: `scale(${pop})`,
          backgroundColor: '#FFFFFF',
          border: '4px solid #0F172A',
          borderRadius: '24px',
          boxShadow: '12px 12px 0 #0F172A',
          padding: isVertical ? '54px 36px' : '56px 72px',
          textAlign: 'center',
          maxWidth: '1300px',
          width: '100%',
        }}
      >
        {tampilkanLogo ? (
          <div style={{ width: '280px', height: '84px', margin: '0 auto 24px auto', overflow: 'hidden' }}>
            <Img
              src={staticFile('logo.png')}
              style={{ width: '100%', height: '100%', objectFit: 'contain', transform: 'scale(1.5)' }}
            />
          </div>
        ) : (
          <div
            style={{
              display: 'inline-block',
              backgroundColor: '#FEF08A',
              border: '3px solid #0F172A',
              borderRadius: '12px',
              padding: '8px 24px',
              fontSize: '24px',
              fontWeight: 800,
              marginBottom: '22px',
            }}
          >
            {brand}
          </div>
        )}

        <h1 style={{ fontSize: isVertical ? '56px' : '68px', fontWeight: 900, margin: '0 0 20px 0', lineHeight: 1.15 }}>
          {judul}
        </h1>
        <p style={{ fontSize: isVertical ? '30px' : '32px', color: '#334155', margin: '0 0 30px 0', lineHeight: 1.4 }}>
          {subjudul}
        </p>
        <div
          style={{
            display: 'inline-block',
            backgroundColor: isAnak ? '#FDBA74' : '#BAE6FD',
            border: '3px solid #0F172A',
            borderRadius: '10px',
            padding: '10px 26px',
            fontSize: '24px',
            fontWeight: 800,
          }}
        >
          {tagline}
        </div>
      </div>

      <SubtitleWhiteboard narasi={config.cover?.narasi} timings={config.cover?.timings} />
    </AbsoluteFill>
  );
};

export const WhiteboardScene: React.FC<{
  brand: string;
  nomor: number;
  total: number;
  judul: string;
  poin: string[];
}> = ({ brand, nomor, total, judul, poin }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames, width, height } = useVideoConfig();
  const isVertical = height > width;
  const sceneData = config.scenes?.[nomor - 1];
  const narasiScene = sceneData?.narasi;
  const timingsScene = sceneData?.timings;
  const garisLebar = interpolate(frame, [0, 20], [0, 100], { extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#F8FAFC',
        backgroundImage: 'radial-gradient(#CBD5E1 1.5px, transparent 1.5px)',
        backgroundSize: '28px 28px',
        color: '#0F172A',
        fontFamily: 'system-ui, -apple-system, sans-serif',
        padding: isVertical ? '56px 40px 175px 40px' : '40px 72px 120px 72px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
      }}
    >
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
          <span
            style={{
              backgroundColor: isAnak ? '#FDE047' : '#DBEAFE',
              border: '3px solid #0F172A',
              borderRadius: '10px',
              padding: '6px 18px',
              fontSize: '23px',
              fontWeight: 900,
            }}
          >
            CATATAN #{nomor} DARI {total}
          </span>

          {tampilkanLogo ? (
            <div style={{ width: '190px', height: '52px', overflow: 'hidden' }}>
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
            <span style={{ fontSize: '23px', fontWeight: 800, color: '#0284C7' }}>{brand}</span>
          )}
        </div>

        <h2 style={{ fontSize: isVertical ? '44px' : '52px', fontWeight: 900, margin: '0 0 12px 0' }}>{judul}</h2>
        <div
          style={{
            width: `${garisLebar}%`,
            height: '6px',
            backgroundColor: isAnak ? '#F97316' : '#2563EB',
            borderRadius: '4px',
          }}
        />
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', margin: 'auto 0' }}>
        {poin.map((teks, idx) => {
          const delay = 10 + idx * Math.max(15, Math.floor((durationInFrames - 30) / Math.max(1, poin.length)));
          const scale = spring({ frame: Math.max(0, frame - delay), fps, from: 0.85, to: 1, config: { damping: 12 } });

          return (
            <div
              key={idx}
              style={{
                opacity: frame >= delay ? 1 : 0,
                transform: `scale(${frame >= delay ? scale : 0.85})`,
                backgroundColor: '#FFFFFF',
                border: '3px solid #0F172A',
                boxShadow: '6px 6px 0 #0F172A',
                borderRadius: '14px',
                padding: isVertical ? '20px 22px' : '18px 26px',
                display: 'flex',
                alignItems: 'center',
                gap: '18px',
              }}
            >
              <span
                style={{
                  minWidth: '40px',
                  height: '40px',
                  borderRadius: '8px',
                  backgroundColor: isAnak ? '#4ADE80' : '#FBBF24',
                  border: '3px solid #0F172A',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 900,
                  fontSize: '22px',
                }}
              >
                ✓
              </span>
              <span style={{ fontSize: isVertical ? '29px' : '31px', fontWeight: 700, lineHeight: 1.35 }}>{teks}</span>
            </div>
          );
        })}
      </div>

      <SubtitleWhiteboard narasi={narasiScene} timings={timingsScene} />
    </AbsoluteFill>
  );
};

export const WhiteboardOutro: React.FC<{
  brand: string;
  tagline: string;
  judul: string;
  pesan: string;
}> = ({ brand, tagline, judul, pesan }) => {
  const { width, height } = useVideoConfig();
  const isVertical = height > width;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#F8FAFC',
        backgroundImage: 'radial-gradient(#CBD5E1 1.5px, transparent 1.5px)',
        backgroundSize: '28px 28px',
        color: '#0F172A',
        fontFamily: 'system-ui, -apple-system, sans-serif',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        padding: isVertical ? '72px 48px 180px 48px' : '56px 90px 120px 90px',
      }}
    >
      <div
        style={{
          backgroundColor: '#FFFFFF',
          border: '4px solid #0F172A',
          borderRadius: '24px',
          boxShadow: '12px 12px 0 #0F172A',
          padding: isVertical ? '54px 36px' : '56px 72px',
          textAlign: 'center',
          maxWidth: '1250px',
        }}
      >
        <h1 style={{ fontSize: isVertical ? '52px' : '62px', fontWeight: 900, margin: '0 0 20px 0' }}>{judul}</h1>
        <p style={{ fontSize: '31px', color: '#334155', margin: '0 0 32px 0' }}>{pesan}</p>
        {tampilkanLogo ? (
          <div style={{ width: '280px', height: '84px', margin: '0 auto 16px auto', overflow: 'hidden' }}>
            <Img
              src={staticFile('logo.png')}
              style={{ width: '100%', height: '100%', objectFit: 'contain', transform: 'scale(1.5)' }}
            />
          </div>
        ) : (
          <div style={{ fontSize: '28px', fontWeight: 900, marginBottom: '12px' }}>{brand}</div>
        )}
        <div style={{ fontSize: '23px', fontWeight: 700, color: '#475569' }}>{tagline}</div>
      </div>

      <SubtitleWhiteboard narasi={config.outro?.narasi} timings={config.outro?.timings} />
    </AbsoluteFill>
  );
};