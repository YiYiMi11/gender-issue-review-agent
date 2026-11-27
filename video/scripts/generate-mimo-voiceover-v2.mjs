import fs from 'node:fs';
import path from 'node:path';
import { VOICEOVER_SEGMENTS } from './voiceover-v2-text.mjs';

const API_KEY = process.env.MIMO_API_KEY;
const VOICE = process.env.MIMO_VOICE || '冰糖';
const OUT_DIR = path.resolve('public/audio/voiceover-v2');

if (!API_KEY) {
  console.error('缺少 MIMO_API_KEY。请先在本地环境变量中配置，再运行。');
  process.exit(1);
}

const style =
  '沉稳、克制、可信的纪录片旁白女声。语速适中偏慢，吐字清晰，停顿自然，像向评委完整演示一个产品。语气平和但有判断力，重点句稍微加重，不要新闻播报腔，不要甜美撒娇，不要夸张煽情，不要广告腔。';

const segments = VOICEOVER_SEGMENTS.map((lines, index) => ({
  file: `segment-0${index + 1}.wav`,
  text: lines.join(''),
}));

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function wavDuration(file) {
  const buffer = fs.readFileSync(file);
  if (buffer.toString('ascii', 0, 4) !== 'RIFF') return 0;
  let offset = 12;
  let byteRate = 0;
  while (offset + 8 <= buffer.length) {
    const id = buffer.toString('ascii', offset, offset + 4);
    const size = buffer.readUInt32LE(offset + 4);
    if (id === 'fmt ') byteRate = buffer.readUInt32LE(offset + 16);
    if (id === 'data' && byteRate) return size / byteRate;
    offset += 8 + size + (size % 2);
  }
  return 0;
}

async function requestSegment(segment, attempt = 1) {
  const response = await fetch('https://api.xiaomimimo.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'api-key': API_KEY,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'mimo-v2.5-tts',
      messages: [
        { role: 'user', content: style },
        { role: 'assistant', content: segment.text },
      ],
      audio: { format: 'wav', voice: VOICE },
    }),
  });

  const json = await response.json();
  const audio = json?.choices?.[0]?.message?.audio?.data;

  if (!response.ok || !audio) {
    if (attempt < 3 && (response.status === 429 || response.status >= 500)) {
      await sleep(1200 * attempt);
      return requestSegment(segment, attempt + 1);
    }
    throw new Error(`${segment.file}: ${response.status} ${JSON.stringify(json).slice(0, 300)}`);
  }

  const target = path.join(OUT_DIR, segment.file);
  fs.writeFileSync(target, Buffer.from(audio, 'base64'));
  console.log(`已生成 ${segment.file}，${wavDuration(target).toFixed(2)} 秒`);
}

async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  console.log(`使用音色：${VOICE}`);
  const only = process.env.MIMO_ONLY
    ? Number(process.env.MIMO_ONLY)
    : null;
  const targets = only ? segments.filter((_, index) => index + 1 === only) : segments;
  let total = 0;
  for (const segment of targets) {
    await requestSegment(segment);
    total += wavDuration(path.join(OUT_DIR, segment.file));
    await sleep(350);
  }
  console.log(`配音生成完成，本次 ${targets.length} 段，总时长约 ${total.toFixed(1)} 秒。`);
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
