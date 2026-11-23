// 职场待机AI搭子 - 危机干预页
// 公司：晋江市飞虹智科技企业管理有限公司 / 飞扬企源研发中心 / 负责人：吴赐虹
// 提供心理援助热线拨打与危机时刻引导，纯本地演示，不依赖后端。

Page({
  data: {
    hotlines: [
      { id: 'national', name: '全国24小时心理援助热线', number: '400-161-9995' },
      { id: 'beijing', name: '北京心理危机研究与干预中心', number: '010-82951332' }
    ],
    actions: [
      '试着做几次深长的呼吸，让身体先慢下来。',
      '联系一个你信任的人，告诉他你现在需要陪伴。',
      '走到人多、安全的公共场合，让自己暂时被周围环绕。',
      '如果此刻难以承受，请立即拨打下方任一热线，有人会接听。'
    ]
  },

  // 拨打热线，从 dataset 读取号码
  callPhone: function (e) {
    var number = e.currentTarget.dataset.number;
    if (!number) {
      return;
    }
    wx.makePhoneCall({
      phoneNumber: number,
      fail: function (err) {
        console.error('[Crisis] 拨打失败:', err && err.errMsg);
        wx.showToast({ title: '拨打未成功，请重试', icon: 'none' });
      }
    });
  }
});
