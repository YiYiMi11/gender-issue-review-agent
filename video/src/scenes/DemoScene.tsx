import {
  AbsoluteFill,
  Audio,
  Img,
  interpolate,
  OffthreadVideo,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { Kicker } from '../components/Kicker';
import { PaperBackground } from '../components/PaperBackground';
import { SceneFade } from '../components/SceneFade';
import { fadeUp } from '../lib/animation';
import { COLORS, FONT } from '../theme';

export const DemoScene = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const videoOpacity = interpolate(frame, [54, 72], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const stillOpacity = interpolate(frame, [54, 72], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const stillScale = interpolate(frame, [72, 354], [1.02, 1.06], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.forest }}>
      <PaperBackground dark />
      <SceneFade duration={354}>
        <div
          style={{
            height: '100%',
            padding: '44px 140px 126px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
          }}
        >
          <div style={{ width: 1280 }}>
            <div style={{ ...fadeUp(frame, fps, 6, 14) }}>
              <Kicker>工作台演示</Kicker>
            </div>
            <div
              style={{
                ...fadeUp(frame, fps, 18, 24),
                marginTop: 18,
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-end',
              }}
            >
              <div
                style={{
                  color: COLORS.paper,
                  fontFamily: FONT,
                  fontSize: 54,
                  fontWeight: 700,
                  lineHeight: 1.2,
                  letterSpacing: -0.5,
                }}
              >
                把判断，放回原文。
              </div>
              <div
                style={{
                  color: 'rgba(245,243,236,0.56)',
                  fontFamily: FONT,
                  fontSize: 19,
                  letterSpacing: 1.4,
                }}
              >
                真实审查工作台
              </div>
            </div>
          </div>

          <div
            style={{
              ...fadeUp(frame, fps, 30, 26),
              position: 'relative',
              width: 1280,
              marginTop: 26,
              borderRadius: 14,
              border: '1px solid rgba(207,230,220,0.22)',
              backgroundColor: 'rgba(245,243,236,0.04)',
              boxShadow: '0 30px 80px rgba(0,0,0,0.32)',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                height: 42,
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                padding: '0 18px',
                backgroundColor: 'rgba(6,24,21,0.92)',
                borderBottom: '1px solid rgba(207,230,220,0.12)',
              }}
            >
              <span style={{ width: 8, height: 8, borderRadius: 99, backgroundColor: '#c98b72' }} />
              <span style={{ width: 8, height: 8, borderRadius: 99, backgroundColor: '#c4a96a' }} />
              <span style={{ width: 8, height: 8, borderRadius: 99, backgroundColor: '#6f9f8d' }} />
              <span
                style={{
                  marginLeft: 14,
                  color: 'rgba(245,243,236,0.48)',
                  fontFamily: FONT,
                  fontSize: 13,
                  letterSpacing: 1.2,
                }}
              >
                workbench.html
              </span>
            </div>
            <div style={{ position: 'relative', width: 1280, height: 720, overflow: 'hidden' }}>
              <OffthreadVideo
                src={staticFile('recording/workbench-demo.webm')}
                startFrom={0}
                endAt={150}
                muted
                style={{
                  position: 'absolute',
                  inset: 0,
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  opacity: videoOpacity,
                }}
              />
              <Img
                src={staticFile('screenshots/workbench-report.png')}
                style={{
                  position: 'absolute',
                  inset: 0,
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  opacity: stillOpacity,
                  transform: `scale(${stillScale})`,
                }}
              />
              <div
                style={{
                  position: 'absolute',
                  right: 26,
                  top: 22,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  padding: '12px 18px',
                  borderRadius: 10,
                  backgroundColor: 'rgba(251,250,245,0.96)',
                  boxShadow: '0 12px 30px rgba(0,0,0,0.22)',
                  color: COLORS.ink,
                  fontFamily: FONT,
                  fontSize: 18,
                  fontWeight: 700,
                }}
              >
                <span style={{ width: 9, height: 9, borderRadius: 99, backgroundColor: COLORS.yellow }} />
                黄色 · 建议复审
              </div>
              <div
                style={{
                  position: 'absolute',
                  left: 30,
                  bottom: 30,
                  width: 440,
                  padding: '16px 20px',
                  borderRadius: 10,
                  backgroundColor: 'rgba(251,250,245,0.97)',
                  boxShadow: '0 12px 30px rgba(0,0,0,0.22)',
                  opacity: interpolate(frame, [58, 74], [0, 1], {
                    extrapolateLeft: 'clamp',
                    extrapolateRight: 'clamp',
                  }),
                }}
              >
                <div
                  style={{
                    color: COLORS.accent,
                    fontFamily: FONT,
                    fontSize: 13,
                    fontWeight: 700,
                    letterSpacing: 2,
                  }}
                >
                  风险证据
                </div>
                <div
                  style={{
                    marginTop: 8,
                    color: COLORS.ink,
                    fontFamily: FONT,
                    fontSize: 25,
                    fontWeight: 700,
                    lineHeight: 1.35,
                  }}
                >
                  「妈妈，您先用。」
                </div>
                <div style={{ marginTop: 10, display: 'flex', gap: 8 }}>
                  <span
                    style={{
                      padding: '4px 9px',
                      borderRadius: 99,
                      backgroundColor: 'rgba(128,99,16,0.12)',
                      color: COLORS.yellow,
                      fontFamily: FONT,
                      fontSize: 13,
                      fontWeight: 700,
                    }}
                  >
                    性别伦理风险
                  </span>
                  <span
                    style={{
                      padding: '4px 9px',
                      borderRadius: 99,
                      backgroundColor: 'rgba(22,42,39,0.06)',
                      color: 'rgba(22,42,39,0.62)',
                      fontFamily: FONT,
                      fontSize: 13,
                    }}
                  >
                    置信度 高
                  </span>
                </div>
              </div>
            </div>
          </div>

        </div>
      </SceneFade>
      <Audio src={staticFile('audio/voiceover/scene-04.wav')} volume={1.15} />
    </AbsoluteFill>
  );
};
