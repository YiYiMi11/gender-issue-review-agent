import { AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { Kicker } from '../components/Kicker';
import { PaperBackground } from '../components/PaperBackground';
import { SceneFade } from '../components/SceneFade';
import { fadeUp } from '../lib/animation';
import { COLORS, FONT } from '../theme';

const cards = [
  {
    number: '01',
    title: '性别刻板印象',
    body: '把照料、家务和情绪劳动，默认交给某一性别。',
    color: COLORS.accent,
  },
  {
    number: '02',
    title: '公序良俗',
    body: '可能触碰法律、公共秩序与善良风俗。',
    color: COLORS.yellow,
  },
  {
    number: '03',
    title: '品牌舆情',
    body: '不一定违法，却可能引发负面传播。',
    color: COLORS.muted,
  },
];

export const ProblemScene = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.paper }}>
      <PaperBackground />
      <SceneFade duration={352}>
        <div
          style={{
            height: '100%',
            padding: '86px 140px 122px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            gap: 56,
          }}
        >
          <div>
            <div style={{ ...fadeUp(frame, fps, 8, 16) }}>
              <Kicker dark={false}>问题不在敏感词</Kicker>
            </div>
            <div
              style={{
                ...fadeUp(frame, fps, 22, 30),
                marginTop: 30,
                color: COLORS.ink,
                fontFamily: FONT,
                fontSize: 70,
                fontWeight: 700,
                lineHeight: 1.2,
                letterSpacing: -1,
              }}
            >
              风险，常常
              <span style={{ color: COLORS.accent }}>混在一起。</span>
            </div>
            <div
              style={{
                ...fadeUp(frame, fps, 38, 22),
                marginTop: 22,
                color: 'rgba(22,42,39,0.64)',
                fontFamily: FONT,
                fontSize: 25,
                lineHeight: 1.6,
              }}
            >
              刻板印象、公共秩序、品牌舆情，常常同时出现。
            </div>
            <div
              style={{
                ...fadeUp(frame, fps, 50, 14),
                marginTop: 24,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 12,
                padding: '11px 18px',
                borderRadius: 99,
                backgroundColor: 'rgba(22,42,39,0.06)',
                color: COLORS.ink,
                fontFamily: FONT,
                fontSize: 20,
                fontWeight: 700,
              }}
            >
              敏感词替换
              <span style={{ color: COLORS.accent }}>≠</span>
              风险判断
            </div>
          </div>

          <div style={{ display: 'flex', gap: 26 }}>
            {cards.map((card, index) => (
              <div
                key={card.number}
                style={{
                  ...fadeUp(frame, fps, 52 + index * 18, 26),
                  width: 360,
                  height: 250,
                  border: '1px solid rgba(22,42,39,0.14)',
                  borderRadius: 14,
                  padding: '26px 28px',
                  backgroundColor: 'rgba(255,255,255,0.52)',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span
                    style={{
                      width: 10,
                      height: 10,
                      borderRadius: 99,
                      backgroundColor: card.color,
                    }}
                  />
                  <span
                    style={{
                      color: 'rgba(22,42,39,0.24)',
                      fontFamily: FONT,
                      fontSize: 40,
                      fontWeight: 700,
                      lineHeight: 1,
                    }}
                  >
                    {card.number}
                  </span>
                </div>
                <div>
                  <div
                    style={{
                      color: COLORS.ink,
                      fontFamily: FONT,
                      fontSize: 31,
                      fontWeight: 700,
                      lineHeight: 1.3,
                    }}
                  >
                    {card.title}
                  </div>
                  <div
                    style={{
                      marginTop: 12,
                      color: 'rgba(22,42,39,0.64)',
                      fontFamily: FONT,
                      fontSize: 21,
                      lineHeight: 1.55,
                    }}
                  >
                    {card.body}
                  </div>
                </div>
              </div>
            ))}
          </div>

        </div>
      </SceneFade>
      <Audio src={staticFile('audio/voiceover/scene-02.wav')} volume={1.15} />
    </AbsoluteFill>
  );
};
