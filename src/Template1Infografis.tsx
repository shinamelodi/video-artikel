import React from 'react';
import {
  AbsoluteFill,
  Img,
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

export const bgTemaInfografis = isAnak ? '#FFFBEB' : '#0F172A';

const tema = isAnak
  ? {
      bg: '#FFFBEB',
      bgCard: '#FFFFFF',
      teksUtama: '#1E293B',
      teksSekunder: '#475569',
      aksen: '#F97316',
      aksenKedua: '#0284C7',
      border: '#FDBA74',
    }
  : {
      bg: '#0F172A',
      bgCard: '#1E293B',
      teksUtama: '#F8FAFC',
      teksSekunder: '#CBD5E1',
      aksen: '#F59E0B',
      aksenKedua: '#38BDF8',
      border: '#334155',
    };

const SubtitleInfografis: React.FC<{ narasi?: string; timings?: SubtitleTiming[] }> = ({
  narasi,
  timings,
}) => (
  <SubtitleDinamis
    narasi={narasi}
    timings={timings}
    tampilkan={tampilkanSubtitle}
    backgroundColor="rgba(15, 23, 42, 0.92)"
    borderColor={tema.aksen}
    boxShadow="none"
  />
);

export const CoverScene: React.FC<{
  brand: string;
  tagline: string;
  judul: string;
  subjudul: string;
}> = ({ brand, tagline, judul, subjudul }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const isVertical = height > width;
  const scale = spring({ frame, fps, from: 0.9, to: 1, config: { damping: 14 } });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: tema.bg,
        color: tema.teksUtama,
        fontFamily: 'system-ui, -apple-system, sans-serif',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        textAlign: 'center',
        padding: isVertical ? '80px 54px 180px 54px' : '60px 100px 120px 100px',
      }}
    >
      <div style={{ transform: `scale(${scale})`, maxWidth: '1320px' }}>
        {tampilkanLogo ? (
          <div style={{ width: '300px', height: '90px', margin: '0 auto 28px auto', overflow: 'hidden' }}>
            <Img
              src={staticFile('logo.png')}
              style={{ width: '100%', height: '100%', objectFit: 'contain', transform: 'scale(1.5)' }}
            />
          </div>
        ) : (
          <div
            style={{
              display: 'inline-block',
              backgroundColor: tema.aksenKedua,
              color: '#FFFFFF',
              padding: '10px 28px',
              borderRadius: '999px',
              fontSize: '26px',
              fontWeight: 800,
              marginBottom: '26px',
            }}
          >
            {brand}
          </div>
        )}

        <h1
          style={{
            fontSize: isVertical ? '60px' : '72px',
            fontWeight: 900,
            lineHeight: 1.15,
            margin: '0 0 24px 0',
          }}
        >
          {judul}
        </h1>

        <p
          style={{
            fontSize: isVertical ? '32px' : '34px',
            color: tema.teksSekunder,
            lineHeight: 1.4,
            margin: '0 auto 36px auto',
          }}
        >
          {subjudul}
        </p>

        <div
          style={{
            display: 'inline-block',
            backgroundColor: tema.aksen,
            color: '#0F172A',
            padding: '12px 32px',
            borderRadius: '12px',
            fontSize: '25px',
            fontWeight: 800,
          }}
        >
          {tagline}
        </div>
      </div>

      <SubtitleInfografis narasi={config.cover?.narasi} timings={config.cover?.timings} />
    </AbsoluteFill>
  );
};

export const EduScene: React.FC<{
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

  return (
    <AbsoluteFill
      style={{
        backgroundColor: tema.bg,
        color: tema.teksUtama,
        fontFamily: 'system-ui, -apple-system, sans-serif',
        padding: isVertical ? '60px 44px 175px 44px' : '44px 76px 120px 76px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
      }}
    >
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <span
            style={{
              backgroundColor: tema.aksen,
              color: '#0F172A',
              padding: '8px 20px',
              borderRadius: '10px',
              fontWeight: 800,
              fontSize: '24px',
            }}
          >
            BAGIAN {nomor} / {total}
          </span>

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
            <span style={{ fontSize: '24px', fontWeight: 700, color: tema.aksenKedua }}>{brand}</span>
          )}
        </div>

        <h2
          style={{
            fontSize: isVertical ? '44px' : '54px',
            fontWeight: 900,
            margin: 0,
            lineHeight: 1.2,
          }}
        >
          {judul}
        </h2>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: isVertical ? '20px' : '22px', margin: 'auto 0' }}>
        {poin.map((item, idx) => {
          const delay = 10 + idx * Math.max(15, Math.floor((durationInFrames - 30) / Math.max(1, poin.length)));
          const muncul = spring({ frame: Math.max(0, frame - delay), fps, from: 0, to: 1, config: { damping: 14 } });

          return (
            <div
              key={idx}
              style={{
                opacity: frame >= delay ? muncul : 0,
                transform: `translateX(${(1 - muncul) * 30}px)`,
                backgroundColor: tema.bgCard,
                border: `2px solid ${tema.border}`,
                borderLeft: `10px solid ${tema.aksen}`,
                borderRadius: '16px',
                padding: isVertical ? '22px 24px' : '20px 28px',
                display: 'flex',
                alignItems: 'center',
                gap: '20px',
                boxShadow: isAnak ? '0 6px 16px rgba(0,0,0,0.06)' : 'none',
              }}
            >
              <div
                style={{
                  minWidth: '46px',
                  height: '46px',
                  borderRadius: '50%',
                  backgroundColor: tema.aksen,
                  color: '#0F172A',
                  fontWeight: 900,
                  fontSize: '24px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {idx + 1}
              </div>
              <div style={{ fontSize: isVertical ? '30px' : '32px', fontWeight: 600, lineHeight: 1.35 }}>{item}</div>
            </div>
          );
        })}
      </div>

      <SubtitleInfografis narasi={narasiScene} timings={timingsScene} />
    </AbsoluteFill>
  );
};

export const OutroScene: React.FC<{
  brand: string;
  tagline: string;
  judul: string;
  pesan: string;
}> = ({ brand, tagline, judul, pesan }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const isVertical = height > width;
  const scale = spring({ frame, fps, from: 0.92, to: 1, config: { damping: 14 } });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: tema.bg,
        color: tema.teksUtama,
        fontFamily: 'system-ui, -apple-system, sans-serif',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        textAlign: 'center',
        padding: isVertical ? '80px 54px 180px 54px' : '60px 100px 120px 100px',
      }}
    >
      <div style={{ transform: `scale(${scale})`, maxWidth: '1250px' }}>
        <h1 style={{ fontSize: isVertical ? '54px' : '64px', fontWeight: 900, margin: '0 0 22px 0' }}>{judul}</h1>
        <p style={{ fontSize: '32px', color: tema.teksSekunder, margin: '0 0 36px 0', lineHeight: 1.4 }}>{pesan}</p>

        {tampilkanLogo ? (
          <div style={{ width: '300px', height: '90px', margin: '0 auto 20px auto', overflow: 'hidden' }}>
            <Img
              src={staticFile('logo.png')}
              style={{ width: '100%', height: '100%', objectFit: 'contain', transform: 'scale(1.5)' }}
            />
          </div>
        ) : (
          <div style={{ fontSize: '28px', fontWeight: 800, color: tema.aksenKedua, marginBottom: '12px' }}>{brand}</div>
        )}

        <div style={{ fontSize: '24px', fontWeight: 700, color: tema.aksen }}>{tagline}</div>
      </div>

      <SubtitleInfografis narasi={config.outro?.narasi} timings={config.outro?.timings} />
    </AbsoluteFill>
  );
};