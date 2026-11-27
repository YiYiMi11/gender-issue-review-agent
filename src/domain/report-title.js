const SCENARIO_LABELS = Object.freeze({
  marketing: '营销文案',
  recruitment: '招聘内容',
  public_statement: '公关声明',
  social_media: '社交媒体发文',
  announcement: '对外公告',
  customer_service: '客服回复',
  collaboration: '品牌联名活动',
  general: '通用内容'
});

const LEVEL_LABELS = Object.freeze({
  green: '绿色通过',
  yellow: '黄色提示',
  orange: '橙色待改',
  red: '红色拦截'
});

const SUMMARY_PREFIXES = /^(文本整体为|文本整体将|文本内容为|文本将|文本为|文本以|文案将|文案为|该文本|当前文本|整体来看|本条内容|文本|文案)/;
const SUMMARY_NOISE = /[“”"'‘’《》]/g;
const NEGATIVE_TAILS = /(本身不构成|并不构成|不构成|未发现|未出现|没有发现|无明显|不涉及|不存在).*$/;
const GENERIC_SUMMARIES = new Set(['通过', '未发现明确风险', '未发现明显风险', '未发现风险']);

function normalize(value) {
  return String(value || '').replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim();
}

function firstClause(value) {
  const clean = normalize(value).replace(SUMMARY_NOISE, '');
  if (!clean) return '';
  return clean.split(/[，。；;,！!？?\n]/).map((part) => part.trim()).find(Boolean) || clean;
}

function firstSentence(value, maxLength = 20) {
  const clean = normalize(value).replace(SUMMARY_NOISE, '');
  if (!clean) return '';
  const sentence = clean.split(/[。！？!?\n]/).map((part) => part.trim()).find(Boolean) || clean;
  return sentence.length > maxLength ? sentence.slice(0, maxLength).trim() : sentence;
}

function reportTitle(task, version) {
  const report = version?.report || {};
  const dimensions = report.dimensions || {};
  const gender = dimensions.genderEthics || {};
  const morality = dimensions.publicMorality || {};
  const source =
    (gender.level && gender.level !== 'green' ? gender.summary : '') ||
    (morality.level && morality.level !== 'green' ? morality.summary : '') ||
    gender.summary ||
    morality.summary ||
    version?.text ||
    '';

  const scenario = SCENARIO_LABELS[task?.scenario] || '通用内容';
  let summary = firstClause(source).replace(SUMMARY_PREFIXES, '').replace(NEGATIVE_TAILS, '').trim();
  if (!summary || summary.length > 26) summary = firstSentence(version?.text);
  if (summary.startsWith(scenario)) {
    summary = summary.slice(scenario.length).replace(/^[，,、\s-]+/, '');
  }
  summary = summary.replace(/\//g, '、');
  if (GENERIC_SUMMARIES.has(summary)) summary = '未发现明显风险';
  if (!summary) summary = '内容预审';

  const level = LEVEL_LABELS[report.overallLevel] || '待审查';
  const versionNumber = version?.versionNumber || 1;
  return `${scenario}-${summary}-${level}-v${versionNumber}`;
}

function sanitizeFileName(value) {
  return String(value || '')
    .replace(/[\\/:*?"<>|：｜\u0000-\u001f\u007f]/g, ' ')
    .replace(/\s+/g, ' ')
    .replace(/^[.\s]+|[.\s]+$/g, '')
    .slice(0, 96)
    .trim();
}

function exportDateStamp(date = new Date()) {
  const pad = (value) => String(value).padStart(2, '0');
  return `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}`;
}

function taskSuffix(task) {
  return String(task?.id || '').replace(/[^a-zA-Z0-9]/g, '').slice(-6) || 'task';
}

function reportFileName(task, version, date = new Date()) {
  const title = sanitizeFileName(reportTitle(task, version));
  return `${title || '性别议题审查报告'}-${taskSuffix(task)}-${exportDateStamp(date)}.pdf`;
}

module.exports = { reportTitle, reportFileName, sanitizeFileName, exportDateStamp, firstClause, firstSentence };
