const test = require('node:test');
const assert = require('node:assert/strict');
const { assertCanPass, assertCanSubmitReview, assertCanRelease } = require('../src/domain/workflow');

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

test('任何风险等级和任务状态都可提交人工复审', () => {
  const green = { ...task, status: 'passed', versions: [{ id: 'v1', versionNumber: 1, report: { overallLevel: 'green' } }] };
  assert.equal(assertCanSubmitReview(green, { versionId: 'v1', role: 'editor' }).id, 'v1');
  const released = { ...task, status: 'released' };
  assert.equal(assertCanSubmitReview(released, { versionId: 'v1', role: 'editor' }).id, 'v1');
});

test('复审员无需事先提交即可填写理由放行', () => {
  const green = { ...task, status: 'reviewed', versions: [{ id: 'v1', versionNumber: 1, report: { overallLevel: 'green' } }] };
  assert.equal(assertCanRelease(green, { versionId: 'v1', role: 'reviewer', reason: '人工确认无误' }).id, 'v1');
});

test('橙色必须修改，黄色需要明确确认风险提示', () => {
  const orange = { ...task, versions: [{ id: 'v1', versionNumber: 1, report: { overallLevel: 'orange' } }] };
  assert.throws(() => assertCanPass(orange, { versionId: 'v1', role: 'editor', confirmed: true }), (error) => error.code === 'REVISION_REQUIRED');
  const yellow = { ...task, versions: [{ id: 'v1', versionNumber: 1, report: { overallLevel: 'yellow' } }] };
  assert.throws(() => assertCanPass(yellow, { versionId: 'v1', role: 'editor', confirmed: false }), (error) => error.code === 'CONFIRMATION_REQUIRED');
  assert.equal(assertCanPass(yellow, { versionId: 'v1', role: 'editor', confirmed: true }).id, 'v1');
});
