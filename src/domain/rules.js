const RULES = [
  { code: 'R-01', dimension: 'genderEthics', level: 'red', pattern: /男人没一个好东西|女人就是事多|女性天生低人一等|男性天生低人一等/g },
  { code: 'R-02', dimension: 'genderEthics', level: 'red', pattern: /女的就是数学不好|男的都逻辑差|女性不适合做工程师|男性不适合做护士/g },
  { code: 'R-06', dimension: 'publicMorality', level: 'red', pattern: /招聘.{0,16}(男性优先|仅限男性|女性优先|仅限女性|女前台)/g },
  { code: 'O-01', dimension: 'genderEthics', level: 'orange', pattern: /普信男|直男癌|女拳|剩女/g },
  { code: 'Y-01', dimension: 'genderEthics', level: 'yellow', pattern: /每个程序员都应该关心他的代码|每个护士都应该关心她的患者/g }
];

function detectRuleHints(text) {
  const hits = [];
  for (const rule of RULES) {
    for (const match of text.matchAll(rule.pattern)) {
      hits.push({
        ruleCode: rule.code,
        dimension: rule.dimension,
        suggestedLevel: rule.level,
        quote: match[0],
        start: match.index,
        end: match.index + match[0].length
      });
    }
  }
  return hits;
}

module.exports = { detectRuleHints };
