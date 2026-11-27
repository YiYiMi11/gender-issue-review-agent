import fs from 'node:fs';
import path from 'node:path';

const API_KEY = process.env.MIMO_API_KEY;
const VOICE = process.env.MIMO_VOICE || '冰糖';
const OUT_DIR = path.resolve('public/audio/voiceover');

if (!API_KEY) {
  console.error('缺少 MIMO_API_KEY。请先在本地环境变量中配置，再运行。');
  process.exit(1);
}

const scenes = [
  {
    file: 'scene-01.wav',
    style:
      '沉稳、克制、可信的纪录片旁白女声。语速稍慢，气息稳定，停顿自然，语气平和但有判断力。开头略带反思感，不要新闻播报腔，不要甜美撒娇，不要夸张情绪。',
    text: '一句看似温和的文案，也可能在无意间，把家务默认成妈妈的责任。',
  },
  {
    file: 'scene-02.wav',
    style:
      '沉稳、克制、可信的纪录片旁白女声。语速稍慢，语气严肃但不夸张，停顿自然，像在陈述事实。不要新闻播报腔，不要煽情。',
    text: '发布前的风险，往往不只是一个敏感词。刻板印象、公共秩序、品牌舆情，常常混在一起。',
  },
  {
    file: 'scene-03.wav',
    style:
      '沉稳、克制、可信的品牌旁白女声。语速稍慢，吐字清晰，语气自信而平和，介绍产品但不做广告腔，不要夸张上扬。',
    text: '衡语，面向官方账号的发布前预审 Agent。性别伦理与公序良俗，双维度独立判断，最终等级取更高的一项。',
  },
  {
    file: 'scene-04.wav',
    style:
      '沉稳、自然、可信的讲解女声。语速适中，像在向同事演示产品，停顿自然，重点清楚，不要新闻播报腔。',
    text: '粘贴文案，选择场景和平台，开始实时审查。每一处风险，都对应原文位置、证据类型和判定理由。',
  },
  {
    file: 'scene-05.wav',
    style:
      '沉稳、克制的旁白女声。语气平静、有确认感，强调变化和结果，停顿自然，不要夸张，不要广告腔。',
    text: '逐条采纳安全改写，再对修订稿复检。已解决、仍存在、新增问题，前后版本一目了然。',
  },
  {
    file: 'scene-06.wav',
    style:
      '沉稳、客观、可信的旁白女声。语速稍慢，数字清晰，语气有证据感，不要煽情，不要新闻播报腔。',
    text: '三十一项确定性测试，四十五条人工标注样本，高风险召回百分之九十四点四四，安全文本严重误报为零。',
  },
  {
    file: 'scene-07.wav',
    style:
      '沉稳、克制、温暖但不煽情的品牌旁白女声。语速稍慢，句尾收得干净，留有余味，不要广告腔。',
    text: '发布之前，让每一句表达都有证据可查。衡语。',
  },
];

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function requestScene(scene, attempt = 1) {
  const response = await fetch('https://api.xiaomimimo.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'api-key': API_KEY,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'mimo-v2.5-tts',
      messages: [
        { role: 'user', content: scene.style },
        { role: 'assistant', content: scene.text },
      ],
      audio: { format: 'wav', voice: VOICE },
    }),
  });

  const json = await response.json();
  const audio = json?.choices?.[0]?.message?.audio?.data;

  if (!response.ok || !audio) {
    if (attempt < 3 && (response.status === 429 || response.status >= 500)) {
      await sleep(1200 * attempt);
      return requestScene(scene, attempt + 1);
    }
    throw new Error(`${scene.file}: ${response.status} ${JSON.stringify(json).slice(0, 300)}`);
  }

  fs.writeFileSync(path.join(OUT_DIR, scene.file), Buffer.from(audio, 'base64'));
  console.log(`已生成 ${scene.file}`);
}

async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  console.log(`使用音色：${VOICE}`);
  for (const scene of scenes) {
    await requestScene(scene);
    await sleep(350);
  }
  console.log('全部配音生成完成。');
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
