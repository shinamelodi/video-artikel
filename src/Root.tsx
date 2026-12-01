import React from 'react';
import { Audio, Composition, Sequence, staticFile } from 'remotion';
import data from './artikel.json';
import { CoverScene, EduScene, OutroScene } from './Template1Infografis';
import { WhiteboardCover, WhiteboardScene, WhiteboardOutro } from './Template2Whiteboard';
import { VisualCover, VisualScene, VisualOutro } from './Template3Visual';
import { ExplainerCover, ExplainerScene, ExplainerOutro, ElemenVisual } from './Template4Explainer';

const coverFrames = Math.round(data.cover.durasiDetik * data.fps);
const outroFrames = Math.round(data.outro.durasiDetik * data.fps);
const scenesFrames = data.scenes.reduce(
  (acc, scene) => acc + Math.round(scene.durasiDetik * data.fps),
  0
);
const totalFrames = coverFrames + scenesFrames + outroFrames;
const jedaTransisiT4 = Math.round(0.5 * data.fps); // Jeda 0,5 detik antar adegan di Template 4
const totalFramesT4 = totalFrames + (data.scenes.length + 1) * jedaTransisiT4;

// TEMPLATE 1: INFOGRAFIS
const VideoTemplate1: React.FC = () => {
  let offset = coverFrames;
  return (
    <>
      <Sequence durationInFrames={coverFrames}>
        <CoverScene
          brand={data.brand}
          tagline={data.tagline}
          judul={data.cover.judul}
          subjudul={data.cover.subjudul}
        />
        <Audio src={staticFile('audio/cover.mp3')} />
      </Sequence>

      {data.scenes.map((scene, idx) => {
        const durasi = Math.round(scene.durasiDetik * data.fps);
        const fromFrame = offset;
        offset += durasi;
        return (
          <Sequence key={scene.id} from={fromFrame} durationInFrames={durasi}>
            <EduScene
              brand={data.brand}
              nomor={idx + 1}
              total={data.scenes.length}
              judul={scene.judul}
              poin={scene.poin}
            />
            <Audio src={staticFile(`audio/${scene.id}.mp3`)} />
          </Sequence>
        );
      })}

      <Sequence from={offset} durationInFrames={outroFrames}>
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

// TEMPLATE 2: WHITEBOARD
const VideoTemplate2: React.FC = () => {
  let offset = coverFrames;
  return (
    <>
      <Sequence durationInFrames={coverFrames}>
        <WhiteboardCover
          brand={data.brand}
          tagline={data.tagline}
          judul={data.cover.judul}
          subjudul={data.cover.subjudul}
        />
        <Audio src={staticFile('audio/cover.mp3')} />
      </Sequence>

      {data.scenes.map((scene, idx) => {
        const durasi = Math.round(scene.durasiDetik * data.fps);
        const fromFrame = offset;
        offset += durasi;
        return (
          <Sequence key={scene.id} from={fromFrame} durationInFrames={durasi}>
            <WhiteboardScene
              brand={data.brand}
              nomor={idx + 1}
              total={data.scenes.length}
              judul={scene.judul}
              poin={scene.poin}
            />
            <Audio src={staticFile(`audio/${scene.id}.mp3`)} />
          </Sequence>
        );
      })}

      <Sequence from={offset} durationInFrames={outroFrames}>
        <WhiteboardOutro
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

// TEMPLATE 3: VISUAL / HYBRID
const VideoTemplate3: React.FC = () => {
  let offset = coverFrames;
  return (
    <>
      <Sequence durationInFrames={coverFrames}>
        <VisualCover
          brand={data.brand}
          tagline={data.tagline}
          judul={data.cover.judul}
          subjudul={data.cover.subjudul}
        />
        <Audio src={staticFile('audio/cover.mp3')} />
      </Sequence>

      {data.scenes.map((scene, idx) => {
        const durasi = Math.round(scene.durasiDetik * data.fps);
        const fromFrame = offset;
        offset += durasi;
        const mediaScene = scene as { gambar?: string; video?: string };
        const gambar = mediaScene.gambar || mediaScene.video;
        return (
          <Sequence key={scene.id} from={fromFrame} durationInFrames={durasi}>
            <VisualScene
              brand={data.brand}
              nomorSlide={idx + 1}
              totalSlide={data.scenes.length}
              judul={scene.judul}
              poin={scene.poin}
              gambar={gambar}
            />
            <Audio src={staticFile(`audio/${scene.id}.mp3`)} />
          </Sequence>
        );
      })}

      <Sequence from={offset} durationInFrames={outroFrames}>
        <VisualOutro judul={data.outro.judul} pesan={data.outro.pesan} />
        <Audio src={staticFile('audio/outro.mp3')} />
      </Sequence>
    </>
  );
};

// TEMPLATE 4: 2D VECTOR EXPLAINER + SUBTITLE OTOMATIS
const VideoTemplate4: React.FC = () => {
  let offset = coverFrames;

  return (
    <>
      <Sequence durationInFrames={coverFrames}>
        <ExplainerCover
          brand={data.brand}
          tagline={data.tagline}
          judul={data.cover.judul}
          subjudul={data.cover.subjudul}
          narasi={data.cover.narasi}
        />
        <Audio src={staticFile('audio/cover.mp3')} />
      </Sequence>

      {data.scenes.map((scene) => {
        const durasiAudio = Math.round(scene.durasiDetik * data.fps);
        const totalDurasiScene = durasiAudio + jedaTransisiT4;
        const fromFrame = offset;
        offset += totalDurasiScene;

        const s = scene as {
          id: string;
          judul: string;
          narasi?: string;
          poin?: string[];
          tataLetak?: 'baris' | 'siklus' | 'jembatan' | 'alur' | 'checklist' | 'peta_konsep';
          elemen?: ElemenVisual[];
        };

        return (
          <Sequence key={s.id} from={fromFrame} durationInFrames={totalDurasiScene}>
            <ExplainerScene
              judul={s.judul}
              tataLetak={s.tataLetak}
              elemen={s.elemen}
              poin={s.poin}
              narasi={s.narasi}
              jedaAudioFrames={jedaTransisiT4}
            />
            <Sequence from={jedaTransisiT4} durationInFrames={durasiAudio}>
              <Audio src={staticFile(`audio/${s.id}.mp3`)} />
            </Sequence>
          </Sequence>
        );
      })}

      <Sequence from={offset} durationInFrames={outroFrames + jedaTransisiT4}>
        <ExplainerOutro
          judul={data.outro.judul}
          pesan={data.outro.pesan}
          narasi={data.outro.narasi}
          jedaAudioFrames={jedaTransisiT4}
        />
        <Sequence from={jedaTransisiT4} durationInFrames={outroFrames}>
          <Audio src={staticFile('audio/outro.mp3')} />
        </Sequence>
      </Sequence>
    </>
  );
};

export const RemotionRoot: React.FC = () => {
  return (
    <>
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

      <Composition
        id="T4-Explainer-Landscape"
        component={VideoTemplate4}
        durationInFrames={totalFramesT4}
        fps={data.fps}
        width={1920}
        height={1080}
      />
      <Composition
        id="T4-Explainer-Vertikal"
        component={VideoTemplate4}
        durationInFrames={totalFramesT4}
        fps={data.fps}
        width={1080}
        height={1920}
      />
    </>
  );
};