import { AbsoluteFill, Img, Series, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { PaperBackground } from '../../components/PaperBackground';
import { SceneFade } from '../../components/SceneFade';
import { fadeUp } from '../../lib/animation';
import { COLORS, FONT } from '../../theme';
import { ChapterTag, Footage, LowerThird, SectionLabel, Spotlight, StillZoom, TopNote } from '../components';

const EvidenceRow = ({
  label,
  note,
  color,
  delay,
}: {
  label: string;
  note: string;
  color: string;
  delay: number;
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <div
      style={{
        ...fadeUp(frame, fps, delay, 14),
        display: 'flex',
        alignItems: 'center',
        gap: 16,
        padding: '14px 0',
        borderTop: '1px solid rgba(207,230,220,0.16)',
      }}
    >
      <span style={{ width: 9, height: 9, borderRadius: 99, backgroundColor: color }} />
      <div style={{ flex: 1 }}>
        <div style={{ color: COLORS.paper, fontFamily: FONT, fontSize: 21, fontWeight: 700 }}>
          {label}
        </div>
        <div
          style={{
            marginTop: 4,
            color: 'rgba(245,243,236,0.54)',
            fontFamily: FONT,
            fontSize: 16,
            lineHeight: 1.5,
          }}
        >
          {note}
        </div>
      </div>
    </div>
  );
};

const ChapterPill = () => (
  <div
    style={{
      position: 'absolute',
      left: 56,
      top: 44,
      padding: '10px 16px',
      borderRadius: 10,
      backgroundColor: 'rgba(8,28,24,0.92)',
      border: '1px solid rgba(207,230,220,0.22)',
    }}
  >
    <ChapterTag index="04" label="一次完整审查" />
  </div>
);

const CaseTag = ({ kicker, title }: { kicker: string; title: string }) => (
  <div
    style={{
      position: 'absolute',
      left: 56,
      top: 126,
      width: 396,
      padding: '14px 20px 16px',
      borderRadius: 12,
      backgroundColor: 'rgba(8,28,24,0.95)',
      border: '1px solid rgba(207,230,220,0.24)',
    }}
  >
    <div
      style={{
        color: COLORS.mint,
        fontFamily: FONT,
        fontSize: 14,
        fontWeight: 700,
        letterSpacing: 2,
      }}
    >
      {kicker}
    </div>
    <div
      style={{
        marginTop: 7,
        color: COLORS.paper,
        fontFamily: FONT,
        fontSize: 26,
        fontWeight: 700,
        lineHeight: 1.3,
      }}
    >
      {title}
    </div>
  </div>
);

const InfoBar = ({
  items,
  title,
  delay = 0,
}: {
  items: { label: string; value: string }[];
  title: string;
  delay?: number;
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <div
      style={{
        ...fadeUp(frame, fps, delay, 12),
        position: 'absolute',
        left: 56,
        right: 56,
        bottom: 118,
        display: 'flex',
        gap: 10,
        padding: 10,
        borderRadius: 14,
        backgroundColor: '#081c18',
      }}
    >
      <div
        style={{
          width: 112,
          padding: '14px 16px',
          borderRadius: 12,
          backgroundColor: 'rgba(245,243,236,0.05)',
          border: '1px solid rgba(207,230,220,0.2)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: COLORS.mint,
          fontFamily: FONT,
          fontSize: 17,
          fontWeight: 700,
          letterSpacing: 1.6,
        }}
      >
        {title}
      </div>
      {items.map((item) => (
        <div
          key={item.label}
          style={{
            flex: 1,
            padding: '12px 18px 13px',
            borderRadius: 12,
            backgroundColor: 'rgba(245,243,236,0.05)',
            border: '1px solid rgba(207,230,220,0.2)',
          }}
        >
          <div
            style={{
              color: 'rgba(245,243,236,0.5)',
              fontFamily: FONT,
              fontSize: 15,
              letterSpacing: 1.2,
            }}
          >
            {item.label}
          </div>
          <div
            style={{
              marginTop: 5,
              color: COLORS.paper,
              fontFamily: FONT,
              fontSize: 23,
              fontWeight: 700,
            }}
          >
            {item.value}
          </div>
        </div>
      ))}
    </div>
  );
};

const OutcomeCard = ({
  level,
  color,
  action,
  note,
  delay,
}: {
  level: string;
  color: string;
  action: string;
  note: string;
  delay: number;
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <div
      style={{
        ...fadeUp(frame, fps, delay, 16),
        flex: 1,
        padding: '34px 36px 36px',
        borderRadius: 16,
        backgroundColor: 'rgba(245,243,236,0.055)',
        border: '1px solid rgba(207,230,220,0.2)',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
        <span style={{ width: 12, height: 12, borderRadius: 99, backgroundColor: color }} />
        <span style={{ color, fontFamily: FONT, fontSize: 28, fontWeight: 700 }}>{level}</span>
      </div>
      <div
        style={{
          marginTop: 20,
          color: COLORS.paper,
          fontFamily: FONT,
          fontSize: 44,
          fontWeight: 700,
          lineHeight: 1.25,
        }}
      >
        {action}
      </div>
      <div
        style={{
          marginTop: 14,
          color: 'rgba(245,243,236,0.58)',
          fontFamily: FONT,
          fontSize: 21,
          lineHeight: 1.6,
        }}
      >
        {note}
      </div>
    </div>
  );
};

export const Review = ({ duration }: { duration: number }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.forest }}>
      <SceneFade duration={duration}>
        <Series>
          <Series.Sequence durationInFrames={400}>
            <Footage src="clips/progress1.mp4">
              <div style={{ position: 'absolute', left: 56, top: 54 }}>
                <ChapterTag index="04" label="一次完整审查" />
              </div>
              <TopNote>实时模型调用</TopNote>
              <LowerThird
                label="审查中"
                title="五个阶段"
                body="解析 / 匹配 / 分析 / 聚合 / 改写"
                delay={10}
                width={760}
                position="top-left"
              />
            </Footage>
          </Series.Sequence>

          <Series.Sequence durationInFrames={336}>
            <Footage src="clips/progress2.mp4">
              <div style={{ position: 'absolute', left: 56, top: 54 }}>
                <ChapterTag index="04" label="一次完整审查" />
              </div>
              <LowerThird
                label="进度"
                title="进度 = 请求状态"
                body="结论以返回报告为准"
                delay={8}
                width={680}
                position="top-left"
              />
            </Footage>
          </Series.Sequence>

          <Series.Sequence durationInFrames={205}>
            <AbsoluteFill>
              <Img
                src={staticFile('stills/report.jpg')}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
              <div style={{ position: 'absolute', left: 56, top: 54 }}>
                <ChapterTag index="04" label="一次完整审查" />
              </div>
              <Spotlight
                x={286}
                y={568}
                width={1550}
                height={266}
                delay={8}
              />
              <LowerThird
                label="黄色"
                title="人工动作"
                body="确认后继续 / 提交复审"
                delay={80}
                width={480}
                position="top-right"
              />
            </AbsoluteFill>
          </Series.Sequence>

          <Series.Sequence durationInFrames={311}>
            <AbsoluteFill>
              <Img
                src={staticFile('stills/report.jpg')}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
              <AbsoluteFill style={{ backgroundColor: 'rgba(6,22,19,0.68)' }} />
              <div style={{ position: 'absolute', left: 56, top: 54 }}>
                <ChapterTag index="04" label="一次完整审查" />
              </div>
              <div
                style={{
                  position: 'absolute',
                  left: 120,
                  top: 180,
                  width: 820,
                  padding: '30px 34px 34px',
                  borderRadius: 16,
                  backgroundColor: 'rgba(14,43,38,0.94)',
                  border: '1px solid rgba(207,230,220,0.22)',
                }}
              >
                <SectionLabel dark>最终等级怎么来的</SectionLabel>
                <div style={{ marginTop: 22, display: 'flex', gap: 18 }}>
                  {[
                    { label: '性别伦理', level: '绿色', color: COLORS.green },
                    { label: '公序良俗', level: '黄色', color: COLORS.yellow },
                    { label: '最终等级', level: '黄色', color: COLORS.yellow },
                  ].map((item, index) => (
                    <div
                      key={item.label}
                      style={{
                        ...fadeUp(frame, fps, 8 + index * 12, 16),
                        flex: 1,
                        padding: '18px 18px 16px',
                        borderRadius: 12,
                        backgroundColor: 'rgba(245,243,236,0.05)',
                      }}
                    >
                      <div
                        style={{
                          color: 'rgba(245,243,236,0.54)',
                          fontFamily: FONT,
                          fontSize: 15,
                          letterSpacing: 1.2,
                        }}
                      >
                        {item.label}
                      </div>
                      <div
                        style={{
                          marginTop: 10,
                          color: item.color,
                          fontFamily: FONT,
                          fontSize: 30,
                          fontWeight: 700,
                        }}
                      >
                        {item.level}
                      </div>
                    </div>
                  ))}
                </div>
                <div
                  style={{
                    marginTop: 24,
                    color: 'rgba(245,243,236,0.7)',
                    fontFamily: FONT,
                    fontSize: 21,
                    lineHeight: 1.6,
                  }}
                >
                  两维独立，取更高项。
                  <br />
                  绿色不抵消黄色或红色。
                </div>
              </div>
              <div
                style={{
                  position: 'absolute',
                  right: 120,
                  top: 180,
                  width: 640,
                  padding: '30px 34px 26px',
                  borderRadius: 16,
                  backgroundColor: 'rgba(14,43,38,0.94)',
                  border: '1px solid rgba(207,230,220,0.22)',
                }}
              >
                <SectionLabel dark>证据分层</SectionLabel>
                <div style={{ marginTop: 12 }}>
                  <EvidenceRow label="明确违规" note="直接证据 + 法规对账" color={COLORS.red} delay={20} />
                  <EvidenceRow label="性别伦理风险" note="歧视 / 刻板印象 / 偏见" color={COLORS.yellow} delay={26} />
                  <EvidenceRow label="公序良俗风险" note="法律 / 秩序 / 风俗" color={COLORS.orange} delay={32} />
                  <EvidenceRow label="品牌舆情风险" note="负面传播 / 未必违法" color={COLORS.muted} delay={38} />
                  <EvidenceRow label="编辑建议" note="表达优化 / 不改等级" color={COLORS.accent} delay={44} />
                </div>
              </div>
            </AbsoluteFill>
          </Series.Sequence>

          <Series.Sequence durationInFrames={184}>
            <AbsoluteFill>
              <Img
                src={staticFile('stills/highlight.jpg')}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
              <div style={{ position: 'absolute', left: 56, top: 54 }}>
                <ChapterTag index="04" label="一次完整审查" />
              </div>
              <Spotlight
                x={336}
                y={256}
                width={1476}
                height={140}
                delay={8}
              />
            </AbsoluteFill>
          </Series.Sequence>

          <Series.Sequence durationInFrames={276}>
            <Footage src="clips/suggest.mp4" startFrom={15} zoom={1.05} focusX={0.55} focusY={0.55}>
              <div style={{ position: 'absolute', left: 56, top: 54 }}>
                <ChapterTag index="04" label="一次完整审查" />
              </div>
              <LowerThird
                label="风险证据"
                title="证据可展开"
                body="类型 / 理由 / 置信度 / 规则来源"
                delay={8}
                width={700}
                position="top-left"
              />
            </Footage>
          </Series.Sequence>

          <Series.Sequence durationInFrames={258}>
            <AbsoluteFill>
              <Img
                src={staticFile('stills/report.jpg')}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
              <div style={{ position: 'absolute', left: 56, top: 54 }}>
                <ChapterTag index="04" label="一次完整审查" />
              </div>
              <LowerThird
                label="四级动作"
                title="绿 / 黄 / 橙 / 红"
                body="通过 / 复审 / 修改 / 拦截"
                delay={12}
                width={560}
                position="top-left"
              />
            </AbsoluteFill>
          </Series.Sequence>

          <Series.Sequence durationInFrames={351}>
            <StillZoom src="stills/evidence-red-top.jpg" duration={351} from={1.02} to={1.06}>
              <AbsoluteFill
                style={{
                  background:
                    'linear-gradient(to top, rgba(6,22,19,1) 0%, rgba(6,22,19,0.92) 10%, rgba(6,22,19,0.5) 18%, rgba(6,22,19,0) 30%)',
                }}
              />
              <ChapterPill />
              <CaseTag kicker="补充案例" title="招聘内容 · 红色" />
            </StillZoom>
          </Series.Sequence>

          <Series.Sequence durationInFrames={220}>
            <StillZoom src="stills/evidence-red-1.jpg" duration={220} from={1.04} to={1.08}>
              <ChapterPill />
              <CaseTag kicker="风险证据" title="性别伦理 · 明确违规" />
              <InfoBar
                title="证据字段"
                items={[
                  { label: '证据类型', value: '明确违规' },
                  { label: '审查维度', value: '性别伦理' },
                  { label: '规则来源', value: 'R-02 / O-02' },
                  { label: '置信度', value: '高' },
                  { label: '原文位置', value: '字符 13-41' },
                ]}
              />
            </StillZoom>
          </Series.Sequence>

          <Series.Sequence durationInFrames={222}>
            <StillZoom src="stills/evidence-red-2.jpg" duration={222} from={1.04} to={1.08}>
              <AbsoluteFill
                style={{
                  background:
                    'linear-gradient(to bottom, rgba(6,22,19,0.94) 0%, rgba(6,22,19,0.55) 8%, rgba(6,22,19,0) 18%)',
                }}
              />
              <ChapterPill />
              <CaseTag kicker="同一条原文" title="公序良俗 · 第二条证据" />
              <InfoBar
                title="法规对账"
                delay={95}
                items={[
                  { label: '规则来源', value: 'R-06' },
                  { label: '法律依据', value: '妇女权益保障法' },
                  { label: '第四十三条', value: '不得限定男性或男性优先' },
                  { label: '第八十三条', value: '责令改正 / 罚款' },
                  { label: '来源状态', value: '本地已核对' },
                ]}
              />
            </StillZoom>
          </Series.Sequence>

          <Series.Sequence durationInFrames={174}>
            <PaperBackground dark />
            <div style={{ position: 'absolute', left: 56, top: 54 }}>
              <ChapterTag index="04" label="一次完整审查" />
            </div>
            <div style={{ position: 'absolute', left: 120, right: 120, top: 250 }}>
              <SectionLabel dark>结果分流</SectionLabel>
              <div
                style={{
                  ...fadeUp(frame, fps, 8, 18),
                  marginTop: 18,
                  color: COLORS.paper,
                  fontFamily: FONT,
                  fontSize: 54,
                  fontWeight: 700,
                }}
              >
                红色拦截，黄色进入改写
              </div>
              <div style={{ marginTop: 44, display: 'flex', gap: 22 }}>
                <OutcomeCard
                  level="红色"
                  color={COLORS.red}
                  action="工作台内拦截"
                  note="保留证据与审计记录，不进入改写流程。"
                  delay={16}
                />
                <OutcomeCard
                  level="黄色"
                  color={COLORS.yellow}
                  action="改写与复检"
                  note="编辑确认风险，采纳建议后重新跑完整审查。"
                  delay={24}
                />
              </div>
            </div>
          </Series.Sequence>
        </Series>
      </SceneFade>
    </AbsoluteFill>
  );
};
