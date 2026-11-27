const { ChatCompletionsAdapter } = require('../adapters/chat-completions');
const { providerLabelFor } = require('../domain/model-providers');
const { KnowledgeBase } = require('./knowledge-base');
const { buildPrompts } = require('./prompt-builder');
const { detectRuleHints } = require('../domain/rules');
const { normalizeReport } = require('../domain/report');
const { DemoPresetLibrary, buildDemoReport } = require('../demo/preset-library');
const { AppError } = require('../lib/errors');

const SCENARIOS = Object.freeze({
  marketing: '营销文案',
  recruitment: '招聘内容',
  public_statement: '公关声明',
  social_media: '社交媒体发文',
  announcement: '对外公告',
  customer_service: '客服回复',
  collaboration: '品牌联名活动',
  general: '通用内容'
});
const PLATFORMS = Object.freeze({
  weibo: '微博',
  wechat: '微信公众号',
  douyin: '抖音',
  xiaohongshu: '小红书',
  zhihu: '知乎'
});

function validateReviewInput({ text, scenario, platform }) {
  if (typeof text !== 'string' || !text.trim()) {
    throw new AppError('TEXT_REQUIRED', '请输入需要审查的文本', 400);
  }
  if (text.length > 12000) {
    throw new AppError('TEXT_TOO_LONG', '单次审查最多支持 12000 个字符', 413);
  }
  if (!SCENARIOS[scenario]) {
    throw new AppError('SCENARIO_INVALID', '请选择有效的内容场景', 400);
  }
  if (!PLATFORMS[platform]) {
    throw new AppError('PLATFORM_INVALID', '请选择有效的目标平台', 400);
  }
  return { text, scenario, platform };
}

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

class ReviewService {
  constructor({
    modelAdapter = new ChatCompletionsAdapter(),
    knowledgeBase = new KnowledgeBase(),
    knowledgeBaseVersion = process.env.KNOWLEDGE_BASE_VERSION || '2026-11-26.1',
    demoLibrary = new DemoPresetLibrary(),
    demoDelayMs
  } = {}) {
    this.modelAdapter = modelAdapter;
    this.knowledgeBase = knowledgeBase;
    this.knowledgeBaseVersion = knowledgeBaseVersion;
    this.demoLibrary = demoLibrary;
    const configuredDelay = demoDelayMs ?? Number(process.env.DEMO_DELAY_MS ?? NaN);
    this.demoDelayMs = Number.isFinite(configuredDelay) && configuredDelay >= 0 ? configuredDelay : null;
  }

  async reviewText(input, modelConfig = null) {
    const { text, scenario, platform } = validateReviewInput(input);
    const modelAdapter = modelConfig
      ? new ChatCompletionsAdapter({ ...modelConfig, providerLabel: providerLabelFor(modelConfig.provider) })
      : this.modelAdapter;
    const ruleHints = detectRuleHints(text);
    const { systemPrompt, userPrompt } = buildPrompts({
      text,
      scenario,
      platform,
      ruleHints,
      knowledgeContext: this.knowledgeBase.contextFor(scenario, platform)
    });
    try {
      const result = await modelAdapter.review({ systemPrompt, userPrompt });
      return normalizeReport(result.data, text, {
        knowledgeBaseVersion: this.knowledgeBaseVersion,
        model: result.model
      });
    } catch (error) {
      if (error.code !== 'MODEL_NOT_CONFIGURED') throw error;
      return this.reviewWithPreset({ text, scenario, platform });
    }
  }

  async reviewWithPreset({ text, scenario, platform }) {
    const entry = this.demoLibrary.match({ text, scenario, platform });
    if (!entry) {
      throw new AppError(
        'DEMO_PRESET_NOT_FOUND',
        '当前未配置 API Key，离线演示仅支持三组预置输入及营销主案例采纳建议后的修订稿；审查其他文本请先配置模型 API Key',
        503
      );
    }
    const delayMs = this.demoDelayMs ?? entry.delayMs;
    if (delayMs > 0) await delay(delayMs);
    return buildDemoReport(entry, {
      knowledgeBaseVersion: this.knowledgeBaseVersion,
      modelLabel: this.demoLibrary.modelLabel,
      source: this.demoLibrary.source
    });
  }
}

module.exports = { ReviewService, validateReviewInput, SCENARIOS, PLATFORMS };
