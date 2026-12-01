import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';

interface SceneTransitionProps {
  children: React.ReactNode;
  backgroundColor?: string;
  fadeInFrames?: number;
  fadeOutFrames?: number;
}

/**
 * Pembungkus transisi halus (fade-in dan fade-out singkat) antar adegan
 * dengan latar belakang serasi agar tidak ada kedipan hitam dan audio tetap terpisah bersih.
 */
export const SceneTransition: React.FC<SceneTransitionProps> = ({
  children,
  backgroundColor = '#0F172A',
  fadeInFrames = 8,
  fadeOutFrames = 6,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const fadeIn = interpolate(frame, [0, fadeInFrames], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const fadeOut =
    durationInFrames > fadeInFrames + fadeOutFrames
      ? interpolate(frame, [durationInFrames - fadeOutFrames, durationInFrames], [1, 0], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : 1;

  return (
    <AbsoluteFill style={{ backgroundColor }}>
      <AbsoluteFill style={{ opacity: Math.min(fadeIn, fadeOut) }}>{children}</AbsoluteFill>
    </AbsoluteFill>
  );
};
