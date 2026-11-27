import {
  AbsoluteFill,
  Audio,
  interpolate,
  Series,
  staticFile,
} from 'remotion';
import { CaptionTrack } from './components/CaptionTrack';
import { FontStyles } from './components/FontStyles';
import { DemoScene } from './scenes/DemoScene';
import { HookScene } from './scenes/HookScene';
import { OutroScene } from './scenes/OutroScene';
import { ProblemScene } from './scenes/ProblemScene';
import { ProductScene } from './scenes/ProductScene';
import { RewriteScene } from './scenes/RewriteScene';
import { TrustScene } from './scenes/TrustScene';
import { COLORS, SCENE_DURATIONS, TOTAL_FRAMES } from './theme';

export const Promo = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.forest }}>
      <FontStyles />
      <Audio
        src={staticFile('audio/bgm.wav')}
        volume={(frame) =>
          interpolate(
            frame,
            [0, 30, TOTAL_FRAMES - 60, TOTAL_FRAMES],
            [0, 0.26, 0.26, 0],
            {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            },
          )
        }
      />
      <Series>
        <Series.Sequence durationInFrames={SCENE_DURATIONS[0]}>
          <HookScene />
        </Series.Sequence>
        <Series.Sequence durationInFrames={SCENE_DURATIONS[1]}>
          <ProblemScene />
        </Series.Sequence>
        <Series.Sequence durationInFrames={SCENE_DURATIONS[2]}>
          <ProductScene />
        </Series.Sequence>
        <Series.Sequence durationInFrames={SCENE_DURATIONS[3]}>
          <DemoScene />
        </Series.Sequence>
        <Series.Sequence durationInFrames={SCENE_DURATIONS[4]}>
          <RewriteScene />
        </Series.Sequence>
        <Series.Sequence durationInFrames={SCENE_DURATIONS[5]}>
          <TrustScene />
        </Series.Sequence>
        <Series.Sequence durationInFrames={SCENE_DURATIONS[6]}>
          <OutroScene />
        </Series.Sequence>
      </Series>
      <CaptionTrack />
    </AbsoluteFill>
  );
};
