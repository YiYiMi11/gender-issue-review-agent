import { COLORS, FONT } from '../theme';

export const Metric = ({
  value,
  label,
  accent = COLORS.accent,
  dark = false,
}: {
  value: React.ReactNode;
  label: string;
  accent?: string;
  dark?: boolean;
}) => {
  return (
    <div
      style={{
        border: `1px solid ${dark ? 'rgba(207,230,220,0.22)' : 'rgba(22,42,39,0.16)'}`,
        borderRadius: 12,
        padding: '26px 30px',
        backgroundColor: dark ? 'rgba(245,243,236,0.04)' : 'rgba(255,255,255,0.42)',
      }}
    >
      <div
        style={{
          color: accent,
          fontFamily: FONT,
          fontSize: 64,
          fontWeight: 700,
          lineHeight: 1,
          letterSpacing: -1,
        }}
      >
        {value}
      </div>
      <div
        style={{
          marginTop: 12,
          color: dark ? 'rgba(245,243,236,0.72)' : 'rgba(22,42,39,0.68)',
          fontFamily: FONT,
          fontSize: 20,
          fontWeight: 400,
          lineHeight: 1.4,
        }}
      >
        {label}
      </div>
    </div>
  );
};
