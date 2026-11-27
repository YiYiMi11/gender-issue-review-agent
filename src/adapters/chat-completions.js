const { AppError } = require('../lib/errors');
const { parseModelJson } = require('../lib/parse-json');

const STATUS_ERRORS = {
  400: ['MODEL_INVALID_REQUEST', '模型请求格式无效，请检查服务配置', 502],
  401: ['MODEL_AUTHENTICATION_FAILED', '{provider} 鉴权失败，请检查 API Key', 502],
  402: ['MODEL_INSUFFICIENT_BALANCE', '{provider} 账户余额不足', 502],
  408: ['MODEL_TIMEOUT', '{provider} 请求超时', 504],
  413: ['MODEL_REQUEST_TOO_LARGE', '提交内容超过模型服务限制', 413],
  422: ['MODEL_INVALID_PARAMETERS', '模型请求参数无效，请检查服务配置', 502],
  429: ['MODEL_RATE_LIMITED', '{provider} 请求过于频繁，请稍后重试', 429],
  500: ['MODEL_UPSTREAM_ERROR', '{provider} 服务暂时异常', 502],
  503: ['MODEL_OVERLOADED', '{provider} 服务当前过载，请稍后重试', 503],
  504: ['MODEL_TIMEOUT', '{provider} 网关超时', 504]
};

class ChatCompletionsAdapter {
  constructor({
    apiKey = process.env.DEEPSEEK_API_KEY,
    baseUrl = process.env.DEEPSEEK_BASE_URL || 'https://api.deepseek.com',
    model = process.env.DEEPSEEK_MODEL || 'deepseek-flash',
    providerLabel = 'DeepSeek',
    timeoutMs = Number(process.env.DEEPSEEK_TIMEOUT_MS || 60000),
    fetchImpl = globalThis.fetch
  } = {}) {
    this.apiKey = apiKey;
    this.baseUrl = baseUrl.replace(/\/+$/, '');
    this.model = model;
    this.providerLabel = providerLabel;
    this.timeoutMs = timeoutMs;
    this.fetchImpl = fetchImpl;
  }

  async review(prompts) {
    const retryable = new Set(['MODEL_EMPTY_RESPONSE', 'MODEL_INVALID_JSON', 'MODEL_INVALID_RESPONSE']);
    for (let attempt = 0; attempt < 2; attempt += 1) {
      try {
        return await this.requestReview(prompts);
      } catch (error) {
        if (attempt === 1 || !retryable.has(error.code)) throw error;
      }
    }
    throw new Error('不可达的模型重试状态');
  }

  async requestReview({ systemPrompt, userPrompt }) {
    if (!this.apiKey) {
      throw new AppError('MODEL_NOT_CONFIGURED', `尚未配置 ${this.providerLabel} API Key，无法执行实时审查`, 503);
    }
    if (typeof this.fetchImpl !== 'function') {
      throw new AppError('FETCH_UNAVAILABLE', '当前 Node.js 环境缺少 fetch 能力', 500);
    }

    let response;
    try {
      response = await this.fetchImpl(`${this.baseUrl}/chat/completions`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          model: this.model,
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt }
          ],
          response_format: { type: 'json_object' },
          stream: false,
          max_tokens: 8000
        }),
        signal: AbortSignal.timeout(this.timeoutMs)
      });
    } catch (error) {
      if (error.name === 'TimeoutError' || error.name === 'AbortError') {
        throw new AppError('MODEL_TIMEOUT', `${this.providerLabel} 请求超时，请稍后重试`, 504);
      }
      throw new AppError('MODEL_NETWORK_ERROR', `无法连接 ${this.providerLabel}，请检查网络后重试`, 502);
    }

    if (!response.ok) {
      const [code, template, status] = STATUS_ERRORS[response.status] || ['MODEL_UPSTREAM_ERROR', '{provider} 返回未预期的错误', 502];
      throw new AppError(code, template.replace('{provider}', this.providerLabel), status, { upstreamStatus: response.status });
    }

    let payload;
    try {
      payload = await response.json();
    } catch {
      throw new AppError('MODEL_INVALID_RESPONSE', `${this.providerLabel} 返回了无法解析的响应`, 502);
    }

    const content = payload?.choices?.[0]?.message?.content;
    if (typeof content !== 'string' || !content.trim()) {
      throw new AppError('MODEL_EMPTY_RESPONSE', `${this.providerLabel} 未返回有效 JSON 内容，请重试`, 502);
    }

    try {
      return { data: parseModelJson(content), model: this.model, usage: payload.usage || null };
    } catch {
      throw new AppError('MODEL_INVALID_JSON', `${this.providerLabel} 返回内容不是有效 JSON`, 502);
    }
  }
}

module.exports = { ChatCompletionsAdapter };
