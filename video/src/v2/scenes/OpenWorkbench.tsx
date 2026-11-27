import { AbsoluteFill, Series, useCurrentFrame, useVideoConfig } from 'remotion';
import { SceneFade } from '../../components/SceneFade';
import { fadeUp } from '../../lib/animation';
import { COLORS, FONT } from '../../theme';
import { ChapterTag, Footage, LowerThird, SectionLabel, StillZoom } from '../components';

const NoteCard = ({
  title,
  items,
  delay = 0,
  width = 420,
}: {
  title: string;
  items: string[];
  delay?: number;
  width?: number;
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <div
      style={{
        ...fadeUp(frame, fps, delay, 18),
        width,
        padding: '22px 24px 24px',
        borderRadius: 12,
        backgroundColor: 'rgba(251,250,245,0.96)',
        border: '1px solid rgba(22,42,39,0.1)',
        boxShadow: '0 18px 42px rgba(0,0,0,0.16)',
      }}
    >
      <SectionLabel>{title}</SectionLabel>
      <div style={{ marginTop: 14, display: 'flex', flexDirection: 'column', gap: 10 }}>
        {items.map((item) => (
          <div
            key={item}
            style={{
              color: COLORS.ink,
              fontFamily: FONT,
              fontSize: 19,
              lineHeight: 1.45,
            }}
          >
            {item}
          </div>
        ))}
      </div>
    </div>
  );
};

export const OpenWorkbench = ({ duration }: { duration: number }) => {
  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.forest }}>
      <SceneFade duration={duration}>
        <Series>
          <Series.Sequence durationInFrames={120}>
            <Footage src="clips/home.mp4" zoom={1.03} focusX={0.5} focusY={0.4}>
              <div style={{ position: 'absolute', left: 56, top: 54 }}>
                <ChapterTag index="03" label="打开就能用" />
              </div>
              <LowerThird
                label="第一步"
                title="首页 → 工作台"
                body="点开始审查，直接进输入"
                delay={12}
                position="top-right"
              />
            </Footage>
          </Series.Sequence>

          <Series.Sequence durationInFrames={180}>
            <Footage src="clips/empty.mp4">
              <div style={{ position: 'absolute', left: 56, top: 54 }}>
                <ChapterTag index="03" label="打开就能用" />
              </div>
              <LowerThird
                label="工作台"
                title="输入 / 报告 / 历史"
                body="左任务 · 中编辑 · 右结果"
                delay={6}
                position="top-left"
              />
            </Footage>
          </Series.Sequence>

          <Series.Sequence durationInFrames={590}>
            <Footage src="clips/settings.mp4" zoom={1.02}>
              <div style={{ position: 'absolute', left: 56, top: 54 }}>
                <ChapterTag index="03" label="打开就能用" />
              </div>
              <div style={{ position: 'absolute', left: 56, top: 210 }}>
                <NoteCard
                  title="模型服务"
                  items={['DeepSeek（默认）', '通义千问', 'Kimi', '智谱 GLM', '自定义 OpenAI 兼容接口']}
                  delay={10}
                  width={380}
                />
              </div>
              <div style={{ position: 'absolute', left: 56, bottom: 150 }}>
                <NoteCard
                  title="Key 只在当前会话"
                  items={['不写项目文件', '不进数据库', '关页即清']}
                  delay={440}
                  width={380}
                />
              </div>
            </Footage>
          </Series.Sequence>

          <Series.Sequence durationInFrames={180}>
            <StillZoom src="stills/paste.jpg" duration={180} from={1} to={1.025}>
              <div style={{ position: 'absolute', left: 56, top: 54 }}>
                <ChapterTag index="03" label="打开就能用" />
              </div>
              <div style={{ position: 'absolute', left: 56, top: 200 }}>
                <NoteCard
                  title="先选语境，再贴原文"
                  items={['场景：营销文案', '平台：微博', '上限：12000 字']}
                  delay={8}
                  width={340}
                />
              </div>
              <div style={{ position: 'absolute', right: 60, top: 200 }}>
                <NoteCard
                  title="语境决定规则"
                  items={['招聘 / 营销 / 公关', '同一句话', '风险不同']}
                  delay={30}
                  width={320}
                />
              </div>
            </StillZoom>
          </Series.Sequence>

          <Series.Sequence durationInFrames={280}>
            <StillZoom src="stills/paste.jpg" duration={300}>
              <div style={{ position: 'absolute', left: 56, top: 54 }}>
                <ChapterTag index="03" label="打开就能用" />
              </div>
              <div style={{ position: 'absolute', left: 56, top: 200 }}>
                <NoteCard
                  title="同一句话，三种语境"
                  items={['招聘 / 性别门槛', '营销 / 刻板印象', '公关 / 立场误读']}
                  delay={8}
                  width={360}
                />
              </div>
            </StillZoom>
          </Series.Sequence>
        </Series>
      </SceneFade>
    </AbsoluteFill>
  );
};
