const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { ReviewRepository } = require('../src/storage/review-repository');

const greenReport = { overallLevel: 'green', action: 'pass', dimensions: { genderEthics: { level: 'green', summary: '通过', issues: [] }, publicMorality: { level: 'green', summary: '通过', issues: [] } }, editorialSuggestions: [], issueCounts: { green: 0, yellow: 0, orange: 0, red: 0 }, model: 'fake', knowledgeBaseVersion: 'v1' };

test('任务与首个审查版本可在仓储关闭重开后读取', () => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'gender-review-'));
  const databasePath = path.join(directory, 'reviews.sqlite');
  const repository = new ReviewRepository(databasePath);
  const created = repository.createTask({ scenario: 'marketing', platform: 'weibo', text: '欢迎所有朋友', report: greenReport });
  const id = created.id;
  assert.equal(created.versions.length, 1);
  assert.equal(created.versions[0].versionNumber, 1);
  repository.close();

  const reopened = new ReviewRepository(databasePath);
  const restored = reopened.getTask(id);
  assert.equal(restored.id, id);
  assert.equal(restored.versions[0].text, '欢迎所有朋友');
  assert.equal(restored.versions[0].report.overallLevel, 'green');
  reopened.close();
  fs.rmSync(directory, { recursive: true, force: true });
});
