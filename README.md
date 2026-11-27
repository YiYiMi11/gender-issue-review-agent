<p align="center">
  <img src="public/assets/gender-review-logo.png" alt="衡语 Logo" width="88">
</p>

<h1 align="center">衡语 · 性别议题审查 Agent</h1>

<p align="center">
  面向公司官方账号发布前的性别伦理与公序良俗双维度预审工作台
</p>

<p align="center">
  Node.js 22.5+ · 多模型兼容 API · 本地 SQLite · 43 项确定性测试
</p>

> 发布之前，让每一句表达都有证据可查。

---

## 目录

- [项目简介](#项目简介)
- [界面预览](#界面预览)
- [核心能力](#核心能力)
- [审查模型](#审查模型)
- [技术架构](#技术架构)
- [技术栈](#技术栈)
- [项目结构](#项目结构)
- [快速开始](#快速开始)
- [环境变量](#环境变量)
- [使用流程](#使用流程)
- [HTTP API](#http-api)
- [测试与质量评测](#测试与质量评测)
- [知识库](#知识库)
- [PDF 报告](#pdf-报告)
- [数据与隐私](#数据与隐私)
- [已知边界](#已知边界)
- [相关文档](#相关文档)
- [项目状态与待完善](#项目状态与待完善)
- [授权说明](#授权说明)

## 项目简介

衡语是一个面向公司官方账号的发布前内容预审工具。它不做机械的敏感词替换，也不替企业做道德裁判，而是把性别伦理与公序良俗拆成两个独立维度，结合内容场景、目标平台和本地知识库进行实时语义审查，输出带原文位置、证据类型、判定理由和置信度的结构化报告，并支持逐条改写、修改后复检、人工复审和 PDF 归档。

项目定位是比赛演示 MVP：优先跑通内容输入、双维度审查、风险报告、安全改写、复检对比和人工复审闭环，不扩展生产级平台能力。

## 界面预览

### 首屏

![首屏](docs/assets/home-hero.jpg)

### 品牌海报

![品牌海报](docs/assets/home-poster.jpg)

### 核心能力

![核心能力](docs/assets/home-capabilities.jpg)

### 审查方法

![审查方法](docs/assets/home-method.jpg)

### 重点场景

![重点场景](docs/assets/home-scenarios.jpg)

### 结尾与页脚

![结尾与页脚](docs/assets/home-cta.jpg)

### 审查工作台

![审查工作台](docs/assets/workbench.jpg)

## 核心能力

- **双维度审查**：性别伦理与公序良俗分别给出等级、摘要和问题列表，最终等级取两者最高。
- **证据分层**：明确违规、性别伦理风险、公序良俗风险、品牌舆情风险和编辑建议分开表达，避免把所有争议都等同于违法。
- **四级风险处理**：绿色通过、黄色建议复审、橙色必须修改、红色工作台内拦截。
- **结构化报告**：先展示最终结论，再按问题展开原文引用、文本位置、规则来源、风险说明和置信度。
- **逐条安全改写**：每条建议对应具体原文，可单独采纳或忽略，不自动覆盖原稿。
- **修改后复检**：对修订稿重新执行完整双维度审查，对比已解决、仍存在和新增问题。
- **人工复审**：红色内容可由复审员查看证据后填写理由放行，放行不删除原风险结果。
- **本地历史**：任务、版本、结构化结果和复审事件保存到本地 SQLite，服务重启后可继续查看。
- **PDF 报告**：基于已保存的结构化结果生成中文 PDF，不重新调用模型，不改变任务状态。
- **实时模型调用**：配置 API Key 时，初审与复检均通过所选模型服务完成，默认 DeepSeek，可切换通义千问、Kimi、智谱 GLM 或自定义 OpenAI 兼容接口；未配置时自动进入明确标注的离线演示模式，仅回放内置的三组预置案例留档。

## 审查模型

### 风险等级

| 等级 | 含义 | 工作台动作 |
|---|---|---|
| 绿色 | 当前规则与语境下未发现需要处理的风险 | 可确认通过 |
| 黄色 | 语境不确定、无意识偏见或轻度争议 | 提示复审，确认风险后可继续，或主动提交人工复审 |
| 橙色 | 明显高风险表达 | 必须修改并复检后才能通过 |
| 红色 | 有直接文本证据的清晰红线 | 工作台内拦截，只能修改复检或提交人工复审 |

最终等级按红色、橙色、黄色、绿色的严重度顺序取两个维度中的最高值。一个维度的红色结论不能被另一个维度的绿色结论抵消。

### 证据类型

| 证据类型 | 说明 |
|---|---|
| 明确违规 | 有直接文本证据，并能与本地法规来源对账的清晰红线 |
| 性别伦理风险 | 文本本身存在可解释的性别歧视、刻板印象、对立归因或偏见 |
| 公序良俗风险 | 可能违反法律法规、公共秩序或善良风俗，但尚不足以直接认定为明确违规 |
| 品牌舆情风险 | 可能引发负面传播，但不必然构成违法或伦理违规；该类型本身最高为黄色 |
| 编辑建议 | 不改变风险等级的表达优化建议，不作为违规证据 |

法律依据只展示能与本地法规来源对账的条款。模型提供但无法核验的条款不会进入正式法律依据列表。

## 技术架构

```text
浏览器
├── 品牌首页（产品叙事）
└── 审查工作台（输入、报告、改写、复检、复审、历史）
        │
        ▼
Express HTTP API
        │
        ├── ReviewService
        │     ├── KnowledgeBase（按场景与平台拼装知识库）
        │     ├── PromptBuilder（系统提示词与结构化输出约束）
        │     ├── Rules（本地确定性规则提示）
        │     └── ChatCompletionsAdapter（兼容接口鉴权、超时、错误分类、JSON 解析）
        │
        ├── Domain
        │     ├── report（模型结果校验与归一化）
        │     ├── risk（等级排序与聚合）
        │     ├── workflow（通过、复审、放行状态约束）
        │     ├── compare（版本问题匹配与对比）
        │     ├── legal-registry（本地法规条款对账）
        │     └── report-title（报告题目与文件名）
        │
        ├── ReviewRepository（node:sqlite）
        └── PDFReport（pdfkit + Noto Sans CJK）
```

设计原则：

- 模型适配器以外的主体逻辑保持供应商无关。
- 风险聚合、状态转换、版本对比和文件名生成均为确定性代码。
- 模型原始响应必须经过结构校验和归一化后才能进入报告契约。
- 前端不信任模型生成的工作流状态或数据库标识。

## 技术栈

| 层 | 技术 |
|---|---|
| 运行时 | Node.js 22.5+ |
| Web 服务 | Express 4 |
| 前端 | 原生 HTML / CSS / JavaScript |
| 模型服务 | OpenAI 兼容接口，默认 DeepSeek，可选通义千问、Kimi、智谱 GLM 或自定义服务 |
| 本地存储 | node:sqlite |
| PDF | pdfkit + @fontpkg/noto-sans-cjk-sc |
| 测试 | node:test |
| 配置 | dotenv |

## 项目结构

```text
.
├── server.js                      # HTTP 服务入口
├── src/
│   ├── app.js                     # Express 路由与错误处理
│   ├── adapters/
│   │   └── chat-completions.js    # OpenAI 兼容模型适配器
│   ├── demo/
│   │   ├── preset-library.js      # 离线演示预置包读取与匹配
│   │   └── presets.json           # 三组演示案例的留档审查结果
│   ├── domain/
│   │   ├── compare.js             # 版本对比与问题匹配
│   │   ├── legal-registry.js      # 本地法规条款对账
│   │   ├── model-providers.js     # 模型服务商预设与名称解析
│   │   ├── report.js              # 模型结果校验与归一化
│   │   ├── report-title.js        # 报告题目与 PDF 文件名
│   │   ├── risk.js                # 风险等级聚合
│   │   ├── rules.js               # 本地确定性规则提示
│   │   └── workflow.js            # 工作流状态约束
│   ├── lib/                       # 错误与 JSON 解析工具
│   ├── services/
│   │   ├── knowledge-base.js      # 知识库场景路由
│   │   ├── pdf-report.js          # PDF 生成
│   │   ├── prompt-builder.js      # 提示词组装
│   │   └── review-service.js      # 审查编排
│   └── storage/
│       └── review-repository.js   # SQLite 持久化
├── public/                        # 品牌首页与审查工作台
├── knowledge/
│   ├── corrections.md             # 优先适用的知识库校正
│   └── sources/                   # 12 份知识库材料
├── evaluation/
│   ├── cases.json                 # 45 条人工标注样本
│   └── *-results.json             # 实时评测结果留档
├── tests/                         # 43 项确定性测试
├── scripts/
│   └── evaluate.js                # 实时质量评测脚本
├── docs/
│   ├── RUNNING.md                 # 运行与验证说明
│   ├── assets/                    # README 截图
│   └── specs/                     # MVP 规格说明
├── video/                         # 宣传视频 Remotion 工程
├── data/                          # 本地 SQLite（不提交）
└── package.json
```

## 快速开始

### 环境要求

- Node.js 22.5 或更高版本，使用内置 `node:sqlite`。
- 至少一个模型服务的 API Key：实时审查时需要，支持 DeepSeek、通义千问等 OpenAI 兼容服务；未配置也可使用三组预置案例的离线演示。
- 实时审查时需要网络访问所选模型服务的 API。

### 用 AI 一句话启动

如果你使用 Trae、Cursor、Claude Code、Codex 等能够读写文件并执行终端命令的 AI 编程工具，打开项目目录后直接发送这一句话：

```text
请阅读 README.md，按快速开始帮我安装依赖、根据 .env.example 创建 .env 并向我确认 DEEPSEEK_API_KEY，运行 npm test，然后启动 npm start，最后告诉我首页和工作台地址。如果暂时没有 API Key，保留为空并使用离线演示模式。
```

AI 会依次完成：

1. 读取 README 和项目结构。
2. 执行 `npm install` 安装依赖。
3. 根据 `.env.example` 创建 `.env`，并提示你填入 DeepSeek API Key（默认模型服务）；暂时不填也可以启动离线演示。
4. 执行 `npm test` 验证环境。
5. 执行 `npm start` 启动服务，返回本地访问地址。

如果 AI 工具没有终端执行权限，它会把命令列出来，你复制执行即可。API Key 只写入本地 `.env`，不要粘贴到聊天记录或提交到 Git。

如果只想先看界面，可以先不配置 Key，直接启动后使用左侧三组演示输入；此时工作台会显示离线演示模式并回放本地预置结果。配置有效 Key 后，审查其他文本才会调用实时模型。

### 安装与启动

```bash
git clone <your-repo-url>
cd gender-review-agent
npm install
cp .env.example .env
```

编辑 `.env`：

```dotenv
DEEPSEEK_API_KEY=你的密钥
DEEPSEEK_BASE_URL=https://api.deepseek.com
DEEPSEEK_MODEL=deepseek-flash
```

启动：

```bash
npm start
```

访问：

- 品牌首页：http://127.0.0.1:3000/
- 审查工作台：http://127.0.0.1:3000/workbench.html

开发模式可使用文件监听：

```bash
npm run dev
```

### 在浏览器中配置模型

工作台右上角提供模型设置。模型服务下拉可选择 DeepSeek、通义千问、Kimi、智谱 GLM 或自定义 OpenAI 兼容接口，选择后会自动填入 Base URL 和常用模型，也可以手动修改或输入其他模型名称。浏览器配置只保存在当前标签页的会话存储中，不写入项目文件或 SQLite；关闭标签页后需重新填写。未填写 API Key 且服务端也未配置时，工作台使用离线演示回放；选择恢复服务端配置后，请求继续使用服务端 `.env`。服务端环境变量只提供 DeepSeek 默认配置，使用其他服务商时需在浏览器设置中填写对应 API Key。

## 环境变量

| 变量 | 必填 | 默认值 | 说明 |
|---|---|---|---|
| `DEEPSEEK_API_KEY` | 否 | 无 | DeepSeek 官方 API Key；留空时使用离线演示回放 |
| `DEEPSEEK_BASE_URL` | 否 | `https://api.deepseek.com` | DeepSeek API 地址 |
| `DEEPSEEK_MODEL` | 否 | `deepseek-flash` | 模型名称 |
| `DEEPSEEK_TIMEOUT_MS` | 否 | `60000` | 单次模型请求超时时间 |
| `DEMO_DELAY_MS` | 否 | 使用预置值 | 离线演示模拟耗时（毫秒），设为 `0` 可立即回放 |
| `PORT` | 否 | `3000` | 本地服务端口 |
| `DATABASE_PATH` | 否 | `./data/reviews.sqlite` | SQLite 数据库路径 |
| `KNOWLEDGE_BASE_VERSION` | 否 | `2026-11-26.1` | 报告记录的知识库版本标识 |

`.env` 已被 `.gitignore` 排除。不要将真实密钥写入源码、测试、知识库或文档。服务端环境变量只提供默认 DeepSeek 配置；使用通义千问等其他服务商时，在工作台模型设置中填写对应 API Key。

## 使用流程

1. 选择内容场景和目标平台，粘贴纯文本。单次最多 12000 个字符。
2. 点击开始审查，等待双维度结果返回。配置 API Key 时为实时分析，未配置时为带模拟耗时的本地演示回放。
3. 查看最终等级、两个维度摘要和问题数量。
4. 展开风险证据，核对原文位置、规则来源、判定理由和置信度。
5. 逐条采纳或忽略改写建议，也可以手动编辑修订稿。
6. 点击保存修改并复检，对比前后版本的变化。
7. 根据等级执行确认通过、提交人工复审或继续修改。
8. 需要归档时下载当前版本的 PDF 审核报告。

工作台左侧提供三个演示输入。配置 API Key 时，它们只填充文本、场景和平台，每次审查和复检都会产生真实模型请求。未配置 API Key 时自动进入离线演示模式：仅这三组输入可按原文精确匹配并回放预置报告，主案例还包含采纳建议后的复检对比；输入其他文本会明确提示需要配置 API Key，不会伪造审查结论。预置包位于 `src/demo/presets.json`，回放会模拟一段模型输出耗时。

### 演示角色

- **内容编辑**：输入文本、发起审查、查看证据、采纳建议、编辑修订稿、发起复检、提交人工复审。
- **复审员**：查看完整证据和版本记录，对待复审内容执行人工放行并填写理由。

角色通过界面切换，仅用于演示流程，不提供真实身份认证或安全权限边界。界面会持续标识演示权限模式。

## HTTP API

所有接口均以 `/api` 为前缀。错误响应格式：

```json
{
  "error": {
    "code": "ERROR_CODE",
    "message": "错误说明",
    "details": {}
  }
}
```

| 方法 | 路径 | 说明 |
|---|---|---|
| `GET` | `/api/health` | 健康检查，返回实时模型是否已配置及是否启用离线演示兜底 |
| `GET` | `/api/config` | 返回场景、平台、文本长度限制、模型服务商预设和离线演示案例 |
| `GET` | `/api/reviews` | 返回最近的任务列表 |
| `GET` | `/api/reviews/:taskId` | 返回任务、版本、报告和事件 |
| `POST` | `/api/reviews` | 创建任务并执行初审 |
| `POST` | `/api/reviews/:taskId/versions` | 保存修订稿并执行复检 |
| `POST` | `/api/reviews/:taskId/modifications` | 记录一次改写建议应用 |
| `POST` | `/api/reviews/:taskId/pass` | 内容编辑确认通过 |
| `POST` | `/api/reviews/:taskId/submit-review` | 提交人工复审 |
| `POST` | `/api/reviews/:taskId/release` | 复审员填写理由后人工放行 |
| `GET` | `/api/reviews/:taskId/versions/:versionId/report.pdf` | 下载指定版本的 PDF 报告 |

创建任务示例：

```bash
curl -X POST http://127.0.0.1:3000/api/reviews \
  -H "Content-Type: application/json" \
  -d '{"text":"让妈妈洗衣更轻松","scenario":"marketing","platform":"wechat"}'
```

浏览器模型配置通过请求头覆盖服务端默认值：

```text
X-Model-API-Key
X-Model-Base-URL
X-Model-Name
X-Model-Provider
```

## 测试与质量评测

### 确定性测试

```bash
npm test
npm run test:coverage
```

测试使用假模型适配器，不调用真实 API，覆盖风险聚合、模型协议、结构化报告、SQLite、复检对比、工作流、报告题目、PDF、HTTP 接口和离线演示预置包。当前共 43 项测试。

### 实时质量评测

`evaluation/cases.json` 包含 45 条人工标注样本：营销文案、招聘内容和公关声明各 15 条，覆盖绿色、黄色、橙色、红色、批判性引述、正向性别角色、事实陈述和招聘法律风险。

全量运行：

```bash
DEEPSEEK_API_KEY=你的密钥 npm run evaluate
```

抽样运行：

```bash
DEEPSEEK_API_KEY=你的密钥 node scripts/evaluate.js --ids=M01,M02,R02,P01
```

最近一次全量评测结果：

| 指标 | 结果 |
|---|---|
| 样本数 | 45 |
| 成功返回 | 44 |
| 成功样本等级一致 | 43 / 44 |
| 精确一致率 | 97.73% |
| 高风险召回 | 94.44% |
| 安全文本严重误报 | 0 |

失败样本 P07 与等级分歧样本 P03 已定向重跑并保存结果。45 条小样本用于回归和案例分析，不代表具有统计意义的生产级准确率；模型输出存在非确定性，应以 `evaluation/latest-results.json` 为准。

## 知识库

`knowledge/sources/` 保留 12 份材料，覆盖总纲、高风险词汇、事实对照、风险等级、安全改写、地域文化差异、公序良俗、短视频审核、广告法、妇女权益保障法和 Agent 工作流设计。

`knowledge/corrections.md` 的优先级高于旧材料，重点校正：

- 出现性别词汇、亲属称谓或职业称谓不等于违规。
- 正向性别表达不因单一性别强调自动判为风险。
- 中性引述、批判性引述与认同式转述分别判断。
- 合作人物具有争议不等于文案违法。
- 品牌调性优化属于编辑建议或品牌舆情风险。
- 法律依据必须真实、有效且适用于当前语境。

知识库按内容场景与目标平台组合加载，抖音会额外加载短视频内容审核细则。具体路由见 `src/services/knowledge-base.js`。

## PDF 报告

- 导出只读取指定版本已保存的结构化结果，不重新调用模型，不改变文本版本、风险等级或工作流状态。
- PDF 包含任务与版本标识、原文、场景、平台、最终等级、双维度结果、问题证据、改写建议、复检变化、复审记录和模型信息。
- 中文字体由锁定的 `@fontpkg/noto-sans-cjk-sc` 提供，不依赖运行机器偶然安装的字体。
- 文件名由场景、内容摘要、风险等级、版本、任务短标识和导出日期组成，同时提供 ASCII 备用名，避免下载乱码。例如：

```text
营销文案-母亲节与家庭产品的关联-黄色提示-v1-82f85c-20261126.pdf
```

- PDF 会标注由 AI 辅助生成，仅供内部预审参考，不构成正式法律意见；人工放行不会从文档中删除原风险结果。

## 数据与隐私

- 配置 API Key 时，待审查原文需要发送至所选的模型服务，这是实时语义审查所必需的数据流向。
- 未配置 API Key 时，离线演示只回放 `src/demo/presets.json` 中的本地留档，不发送原文到外部服务。
- 任务、版本、结构化报告和复审事件保存到 `DATABASE_PATH` 指定的本地 SQLite 文件，默认 `./data/reviews.sqlite`。
- 应用日志不记录完整原文或 API Key。
- 浏览器模型配置只保存在当前标签页的会话存储中，不写入项目文件或数据库。
- 角色切换仅用于演示，不构成真实身份认证或安全权限控制。

## 已知边界

- 仅支持纯文本，不支持文件上传、Word/PDF 解析、图片 OCR、音视频理解或多模态定位。
- 不做真实账号、登录、密码、组织权限或生产级访问控制。
- 不连接微博、微信公众号、抖音等真实发布平台，工作台内拦截不代表已经控制外部发布。
- 不提供缓存审查结果、历史快照或预录内容作为实时审查兜底；服务异常时明确失败并保留文本。
- 离线演示模式只覆盖三组预置案例，按原文精确匹配；其他文本不会返回预置结论。
- 不把 AI 输出描述为正式法律意见、绝对合规保证或零误判承诺。
- 不提供生产级统计评测、模型训练或模型微调。

## 相关文档

- [CONTEXT.md](CONTEXT.md)：项目术语与产品边界
- [docs/specs/2026-11-26-gender-review-agent-mvp.md](docs/specs/2026-11-26-gender-review-agent-mvp.md)：MVP 规格与验收行为
- [docs/RUNNING.md](docs/RUNNING.md)：运行、配置、测试与已知边界
- [evaluation/README.md](evaluation/README.md)：实时评测说明
- [AGENTS.md](AGENTS.md)：开发与审查规则约定

## 项目状态与待完善

当前状态：

- 品牌首页与审查工作台已完成视觉重构。
- 双维度审查、证据分层、改写复检、人工复审、SQLite 历史与 PDF 导出闭环可运行。
- 未配置 API Key 时可离线回放三组预置案例，包含模拟耗时和主案例复检对比。
- 43 项确定性测试通过。
- 宣传视频工程位于 `video/`，包含 81 秒宣传片和 5 分 54 秒完整版，可重新生成 1080p 和 720p 成片；视频素材与制作说明见 `video/README.md`。
- 45 条实时评测样本已留档。
- 项目已初始化 Git 仓库，尚未配置远程仓库。

如果要把仓库进一步整理成标准开源项目，还建议补充：

- `LICENSE`：根据比赛或公司要求选择 MIT、Apache-2.0 或保留所有权利。
- `.github/workflows/ci.yml`：在 Node.js 22 和 24 上执行 `npm ci` 与 `npm test`。
- `CONTRIBUTING.md`：开发约定、提交规范、测试要求。
- `CHANGELOG.md`：记录版本变更。
- `SECURITY.md`：说明漏洞报告方式和敏感数据处理。
- Issue 与 Pull Request 模板。
- `package.json` 中的 `license`、`repository`、`author` 和 `keywords` 字段。
- 如用于公开演示，可补充 Dockerfile 或部署说明。

## 授权说明

本仓库尚未添加 `LICENSE` 文件。对外发布或复用前，请先与项目作者确认授权方式。
