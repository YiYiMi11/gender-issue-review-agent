import {
  AbsoluteFill,
  Audio,
  Img,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { Kicker } from '../components/Kicker';
import { SceneFade } from '../components/SceneFade';
import { fadeUp } from '../lib/animation';
import { COLORS, FONT } from '../theme';

export const OutroScene = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const blackout = interpolate(frame, [214, 243], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.forest }}>
      <SceneFade duration={244}>
        <div
          style={{
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '0 160px',
          }}
        >
          <div style={{ ...fadeUp(frame, fps, 6, 12) }}>
            <Kicker>发布之前</Kicker>
          </div>
          <div
            style={{
              ...fadeUp(frame, fps, 14, 18),
              width: 156,
              height: 156,
              borderRadius: 38,
              backgroundColor: COLORS.paper,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginTop: 28,
            }}
          >
            <Img
              src={staticFile('brand/logo.png')}
              style={{ width: 120, height: 120, objectFit: 'contain' }}
            />
          </div>
          <div
            style={{
              ...fadeUp(frame, fps, 24, 20),
              marginTop: 14,
              color: COLORS.paper,
              fontFamily: FONT,
              fontSize: 86,
              fontWeight: 700,
              letterSpacing: 6,
              lineHeight: 1.1,
            }}
          >
            衡语
          </div>
          <div
            style={{
              ...fadeUp(frame, fps, 38, 24),
              marginTop: 38,
              maxWidth: 1240,
              color: COLORS.paper,
              fontFamily: FONT,
              fontSize: 42,
              fontWeight: 400,
              lineHeight: 1.55,
              textAlign: 'center',
              letterSpacing: 1,
            }}
          >
            发布之前，让每一句表达
            <br />
            都有证据可查。
          </div>
          <div
            style={{
              ...fadeUp(frame, fps, 58, 12),
              marginTop: 30,
              width: 220,
              height: 1,
              backgroundColor: 'rgba(207,230,220,0.4)',
            }}
          />
          <div
            style={{
              ...fadeUp(frame, fps, 68, 10),
              marginTop: 22,
              color: 'rgba(245,243,236,0.58)',
              fontFamily: FONT,
              fontSize: 20,
              letterSpacing: 2,
            }}
          >
            性别议题审查 Agent · 性别伦理 × 公序良俗
          </div>
        </div>
      </SceneFade>
      <AbsoluteFill style={{ backgroundColor: '#000', opacity: blackout }} />
      <Audio src={staticFile('audio/voiceover/scene-07.wav')} volume={1.15} />
    </AbsoluteFill>
  );
};
