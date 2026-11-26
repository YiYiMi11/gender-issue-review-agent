const test = require('node:test');
const assert = require('node:assert/strict');
const { DeepSeekAdapter } = require('../src/adapters/deepseek');

test('DeepSeek 适配器调用官方聊天接口并解析 JSON 内容', async () => {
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
  const adapter = new DeepSeekAdapter({ apiKey: 'test-secret', fetchImpl });
  const result = await adapter.review({ systemPrompt: '输出 json', userPrompt: '安全文本' });

  assert.equal(captured.url, 'https://api.deepseek.com/chat/completions');
  assert.equal(captured.options.headers.Authorization, 'Bearer test-secret');
  assert.equal(JSON.parse(captured.options.body).response_format.type, 'json_object');
  assert.equal(JSON.parse(captured.options.body).stream, false);
  assert.deepEqual(result.data, payload);
  assert.equal(result.model, 'deepseek-flash');
});

test('缺少 API Key 时在发起请求前明确失败', async () => {
  let called = false;
  const adapter = new DeepSeekAdapter({ apiKey: '', fetchImpl: async () => { called = true; } });
  await assert.rejects(adapter.review({ systemPrompt: 'json', userPrompt: '文本' }), (error) => {
    assert.equal(error.code, 'MODEL_NOT_CONFIGURED');
    assert.equal(error.status, 503);
    return true;
  });
  assert.equal(called, false);
});

test('DeepSeek JSON 输出为空白时返回可识别错误', async () => {
  const adapter = new DeepSeekAdapter({
    apiKey: 'test-secret',
    fetchImpl: async () => ({ ok: true, status: 200, async json() { return { choices: [{ message: { content: '   ' } }] }; } })
  });
  await assert.rejects(adapter.review({ systemPrompt: 'json', userPrompt: '文本' }), (error) => error.code === 'MODEL_EMPTY_RESPONSE');
});

test('首次 JSON 内容为空时实时重试一次并成功解析', async () => {
  let calls = 0;
  const payload = { dimensions: { genderEthics: { level: 'green', summary: '通过', issues: [] }, publicMorality: { level: 'green', summary: '通过', issues: [] } }, editorialSuggestions: [] };
  const adapter = new DeepSeekAdapter({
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
  const adapter = new DeepSeekAdapter({
    apiKey: 'test-secret',
    fetchImpl: async () => ({ ok: true, status: 200, async json() { return { choices: [{ message: { content: incomplete } }] }; } })
  });
  const result = await adapter.review({ systemPrompt: 'json', userPrompt: '文本' });
  assert.deepEqual(result.data, payload);
});
