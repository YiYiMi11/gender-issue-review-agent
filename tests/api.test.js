const test = require('node:test');
const assert = require('node:assert/strict');
const { createApp } = require('../src/app');
const { ReviewService } = require('../src/services/review-service');
const { ChatCompletionsAdapter } = require('../src/adapters/chat-completions');
const { DemoPresetLibrary } = require('../src/demo/preset-library');
const { ReviewRepository } = require('../src/storage/review-repository');

const report = { overallLevel: 'green', action: 'pass', dimensions: { genderEthics: { level: 'green', summary: '通过', issues: [] }, publicMorality: { level: 'green', summary: '通过', issues: [] } }, editorialSuggestions: [], issueCounts: { green: 0, yellow: 0, orange: 0, red: 0 }, model: 'fake', knowledgeBaseVersion: 'v1' };

test('用户可通过 HTTP 创建并读取审查任务', async (t) => {
  const repository = new ReviewRepository(':memory:');
  const reviewService = { async reviewText() { return report; } };
  const server = createApp({ reviewService, repository }).listen(0);
  t.after(() => { server.close(); repository.close(); });
  await new Promise((resolve) => server.once('listening', resolve));
  const base = `http://127.0.0.1:${server.address().port}`;

  const response = await fetch(`${base}/api/reviews`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text: '欢迎所有朋友', scenario: 'marketing', platform: 'weibo' })
  });
  assert.equal(response.status, 201);
  const created = await response.json();
  assert.equal(created.versions[0].report.overallLevel, 'green');

  const fetched = await fetch(`${base}/api/reviews/${created.id}`);
  assert.equal(fetched.status, 200);
  assert.equal((await fetched.json()).id, created.id);

  const pdfResponse = await fetch(`${base}/api/reviews/${created.id}/versions/${created.versions[0].id}/report.pdf`);
  assert.equal(pdfResponse.status, 200);
  assert.equal(pdfResponse.headers.get('content-type'), 'application/pdf');
  const pdf = Buffer.from(await pdfResponse.arrayBuffer());
  assert.equal(pdf.subarray(0, 4).toString(), '%PDF');
});

test('复检在同一任务追加版本并保存前后对比', async (t) => {
  const repository = new ReviewRepository(':memory:');
  const reviewService = { async reviewText() { return report; } };
  const server = createApp({ reviewService, repository }).listen(0);
  t.after(() => { server.close(); repository.close(); });
  await new Promise((resolve) => server.once('listening', resolve));
  const base = `http://127.0.0.1:${server.address().port}`;
  const createdResponse = await fetch(`${base}/api/reviews`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text: '原始文本', scenario: 'marketing', platform: 'weibo' })
  });
  const created = await createdResponse.json();
  const response = await fetch(`${base}/api/reviews/${created.id}/versions`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text: '修订文本' })
  });
  assert.equal(response.status, 201);
  const updated = await response.json();
  assert.equal(updated.versions.length, 2);
  assert.equal(updated.versions[1].text, '修订文本');
  assert.equal(updated.versions[1].report.comparison.previousIssueCount, 0);
  assert.equal(updated.versions[1].report.comparison.currentIssueCount, 0);
});

test('浏览器会话模型配置可通过请求头覆盖服务端默认值', async (t) => {
  const repository = new ReviewRepository(':memory:');
  let receivedConfig = null;
  const reviewService = {
    async reviewText(input, config) {
      receivedConfig = config;
      return report;
    }
  };
  const server = createApp({ reviewService, repository }).listen(0);
  t.after(() => { server.close(); repository.close(); });
  await new Promise((resolve) => server.once('listening', resolve));
  const response = await fetch(`http://127.0.0.1:${server.address().port}/api/reviews`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Model-API-Key': 'session-secret',
      'X-Model-Base-URL': 'https://dashscope.aliyuncs.com/compatible-mode/v1',
      'X-Model-Name': 'qwen-plus',
      'X-Model-Provider': 'qwen'
    },
    body: JSON.stringify({ text: '安全文本', scenario: 'marketing', platform: 'weibo' })
  });
  assert.equal(response.status, 201);
  assert.deepEqual(receivedConfig, {
    apiKey: 'session-secret',
    baseUrl: 'https://dashscope.aliyuncs.com/compatible-mode/v1',
    model: 'qwen-plus',
    provider: 'qwen'
  });
});

test('模型配置接口返回可选服务商预设', async (t) => {
  const repository = new ReviewRepository(':memory:');
  const reviewService = { async reviewText() { return report; } };
  const server = createApp({ reviewService, repository }).listen(0);
  t.after(() => { server.close(); repository.close(); });
  await new Promise((resolve) => server.once('listening', resolve));
  const config = await fetch(`http://127.0.0.1:${server.address().port}/api/config`).then((response) => response.json());

  assert.equal(config.model.defaultProvider, 'deepseek');
  const ids = config.model.providers.map((provider) => provider.id);
  assert.ok(ids.includes('deepseek'));
  assert.ok(ids.includes('qwen'));
  assert.ok(ids.includes('custom'));
  const qwen = config.model.providers.find((provider) => provider.id === 'qwen');
  assert.equal(qwen.baseUrl, 'https://dashscope.aliyuncs.com/compatible-mode/v1');
  assert.ok(qwen.models.includes('qwen-plus'));
});

test('应用修改建议会保存修改记录且不调用模型', async (t) => {
  const repository = new ReviewRepository(':memory:');
  let modelCalls = 0;
  const reviewService = { async reviewText() { modelCalls += 1; return report; } };
  const server = createApp({ reviewService, repository }).listen(0);
  t.after(() => { server.close(); repository.close(); });
  await new Promise((resolve) => server.once('listening', resolve));
  const base = `http://127.0.0.1:${server.address().port}`;
  const created = await fetch(`${base}/api/reviews`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text: '让妈妈洗衣更轻松', scenario: 'marketing', platform: 'wechat' })
  }).then((response) => response.json());
  const response = await fetch(`${base}/api/reviews/${created.id}/modifications`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      versionId: created.versions[0].id,
      role: 'editor',
      beforeText: '让妈妈洗衣更轻松',
      afterText: '让全家洗衣更轻松',
      suggestion: '让全家洗衣更轻松'
    })
  });
  assert.equal(response.status, 200);
  const task = await response.json();
  const event = task.events.at(-1);
  assert.equal(event.type, 'suggestion_applied');
  assert.equal(event.details.beforeText, '让妈妈洗衣更轻松');
  assert.equal(event.details.afterText, '让全家洗衣更轻松');
  assert.equal(modelCalls, 1);
});

test('红色任务提交复审后可由复审员带理由放行', async (t) => {
  const repository = new ReviewRepository(':memory:');
  const redReport = { ...report, overallLevel: 'red', action: 'blocked' };
  const reviewService = { async reviewText() { return redReport; } };
  const server = createApp({ reviewService, repository }).listen(0);
  t.after(() => { server.close(); repository.close(); });
  await new Promise((resolve) => server.once('listening', resolve));
  const base = `http://127.0.0.1:${server.address().port}`;
  const createdResponse = await fetch(`${base}/api/reviews`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text: '红色测试文本', scenario: 'public_statement', platform: 'weibo' })
  });
  const created = await createdResponse.json();
  const versionId = created.versions[0].id;
  const submitted = await fetch(`${base}/api/reviews/${created.id}/submit-review`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ versionId, role: 'editor' })
  });
  assert.equal(submitted.status, 200);
  const released = await fetch(`${base}/api/reviews/${created.id}/release`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ versionId, role: 'reviewer', reason: '人工确认语境为批判性引述' })
  });
  assert.equal(released.status, 200);
  const task = await released.json();
  assert.equal(task.status, 'released');
  assert.equal(task.versions[0].report.overallLevel, 'red');
  assert.equal(task.events.at(-1).reason, '人工确认语境为批判性引述');
});

test('无 API Key 时可离线回放主案例初审与采纳建议后的复检', async (t) => {
  const repository = new ReviewRepository(':memory:');
  const reviewService = new ReviewService({
    modelAdapter: new ChatCompletionsAdapter({ apiKey: '' }),
    demoDelayMs: 0
  });
  const library = new DemoPresetLibrary();
  const marketing = library.presets.cases.find((item) => item.key === 'marketing');
  const [initialEntry, revisedEntry] = marketing.entries;
  const server = createApp({ reviewService, repository }).listen(0);
  t.after(() => { server.close(); repository.close(); });
  await new Promise((resolve) => server.once('listening', resolve));
  const base = `http://127.0.0.1:${server.address().port}`;

  const config = await fetch(`${base}/api/config`).then((response) => response.json());
  assert.equal(config.demo.available, true);
  assert.equal(config.demo.cases.length, 3);

  const createdResponse = await fetch(`${base}/api/reviews`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text: initialEntry.text, scenario: 'marketing', platform: 'wechat' })
  });
  assert.equal(createdResponse.status, 201);
  const created = await createdResponse.json();
  assert.equal(created.versions[0].report.demo, true);
  assert.equal(created.versions[0].report.overallLevel, 'yellow');

  const recheckedResponse = await fetch(`${base}/api/reviews/${created.id}/versions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text: revisedEntry.text })
  });
  assert.equal(recheckedResponse.status, 201);
  const rechecked = await recheckedResponse.json();
  const latest = rechecked.versions.at(-1);
  assert.equal(latest.report.demo, true);
  assert.equal(latest.report.demoStage, 'revised');
  assert.equal(latest.report.comparison.resolved.length, 1);
  assert.equal(latest.report.comparison.added.length, 1);

  const unsupported = await fetch(`${base}/api/reviews`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text: '不在演示包中的文本', scenario: 'marketing', platform: 'wechat' })
  });
  assert.equal(unsupported.status, 503);
  assert.equal((await unsupported.json()).error.code, 'DEMO_PRESET_NOT_FOUND');
});
