import { AbsoluteFill, Img, Series, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { PaperBackground } from '../../components/PaperBackground';
import { SceneFade } from '../../components/SceneFade';
import { fadeUp } from '../../lib/animation';
import { COLORS, FONT } from '../../theme';
import { ChapterTag, LowerThird, SectionLabel, Spotlight } from '../components';

const PdfNote = ({
  label,
  title,
  body,
  delay,
}: {
  label: string;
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
        position: 'absolute',
        right: 24,
        top: 190,
        width: 300,
        padding: '18px 18px 20px',
        borderRadius: 12,
        backgroundColor: 'rgba(251,250,245,0.97)',
        border: '1px solid rgba(22,42,39,0.1)',
        boxShadow: '0 16px 36px rgba(0,0,0,0.16)',
      }}
    >
      <SectionLabel>{label}</SectionLabel>
      <div
        style={{
          marginTop: 10,
          color: COLORS.ink,
          fontFamily: FONT,
          fontSize: 21,
          fontWeight: 700,
          lineHeight: 1.4,
        }}
      >
        {title}
      </div>
      <div
        style={{
          marginTop: 8,
          color: 'rgba(22,42,39,0.56)',
          fontFamily: FONT,
          fontSize: 15,
          lineHeight: 1.6,
        }}
      >
        {body}
      </div>
    </div>
  );
};

const PrivacyCard = ({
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
        ...fadeUp(frame, fps, delay, 18),
        flex: 1,
        padding: '30px 30px 32px',
        borderRadius: 14,
        backgroundColor: 'rgba(251,250,245,0.96)',
        border: '1px solid rgba(22,42,39,0.08)',
        boxShadow: '0 14px 32px rgba(0,0,0,0.07)',
      }}
    >
      <div style={{ width: 34, height: 4, borderRadius: 99, backgroundColor: COLORS.accent }} />
      <div
        style={{
          marginTop: 18,
          color: COLORS.ink,
          fontFamily: FONT,
          fontSize: 28,
          fontWeight: 700,
        }}
      >
        {title}
      </div>
      <div
        style={{
          marginTop: 10,
          color: 'rgba(22,42,39,0.6)',
          fontFamily: FONT,
          fontSize: 20,
          lineHeight: 1.6,
        }}
      >
        {body}
      </div>
    </div>
  );
};

export const Archive = ({ duration }: { duration: number }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.forest }}>
      <SceneFade duration={duration}>
        <Series>
          <Series.Sequence durationInFrames={310}>
            <AbsoluteFill>
              <Img
                src={staticFile('stills/pdf-title.jpg')}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
              <div style={{ position: 'absolute', left: 56, top: 54 }}>
                <ChapterTag index="06" label="归档与协作" />
              </div>
              <Spotlight x={430} y={196} width={1010} height={192} delay={8} />
              <PdfNote
                label="PDF 报告"
                title="只读已保存结果"
                body="不调模型 / 不改状态 / 完整留档"
                delay={8}
              />
            </AbsoluteFill>
          </Series.Sequence>

          <Series.Sequence durationInFrames={358}>
            <AbsoluteFill>
              <Img
                src={staticFile('stills/pdf-content.jpg')}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
              <div style={{ position: 'absolute', left: 56, top: 54 }}>
                <ChapterTag index="06" label="归档与协作" />
              </div>
              <Spotlight x={420} y={338} width={1050} height={268} delay={6} />
              <PdfNote
                label="报告里有什么"
                title="原文 · 结论 · 证据 · 修改记录"
                body="问题定位 / 规则来源 / 置信度 / 改写"
                delay={6}
              />
            </AbsoluteFill>
          </Series.Sequence>

          <Series.Sequence durationInFrames={284}>
            <AbsoluteFill style={{ backgroundColor: COLORS.forest }}>
              <PaperBackground dark />
              <div style={{ position: 'absolute', left: 56, top: 54 }}>
                <ChapterTag index="06" label="归档与协作" />
              </div>
              <div style={{ position: 'absolute', left: 96, right: 96, top: 210 }}>
                <SectionLabel dark>角色分离</SectionLabel>
                <div
                  style={{
                    ...fadeUp(frame, fps, 8, 18),
                    marginTop: 14,
                    color: COLORS.paper,
                    fontFamily: FONT,
                    fontSize: 46,
                    fontWeight: 700,
                  }}
                >
                  编辑改稿 / 复审放行
                </div>
                <div style={{ marginTop: 36, display: 'flex', gap: 22 }}>
                  {[
                    ['内容编辑', '改稿 / 采纳 / 复检 / 提交复审'],
                    ['复审员', '看证据 / 核理由 / 放行'],
                  ].map(([title, body], index) => (
                    <div
                      key={title}
                      style={{
                        ...fadeUp(frame, fps, 16 + index * 10, 16),
                        flex: 1,
                        padding: '24px 26px',
                        borderRadius: 14,
                        backgroundColor: 'rgba(245,243,236,0.055)',
                        border: '1px solid rgba(207,230,220,0.2)',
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
                        {title}
                      </div>
                      <div
                        style={{
                          marginTop: 12,
                          color: 'rgba(245,243,236,0.72)',
                          fontFamily: FONT,
                          fontSize: 22,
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
                    ...fadeUp(frame, fps, 36, 16),
                    marginTop: 34,
                    padding: '20px 24px',
                    borderRadius: 12,
                    backgroundColor: 'rgba(207,230,220,0.08)',
                    border: '1px solid rgba(207,230,220,0.16)',
                    color: 'rgba(245,243,236,0.72)',
                    fontFamily: FONT,
                    fontSize: 21,
                    lineHeight: 1.6,
                  }}
                >
                  编辑不能直接放行。复审必须填理由。放行保留原始风险，写入审计。
                </div>
              </div>
            </AbsoluteFill>
          </Series.Sequence>

          <Series.Sequence durationInFrames={156}>
            <AbsoluteFill>
              <Img
                src={staticFile('stills/release.jpg')}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
              <div style={{ position: 'absolute', left: 56, top: 54 }}>
                <ChapterTag index="06" label="归档与协作" />
              </div>
              <div
                style={{
                  position: 'absolute',
                  left: 460,
                  top: 470,
                  width: 1350,
                  height: 106,
                  display: 'flex',
                  alignItems: 'center',
                  padding: '0 18px',
                  borderRadius: 8,
                  backgroundColor: '#f9f8f3',
                  color: COLORS.ink,
                  fontFamily: FONT,
                  fontSize: 21,
                  lineHeight: 1.6,
                }}
              >
                已核对活动语境，原文为角色引语。保留原文，完成人工复核并记录理由。
              </div>
              <LowerThird
                label="人工复审"
                title="复审员填理由后放行"
                body="原始风险不删除 / 操作写入审计"
                delay={12}
                width={560}
                position="top-right"
              />
            </AbsoluteFill>
          </Series.Sequence>

          <Series.Sequence durationInFrames={78}>
            <AbsoluteFill>
              <Img
                src={staticFile('stills/audit.jpg')}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
              <div style={{ position: 'absolute', left: 56, top: 54 }}>
                <ChapterTag index="06" label="归档与协作" />
              </div>
              <Spotlight x={288} y={486} width={1546} height={540} delay={6} />
              <LowerThird
                label="审计"
                title="谁 · 何时 · 做了什么"
                body="初审 / 采纳 / 复检 / 通过 / 放行"
                delay={12}
                width={520}
                position="top-right"
              />
            </AbsoluteFill>
          </Series.Sequence>

          <Series.Sequence durationInFrames={114}>
            <PaperBackground />
            <div style={{ position: 'absolute', left: 96, top: 66 }}>
              <ChapterTag index="06" label="归档与协作" dark={false} />
            </div>
            <div style={{ position: 'absolute', left: 96, right: 96, top: 380 }}>
              <SectionLabel>数据与隐私</SectionLabel>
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
                记录在本地 / 密钥不落盘
              </div>
              <div style={{ marginTop: 44, display: 'flex', gap: 20 }}>
                <PrivacyCard title="本地 SQLite" body="任务 / 版本 / 结果 / 事件" delay={16} />
                <PrivacyCard title="Key 只在当前会话" body="不写文件 / 不进数据库 / 关页即清" delay={24} />
                <PrivacyCard title="PDF 只读" body="只读结果 / 不调模型 / 不改状态" delay={32} />
              </div>
            </div>
          </Series.Sequence>
        </Series>
      </SceneFade>
    </AbsoluteFill>
  );
};
