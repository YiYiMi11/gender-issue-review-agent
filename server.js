require('dotenv').config();
const { createApp } = require('./src/app');

const port = Number(process.env.PORT || 3000);
const app = createApp();
app.listen(port, '127.0.0.1', () => {
  console.log(`性别议题审查 Agent 已启动：http://127.0.0.1:${port}`);
  console.log(`DeepSeek 实时审查：${process.env.DEEPSEEK_API_KEY ? '已配置' : '未配置 API Key'}`);
});
