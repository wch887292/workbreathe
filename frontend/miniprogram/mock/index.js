// AI职场待机模式 (AI Standby Mode) - 本地模拟接口层
// 提供与真实后端同签名的 12 个接口，数据读写落地到小程序本地存储。
// 仅在 useMock=true 时由 api/index.js 调用，后端上线后整层自动失效。
const store = require('./store.js');

const DEMO_USER = { id: 'local', nickname: '职场人', avatar: '', phone: '' };

const COURSES = [
  { id: 1, title: '3分钟深呼吸', duration: 3, category: '放松', description: '快速平复会议前的紧张', isPremium: false },
  { id: 2, title: '下班断电仪式', duration: 8, category: '边界', description: '重建生活边界，把工作留在公司', isPremium: false },
  { id: 3, title: '通勤静心', duration: 6, category: '通勤', description: '把通勤变成属于你的安静时刻', isPremium: false },
  { id: 4, title: '被批评后自愈', duration: 10, category: '情绪', description: '用自我对话稳住情绪', isPremium: true }
];

function delay(data, ms) {
  return new Promise((resolve) => setTimeout(() => resolve(data), ms == null ? 200 : ms));
}

function nowISO() {
  return new Date().toISOString();
}

// 用户
function login() {
  wx.setStorageSync('token', 'mock-token-demo');
  let u = store.read('profile', null);
  if (!u) {
    u = Object.assign({}, DEMO_USER);
    store.write('profile', u);
  }
  return delay('mock-token-demo');
}

function phoneLogin(code) {
  wx.setStorageSync('token', 'mock-token-phone');
  let u = store.read('profile', null);
  if (!u) {
    u = Object.assign({}, DEMO_USER, { phone: '138' + (code || '0000') });
    store.write('profile', u);
  }
  return delay('mock-token-phone');
}

function getProfile() {
  let u = store.read('profile', null) || Object.assign({}, DEMO_USER);
  store.write('profile', u);
  return delay(u);
}

function updateProfile(nickname, avatar) {
  let u = store.read('profile', null) || Object.assign({}, DEMO_USER);
  if (nickname) u.nickname = nickname;
  if (avatar) u.avatar = avatar;
  store.write('profile', u);
  return delay(u);
}

// 工时
function startWork() {
  const list = store.read('work_records', []);
  const rec = {
    id: store.uid(),
    startTime: nowISO(),
    endTime: null,
    durationMinutes: 0,
    recordType: '办公',
    isImplicitOvertime: false
  };
  list.push(rec);
  store.write('work_records', list);
  return delay(rec);
}

function stopWork(recordId) {
  const list = store.read('work_records', []);
  const rec = list.find((r) => r.id === recordId);
  if (rec && !rec.endTime) {
    rec.endTime = nowISO();
    const ms = new Date(rec.endTime).getTime() - new Date(rec.startTime).getTime();
    rec.durationMinutes = Math.max(1, Math.round(ms / 60000));
  }
  store.write('work_records', list);
  return delay({ success: true });
}

function getWorkRecords() {
  return delay(store.read('work_records', []));
}

// 冥想
function getCourses() {
  return delay(COURSES);
}

function startMeditation(courseId) {
  const list = store.read('meditation_records', []);
  const rec = { id: store.uid(), courseId, startTime: nowISO(), endTime: null, durationSeconds: 0 };
  list.push(rec);
  store.write('meditation_records', list);
  return delay(rec);
}

function finishMeditation(recordId, duration) {
  const list = store.read('meditation_records', []);
  const rec = list.find((r) => r.id === recordId);
  if (rec) {
    rec.endTime = nowISO();
    rec.durationSeconds = duration || rec.durationSeconds;
  }
  store.write('meditation_records', list);
  return delay({ success: true });
}

// 情绪
function moodCheckIn(payload) {
  const list = store.read('mood_records', []);
  const rec = Object.assign({ id: store.uid(), createdAt: nowISO() }, payload);
  list.unshift(rec);
  store.write('mood_records', list);
  return delay(rec);
}

function getMoodRecords() {
  return delay(store.read('mood_records', []));
}

// AI 导师（演示回复）
function aiChat(message) {
  return delay({ reply: buildReply(message || '') }, 400);
}

function buildReply(msg) {
  if (msg.indexOf('焦虑') >= 0) {
    return '感受到你的焦虑。试着做三次深呼吸：吸气 4 秒、屏息 2 秒、呼气 6 秒，把注意力放在呼气上。你愿意说说最让你焦虑的是什么吗？';
  }
  if (msg.indexOf('加班') >= 0 || msg.indexOf('隐形加班') >= 0) {
    return '长期加班会透支身心。今晚试着设定一个“断电时间”，到点就放下工作，给大脑留白。';
  }
  if (msg.indexOf('委屈') >= 0 || msg.indexOf('被批评') >= 0 || msg.indexOf('批评') >= 0) {
    return '被否定很难受，但这不代表你的价值。先对自己说一句“我已经尽力了”，允许情绪流动，不必立刻好起来。';
  }
  if (msg.indexOf('失眠') >= 0 || msg.indexOf('睡') >= 0) {
    return '睡前半小时把手机放到伸手够不到的地方，做几次身体扫描放松，让神经系统知道“可以休息了”。';
  }
  return '我在听。把此刻最重的那一点感受说给我听，我们一起把它拆小一点，慢慢来。';
}

module.exports = {
  login: login,
  phoneLogin: phoneLogin,
  getProfile: getProfile,
  updateProfile: updateProfile,
  startWork: startWork,
  stopWork: stopWork,
  getWorkRecords: getWorkRecords,
  getCourses: getCourses,
  startMeditation: startMeditation,
  finishMeditation: finishMeditation,
  moodCheckIn: moodCheckIn,
  getMoodRecords: getMoodRecords,
  aiChat: aiChat
};
