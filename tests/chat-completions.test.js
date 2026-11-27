const test = require('node:test');
const assert = require('node:assert/strict');
const { ChatCompletionsAdapter } = require('../src/adapters/chat-completions');

test('兼容适配器调用聊天接口并解析 JSON 内容', async () => {
  let captured;
  const payload = { dimensions: { genderEthics: { level: 'green', summary: '通过', issues: [] }, publicMorality: { level: 'green', summary: '通过', issues: [] } }, editorialSuggestions: [] };
  const fetchImpl = async (url, options) => {
    captured = { url, options };
    return {
      ok: true,
      status: 200,
      async json() {
        return { choices: [{ message: { content: JSON.stringify(payload) } }] };
      }
    };
  };
  const adapter = new ChatCompletionsAdapter({ apiKey: 'test-secret', fetchImpl });
  const result = await adapter.review({ systemPrompt: '输出 json', userPrompt: '安全文本' });

  assert.equal(captured.url, 'https://api.deepseek.com/chat/completions');
  assert.equal(captured.options.headers.Authorization, 'Bearer test-secret');
  assert.equal(JSON.parse(captured.options.body).response_format.type, 'json_object');
  assert.equal(JSON.parse(captured.options.body).stream, false);
  assert.deepEqual(result.data, payload);
  assert.equal(result.model, 'deepseek-flash');
});

test('通义千问预设使用 DashScope 兼容接口和模型名称', async () => {
  let captured;
  const fetchImpl = async (url, options) => {
    captured = { url, options };
    return {
      ok: true,
      status: 200,
      async json() {
        return { choices: [{ message: { content: '{"dimensions":{}}' } }] };
      }
    };
  };
  const adapter = new ChatCompletionsAdapter({
    apiKey: 'qwen-secret',
    baseUrl: 'https://dashscope.aliyuncs.com/compatible-mode/v1',
    model: 'qwen-plus',
    providerLabel: '通义千问',
    fetchImpl
  });
  const result = await adapter.review({ systemPrompt: '输出 json', userPrompt: '安全文本' });

  assert.equal(captured.url, 'https://dashscope.aliyuncs.com/compatible-mode/v1/chat/completions');
  assert.equal(JSON.parse(captured.options.body).model, 'qwen-plus');
  assert.equal(result.model, 'qwen-plus');
});

test('鉴权失败时使用所选服务商名称提示', async () => {
  const adapter = new ChatCompletionsAdapter({
    apiKey: 'qwen-secret',
    baseUrl: 'https://dashscope.aliyuncs.com/compatible-mode/v1',
    model: 'qwen-plus',
    providerLabel: '通义千问',
    fetchImpl: async () => ({ ok: false, status: 401, async json() { return {}; } })
  });
  await assert.rejects(adapter.review({ systemPrompt: 'json', userPrompt: '文本' }), (error) => {
    assert.equal(error.code, 'MODEL_AUTHENTICATION_FAILED');
    assert.match(error.message, /通义千问/);
    return true;
  });
});

test('缺少 API Key 时在发起请求前明确失败', async () => {
  let called = false;
  const adapter = new ChatCompletionsAdapter({ apiKey: '', fetchImpl: async () => { called = true; } });
  await assert.rejects(adapter.review({ systemPrompt: 'json', userPrompt: '文本' }), (error) => {
    assert.equal(error.code, 'MODEL_NOT_CONFIGURED');
    assert.equal(error.status, 503);
    return true;
  });
  assert.equal(called, false);
});

test('模型 JSON 输出为空白时返回可识别错误', async () => {
  const adapter = new ChatCompletionsAdapter({
    apiKey: 'test-secret',
    fetchImpl: async () => ({ ok: true, status: 200, async json() { return { choices: [{ message: { content: '   ' } }] }; } })
  });
  await assert.rejects(adapter.review({ systemPrompt: 'json', userPrompt: '文本' }), (error) => error.code === 'MODEL_EMPTY_RESPONSE');
});

test('首次 JSON 内容为空时实时重试一次并成功解析', async () => {
  let calls = 0;
  const payload = { dimensions: { genderEthics: { level: 'green', summary: '通过', issues: [] }, publicMorality: { level: 'green', summary: '通过', issues: [] } }, editorialSuggestions: [] };
  const adapter = new ChatCompletionsAdapter({
    apiKey: 'test-secret',
    fetchImpl: async () => {
      calls += 1;
      return { ok: true, status: 200, async json() { return { choices: [{ message: { content: calls === 1 ? ' ' : JSON.stringify(payload) } }] }; } };
    }
  });
  const result = await adapter.review({ systemPrompt: 'json', userPrompt: '文本' });
  assert.equal(calls, 2);
  assert.deepEqual(result.data, payload);
});

test('模型漏掉根对象最后一个右花括号时可安全补全', async () => {
  const payload = { dimensions: { genderEthics: { level: 'green', summary: '通过', issues: [] }, publicMorality: { level: 'green', summary: '通过', issues: [] } }, editorialSuggestions: [] };
  const incomplete = JSON.stringify(payload).slice(0, -1);
  const adapter = new ChatCompletionsAdapter({
    apiKey: 'test-secret',
    fetchImpl: async () => ({ ok: true, status: 200, async json() { return { choices: [{ message: { content: incomplete } }] }; } })
  });
  const result = await adapter.review({ systemPrompt: 'json', userPrompt: '文本' });
  assert.deepEqual(result.data, payload);
});
