const fs = require('node:fs');
const path = require('node:path');

const CORE = ['00-总纲与核心原则.md', '01-高风险词汇与模式库.md', '03-风险等级与处理逻辑.md', '04-安全改写示例库.md'];
const SCENES = {
  marketing: ['05-地域与文化差异库.md', '07-社会公序良俗审查补充.md', '09-中华人民共和国广告法.md'],
  recruitment: ['07-社会公序良俗审查补充.md', '10-中华人民共和国妇女权益保障法.md'],
  public_statement: ['02-事实对照库.md', '07-社会公序良俗审查补充.md'],
  social_media: ['05-地域与文化差异库.md', '07-社会公序良俗审查补充.md'],
  announcement: ['02-事实对照库.md', '07-社会公序良俗审查补充.md'],
  customer_service: ['04-安全改写示例库.md', '07-社会公序良俗审查补充.md'],
  collaboration: ['05-地域与文化差异库.md', '09-中华人民共和国广告法.md'],
  general: ['07-社会公序良俗审查补充.md']
};

class KnowledgeBase {
  constructor(directory = path.join(__dirname, '..', '..', 'knowledge')) {
    this.directory = directory;
    this.sourcesDirectory = path.join(directory, 'sources');
    this.corrections = fs.readFileSync(path.join(directory, 'corrections.md'), 'utf8');
  }

  contextFor(scenario, platform) {
    const names = [...new Set([...CORE, ...(SCENES[scenario] || SCENES.general)])];
    if (platform === 'douyin') names.push('08-网络短视频内容审核标准细则（2021）.md');
    const documents = names.map((name) => {
      const content = fs.readFileSync(path.join(this.sourcesDirectory, name), 'utf8');
      return `\n\n--- 来源：${name} ---\n${content}`;
    }).join('');
    return `优先适用以下校正：\n${this.corrections}\n\n以下来源作为规则与示例参考，不作为脱离语境的机械判定：${documents}`;
  }
}

module.exports = { KnowledgeBase };
