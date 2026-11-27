export const COLORS = {
  paper: '#f5f3ec',
  paperSoft: '#ebe8de',
  ink: '#162a27',
  forest: '#0e2b26',
  forestSoft: '#173b35',
  accent: '#146c60',
  mint: '#cfe6dc',
  mintSoft: '#e6f0ea',
  muted: '#7c8e88',
  red: '#ad3f3a',
  orange: '#a95620',
  yellow: '#806310',
  green: '#2b755b',
  white: '#fbfaf5',
} as const;

export const FONT =
  "'NotoSC', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif";

export const SCENE_DURATIONS = [288, 352, 414, 354, 404, 395, 244] as const;

export const TOTAL_FRAMES = SCENE_DURATIONS.reduce((sum, value) => sum + value, 0);

export const SCENE_STARTS = SCENE_DURATIONS.reduce<number[]>((starts, duration, index) => {
  starts.push(index === 0 ? 0 : starts[index - 1] + SCENE_DURATIONS[index - 1]);
  return starts;
}, []);
