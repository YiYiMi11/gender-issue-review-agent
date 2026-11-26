const test = require('node:test');
const assert = require('node:assert/strict');
const { maxLevel } = require('../src/domain/risk');

test('双维度结论取更高风险等级', () => {
  assert.equal(maxLevel('green', 'orange'), 'orange');
});
