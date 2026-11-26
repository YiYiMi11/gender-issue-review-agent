const DIGITS = ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九'];
const NUMBERS = {
  一: 1, 二: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9,
  十: 10, 百: 100, 千: 1000
};

function chineseNumber(value) {
  let total = 0;
  let current = 0;
  for (const character of value) {
    if (DIGITS.includes(character)) {
      current = DIGITS.indexOf(character);
    } else if (NUMBERS[character] >= 10) {
      if (!current) current = 1;
      total += current * NUMBERS[character];
      current = 0;
    }
  }
  return total + current;
}

function articleKey(value) {
  const cleaned = String(value || '').replace(/第|条|（|）|\(|\)|\s/g, '');
  return /^\d+$/.test(cleaned) ? Number(cleaned) : chineseNumber(cleaned);
}

const BASIS = [
  {
    law: '中华人民共和国妇女权益保障法', article: '第二十条', articleNumber: 20,
    summary: '妇女的人格尊严不受侵犯，禁止用侮辱、诽谤等方式损害妇女的人格尊严。',
    source: 'knowledge/sources/10-中华人民共和国妇女权益保障法.md'
  },
  {
    law: '中华人民共和国妇女权益保障法', article: '第二十八条', articleNumber: 28,
    summary: '妇女的姓名权、肖像权、名誉权、荣誉权、隐私权和个人信息等人格权益受法律保护。',
    source: 'knowledge/sources/10-中华人民共和国妇女权益保障法.md'
  },
  {
    law: '中华人民共和国妇女权益保障法', article: '第四十三条', articleNumber: 43,
    summary: '用人单位在招录（聘）过程中，除国家另有规定外，不得限定男性或规定男性优先，不得以性别为由拒绝录用或差别化提高录用标准。',
    source: 'knowledge/sources/10-中华人民共和国妇女权益保障法.md'
  },
  {
    law: '中华人民共和国妇女权益保障法', article: '第八十三条', articleNumber: 83,
    summary: '用人单位违反第四十三条等规定的，由人力资源和社会保障部门责令改正；拒不改正或者情节严重的，可依法处罚款。',
    source: 'knowledge/sources/10-中华人民共和国妇女权益保障法.md'
  },
  {
    law: '中华人民共和国广告法', article: '第九条', articleNumber: 9,
    summary: '广告不得含有妨碍社会公共秩序或者违背社会良好风尚、含有性别歧视等禁止情形。',
    source: 'knowledge/sources/09-中华人民共和国广告法.md'
  }
];

function resolveLegalBasis(items) {
  if (!Array.isArray(items)) return [];
  const resolved = [];
  for (const item of items.slice(0, 10)) {
    const law = String(item?.law || '').trim();
    const article = String(item?.article || '').trim();
    if (!law || !article) continue;
    const number = articleKey(article);
    const match = BASIS.find((basis) => (law.includes(basis.law) || basis.law.includes(law)) && basis.articleNumber === number);
    if (match && !resolved.some((basis) => basis.law === match.law && basis.article === match.article)) {
      resolved.push({ ...match, verification: 'local_source_matched' });
    }
  }
  return resolved;
}

module.exports = { resolveLegalBasis, articleKey };
