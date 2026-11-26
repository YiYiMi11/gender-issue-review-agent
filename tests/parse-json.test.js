const test = require('node:test');
const assert = require('node:assert/strict');
const { parseModelJson } = require('../src/lib/parse-json');

test('仅修复根对象缺失的最后一个右花括号', () => {
  assert.deepEqual(parseModelJson('{"dimensions":{}'), { dimensions: {} });
});

test('尾随逗号和未闭合嵌套结构不会被擅自修复', () => {
  assert.throws(() => parseModelJson('{"dimensions":{},}'));
  assert.throws(() => parseModelJson('{"dimensions":[{}'));
});
