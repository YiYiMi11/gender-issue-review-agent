const path = require('node:path');
const PDFDocument = require('pdfkit');
const { reportTitle } = require('../domain/report-title');

const FONT_DIR = path.dirname(require.resolve('@fontpkg/noto-sans-cjk-sc/package.json'));
const REGULAR_FONT = path.join(FONT_DIR, 'NotoSansCJKsc-Regular.otf');
const BOLD_FONT = path.join(FONT_DIR, 'NotoSansCJKsc-Bold.otf');
const LEVELS = { green: '绿色 · 安全', yellow: '黄色 · 建议复审', orange: '橙色 · 需要修改', red: '红色 · 工作台内拦截' };
const EVIDENCE = { clear_violation: '明确违规', gender_ethics_risk: '性别伦理风险', public_morality_risk: '公序良俗风险', brand_reputation_risk: '品牌舆情风险' };
const SCENARIOS = { marketing: '营销文案', recruitment: '招聘内容', public_statement: '公关声明', social_media: '社交媒体发文', announcement: '对外公告', customer_service: '客服回复', collaboration: '品牌联名活动', general: '通用内容' };
const PLATFORMS = { weibo: '微博', wechat: '微信公众号', douyin: '抖音', xiaohongshu: '小红书', zhihu: '知乎' };
const EVENT_LABELS = { review_completed: '完成实时初审', recheck_completed: '完成修改后复检', submitted_for_review: '提交人工复审', released: '人工复审放行', passed: '内容确认通过' };

function generateReportPdf(task, version) {
  if (!task || !version?.report) return Promise.reject(new Error('缺少可导出的审查版本'));
  const taskTitle = reportTitle(task, version);
  const doc = new PDFDocument({
    size: 'A4',
    margins: { top: 52, bottom: 58, left: 52, right: 52 },
    bufferPages: true,
    info: { Title: taskTitle, Author: '衡语 · 性别议题审查 Agent', Subject: 'AI 辅助预审报告' }
  });
  const chunks = [];
  doc.on('data', (chunk) => chunks.push(chunk));
  const completed = new Promise((resolve, reject) => {
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);
  });
  doc.registerFont('NotoRegular', REGULAR_FONT);
  doc.registerFont('NotoBold', BOLD_FONT);
  doc.font('NotoRegular');

  const ensureSpace = (height = 60) => {
    if (doc.y + height > doc.page.height - doc.page.margins.bottom) doc.addPage();
  };
  const title = (value, size = 15) => {
    ensureSpace(size + 28);
    doc.moveDown(.55).font('NotoBold').fontSize(size).fillColor('#172b2a').text(value, { lineGap: 4 });
    doc.moveDown(.25);
  };
  const paragraph = (value, options = {}) => {
    const content = String(value || '—');
    ensureSpace(Math.min(160, doc.currentLineHeight() + 20));
    doc.font(options.bold ? 'NotoBold' : 'NotoRegular').fontSize(options.size || 10).fillColor(options.color || '#354a47')
      .text(content, { lineGap: options.lineGap ?? 4, indent: options.indent || 0 });
    doc.moveDown(options.gap ?? .35);
  };
  const field = (label, value) => {
    ensureSpace(28);
    doc.font('NotoBold').fontSize(9).fillColor('#146c60').text(label, { continued: true })
      .font('NotoRegular').fillColor('#354a47').text(`  ${value || '—'}`);
  };
  const highlightedParagraph = (value, highlights = [], options = {}) => {
    const content = String(value || '—');
    const ranges = [];
    for (const highlight of highlights || []) {
      const start = options.absolute && highlight.location ? highlight.location.start : content.indexOf(highlight.text);
      const end = start < 0 ? -1 : start + highlight.text.length;
      if (start >= 0 && end <= content.length) ranges.push({ start, end, level: highlight.level, reason: highlight.reason, text: highlight.text });
    }
    ranges.sort((a, b) => a.start - b.start || b.end - a.end);
    const mergedRanges = [];
    const rank = { yellow: 1, orange: 2, red: 3 };
    for (const range of ranges) {
      const previous = mergedRanges[mergedRanges.length - 1];
      if (previous && range.start < previous.end) {
        previous.end = Math.max(previous.end, range.end);
        if (rank[range.level] > rank[previous.level]) previous.level = range.level;
        if (range.reason && !previous.reason.includes(range.reason)) previous.reason += `；${range.reason}`;
      } else {
        mergedRanges.push({ ...range });
      }
    }
    const tokens = [];
    let cursor = 0;
    const pushTokens = (text, highlight = null) => {
      for (const token of text.match(/\s+|\S+/g) || []) tokens.push({ token, highlight });
    };
    for (const range of mergedRanges) {
      if (range.start > cursor) pushTokens(content.slice(cursor, range.start));
      pushTokens(content.slice(range.start, range.end), range);
      cursor = range.end;
    }
    if (cursor < content.length) pushTokens(content.slice(cursor));
    doc.font('NotoRegular').fontSize(options.size || 10).fillColor('#354a47');
    const colors = { red: [255, 174, 168], orange: [255, 210, 158], yellow: [255, 238, 130] };
    const left = doc.page.margins.left;
    const right = doc.page.width - doc.page.margins.right;
    const bottom = doc.page.height - doc.page.margins.bottom;
    const lineHeight = doc.currentLineHeight() + (options.lineGap ?? 4);
    let x = left;
    let y = doc.y;
    for (const { token, highlight } of tokens) {
      if (/[\r\n]/.test(token)) {
        for (const part of token.split(/(\r\n|\n|\r)/)) {
          if (/^(\r\n|\n|\r)$/.test(part)) {
            x = left;
            y += lineHeight;
          } else if (part) {
            x += doc.widthOfString(part);
          }
        }
        continue;
      }
      const width = doc.widthOfString(token);
      if (!/^\s+$/.test(token) && x + width > right) {
        x = left;
        y += lineHeight;
      }
      if (y + lineHeight > bottom) {
        doc.addPage();
        y = doc.page.margins.top;
      }
      doc.text(token, x, y, { lineBreak: false });
      if (highlight) doc.highlight(x, y, width, lineHeight, { color: colors[highlight.level] || colors.yellow, contents: 'risk-term' });
      x += width;
    }
    doc.x = left;
    doc.y = y + lineHeight;
    doc.moveDown(options.gap ?? .35);
  };
  let sectionNumber = 0;
  const section = (label) => title(`${'一二三四五六七八九十'[sectionNumber++] || sectionNumber}、${label}`, 14);

  doc.font('NotoBold').fontSize(22).fillColor('#172b2a').text('衡语 · 性别议题审查报告');
  doc.font('NotoRegular').fontSize(10).fillColor('#4f6360').text('性别伦理 × 公序良俗｜AI 辅助预审', { lineGap: 5 });
  doc.font('NotoBold').fontSize(11).fillColor('#146c60').text(taskTitle, { lineGap: 4 });
  doc.moveDown(.6);
  doc.moveTo(doc.page.margins.left, doc.y).lineTo(doc.page.width - doc.page.margins.right, doc.y).lineWidth(1).strokeColor('#146c60').stroke();
  doc.moveDown(.8);

  section('任务与版本');
  field('任务标识', task.id);
  field('版本', `第 ${version.versionNumber} 版（${version.id}）`);
  field('内容场景', SCENARIOS[task.scenario] || task.scenario);
  field('目标平台', PLATFORMS[task.platform] || task.platform);
  field('审查时间', version.createdAt);
  field('工作流状态', task.status);
  field('模型', version.report.model);
  field('知识库版本', version.report.knowledgeBaseVersion);
  const allHighlights = [...version.report.dimensions.genderEthics.issues, ...version.report.dimensions.publicMorality.issues]
    .flatMap((issue) => issue.highlights || []);

  section('原文');
  highlightedParagraph(version.text, allHighlights, { absolute: true, size: 10, lineGap: 6 });

  section('最终结论');
  paragraph(LEVELS[version.report.overallLevel] || version.report.overallLevel, { bold: true, size: 14, color: version.report.overallLevel === 'red' ? '#b63b3b' : '#146c60' });
  field('处理动作', version.report.action);
  field('问题总数', String(Object.values(version.report.issueCounts || {}).reduce((sum, count) => sum + count, 0)));

  section('双维度审查');
  for (const [label, key] of [['性别伦理', 'genderEthics'], ['公序良俗', 'publicMorality']]) {
    const dimension = version.report.dimensions[key];
    paragraph(`${label}｜${LEVELS[dimension.level]}`, { bold: true, size: 11 });
    paragraph(dimension.summary, { indent: 10 });
  }

  const issues = [...version.report.dimensions.genderEthics.issues, ...version.report.dimensions.publicMorality.issues];
  section(`风险证据（${issues.length} 项）`);
  if (!issues.length) paragraph('当前版本未发现需要处理的风险问题。');
  issues.forEach((issue, index) => {
    ensureSpace(110);
    paragraph(`${index + 1}. ${LEVELS[issue.level]}｜${EVIDENCE[issue.evidenceType] || issue.evidenceType}`, { bold: true, size: 11 });
    highlightedParagraph(`原文：“${issue.quote}”`, issue.highlights || [], { size: 10 });
    field('规则来源', issue.ruleCode);
    field('置信度', { high: '高', medium: '中', low: '低' }[issue.confidence] || issue.confidence);
    field('原文位置', issue.location ? `字符 ${issue.location.start + 1}–${issue.location.end}` : '未能可靠定位');
    paragraph(`风险说明：${issue.rationale}`);
    if (issue.highlights?.length) paragraph(`问题词：${issue.highlights.map((highlight) => `${highlight.text}（${highlight.reason}）`).join('；')}`, { size: 9, color: '#8a3f35' });
    for (const basis of issue.legalBasis || []) paragraph(`法律依据：${basis.law} ${basis.article}。${basis.summary}${basis.source ? `\n本地来源已对账：${basis.source}` : '\n本地来源信息缺失，需人工核验'}`, { size: 9 });
    for (const suggestion of issue.rewriteSuggestions || []) paragraph(`改写建议：${suggestion.text}${suggestion.rationale ? `（${suggestion.rationale}）` : ''}`, { color: '#146c60' });
    doc.moveDown(.35);
  });

  if (version.report.editorialSuggestions?.length) {
    section('编辑建议（不影响风险等级）');
    for (const item of version.report.editorialSuggestions) paragraph(`${item.suggestion}${item.rationale ? `：${item.rationale}` : ''}`);
  }

  if (version.report.comparison) {
    section('复检变化');
    const comparison = version.report.comparison;
    paragraph(`${LEVELS[comparison.previousLevel]} → ${LEVELS[comparison.currentLevel]}；问题数 ${comparison.previousIssueCount} → ${comparison.currentIssueCount}`);
    paragraph(`已解决 ${comparison.resolved.length} 项，仍存在 ${comparison.persistent.length} 项，新增 ${comparison.added.length} 项。`);
    for (const item of comparison.resolved) paragraph(`已解决：“${item.quote}”`, { size: 9 });
    for (const item of comparison.persistent) paragraph(`仍存在：“${item.quote}”`, { size: 9 });
    for (const item of comparison.added) paragraph(`新增：“${item.quote}”`, { size: 9 });
  }

  const events = task.events.filter((event) => event.versionId === version.id);
  if (events.length) {
    section('复审与操作记录');
    for (const event of events) {
      paragraph(`${event.createdAt}｜${event.actor === 'reviewer' ? '复审员' : '内容编辑'}｜${EVENT_LABELS[event.type] || event.type}${event.reason ? `\n放行理由：${event.reason}` : ''}`, { size: 9 });
    }
  }

  ensureSpace(90);
  doc.moveDown(.5);
  doc.moveTo(doc.page.margins.left, doc.y).lineTo(doc.page.width - doc.page.margins.right, doc.y).lineWidth(.5).strokeColor('#dce3df').stroke();
  paragraph('由 AI 辅助生成，仅供内部预审参考，不构成正式法律意见。人工复审放行不代表原风险自动消失。本报告不控制外部平台发布。', { size: 9, color: '#4f6360' });
  paragraph(`PDF 导出时间：${new Date().toISOString()}。导出过程未重新执行模型审查。`, { size: 8, color: '#4f6360' });

  const pageCount = doc.bufferedPageRange().count;
  for (let index = 0; index < pageCount; index += 1) {
    doc.switchToPage(index);
    doc.font('NotoRegular').fontSize(8).fillColor('#6b7d79').text(`衡语 · ${task.id} · 第 ${index + 1} / ${pageCount} 页`, doc.page.margins.left, doc.page.height - 38, { lineBreak: false });
  }
  doc.end();
  return completed;
}

module.exports = { generateReportPdf };
