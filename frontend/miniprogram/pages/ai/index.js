// AI职场待机模式 (AI Standby Mode) - AI 导师对话页
// 公司：晋江市飞虹智科技企业管理有限公司 / 飞扬企源研发中心 / 负责人：吴赐虹
const api = require('../../api/index.js');
var consent = require('../../utils/consent.js');

Page({
  data: {
    messages: [],
    inputText: '',
    loading: false
  },

  onLoad() {
    this.pushMessage('assistant', '你好，我是你的 AI 导师。工作再忙，也可以在这里停一下，跟我说说今天的感受。');
  },

  onShow() {
    var token = wx.getStorageSync('token');
    if (!token) {
      wx.reLaunch({ url: '/pages/login/index' });
      return;
    }
    // 敏感信息单独同意检查：未同意处理 AI 对话内容则引导授权
    if (!consent.isItemAgreed('ai')) {
      wx.showModal({
        title: '需要授权',
        content: '体验完整功能请先授权：请在「我的-隐私授权管理」同意处理 AI 对话内容。',
        confirmText: '知道了',
        cancelText: '取消',
        confirmColor: '#6366f1',
        showCancel: false
      });
    }
  },

  pushMessage(role, content) {
    var messages = this.data.messages.concat([{ role: role, content: content }]);
    this.setData({ messages: messages });
  },

  onInput(e) {
    this.setData({ inputText: e.detail.value });
  },

  send() {
    var text = (this.data.inputText || '').trim();
    if (!text || this.data.loading) return;

    this.pushMessage('user', text);
    this.setData({ inputText: '', loading: true });

    var self = this;
    // 把当前对话历史（含刚 push 的用户消息）传给内置大模型引擎，
    // 引擎据此识别连续情绪状态并避免重复回复
    api.aiChat(text, this.data.messages)
      .then(function (res) {
        var reply = (res && res.reply)
          ? res.reply
          : (res && res.data && res.data.reply) || '抱歉，我暂时无法回复，请稍后再试。';
        self.pushMessage('assistant', reply);
      })
      .catch(function (e) {
        self.pushMessage('assistant', '抱歉，我暂时无法回复，请稍后再试。');
        console.error('[AI导师] 对话失败:', e && e.message);
      })
      .finally(function () {
        self.setData({ loading: false });
      });
  }
});
