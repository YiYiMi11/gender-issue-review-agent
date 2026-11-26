const test = require('node:test');
const assert = require('node:assert/strict');
const { ReviewService } = require('../src/services/review-service');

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
