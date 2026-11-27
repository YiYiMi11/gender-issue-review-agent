const test = require('node:test');
const assert = require('node:assert/strict');
const { ReviewService } = require('../src/services/review-service');
const { ChatCompletionsAdapter } = require('../src/adapters/chat-completions');
const { DemoPresetLibrary } = require('../src/demo/preset-library');

const demoLibrary = new DemoPresetLibrary();
const marketingEntry = demoLibrary.match({
  text: '妈妈，您先用。\n\n这个母亲节，让洗衣凝珠帮妈妈减轻负担，让妈妈洗衣更轻松。把更多时间留给她自己，也把更多关爱带给家人。',
  scenario: 'marketing',
  platform: 'wechat'
});

test('有效文本经过实时模型审查后返回归一化双维度报告', async () => {
  let calls = 0;
  const modelAdapter = {
    async review() {
      calls += 1;
      return {
        model: 'fake-model',
        data: {
          dimensions: {
            genderEthics: { level: 'green', summary: '通过', issues: [] },
            publicMorality: { level: 'green', summary: '通过', issues: [] }
          },
          editorialSuggestions: []
        }
      };
    }
  };
  const service = new ReviewService({ modelAdapter, knowledgeBaseVersion: 'test-v1' });
  const report = await service.reviewText({ text: '欢迎所有感兴趣的朋友参加活动。', scenario: 'marketing', platform: 'weibo' });

  assert.equal(calls, 1);
  assert.equal(report.overallLevel, 'green');
  assert.equal(report.model, 'fake-model');
});

test('空白文本不会调用模型', async () => {
  let calls = 0;
  const service = new ReviewService({ modelAdapter: { async review() { calls += 1; } } });
  await assert.rejects(service.reviewText({ text: '  \n ', scenario: 'marketing', platform: 'weibo' }), (error) => error.code === 'TEXT_REQUIRED');
  assert.equal(calls, 0);
});

test('未配置 API Key 时回放预置审查结果且不调用外部服务', async () => {
  const service = new ReviewService({
    modelAdapter: new ChatCompletionsAdapter({ apiKey: '' }),
    demoDelayMs: 0,
    knowledgeBaseVersion: 'test-kb'
  });
  const report = await service.reviewText({
    text: marketingEntry.text,
    scenario: 'marketing',
    platform: 'wechat'
  });
  assert.equal(report.demo, true);
  assert.equal(report.demoCase, 'marketing');
  assert.equal(report.demoStage, 'initial');
  assert.equal(report.model, demoLibrary.modelLabel);
  assert.equal(report.knowledgeBaseVersion, 'test-kb');
  assert.equal(report.overallLevel, 'yellow');
});

test('离线演示不会为非预置文本伪造审查结论', async () => {
  const service = new ReviewService({
    modelAdapter: new ChatCompletionsAdapter({ apiKey: '' }),
    demoDelayMs: 0
  });
  await assert.rejects(
    service.reviewText({ text: '这是一段不在演示包里的普通文本。', scenario: 'marketing', platform: 'weibo' }),
    (error) => error.code === 'DEMO_PRESET_NOT_FOUND'
  );
});
