import { AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { CountUp } from '../components/CountUp';
import { Kicker } from '../components/Kicker';
import { Metric } from '../components/Metric';
import { PaperBackground } from '../components/PaperBackground';
import { SceneFade } from '../components/SceneFade';
import { fadeUp } from '../lib/animation';
import { COLORS, FONT } from '../theme';

const levels = [
  { label: '绿色', action: '通过', note: '未发现需处理风险', color: COLORS.green },
  { label: '黄色', action: '建议复审', note: '语境不确定或轻度争议', color: COLORS.yellow },
  { label: '橙色', action: '必须修改', note: '明显高风险表达', color: COLORS.orange },
  { label: '红色', action: '工作台内拦截', note: '有直接文本证据的清晰红线', color: COLORS.red },
];

export const TrustScene = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.forest }}>
      <PaperBackground dark />
      <SceneFade duration={395}>
        <div
          style={{
            height: '100%',
            padding: '58px 140px 128px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
          }}
        >
          <div>
            <div style={{ ...fadeUp(frame, fps, 6, 14) }}>
              <Kicker>证据与质量</Kicker>
            </div>
            <div
              style={{
                ...fadeUp(frame, fps, 18, 26),
                marginTop: 18,
                color: COLORS.paper,
                fontFamily: FONT,
                fontSize: 58,
                fontWeight: 700,
                lineHeight: 1.2,
                letterSpacing: -0.5,
              }}
            >
              不是一句 AI 说可以。
            </div>
          </div>

          <div style={{ display: 'flex', gap: 18 }}>
            {levels.map((level, index) => (
              <div
                key={level.label}
                style={{
                  ...fadeUp(frame, fps, 38 + index * 12, 20),
                  flex: 1,
                  border: '1px solid rgba(207,230,220,0.2)',
                  borderRadius: 12,
                  padding: '22px 24px',
                  backgroundColor: 'rgba(245,243,236,0.04)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span style={{ width: 9, height: 9, borderRadius: 99, backgroundColor: level.color }} />
                  <span
                    style={{
                      color: 'rgba(245,243,236,0.58)',
                      fontFamily: FONT,
                      fontSize: 16,
                      letterSpacing: 1.4,
                    }}
                  >
                    {level.label}
                  </span>
                </div>
                <div
                  style={{
                    marginTop: 12,
                    color: COLORS.paper,
                    fontFamily: FONT,
                    fontSize: 28,
                    fontWeight: 700,
                    lineHeight: 1.3,
                  }}
                >
                  {level.action}
                </div>
                <div
                  style={{
                    marginTop: 6,
                    color: 'rgba(245,243,236,0.5)',
                    fontFamily: FONT,
                    fontSize: 16,
                    lineHeight: 1.45,
                  }}
                >
                  {level.note}
                </div>
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', gap: 18 }}>
            <div style={{ flex: 1, ...fadeUp(frame, fps, 78, 16) }}>
              <Metric
                dark
                value={<CountUp to={31} start={80} end={128} />}
                label="项确定性测试"
                accent={COLORS.mint}
              />
            </div>
            <div style={{ flex: 1, ...fadeUp(frame, fps, 88, 16) }}>
              <Metric
                dark
                value={<CountUp to={45} start={90} end={138} />}
                label="条人工标注样本"
                accent={COLORS.mint}
              />
            </div>
            <div style={{ flex: 1, ...fadeUp(frame, fps, 98, 16) }}>
              <Metric
                dark
                value={<CountUp to={94.44} start={100} end={158} decimals={2} suffix="%" />}
                label="高风险召回"
                accent={COLORS.mint}
              />
            </div>
            <div style={{ flex: 1, ...fadeUp(frame, fps, 108, 16) }}>
              <Metric
                dark
                value={<CountUp to={0} start={108} end={150} />}
                label="安全文本严重误报"
                accent={COLORS.mint}
              />
            </div>
          </div>

          <div
            style={{
              ...fadeUp(frame, fps, 122, 10),
              color: 'rgba(245,243,236,0.42)',
              fontFamily: FONT,
              fontSize: 16,
              letterSpacing: 0.6,
            }}
          >
            45 条小样本评测，不代表生产级准确率。AI 辅助预审，不构成正式法律意见。
          </div>
        </div>
      </SceneFade>
      <Audio src={staticFile('audio/voiceover/scene-06.wav')} volume={1.15} />
    </AbsoluteFill>
  );
};
