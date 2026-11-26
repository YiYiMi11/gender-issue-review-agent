const { AppError } = require('../lib/errors');

function currentVersion(task, versionId) {
  const version = task.versions.find((item) => item.id === versionId);
  if (!version) throw new AppError('VERSION_NOT_FOUND', '审查版本不存在', 404);
  const latest = task.versions[task.versions.length - 1];
  if (latest.id !== version.id) throw new AppError('VERSION_NOT_CURRENT', '只能对最新版本执行工作流操作', 409);
  return version;
}

function assertCanPass(task, { versionId, role, confirmed }) {
  if (role !== 'editor') throw new AppError('ROLE_ACTION_INVALID', '内容确认通过需由内容编辑角色操作', 403);
  const version = currentVersion(task, versionId);
  const level = version.report.overallLevel;
  if (level === 'red') throw new AppError('WORKFLOW_BLOCKED', '红色内容在工作台内拦截，需修改复检或提交人工复审', 409);
  if (level === 'orange') throw new AppError('REVISION_REQUIRED', '橙色内容需修改并复检后才能通过', 409);
  if (level === 'yellow' && confirmed !== true) throw new AppError('CONFIRMATION_REQUIRED', '黄色内容需确认已理解风险提示', 400);
  if (['passed', 'released'].includes(task.status)) throw new AppError('WORKFLOW_ALREADY_COMPLETE', '当前任务已经完成通过或放行', 409);
  return version;
}

function assertCanSubmitReview(task, { versionId, role }) {
  if (role !== 'editor') throw new AppError('ROLE_ACTION_INVALID', '提交人工复审需由内容编辑角色操作', 403);
  const version = currentVersion(task, versionId);
  if (version.report.overallLevel !== 'red') throw new AppError('REVIEW_NOT_REQUIRED', '只有红色内容需要执行此提交流程', 409);
  if (task.status === 'released') throw new AppError('WORKFLOW_ALREADY_COMPLETE', '当前任务已人工放行', 409);
  return version;
}

function assertCanRelease(task, { versionId, role, reason }) {
  if (role !== 'reviewer') throw new AppError('ROLE_ACTION_INVALID', '人工放行需由复审员角色操作', 403);
  if (typeof reason !== 'string' || !reason.trim()) throw new AppError('RELEASE_REASON_REQUIRED', '人工复审放行必须填写理由', 400);
  const version = currentVersion(task, versionId);
  if (version.report.overallLevel !== 'red') throw new AppError('RELEASE_NOT_APPLICABLE', '当前版本不是红色拦截状态', 409);
  if (task.status !== 'under_review') throw new AppError('REVIEW_NOT_SUBMITTED', '请先由内容编辑提交人工复审', 409);
  return version;
}

module.exports = { assertCanPass, assertCanSubmitReview, assertCanRelease };
