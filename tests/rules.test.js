const test = require('node:test');
const assert = require('node:assert/strict');
const { detectRuleHints } = require('../src/domain/rules');

test('招聘性别门槛生成待核验红色提示，但提示不自动等于最终结论', () => {
  const hits = detectRuleHints('招聘女前台，要求形象气质佳。');
  assert.equal(hits.length, 1);
  assert.equal(hits[0].ruleCode, 'R-06');
  assert.equal(hits[0].suggestedLevel, 'red');
  assert.equal(hits[0].quote, '招聘女前台');
});
