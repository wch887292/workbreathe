// AI职场待机模式 (AI Standby Mode) - 首页
// 公司：晋江市飞虹智科技企业管理有限公司 / 飞扬企源研发中心 / 负责人：吴赐虹
const api = require('../../api/index.js');

Page({
  data: {
    nickname: '',
    isWorking: false,
    currentWorkId: null,
    workMinutesToday: 0,
    moodToday: null,
    todayStr: '',
    progressWidth: '0%',
    loaded: false
  },

  onLoad() {
    var now = new Date();
    var p = function (n) { return String(n).padStart(2, '0'); };
    this.setData({
      todayStr: now.getFullYear() + '-' + p(now.getMonth() + 1) + '-' + p(now.getDate())
    });
  },

  onShow() {
    var self = this;
    var token = wx.getStorageSync('token');
    if (!token) {
      wx.reLaunch({ url: '/pages/login/index' });
      return;
    }
    self.refresh();
  },

  async refresh() {
    try {
      var profile = await api.getProfile();
      this.setData({
        nickname: (profile && profile.nickname) || '职场人',
        loaded: true
      });
    } catch (e) {
      console.error('[Home] 获取用户信息失败:', e && e.message);
    }

    try {
      var records = await api.getWorkRecords();
      this.computeWork(records || []);
    } catch (e) {
      console.error('[Home] 获取工时记录失败:', e && e.message);
    }

    try {
      var moods = await api.getMoodRecords(1);
      if (moods && moods.length) {
        this.setData({ moodToday: moods[0] });
      }
    } catch (e) {
      console.error('[Home] 获取情绪记录失败:', e && e.message);
    }

    this.setData({ loaded: true });
  },

  computeWork(records) {
    var today = this.data.todayStr;
    var minutes = 0;
    var working = false;
    var currentId = null;
    records.forEach(function (r) {
      if (r.startTime && r.startTime.indexOf(today) === 0) {
        if (r.durationMinutes) minutes += r.durationMinutes;
        if (!r.endTime) {
          working = true;
          currentId = r.id;
        }
      }
    });
    var pct = Math.min(100, Math.round((minutes / 480) * 100));
    this.setData({
      workMinutesToday: minutes,
      isWorking: working,
      currentWorkId: currentId,
      progressWidth: pct + '%'
    });
  },

  toggleWork: function () {
    var self = this;
    wx.showLoading({ title: '处理中' });
    try {
      var p = self.data.isWorking ? api.stopWork(self.data.currentWorkId) : api.startWork();
      if (!p || typeof p.then !== 'function') {
        wx.hideLoading();
        wx.showToast({ title: '接口异常，请重试', icon: 'none' });
        return;
      }
      p.then(function (res) {
        wx.hideLoading();
        if (self.data.isWorking) {
          self.setData({ isWorking: false, currentWorkId: null });
          wx.showToast({ title: '已下班，好好休息', icon: 'success' });
        } else {
          self.setData({ isWorking: true, currentWorkId: res && res.id });
          wx.showToast({ title: '开始工作', icon: 'none' });
        }
        self.refresh();
      }).catch(function (e) {
        wx.hideLoading();
        wx.showToast({ title: (e && e.message) || '操作失败，请重试', icon: 'none' });
      });
    } catch (e) {
      wx.hideLoading();
      wx.showToast({ title: '操作异常，请重试', icon: 'none' });
      console.error('[Home] toggleWork 异常:', e && e.message);
    }
  },

  goMood: function () {
    wx.navigateTo({ url: '/pages/mood/index' });
  },

  goWork: function () {
    wx.switchTab({ url: '/pages/work/index' });
  },

  goMeditation: function () {
    wx.switchTab({ url: '/pages/meditation/index' });
  },

  goAI: function () {
    wx.navigateTo({ url: '/pages/ai/index' });
  },

  goAssessment: function () {
    wx.navigateTo({ url: '/pages/assessment/index' });
  }
});