// AI职场待机模式 (AI Standby Mode) - 小程序入口
// 公司：晋江市虹启智信息咨询工作室
// 中心：飞扬研发中心
// 负责人：吴赐虹
//
// 纯小程序端模式：无后端依赖，数据保存在本地存储。

const cfg = require('./config.js');

App({
  globalData: {
    baseUrl: cfg.baseUrl,
    useMock: cfg.useMock,
    token: '',
    user: null
  },

  onLaunch() {
    const token = wx.getStorageSync('token');
    if (token) {
      this.globalData.token = token;
    } else if (cfg.useMock) {
      // 本地模式：预置本地登录态，保证各页面无需后端即可直接使用
      wx.setStorageSync('token', 'mock-token-local');
      this.globalData.token = 'mock-token-local';
    }
  }
});