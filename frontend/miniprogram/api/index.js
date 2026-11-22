// AI职场待机模式 (AI Standby Mode) - 接口层（mock / 真实 路由）
const cfg = require('../config.js');
const req = require('../utils/request.js');
const mockApi = require('../mock/index.js');

// 真实后端请求实现（签名与 mock 保持一致，便于无缝切换）
const real = {
  login: (code) => req.post('/api/auth/wechat', { code }),
  phoneLogin: (code) => req.post('/api/auth/phone', { code }),
  getProfile: () => req.get('/api/user/profile'),
  updateProfile: (nickname, avatar) => req.put('/api/user/profile', { nickname, avatar }),
  startWork: () => req.post('/api/work/start'),
  stopWork: (recordId) => req.post('/api/work/stop', { recordId }),
  getWorkRecords: (start, end) => req.get('/api/work/records', { start, end }),
  getCourses: (category) => req.get('/api/meditation/courses', { category }),
  startMeditation: (courseId) => req.post('/api/meditation/start', { courseId }),
  finishMeditation: (recordId, duration) => req.post('/api/meditation/finish', { recordId, duration }),
  moodCheckIn: (payload) => req.post('/api/mood/checkin', payload),
  getMoodRecords: (days) => req.get('/api/mood/records', { days }),
  aiChat: (message) => req.post('/api/ai/chat', { message })
};

const api = {};
Object.keys(real).forEach((k) => {
  api[k] = (...args) => (cfg.useMock ? mockApi[k](...args) : real[k](...args));
});

module.exports = api;
