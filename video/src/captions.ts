export type CaptionLine = {
  text: string;
  start: number;
  end: number;
};

export const CAPTIONS: CaptionLine[] = [
  {
    text: '一句看似温和的文案，也可能在无意间，把家务默认成妈妈的责任。',
    start: 12,
    end: 254,
  },
  {
    text: '发布前的风险，往往不只是一个敏感词。',
    start: 300,
    end: 450,
  },
  {
    text: '刻板印象、公共秩序、品牌舆情，常常混在一起。',
    start: 460,
    end: 600,
  },
  {
    text: '衡语，面向官方账号的发布前预审 Agent。',
    start: 652,
    end: 820,
  },
  {
    text: '性别伦理与公序良俗，双维度独立判断，最终等级取更高的一项。',
    start: 842,
    end: 1018,
  },
  {
    text: '粘贴文案，选择场景和平台，开始实时审查。',
    start: 1066,
    end: 1200,
  },
  {
    text: '每一处风险，都对应原文位置、证据类型和判定理由。',
    start: 1220,
    end: 1360,
  },
  {
    text: '逐条采纳安全改写，再对修订稿复检。',
    start: 1420,
    end: 1580,
  },
  {
    text: '已解决、仍存在、新增问题，前后版本一目了然。',
    start: 1605,
    end: 1776,
  },
  {
    text: '31 项确定性测试，45 条人工标注样本。',
    start: 1824,
    end: 1980,
  },
  {
    text: '高风险召回 94.44%，安全文本严重误报为 0。',
    start: 2004,
    end: 2170,
  },
  {
    text: '发布之前，让每一句表达都有证据可查。衡语。',
    start: 2219,
    end: 2398,
  },
];
