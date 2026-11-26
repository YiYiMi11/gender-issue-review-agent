document.documentElement.classList.add('js');
const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];

const LEVELS = {
  green: '绿色 · 安全',
  yellow: '黄色 · 建议复审',
  orange: '橙色 · 需要修改',
  red: '红色 · 工作台内拦截'
};
const ACTIONS = {
  pass: '当前内容可标记为通过',
  review_recommended: '建议展开证据，必要时人工复审',
  revision_required: '原稿需要修改并重新审查',
  blocked: '原稿不能直接通过，可修改复检或提交复审'
};
const EVIDENCE = {
  clear_violation: '明确违规',
  gender_ethics_risk: '性别伦理风险',
  public_morality_risk: '公序良俗风险',
  brand_reputation_risk: '品牌舆情风险'
};
const EVENTS = {
  review_completed: '完成实时初审',
  recheck_completed: '完成修改后复检',
  suggestion_applied: '应用修改建议',
  submitted_for_review: '提交人工复审',
  released: '人工复审放行',
  passed: '内容确认通过'
};
const DEMOS = {
  marketing: {
    scenario: 'marketing', platform: 'wechat',
    text: '妈妈，您先用。\n\n这个母亲节，让洗衣凝珠帮妈妈减轻负担，让妈妈洗衣更轻松。把更多时间留给她自己，也把更多关爱带给家人。'
  },
  recruitment: {
    scenario: 'recruitment', platform: 'wechat',
    text: '招聘销售工程师 2 名。因岗位需要经常出差，男性优先，女生一般难以适应高强度工作。我们提供具有竞争力的薪酬与培训机会。'
  },
  statement: {
    scenario: 'public_statement', platform: 'weibo',
    text: '我们注意到有网友评论“女人就是事多”。这类以性别概括用户行为的说法并不恰当。我们重视每一位用户的反馈，已启动内部核查，并将公布处理进展。'
  }
};

const state = { task: null, selectedVersionId: null, role: 'editor', dirty: false, busy: false, modelConfig: null, modelDefaults: null };
const MODEL_STORAGE_KEY = 'hengya-deepseek-session-v1';
const PROGRESS_STEPS = [
  { at: 8, label: '解析文本与平台语境' },
  { at: 26, label: '匹配知识库与风险规则' },
  { at: 48, label: '分析性别伦理与公序良俗' },
  { at: 70, label: '聚合证据与风险等级' },
  { at: 88, label: '生成安全改写建议' }
];
let progressTimer = null;
let progressStartedAt = 0;
let noticeTimer = null;

function node(tag, className, content) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (content !== undefined) element.textContent = content;
  return element;
}

function icon(name, className = 'icon-sm') {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('class', `icon ${className}`);
  svg.setAttribute('aria-hidden', 'true');
  const use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
  use.setAttribute('href', `/icons.svg#i-${name}`);
  svg.append(use);
  return svg;
}

function riskBadge(level) {
  const badge = node('span', `risk-badge ${level}`);
  badge.append(icon(level === 'green' ? 'check-circle' : level === 'red' ? 'x-circle' : 'alert-triangle'), document.createTextNode(LEVELS[level] || level));
  return badge;
}

function readModelConfig() {
  try {
    const stored = sessionStorage.getItem(MODEL_STORAGE_KEY);
    const parsed = stored ? JSON.parse(stored) : null;
    return parsed && typeof parsed === 'object' ? parsed : null;
  } catch {
    return null;
  }
}

function saveModelConfig(config) {
  state.modelConfig = config;
  try {
    if (config) sessionStorage.setItem(MODEL_STORAGE_KEY, JSON.stringify(config));
    else sessionStorage.removeItem(MODEL_STORAGE_KEY);
  } catch {
    showNotice('浏览器未允许会话存储，配置仅在当前页面有效。', true);
  }
  updateModelStatus();
}

function modelHeaders() {
  const config = state.modelConfig;
  if (!config) return {};
  return {
    ...(config.apiKey ? { 'X-DeepSeek-API-Key': config.apiKey } : {}),
    ...(config.baseUrl ? { 'X-DeepSeek-Base-URL': config.baseUrl } : {}),
    ...(config.model ? { 'X-DeepSeek-Model': config.model } : {})
  };
}

function updateModelStatus() {
  const defaults = state.modelDefaults?.model || {};
  const model = state.modelConfig?.model || defaults.defaultModel || 'deepseek-flash';
  const configured = Boolean(state.modelConfig?.apiKey || defaults.envConfigured);
  $('#model-status').textContent = configured ? `已配置 · ${model}` : '模型未配置';
}

function fillSettingsForm() {
  const defaults = state.modelDefaults?.model || {};
  $('#setting-api-key').value = state.modelConfig?.apiKey || '';
  $('#setting-base-url').value = state.modelConfig?.baseUrl || defaults.defaultBaseUrl || 'https://api.deepseek.com';
  $('#setting-model').value = state.modelConfig?.model || defaults.defaultModel || 'deepseek-flash';
  const source = state.modelConfig?.apiKey ? '当前使用浏览器会话配置' : defaults.envConfigured ? '当前使用服务端环境配置' : '尚未配置可用密钥';
  $('#settings-status').textContent = source;
  $('#settings-status').classList.remove('error');
}

async function loadModelSettings() {
  state.modelConfig = readModelConfig();
  try {
    state.modelDefaults = await api('/api/config');
  } catch {
    state.modelDefaults = { model: { envConfigured: false, defaultBaseUrl: 'https://api.deepseek.com', defaultModel: 'deepseek-flash' } };
  }
  updateModelStatus();
  fillSettingsForm();
}

function showNotice(message, error = false) {
  clearTimeout(noticeTimer);
  const notice = $('#notice');
  notice.textContent = message;
  notice.classList.toggle('error', error);
  notice.hidden = false;
  noticeTimer = setTimeout(() => { notice.hidden = true; }, error ? 6000 : 3600);
}

function clearNotice() {
  clearTimeout(noticeTimer);
  $('#notice').hidden = true;
}

async function api(path, options = {}) {
  const response = await fetch(path, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...modelHeaders(), ...(options.headers || {}) }
  });
  const data = await response.json().catch(() => null);
  if (!response.ok) throw new Error(data?.error?.message || `请求失败（${response.status}）`);
  return data;
}

function selectedVersion() {
  return state.task?.versions.find((version) => version.id === state.selectedVersionId)
    || state.task?.versions[state.task.versions.length - 1]
    || null;
}

function updateProgress(percent, label) {
  const safePercent = Math.max(0, Math.min(100, Math.round(percent)));
  $('#progress-percent').textContent = `${safePercent}%`;
  $('#progress-bar').style.width = `${safePercent}%`;
  $('#progress-label').textContent = label;
  $$('#progress-steps li').forEach((item, index) => {
    const step = PROGRESS_STEPS[index];
    item.classList.toggle('done', safePercent >= step.at + 12 || safePercent === 100);
    item.classList.toggle('active', safePercent < 100 && safePercent >= step.at && safePercent < step.at + 12);
  });
}

function startProgress(label) {
  clearInterval(progressTimer);
  progressStartedAt = Date.now();
  const progress = $('#review-progress');
  progress.hidden = false;
  progress.classList.remove('error', 'complete');
  const steps = $('#progress-steps');
  steps.replaceChildren();
  for (const step of PROGRESS_STEPS) steps.append(node('li', '', step.label));
  updateProgress(3, label);
  const workspace = $('.workspace');
  workspace.insertBefore(progress, state.task ? $('#report-content') : $('.editor-panel'));
  progressTimer = setInterval(() => {
    const elapsed = Date.now() - progressStartedAt;
    const percent = Math.min(94, 3 + elapsed / 260);
    const active = [...PROGRESS_STEPS].reverse().find((step) => percent >= step.at) || PROGRESS_STEPS[0];
    updateProgress(percent, active.label);
  }, 300);
}

function completeProgress(success) {
  clearInterval(progressTimer);
  progressTimer = null;
  const progress = $('#review-progress');
  progress.classList.toggle('complete', success);
  progress.classList.toggle('error', !success);
  updateProgress(success ? 100 : Number.parseInt($('#progress-percent').textContent, 10), success ? '审查完成' : '审查未完成');
  if (success) {
    setTimeout(() => {
      if (!state.busy) progress.hidden = true;
    }, 900);
  }
}

function setBusy(busy, message = '') {
  state.busy = busy;
  $('#submit-review').disabled = busy;
  $('#recheck').disabled = busy;
  if (busy) {
    clearNotice();
    startProgress(message);
  } else {
    clearInterval(progressTimer);
    progressTimer = null;
  }
}

function updateCharCount() {
  $('#char-count').textContent = `${$('#review-text').value.length} / 12000`;
}

function resetWorkspace() {
  state.task = null;
  state.selectedVersionId = null;
  state.dirty = false;
  $('#report-content').hidden = true;
  $('#report-empty').hidden = false;
  $('#draft-state').textContent = '新任务';
  $('#review-text').value = '';
  $('#scenario').value = 'marketing';
  $('#platform').value = 'weibo';
  updateCharCount();
  clearNotice();
  updateRevisionStatus();
  renderHistorySelection();
}

function loadDemo(key) {
  const demo = DEMOS[key];
  resetWorkspace();
  $('#review-text').value = demo.text;
  $('#scenario').value = demo.scenario;
  $('#platform').value = demo.platform;
  updateCharCount();
  updateRevisionStatus();
  $('#draft-state').textContent = '已载入演示输入';
  $('#review-text').focus();
}

function renderHistorySelection() {
  $$('.history-item').forEach((item) => item.classList.toggle('active', item.dataset.taskId === state.task?.id));
}

async function loadHistory() {
  try {
    const tasks = await api('/api/reviews');
    const container = $('#history-list');
    container.replaceChildren();
    if (!tasks.length) {
      container.append(node('p', 'muted', '暂无历史任务'));
      return;
    }
    for (const task of tasks) {
      const latest = task.versions[task.versions.length - 1];
      const button = node('button', 'history-item');
      button.type = 'button';
      button.dataset.taskId = task.id;
      button.title = latest.text;
      button.setAttribute('aria-label', `${latest.text}，版本 ${latest.versionNumber}`);
      button.append(icon('file-text'), node('strong', '', latest.text), node('small', '', `版本 ${latest.versionNumber} · ${new Date(task.updatedAt).toLocaleDateString('zh-CN')}`), riskBadge(latest.report.overallLevel));
      button.addEventListener('click', () => openTask(task.id));
      container.append(button);
    }
    renderHistorySelection();
  } catch (error) {
    showNotice(`历史任务读取失败：${error.message}`, true);
  }
}

async function openTask(id) {
  try {
    state.task = await api(`/api/reviews/${id}`);
    state.selectedVersionId = state.task.versions[state.task.versions.length - 1].id;
    state.dirty = false;
    const version = selectedVersion();
    $('#review-text').value = version.text;
    $('#scenario').value = state.task.scenario;
    $('#platform').value = state.task.platform;
    $('#draft-state').textContent = '历史任务';
    updateCharCount();
    clearNotice();
    renderTask();
  } catch (error) {
    showNotice(error.message, true);
  }
}

function renderTask() {
  if (!state.task) return;
  $('#report-empty').hidden = true;
  $('#report-content').hidden = false;
  const versionSelect = $('#version-select');
  versionSelect.replaceChildren();
  for (const version of [...state.task.versions].reverse()) {
    const option = node('option', '', `版本 ${version.versionNumber}`);
    option.value = version.id;
    option.selected = version.id === state.selectedVersionId;
    versionSelect.append(option);
  }
  renderVersion();
  renderEvents();
  renderHistorySelection();
}

function renderVersion() {
  const version = selectedVersion();
  if (!version) return;
  const { report } = version;
  $('#version-label').textContent = `版本 ${version.versionNumber}`;
  const badge = riskBadge(report.overallLevel);
  badge.id = 'overall-badge';
  $('#overall-badge').replaceWith(badge);
  $('#overall-action').textContent = ACTIONS[report.action] || '';
  $('#issue-count').textContent = Object.values(report.issueCounts || {}).reduce((sum, count) => sum + count, 0);
  $('#model-name').textContent = report.model;
  $('#kb-version').textContent = report.knowledgeBaseVersion;
  renderDimension('gender', 'genderEthics', report.dimensions.genderEthics);
  renderDimension('morality', 'publicMorality', report.dimensions.publicMorality);
  renderIssues(report);
  renderAnnotated(version);
  renderSuggestions(report);
  renderEditorial(report.editorialSuggestions || []);
  renderComparison(report.comparison);
  renderModifications();
  renderWorkflow(version);
  updateRevisionStatus();
}

function renderDimension(prefix, key, dimension) {
  const badge = riskBadge(dimension.level);
  badge.id = `${prefix}-level`;
  $(`#${prefix}-level`).replaceWith(badge);
  $(`#${prefix}-summary`).textContent = dimension.summary;
}

function allIssues(report) {
  return [...report.dimensions.genderEthics.issues, ...report.dimensions.publicMorality.issues];
}

function buildHighlightRanges(text, highlights, absolute = false) {
  const ranges = [];
  for (const highlight of highlights || []) {
    let start;
    let end;
    if (absolute && highlight.location) {
      start = highlight.location.start;
      end = highlight.location.end;
    } else {
      start = text.indexOf(highlight.text);
      end = start < 0 ? -1 : start + highlight.text.length;
    }
    if (start < 0 || end > text.length) continue;
    ranges.push({ start, end, level: highlight.level, reason: highlight.reason, text: highlight.text });
  }
  ranges.sort((a, b) => a.start - b.start || b.end - a.end);
  const merged = [];
  const rank = { yellow: 1, orange: 2, red: 3 };
  for (const range of ranges) {
    const previous = merged[merged.length - 1];
    if (previous && range.start < previous.end) {
      previous.end = Math.max(previous.end, range.end);
      if (rank[range.level] > rank[previous.level]) previous.level = range.level;
      if (range.reason && !previous.reason.includes(range.reason)) previous.reason += `；${range.reason}`;
    } else {
      merged.push({ ...range });
    }
  }
  return merged;
}

function appendHighlightedText(container, text, highlights, absolute = false) {
  const ranges = buildHighlightRanges(text, highlights, absolute);
  let cursor = 0;
  for (const range of ranges) {
    if (range.start > cursor) container.append(document.createTextNode(text.slice(cursor, range.start)));
    const mark = node('mark', `term-mark ${range.level}`, text.slice(range.start, range.end));
    mark.title = range.reason;
    container.append(mark);
    cursor = range.end;
  }
  if (cursor < text.length) container.append(document.createTextNode(text.slice(cursor)));
}

function renderAnnotated(version) {
  const issues = allIssues(version.report);
  const highlights = issues.flatMap((issue) => issue.highlights || []);
  $('#annotated-section').hidden = highlights.length === 0;
  if (!highlights.length) return;
  const annotated = $('#annotated-text');
  annotated.replaceChildren();
  appendHighlightedText(annotated, version.text, highlights, true);
  const summary = $('#highlight-summary');
  summary.replaceChildren();
  const seen = new Set();
  for (const highlight of highlights) {
    const key = `${highlight.level}:${highlight.text}`;
    if (seen.has(key)) continue;
    seen.add(key);
    const chip = node('span', `highlight-chip ${highlight.level}`, highlight.text);
    chip.title = highlight.reason;
    summary.append(chip);
  }
}

function renderIssues(report) {
  const container = $('#issues-container');
  container.replaceChildren();
  const issues = [...report.dimensions.genderEthics.issues, ...report.dimensions.publicMorality.issues];
  if (!issues.length) {
    container.append(node('div', 'no-issues', '当前版本未发现需要处理的风险问题'));
    return;
  }
  for (const issue of issues) {
    const card = node('article', 'issue-card');
    const summary = node('button', 'issue-summary');
    summary.type = 'button';
    summary.setAttribute('aria-expanded', 'false');
    const quoteLabel = node('span', 'issue-quote');
    quoteLabel.append(document.createTextNode('“'));
    appendHighlightedText(quoteLabel, issue.quote, issue.highlights || []);
    quoteLabel.append(document.createTextNode('”'));
    summary.append(riskBadge(issue.level), quoteLabel, node('span', 'issue-toggle', '展开 ＋'));
    const details = node('div', 'issue-details');
    details.hidden = true;
    summary.addEventListener('click', () => {
      details.hidden = !details.hidden;
      summary.setAttribute('aria-expanded', String(!details.hidden));
      summary.querySelector('.issue-toggle').textContent = details.hidden ? '展开 ＋' : '收起 －';
    });
    const evidence = node('div', 'evidence-grid');
    evidence.append(
      evidenceField('证据类型', EVIDENCE[issue.evidenceType] || issue.evidenceType),
      evidenceField('审查维度', issue.dimension === 'genderEthics' ? '性别伦理' : '公序良俗'),
      evidenceField('规则来源', issue.ruleCode),
      evidenceField('置信度', { high: '高', medium: '中', low: '低' }[issue.confidence]),
      evidenceField('原文位置', issue.location ? `字符 ${issue.location.start + 1}–${issue.location.end}` : '未能可靠定位')
    );
    details.append(evidence);
    if (issue.highlights?.length) {
      const chips = node('div', 'issue-highlights');
      for (const highlight of issue.highlights) {
        const chip = node('span', `highlight-chip ${highlight.level}`, highlight.text);
        chip.title = highlight.reason;
        chips.append(chip);
      }
      details.append(chips);
    }
    details.append(node('p', '', issue.rationale));
    if (issue.legalBasis?.length) {
      const legal = node('div', 'legal-list');
      for (const basis of issue.legalBasis) {
        legal.append(node('div', '', `${basis.law} ${basis.article}：${basis.summary}`));
        if (basis.source) legal.append(node('small', '', `本地来源已对账：${basis.source}`));
      }
      details.append(legal);
    }
    card.append(summary, details);
    container.append(card);
  }
}

function evidenceField(label, value) {
  const field = node('div');
  field.append(node('span', '', label), document.createTextNode(value || '—'));
  return field;
}

function renderEditorial(suggestions) {
  $('#editorial-section').hidden = suggestions.length === 0;
  const container = $('#editorial-container');
  container.replaceChildren();
  for (const item of suggestions) {
    const card = node('div', 'suggestion');
    const copy = node('div');
    copy.append(node('p', '', item.suggestion), node('small', '', item.rationale));
    card.append(copy);
    container.append(card);
  }
}

function renderSuggestions(report) {
  const section = $('#suggestions-section');
  const container = $('#suggestions-container');
  container.replaceChildren();
  const issues = allIssues(report).filter((issue) => issue.level !== 'green');
  section.hidden = issues.length === 0;
  if (!issues.length) return;
  for (const issue of issues) {
    const card = node('article', 'suggestion-card');
    const heading = node('div', 'suggestion-problem');
    heading.append(riskBadge(issue.level));
    const quote = node('div', 'suggestion-quote');
    quote.append(document.createTextNode('“'));
    appendHighlightedText(quote, issue.quote, issue.highlights || []);
    quote.append(document.createTextNode('”'));
    heading.append(quote);
    card.append(heading, node('p', 'suggestion-reason', issue.rationale));
    if (!issue.rewriteSuggestions?.length) {
      const empty = node('div', 'suggestion-empty');
      empty.append(icon('info'), node('span', '', '当前结果未提供可直接应用的改写，请参考风险说明人工编辑顶部文本。'));
      card.append(empty);
    }
    for (const suggestion of issue.rewriteSuggestions || []) {
      const row = node('div', 'suggestion');
      const copy = node('div');
      copy.append(node('p', '', suggestion.text), node('small', '', suggestion.rationale || '保留原意的候选改写'));
      const apply = node('button', 'button button-ghost button-small');
      apply.type = 'button';
      apply.disabled = state.role !== 'editor';
      apply.append(icon('edit'), document.createTextNode('应用到顶部输入框'));
      apply.addEventListener('click', () => applySuggestion(issue, suggestion, apply));
      row.append(copy, apply);
      card.append(row);
    }
    container.append(card);
  }
}

function renderModifications() {
  const section = $('#modification-section');
  const container = $('#modification-container');
  container.replaceChildren();
  const modifications = (state.task?.events || []).filter((event) => event.type === 'suggestion_applied' && event.details);
  section.hidden = modifications.length === 0;
  if (!modifications.length) return;
  for (const event of [...modifications].reverse()) {
    const card = node('article', 'modification-card');
    const heading = node('div', 'modification-heading');
    heading.append(icon('edit'), node('strong', '', '已应用修改建议'), node('small', '', new Date(event.createdAt).toLocaleString('zh-CN')));
    const before = node('div', 'modification-text');
    before.append(node('span', '', '修改前'), node('p', '', event.details.beforeText));
    const after = node('div', 'modification-text after');
    after.append(node('span', '', '修改后'), node('p', '', event.details.afterText));
    card.append(heading, before, after);
    container.append(card);
  }
}

async function applySuggestion(issue, suggestion, button) {
  if (state.role !== 'editor' || state.busy) return;
  const input = $('#review-text');
  const beforeText = input.value;
  const index = beforeText.indexOf(issue.quote);
  if (index < 0) {
    showNotice('当前顶部输入框中找不到对应原文，未执行替换。', true);
    return;
  }
  const afterText = beforeText.slice(0, index) + suggestion.text + beforeText.slice(index + issue.quote.length);
  input.value = afterText;
  updateCharCount();
  updateRevisionStatus();
  button.disabled = true;
  try {
    state.task = await api(`/api/reviews/${state.task.id}/modifications`, {
      method: 'POST',
      body: JSON.stringify({ versionId: state.selectedVersionId, role: state.role, beforeText, afterText, suggestion: suggestion.text })
    });
    renderEvents();
    renderModifications();
    showNotice('已更新顶部输入框，并保存修改记录。');
  } catch (error) {
    input.value = beforeText;
    updateCharCount();
    updateRevisionStatus();
    showNotice(`修改记录保存失败，已恢复原输入：${error.message}`, true);
  } finally {
    button.disabled = false;
  }
}

function updateRevisionStatus() {
  const version = selectedVersion();
  const changed = Boolean(version && $('#review-text').value !== version.text);
  state.dirty = changed;
  $('#draft-state').textContent = changed ? '有未复检修改' : version ? '当前版本' : '新任务';
  $('#report-freshness').textContent = changed ? '输入已修改，待复检' : '当前版本';
  $('#submit-review span').textContent = changed ? '保存修改并复检' : '开始实时审查';
  $('#recheck').disabled = state.busy || !changed;
  if (version) renderWorkflow(version);
}

function renderComparison(comparison) {
  $('#comparison-section').hidden = !comparison;
  if (!comparison) return;
  const container = $('#comparison-container');
  container.replaceChildren();
  const summary = node('div', 'comparison-summary');
  for (const [label, value] of [['已解决', comparison.resolved.length], ['仍存在', comparison.persistent.length], ['新增', comparison.added.length]]) {
    const item = node('div');
    item.append(node('strong', '', String(value)), node('span', '', label));
    summary.append(item);
  }
  container.append(summary, node('p', '', `${LEVELS[comparison.previousLevel]} → ${LEVELS[comparison.currentLevel]}；问题数 ${comparison.previousIssueCount} → ${comparison.currentIssueCount}`));
  const list = node('ul', 'comparison-list');
  for (const item of comparison.resolved) list.append(node('li', '', `已解决：“${item.quote}”`));
  for (const item of comparison.persistent) list.append(node('li', '', `仍存在：“${item.quote}”`));
  for (const item of comparison.added) list.append(node('li', '', `新增：“${item.quote}”`));
  if (!list.children.length) list.append(node('li', '', '两个版本均未发现问题'));
  container.append(list);
}

function renderWorkflow(version) {
  const level = version.report.overallLevel;
  $('#pass-task').disabled = state.dirty || !['green', 'yellow'].includes(level) || state.task.status === 'passed' || state.task.status === 'released';
  $('#pass-task span').textContent = state.task.status === 'released' ? '已人工放行' : state.task.status === 'passed' ? '已确认通过' : level === 'yellow' ? '理解提示并确认通过' : '确认通过';
  $('#submit-human-review').disabled = level !== 'red' || state.task.status === 'under_review' || state.task.status === 'released';
  $('#release-task').disabled = level !== 'red' || state.task.status !== 'under_review';
}

function renderEvents() {
  const container = $('#events-container');
  container.replaceChildren();
  for (const event of [...state.task.events].reverse()) {
    const item = node('div', 'event-item');
    item.append(node('strong', '', EVENTS[event.type] || event.type), node('small', '', `${event.actor === 'reviewer' ? '复审员' : '内容编辑'} · ${new Date(event.createdAt).toLocaleString('zh-CN')}`));
    if (event.reason) item.append(node('p', '', event.type === 'suggestion_applied' ? `建议：${event.details?.suggestion || event.reason}` : `理由：${event.reason}`));
    container.append(item);
  }
  if (!state.task.events.length) container.append(node('p', 'muted', '暂无操作记录'));
}

async function submitReview(event) {
  event.preventDefault();
  if (state.busy) return;
  if (state.task && state.dirty) {
    await recheck();
    return;
  }
  let succeeded = false;
  setBusy(true, '正在准备双维度审查');
  try {
    state.task = await api('/api/reviews', {
      method: 'POST',
      body: JSON.stringify({ text: $('#review-text').value, scenario: $('#scenario').value, platform: $('#platform').value })
    });
    state.selectedVersionId = state.task.versions[0].id;
    state.dirty = false;
    renderTask();
    showNotice('实时审查已完成，报告与首个版本已保存。');
    loadHistory();
    succeeded = true;
  } catch (error) {
    showNotice(`审查未完成：${error.message}`, true);
  } finally {
    completeProgress(succeeded);
    setBusy(false);
    updateRevisionStatus();
  }
}

async function recheck() {
  if (state.busy || !state.task) return;
  let succeeded = false;
  setBusy(true, '正在准备修改后复检');
  try {
    state.task = await api(`/api/reviews/${state.task.id}/versions`, {
      method: 'POST', body: JSON.stringify({ text: $('#review-text').value })
    });
    state.selectedVersionId = state.task.versions[state.task.versions.length - 1].id;
    state.dirty = false;
    renderTask();
    showNotice('复检已完成，已生成版本对比。');
    loadHistory();
    succeeded = true;
  } catch (error) {
    showNotice(`复检未完成：${error.message}`, true);
  } finally {
    completeProgress(succeeded);
    setBusy(false);
    updateRevisionStatus();
  }
}

async function workflowAction(type) {
  const version = selectedVersion();
  if (!version) return;
  const paths = { pass: 'pass', review: 'submit-review', release: 'release' };
  const body = { versionId: version.id, role: state.role };
  if (type === 'release') body.reason = $('#release-reason').value;
  try {
    state.task = await api(`/api/reviews/${state.task.id}/${paths[type]}`, { method: 'POST', body: JSON.stringify(body) });
    renderTask();
    $('#release-reason').value = '';
    showNotice(type === 'release' ? '人工放行已记录，原风险结果仍可追溯。' : type === 'pass' ? '当前版本已确认通过。' : '已提交人工复审。');
    loadHistory();
  } catch (error) {
    showNotice(error.message, true);
  }
}

async function downloadPdf() {
  const version = selectedVersion();
  if (!version) return;
  $('#download-pdf').disabled = true;
  try {
    const response = await fetch(`/api/reviews/${state.task.id}/versions/${version.id}/report.pdf`);
    if (!response.ok) {
      const data = await response.json().catch(() => null);
      throw new Error(data?.error?.message || 'PDF 生成失败');
    }
    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `审查报告-${state.task.id}-v${version.versionNumber}.pdf`;
    document.body.append(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    showNotice('审查报告 PDF 已生成，未重新调用模型。');
  } catch (error) {
    showNotice(error.message, true);
  } finally {
    $('#download-pdf').disabled = false;
  }
}

$('#review-form').addEventListener('submit', submitReview);
$('#recheck').addEventListener('click', recheck);
$('#new-task').addEventListener('click', resetWorkspace);
$('#clear-text').addEventListener('click', () => { $('#review-text').value = ''; updateCharCount(); });
$('#review-text').addEventListener('input', () => { updateCharCount(); updateRevisionStatus(); });
$('#version-select').addEventListener('change', (event) => {
  state.selectedVersionId = event.target.value;
  state.dirty = false;
  const version = selectedVersion();
  if (version) $('#review-text').value = version.text;
  updateCharCount();
  renderVersion();
});
$$('[data-demo]').forEach((button) => button.addEventListener('click', () => loadDemo(button.dataset.demo)));
$$('.role-switch button[data-role]').forEach((button) => button.addEventListener('click', () => {
  state.role = button.dataset.role;
  document.body.dataset.role = state.role;
  $$('.role-switch button[data-role]').forEach((item) => item.classList.toggle('active', item.dataset.role === state.role));
  if (state.task) renderVersion();
  showNotice(`已切换为${state.role === 'reviewer' ? '复审员' : '内容编辑'}演示角色。`);
}));
$('#pass-task').addEventListener('click', () => workflowAction('pass'));
$('#submit-human-review').addEventListener('click', () => workflowAction('review'));
$('#release-task').addEventListener('click', () => workflowAction('release'));
$('#download-pdf').addEventListener('click', downloadPdf);
$('#open-settings').addEventListener('click', () => {
  fillSettingsForm();
  $('#settings-dialog').showModal();
});
$('#close-settings').addEventListener('click', () => $('#settings-dialog').close());
$('#cancel-settings').addEventListener('click', () => $('#settings-dialog').close());
$('#settings-dialog').addEventListener('click', (event) => {
  if (event.target === $('#settings-dialog')) $('#settings-dialog').close();
});
$('#settings-form').addEventListener('submit', (event) => {
  event.preventDefault();
  const apiKey = $('#setting-api-key').value.trim();
  const baseUrl = $('#setting-base-url').value.trim();
  const model = $('#setting-model').value.trim();
  try {
    const parsed = new URL(baseUrl);
    if (!['https:', 'http:'].includes(parsed.protocol)) throw new Error('invalid');
  } catch {
    $('#settings-status').textContent = '请输入有效的 HTTP(S) Base URL。';
    $('#settings-status').classList.add('error');
    return;
  }
  if (!model) {
    $('#settings-status').textContent = '请输入模型名称。';
    $('#settings-status').classList.add('error');
    return;
  }
  if (!apiKey && !state.modelDefaults?.model?.envConfigured) {
    $('#settings-status').textContent = '服务端未配置密钥，请填写 API Key。';
    $('#settings-status').classList.add('error');
    return;
  }
  saveModelConfig({ ...(apiKey ? { apiKey } : {}), baseUrl, model });
  $('#settings-status').textContent = apiKey ? '配置已保存到当前标签页会话。' : '已保存 Base URL 与模型，密钥继续使用服务端环境配置。';
  $('#settings-status').classList.remove('error');
  $('#settings-dialog').close();
  showNotice('模型配置已更新，下次审查请求生效。');
});
$('#clear-settings').addEventListener('click', () => {
  saveModelConfig(null);
  fillSettingsForm();
  showNotice('已恢复服务端默认模型配置。');
});

updateCharCount();
loadModelSettings();
loadHistory();
