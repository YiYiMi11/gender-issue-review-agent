const fs = require('node:fs');
const path = require('node:path');

const PRESETS_PATH = path.join(__dirname, 'presets.json');

function normalizeText(value) {
  return String(value ?? '').replace(/\r\n?/g, '\n').trim();
}

function loadPresets(filePath = PRESETS_PATH) {
  const presets = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  if (!Array.isArray(presets.cases) || !presets.cases.length) {
    throw new Error('离线演示预置包缺少案例');
  }
  for (const item of presets.cases) {
    if (!item.key || !item.scenario || !item.platform || !Array.isArray(item.entries) || !item.entries.length) {
      throw new Error(`离线演示预置案例不完整：${item.key || '未命名'}`);
    }
    for (const entry of item.entries) {
      if (typeof entry.text !== 'string' || !entry.text.trim() || !entry.report?.dimensions) {
        throw new Error(`离线演示预置条目无效：${item.key}`);
      }
    }
  }
  return presets;
}

class DemoPresetLibrary {
  constructor(presets = loadPresets()) {
    this.presets = presets;
    this.modelLabel = presets.modelLabel || '演示回放 · 预置审查结果';
    this.source = presets.source || '';
  }

  get size() {
    return this.presets.cases.length;
  }

  list() {
    return this.presets.cases.map((item) => ({
      key: item.key,
      label: item.label,
      scenario: item.scenario,
      platform: item.platform,
      stages: item.entries.map((entry) => entry.stage)
    }));
  }

  match({ text, scenario, platform }) {
    const normalized = normalizeText(text);
    for (const item of this.presets.cases) {
      if (item.scenario !== scenario || item.platform !== platform) continue;
      const entry = item.entries.find((candidate) => normalizeText(candidate.text) === normalized);
      if (entry) {
        return {
          ...entry,
          caseKey: item.key,
          caseLabel: item.label,
          scenario: item.scenario,
          platform: item.platform
        };
      }
    }
    return null;
  }
}

function buildDemoReport(entry, { knowledgeBaseVersion, modelLabel, source }) {
  const report = structuredClone(entry.report);
  delete report.comparison;
  report.model = modelLabel;
  report.knowledgeBaseVersion = knowledgeBaseVersion;
  report.demo = true;
  report.demoStage = entry.stage;
  report.demoCase = entry.caseKey;
  report.demoSource = source;
  return report;
}

module.exports = { DemoPresetLibrary, loadPresets, normalizeText, buildDemoReport };
