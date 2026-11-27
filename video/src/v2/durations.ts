// 按 MiMo 配音实际时长设置，每段留 1.4 到 1.7 秒呼吸空间。
export const V2_DURATIONS = [930, 1750, 1350, 2937, 1160, 1300, 2320, 1740] as const;

export const V2_TOTAL_FRAMES = V2_DURATIONS.reduce((sum, value) => sum + value, 0);

export const FPS = 30;
