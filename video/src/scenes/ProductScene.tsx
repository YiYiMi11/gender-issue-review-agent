import { AbsoluteFill, Audio, Img, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { Kicker } from '../components/Kicker';
import { PaperBackground } from '../components/PaperBackground';
import { SceneFade } from '../components/SceneFade';
import { fadeUp } from '../lib/animation';
import { COLORS, FONT } from '../theme';

const dimensions = [
  {
    index: '维度一',
    title: '性别伦理',
    body: '识别刻板印象、无意识偏见与对立归因。',
  },
  {
    index: '维度二',
    title: '公序良俗',
    body: '识别法律、公共秩序与善良风俗风险。',
  },
];

const levels = [
  { label: '绿色', action: '通过', color: COLORS.green },
  { label: '黄色', action: '建议复审', color: COLORS.yellow },
  { label: '橙色', action: '必须修改', color: COLORS.orange },
  { label: '红色', action: '工作台内拦截', color: COLORS.red },
];

export const ProductScene = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.forest }}>
      <PaperBackground dark />
      <SceneFade duration={414}>
        <div
          style={{
            height: '100%',
            padding: '52px 140px 190px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <div style={{ ...fadeUp(frame, fps, 6, 12) }}>
              <Kicker>双维度预审</Kicker>
            </div>
            <div
              style={{
                ...fadeUp(frame, fps, 14, 18),
                width: 124,
                height: 124,
                borderRadius: 30,
                backgroundColor: COLORS.paper,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginTop: 18,
              }}
            >
              <Img
                src={staticFile('brand/logo.png')}
                style={{ width: 96, height: 96, objectFit: 'contain' }}
              />
            </div>
            <div
              style={{
                ...fadeUp(frame, fps, 22, 26),
                color: COLORS.paper,
                fontFamily: FONT,
                fontSize: 88,
                fontWeight: 700,
                lineHeight: 1.1,
                letterSpacing: 4,
              }}
            >
              衡语
            </div>
            <div
              style={{
                ...fadeUp(frame, fps, 34, 18),
                marginTop: 12,
                color: 'rgba(245,243,236,0.7)',
                fontFamily: FONT,
                fontSize: 31,
                letterSpacing: 2,
              }}
            >
              性别议题审查 Agent
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 28 }}>
            {dimensions.map((dimension, index) => (
              <div
                key={dimension.title}
                style={{
                  ...fadeUp(frame, fps, 52 + index * 16, 26),
                  width: 560,
                  height: 184,
                  border: '1px solid rgba(207,230,220,0.24)',
                  borderRadius: 14,
                  padding: '24px 30px',
                  backgroundColor: 'rgba(245,243,236,0.045)',
                }}
              >
                <div
                  style={{
                    color: COLORS.mint,
                    fontFamily: FONT,
                    fontSize: 16,
                    fontWeight: 700,
                    letterSpacing: 2,
                  }}
                >
                  {dimension.index}
                </div>
                <div
                  style={{
                    marginTop: 10,
                    color: COLORS.paper,
                    fontFamily: FONT,
                    fontSize: 36,
                    fontWeight: 700,
                    lineHeight: 1.2,
                  }}
                >
                  {dimension.title}
                </div>
                <div
                  style={{
                    marginTop: 8,
                    color: 'rgba(245,243,236,0.66)',
                    fontFamily: FONT,
                    fontSize: 19,
                    lineHeight: 1.5,
                  }}
                >
                  {dimension.body}
                </div>
              </div>
            ))}
          </div>

          <div
            style={{
              ...fadeUp(frame, fps, 86, 18),
              display: 'flex',
              alignItems: 'center',
              gap: 18,
              color: 'rgba(245,243,236,0.82)',
              fontFamily: FONT,
              fontSize: 22,
              letterSpacing: 1,
            }}
          >
            <span>独立判断</span>
            <span style={{ color: COLORS.mint }}>·</span>
            <span>最终等级取更高的一项</span>
          </div>

          <div style={{ display: 'flex', gap: 14 }}>
            {levels.map((level, index) => (
              <div
                key={level.label}
                style={{
                  ...fadeUp(frame, fps, 102 + index * 10, 14),
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  padding: '11px 18px',
                  borderRadius: 99,
                  border: '1px solid rgba(207,230,220,0.2)',
                  backgroundColor: 'rgba(245,243,236,0.04)',
                  color: 'rgba(245,243,236,0.8)',
                  fontFamily: FONT,
                  fontSize: 18,
                }}
              >
                <span
                  style={{ width: 8, height: 8, borderRadius: 99, backgroundColor: level.color }}
                />
                {level.label}
                <span style={{ color: 'rgba(245,243,236,0.46)' }}>{level.action}</span>
              </div>
            ))}
          </div>
        </div>
      </SceneFade>
      <Audio src={staticFile('audio/voiceover/scene-03.wav')} volume={1.15} />
    </AbsoluteFill>
  );
};
