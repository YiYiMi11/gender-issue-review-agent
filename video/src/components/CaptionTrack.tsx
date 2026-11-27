import { interpolate, useCurrentFrame } from 'remotion';
import { CAPTIONS } from '../captions';
import { COLORS, FONT } from '../theme';

export const CaptionTrack = () => {
  const frame = useCurrentFrame();
  const caption = CAPTIONS.find((item) => frame >= item.start && frame <= item.end);

  if (!caption) return null;

  const opacity = interpolate(
    frame,
    [caption.start, caption.start + 6, caption.end - 6, caption.end],
    [0, 1, 1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );

  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: 46,
        display: 'flex',
        justifyContent: 'center',
        pointerEvents: 'none',
        zIndex: 100,
        opacity,
      }}
    >
      <div
        style={{
          maxWidth: 1560,
          padding: '13px 28px',
          borderRadius: 10,
          backgroundColor: 'rgba(14,43,38,0.86)',
          border: '1px solid rgba(207,230,220,0.22)',
          color: COLORS.paper,
          fontFamily: FONT,
          fontSize: 33,
          fontWeight: 400,
          lineHeight: 1.5,
          textAlign: 'center',
          letterSpacing: 0.4,
        }}
      >
        {caption.text}
      </div>
    </div>
  );
};
