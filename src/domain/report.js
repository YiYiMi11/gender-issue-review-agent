const { randomUUID } = require('node:crypto');
const { LEVELS, maxLevel } = require('./risk');
const { AppError } = require('../lib/errors');
const { resolveLegalBasis } = require('./legal-registry');

const EVIDENCE_TYPES = new Set([
  'clear_violation',
  'gender_ethics_risk',
  'public_morality_risk',
  'brand_reputation_risk'
]);
const CONFIDENCE = new Set(['high', 'medium', 'low']);

function text(value, fallback = '') {
  return typeof value === 'string' ? value.trim() : fallback;
}

function validLevel(value) {
  if (!LEVELS.includes(value)) {
    throw new AppError('MODEL_SCHEMA_INVALID', '模型结果包含未知风险等级', 502);
  }
  return value;
}

function locateQuote(source, quote) {
  if (!quote) return null;
  const start = source.indexOf(quote);
  return start < 0 ? null : { start, end: start + quote.length };
}

function normalizeSuggestions(value) {
  if (!Array.isArray(value)) return [];
  return value.slice(0, 5).map((item) => ({
    id: randomUUID(),
    text: text(item?.text || item),
    rationale: text(item?.rationale)
  })).filter((item) => item.text);
}

function normalizeHighlights(value, source, quote, quoteLocation, level) {
  if (!Array.isArray(value)) return [];
  const highlights = [];
  for (const item of value.slice(0, 12)) {
    const highlightedText = text(item?.text);
    if (!highlightedText || highlightedText.length > 80) continue;
    const relativeStart = quote.indexOf(highlightedText);
    if (relativeStart < 0) continue;
    let location = null;
    if (quoteLocation) {
      location = { start: quoteLocation.start + relativeStart, end: quoteLocation.start + relativeStart + highlightedText.length };
    } else {
      const sourceStart = source.indexOf(highlightedText);
      if (sourceStart >= 0 && source.indexOf(highlightedText, sourceStart + 1) < 0) {
        location = { start: sourceStart, end: sourceStart + highlightedText.length };
      }
    }
    if (highlights.some((highlight) => highlight.text === highlightedText && highlight.location?.start === location?.start)) continue;
    highlights.push({
      text: highlightedText,
      reason: text(item?.reason, '该片段存在风险，需结合上下文判断'),
      level,
      location
    });
  }
  return highlights;
}

function normalizeIssue(issue, source, dimension) {
  const quote = text(issue?.quote);
  if (!quote) {
    throw new AppError('MODEL_SCHEMA_INVALID', '模型结果中的问题缺少原文引用', 502);
  }
  const evidenceType = EVIDENCE_TYPES.has(issue.evidenceType)
    ? issue.evidenceType
    : dimension === 'genderEthics' ? 'gender_ethics_risk' : 'public_morality_risk';
  let level = validLevel(issue.level);
  if (evidenceType === 'brand_reputation_risk' && level === 'orange') level = 'yellow';
  if (evidenceType === 'brand_reputation_risk' && level === 'red') level = 'yellow';
  if (level === 'green') level = 'yellow';
  const location = locateQuote(source, quote);

  return {
    id: randomUUID(),
    dimension,
    quote,
    location,
    locationStatus: location ? 'verified' : 'unverified',
    evidenceType,
    level,
    ruleCode: text(issue.ruleCode, 'UNCLASSIFIED'),
    rationale: text(issue.rationale, '模型未提供充分理由，需人工复核'),
    confidence: CONFIDENCE.has(issue.confidence) ? issue.confidence : 'low',
    highlights: normalizeHighlights(issue.highlights, source, quote, location, level),
    legalBasis: resolveLegalBasis(issue.legalBasis),
    rewriteSuggestions: normalizeSuggestions(issue.rewriteSuggestions)
  };
}

function normalizeDimension(value, source, dimension) {
  if (!value || typeof value !== 'object') {
    throw new AppError('MODEL_SCHEMA_INVALID', `模型结果缺少 ${dimension} 维度`, 502);
  }
  const declaredLevel = validLevel(value.level);
  const summary = text(value.summary, '未提供维度摘要');
  let issues = Array.isArray(value.issues)
    ? value.issues.map((issue) => normalizeIssue(issue, source, dimension))
    : [];
  if (!issues.length && declaredLevel !== 'green') {
    issues = [normalizeIssue({
      quote: source.trim().slice(0, 160) || '全文',
      level: declaredLevel,
      ruleCode: 'DIMENSION_SUMMARY',
      rationale: summary,
      confidence: 'low'
    }, source, dimension)];
  }
  const level = issues.length
    ? maxLevel(...issues.map((issue) => issue.level))
    : declaredLevel;
  return { level, summary, issues };
}

function normalizeEditorialSuggestions(value, source) {
  if (!Array.isArray(value)) return [];
  return value.slice(0, 20).map((item) => ({
    id: randomUUID(),
    quote: text(item?.quote),
    location: locateQuote(source, text(item?.quote)),
    suggestion: text(item?.suggestion),
    rationale: text(item?.rationale)
  })).filter((item) => item.suggestion);
}

function actionForLevel(level) {
  return {
    green: 'pass',
    yellow: 'review_recommended',
    orange: 'revision_required',
    red: 'blocked'
  }[level];
}

function normalizeReport(data, source, { knowledgeBaseVersion, model }) {
  if (!data || typeof data !== 'object' || !data.dimensions) {
    throw new AppError('MODEL_SCHEMA_INVALID', '模型结果缺少双维度审查数据', 502);
  }
  const dimensions = {
    genderEthics: normalizeDimension(data.dimensions.genderEthics, source, 'genderEthics'),
    publicMorality: normalizeDimension(data.dimensions.publicMorality, source, 'publicMorality')
  };
  const overallLevel = maxLevel(dimensions.genderEthics.level, dimensions.publicMorality.level);
  const issues = [...dimensions.genderEthics.issues, ...dimensions.publicMorality.issues];
  const issueCounts = Object.fromEntries(LEVELS.map((level) => [level, issues.filter((issue) => issue.level === level).length]));
  return {
    overallLevel,
    action: actionForLevel(overallLevel),
    dimensions,
    editorialSuggestions: normalizeEditorialSuggestions(data.editorialSuggestions, source),
    issueCounts,
    knowledgeBaseVersion,
    model
  };
}

module.exports = { normalizeReport, locateQuote, actionForLevel, EVIDENCE_TYPES };
