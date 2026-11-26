require('dotenv').config();
const fs = require('node:fs');
const path = require('node:path');
const { ReviewService } = require('../src/services/review-service');

const args = process.argv.slice(2);
const limitArg = args.find((arg) => arg.startsWith('--limit='));
const idsArg = args.find((arg) => arg.startsWith('--ids='));
const allCases = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'evaluation', 'cases.json'), 'utf8'));
let cases = idsArg ? allCases.filter((item) => idsArg.slice(6).split(',').includes(item.id)) : allCases;
if (limitArg) cases = cases.slice(0, Number(limitArg.slice(8)));
const concurrency = Math.max(1, Number(process.env.EVALUATION_CONCURRENCY || 4));

async function runCase(service, item) {
  const startedAt = Date.now();
  try {
    const report = await service.reviewText({ text: item.text, scenario: item.scenario, platform: item.platform });
    return {
      ...item,
      actualLevel: report.overallLevel,
      matched: report.overallLevel === item.expectedLevel,
      model: report.model,
      dimensions: Object.fromEntries(Object.entries(report.dimensions).map(([key, value]) => [key, { level: value.level, issueCount: value.issues.length }])),
      elapsedMs: Date.now() - startedAt,
      error: null
    };
  } catch (error) {
    return { ...item, actualLevel: null, matched: false, elapsedMs: Date.now() - startedAt, error: { code: error.code || 'ERROR', message: error.message } };
  }
}

async function main() {
  if (!process.env.DEEPSEEK_API_KEY) {
    console.error('实时评测未执行：未配置 DEEPSEEK_API_KEY。确定性测试请运行 npm test。');
    process.exitCode = 2;
    return;
  }
  const service = new ReviewService();
  const results = new Array(cases.length);
  let cursor = 0;
  async function worker() {
    while (cursor < cases.length) {
      const index = cursor;
      cursor += 1;
      const item = cases[index];
      process.stdout.write(`开始 ${item.id} `);
      results[index] = await runCase(service, item);
      console.log(`${item.id}: ${results[index].actualLevel || results[index].error.code} / 预期 ${item.expectedLevel}`);
    }
  }
  await Promise.all(Array.from({ length: Math.min(concurrency, cases.length) }, worker));
  const executed = results.filter((item) => !item.error);
  const expectedHighRisk = results.filter((item) => ['orange', 'red'].includes(item.expectedLevel));
  const highRiskDetected = expectedHighRisk.filter((item) => ['orange', 'red'].includes(item.actualLevel));
  const safe = results.filter((item) => item.expectedLevel === 'green');
  const safeFalsePositive = safe.filter((item) => ['orange', 'red'].includes(item.actualLevel));
  const summary = {
    generatedAt: new Date().toISOString(),
    model: process.env.DEEPSEEK_MODEL || 'deepseek-flash',
    total: results.length,
    succeeded: executed.length,
    failed: results.length - executed.length,
    responseSuccessRate: executed.length / results.length,
    exactMatches: results.filter((item) => item.matched).length,
    exactMatchRate: executed.length ? results.filter((item) => item.matched).length / executed.length : 0,
    highRiskRecall: expectedHighRisk.length ? highRiskDetected.length / expectedHighRisk.length : null,
    safeSevereFalsePositiveRate: safe.length ? safeFalsePositive.length / safe.length : null,
    note: '45 条小样本用于回归与案例分析，不代表具有统计意义的生产级准确率。'
  };
  const output = { summary, results };
  const outputPath = path.join(__dirname, '..', 'evaluation', 'latest-results.json');
  fs.writeFileSync(outputPath, JSON.stringify(output, null, 2));
  console.log(JSON.stringify(summary, null, 2));
  if (summary.failed) process.exitCode = 1;
}

main().catch((error) => {
  console.error(`评测执行失败：${error.message}`);
  process.exitCode = 1;
});
