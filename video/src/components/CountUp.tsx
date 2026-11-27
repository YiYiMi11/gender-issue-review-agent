import { interpolate, useCurrentFrame } from 'remotion';

export const CountUp = ({
  to,
  start,
  end,
  decimals = 0,
  suffix = '',
}: {
  to: number;
  start: number;
  end: number;
  decimals?: number;
  suffix?: string;
}) => {
  const frame = useCurrentFrame();
  const value = interpolate(frame, [start, end], [0, to], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <span>
      {decimals > 0 ? value.toFixed(decimals) : Math.round(value).toString()}
      {suffix}
    </span>
  );
};
