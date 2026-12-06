import React from 'react';
import { Audio, Composition, Sequence, staticFile } from 'remotion';
import data from './artikel.json';
import { bgTemaInfografis, CoverScene, EduScene, OutroScene } from './Template1Infografis';
import { WhiteboardCover, WhiteboardScene, WhiteboardOutro } from './Template2Whiteboard';
import { VisualCover, VisualScene, VisualOutro } from './Template3Visual';
import { ExplainerCover, ExplainerScene, ExplainerOutro, ElemenVisual } from './Template4Explainer';
import {
  bgTemaMotionGelap,
  bgTemaMotionTerang,
  MotionCover,
  MotionScene,
  MotionOutro,
} from './Template5MotionGraphic';
import { SceneTransition } from './components/SceneTransition';
import type { SubtitleTiming } from './components/SubtitleDinamis';
// Tambahkan baris import ini di bagian atas src/Root.tsx:
import {
  bgStoryGelap,
  bgStoryTerang,
  StorytellingCover,
  StorytellingScene,
  StorytellingOutro,
  type TipeAdeganCerita,
} from './Template6Storytelling';

type BagianDenganTimings = {
  narasi?: string;
  timings?: SubtitleTiming[];
  gambar?: string;
};

const coverMeta = data.cover as BagianDenganTimings;
const outroMeta = data.outro as BagianDenganTimings;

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
        <SceneTransition backgroundColor={bgTemaInfografis}>
          <CoverScene
            brand={data.brand}
            tagline={data.tagline}
            judul={data.cover.judul}
            subjudul={data.cover.subjudul}
          />
        </SceneTransition>
        <Audio src={staticFile('audio/cover.mp3')} />
      </Sequence>

      {data.scenes.map((scene, idx) => {
        const durasi = Math.round(scene.durasiDetik * data.fps);
        const fromFrame = offset;
        offset += durasi;
        return (
          <Sequence key={scene.id} from={fromFrame} durationInFrames={durasi}>
            <SceneTransition backgroundColor={bgTemaInfografis}>
              <EduScene
                brand={data.brand}
                nomor={idx + 1}
                total={data.scenes.length}
                judul={scene.judul}
                poin={scene.poin}
              />
            </SceneTransition>
            <Audio src={staticFile(`audio/${scene.id}.mp3`)} />
          </Sequence>
        );
      })}

      <Sequence from={offset} durationInFrames={outroFrames}>
        <SceneTransition backgroundColor={bgTemaInfografis}>
          <OutroScene
            brand={data.brand}
            tagline={data.tagline}
            judul={data.outro.judul}
            pesan={data.outro.pesan}
          />
        </SceneTransition>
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
        <SceneTransition backgroundColor="#F8FAFC">
          <WhiteboardCover
            brand={data.brand}
            tagline={data.tagline}
            judul={data.cover.judul}
            subjudul={data.cover.subjudul}
          />
        </SceneTransition>
        <Audio src={staticFile('audio/cover.mp3')} />
      </Sequence>

      {data.scenes.map((scene, idx) => {
        const durasi = Math.round(scene.durasiDetik * data.fps);
        const fromFrame = offset;
        offset += durasi;
        return (
          <Sequence key={scene.id} from={fromFrame} durationInFrames={durasi}>
            <SceneTransition backgroundColor="#F8FAFC">
              <WhiteboardScene
                brand={data.brand}
                nomor={idx + 1}
                total={data.scenes.length}
                judul={scene.judul}
                poin={scene.poin}
              />
            </SceneTransition>
            <Audio src={staticFile(`audio/${scene.id}.mp3`)} />
          </Sequence>
        );
      })}

      <Sequence from={offset} durationInFrames={outroFrames}>
        <SceneTransition backgroundColor="#F8FAFC">
          <WhiteboardOutro
            brand={data.brand}
            tagline={data.tagline}
            judul={data.outro.judul}
            pesan={data.outro.pesan}
          />
        </SceneTransition>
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
        <SceneTransition backgroundColor="#1B2A4A">
          <VisualCover
            brand={data.brand}
            tagline={data.tagline}
            judul={data.cover.judul}
            subjudul={data.cover.subjudul}
            gambarCover={coverMeta.gambar}
            narasi={coverMeta.narasi}
            timings={coverMeta.timings}
          />
        </SceneTransition>
        <Audio src={staticFile('audio/cover.mp3')} />
      </Sequence>

      {data.scenes.map((scene, idx) => {
        const durasi = Math.round(scene.durasiDetik * data.fps);
        const fromFrame = offset;
        offset += durasi;
        const mediaScene = scene as {
          gambar?: string;
          video?: string;
          narasi?: string;
          timings?: SubtitleTiming[];
        };
        const gambar = mediaScene.gambar || mediaScene.video;
        return (
          <Sequence key={scene.id} from={fromFrame} durationInFrames={durasi}>
            <SceneTransition backgroundColor="#F8F8F6">
              <VisualScene
                brand={data.brand}
                nomorSlide={idx + 1}
                totalSlide={data.scenes.length}
                judul={scene.judul}
                poin={scene.poin}
                gambar={gambar}
                narasi={mediaScene.narasi}
                timings={mediaScene.timings}
              />
            </SceneTransition>
            <Audio src={staticFile(`audio/${scene.id}.mp3`)} />
          </Sequence>
        );
      })}

      <Sequence from={offset} durationInFrames={outroFrames}>
        <SceneTransition backgroundColor="#1B2A4A">
          <VisualOutro
            brand={data.brand}
            tagline={data.tagline}
            judul={data.outro.judul}
            pesan={data.outro.pesan}
            narasi={outroMeta.narasi}
            timings={outroMeta.timings}
          />
        </SceneTransition>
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
        <SceneTransition backgroundColor="#FFFFFF">
          <ExplainerCover
            brand={data.brand}
            tagline={data.tagline}
            judul={data.cover.judul}
            subjudul={data.cover.subjudul}
            narasi={coverMeta.narasi}
            timings={coverMeta.timings}
          />
        </SceneTransition>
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
          timings?: SubtitleTiming[];
          poin?: string[];
          tataLetak?: 'baris' | 'siklus' | 'jembatan' | 'alur' | 'checklist' | 'peta_konsep';
          elemen?: ElemenVisual[];
        };

        return (
          <Sequence key={s.id} from={fromFrame} durationInFrames={totalDurasiScene}>
            <SceneTransition backgroundColor="#FFFFFF">
              <ExplainerScene
                judul={s.judul}
                tataLetak={s.tataLetak}
                elemen={s.elemen}
                poin={s.poin}
                narasi={s.narasi}
                timings={s.timings}
                jedaAudioFrames={jedaTransisiT4}
              />
            </SceneTransition>
            <Sequence from={jedaTransisiT4} durationInFrames={durasiAudio}>
              <Audio src={staticFile(`audio/${s.id}.mp3`)} />
            </Sequence>
          </Sequence>
        );
      })}

      <Sequence from={offset} durationInFrames={outroFrames + jedaTransisiT4}>
        <SceneTransition backgroundColor="#FFFFFF">
          <ExplainerOutro
            judul={data.outro.judul}
            pesan={data.outro.pesan}
            narasi={outroMeta.narasi}
            timings={outroMeta.timings}
            jedaAudioFrames={jedaTransisiT4}
          />
        </SceneTransition>
        <Sequence from={jedaTransisiT4} durationInFrames={outroFrames}>
          <Audio src={staticFile('audio/outro.mp3')} />
        </Sequence>
      </Sequence>
    </>
  );
};

// TEMPLATE 5: MOTION GRAPHIC + GAMBAR SESUAI TOPIK
const VideoTemplate5: React.FC = () => {
  let offset = coverFrames;

  return (
    <>
      <Sequence durationInFrames={coverFrames}>
        <SceneTransition backgroundColor={bgTemaMotionGelap}>
          <MotionCover
            brand={data.brand}
            tagline={data.tagline}
            judul={data.cover.judul}
            subjudul={data.cover.subjudul}
            gambarCover={coverMeta.gambar}
            narasi={coverMeta.narasi}
            timings={coverMeta.timings}
          />
        </SceneTransition>
        <Audio src={staticFile('audio/cover.mp3')} />
      </Sequence>

      {data.scenes.map((scene, idx) => {
        const durasi = Math.round(scene.durasiDetik * data.fps);
        const fromFrame = offset;
        offset += durasi;
        const s = scene as {
          id: string;
          judul: string;
          poin: string[];
          gambar?: string;
          video?: string;
          narasi?: string;
          timings?: SubtitleTiming[];
        };
        const gambar = s.gambar || s.video;

        return (
          <Sequence key={s.id} from={fromFrame} durationInFrames={durasi}>
            <SceneTransition backgroundColor={bgTemaMotionTerang}>
              <MotionScene
                brand={data.brand}
                nomorSlide={idx + 1}
                totalSlide={data.scenes.length}
                judul={s.judul}
                poin={s.poin}
                gambar={gambar}
                narasi={s.narasi}
                timings={s.timings}
              />
            </SceneTransition>
            <Audio src={staticFile(`audio/${s.id}.mp3`)} />
          </Sequence>
        );
      })}

      <Sequence from={offset} durationInFrames={outroFrames}>
        <SceneTransition backgroundColor={bgTemaMotionGelap}>
          <MotionOutro
            brand={data.brand}
            tagline={data.tagline}
            judul={data.outro.judul}
            pesan={data.outro.pesan}
            narasi={outroMeta.narasi}
            timings={outroMeta.timings}
          />
        </SceneTransition>
        <Audio src={staticFile('audio/outro.mp3')} />
      </Sequence>
    </>
  );
};

// TEMPLATE 6: 2D STORYTELLING (GAYA CERITA EDUKASI)
const VideoTemplate6: React.FC = () => {
  let offset = coverFrames;

  return (
    <>
      <Sequence durationInFrames={coverFrames}>
        <SceneTransition backgroundColor={bgStoryGelap}>
          <StorytellingCover
            brand={data.brand}
            tagline={data.tagline}
            judul={data.cover.judul}
            subjudul={data.cover.subjudul}
            gambarCover={coverMeta.gambar}
            narasi={coverMeta.narasi}
            timings={coverMeta.timings}
          />
        </SceneTransition>
        <Audio endAt={coverFrames} src={staticFile('audio/cover.mp3')} />
      </Sequence>

      {data.scenes.map((scene, idx) => {
        const durasi = Math.round(scene.durasiDetik * data.fps);
        const fromFrame = offset;
        offset += durasi;
        const s = scene as {
          id: string;
          judul: string;
          poin: string[];
          tipeCerita?: TipeAdeganCerita;
          kutipan?: string;
          gambar?: string;
          video?: string;
          narasi?: string;
          timings?: SubtitleTiming[];
        };

        return (
          <Sequence key={s.id} from={fromFrame} durationInFrames={durasi}>
            <SceneTransition backgroundColor={bgStoryTerang}>
              <StorytellingScene
                brand={data.brand}
                nomorSlide={idx + 1}
                totalSlide={data.scenes.length}
                judul={s.judul}
                poin={s.poin}
                tipeCerita={s.tipeCerita}
                kutipan={s.kutipan}
                gambar={s.gambar || s.video}
                narasi={s.narasi}
                timings={s.timings}
              />
            </SceneTransition>
            <Audio endAt={durasi} src={staticFile(`audio/${s.id}.mp3`)} />
          </Sequence>
        );
      })}

      <Sequence from={offset} durationInFrames={outroFrames}>
        <SceneTransition backgroundColor={bgStoryGelap}>
          <StorytellingOutro
            brand={data.brand}
            tagline={data.tagline}
            judul={data.outro.judul}
            pesan={data.outro.pesan}
            narasi={outroMeta.narasi}
            timings={outroMeta.timings}
          />
        </SceneTransition>
        <Audio endAt={outroFrames} src={staticFile('audio/outro.mp3')} />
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

      <Composition
        id="T5-MotionGraphic-Landscape"
        component={VideoTemplate5}
        durationInFrames={totalFrames}
        fps={data.fps}
        width={1920}
        height={1080}
      />
      <Composition
        id="T5-MotionGraphic-Vertikal"
        component={VideoTemplate5}
        durationInFrames={totalFrames}
        fps={data.fps}
        width={1080}
        height={1920}
      />
      <Composition
        id="T6-Storytelling-Landscape"
        component={VideoTemplate6}
        durationInFrames={totalFrames}
        fps={data.fps}
        width={1920}
        height={1080}
      />
      <Composition
        id="T6-Storytelling-Vertikal"
        component={VideoTemplate6}
        durationInFrames={totalFrames}
        fps={data.fps}
        width={1080}
        height={1920}
      />
    </>
  );
};