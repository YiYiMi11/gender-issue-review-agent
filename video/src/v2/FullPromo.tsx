import { AbsoluteFill, Audio, interpolate, Series, staticFile } from 'remotion';
import { FontStyles } from '../components/FontStyles';
import { COLORS } from '../theme';
import { V2_DURATIONS, V2_TOTAL_FRAMES } from './durations';
import { Archive } from './scenes/Archive';
import { Opening } from './scenes/Opening';
import { OpenWorkbench } from './scenes/OpenWorkbench';
import { Positioning } from './scenes/Positioning';
import { Quality } from './scenes/Quality';
import { Qoder } from './scenes/Qoder';
import { Review } from './scenes/Review';
import { Rewrite } from './scenes/Rewrite';
import { SubtitleTrack } from './SubtitleTrack';

const scenes = [Opening, Positioning, OpenWorkbench, Review, Rewrite, Archive, Qoder, Quality];

export const FullPromo = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.forest }}>
      <FontStyles />
      <Audio
        src={staticFile('audio/bgm.wav')}
        loop
        volume={(frame) =>
          interpolate(
            frame,
            [0, 45, V2_TOTAL_FRAMES - 90, V2_TOTAL_FRAMES],
            [0, 0.12, 0.12, 0],
            {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            },
          )
        }
      />
      <Series>
        {scenes.map((Scene, index) => (
          <Series.Sequence key={index} durationInFrames={V2_DURATIONS[index]}>
            <Scene duration={V2_DURATIONS[index]} />
            <Audio
              src={staticFile(`audio/voiceover-v2/segment-0${index + 1}.wav`)}
              volume={1.15}
            />
          </Series.Sequence>
        ))}
      </Series>
      <SubtitleTrack />
    </AbsoluteFill>
  );
};
