import React from 'react';
import { Audio, Composition, Sequence, staticFile } from 'remotion';
import { CoverScene, EduScene, OutroScene } from './Template1Infografis';
import { WhiteboardCover, WhiteboardScene, WhiteboardOutro } from './Template2Whiteboard';
import { VisualCover, VisualScene, VisualOutro } from './Template3Visual';
import data from './artikel.json';

// VIDEO DENGAN TEMPLATE 1 (INFOGRAFIS BERSIH)
const VideoTemplate1: React.FC = () => {
  const coverFrames = Math.round(data.cover.durasiDetik * data.fps);
  const outroFrames = Math.round(data.outro.durasiDetik * data.fps);
  let currentFrameOffset = coverFrames;

  return (
    <>
      <Sequence from={0} durationInFrames={coverFrames}>
        <CoverScene
          brand={data.brand}
          tagline={data.tagline}
          judul={data.cover.judul}
          subjudul={data.cover.subjudul}
        />
        <Audio src={staticFile('audio/cover.mp3')} />
      </Sequence>

      {data.scenes.map((scene, index) => {
        const durationInFrames = Math.round(scene.durasiDetik * data.fps);
        const fromFrame = currentFrameOffset;
        currentFrameOffset += durationInFrames;

        return (
          <Sequence key={scene.id} from={fromFrame} durationInFrames={durationInFrames}>
            <EduScene
              judul={scene.judul}
              poin={scene.poin}
              nomorSlide={index + 1}
              totalSlide={data.scenes.length}
              brand={data.brand}
            />
            <Audio src={staticFile(`audio/${scene.id}.mp3`)} />
          </Sequence>
        );
      })}

      <Sequence from={currentFrameOffset} durationInFrames={outroFrames}>
        <OutroScene
          brand={data.brand}
          tagline={data.tagline}
          judul={data.outro.judul}
          pesan={data.outro.pesan}
        />
        <Audio src={staticFile('audio/outro.mp3')} />
      </Sequence>
    </>
  );
};

// VIDEO DENGAN TEMPLATE 2 (WHITEBOARD SKETCH)
const VideoTemplate2: React.FC = () => {
  const coverFrames = Math.round(data.cover.durasiDetik * data.fps);
  const outroFrames = Math.round(data.outro.durasiDetik * data.fps);
  let currentFrameOffset = coverFrames;

  return (
    <>
      <Sequence from={0} durationInFrames={coverFrames}>
        <WhiteboardCover
          brand={data.brand}
          tagline={data.tagline}
          judul={data.cover.judul}
          subjudul={data.cover.subjudul}
        />
        <Audio src={staticFile('audio/cover.mp3')} />
      </Sequence>

      {data.scenes.map((scene, index) => {
        const durationInFrames = Math.round(scene.durasiDetik * data.fps);
        const fromFrame = currentFrameOffset;
        currentFrameOffset += durationInFrames;

        return (
          <Sequence key={scene.id} from={fromFrame} durationInFrames={durationInFrames}>
            <WhiteboardScene
              judul={scene.judul}
              poin={scene.poin}
              nomorSlide={index + 1}
              totalSlide={data.scenes.length}
            />
            <Audio src={staticFile(`audio/${scene.id}.mp3`)} />
          </Sequence>
        );
      })}

      <Sequence from={currentFrameOffset} durationInFrames={outroFrames}>
        <WhiteboardOutro judul={data.outro.judul} pesan={data.outro.pesan} />
        <Audio src={staticFile('audio/outro.mp3')} />
      </Sequence>
    </>
  );
};

// VIDEO DENGAN TEMPLATE 3 (VISUAL EXPLAINER SPLIT-SCREEN)
const VideoTemplate3: React.FC = () => {
  const coverFrames = Math.round(data.cover.durasiDetik * data.fps);
  const outroFrames = Math.round(data.outro.durasiDetik * data.fps);
  let currentFrameOffset = coverFrames;

  return (
    <>
      <Sequence from={0} durationInFrames={coverFrames}>
        <VisualCover
          brand={data.brand}
          tagline={data.tagline}
          judul={data.cover.judul}
          subjudul={data.cover.subjudul}
          gambarCover={(data.cover as { gambar?: string }).gambar}
        />
        <Audio src={staticFile('audio/cover.mp3')} />
      </Sequence>

      {data.scenes.map((scene, index) => {
        const durationInFrames = Math.round(scene.durasiDetik * data.fps);
        const fromFrame = currentFrameOffset;
        currentFrameOffset += durationInFrames;

        return (
          <Sequence key={scene.id} from={fromFrame} durationInFrames={durationInFrames}>
            <VisualScene
              judul={scene.judul}
              poin={scene.poin}
              nomorSlide={index + 1}
              totalSlide={data.scenes.length}
              gambar={(scene as { gambar?: string }).gambar}
            />
            <Audio src={staticFile(`audio/${scene.id}.mp3`)} />
          </Sequence>
        );
      })}

      <Sequence from={currentFrameOffset} durationInFrames={outroFrames}>
        <VisualOutro judul={data.outro.judul} pesan={data.outro.pesan} />
        <Audio src={staticFile('audio/outro.mp3')} />
      </Sequence>
    </>
  );
};

export const RemotionRoot: React.FC = () => {
  const coverFrames = Math.round(data.cover.durasiDetik * data.fps);
  const scenesFrames = data.scenes.reduce(
    (acc, item) => acc + Math.round(item.durasiDetik * data.fps),
    0
  );
  const outroFrames = Math.round(data.outro.durasiDetik * data.fps);
  const totalFrames = coverFrames + scenesFrames + outroFrames;

  return (
    <>
      {/* TEMPLATE 1: INFOGRAFIS BERSIH */}
      <Composition
        id="T1-Infografis-Landscape"
        component={VideoTemplate1}
        durationInFrames={totalFrames}
        fps={data.fps}
        width={1920}
        height={1080}
      />
      <Composition
        id="T1-Infografis-Vertikal"
        component={VideoTemplate1}
        durationInFrames={totalFrames}
        fps={data.fps}
        width={1080}
        height={1920}
      />

      {/* TEMPLATE 2: WHITEBOARD SKETCH */}
      <Composition
        id="T2-Whiteboard-Landscape"
        component={VideoTemplate2}
        durationInFrames={totalFrames}
        fps={data.fps}
        width={1920}
        height={1080}
      />
      <Composition
        id="T2-Whiteboard-Vertikal"
        component={VideoTemplate2}
        durationInFrames={totalFrames}
        fps={data.fps}
        width={1080}
        height={1920}
      />

      {/* TEMPLATE 3: VISUAL EXPLAINER */}
      <Composition
        id="T3-Visual-Landscape"
        component={VideoTemplate3}
        durationInFrames={totalFrames}
        fps={data.fps}
        width={1920}
        height={1080}
      />
      <Composition
        id="T3-Visual-Vertikal"
        component={VideoTemplate3}
        durationInFrames={totalFrames}
        fps={data.fps}
        width={1080}
        height={1920}
      />
    </>
  );
};