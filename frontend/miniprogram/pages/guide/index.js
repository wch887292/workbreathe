// AI职场待机模式 - 引导页 guide/index.js
Page({
  data: {
    currentSlide: 0,
    statusBarHeight: 20,
    slides: [
      {
        icon: '🧠',
        title: 'AI 守护你的工作节奏',
        desc: '智能识别隐形加班，帮你守住工作与生活的边界'
      },
      {
        icon: '🧘',
        title: '碎片化冥想放松',
        desc: '3分钟深呼吸、8分钟下班仪式，随时随地给大脑放个假'
      },
      {
        icon: '📊',
        title: '情绪趋势可视化',
        desc: '记录每天的心情变化，发现压力模式，找回工作意义'
      }
    ]
  },

  onSlideChange(e) {
    this.setData({ currentSlide: e.detail.current });
  },

  startApp() {
    wx.setStorageSync('hasSeenGuide', true);
    var token = wx.getStorageSync('token');
    if (token) {
      wx.switchTab({ url: '/pages/index/index' });
    } else {
      wx.redirectTo({ url: '/pages/login/index' });
    }
  },

  onLoad() {
    const sysInfo = wx.getSystemInfoSync();
    this.setData({ statusBarHeight: sysInfo.statusBarHeight });
    if (wx.getStorageSync('hasSeenGuide')) {
      var token = wx.getStorageSync('token');
      if (token) {
        wx.switchTab({ url: '/pages/index/index' });
      } else {
        wx.redirectTo({ url: '/pages/login/index' });
      }
    }
  }
});