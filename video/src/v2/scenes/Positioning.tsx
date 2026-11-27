import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { Kicker } from '../../components/Kicker';
import { PaperBackground } from '../../components/PaperBackground';
import { SceneFade } from '../../components/SceneFade';
import { fadeUp } from '../../lib/animation';
import { COLORS, FONT } from '../../theme';
import { ChapterTag, RiskPill, SectionLabel } from '../components';

const dimensions = [
  {
    index: '维度一',
    title: '性别伦理',
    body: '刻板印象 / 无意识偏见 / 对立归因',
  },
  {
    index: '维度二',
    title: '公序良俗',
    body: '法律 / 公共秩序 / 善良风俗',
  },
];

const levels = [
  { label: '绿色', action: '通过', color: COLORS.green },
  { label: '黄色', action: '建议复审', color: COLORS.yellow },
  { label: '橙色', action: '必须修改', color: COLORS.orange },
  { label: '红色', action: '工作台内拦截', color: COLORS.red },
];

const contrasts = [
  ['敏感词表', '只看词'],
  ['单一模型', '一个等级'],
  ['自动替换', '改动不可见'],
];

export const Positioning = ({ duration }: { duration: number }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const brandOpacity = interpolate(frame, [0, 15, 120, 150], [0, 1, 1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const dimensionOpacity = interpolate(frame, [140, 170, 740, 770], [0, 1, 1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const levelOpacity = interpolate(frame, [770, 800, 1190, 1225], [0, 1, 1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const contrastOpacity = interpolate(frame, [1190, 1225, 1435, 1465], [0, 1, 1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const mapOpacity = interpolate(frame, [1440, 1475], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const mapScale = interpolate(frame, [1440, 1750], [1, 1.03], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.forest }}>
      <PaperBackground dark />
      <SceneFade duration={duration}>
        <div style={{ position: 'absolute', left: 96, top: 66 }}>
          <ChapterTag index="02" label="产品定位" />
        </div>

        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            opacity: brandOpacity,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 54 }}>
            <div
              style={{
                ...fadeUp(frame, fps, 8, 22),
                width: 176,
                height: 176,
                borderRadius: 42,
                backgroundColor: COLORS.paper,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 30px 70px rgba(0,0,0,0.28)',
              }}
            >
              <Img
                src={staticFile('brand/logo.png')}
                style={{ width: 140, height: 140, objectFit: 'contain' }}
              />
            </div>
            <div>
              <div style={{ ...fadeUp(frame, fps, 18, 18) }}>
                <Kicker>发布前内容预审 Agent</Kicker>
              </div>
              <div
                style={{
                  ...fadeUp(frame, fps, 24, 26),
                  marginTop: 12,
                  color: COLORS.paper,
                  fontFamily: FONT,
                  fontSize: 108,
                  fontWeight: 700,
                  lineHeight: 1,
                  letterSpacing: 6,
                }}
              >
                衡语
              </div>
              <div
                style={{
                  ...fadeUp(frame, fps, 38, 18),
                  marginTop: 18,
                  color: 'rgba(245,243,236,0.66)',
                  fontFamily: FONT,
                  fontSize: 28,
                  letterSpacing: 1.4,
                }}
              >
                发布之前，让每一句表达都有证据可查
              </div>
            </div>
          </div>
        </div>

        <div
          style={{
            position: 'absolute',
            left: 140,
            right: 140,
            top: 210,
            opacity: dimensionOpacity,
          }}
        >
          <SectionLabel dark>双维度独立判断</SectionLabel>
          <div
            style={{
              ...fadeUp(frame, fps, 130, 22),
              marginTop: 18,
              color: COLORS.paper,
              fontFamily: FONT,
              fontSize: 54,
              fontWeight: 700,
              lineHeight: 1.2,
            }}
          >
            两个维度，各自给等级
          </div>
          <div style={{ marginTop: 50, display: 'flex', gap: 28 }}>
            {dimensions.map((item, index) => (
              <div
                key={item.title}
                style={{
                  ...fadeUp(frame, fps, 150 + index * 14, 24),
                  flex: 1,
                  padding: '34px 38px 38px',
                  borderRadius: 16,
                  backgroundColor: 'rgba(245,243,236,0.055)',
                  border: '1px solid rgba(207,230,220,0.2)',
                }}
              >
                <div
                  style={{
                    color: COLORS.mint,
                    fontFamily: FONT,
                    fontSize: 15,
                    fontWeight: 700,
                    letterSpacing: 2.6,
                  }}
                >
                  {item.index}
                </div>
                <div
                  style={{
                    marginTop: 14,
                    color: COLORS.paper,
                    fontFamily: FONT,
                    fontSize: 48,
                    fontWeight: 700,
                  }}
                >
                  {item.title}
                </div>
                <div
                  style={{
                    marginTop: 16,
                    color: 'rgba(245,243,236,0.64)',
                    fontFamily: FONT,
                    fontSize: 22,
                    lineHeight: 1.65,
                  }}
                >
                  {item.body}
                </div>
              </div>
            ))}
          </div>
          <div
            style={{
              ...fadeUp(frame, fps, 470, 16),
              marginTop: 38,
              padding: '20px 28px',
              borderRadius: 12,
              backgroundColor: 'rgba(207,230,220,0.08)',
              color: 'rgba(245,243,236,0.78)',
              fontFamily: FONT,
              fontSize: 26,
              lineHeight: 1.5,
            }}
          >
            最终等级取更高项；绿色不抵消黄色或红色。
          </div>
        </div>

        <div
          style={{
            position: 'absolute',
            left: 140,
            right: 140,
            top: 230,
            opacity: levelOpacity,
          }}
        >
          <SectionLabel dark>四级风险 / 四种动作</SectionLabel>
          <div
            style={{
              ...fadeUp(frame, fps, 780, 22),
              marginTop: 18,
              color: COLORS.paper,
              fontFamily: FONT,
              fontSize: 54,
              fontWeight: 700,
            }}
          >
            风险 ≠ 违法
          </div>
          <div style={{ marginTop: 56, display: 'flex', gap: 20 }}>
            {levels.map((level, index) => (
              <div
                key={level.label}
                style={{
                  ...fadeUp(frame, fps, 590 + index * 8, 18),
                  flex: 1,
                  padding: '28px 24px 26px',
                  borderRadius: 14,
                  backgroundColor: 'rgba(245,243,236,0.055)',
                  border: '1px solid rgba(207,230,220,0.18)',
                }}
              >
                <div
                  style={{
                    width: 46,
                    height: 6,
                    borderRadius: 99,
                    backgroundColor: level.color,
                  }}
                />
                <div
                  style={{
                    marginTop: 20,
                    color: COLORS.paper,
                    fontFamily: FONT,
                    fontSize: 36,
                    fontWeight: 700,
                  }}
                >
                  {level.label}
                </div>
                <div
                  style={{
                    marginTop: 10,
                    color: 'rgba(245,243,236,0.6)',
                    fontFamily: FONT,
                    fontSize: 20,
                  }}
                >
                  {level.action}
                </div>
              </div>
            ))}
          </div>
          <div style={{ marginTop: 44, display: 'flex', gap: 14 }}>
            <RiskPill color={COLORS.yellow} label="黄色" action="确认风险后继续" dark />
            <RiskPill color={COLORS.orange} label="橙色" action="必须修改并复检" dark />
            <RiskPill color={COLORS.red} label="红色" action="修改复检 / 人工复审" dark />
          </div>
        </div>

        <div
          style={{
            position: 'absolute',
            left: 140,
            right: 140,
            top: 220,
            opacity: contrastOpacity,
          }}
        >
          <SectionLabel dark>对比敏感词工具</SectionLabel>
          <div
            style={{
              ...fadeUp(frame, fps, 1185, 22),
              marginTop: 18,
              color: COLORS.paper,
              fontFamily: FONT,
              fontSize: 58,
              fontWeight: 700,
              lineHeight: 1.2,
            }}
          >
            读语境 / 给动作
          </div>
          <div style={{ marginTop: 50, display: 'flex', gap: 80 }}>
            <div style={{ flex: 1 }}>
              <div
                style={{
                  color: 'rgba(245,243,236,0.42)',
                  fontFamily: FONT,
                  fontSize: 16,
                  fontWeight: 700,
                  letterSpacing: 2.4,
                }}
              >
                传统做法
              </div>
              <div style={{ marginTop: 22 }}>
                {contrasts.map(([title, note], index) => (
                  <div
                    key={title}
                    style={{
                      ...fadeUp(frame, fps, 1200 + index * 6, 12),
                      padding: '18px 0',
                      borderTop: '1px solid rgba(207,230,220,0.14)',
                    }}
                  >
                    <div
                      style={{
                        color: 'rgba(245,243,236,0.62)',
                        fontFamily: FONT,
                        fontSize: 24,
                        fontWeight: 600,
                      }}
                    >
                      {title}
                    </div>
                    <div
                      style={{
                        marginTop: 6,
                        color: 'rgba(245,243,236,0.38)',
                        fontFamily: FONT,
                        fontSize: 18,
                      }}
                    >
                      {note}
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div style={{ flex: 1 }}>
              <div
                style={{
                  color: COLORS.mint,
                  fontFamily: FONT,
                  fontSize: 16,
                  fontWeight: 700,
                  letterSpacing: 2.4,
                }}
              >
                衡语
              </div>
              <div style={{ marginTop: 22 }}>
                {[
                  ['场景 × 平台 × 原文', '同一句话分开判断'],
                  ['双维度 / 四级动作', '改或复审，动作明确'],
                  ['证据 / 改写 / 复检', '回到原文和版本'],
                ].map(([title, note], index) => (
                  <div
                    key={title}
                    style={{
                      ...fadeUp(frame, fps, 1225 + index * 6, 12),
                      padding: '18px 0',
                      borderTop: '1px solid rgba(207,230,220,0.2)',
                    }}
                  >
                    <div
                      style={{
                        color: COLORS.paper,
                        fontFamily: FONT,
                        fontSize: 24,
                        fontWeight: 700,
                      }}
                    >
                      {title}
                    </div>
                    <div
                      style={{
                        marginTop: 6,
                        color: 'rgba(245,243,236,0.56)',
                        fontFamily: FONT,
                        fontSize: 18,
                      }}
                    >
                      {note}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <AbsoluteFill style={{ opacity: mapOpacity, backgroundColor: COLORS.paper }}>
          <div
            style={{
              position: 'absolute',
              left: 240,
              top: 16,
              display: 'flex',
              alignItems: 'baseline',
              gap: 16,
            }}
          >
            <SectionLabel>全流程总览</SectionLabel>
            <span
              style={{
                color: 'rgba(22,42,39,0.5)',
                fontFamily: FONT,
                fontSize: 17,
                letterSpacing: 0.4,
              }}
            >
              上：使用流程 / 下：系统工作流
            </span>
          </div>
          <div
            style={{
              position: 'absolute',
              left: 240,
              top: 64,
              width: 1440,
              height: 960,
              borderRadius: 14,
              overflow: 'hidden',
              transform: `scale(${mapScale})`,
              transformOrigin: 'center center',
              boxShadow: '0 30px 80px rgba(0,0,0,0.18)',
              border: '1px solid rgba(22,42,39,0.08)',
            }}
          >
            <Img
              src={staticFile('stills/flowchart.png')}
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          </div>
        </AbsoluteFill>
      </SceneFade>
    </AbsoluteFill>
  );
};
