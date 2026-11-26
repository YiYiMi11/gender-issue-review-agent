const test = require('node:test');
const assert = require('node:assert/strict');
const { compareReports } = require('../src/domain/compare');

const issue = (ruleCode, quote) => ({ id: `${ruleCode}-${quote}`, dimension: 'genderEthics', ruleCode, quote, level: 'yellow' });
const report = (level, issues) => ({ overallLevel: level, dimensions: { genderEthics: { level, issues }, publicMorality: { level: 'green', issues: [] } }, issueCounts: { yellow: issues.length, orange: 0, red: 0 } });

test('复检对比识别仍存在、已解决和新增问题', () => {
  const previous = report('yellow', [issue('Y-01', '旧问题'), issue('Y-02', '将消失')]);
  const current = report('orange', [issue('Y-01', '旧问题'), issue('O-01', '新问题')]);
  const comparison = compareReports(previous, current);
  assert.deepEqual(comparison.persistent.map((item) => item.quote), ['旧问题']);
  assert.deepEqual(comparison.resolved.map((item) => item.quote), ['将消失']);
  assert.deepEqual(comparison.added.map((item) => item.quote), ['新问题']);
  assert.equal(comparison.previousLevel, 'yellow');
  assert.equal(comparison.currentLevel, 'orange');
});
