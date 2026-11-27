import { Img, staticFile } from 'remotion';
import { COLORS, FONT } from '../theme';

export const BrandMark = ({ dark = true }: { dark?: boolean }) => {
  const primary = dark ? COLORS.paper : COLORS.ink;
  const secondary = dark ? 'rgba(245,243,236,0.62)' : 'rgba(22,42,39,0.56)';

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
      <div
        style={{
          width: 52,
          height: 52,
          borderRadius: 14,
          backgroundColor: COLORS.paper,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Img
          src={staticFile('brand/logo.png')}
          style={{ width: 36, height: 36, objectFit: 'contain' }}
        />
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
        <div style={{ color: primary, fontFamily: FONT, fontSize: 27, fontWeight: 700, letterSpacing: 2 }}>
          衡语
        </div>
        <div style={{ color: secondary, fontFamily: FONT, fontSize: 11, fontWeight: 700, letterSpacing: 2.6 }}>
          GENDER REVIEW AGENT
        </div>
      </div>
    </div>
  );
};
