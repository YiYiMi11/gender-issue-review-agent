import { COLORS, FONT } from '../theme';

export const Kicker = ({
  children,
  dark = true,
}: {
  children: React.ReactNode;
  dark?: boolean;
}) => {
  const color = dark ? COLORS.mint : COLORS.accent;

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        color,
        fontFamily: FONT,
        fontSize: 18,
        fontWeight: 700,
        letterSpacing: 2.4,
      }}
    >
      <span style={{ width: 8, height: 8, borderRadius: 99, backgroundColor: color }} />
      {children}
    </div>
  );
};
