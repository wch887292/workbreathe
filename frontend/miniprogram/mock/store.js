// AI职场待机模式 (AI Standby Mode) - 本地模拟数据持久化（localStorage 封装）
// 仅在 useMock=true 时使用，与后端完全隔离。
const PREFIX = 'wb_mock_';

var MAX_KEY_SIZE = 1024 * 1024;
var MAX_TOTAL_SIZE = 10 * 1024 * 1024;

function read(key, fallback) {
  var v = wx.getStorageSync(PREFIX + key);
  if (v === '' || v === undefined || v === null) return fallback;
  return v;
}

function write(key, val) {
  try {
    var serialized = JSON.stringify(val);
    if (serialized && serialized.length > MAX_KEY_SIZE) {
      console.warn('[MockStore] 单项数据过大，可能导致存储失败:', key);
    }
    wx.setStorageSync(PREFIX + key, val);
  } catch (e) {
    console.error('[MockStore] 写入失败:', key, e);
  }
}

function uid() {
  return 'm' + Date.now().toString(36) + Math.floor(Math.random() * 1000).toString(36);
}

module.exports = { read: read, write: write, uid: uid, PREFIX: PREFIX };
