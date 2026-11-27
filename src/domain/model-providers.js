const MODEL_PROVIDERS = Object.freeze([
  {
    id: 'deepseek',
    label: 'DeepSeek',
    description: 'DeepSeek 官方 API，默认服务商',
    baseUrl: 'https://api.deepseek.com',
    defaultModel: 'deepseek-flash',
    models: ['deepseek-flash', 'deepseek-chat', 'deepseek-reasoner']
  },
  {
    id: 'qwen',
    label: '通义千问',
    description: '阿里云百炼 DashScope OpenAI 兼容接口',
    baseUrl: 'https://dashscope.aliyuncs.com/compatible-mode/v1',
    defaultModel: 'qwen-plus',
    models: ['qwen-plus', 'qwen-max', 'qwen-turbo']
  },
  {
    id: 'moonshot',
    label: 'Kimi',
    description: 'Moonshot 开放平台 OpenAI 兼容接口',
    baseUrl: 'https://api.moonshot.cn/v1',
    defaultModel: 'moonshot-v1-8k',
    models: ['moonshot-v1-8k', 'moonshot-v1-32k', 'moonshot-v1-128k']
  },
  {
    id: 'zhipu',
    label: '智谱 GLM',
    description: '智谱开放平台 OpenAI 兼容接口',
    baseUrl: 'https://open.bigmodel.cn/api/paas/v4',
    defaultModel: 'glm-4-flash',
    models: ['glm-4-flash', 'glm-4-air', 'glm-4-plus']
  },
  {
    id: 'custom',
    label: '自定义（OpenAI 兼容）',
    description: '填写任意兼容 /chat/completions 的服务地址与模型名称',
    baseUrl: '',
    defaultModel: '',
    models: []
  }
]);

function findProvider(id) {
  return MODEL_PROVIDERS.find((provider) => provider.id === id) || null;
}

function providerLabelFor(id) {
  const provider = findProvider(id);
  if (!provider) return '模型服务';
  return provider.id === 'custom' ? '自定义模型服务' : provider.label;
}

function providerList() {
  return MODEL_PROVIDERS.map((provider) => ({ ...provider, models: [...provider.models] }));
}

module.exports = { MODEL_PROVIDERS, providerList, providerLabelFor, findProvider };
