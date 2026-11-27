const test = require('node:test');
const assert = require('node:assert/strict');
const { DemoPresetLibrary, buildDemoReport, normalizeText } = require('../src/demo/preset-library');

const library = new DemoPresetLibrary();

test('预置包覆盖营销、招聘、公关声明三组演示案例', () => {
  const cases = library.list();
  assert.equal(library.size, 3);
  assert.deepEqual(cases.map((item) => item.key), ['marketing', 'recruitment', 'statement']);
  for (const item of cases) assert.ok(item.stages.includes('initial'));
});

test('营销主案例包含采纳建议后的复检留档', () => {
  const initial = library.match({
    text: '妈妈，您先用。\n\n这个母亲节，让洗衣凝珠帮妈妈减轻负担，让妈妈洗衣更轻松。把更多时间留给她自己，也把更多关爱带给家人。',
    scenario: 'marketing',
    platform: 'wechat'
  });
  assert.equal(initial.stage, 'initial');
  assert.equal(initial.report.overallLevel, 'yellow');

  const revised = library.match({
    text: '妈妈，您先用。\n\n这个母亲节，让洗衣凝珠帮家人减轻日常洗衣负担，让家务更轻松。把更多时间留给她自己，也把更多关爱带给家人。',
    scenario: 'marketing',
    platform: 'wechat'
  });
  assert.equal(revised.stage, 'revised');
  assert.equal(revised.report.overallLevel, 'yellow');
});

test('预置回放只匹配相同场景、平台和逐字文本', () => {
  const text = '招聘销售工程师 2 名。因岗位需要经常出差，男性优先，女生一般难以适应高强度工作。我们提供具有竞争力的薪酬与培训机会。';
  assert.equal(library.match({ text, scenario: 'marketing', platform: 'wechat' }), null);
  assert.equal(library.match({ text, scenario: 'recruitment', platform: 'weibo' }), null);
  assert.equal(library.match({ text: `${text}\n`, scenario: 'recruitment', platform: 'wechat' }).stage, 'initial');
  assert.equal(normalizeText(' 第一行\r\n第二行 '), '第一行\n第二行');
});

test('演示报告带明确回放标记并移除旧版本对比', () => {
  const entry = library.match({
    text: '我们注意到有网友评论“女人就是事多”。这类以性别概括用户行为的说法并不恰当。我们重视每一位用户的反馈，已启动内部核查，并将公布处理进展。',
    scenario: 'public_statement',
    platform: 'weibo'
  });
  const report = buildDemoReport({ ...entry, report: { ...entry.report, comparison: { previousLevel: 'green' } } }, {
    knowledgeBaseVersion: 'test-kb',
    modelLabel: '演示回放 · 测试模型',
    source: '本地留档'
  });
  assert.equal(report.demo, true);
  assert.equal(report.demoStage, 'initial');
  assert.equal(report.demoCase, 'statement');
  assert.equal(report.model, '演示回放 · 测试模型');
  assert.equal(report.knowledgeBaseVersion, 'test-kb');
  assert.equal(report.comparison, undefined);
  assert.equal(report.overallLevel, 'green');
});
