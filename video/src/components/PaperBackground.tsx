import { AbsoluteFill } from 'remotion';
import { COLORS } from '../theme';

export const PaperBackground = ({ dark = false }: { dark?: boolean }) => {
  const base = dark ? COLORS.forest : COLORS.paper;
  const glow = dark ? 'rgba(20,108,96,0.22)' : 'rgba(20,108,96,0.08)';

  return (
    <AbsoluteFill
      style={{
        backgroundColor: base,
        backgroundImage: `radial-gradient(circle at 78% 18%, ${glow}, transparent 38%),
          linear-gradient(90deg, rgba(22,42,39,0.035) 1px, transparent 1px),
          linear-gradient(180deg, rgba(22,42,39,0.035) 1px, transparent 1px)`,
        backgroundSize: 'auto, 96px 96px, 96px 96px',
      }}
    />
  );
};
