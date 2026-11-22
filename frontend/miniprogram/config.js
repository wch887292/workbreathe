// AI职场待机模式 (AI Standby Mode) - 运行配置
// 公司：晋江市飞虹智科技企业管理有限公司 / 飞扬企源研发中心 / 负责人：吴赐虹
//
// 当前模式：纯小程序端（本地存储），不依赖任何后端服务。
//   - useMock = true：所有接口走本地模拟层（数据保存在小程序本地存储）
//   - baseUrl 仅预留，供后续接入后端时使用
//
// 如需切换回后端模式：将 env 改为 'production' 并配置后端环境变量。

var env = 'local';

var configs = {
  local: {
    useMock: true,
    baseUrl: ''
  },
  development: {
    useMock: true,
    baseUrl: 'https://rry.klai.top'
  },
  production: {
    useMock: false,
    baseUrl: 'https://rry.klai.top'
  }
};

var current = configs[env] || configs.production;

module.exports = {
  env: env,
  useMock: current.useMock,
  baseUrl: current.baseUrl,
  setEnv: function (newEnv) {
    var c = configs[newEnv];
    if (c) {
      this.env = newEnv;
      this.useMock = c.useMock;
      this.baseUrl = c.baseUrl;
    }
  }
};