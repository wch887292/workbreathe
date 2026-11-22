// AI职场待机模式 (AI Standby Mode) - 静默登录（微信 code 换 token）
const api = require('../api/index.js');

function ensureLogin() {
  return new Promise((resolve) => {
    const token = wx.getStorageSync('token');
    if (token) {
      resolve(true);
      return;
    }
    resolve(false);
  });
}

module.exports = { ensureLogin };
