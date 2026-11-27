import { AbsoluteFill, Img, Series, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { PaperBackground } from '../../components/PaperBackground';
import { SceneFade } from '../../components/SceneFade';
import { fadeUp } from '../../lib/animation';
import { COLORS, FONT } from '../../theme';
import { ChapterTag, Footage, LowerThird, SectionLabel, Spotlight } from '../components';

const steps = ['理解需求', '规划步骤', '自主执行'];

const Redaction = () => (
  <div
    style={{
      position: 'absolute',
      left: 1160,
      top: 330,
      width: 320,
      height: 48,
      borderRadius: 6,
      backgroundColor: '#fcfcfc',
      border: '1px solid rgba(22,42,39,0.08)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      color: 'rgba(22,42,39,0.34)',
      fontFamily: FONT,
      fontSize: 12,
      letterSpacing: 0.6,
    }}
  >
    密钥已隐藏
  </div>
);

const WindowFrame = ({ children }: { children: React.ReactNode }) => (
  <div
    style={{
      position: 'absolute',
      left: 200,
      top: 60,
      width: 1520,
      height: 988,
      borderRadius: 18,
      overflow: 'hidden',
      border: '1px solid rgba(207,230,220,0.3)',
      boxShadow: '0 40px 90px rgba(0,0,0,0.5)',
      backgroundColor: '#0b1f1a',
    }}
  >
    {children}
    <div
      style={{
        position: 'absolute',
        left: 36,
        top: 928,
        width: 280,
        height: 52,
        backgroundColor: '#f4f0e4',
      }}
    />
  </div>
);

const QoderIntro = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.forest }}>
      <PaperBackground dark />
      <div style={{ position: 'absolute', left: 56, top: 20 }}>
        <ChapterTag index="07" label="用 Qoder 开发" />
      </div>
      <div
        style={{
          position: 'absolute',
          left: 140,
          top: 200,
          display: 'flex',
          alignItems: 'center',
          gap: 48,
        }}
      >
        <div
          style={{
            ...fadeUp(frame, fps, 6, 18),
            width: 330,
            height: 176,
            borderRadius: 26,
            backgroundColor: COLORS.paper,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 30px 70px rgba(0,0,0,0.34)',
          }}
        >
          <Img
            src={staticFile('brand/qoder-logo.png')}
            style={{ width: 270, height: 'auto', objectFit: 'contain' }}
          />
        </div>
        <div>
          <div
            style={{
              ...fadeUp(frame, fps, 12, 16),
              color: COLORS.mint,
              fontFamily: FONT,
              fontSize: 18,
              fontWeight: 700,
              letterSpacing: 3,
            }}
          >
            阿里云 AI 智能体工作平台
          </div>
          <div
            style={{
              ...fadeUp(frame, fps, 18, 18),
              marginTop: 10,
              color: COLORS.paper,
              fontFamily: FONT,
              fontSize: 82,
              fontWeight: 700,
              lineHeight: 1,
              letterSpacing: -1,
            }}
          >
            Qoder
          </div>
        </div>
      </div>

      <div style={{ position: 'absolute', left: 140, top: 500, width: 1600 }}>
        <div style={{ display: 'flex', gap: 20 }}>
          {steps.map((step, index) => (
            <div
              key={step}
              style={{
                ...fadeUp(frame, fps, 340 + index * 8, 16),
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
                  fontSize: 15,
                  fontWeight: 700,
                  letterSpacing: 2.4,
                }}
              >
                0{index + 1}
              </div>
              <div
                style={{
                  marginTop: 12,
                  color: COLORS.paper,
                  fontFamily: FONT,
                  fontSize: 30,
                  fontWeight: 700,
                }}
              >
                {step}
              </div>
            </div>
          ))}
        </div>
        <div
          style={{
            ...fadeUp(frame, fps, 56, 16),
            marginTop: 30,
            color: 'rgba(245,243,236,0.58)',
            fontFamily: FONT,
            fontSize: 22,
            lineHeight: 1.6,
          }}
        >
          用于软件开发、终端工作流、云端任务托管和日常办公自动化。
        </div>
        <div
          style={{
            ...fadeUp(frame, fps, 70, 16),
            marginTop: 26,
            color: 'rgba(245,243,236,0.36)',
            fontFamily: FONT,
            fontSize: 17,
            letterSpacing: 0.6,
          }}
        >
          以下为 Qoder 工作区实录
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const Qoder = ({ duration }: { duration: number }) => {
  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.forest }}>
      <SceneFade duration={duration}>
        <Series>
          <Series.Sequence durationInFrames={495}>
            <QoderIntro />
          </Series.Sequence>
          <Series.Sequence durationInFrames={390}>
            <WindowFrame>
              <Footage src="clips/qoder-window-chat.mp4" playbackRate={0.4}>
                <Redaction />
              </Footage>
            </WindowFrame>
            <div style={{ position: 'absolute', left: 56, top: 20 }}>
              <ChapterTag index="07" label="用 Qoder 开发" />
            </div>
            <LowerThird
              label="开工"
              title="需求 → 约束"
              body="双维度 / 四级动作 / 确定性聚合 / Key 不落盘"
              delay={10}
              width={350}
              position="top-left"
            />
          </Series.Sequence>
          <Series.Sequence durationInFrames={420}>
            <WindowFrame>
              <Footage src="clips/qoder-window-chat.mp4" startFrom={156} playbackRate={0.5}>
                <Redaction />
              </Footage>
            </WindowFrame>
            <div style={{ position: 'absolute', left: 56, top: 20 }}>
              <ChapterTag index="07" label="用 Qoder 开发" />
            </div>
            <LowerThird
              label="自检"
              title="D1–D12"
              body="消息 / 进程 / 日志 / 措辞"
              delay={8}
              width={350}
              position="top-left"
            />
          </Series.Sequence>
          <Series.Sequence durationInFrames={414}>
            <AbsoluteFill>
              <Img
                src={staticFile('stills/qoder-report.jpg')}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
              <div style={{ position: 'absolute', left: 56, top: 54 }}>
                <ChapterTag index="07" label="用 Qoder 开发" />
              </div>
              <Spotlight x={480} y={0} width={1440} height={360} delay={6} />
              <LowerThird
                label="验证结果"
                title="测试 · PDF · 评测"
                body="测试通过 / PDF 校验 / 记录保留"
                delay={14}
                width={420}
                position="bottom-left"
              />
            </AbsoluteFill>
          </Series.Sequence>
          <Series.Sequence durationInFrames={222}>
            <WindowFrame>
              <Footage src="clips/qoder-window-chat.mp4" startFrom={411} playbackRate={0.5}>
                <Redaction />
              </Footage>
            </WindowFrame>
            <div style={{ position: 'absolute', left: 56, top: 20 }}>
              <ChapterTag index="07" label="用 Qoder 开发" />
            </div>
            <LowerThird
              label="决策"
              title="对话里定架构"
              body="模型接口 / 报告层级 / 改写交互 / 规则分工"
              delay={8}
              width={350}
              position="top-left"
            />
          </Series.Sequence>
          <Series.Sequence durationInFrames={110}>
            <WindowFrame>
              <Footage src="clips/qoder-window-code.mp4" playbackRate={0.5} />
            </WindowFrame>
            <div style={{ position: 'absolute', left: 56, top: 20 }}>
              <ChapterTag index="07" label="用 Qoder 开发" />
            </div>
            <LowerThird
              label="交付"
              title="实现留在仓库"
              body="前端 / 接口 / 存储 / 测试"
              delay={8}
              width={350}
              position="top-left"
            />
          </Series.Sequence>
          <Series.Sequence durationInFrames={269}>
            <AbsoluteFill>
              <Img
                src={staticFile('stills/qoder-window-end.jpg')}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
              <AbsoluteFill style={{ backgroundColor: 'rgba(6,22,19,0.62)' }} />
              <div style={{ position: 'absolute', left: 56, top: 54 }}>
                <ChapterTag index="07" label="用 Qoder 开发" />
              </div>
              <div style={{ position: 'absolute', left: 120, top: 300, width: 1100 }}>
                <SectionLabel dark>开发闭环</SectionLabel>
                <div
                  style={{
                    marginTop: 22,
                    color: COLORS.paper,
                    fontFamily: FONT,
                    fontSize: 58,
                    fontWeight: 700,
                    lineHeight: 1.3,
                  }}
                >
                  拆需求 · 写代码
                  <br />
                  跑验证 · 留记录
                </div>
              </div>
            </AbsoluteFill>
          </Series.Sequence>
        </Series>
      </SceneFade>
    </AbsoluteFill>
  );
};
