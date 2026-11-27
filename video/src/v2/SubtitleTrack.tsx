import { useCurrentFrame } from 'remotion';
import { COLORS, FONT } from '../theme';
import { CAPTIONS } from './captions';

export const SubtitleTrack = () => {
  const frame = useCurrentFrame();
  const cue = CAPTIONS.find((item) => frame >= item.start && frame < item.end);
  if (!cue) return null;
  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: 24,
        display: 'flex',
        justifyContent: 'center',
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          maxWidth: 1320,
          padding: '8px 22px',
          borderRadius: 10,
          backgroundColor: 'rgba(6,22,19,0.78)',
          color: COLORS.paper,
          fontFamily: FONT,
          fontSize: 30,
          lineHeight: 1.35,
          letterSpacing: 0.4,
          textAlign: 'center',
          textShadow: '0 1px 2px rgba(0,0,0,0.35)',
        }}
      >
        {cue.text}
      </div>
    </div>
  );
};
