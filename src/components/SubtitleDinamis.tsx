import React from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';

export interface SubtitleTiming {
  teks: string;
  mulai: number;
  selesai: number;
}

export interface SubtitleDinamisProps {
  narasi?: string;
  timings?: SubtitleTiming[];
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

function bagiTeksMenjadiPotongan(teks: string, perLayar: number): string[] {
  const kataList = teks.trim().split(/\s+/).filter(Boolean);
  const potonganList: string[] = [];
  for (let i = 0; i < kataList.length; i += perLayar) {
    potonganList.push(kataList.slice(i, i + perLayar).join(' '));
  }
  return potonganList;
}

function pilihPotonganProporsional(
  potonganList: string[],
  posisi: number,
  totalDurasi: number
): string {
  if (potonganList.length === 0) return '';
  if (potonganList.length === 1) return potonganList[0];

  const totalKata = potonganList.reduce((acc, p) => acc + p.split(/\s+/).length, 0);
  let akumulasi = 0;
  let teksAktif = potonganList[potonganList.length - 1];

  for (const bagian of potonganList) {
    const porsi = (bagian.split(/\s+/).length / Math.max(1, totalKata)) * totalDurasi;
    if (posisi >= akumulasi && posisi < akumulasi + porsi) {
      teksAktif = bagian;
      break;
    }
    akumulasi += porsi;
  }

  return teksAktif;
}

/**
 * Menampilkan subtitle otomatis yang dipecah per beberapa kata
 * dan disinkronkan dengan timings per kalimat (jika tersedia) atau durasi total audio.
 */
export const SubtitleDinamis: React.FC<SubtitleDinamisProps> = ({
  narasi,
  timings,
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
  const { fps, durationInFrames, width, height } = useVideoConfig();
  const isVertical = height > width;

  if (!tampilkan) {
    return null;
  }

  const punyaTimings = Array.isArray(timings) && timings.length > 0;
  if (!punyaTimings && (!narasi || !narasi.trim())) {
    return null;
  }

  if (frame < delayFrames) {
    return null;
  }

  const frameAktif = frame - delayFrames;
  const durasiEfektif = Math.max(1, durationInFrames - delayFrames);
  const perLayar = maxKataPerLayar ?? (isVertical ? 5 : 8);

  let teksAktif = '';

  if (punyaTimings) {
    const detikAktif = frameAktif / fps;
    let segmenAktif = timings[timings.length - 1];

    if (detikAktif < timings[0].mulai) {
      segmenAktif = timings[0];
    } else {
      for (const seg of timings) {
        if (detikAktif >= seg.mulai && detikAktif < seg.selesai) {
          segmenAktif = seg;
          break;
        }
      }
    }

    const potonganSegmen = bagiTeksMenjadiPotongan(segmenAktif.teks, perLayar);
    const durasiSegmen = Math.max(0.1, segmenAktif.selesai - segmenAktif.mulai);
    const posisiDalamSegmen = Math.max(0, Math.min(durasiSegmen, detikAktif - segmenAktif.mulai));
    teksAktif = pilihPotonganProporsional(potonganSegmen, posisiDalamSegmen, durasiSegmen);
  } else if (narasi) {
    const potonganList = bagiTeksMenjadiPotongan(narasi, perLayar);
    teksAktif = pilihPotonganProporsional(potonganList, frameAktif, durasiEfektif);
  }

  if (!teksAktif) {
    return null;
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
