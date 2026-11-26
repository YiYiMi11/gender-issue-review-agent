const test = require('node:test');
const assert = require('node:assert/strict');
const { generateReportPdf } = require('../src/services/pdf-report');

const task = {
  id: 'task-demo', scenario: 'marketing', platform: 'wechat', status: 'reviewed', createdAt: '2026-11-26T08:00:00.000Z',
  versions: [{ id: 'v1', versionNumber: 1, text: '让妈妈洗衣更轻松', createdAt: '2026-11-26T08:00:00.000Z', report: {
    overallLevel: 'yellow', action: 'review_recommended', model: 'deepseek-flash', knowledgeBaseVersion: 'v1',
    dimensions: {
      genderEthics: { level: 'yellow', summary: '存在角色刻板印象', issues: [{ id: 'i1', quote: '妈妈', dimension: 'genderEthics', evidenceType: 'gender_ethics_risk', level: 'yellow', ruleCode: 'Y-02', rationale: '将家务与母亲角色绑定', confidence: 'medium', highlights: [{ text: '妈妈', reason: '将家务与母亲角色绑定', level: 'yellow', location: { start: 1, end: 3 } }], legalBasis: [], rewriteSuggestions: [{ text: '让全家洗衣更轻松', rationale: '使用中性称谓' }] }] },
      publicMorality: { level: 'green', summary: '通过', issues: [] }
    }, editorialSuggestions: [], issueCounts: { green: 0, yellow: 1, orange: 0, red: 0 }
  } }],
  events: [{ id: 'e1', versionId: 'v1', type: 'review_completed', actor: 'editor', reason: '', createdAt: '2026-11-26T08:00:00.000Z' }]
};

test('PDF 生成器输出含中文字体的有效文件', async () => {
  const buffer = await generateReportPdf(task, task.versions[0]);
  assert.equal(buffer.subarray(0, 4).toString(), '%PDF');
  assert.ok(buffer.length > 5000);
  assert.ok(buffer.includes(Buffer.from('NotoSansCJKsc-Regular')));
  assert.ok(buffer.includes(Buffer.from('/Subtype /Highlight')));
});
