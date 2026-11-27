import { Composition } from 'remotion';
import { Promo } from './Promo';
import { TOTAL_FRAMES } from './theme';
import { FullPromo } from './v2/FullPromo';
import { V2_TOTAL_FRAMES } from './v2/durations';

export const RemotionRoot = () => {
  return (
    <>
      <Composition
        id="Promo"
        component={Promo}
        durationInFrames={TOTAL_FRAMES}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="FullPromo"
        component={FullPromo}
        durationInFrames={V2_TOTAL_FRAMES}
        fps={30}
        width={1920}
        height={1080}
      />
    </>
  );
};
