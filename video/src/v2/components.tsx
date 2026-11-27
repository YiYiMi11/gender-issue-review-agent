import type { ReactNode } from 'react';
import {
  AbsoluteFill,
  interpolate,
  OffthreadVideo,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { fadeUp } from '../lib/animation';
import { COLORS, FONT } from '../theme';

export const ChapterTag = ({
  index,
  label,
  dark = true,
}: {
  index: string;
  label: string;
  dark?: boolean;
}) => {
  const color = dark ? COLORS.mint : COLORS.accent;
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
      <span
        style={{
          color,
          fontFamily: FONT,
          fontSize: 17,
          fontWeight: 700,
          letterSpacing: 3,
        }}
      >
        {index}
      </span>
      <span
        style={{
          width: 52,
          height: 1,
          backgroundColor: dark ? 'rgba(207,230,220,0.42)' : 'rgba(20,108,96,0.36)',
        }}
      />
      <span
        style={{
          color: dark ? 'rgba(245,243,236,0.78)' : 'rgba(22,42,39,0.72)',
          fontFamily: FONT,
          fontSize: 18,
          letterSpacing: 2.4,
        }}
      >
        {label}
      </span>
    </div>
  );
};

export const TopNote = ({ children }: { children: ReactNode }) => {
  return (
    <div
      style={{
        position: 'absolute',
        top: 54,
        right: 72,
        padding: '9px 16px',
        borderRadius: 99,
        border: '1px solid rgba(207,230,220,0.26)',
        backgroundColor: 'rgba(14,43,38,0.72)',
        color: 'rgba(245,243,236,0.72)',
        fontFamily: FONT,
        fontSize: 16,
        letterSpacing: 1.4,
      }}
    >
      {children}
    </div>
  );
};

type ThirdPosition = 'bottom-left' | 'bottom-right' | 'top-left' | 'top-right';

const thirdPosition = (position: ThirdPosition) => {
  if (position === 'bottom-right') return { right: 56, bottom: 52 };
  if (position === 'top-left') return { left: 56, top: 112 };
  if (position === 'top-right') return { right: 56, top: 112 };
  return { left: 56, bottom: 52 };
};

export const LowerThird = ({
  label,
  title,
  body,
  delay = 0,
  width = 860,
  dark = true,
  position = 'bottom-left',
}: {
  label?: string;
  title: string;
  body?: string;
  delay?: number;
  width?: number;
  dark?: boolean;
  position?: ThirdPosition;
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <div
      style={{
        ...fadeUp(frame, fps, delay, 18),
        position: 'absolute',
        ...thirdPosition(position),
        width,
        padding: '18px 22px 20px',
        borderRadius: 12,
        backgroundColor: dark ? 'rgba(14,43,38,0.9)' : 'rgba(251,250,245,0.94)',
        border: dark
          ? '1px solid rgba(207,230,220,0.2)'
          : '1px solid rgba(22,42,39,0.1)',
        boxShadow: '0 18px 40px rgba(0,0,0,0.24)',
      }}
    >
      {label ? (
        <div
          style={{
            color: dark ? COLORS.mint : COLORS.accent,
            fontFamily: FONT,
            fontSize: 14,
            fontWeight: 700,
            letterSpacing: 2.2,
          }}
        >
          {label}
        </div>
      ) : null}
      <div
        style={{
          marginTop: label ? 8 : 0,
          color: dark ? COLORS.paper : COLORS.ink,
          fontFamily: FONT,
          fontSize: 27,
          fontWeight: 700,
          lineHeight: 1.35,
          letterSpacing: 0.4,
        }}
      >
        {title}
      </div>
      {body ? (
        <div
          style={{
            marginTop: 7,
            color: dark ? 'rgba(245,243,236,0.66)' : 'rgba(22,42,39,0.62)',
            fontFamily: FONT,
            fontSize: 18,
            lineHeight: 1.5,
          }}
        >
          {body}
        </div>
      ) : null}
    </div>
  );
};

export const Footage = ({
  src,
  zoom = 1,
  focusX = 0.5,
  focusY = 0.5,
  dim = 0,
  startFrom = 0,
  playbackRate = 1,
  children,
}: {
  src: string;
  zoom?: number;
  focusX?: number;
  focusY?: number;
  dim?: number;
  startFrom?: number;
  playbackRate?: number;
  children?: ReactNode;
}) => {
  return (
    <AbsoluteFill style={{ overflow: 'hidden', backgroundColor: '#081815' }}>
      <OffthreadVideo
        src={staticFile(src)}
        muted
        startFrom={startFrom}
        playbackRate={playbackRate}
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          transform: `scale(${zoom})`,
          transformOrigin: `${focusX * 100}% ${focusY * 100}%`,
        }}
      />
      {dim > 0 ? (
        <AbsoluteFill style={{ backgroundColor: `rgba(6,22,19,${dim})` }} />
      ) : null}
      {children}
    </AbsoluteFill>
  );
};

export const StillZoom = ({
  src,
  duration,
  from = 1,
  to = 1.035,
  children,
}: {
  src: string;
  duration: number;
  from?: number;
  to?: number;
  children?: ReactNode;
}) => {
  const frame = useCurrentFrame();
  const scale = interpolate(frame, [0, duration], [from, to], {
    extrapolateRight: 'clamp',
  });
  return (
    <AbsoluteFill style={{ overflow: 'hidden', backgroundColor: '#081815' }}>
      <img
        src={staticFile(src)}
        alt=""
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          transform: `scale(${scale})`,
          transformOrigin: '50% 45%',
        }}
      />
      {children}
    </AbsoluteFill>
  );
};

export const Spotlight = ({
  x,
  y,
  width,
  height,
  label,
  delay = 0,
  radius = 12,
}: {
  x: number;
  y: number;
  width: number;
  height: number;
  label?: string;
  delay?: number;
  radius?: number;
}) => {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [delay, delay + 10], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  return (
    <AbsoluteFill style={{ pointerEvents: 'none', opacity }}>
      <div
        style={{
          position: 'absolute',
          left: x,
          top: y,
          width,
          height,
          borderRadius: radius,
          boxShadow: '0 0 0 2200px rgba(5,19,17,0.5)',
          border: '1px solid rgba(245,243,236,0.46)',
        }}
      />
      {label ? (
        <div
          style={{
            position: 'absolute',
            left: x,
            top: Math.max(18, y - 58),
            padding: '8px 14px',
            borderRadius: 8,
            backgroundColor: 'rgba(245,243,236,0.94)',
            color: COLORS.ink,
            fontFamily: FONT,
            fontSize: 19,
            fontWeight: 700,
            letterSpacing: 0.6,
          }}
        >
          {label}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

export const Flow = ({
  items,
  dark = true,
  delay = 0,
}: {
  items: string[];
  dark?: boolean;
  delay?: number;
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
      {items.map((item, index) => (
        <div key={item} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div
            style={{
              ...fadeUp(frame, fps, delay + index * 5, 12),
              padding: '10px 18px',
              borderRadius: 99,
              border: dark
                ? '1px solid rgba(207,230,220,0.26)'
                : '1px solid rgba(22,42,39,0.14)',
              backgroundColor: dark
                ? 'rgba(245,243,236,0.055)'
                : 'rgba(22,42,39,0.035)',
              color: dark ? COLORS.paper : COLORS.ink,
              fontFamily: FONT,
              fontSize: 20,
              fontWeight: 600,
              letterSpacing: 0.6,
            }}
          >
            {item}
          </div>
          {index < items.length - 1 ? (
            <span
              style={{
                color: dark ? 'rgba(207,230,220,0.5)' : 'rgba(20,108,96,0.5)',
                fontFamily: FONT,
                fontSize: 20,
              }}
            >
              →
            </span>
          ) : null}
        </div>
      ))}
    </div>
  );
};

export const RiskPill = ({
  color,
  label,
  action,
  dark = false,
}: {
  color: string;
  label: string;
  action: string;
  dark?: boolean;
}) => {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        padding: '12px 16px',
        borderRadius: 10,
        backgroundColor: dark ? 'rgba(245,243,236,0.05)' : 'rgba(22,42,39,0.035)',
        border: dark ? '1px solid rgba(207,230,220,0.16)' : '1px solid rgba(22,42,39,0.08)',
      }}
    >
      <span style={{ width: 10, height: 10, borderRadius: 99, backgroundColor: color }} />
      <span
        style={{
          color: dark ? COLORS.paper : COLORS.ink,
          fontFamily: FONT,
          fontSize: 20,
          fontWeight: 700,
        }}
      >
        {label}
      </span>
      <span
        style={{
          color: dark ? 'rgba(245,243,236,0.58)' : 'rgba(22,42,39,0.56)',
          fontFamily: FONT,
          fontSize: 17,
        }}
      >
        {action}
      </span>
    </div>
  );
};

export const StatCard = ({
  value,
  suffix = '',
  label,
  note,
  color = COLORS.accent,
  delay = 0,
  width = 300,
  decimals = 0,
}: {
  value: number;
  suffix?: string;
  label: string;
  note?: string;
  color?: string;
  delay?: number;
  width?: number;
  decimals?: number;
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const shown = interpolate(frame, [delay, delay + 34], [0, value], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  return (
    <div
      style={{
        ...fadeUp(frame, fps, delay, 20),
        width,
        padding: '24px 26px 22px',
        borderRadius: 14,
        backgroundColor: 'rgba(251,250,245,0.96)',
        border: '1px solid rgba(22,42,39,0.08)',
        boxShadow: '0 14px 34px rgba(0,0,0,0.08)',
      }}
    >
      <div
        style={{
          color,
          fontFamily: FONT,
          fontSize: 54,
          fontWeight: 700,
          lineHeight: 1,
          letterSpacing: -1,
        }}
      >
        {decimals > 0 ? shown.toFixed(decimals) : Math.round(shown).toString()}
        {suffix}
      </div>
      <div
        style={{
          marginTop: 14,
          color: COLORS.ink,
          fontFamily: FONT,
          fontSize: 19,
          fontWeight: 700,
        }}
      >
        {label}
      </div>
      {note ? (
        <div
          style={{
            marginTop: 7,
            color: 'rgba(22,42,39,0.56)',
            fontFamily: FONT,
            fontSize: 15,
            lineHeight: 1.5,
          }}
        >
          {note}
        </div>
      ) : null}
    </div>
  );
};

export const SectionLabel = ({
  children,
  dark = false,
}: {
  children: ReactNode;
  dark?: boolean;
}) => {
  return (
    <div
      style={{
        color: dark ? COLORS.mint : COLORS.accent,
        fontFamily: FONT,
        fontSize: 14,
        fontWeight: 700,
        letterSpacing: 2.6,
      }}
    >
      {children}
    </div>
  );
};
