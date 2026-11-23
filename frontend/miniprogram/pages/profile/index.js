// AI职场待机模式 (AI Standby Mode) - 我的页
// 公司：晋江市飞虹智科技企业管理有限公司 / 飞扬企源研发中心 / 负责人：吴赐虹
const api = require('../../api/index.js');
var consent = require('../../utils/consent.js');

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

  // 隐私授权管理：查看已同意项数量，支持一键撤回
  manageConsent() {
    var state = consent.hasConsent();
    wx.showModal({
      title: '隐私授权管理',
      content: '已同意 ' + state.items.length + ' 项敏感信息',
      confirmText: '撤回同意',
      cancelText: '取消',
      confirmColor: '#6366f1',
      success: (res) => {
        if (res.confirm) {
          consent.revokeConsent();
          wx.showToast({ title: '已撤回，下次使用相关功能将重新征求同意', icon: 'none' });
        }
      }
    });
  },

  openAgreement() {
    wx.navigateTo({ url: '/pages/agreement/index' });
  },

  goAssessment() {
    wx.navigateTo({ url: '/pages/assessment/index' });
  },

  about() {
    wx.showModal({
      title: '关于AI职场待机模式',
      content: 'AI职场待机模式 (AI Standby Mode)\n晋江市飞虹智科技企业管理有限公司\n飞扬企源研发中心 · 负责人 吴赐虹\n版本 v1.0.0',
      showCancel: false
    });
  }
});
