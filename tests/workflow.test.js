const test = require('node:test');
const assert = require('node:assert/strict');
const { assertCanPass, assertCanRelease } = require('../src/domain/workflow');

const task = {
  id: 'task-1', status: 'blocked',
  versions: [{ id: 'v1', versionNumber: 1, report: { overallLevel: 'red' } }]
};

test('红色原稿不能由内容编辑直接通过', () => {
  assert.throws(() => assertCanPass(task, { versionId: 'v1', role: 'editor', confirmed: true }), (error) => {
    assert.equal(error.code, 'WORKFLOW_BLOCKED');
    assert.equal(error.status, 409);
    return true;
  });
});

test('人工复审放行必须填写理由', () => {
  const underReview = { ...task, status: 'under_review' };
  assert.throws(() => assertCanRelease(underReview, { versionId: 'v1', role: 'reviewer', reason: '  ' }), (error) => error.code === 'RELEASE_REASON_REQUIRED');
});

test('橙色必须修改，黄色需要明确确认风险提示', () => {
  const orange = { ...task, versions: [{ id: 'v1', versionNumber: 1, report: { overallLevel: 'orange' } }] };
  assert.throws(() => assertCanPass(orange, { versionId: 'v1', role: 'editor', confirmed: true }), (error) => error.code === 'REVISION_REQUIRED');
  const yellow = { ...task, versions: [{ id: 'v1', versionNumber: 1, report: { overallLevel: 'yellow' } }] };
  assert.throws(() => assertCanPass(yellow, { versionId: 'v1', role: 'editor', confirmed: false }), (error) => error.code === 'CONFIRMATION_REQUIRED');
  assert.equal(assertCanPass(yellow, { versionId: 'v1', role: 'editor', confirmed: true }).id, 'v1');
});
