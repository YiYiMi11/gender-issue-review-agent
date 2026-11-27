import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';

export const SceneFade = ({
  duration,
  children,
}: {
  duration: number;
  children: React.ReactNode;
}) => {
  const frame = useCurrentFrame();
  const opacity = interpolate(
    frame,
    [0, 8, duration - 10, duration - 1],
    [0, 1, 1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );

  return <AbsoluteFill style={{ opacity }}>{children}</AbsoluteFill>;
};
