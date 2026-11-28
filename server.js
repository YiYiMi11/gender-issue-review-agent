require('dotenv').config();
const { createApp } = require('./src/app');

const port = Number(process.env.PORT || 3000);
const app = createApp();
app.listen(port, '0.0.0.0', () => {
  console.log(`性别议题审查 Agent 已启动：http://127.0.0.1:${port}（监听 0.0.0.0:${port}）`);
  console.log(`服务端默认模型（DeepSeek）：${process.env.DEEPSEEK_API_KEY ? '已配置' : '未配置 API Key，自动启用离线演示回放'}`);
});
