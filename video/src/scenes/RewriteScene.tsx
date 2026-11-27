import {
  AbsoluteFill,
  Audio,
  Img,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { CountUp } from '../components/CountUp';
import { Kicker } from '../components/Kicker';
import { Metric } from '../components/Metric';
import { PaperBackground } from '../components/PaperBackground';
import { SceneFade } from '../components/SceneFade';
import { fadeUp } from '../lib/animation';
import { COLORS, FONT } from '../theme';

export const RewriteScene = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const zoom = interpolate(frame, [0, 404], [1.02, 1.055], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.paper }}>
      <PaperBackground />
      <SceneFade duration={404}>
        <div
          style={{
            height: '100%',
            padding: '64px 140px 122px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
          }}
        >
          <div>
            <div style={{ ...fadeUp(frame, fps, 6, 14) }}>
              <Kicker dark={false}>修改后复检</Kicker>
            </div>
            <div
              style={{
                ...fadeUp(frame, fps, 18, 26),
                marginTop: 22,
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-end',
              }}
            >
              <div
                style={{
                  color: COLORS.ink,
                  fontFamily: FONT,
                  fontSize: 58,
                  fontWeight: 700,
                  lineHeight: 1.2,
                  letterSpacing: -0.5,
                }}
              >
                变化，可以被看见。
              </div>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  padding: '10px 18px',
                  borderRadius: 99,
                  border: '1px solid rgba(22,42,39,0.16)',
                  color: 'rgba(22,42,39,0.66)',
                  fontFamily: FONT,
                  fontSize: 18,
                  letterSpacing: 1,
                }}
              >
                v1
                <span style={{ color: COLORS.accent }}>→</span>
                v2
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 30, alignItems: 'stretch' }}>
            <div
              style={{
                ...fadeUp(frame, fps, 32, 24),
                width: 1040,
                borderRadius: 14,
                overflow: 'hidden',
                border: '1px solid rgba(22,42,39,0.14)',
                backgroundColor: '#fffdf8',
                boxShadow: '0 24px 60px rgba(22,42,39,0.12)',
              }}
            >
              <div
                style={{
                  height: 38,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 7,
                  padding: '0 16px',
                  borderBottom: '1px solid rgba(22,42,39,0.08)',
                  backgroundColor: 'rgba(245,243,236,0.8)',
                }}
              >
                <span style={{ width: 7, height: 7, borderRadius: 99, backgroundColor: '#c98b72' }} />
                <span style={{ width: 7, height: 7, borderRadius: 99, backgroundColor: '#c4a96a' }} />
                <span style={{ width: 7, height: 7, borderRadius: 99, backgroundColor: '#6f9f8d' }} />
                <span
                  style={{
                    marginLeft: 12,
                    color: 'rgba(22,42,39,0.42)',
                    fontFamily: FONT,
                    fontSize: 12,
                    letterSpacing: 1,
                  }}
                >
                  review report / comparison
                </span>
              </div>
              <div style={{ width: 1040, height: 552, overflow: 'hidden' }}>
                <Img
                  src={staticFile('screenshots/workbench-comparison.png')}
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    transform: `scale(${zoom})`,
                  }}
                />
              </div>
            </div>

            <div
              style={{
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: 16,
              }}
            >
              <div style={{ ...fadeUp(frame, fps, 48, 18) }}>
                <Metric
                  value={<CountUp to={1} start={48} end={92} />}
                  label="已解决的问题"
                  accent={COLORS.green}
                />
              </div>
              <div style={{ ...fadeUp(frame, fps, 58, 18) }}>
                <Metric
                  value={<CountUp to={0} start={58} end={100} />}
                  label="仍然存在的问题"
                  accent={COLORS.ink}
                />
              </div>
              <div style={{ ...fadeUp(frame, fps, 68, 18) }}>
                <Metric
                  value={<CountUp to={1} start={68} end={110} />}
                  label="复检新增的问题"
                  accent={COLORS.orange}
                />
              </div>
              <div
                style={{
                  ...fadeUp(frame, fps, 84, 12),
                  color: 'rgba(22,42,39,0.52)',
                  fontFamily: FONT,
                  fontSize: 17,
                  lineHeight: 1.6,
                }}
              >
                报告可导出 PDF，本地留档。
              </div>
            </div>
          </div>

        </div>
      </SceneFade>
      <Audio src={staticFile('audio/voiceover/scene-05.wav')} volume={1.15} />
    </AbsoluteFill>
  );
};
