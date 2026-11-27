import { useEffect, useState } from 'react';
import { continueRender, delayRender, staticFile } from 'remotion';

export const FontStyles = () => {
  const [handle] = useState(() => delayRender('Loading Noto Sans CJK'));

  useEffect(() => {
    Promise.all([
      document.fonts.load(`400 16px NotoSC`),
      document.fonts.load(`700 16px NotoSC`),
    ])
      .catch(() => undefined)
      .then(() => continueRender(handle));
  }, [handle]);

  const regular = staticFile('fonts/NotoSansCJKsc-Regular.otf');
  const bold = staticFile('fonts/NotoSansCJKsc-Bold.otf');

  return (
    <style>{`
      @font-face {
        font-family: 'NotoSC';
        src: url('${regular}') format('opentype');
        font-weight: 400;
        font-style: normal;
        font-display: block;
      }
      @font-face {
        font-family: 'NotoSC';
        src: url('${bold}') format('opentype');
        font-weight: 700;
        font-style: normal;
        font-display: block;
      }
    `}</style>
  );
};
