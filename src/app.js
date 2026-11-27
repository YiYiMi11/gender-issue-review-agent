const path = require('node:path');
const express = require('express');
const { ReviewService, SCENARIOS, PLATFORMS } = require('./services/review-service');
const { providerList } = require('./domain/model-providers');
const { ReviewRepository } = require('./storage/review-repository');
const { generateReportPdf } = require('./services/pdf-report');
const { compareReports } = require('./domain/compare');
const { assertCanPass, assertCanSubmitReview, assertCanRelease } = require('./domain/workflow');
const { reportFileName, exportDateStamp } = require('./domain/report-title');
const { AppError } = require('./lib/errors');

function asyncRoute(handler) {
  return (req, res, next) => Promise.resolve(handler(req, res, next)).catch(next);
}

function requiredTask(repository, id) {
  const task = repository.getTask(id);
  if (!task) throw new AppError('TASK_NOT_FOUND', '审查任务不存在', 404);
  return task;
}

function modelConfigFromRequest(req) {
  const apiKey = req.get('X-Model-API-Key');
  const baseUrl = req.get('X-Model-Base-URL');
  const model = req.get('X-Model-Name');
  const provider = req.get('X-Model-Provider');
  if (!apiKey && !baseUrl && !model && !provider) return null;
  if (baseUrl) {
    try {
      const parsed = new URL(baseUrl);
      if (!['https:', 'http:'].includes(parsed.protocol) || parsed.username || parsed.password) throw new Error('invalid');
    } catch {
      throw new AppError('MODEL_BASE_URL_INVALID', 'Base URL 必须是有效的 HTTP(S) 地址', 400);
    }
  }
  return {
    apiKey: apiKey || undefined,
    baseUrl: baseUrl || undefined,
    model: model || undefined,
    provider: provider || undefined
  };
}

function createApp({ reviewService = new ReviewService(), repository = new ReviewRepository() } = {}) {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '100kb' }));
  app.use(express.static(path.join(__dirname, '..', 'public')));

  app.get('/api/health', (req, res) => {
    const modelConfigured = Boolean(process.env.DEEPSEEK_API_KEY);
    res.json({
      status: 'ok',
      modelConfigured,
      realtimeOnly: modelConfigured,
      demoFallback: !modelConfigured
    });
  });
  app.get('/api/config', (req, res) => {
    const envConfigured = Boolean(process.env.DEEPSEEK_API_KEY);
    res.json({
      scenarios: SCENARIOS,
      platforms: PLATFORMS,
      maxTextLength: 12000,
      demoPermissionMode: true,
      demo: {
        available: Boolean(reviewService.demoLibrary?.size),
        enabled: !envConfigured,
        cases: reviewService.demoLibrary?.list() || []
      },
      model: {
        envConfigured,
        defaultProvider: 'deepseek',
        defaultBaseUrl: process.env.DEEPSEEK_BASE_URL || 'https://api.deepseek.com',
        defaultModel: process.env.DEEPSEEK_MODEL || 'deepseek-flash',
        providers: providerList()
      }
    });
  });
  app.get('/api/reviews', (req, res) => {
    res.json(repository.listTasks());
  });
  app.get('/api/reviews/:taskId', (req, res) => {
    res.json(requiredTask(repository, req.params.taskId));
  });
  app.post('/api/reviews', asyncRoute(async (req, res) => {
    const report = await reviewService.reviewText(req.body, modelConfigFromRequest(req));
    const task = repository.createTask({
      scenario: req.body.scenario,
      platform: req.body.platform,
      text: req.body.text,
      report
    });
    res.status(201).json(task);
  }));
  app.post('/api/reviews/:taskId/versions', asyncRoute(async (req, res) => {
    const task = requiredTask(repository, req.params.taskId);
    const report = await reviewService.reviewText({
      text: req.body.text,
      scenario: task.scenario,
      platform: task.platform
    }, modelConfigFromRequest(req));
    const previous = task.versions[task.versions.length - 1];
    report.comparison = compareReports(previous.report, report);
    const updated = repository.addVersion(task.id, { text: req.body.text, report });
    res.status(201).json(updated);
  }));
  app.post('/api/reviews/:taskId/modifications', asyncRoute(async (req, res) => {
    const task = requiredTask(repository, req.params.taskId);
    if (req.body.role !== 'editor') throw new AppError('ROLE_ACTION_INVALID', '应用修改建议需由内容编辑角色操作', 403);
    const version = repository.getVersion(task.id, req.body.versionId);
    if (!version) throw new AppError('VERSION_NOT_FOUND', '审查版本不存在', 404);
    const { beforeText, afterText, suggestion } = req.body;
    if (typeof beforeText !== 'string' || typeof afterText !== 'string' || beforeText.length > 12000 || afterText.length > 12000) {
      throw new AppError('MODIFICATION_TEXT_INVALID', '修改前后文本无效或超过长度限制', 400);
    }
    if (typeof suggestion !== 'string' || !suggestion.trim()) throw new AppError('MODIFICATION_SUGGESTION_REQUIRED', '缺少修改建议内容', 400);
    res.json(repository.recordEvent(task.id, 'suggestion_applied', 'editor', suggestion.trim(), version.id, null, { beforeText, afterText, suggestion: suggestion.trim() }));
  }));
  app.post('/api/reviews/:taskId/pass', asyncRoute(async (req, res) => {
    const task = requiredTask(repository, req.params.taskId);
    const version = assertCanPass(task, req.body);
    res.json(repository.recordEvent(task.id, 'passed', 'editor', '', version.id, 'passed'));
  }));
  app.post('/api/reviews/:taskId/submit-review', asyncRoute(async (req, res) => {
    const task = requiredTask(repository, req.params.taskId);
    const version = assertCanSubmitReview(task, req.body);
    res.json(repository.recordEvent(task.id, 'submitted_for_review', 'editor', '', version.id, 'under_review'));
  }));
  app.post('/api/reviews/:taskId/release', asyncRoute(async (req, res) => {
    const task = requiredTask(repository, req.params.taskId);
    const version = assertCanRelease(task, req.body);
    res.json(repository.recordEvent(task.id, 'released', 'reviewer', req.body.reason.trim(), version.id, 'released'));
  }));
  app.get('/api/reviews/:taskId/versions/:versionId/report.pdf', asyncRoute(async (req, res) => {
    const task = requiredTask(repository, req.params.taskId);
    const version = repository.getVersion(task.id, req.params.versionId);
    if (!version) throw new AppError('VERSION_NOT_FOUND', '审查版本不存在', 404);
    const pdf = await generateReportPdf(task, version);
    const exportedAt = new Date();
    const fileName = reportFileName(task, version, exportedAt);
    const asciiName = `gender-review-report-${task.scenario}-${version.report.overallLevel || 'unknown'}-v${version.versionNumber}-${task.id.slice(-6)}-${exportDateStamp(exportedAt)}.pdf`;
    res.status(200);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Length', pdf.length);
    res.setHeader('Content-Disposition', `attachment; filename="${asciiName}"; filename*=UTF-8''${encodeURIComponent(fileName)}`);
    res.send(pdf);
  }));

  app.use('/api', (req, res) => {
    res.status(404).json({ error: { code: 'API_NOT_FOUND', message: '接口不存在' } });
  });
  app.use((error, req, res, next) => {
    const status = error.status || (error.type === 'entity.parse.failed' ? 400 : 500);
    const code = error.code || (error.type === 'entity.parse.failed' ? 'JSON_INVALID' : 'INTERNAL_ERROR');
    const message = error.status || error.type ? error.message : '服务器处理请求时发生错误';
    if (status >= 500) console.error(`[${code}] ${error.message}`);
    res.status(status).json({ error: { code, message, details: error.details } });
  });
  return app;
}

module.exports = { createApp, requiredTask };
