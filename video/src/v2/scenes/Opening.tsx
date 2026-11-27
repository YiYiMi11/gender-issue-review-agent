import { AbsoluteFill, interpolate, OffthreadVideo, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { PaperBackground } from '../../components/PaperBackground';
import { SceneFade } from '../../components/SceneFade';
import { fadeUp } from '../../lib/animation';
import { COLORS, FONT } from '../../theme';
import { ChapterTag, RiskPill, SectionLabel } from '../components';

const roles = ['品牌市场', '公关团队', '人力资源', '社媒运营'];

export const Opening = ({ duration }: { duration: number }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const newsOpacity = interpolate(frame, [40, 80, 650, 690], [0, 1, 1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const caseOpacity = interpolate(frame, [30, 60], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const commentOpacity = interpolate(frame, [285, 315], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const rolesOpacity = interpolate(frame, [705, 735], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.forest }}>
      <PaperBackground dark />
      <SceneFade duration={duration}>
        <div style={{ position: 'absolute', left: 96, top: 66 }}>
          <ChapterTag index="01" label="真实问题" />
        </div>

        <div style={{ position: 'absolute', left: 96, top: 138, width: 880 }}>
          <div
            style={{
              ...fadeUp(frame, fps, 6, 24),
              color: COLORS.paper,
              fontFamily: FONT,
              fontSize: 76,
              fontWeight: 700,
              lineHeight: 1.14,
              letterSpacing: -1.2,
            }}
          >
            发布前几分钟，
            <br />
            品牌信任几个月。
          </div>
        </div>

        <div
          style={{
            position: 'absolute',
            right: 96,
            top: 150,
            width: 760,
            opacity: newsOpacity,
            transform: `translateY(${interpolate(frame, [40, 80], [18, 0], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            })}px)`,
          }}
        >
          <div
            style={{
              borderRadius: 14,
              overflow: 'hidden',
              border: '1px solid rgba(207,230,220,0.24)',
              boxShadow: '0 30px 70px rgba(0,0,0,0.34)',
              backgroundColor: 'rgba(245,243,236,0.06)',
            }}
          >
            <div
              style={{
                height: 40,
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                padding: '0 16px',
                backgroundColor: 'rgba(6,24,21,0.92)',
              }}
            >
              <span style={{ width: 8, height: 8, borderRadius: 99, backgroundColor: '#c98b72' }} />
              <span style={{ width: 8, height: 8, borderRadius: 99, backgroundColor: '#c4a96a' }} />
              <span style={{ width: 8, height: 8, borderRadius: 99, backgroundColor: '#6f9f8d' }} />
              <span
                style={{
                  marginLeft: 12,
                  color: 'rgba(245,243,236,0.46)',
                  fontFamily: FONT,
                  fontSize: 13,
                  letterSpacing: 1.2,
                }}
              >
                公开报道案例
              </span>
            </div>
            <div style={{ position: 'relative', width: 760, height: 428, overflow: 'hidden' }}>
              <OffthreadVideo
                src={staticFile('clips/news.mp4')}
                muted
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
              <div
                style={{
                  position: 'absolute',
                  left: 0,
                  right: 0,
                  bottom: 0,
                  padding: '60px 28px 24px',
                  background: 'linear-gradient(180deg, rgba(6,22,19,0) 0%, rgba(6,22,19,0.9) 100%)',
                }}
              >
                <div
                  style={{
                    color: COLORS.paper,
                    fontFamily: FONT,
                    fontSize: 28,
                    fontWeight: 700,
                    lineHeight: 1.4,
                  }}
                >
                  母亲节文案 / 引发争议
                </div>
              </div>
            </div>
          </div>
          <div
            style={{
              marginTop: 12,
              color: 'rgba(245,243,236,0.46)',
              fontFamily: FONT,
              fontSize: 14,
              letterSpacing: 0.6,
            }}
          >
            案例来自公开报道，仅用于产品演示
          </div>
        </div>

        <div
          style={{
            ...fadeUp(frame, fps, 30, 18),
            position: 'absolute',
            left: 96,
            top: 430,
            width: 820,
            padding: '26px 30px 24px',
            borderRadius: 14,
            backgroundColor: 'rgba(245,243,236,0.055)',
            border: '1px solid rgba(207,230,220,0.2)',
            opacity: caseOpacity,
          }}
        >
          <SectionLabel dark>真实文案</SectionLabel>
          <div
            style={{
              marginTop: 16,
              color: COLORS.paper,
              fontFamily: FONT,
              fontSize: 29,
              fontWeight: 700,
              lineHeight: 1.5,
            }}
          >
            我妈有两个「老公」，一个是我爸，另一个一年见两回。
          </div>
          <div
            style={{
              marginTop: 10,
              color: 'rgba(245,243,236,0.6)',
              fontFamily: FONT,
              fontSize: 21,
            }}
          >
            母亲追星 / 写成两个老公
          </div>
          <div style={{ marginTop: 18 }}>
            <RiskPill color={COLORS.yellow} label="黄色" action="建议复审" dark />
          </div>
        </div>

        <div
          style={{
            ...fadeUp(frame, fps, 285, 16),
            position: 'absolute',
            right: 96,
            top: 660,
            width: 700,
            padding: '22px 28px',
            borderRadius: 14,
            backgroundColor: 'rgba(207,230,220,0.08)',
            border: '1px solid rgba(207,230,220,0.18)',
            opacity: commentOpacity,
          }}
        >
          <SectionLabel dark>舆论反应</SectionLabel>
          <div
            style={{
              marginTop: 12,
              color: COLORS.paper,
              fontFamily: FONT,
              fontSize: 32,
              fontWeight: 700,
            }}
          >
            玩梗没有底线
          </div>
          <div
            style={{
              marginTop: 8,
              color: 'rgba(245,243,236,0.5)',
              fontFamily: FONT,
              fontSize: 16,
            }}
          >
            质疑冒犯家庭伦理
          </div>
        </div>

        <div
          style={{
            position: 'absolute',
            left: 96,
            top: 730,
            opacity: rolesOpacity,
          }}
        >
          <SectionLabel dark>谁需要它</SectionLabel>
          <div
            style={{
              marginTop: 18,
              color: COLORS.paper,
              fontFamily: FONT,
              fontSize: 44,
              fontWeight: 700,
              lineHeight: 1.2,
            }}
          >
            官方账号发布前
            <br />
            每个团队
          </div>
          <div style={{ marginTop: 24, display: 'flex', gap: 14 }}>
            {roles.map((role, index) => (
              <div
                key={role}
                style={{
                  ...fadeUp(frame, fps, 715 + index * 4, 10),
                  padding: '11px 20px',
                  borderRadius: 99,
                  border: '1px solid rgba(207,230,220,0.28)',
                  backgroundColor: 'rgba(245,243,236,0.06)',
                  color: COLORS.paper,
                  fontFamily: FONT,
                  fontSize: 19,
                  fontWeight: 600,
                }}
              >
                {role}
              </div>
            ))}
          </div>
        </div>
      </SceneFade>
    </AbsoluteFill>
  );
};
