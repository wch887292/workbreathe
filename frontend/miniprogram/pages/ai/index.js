// AI职场待机模式 (AI Standby Mode) - AI 导师对话页
// 公司：晋江市飞虹智科技企业管理有限公司 / 飞扬企源研发中心 / 负责人：吴赐虹
const api = require('../../api/index.js');

Page({
  data: {
    messages: [],
    inputText: '',
    loading: false
  },

  onLoad() {
    this.pushMessage('assistant', '你好，我是你的 AI 导师。工作再忙，也可以在这里停一下，跟我说说今天的感受。');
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
    api.aiChat(text)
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
