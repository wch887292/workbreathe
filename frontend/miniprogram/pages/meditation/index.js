// AI职场待机模式 (AI Standby Mode) - 冥想页
// 公司：晋江市飞虹智科技企业管理有限公司 / 飞扬企源研发中心 / 负责人：吴赐虹
const api = require('../../api/index.js');

Page({
  data: {
    courses: [],
    filteredCourses: [],
    categories: ['全部', '放松', '边界', '通勤', '情绪', '睡眠'],
    currentCategory: '全部',
    playing: false,
    current: null,
    progress: 0
  },

  onShow() {
    var token = wx.getStorageSync('token');
    if (!token) {
      wx.reLaunch({ url: '/pages/login/index' });
      return;
    }
    this.load();
  },

  onUnload() {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  },

  async load() {
    try {
      const list = await api.getCourses();
      this.setData({ courses: list || [], filteredCourses: list || [] });
    } catch (e) {
      console.error('[Meditation] 加载课程失败:', e);
    }
  },

  switchCategory(e) {
    const cat = e.currentTarget.dataset.cat;
    this.setData({ currentCategory: cat });
    if (cat === '全部') {
      this.setData({ filteredCourses: this.data.courses });
    } else {
      this.setData({ filteredCourses: this.data.courses.filter(c => c.category === cat) });
    }
  },

  playCourse(e) {
    const id = e.currentTarget.dataset.id;
    const course = this.data.courses.find(c => c.id === id);
    if (!course) return;

    if (course.isPremium) {
      wx.showToast({ title: '会员专享', icon: 'none' });
      return;
    }

    this.setData({ playing: true, current: course, progress: 0 });

    let recordId = null;
    const logged = wx.getStorageSync('token');
    if (logged) {
      api.startMeditation(course.id).then(rec => { recordId = rec.id; }).catch(err => {
        console.error('[Meditation] 启动冥想记录失败:', err);
      });
    }

    const total = Math.max(course.duration * 60, 60);
    let sec = 0;
    const self = this;
    this.timer = setInterval(() => {
      sec += 1;
      const pct = Math.min(100, Math.round((sec / total) * 100));
      self.setData({ progress: pct });
      if (sec >= total) {
        clearInterval(self.timer);
        self.timer = null;
        self.finish(recordId, course);
      }
    }, 1000);
  },

  finish(recordId, course) {
    const logged = wx.getStorageSync('token');
    if (logged && recordId) {
      api.finishMeditation(recordId, course.duration).catch(err => {
        console.error('[Meditation] 完成冥想记录失败:', err);
      });
    }
    this.setData({ playing: false });
    wx.showToast({ title: '冥想完成，做得好', icon: 'success' });
  },

  closePlayer() {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
    this.setData({ playing: false });
  }
});