import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';

const BASE = process.env.APP_URL || 'http://127.0.0.1:3000';
const OUT_DIR = path.resolve('public/recording');
fs.mkdirSync(OUT_DIR, { recursive: true });

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function pickTask() {
  const response = await fetch(`${BASE}/api/reviews`);
  if (!response.ok) throw new Error(`无法读取任务列表：${response.status}`);
  const tasks = await response.json();
  const task = tasks.find((item) => item.versions.some((version) => version.report.comparison));
  if (!task) throw new Error('没有找到带复检对比的历史任务，请先准备一条演示任务。');
  return task;
}

async function main() {
  const task = await pickTask();
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const context = await browser.newContext({
    viewport: { width: 1600, height: 900 },
    deviceScaleFactor: 1,
    recordVideo: { dir: OUT_DIR, size: { width: 1600, height: 900 } }
  });
  const page = await context.newPage();
  const video = page.video();

  try {
    await page.goto(`${BASE}/workbench.html`, { waitUntil: 'networkidle' });
    await page.waitForSelector('.history-item', { timeout: 15000 });
    await page.evaluate(() => {
      const style = document.createElement('style');
      style.textContent = `
        .history-panel { display: none !important; }
        .workbench-layout { grid-template-columns: 1fr !important; }
        .workspace { max-width: 1280px !important; }
        #model-status, .header-status .divider { display: none !important; }
        #notice { display: none !important; }
      `;
      document.head.append(style);
    });
    await sleep(500);

    await page.evaluate((taskId) => {
      document.querySelector(`[data-task-id="${taskId}"]`)?.click();
    }, task.id);
    await page.waitForSelector('#report-content:not([hidden])', { timeout: 15000 });
    await sleep(1800);

    await page.evaluate(() => {
      const target = document.querySelector('#annotated-section') || document.querySelector('#issues-container');
      if (target) window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY - 120, behavior: 'smooth' });
    });
    await sleep(1600);

    const issue = page.locator('.issue-summary').first();
    if (await issue.count()) {
      await issue.click();
      await sleep(1600);
    }

    await page.evaluate(() => {
      const target = document.querySelector('#comparison-section');
      if (target && !target.hidden) window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY - 120, behavior: 'smooth' });
    });
    await sleep(2200);

    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'smooth' }));
    await sleep(1200);
  } finally {
    await context.close();
    await browser.close();
  }

  const rawPath = await video.path();
  const finalPath = path.join(OUT_DIR, 'workbench-demo.webm');
  fs.copyFileSync(rawPath, finalPath);
  console.log(`录制完成：${finalPath}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
