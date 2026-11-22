// AI职场待机模式 (AI Standby Mode) - 情绪打卡页
// 公司：晋江市飞虹智科技企业管理有限公司 / 飞扬企源研发中心 / 负责人：吴赐虹
const api = require('../../api/index.js');

Page({
  data: {
    moodScore: 5,
    stressLevel: 5,
    energyLevel: 5,
    note: '',
    allTags: ['会议前', '被批评', '加班', '通勤', '焦虑', '委屈', '失眠', '周末'],
    selectedTags: [],
    records: []
  },

  onShow() {
    var token = wx.getStorageSync('token');
    if (!token) {
      wx.reLaunch({ url: '/pages/login/index' });
      return;
    }
    this.loadRecords();
  },

  async loadRecords() {
    try {
      var list = await api.getMoodRecords(7);
      var mapped = (list || []).map(function (r) {
        return {
          dateText: (r.createdAt || '').slice(5, 16).replace('T', ' '),
          moodText: '心情 ' + r.moodScore + ' · 压力 ' + r.stressLevel + ' · 精力 ' + r.energyLevel,
          tags: r.tags ? r.tags.split(',') : []
        };
      });
      this.setData({ records: mapped });
    } catch (e) {
      console.error('[Mood] 获取情绪记录失败:', e && e.message);
    }
  },

  onMoodChange: function (e) {
    this.setData({ moodScore: e.detail.value });
  },

  onStressChange: function (e) {
    this.setData({ stressLevel: e.detail.value });
  },

  onEnergyChange: function (e) {
    this.setData({ energyLevel: e.detail.value });
  },

  toggleTag: function (e) {
    var tag = e.currentTarget.dataset.tag;
    var s = this.data.selectedTags.slice();
    var i = s.indexOf(tag);
    if (i >= 0) s.splice(i, 1);
    else s.push(tag);
    this.setData({ selectedTags: s });
  },

  onNoteInput: function (e) {
    this.setData({ note: e.detail.value });
  },

  submit: function () {
    var self = this;
    if (!wx.getStorageSync('token')) {
      wx.showToast({ title: '请先登录', icon: 'none' });
      return;
    }
    wx.showLoading({ title: '提交中' });
    try {
      api.moodCheckIn({
        moodScore: self.data.moodScore,
        stressLevel: self.data.stressLevel,
        energyLevel: self.data.energyLevel,
        note: self.data.note,
        tags: self.data.selectedTags.join(',')
      }).then(function () {
        wx.hideLoading();
        wx.showToast({ title: '打卡成功', icon: 'success' });
        self.setData({ note: '', selectedTags: [] });
        self.loadRecords();
      }).catch(function (e) {
        wx.hideLoading();
        wx.showToast({ title: (e && e.message) || '打卡失败', icon: 'none' });
      });
    } catch (e) {
      wx.hideLoading();
      wx.showToast({ title: '提交异常', icon: 'none' });
      console.error('[Mood] submit 异常:', e && e.message);
    }
  }
});