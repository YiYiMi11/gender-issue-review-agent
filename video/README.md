# 衡语宣传视频

16:9 横版，1920 × 1080，30 fps。

## 两个版本

### 完整版 FullPromo

约 6 分 21 秒，面向比赛评审，按真实问题、产品定位、完整操作、改写复检、归档协作、Qoder 开发、质量边界组织。审查段加入招聘内容红色案例，专门说明风险证据的类型、规则来源、置信度、原文位置和法规对账。成片配音统一加速到接近正常视频语速。

- 成片：`out/promo-full-1080p.mp4`
- 720p：`out/promo-full-720p.mp4`
- 字幕：`out/promo-full.srt`，同时烧录在成片中
- 封面：`out/promo-full-cover.png`
- 配音：`public/audio/voiceover-v2/segment-01..08.wav`
- 录屏片段：`public/clips/*.mp4`

### 81 秒宣传片 Promo

- 成片：`out/promo-1080p.mp4`
- 预览：`out/promo-preview.mp4`
- 字幕：`out/promo.srt`、`public/captions/captions.json`
- 封面：`out/promo-cover.png`

## 目录

```text
video/
├── public/
│   ├── brand/              # logo 与海报
│   ├── screenshots/        # 首页截图、工作台截图
│   ├── recording/          # 工作台演示录屏
│   ├── clips/              # 完整版使用的录屏片段
│   ├── stills/             # 报告、PDF、放行面板静帧
│   ├── audio/
│   │   ├── voiceover/      # 81 秒版配音
│   │   ├── voiceover-v2/   # 完整版配音
│   │   └── bgm.wav         # 背景氛围音
│   ├── captions/           # 字幕 JSON
│   └── fonts/              # Noto Sans CJK SC
├── recording/
│   └── record-workbench.mjs
├── scripts/
│   ├── make-captions.mjs
│   ├── make-clips.sh
│   ├── generate-mimo-voiceover.mjs
│   ├── generate-mimo-voiceover-v2.mjs
│   └── make-srt-v2.mjs
├── src/
│   ├── Promo.tsx
│   ├── Root.tsx
│   ├── theme.ts
│   ├── captions.ts
│   ├── components/
│   ├── scenes/
│   └── v2/                 # 完整版场景与组件
└── out/
```

## 重新生成

```bash
cd video
npm install

# 重新生成字幕文件
node scripts/make-captions.mjs

# 本地预览
npm run dev

# 渲染 1080p 成片
npx remotion render Promo out/promo-1080p.mp4 \
  --codec=h264 --crf=18 --audio-codec=aac --audio-bitrate=192k

# 渲染 720p 备份
npx remotion render Promo out/promo-720p.mp4 \
  --scale=0.6667 --codec=h264 --crf=20 --audio-codec=aac --audio-bitrate=160k

# 渲染封面
npx remotion still Promo out/promo-cover.png --frame=100
```

### 完整版

```bash
cd video

# 1. 从原始录屏裁切可用片段
./scripts/make-clips.sh

# 2. 生成完整版配音，Key 只从环境变量读取
MIMO_API_KEY=你的密钥 MIMO_VOICE=冰糖 \
  node scripts/generate-mimo-voiceover-v2.mjs

# 3. 按实际配音时长检查 src/v2/durations.ts
#    并重新生成对齐视频时间轴的字幕
node scripts/make-srt-v2.mjs
# 同时生成 src/v2/captions.ts，供成片烧录字幕

# 4. 渲染 1080p
npx remotion render FullPromo out/promo-full-1080p-raw.mp4 \
  --codec=h264 --crf=18 --audio-codec=aac --audio-bitrate=192k

# 5. 统一加速到正常视频语速，并做响度归一化
#    1.18 是当前成片的加速倍率，可按需要调整
./node_modules/ffmpeg-static/ffmpeg -i out/promo-full-1080p-raw.mp4 \
  -filter_complex "[0:v]setpts=PTS/1.18,fps=30[v];[0:a]atempo=1.18,loudnorm=I=-16:TP=-1.5:LRA=11[a]" \
  -map "[v]" -map "[a]" -c:v libx264 -crf 18 -preset medium \
  -c:a aac -b:a 192k -ar 48000 -movflags +faststart \
  out/promo-full-1080p.mp4

# 6. 720p 与封面
ffmpeg -i out/promo-full-1080p.mp4 -vf "scale=1280:720" \
  -c:v libx264 -crf 22 -c:a copy out/promo-full-720p.mp4
ffmpeg -ss 3.5 -i out/promo-full-1080p.mp4 -frames:v 1 out/promo-full-cover.png
```

`src/v2/durations.ts` 的场景时长按配音实际长度设置。改旁白后，先重新生成对应 `segment-0N.wav`，再用 `scripts/make-srt-v2.mjs` 对齐字幕，并检查 `SCENE_FRAMES` 与 `V2_DURATIONS` 是否一致。

成片做了 1.18 倍速后，字幕时间也要按同一倍率缩放。`out/promo-full.srt` 已按成片时间轴缩放，`out/promo-full-normal.srt` 保留未缩放版本，便于重新剪辑。

## 素材说明

### 配音

当前配音由 Xiaomi MiMo `mimo-v2.5-tts` 的冰糖音色生成。81 秒版使用 `public/audio/voiceover/`，完整版使用 `public/audio/voiceover-v2/`。每段都使用沉稳、克制的纪录片旁白风格，并在合入前做了响度对齐。

重新生成：

```bash
cd video
MIMO_API_KEY=你的密钥 MIMO_VOICE=冰糖 node scripts/generate-mimo-voiceover.mjs
```

也支持 `MIMO_VOICE=茉莉`。API Key 只从环境变量读取，不写入项目文件。旧的 macOS `say` 版本保留在 `public/audio/voiceover-say/`。

替换或重新生成配音后，如果音频时长变化，需要同步修改：

- `src/theme.ts` 中的 `SCENE_DURATIONS`
- `src/captions.ts` 中的字幕起止帧
- `scripts/make-captions.mjs`

### 背景音乐

`public/audio/bgm.wav` 是为本视频生成的原创氛围音，不包含第三方版权素材。公开使用前可以替换为明确授权的免版权音乐，并在 `public/audio/` 保留授权说明。

### 工作台录屏

`public/recording/workbench-demo.webm` 由 Playwright 驱动系统 Edge 录制，使用已保存的真实审查任务，包含报告、证据和复检对比，不调用模型。

重新录制：

```bash
# 先确保应用运行在 3000 端口
cd video
node recording/record-workbench.mjs
```

当前脚本选择一条带复检对比的历史任务，隐藏左侧历史栏和模型状态，避免录到无关信息。若要录制一次真实的实时审查，需要先配置 `DEEPSEEK_API_KEY`，然后在脚本中改为填写文案并点击开始审查的流程。

### 字体

使用 `@fontpkg/noto-sans-cjk-sc` 中的 Noto Sans CJK SC，字体授权为 SIL Open Font License。字体文件位于 `public/fonts/`。

## 内容口径

视频中的质量数字来自 `evaluation/latest-results.json` 和当前测试结果：

- 43 项确定性测试
- 45 条人工标注样本
- 44 条成功返回
- 43 条成功样本等级一致
- 精确一致率 97.73%
- 高风险召回 94.44%
- 安全文本严重误报 0

画面中保留小字说明：45 条小样本评测，不代表生产级准确率；AI 辅助预审，不构成正式法律意见。

## 已知限制

- 81 秒版的录屏使用的是已保存任务，不是现场实时调用模型的画面；完整版使用真实实时审查录屏，包含 DeepSeek 返回结果。
- 完整版的主案例来自公开报道的母亲节争议文案，仅用于产品演示。成片已剔除原始录屏中出现的明文 API Key 片段；原始录屏仍建议单独保管，不要提交到仓库。
- 完整版包含 Qoder 开发记录章节。录屏保留 Qoder 窗口边框与标题栏，密钥和账户名做了遮挡；原始录屏仍建议单独保管，不要提交到仓库。
- 当前配音使用 Xiaomi MiMo 的冰糖音色；如果想要更贴近真人的质感，可以换茉莉音色或真人录音。
- 背景音乐是原创氛围铺底，不替代正式授权的商业音乐。
- 最终 MP4 位于 `out/`，默认被根目录 `.gitignore` 排除，避免把大文件提交进 Git。
