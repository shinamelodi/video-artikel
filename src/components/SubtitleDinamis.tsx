import React from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';

export interface SubtitleDinamisProps {
  narasi?: string;
  tampilkan?: boolean;
  delayFrames?: number;
  maxKataPerLayar?: number;
  backgroundColor?: string;
  borderColor?: string;
  bottomVertical?: number;
  bottomLandscape?: number;
  maxWidth?: number;
  fontSizeVertical?: number;
  fontSizeLandscape?: number;
  boxShadow?: string;
}

/**
 * Menampilkan subtitle otomatis yang dipecah per beberapa kata
 * dan disinkronkan secara proporsional dengan durasi audio.
 */
export const SubtitleDinamis: React.FC<SubtitleDinamisProps> = ({
  narasi,
  tampilkan = true,
  delayFrames = 0,
  maxKataPerLayar,
  backgroundColor = 'rgba(17, 24, 39, 0.9)',
  borderColor = '#FBBF24',
  bottomVertical = 76,
  bottomLandscape = 32,
  maxWidth = 1340,
  fontSizeVertical = 28,
  fontSizeLandscape = 26,
  boxShadow = '0 8px 20px rgba(0, 0, 0, 0.18)',
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames, width, height } = useVideoConfig();
  const isVertical = height > width;

  if (!tampilkan || !narasi || !narasi.trim()) {
    return null;
  }

  // Jangan tampilkan subtitle sebelum jeda transisi audio selesai
  if (frame < delayFrames) {
    return null;
  }

  const frameAktif = frame - delayFrames;
  const durasiEfektif = Math.max(1, durationInFrames - delayFrames);

  const kataList = narasi.trim().split(/\s+/);
  const perLayar = maxKataPerLayar ?? (isVertical ? 5 : 8);
  const potonganList: string[] = [];

  for (let i = 0; i < kataList.length; i += perLayar) {
    potonganList.push(kataList.slice(i, i + perLayar).join(' '));
  }

  const totalKata = kataList.length;
  let frameAkumulasi = 0;
  let teksAktif = potonganList[potonganList.length - 1];

  for (const bagian of potonganList) {
    const jumlahKataBagian = bagian.split(/\s+/).length;
    const durasiBagian = Math.max(1, Math.round((jumlahKataBagian / totalKata) * durasiEfektif));
    if (frameAktif >= frameAkumulasi && frameAktif < frameAkumulasi + durasiBagian) {
      teksAktif = bagian;
      break;
    }
    frameAkumulasi += durasiBagian;
  }

  return (
    <div
      style={{
        position: 'absolute',
        bottom: `${isVertical ? bottomVertical : bottomLandscape}px`,
        left: '50%',
        transform: 'translateX(-50%)',
        width: isVertical ? '90%' : '82%',
        maxWidth: `${maxWidth}px`,
        display: 'flex',
        justifyContent: 'center',
        zIndex: 20,
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          backgroundColor,
          color: '#FFFFFF',
          border: `3px solid ${borderColor}`,
          borderRadius: '14px',
          padding: isVertical ? '14px 22px' : '11px 26px',
          fontSize: `${isVertical ? fontSizeVertical : fontSizeLandscape}px`,
          fontWeight: 700,
          lineHeight: 1.35,
          textAlign: 'center',
          boxShadow,
        }}
      >
        {teksAktif}
      </div>
    </div>
  );
};
