// AI职场待机模式 (AI Standby Mode) - 工时页
// 公司：晋江市飞虹智科技企业管理有限公司 / 飞扬企源研发中心 / 负责人：吴赐虹
const api = require('../../api/index.js');

Page({
  data: {
    isWorking: false,
    currentWorkId: null,
    todayMinutes: 0,
    workHours: 0,
    overtime: 0,
    workDays: 0,
    records: [],
    todayStr: ''
  },

  onLoad() {
    var now = new Date();
    var p = function (n) { return String(n).padStart(2, '0'); };
    this.setData({
      todayStr: now.getFullYear() + '-' + p(now.getMonth() + 1) + '-' + p(now.getDate())
    });
  },

  onShow() {
    var token = wx.getStorageSync('token');
    if (!token) {
      wx.reLaunch({ url: '/pages/login/index' });
      return;
    }
    this.refresh();
  },

  async refresh() {
    try {
      var records = await api.getWorkRecords();
      this.compute(records || []);
    } catch (e) {
      console.error('[Work] 获取工时记录失败:', e && e.message);
    }
  },

  compute(records) {
    var today = this.data.todayStr;
    var minutes = 0;
    var working = false;
    var currentId = null;
    var list = [];

    records.forEach(function (r) {
      var dur = r.durationMinutes || 0;
      if (r.startTime && r.startTime.indexOf(today) === 0) {
        minutes += dur;
        if (!r.endTime) {
          working = true;
          currentId = r.id;
        }
      }
      list.push({
        dateText: (r.startTime || '').slice(5, 16).replace('T', ' '),
        durText: dur + ' 分钟',
        overtime: r.isImplicitOvertime ? '隐形加班' : ''
      });
    });

    var hours = Math.floor(minutes / 60);
    var overtime = Math.max(0, hours - 8);

    this.setData({
      records: list,
      todayMinutes: minutes,
      workHours: hours,
      overtime: overtime,
      workDays: 1,
      isWorking: working,
      currentWorkId: currentId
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
          wx.showToast({ title: '已下班', icon: 'success' });
        } else {
          self.setData({ isWorking: true, currentWorkId: res && res.id });
          wx.showToast({ title: '开始工作', icon: 'none' });
        }
        self.refresh();
      }).catch(function (e) {
        wx.hideLoading();
        wx.showToast({ title: (e && e.message) || '操作失败', icon: 'none' });
      });
    } catch (e) {
      wx.hideLoading();
      wx.showToast({ title: '操作异常，请重试', icon: 'none' });
      console.error('[Work] toggleWork 异常:', e && e.message);
    }
  }
});