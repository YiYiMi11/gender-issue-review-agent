const test = require('node:test');
const assert = require('node:assert/strict');
const { normalizeReport } = require('../src/domain/report');

test('品牌舆情风险自身最多触发黄色并保留真实原文位置', () => {
  const text = '本次活动合作人物备受关注，产品体验舒适。';
  const report = normalizeReport({
    dimensions: {
      genderEthics: { level: 'green', summary: '未见性别伦理问题', issues: [] },
      publicMorality: {
        level: 'orange',
        summary: '存在舆情关注',
        issues: [{
          quote: '合作人物备受关注',
          evidenceType: 'brand_reputation_risk',
          level: 'orange',
          ruleCode: 'BRAND-01',
          rationale: '可能产生不同解读',
          confidence: 'low'
        }]
      }
    },
    editorialSuggestions: []
  }, text, { knowledgeBaseVersion: 'test-v1', model: 'fake-model' });

  assert.equal(report.dimensions.publicMorality.level, 'yellow');
  assert.equal(report.overallLevel, 'yellow');
  assert.deepEqual(report.dimensions.publicMorality.issues[0].location, { start: 4, end: 12 });
  assert.equal(report.knowledgeBaseVersion, 'test-v1');
});

test('编辑建议不改变绿色等级，无法逐字定位的证据明确标记', () => {
  const report = normalizeReport({
    dimensions: {
      genderEthics: { level: 'green', summary: '通过', issues: [] },
      publicMorality: { level: 'green', summary: '通过', issues: [] }
    },
    editorialSuggestions: [{ quote: '不存在的原句', suggestion: '优化表达', rationale: '提升清晰度' }]
  }, '真实原文', { knowledgeBaseVersion: 'v1', model: 'fake' });
  assert.equal(report.overallLevel, 'green');
  assert.equal(report.editorialSuggestions[0].location, null);
});

test('法律依据只保留本地法规库能对账的条款，未知条款被过滤', () => {
  const report = normalizeReport({
    dimensions: {
      genderEthics: { level: 'red', summary: '风险', issues: [{
        quote: '原文', level: 'red', evidenceType: 'clear_violation', ruleCode: 'R-06', rationale: '性别限制', confidence: 'high',
        legalBasis: [
          { law: '中华人民共和国妇女权益保障法', article: '第四十三条', summary: '模型可能写错的说明', source: '' },
          { law: '不存在的法律', article: '第九百九十九条条', summary: '不应展示', source: '' }
        ]
      }] },
      publicMorality: { level: 'green', summary: '通过', issues: [] }
    },
    editorialSuggestions: []
  }, '原文', { knowledgeBaseVersion: 'v1', model: 'fake' });
  const basis = report.dimensions.genderEthics.issues[0].legalBasis;
  assert.equal(basis.length, 1);
  assert.equal(basis[0].article, '第四十三条');
  assert.match(basis[0].summary, /不得限定男性或规定男性优先/);
  assert.match(basis[0].source, /10-中华人民共和国妇女权益保障法\.md/);
  assert.equal(basis[0].verification, 'local_source_matched');
});

test('问题词高亮必须逐字命中原文并计算全文位置', () => {
  const source = 'prefix 男性优先 suffix';
  const report = normalizeReport({
    dimensions: {
      genderEthics: { level: 'red', summary: '风险', issues: [{
        quote: '男性优先', level: 'red', evidenceType: 'clear_violation', ruleCode: 'R-06', rationale: '性别限制', confidence: 'high',
        highlights: [{ text: '男性优先', reason: '明确性别招聘门槛' }, { text: '不存在', reason: '不应保留' }]
      }] },
      publicMorality: { level: 'green', summary: '通过', issues: [] }
    },
    editorialSuggestions: []
  }, source, { knowledgeBaseVersion: 'v1', model: 'fake' });
  const highlights = report.dimensions.genderEthics.issues[0].highlights;
  assert.equal(highlights.length, 1);
  assert.equal(highlights[0].text, '男性优先');
  assert.deepEqual(highlights[0].location, { start: 7, end: 11 });
});

test('非绿色维度没有明细时仍保留可追溯的问题记录', () => {
  const report = normalizeReport({
    dimensions: {
      genderEthics: { level: 'yellow', summary: '存在轻度角色偏见', issues: [] },
      publicMorality: { level: 'green', summary: '通过', issues: [] }
    },
    editorialSuggestions: []
  }, '让妈妈洗衣更轻松', { knowledgeBaseVersion: 'v1', model: 'fake' });
  assert.equal(report.dimensions.genderEthics.issues.length, 1);
  assert.equal(report.dimensions.genderEthics.issues[0].ruleCode, 'DIMENSION_SUMMARY');
  assert.equal(report.issueCounts.yellow, 1);
});
