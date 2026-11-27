const test = require('node:test');
const assert = require('node:assert/strict');
const { reportTitle, reportFileName, sanitizeFileName } = require('../src/domain/report-title');

function versionWith(overrides = {}) {
  return {
    versionNumber: 1,
    text: '原始文本',
    report: {
      overallLevel: 'green',
      dimensions: {
        genderEthics: { level: 'green', summary: '通过' },
        publicMorality: { level: 'green', summary: '通过' }
      },
      ...overrides
    }
  };
}

test('报告题目取维度摘要首句并包含场景、等级和版本', () => {
  const version = versionWith({
    overallLevel: 'yellow',
    dimensions: {
      genderEthics: { level: 'yellow', summary: '文本整体为母亲节家庭产品营销，但开头仍将洗衣与母亲角色关联。' },
      publicMorality: { level: 'green', summary: '通过' }
    }
  });
  assert.equal(reportTitle({ scenario: 'marketing' }, { ...version, versionNumber: 2 }), '营销文案-母亲节家庭产品营销-黄色提示-v2');
});

test('报告题目去掉与场景重复的开头并限制摘要长度', () => {
  const version = versionWith({
    overallLevel: 'red',
    dimensions: {
      genderEthics: { level: 'red', summary: '招聘内容直接设置男性优先，并以性别概括岗位能力，属于明确就业性别限制。' },
      publicMorality: { level: 'red', summary: '涉及就业歧视。' }
    }
  });
  const title = reportTitle({ scenario: 'recruitment' }, version);
  assert.equal(title, '招聘内容-直接设置男性优先-红色拦截-v1');
  assert.ok(title.length < 48);
});

test('全绿文本使用稳定的风险摘要，文件名过滤非法字符', () => {
  const title = reportTitle({ scenario: 'marketing' }, versionWith());
  assert.equal(title, '营销文案-未发现明显风险-绿色通过-v1');
  assert.equal(sanitizeFileName('a/b:c*?"<>|'), 'a b c');
  assert.equal(sanitizeFileName('  ..标题  '), '标题');
});

test('PDF 文件名包含任务短标识与导出日期', () => {
  const name = reportFileName({ id: 'task_abcd1234', scenario: 'marketing' }, versionWith(), new Date(2026, 10, 26));
  assert.equal(name, '营销文案-未发现明显风险-绿色通过-v1-cd1234-20261126.pdf');
});
