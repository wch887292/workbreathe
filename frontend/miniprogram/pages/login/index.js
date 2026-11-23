// AI职场待机模式 (AI Standby Mode) - 登录页（纯小程序端·本地模式）
// 公司：晋江市飞虹智科技企业管理有限公司 / 飞扬企源研发中心 / 负责人：吴赐虹
// 本地模式说明：
//   - 微信登录：使用 wx.getUserProfile 获取微信昵称/头像（新版本为"微信用户"占位），本地保存
//   - 手机号登录：直接输入手机号校验后本地登录，不依赖微信权限与后端
//   - 登录成功后写入本地 token，全程无网络请求

var consent = require('../../utils/consent.js');

var PHONE_REG = /^1[3-9]\d{9}$/;

function isValidPhone(phone) {
  if (typeof phone !== 'string' || !phone) return false;
  return PHONE_REG.test(phone.trim());
}

Page({
  data: {
    wechatLoading: false,
    phoneLoading: false,
    phoneInput: '',
    showConsent: false,
    consentChecked: false,
    consentCheckedItems: []
  },

  onPhoneInput: function (e) {
    var v = (e.detail.value || '').replace(/\D/g, '').slice(0, 11);
    this.setData({ phoneInput: v });
  },

  onPhoneLogin: function () {
    var self = this;
    var phone = (self.data.phoneInput || '').trim();
    if (!isValidPhone(phone)) {
      wx.showToast({ title: '请输入正确的11位手机号', icon: 'none' });
      return;
    }
    self.setData({ phoneLoading: true });
    try {
      wx.setStorageSync('token', 'mock-token-local');
      getApp().globalData.token = 'mock-token-local';
      var profile = wx.getStorageSync('wb_mock_profile') || {};
      profile = Object.assign({}, profile, {
        id: 'local',
        nickname: '职场人' + phone.slice(-4),
        phone: phone,
        avatar: ''
      });
      wx.setStorageSync('wb_mock_profile', profile);
      getApp().globalData.user = profile;
      self.setData({ phoneLoading: false });
      wx.showToast({ title: '登录成功', icon: 'success' });
      setTimeout(function () {
        self.openConsent();
      }, 600);
    } catch (e) {
      self.setData({ phoneLoading: false });
      wx.showToast({ title: '登录失败，请重试', icon: 'none' });
    }
  },

  onWechatLogin: function () {
    var self = this;
    self.setData({ wechatLoading: true });

    var doLogin = function (nickname, avatar) {
      try {
        wx.setStorageSync('token', 'mock-token-local');
        getApp().globalData.token = 'mock-token-local';
        var profile = wx.getStorageSync('wb_mock_profile') || {};
        profile = Object.assign({}, profile, {
          id: 'local',
          nickname: nickname || '职场人',
          avatar: avatar || ''
        });
        wx.setStorageSync('wb_mock_profile', profile);
        getApp().globalData.user = profile;
        self.setData({ wechatLoading: false });
        wx.showToast({ title: '登录成功', icon: 'success' });
        setTimeout(function () {
          self.openConsent();
        }, 600);
      } catch (e) {
        self.setData({ wechatLoading: false });
        wx.showToast({ title: '登录失败，请重试', icon: 'none' });
      }
    };

    if (wx.getUserProfile) {
      wx.getUserProfile({
        desc: '用于完善你的个人资料',
        success: function (res) {
          var info = res.userInfo || {};
          doLogin(info.nickName || '职场人', info.avatarUrl || '');
        },
        fail: function () {
          self.setData({ wechatLoading: false });
          wx.showToast({ title: '已取消授权，请直接输入手机号登录', icon: 'none' });
        }
      });
    } else {
      // 旧基础库无 getUserProfile
      doLogin('职场人', '');
    }
  },

  // 登录成功后弹出敏感信息单独同意弹窗
  openConsent: function () {
    this.setData({ showConsent: true, consentChecked: false, consentCheckedItems: [] });
  },

  // 勾选项变化时记录已勾选项
  onConsentToggle: function (e) {
    var items = e.detail.value || [];
    this.setData({ consentCheckedItems: items, consentChecked: items.length > 0 });
  },

  // 确认同意并继续
  confirmConsent: function () {
    if (!this.data.consentChecked) {
      wx.showToast({ title: '请至少勾选一项或选择暂不使用', icon: 'none' });
      return;
    }
    consent.saveConsent(this.data.consentCheckedItems || []);
    this.setData({ showConsent: false });
    this.goHome();
  },

  // 暂不同意，仅记录已看过，随后直接进入首页
  skipConsent: function () {
    consent.saveConsent([]);
    this.setData({ showConsent: false });
    this.goHome();
  },

  goHome: function () {
    wx.switchTab({ url: '/pages/index/index' });
  },

  openAgreement: function () {
    wx.navigateTo({ url: '/pages/agreement/index' });
  },

  openPrivacy: function () {
    wx.navigateTo({ url: '/pages/privacy/index' });
  }
});