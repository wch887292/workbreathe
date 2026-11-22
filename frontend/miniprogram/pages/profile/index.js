// AI职场待机模式 (AI Standby Mode) - 我的页
// 公司：晋江市飞虹智科技企业管理有限公司 / 飞扬企源研发中心 / 负责人：吴赐虹
const api = require('../../api/index.js');

Page({
  data: {
    nickname: '',
    loggedIn: false
  },

  onShow() {
    this.load();
  },

  async load() {
    var token = wx.getStorageSync('token');
    if (!token) {
      this.setData({ loggedIn: false, nickname: '' });
      return;
    }
    this.setData({ loggedIn: true });
    try {
      const p = await api.getProfile();
      this.setData({ nickname: (p && p.nickname) || '职场人' });
    } catch (e) {
      console.error('[Profile] 获取用户信息失败:', e);
    }
  },

  goLogin() {
    wx.navigateTo({ url: '/pages/login/index' });
  },

  logout() {
    var self = this;
    wx.showModal({
      title: '确认退出',
      content: '退出后需重新登录',
      success: function (res) {
        if (res.confirm) {
          wx.removeStorageSync('token');
          getApp().globalData.token = '';
          wx.showToast({ title: '已退出登录' });
          self.load();
        }
      }
    });
  },

  openPrivacy() {
    wx.navigateTo({ url: '/pages/privacy/index' });
  },

  openAgreement() {
    wx.navigateTo({ url: '/pages/agreement/index' });
  },

  about() {
    wx.showModal({
      title: '关于AI职场待机模式',
      content: 'AI职场待机模式 (AI Standby Mode)\n晋江市飞虹智科技企业管理有限公司\n飞扬企源研发中心 · 负责人 吴赐虹\n版本 v1.0.0',
      showCancel: false
    });
  }
});
