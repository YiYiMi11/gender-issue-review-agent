import fs from 'node:fs';
import path from 'node:path';
import { VOICEOVER_SEGMENTS } from './voiceover-v2-text.mjs';

function readWav(file) {
  const buffer = fs.readFileSync(file);
  let offset = 12;
  let fmt = null;
  let data = null;
  while (offset + 8 <= buffer.length) {
    const id = buffer.toString('ascii', offset, offset + 4);
    const size = buffer.readUInt32LE(offset + 4);
    if (id === 'fmt ') {
      fmt = {
        channels: buffer.readUInt16LE(offset + 10),
        sampleRate: buffer.readUInt32LE(offset + 12),
        bits: buffer.readUInt16LE(offset + 22),
      };
    }
    if (id === 'data') data = buffer.subarray(offset + 8, offset + 8 + size);
    offset += 8 + size + (size % 2);
  }
  if (!fmt || !data) throw new Error(`无法解析 WAV: ${file}`);
  return { ...fmt, data };
}

function timecode(seconds) {
  const ms = Math.max(0, Math.round(seconds * 1000));
  const h = Math.floor(ms / 3600000);
  const m = Math.floor((ms % 3600000) / 60000);
  const s = Math.floor((ms % 60000) / 1000);
  const rest = ms % 1000;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')},${String(rest).padStart(3, '0')}`;
}

// 与 src/v2/durations.ts 保持一致。
const SCENE_FRAMES = [930, 1750, 1350, 2937, 1160, 1300, 2320, 1740];
const FPS = 30;
const MAX_CUE = 26;

// 用人工听校后的句子边界修正静音切分；时间是场景内秒数。
const SENTENCE_OVERRIDES = {
  3: [
    [0.12, 16.45], [17.60, 23.10], [24.70, 26.60], [27.40, 30.12],
    [31.45, 40.06], [41.84, 46.84], [48.00, 55.28], [57.16, 63.55],
    [65.75, 76.58], [77.32, 92.10], [92.74, 96.32],
  ],
  6: [
    [0.10, 10.64], [11.40, 15.98], [16.88, 18.70], [19.50, 28.96],
    [29.96, 32.60], [33.44, 43.30], [44.00, 57.80], [57.80, 65.20],
    [65.20, 68.40], [68.40, 75.20],
  ],
};

const CUE_OVERRIDES = {
  6: {
    6: [
      [44.00, 45.20], [45.20, 48.00], [48.00, 49.10], [49.10, 51.90],
      [51.90, 54.00], [54.00, 55.20], [55.20, 57.80],
    ],
  },
};

// 按最终配音逐句核对后的绝对时间（正常速度，单位秒），键为字幕序号。
const CUE_ABS_OVERRIDES = {
  5: [6.46, 9.32],
  13: [24.95, 25.50], 14: [25.60, 26.45], 15: [26.46, 27.45], 16: [27.80, 29.30],
  17: [31.02, 31.25], 18: [31.30, 35.45], 19: [35.65, 38.10],
  20: [38.45, 39.80], 21: [40.00, 41.00], 22: [41.03, 42.45], 23: [42.70, 43.95],
  24: [44.02, 45.40], 25: [45.60, 46.20], 26: [46.55, 47.60], 27: [47.75, 48.55],
  28: [49.15, 51.25], 29: [52.05, 53.95],
  30: [54.15, 55.75], 31: [56.02, 58.58],
  32: [58.68, 60.12], 33: [60.30, 62.16], 34: [62.20, 64.40], 35: [64.50, 66.80],
  36: [67.15, 69.60], 37: [70.00, 71.32],
  38: [71.60, 74.50], 39: [74.95, 77.85], 40: [77.88, 79.22],
  41: [79.60, 81.30], 42: [82.05, 83.42], 43: [83.78, 85.50],
  47: [96.05, 97.40], 48: [98.25, 99.95],
  51: [104.05, 105.30], 52: [105.66, 107.05],
  53: [107.10, 108.60], 54: [108.95, 109.65], 55: [109.90, 110.70], 56: [110.85, 113.80],
  59: [117.90, 119.30], 61: [120.84, 122.10], 62: [122.20, 122.90], 63: [123.10, 124.95],
  68: [131.55, 133.30], 75: [149.41, 151.25],
  77: [155.27, 157.80],
  80: [163.75, 165.45], 81: [165.83, 167.60], 84: [172.70, 175.65], 87: [180.28, 182.08],
  91: [186.62, 191.20], 94: [196.40, 199.30],
};

function clipIntervals(intervals, start, end) {
  const clipped = intervals
    .filter(([a, b]) => b > start && a < end)
    .map(([a, b]) => [Math.max(a, start), Math.min(b, end)]);
  return clipped.length ? clipped : [[start, end]];
}

function splitSentences(lines) {
  return lines
    .flatMap((line) => line.match(/[^。！？]+[。！？]?/g) || [line])
    .map((line) => line.trim())
    .filter(Boolean);
}

// 每个逗号、分号、冒号都切成独立字幕，让字幕跟着说话换气走。
function splitCues(sentence) {
  const tokens = sentence.match(/[^，；：、]+[，；：、]?/g) || [sentence];
  const cues = [];
  for (const token of tokens) {
    let text = token.replace(/[，。；：、]$/, '').trim();
    if (!text) continue;
    while (text.length > MAX_CUE) {
      let cut = text.lastIndexOf('的', MAX_CUE);
      if (cut < 8) cut = MAX_CUE;
      cues.push(text.slice(0, cut));
      text = text.slice(cut);
    }
    if (text) cues.push(text);
  }
  return cues;
}

// 用静音切分语音区间；句间取最长的 S-1 个停顿作为句子边界。
function speechIntervals(wav) {
  const { channels, sampleRate, bits, data } = wav;
  const frame = Math.round(sampleRate * 0.02);
  const bytesPerFrame = channels * (bits / 8);
  const total = Math.floor(data.length / bytesPerFrame);
  const levels = [];
  let peak = 0;
  for (let i = 0; i < total; i += frame) {
    let sum = 0;
    let count = 0;
    for (let j = i; j < Math.min(i + frame, total); j += 1) {
      for (let c = 0; c < channels; c += 1) {
        const value = data.readInt16LE((j * channels + c) * 2);
        sum += value * value;
        count += 1;
        peak = Math.max(peak, Math.abs(value));
      }
    }
    levels.push(Math.sqrt(sum / Math.max(1, count)));
  }
  const threshold = Math.max(120, peak * 0.02);
  const voiced = levels.map((value) => value > threshold);

  // 合并 120ms 以内的短停顿，去掉 80ms 以内的碎片。
  for (let i = 0; i < voiced.length; i += 1) {
    if (voiced[i]) continue;
    let end = i;
    while (end < voiced.length && !voiced[end]) end += 1;
    if (end - i <= 6 && i > 0 && end < voiced.length) {
      for (let k = i; k < end; k += 1) voiced[k] = true;
    }
    i = end;
  }

  const intervals = [];
  let start = null;
  voiced.forEach((value, index) => {
    if (value && start === null) start = index;
    if (!value && start !== null) {
      if ((index - start) * 0.02 >= 0.08) intervals.push([start * 0.02, index * 0.02]);
      start = null;
    }
  });
  if (start !== null) intervals.push([start * 0.02, voiced.length * 0.02]);
  return intervals.length ? intervals : [[0, levels.length * 0.02]];
}

function makeMapper(intervals) {
  const total = intervals.reduce((sum, [a, b]) => sum + (b - a), 0);
  return (speechTime) => {
    let acc = 0;
    for (const [a, b] of intervals) {
      const span = b - a;
      if (speechTime <= acc + span) return a + (speechTime - acc);
      acc += span;
    }
    return intervals[intervals.length - 1][1];
  };
}

function groupIntervals(intervals, count) {
  if (count <= 1 || intervals.length <= count) return [intervals];
  const gaps = [];
  for (let i = 0; i < intervals.length - 1; i += 1) {
    gaps.push({ index: i, gap: intervals[i + 1][0] - intervals[i][1] });
  }
  const cuts = gaps
    .sort((a, b) => b.gap - a.gap)
    .slice(0, count - 1)
    .map((item) => item.index)
    .sort((a, b) => a - b);
  const groups = [];
  let start = 0;
  for (const cut of cuts) {
    groups.push(intervals.slice(start, cut + 1));
    start = cut + 1;
  }
  groups.push(intervals.slice(start));
  return groups;
}

let sceneCursor = 0;
let index = 1;
let totalDuration = 0;
const blocks = [];
const captionEntries = [];

for (let i = 0; i < VOICEOVER_SEGMENTS.length; i += 1) {
  const file = path.resolve(`public/audio/voiceover-v2/segment-0${i + 1}.wav`);
  const wav = readWav(file);
  const intervals = speechIntervals(wav);
  const sentences = splitSentences(VOICEOVER_SEGMENTS[i]);
  let groups = groupIntervals(intervals, sentences.length);
  if (SENTENCE_OVERRIDES[i] && SENTENCE_OVERRIDES[i].length === sentences.length) {
    groups = SENTENCE_OVERRIDES[i].map(([start, end]) => clipIntervals(intervals, start, end));
  }
  const sceneStartFrame = SCENE_FRAMES.slice(0, i).reduce((sum, value) => sum + value, 0);
  const sceneStart = sceneStartFrame / FPS;
  let previousEnd = 0;

  sentences.forEach((sentence, sentenceIndex) => {
    const cues = splitCues(sentence);
    if (!cues.length) return;
    const group = groups.length === sentences.length ? groups[sentenceIndex] : intervals;
    const cueGroups = groupIntervals(group, cues.length);
    const useGroups = cueGroups.length === cues.length;
    const cueOverride = CUE_OVERRIDES[i]?.[sentenceIndex];
    const weights = cues.map((line) => line.replace(/\s/g, '').length);
    const total = weights.reduce((sum, value) => sum + value, 0);
    const mapper = makeMapper(group);
    const speechTotal = group.reduce((sum, [a, b]) => sum + (b - a), 0);
    let consumed = 0;

    cues.forEach((line, lineIndex) => {
      let lineStart;
      let lineEnd;
      if (cueOverride && cueOverride.length === cues.length) {
        [lineStart, lineEnd] = cueOverride[lineIndex];
      } else if (useGroups) {
        const cueGroup = cueGroups[lineIndex];
        lineStart = Math.max(previousEnd, cueGroup[0][0]);
        lineEnd = Math.max(lineStart + 0.35, cueGroup[cueGroup.length - 1][1] + 0.06);
      } else {
        const startSpeech = (speechTotal * consumed) / total;
        consumed += weights[lineIndex];
        const endSpeech = (speechTotal * consumed) / total;
        lineStart = Math.max(previousEnd, mapper(startSpeech));
        lineEnd = Math.max(lineStart + 0.35, mapper(endSpeech) + 0.06);
      }
      const absOverride = CUE_ABS_OVERRIDES[index];
      if (absOverride) {
        const sceneDuration = SCENE_FRAMES[i] / FPS;
        lineStart = Math.max(0.02, Math.min(absOverride[0] - sceneStart, sceneDuration - 0.35));
        lineEnd = Math.max(lineStart + 0.3, Math.min(absOverride[1] - sceneStart, sceneDuration - 0.05));
      }
      blocks.push(
        `${index}\n${timecode(sceneStart + lineStart)} --> ${timecode(sceneStart + lineEnd)}\n${line}\n`,
      );
      captionEntries.push({
        start: Math.round(lineStart * FPS) + sceneStartFrame,
        end: Math.round(lineEnd * FPS) + sceneStartFrame,
        text: line,
      });
      previousEnd = lineEnd;
      index += 1;
    });
  });

  if (process.env.TIMINGS) {
    console.log(`\nSEG ${i + 1} start=${sceneStart.toFixed(2)}`);
    sentences.forEach((sentence, sentenceIndex) => {
      const group = groups.length === sentences.length ? groups[sentenceIndex] : intervals;
      console.log(
        `  ${String(sentenceIndex + 1).padStart(2)}  ${group[0][0].toFixed(2)}-${group[group.length - 1][1].toFixed(2)}  ${sentence}`,
      );
    });
  }

  totalDuration += wav.data.length / (wav.channels * (wav.bits / 8) * wav.sampleRate);
  sceneCursor += SCENE_FRAMES[i] / FPS;
}

fs.mkdirSync('out', { recursive: true });
fs.writeFileSync('out/promo-full.srt', blocks.join('\n'), 'utf8');

const ts = [
  '// 由 scripts/make-srt-v2.mjs 生成，时间单位为帧。',
  'export type CaptionCue = { start: number; end: number; text: string };',
  '',
  'export const CAPTIONS: CaptionCue[] = [',
  ...captionEntries.map(
    (cue) => `  { start: ${cue.start}, end: ${cue.end}, text: '${cue.text.replace(/'/g, "\\'")}' },`,
  ),
  '];',
  '',
].join('\n');
fs.writeFileSync('src/v2/captions.ts', ts, 'utf8');

console.log(
  `已生成 out/promo-full.srt 与 src/v2/captions.ts，共 ${blocks.length} 条，视频时间轴 ${sceneCursor.toFixed(1)} 秒，配音总时长 ${totalDuration.toFixed(1)} 秒。`,
);
