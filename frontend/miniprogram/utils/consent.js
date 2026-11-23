// AI职场待机模式 (AI Standby Mode) - 敏感信息单独同意工具
// 公司：晋江市飞虹智科技企业管理有限公司 / 飞扬企源研发中心 / 负责人：吴赐虹
// 说明：
//   - 工时、情绪、心理自评、AI 对话属敏感个人信息，需逐项明示同意，不默认勾选
//   - 同意结果持久化到本地存储，用户可随时在「我的-隐私授权管理」中撤回

// 本地存储键名
var STORAGE_KEY = 'wb_sensitive_consent';

// 需要单独同意的敏感信息项
var SENSITIVE_ITEMS = [
  { key: 'work', label: '工时记录' },
  { key: 'mood', label: '情绪记录' },
  { key: 'assessment', label: '心理自评' },
  { key: 'ai', label: 'AI 对话内容' }
];

// 读取当前同意状态；无记录时视为未同意
function hasConsent() {
  var raw = wx.getStorageSync(STORAGE_KEY);
  if (!raw || typeof raw !== 'object') {
    return { agreed: false, items: [], version: 0 };
  }
  var items = Array.isArray(raw.items) ? raw.items.slice() : [];
  return {
    agreed: raw.agreed === true,
    items: items,
    version: raw.version || 0
  };
}

// 保存用户勾选的同意项；至少勾选一项才视为已同意
function saveConsent(items) {
  var chosen = Array.isArray(items) ? items.slice() : [];
  var data = {
    agreed: chosen.length > 0,
    items: chosen,
    version: 1,
    ts: Date.now()
  };
  wx.setStorageSync(STORAGE_KEY, data);
  return data;
}

// 撤回全部同意，清空已勾选项但保留版本号
function revokeConsent() {
  var current = hasConsent();
  var data = {
    agreed: false,
    items: [],
    version: current.version,
    ts: Date.now()
  };
  wx.setStorageSync(STORAGE_KEY, data);
  return data;
}

// 判断指定项是否已获得同意
function isItemAgreed(key) {
  var state = hasConsent();
  return state.agreed === true && state.items.indexOf(key) >= 0;
}

module.exports = {
  STORAGE_KEY: STORAGE_KEY,
  SENSITIVE_ITEMS: SENSITIVE_ITEMS,
  hasConsent: hasConsent,
  saveConsent: saveConsent,
  revokeConsent: revokeConsent,
  isItemAgreed: isItemAgreed
};
