# 运行与验证

## 环境

- Node.js 22.5 或更高版本，使用内置 `node:sqlite`。
- 一个有效的 DeepSeek 官方 API Key。模型默认值为 `deepseek-flash`，可通过环境变量修改。
- 所有初审与复检都需要网络和有效模型服务；项目不提供缓存或预置结果兜底。

## 安装与启动

```bash
npm install
cp .env.example .env
```

在本地 `.env` 中设置：

```text
DEEPSEEK_API_KEY=你的密钥
DEEPSEEK_BASE_URL=https://api.deepseek.com
DEEPSEEK_MODEL=deepseek-flash
```

启动：

```bash
npm start
```

访问：

- 品牌首页：`http://127.0.0.1:3000/`
- 审查工作台：`http://127.0.0.1:3000/workbench.html`

`.env` 已被 `.gitignore` 排除。不要将真实密钥写入源码、测试、知识库或文档。

## 浏览器内配置模型

工作台右上角提供“模型设置”，可填写 DeepSeek API Key、Base URL 和模型名称。浏览器配置通过请求头覆盖服务端默认值，API Key 只保存在当前标签页的会话存储中，不写入项目文件或 SQLite；关闭标签页后需重新填写。

选择“恢复服务端配置”后，请求继续使用服务端 `.env` 中的默认模型。配置保存后，对下一次初审或复检生效。

## 数据与隐私

- 待审查原文会发送至 DeepSeek 官方 API，这是实时语义审查所必需的数据流向。
- 任务、版本、报告和复审事件保存到 `DATABASE_PATH` 指定的本地 SQLite 文件，默认 `./data/reviews.sqlite`。
- 应用日志不记录完整原文或 API Key。
- 角色切换仅用于演示，不构成真实身份认证或安全权限控制。

## 确定性测试

```bash
npm test
npm run test:coverage
```

测试使用假模型适配器，不调用 DeepSeek，覆盖风险聚合、模型协议、结构化报告、SQLite、复检对比、工作流、PDF 和 HTTP 接口。

## 实时质量评测

`evaluation/cases.json` 包含 45 条人工标注样本。全量运行：

```bash
DEEPSEEK_API_KEY=你的密钥 npm run evaluate
```

抽样运行：

```bash
DEEPSEEK_API_KEY=你的密钥 node scripts/evaluate.js --ids=M01,M02,R02,P01
```

结果写入 `evaluation/latest-results.json`，包括精确等级一致率、高风险召回、安全文本严重误报和失败明细。45 条样本仅用于回归，不作为生产级准确率证明。

## PDF 验证

工作台报告区域提供“下载审查报告 PDF”。导出只读取所选版本的已保存结构化结果，不重新调用模型，也不改变工作流状态。中文字体由锁定的 `@fontpkg/noto-sans-cjk-sc` 包提供。

页面与 PDF 均会标注模型识别出的具体问题词，并使用红、橙、黄高亮区分风险等级。PDF 同时保留“问题词”文字清单，便于在不支持荧光笔显示的阅读器中查看。

## 修改建议与复检

审查完成后，工作台直接展示“问题与修改建议”。点击“应用到顶部输入框”只会更新顶部待审查文本，并把修改前后内容保存为修改记录，不自动调用模型。需要确认新文本时，点击顶部“保存修改并复检”或报告工具栏的“复检当前输入”。

修改记录与操作记录均会持久化到本地 SQLite。未复检的输入不会允许直接确认通过。

## 已知边界

- 仅支持纯文本，不支持文件解析、OCR、图片或视频。
- 工作台内拦截不控制外部发布平台。
- AI 输出仅供内部预审参考，不构成正式法律意见。
- 实时服务不可用时界面明确失败并保留文本，可手动重试，不展示模拟结果。
