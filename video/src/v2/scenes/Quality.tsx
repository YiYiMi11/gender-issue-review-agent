import { AbsoluteFill, Img, interpolate, Series, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { PaperBackground } from '../../components/PaperBackground';
import { SceneFade } from '../../components/SceneFade';
import { fadeUp } from '../../lib/animation';
import { COLORS, FONT } from '../../theme';
import { ChapterTag, SectionLabel, StatCard } from '../components';

const Principle = ({
  title,
  body,
  delay,
}: {
  title: string;
  body: string;
  delay: number;
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <div
      style={{
        ...fadeUp(frame, fps, delay, 16),
        flex: 1,
        padding: '30px 30px 32px',
        borderRadius: 14,
        backgroundColor: 'rgba(251,250,245,0.96)',
        border: '1px solid rgba(22,42,39,0.08)',
      }}
    >
      <div style={{ width: 30, height: 4, borderRadius: 99, backgroundColor: COLORS.accent }} />
      <div
        style={{
          marginTop: 18,
          color: COLORS.ink,
          fontFamily: FONT,
          fontSize: 27,
          fontWeight: 700,
          lineHeight: 1.4,
        }}
      >
        {title}
      </div>
      <div
        style={{
          marginTop: 10,
          color: 'rgba(22,42,39,0.58)',
          fontFamily: FONT,
          fontSize: 19,
          lineHeight: 1.6,
        }}
      >
        {body}
      </div>
    </div>
  );
};

export const Quality = ({ duration }: { duration: number }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const closingOpacity = interpolate(frame, [1580, 1610], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.paper }}>
      <SceneFade duration={duration}>
        <Series>
          <Series.Sequence durationInFrames={660}>
            <PaperBackground />
            <div style={{ position: 'absolute', left: 96, top: 66 }}>
              <ChapterTag index="08" label="质量与边界" dark={false} />
            </div>
            <div style={{ position: 'absolute', left: 96, right: 96, top: 340 }}>
              <SectionLabel>测试与评测</SectionLabel>
              <div
                style={{
                  ...fadeUp(frame, fps, 8, 22),
                  marginTop: 16,
                  color: COLORS.ink,
                  fontFamily: FONT,
                  fontSize: 52,
                  fontWeight: 700,
                }}
              >
                43 项测试 / 可复查评测
              </div>
              <div style={{ marginTop: 50, display: 'flex', gap: 20 }}>
                <StatCard value={43} label="确定性测试" note="聚合 / 协议 / 报告 / 版本 / 工作流 / PDF" delay={16} width={378} />
                <StatCard value={45} label="人工标注样本" note="营销 / 招聘 / 公关，各 15" delay={24} width={378} />
                <StatCard value={44} label="成功返回" note="1 条失败样本留档" delay={32} width={378} color={COLORS.yellow} />
                <StatCard value={43} label="等级一致" note="精确一致率 97.73%" delay={40} width={378} color={COLORS.green} />
              </div>
            </div>
          </Series.Sequence>

          <Series.Sequence durationInFrames={200}>
            <PaperBackground />
            <div style={{ position: 'absolute', left: 96, top: 66 }}>
              <ChapterTag index="08" label="质量与边界" dark={false} />
            </div>
            <div style={{ position: 'absolute', left: 96, right: 96, top: 300 }}>
              <SectionLabel>两个关键指标</SectionLabel>
              <div
                style={{
                  ...fadeUp(frame, fps, 8, 22),
                  marginTop: 16,
                  color: COLORS.ink,
                  fontFamily: FONT,
                  fontSize: 50,
                  fontWeight: 700,
                }}
              >
                不漏高风险 / 不误报安全
              </div>
              <div style={{ marginTop: 54, display: 'flex', gap: 34 }}>
                <div
                  style={{
                    ...fadeUp(frame, fps, 22, 22),
                    flex: 1,
                    padding: '34px 38px',
                    borderRadius: 16,
                    backgroundColor: COLORS.forest,
                  }}
                >
                  <div
                    style={{
                      color: COLORS.mint,
                      fontFamily: FONT,
                      fontSize: 16,
                      fontWeight: 700,
                      letterSpacing: 2.4,
                    }}
                  >
                    高风险召回
                  </div>
                  <div
                    style={{
                      marginTop: 16,
                      color: COLORS.paper,
                      fontFamily: FONT,
                      fontSize: 88,
                      fontWeight: 700,
                      lineHeight: 1,
                    }}
                  >
                    94.44<span style={{ fontSize: 44 }}>%</span>
                  </div>
                  <div
                    style={{
                      marginTop: 18,
                      color: 'rgba(245,243,236,0.6)',
                      fontFamily: FONT,
                      fontSize: 19,
                      lineHeight: 1.6,
                    }}
                  >
                    高风险样本基本没漏。
                  </div>
                </div>
                <div
                  style={{
                    ...fadeUp(frame, fps, 36, 22),
                    flex: 1,
                    padding: '34px 38px',
                    borderRadius: 16,
                    backgroundColor: 'rgba(22,42,39,0.05)',
                    border: '1px solid rgba(22,42,39,0.08)',
                  }}
                >
                  <div
                    style={{
                      color: COLORS.accent,
                      fontFamily: FONT,
                      fontSize: 16,
                      fontWeight: 700,
                      letterSpacing: 2.4,
                    }}
                  >
                    安全文本严重误报
                  </div>
                  <div
                    style={{
                      marginTop: 16,
                      color: COLORS.ink,
                      fontFamily: FONT,
                      fontSize: 88,
                      fontWeight: 700,
                      lineHeight: 1,
                    }}
                  >
                    0
                  </div>
                  <div
                    style={{
                      marginTop: 18,
                      color: 'rgba(22,42,39,0.58)',
                      fontFamily: FONT,
                      fontSize: 19,
                      lineHeight: 1.6,
                    }}
                  >
                    安全文本零严重误报。
                  </div>
                </div>
              </div>
              <div
                style={{
                  ...fadeUp(frame, fps, 62, 16),
                  marginTop: 36,
                  color: 'rgba(22,42,39,0.52)',
                  fontFamily: FONT,
                  fontSize: 18,
                }}
              >
                漏报和误报，都会让预审失去信任。
              </div>
            </div>
          </Series.Sequence>

          <Series.Sequence durationInFrames={200}>
            <PaperBackground />
            <div style={{ position: 'absolute', left: 96, top: 66 }}>
              <ChapterTag index="08" label="质量与边界" dark={false} />
            </div>
            <div style={{ position: 'absolute', left: 96, right: 96, top: 370 }}>
              <SectionLabel>工程边界</SectionLabel>
              <div
                style={{
                  ...fadeUp(frame, fps, 8, 22),
                  marginTop: 16,
                  color: COLORS.ink,
                  fontFamily: FONT,
                  fontSize: 48,
                  fontWeight: 700,
                }}
              >
                模型判断 / 代码定确定性
              </div>
              <div style={{ marginTop: 44, display: 'flex', gap: 20 }}>
                <Principle
                  title="供应商无关"
                  body="适配器可替换 / 共用一套流程"
                  delay={16}
                />
                <Principle
                  title="确定性聚合"
                  body="取最高项 / 状态与版本由代码算"
                  delay={24}
                />
                <Principle
                  title="结果可追溯"
                  body="原文位置 / 证据 / 理由 / 置信度"
                  delay={32}
                />
              </div>
            </div>
          </Series.Sequence>

          <Series.Sequence durationInFrames={510}>
            <PaperBackground />
            <div style={{ position: 'absolute', left: 96, top: 66 }}>
              <ChapterTag index="08" label="质量与边界" dark={false} />
            </div>
            <div style={{ position: 'absolute', left: 96, right: 96, top: 380 }}>
              <SectionLabel>边界</SectionLabel>
              <div
                style={{
                  ...fadeUp(frame, fps, 8, 22),
                  marginTop: 18,
                  color: COLORS.ink,
                  fontFamily: FONT,
                  fontSize: 52,
                  fontWeight: 700,
                  lineHeight: 1.3,
                }}
              >
                预审工具 / 不替代判断
              </div>
              <div style={{ marginTop: 42, display: 'flex', gap: 18 }}>
                {[
                  ['AI 辅助预审', '仅供内部参考 / 不构成法律意见'],
                  ['人工复审', '看证据 / 填理由 / 不删风险'],
                  ['小样本评测', '45 条回归 / 非生产准确率'],
                  ['明确边界', '模型有不确定性 / 最终由人判断'],
                ].map(([title, body], index) => (
                  <div
                    key={title}
                    style={{
                      ...fadeUp(frame, fps, 20 + index * 8, 14),
                      flex: 1,
                      padding: '22px 20px',
                      borderRadius: 12,
                      borderTop: '2px solid rgba(20,108,96,0.28)',
                      backgroundColor: 'rgba(251,250,245,0.9)',
                    }}
                  >
                    <div
                      style={{
                        color: COLORS.ink,
                        fontFamily: FONT,
                        fontSize: 21,
                        fontWeight: 700,
                      }}
                    >
                      {title}
                    </div>
                    <div
                      style={{
                        marginTop: 8,
                        color: 'rgba(22,42,39,0.55)',
                        fontFamily: FONT,
                        fontSize: 16,
                        lineHeight: 1.6,
                      }}
                    >
                      {body}
                    </div>
                  </div>
                ))}
              </div>
              <div
                style={{
                  ...fadeUp(frame, fps, 60, 16),
                  marginTop: 40,
                  color: 'rgba(22,42,39,0.52)',
                  fontFamily: FONT,
                  fontSize: 19,
                  lineHeight: 1.6,
                }}
              >
                工具让人看见风险，决定由人做。
              </div>
            </div>
          </Series.Sequence>

          <Series.Sequence durationInFrames={170}>
            <AbsoluteFill style={{ backgroundColor: COLORS.forest }}>
              <PaperBackground dark />
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  opacity: closingOpacity,
                }}
              >
                <div
                  style={{
                    ...fadeUp(frame, fps, 1530, 22),
                    width: 160,
                    height: 160,
                    borderRadius: 38,
                    backgroundColor: COLORS.paper,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Img
                    src={staticFile('brand/logo.png')}
                    style={{ width: 128, height: 128, objectFit: 'contain' }}
                  />
                </div>
                <div
                  style={{
                    ...fadeUp(frame, fps, 1542, 22),
                    marginTop: 28,
                    color: COLORS.paper,
                    fontFamily: FONT,
                    fontSize: 78,
                    fontWeight: 700,
                    letterSpacing: 8,
                  }}
                >
                  衡语
                </div>
                <div
                  style={{
                    ...fadeUp(frame, fps, 1556, 18),
                    marginTop: 18,
                    color: 'rgba(245,243,236,0.7)',
                    fontFamily: FONT,
                    fontSize: 32,
                    letterSpacing: 2,
                  }}
                >
                  发布之前，让每一句表达都有证据可查
                </div>
                <div
                  style={{
                    ...fadeUp(frame, fps, 1572, 16),
                    marginTop: 34,
                    color: 'rgba(245,243,236,0.42)',
                    fontFamily: FONT,
                    fontSize: 18,
                    letterSpacing: 2.4,
                  }}
                >
                  性别伦理 × 公序良俗 · 双维度预审
                </div>
              </div>
            </AbsoluteFill>
          </Series.Sequence>
        </Series>
      </SceneFade>
    </AbsoluteFill>
  );
};
