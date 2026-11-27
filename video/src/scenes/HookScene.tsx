import { Audio, AbsoluteFill, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { BrandMark } from '../components/BrandMark';
import { Kicker } from '../components/Kicker';
import { PaperBackground } from '../components/PaperBackground';
import { SceneFade } from '../components/SceneFade';
import { fadeUp } from '../lib/animation';
import { COLORS, FONT } from '../theme';

export const HookScene = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.forest }}>
      <PaperBackground dark />
      <div
        style={{
          position: 'absolute',
          right: -180,
          top: 70,
          width: 760,
          height: 760,
          borderRadius: '50%',
          border: '1px solid rgba(207,230,220,0.09)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          right: -40,
          top: 210,
          width: 500,
          height: 500,
          borderRadius: '50%',
          border: '1px solid rgba(207,230,220,0.06)',
        }}
      />
      <SceneFade duration={288}>
        <div
          style={{
            height: '100%',
            padding: '72px 140px 66px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'flex-start',
          }}
        >
          <BrandMark />
          <div style={{ maxWidth: 1180, marginTop: 84 }}>
            <div style={{ ...fadeUp(frame, fps, 8, 18) }}>
              <Kicker>发布前预审</Kicker>
            </div>
            <div
              style={{
                ...fadeUp(frame, fps, 22, 34),
                marginTop: 34,
                color: COLORS.paper,
                fontFamily: FONT,
                fontSize: 76,
                fontWeight: 700,
                lineHeight: 1.26,
                letterSpacing: -1,
              }}
            >
              一句看似温和的文案，
              <br />
              也可能在无意间，
              <br />
              把家务默认成
              <span
                style={{
                  display: 'inline-block',
                  margin: '0 6px',
                  padding: '0 12px 4px',
                  borderRadius: 8,
                  backgroundColor: COLORS.mint,
                  color: COLORS.forest,
                }}
              >
                妈妈
              </span>
              的责任。
            </div>
            <div
              style={{
                ...fadeUp(frame, fps, 58, 20),
                marginTop: 48,
                width: 620,
                border: '1px solid rgba(207,230,220,0.28)',
                borderRadius: 12,
                padding: '22px 28px',
                backgroundColor: 'rgba(245,243,236,0.05)',
              }}
            >
              <div
                style={{
                  color: COLORS.mint,
                  fontFamily: FONT,
                  fontSize: 15,
                  fontWeight: 700,
                  letterSpacing: 2,
                }}
              >
                营销文案原文
              </div>
              <div
                style={{
                  marginTop: 12,
                  color: 'rgba(245,243,236,0.86)',
                  fontFamily: FONT,
                  fontSize: 27,
                  lineHeight: 1.6,
                }}
              >
                妈妈，您先用。
              </div>
            </div>
          </div>
        </div>
      </SceneFade>
      <Audio src={staticFile('audio/voiceover/scene-01.wav')} volume={1.15} />
    </AbsoluteFill>
  );
};
