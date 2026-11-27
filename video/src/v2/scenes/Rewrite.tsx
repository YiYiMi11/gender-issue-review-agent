import { AbsoluteFill, Img, Series, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { SceneFade } from '../../components/SceneFade';
import { fadeUp } from '../../lib/animation';
import { COLORS, FONT } from '../../theme';
import { ChapterTag, Footage, LowerThird, SectionLabel, Spotlight } from '../components';

const DiffLegend = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <div
      style={{
        ...fadeUp(frame, fps, 8, 14),
        position: 'absolute',
        right: 60,
        top: 120,
        width: 360,
        padding: '20px 22px',
        borderRadius: 12,
        backgroundColor: 'rgba(14,43,38,0.92)',
        border: '1px solid rgba(207,230,220,0.22)',
      }}
    >
      <SectionLabel dark>应用后标出变化</SectionLabel>
      <div style={{ marginTop: 14, fontFamily: FONT, fontSize: 22, lineHeight: 1.6 }}>
        <div style={{ color: '#e3a09b', textDecoration: 'line-through' }}>删除</div>
        <div style={{ marginTop: 8, color: '#9ad3b9', textDecoration: 'underline' }}>新增</div>
      </div>
      <div
        style={{
          marginTop: 12,
          color: 'rgba(245,243,236,0.54)',
          fontFamily: FONT,
          fontSize: 16,
          lineHeight: 1.5,
        }}
      >
        确认后才进入复检
      </div>
    </div>
  );
};

export const Rewrite = ({ duration }: { duration: number }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.forest }}>
      <SceneFade duration={duration}>
        <Series>
          <Series.Sequence durationInFrames={250}>
            <Footage src="clips/suggest.mp4" zoom={1.08} focusX={0.56} focusY={0.6}>
              <div style={{ position: 'absolute', left: 56, top: 54 }}>
                <ChapterTag index="05" label="从建议到复检" />
              </div>
              <div
                style={{
                  ...fadeUp(frame, fps, 8, 16),
                  position: 'absolute',
                  left: 22,
                  top: 180,
                  width: 286,
                  padding: '18px 20px 20px',
                  borderRadius: 12,
                  backgroundColor: 'rgba(14,43,38,0.94)',
                  border: '1px solid rgba(207,230,220,0.2)',
                  boxShadow: '0 18px 40px rgba(0,0,0,0.2)',
                }}
              >
                <SectionLabel dark>安全改写</SectionLabel>
                <div
                  style={{
                    marginTop: 10,
                    color: COLORS.paper,
                    fontFamily: FONT,
                    fontSize: 23,
                    fontWeight: 700,
                    lineHeight: 1.35,
                  }}
                >
                  逐条采纳
                  <br />
                  不覆盖原稿
                </div>
                <div
                  style={{
                    marginTop: 8,
                    color: 'rgba(245,243,236,0.58)',
                    fontFamily: FONT,
                    fontSize: 16,
                    lineHeight: 1.55,
                  }}
                >
                  建议对应原文 / 可单独应用
                </div>
              </div>
            </Footage>
          </Series.Sequence>

          <Series.Sequence durationInFrames={120}>
            <Footage src="clips/apply.mp4" zoom={1.01}>
              <div style={{ position: 'absolute', left: 56, top: 54 }}>
                <ChapterTag index="05" label="从建议到复检" />
              </div>
              <LowerThird
                label="一步操作"
                title="应用 → 回到编辑区"
                body="滚动到顶栏 / 按钮变保存并复检"
                delay={6}
                width={720}
                position="top-left"
              />
            </Footage>
          </Series.Sequence>

          <Series.Sequence durationInFrames={150}>
            <Footage src="clips/diff.mp4" zoom={1.03}>
              <div style={{ position: 'absolute', left: 56, top: 54 }}>
                <ChapterTag index="05" label="从建议到复检" />
              </div>
              <DiffLegend />
            </Footage>
          </Series.Sequence>

          <Series.Sequence durationInFrames={190}>
            <Footage src="clips/recheck.mp4" playbackRate={1.5} zoom={1.02}>
              <div style={{ position: 'absolute', left: 56, top: 54 }}>
                <ChapterTag index="05" label="从建议到复检" />
              </div>
              <LowerThird
                label="复检"
                title="复检 = 完整重跑"
                body="双维度重来 / 新版本 / 新证据"
                delay={6}
                width={720}
                position="top-left"
              />
            </Footage>
          </Series.Sequence>

          <Series.Sequence durationInFrames={140}>
            <AbsoluteFill>
              <Img
                src={staticFile('stills/audit.jpg')}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
              <div style={{ position: 'absolute', left: 56, top: 54 }}>
                <ChapterTag index="05" label="从建议到复检" />
              </div>
              <Spotlight
                x={330}
                y={146}
                width={1464}
                height={148}
                delay={8}
              />
            </AbsoluteFill>
          </Series.Sequence>

          <Series.Sequence durationInFrames={140}>
            <AbsoluteFill>
              <Img
                src={staticFile('stills/green.jpg')}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
              <div style={{ position: 'absolute', left: 56, top: 54 }}>
                <ChapterTag index="05" label="从建议到复检" />
              </div>
              <Spotlight
                x={330}
                y={183}
                width={1464}
                height={114}
                delay={8}
              />
            </AbsoluteFill>
          </Series.Sequence>

          <Series.Sequence durationInFrames={90}>
            <AbsoluteFill>
              <Img
                src={staticFile('stills/audit.jpg')}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
              <div style={{ position: 'absolute', left: 56, top: 54 }}>
                <ChapterTag index="05" label="从建议到复检" />
              </div>
              <Spotlight x={288} y={486} width={1546} height={540} delay={6} />
            </AbsoluteFill>
          </Series.Sequence>

          <Series.Sequence durationInFrames={80}>
            <AbsoluteFill style={{ backgroundColor: COLORS.forest }}>
              <div style={{ position: 'absolute', left: 96, top: 66 }}>
                <ChapterTag index="05" label="从建议到复检" />
              </div>
              <div
                style={{
                  position: 'absolute',
                  left: 96,
                  right: 96,
                  top: 190,
                  display: 'flex',
                  gap: 28,
                }}
              >
                {[
                  { version: '版本 1', level: '黄色 · 建议复审', issues: '问题 1', color: COLORS.yellow },
                  { version: '版本 2', level: '绿色 · 安全', issues: '问题 0', color: COLORS.green },
                ].map((item, index) => (
                  <div
                    key={item.version}
                    style={{
                      ...fadeUp(frame, fps, 8 + index * 16, 22),
                      flex: 1,
                      padding: '32px 36px',
                      borderRadius: 16,
                      backgroundColor: 'rgba(245,243,236,0.055)',
                      border: '1px solid rgba(207,230,220,0.2)',
                    }}
                  >
                    <SectionLabel dark>{item.version}</SectionLabel>
                    <div
                      style={{
                        marginTop: 18,
                        color: item.color,
                        fontFamily: FONT,
                        fontSize: 40,
                        fontWeight: 700,
                      }}
                    >
                      {item.level}
                    </div>
                    <div
                      style={{
                        marginTop: 12,
                        color: 'rgba(245,243,236,0.58)',
                        fontFamily: FONT,
                        fontSize: 20,
                      }}
                    >
                      {item.issues}
                    </div>
                  </div>
                ))}
              </div>
              <div
                style={{
                  position: 'absolute',
                  left: 96,
                  right: 96,
                  top: 520,
                  display: 'flex',
                  gap: 18,
                }}
              >
                {[
                  ['已解决', '1'],
                  ['仍存在', '0'],
                  ['新增', '0'],
                ].map(([label, value], index) => (
                  <div
                    key={label}
                    style={{
                      ...fadeUp(frame, fps, 44 + index * 8, 14),
                      flex: 1,
                      padding: '24px 28px',
                      borderRadius: 14,
                      backgroundColor: 'rgba(207,230,220,0.08)',
                      border: '1px solid rgba(207,230,220,0.16)',
                    }}
                  >
                    <div
                      style={{
                        color: COLORS.paper,
                        fontFamily: FONT,
                        fontSize: 46,
                        fontWeight: 700,
                      }}
                    >
                      {value}
                    </div>
                    <div
                      style={{
                        marginTop: 6,
                        color: 'rgba(245,243,236,0.56)',
                        fontFamily: FONT,
                        fontSize: 18,
                      }}
                    >
                      {label}
                    </div>
                  </div>
                ))}
              </div>
              <div
                style={{
                  position: 'absolute',
                  left: 96,
                  right: 96,
                  bottom: 96,
                  color: 'rgba(245,243,236,0.64)',
                  fontFamily: FONT,
                  fontSize: 24,
                  lineHeight: 1.6,
                }}
              >
                旧版本不覆盖。版本、变化、操作，都可以回看。
              </div>
            </AbsoluteFill>
          </Series.Sequence>
        </Series>
      </SceneFade>
    </AbsoluteFill>
  );
};
