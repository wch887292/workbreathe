// AI职场待机模式 (AI Standby Mode) - 小程序体验版自动上传脚本
// 用法：
//   1) 在微信公众平台下载「代码上传密钥」保存为同目录 private.key
//   2) 把 project.config.json 的 appid 改为你的真实 AppID
//   3) npm install && node upload.js
const ci = require('miniprogram-ci');
const path = require('path');

const appid = process.env.WX_APPID || 'wxYOUR_APPID_HERE';
const privateKeyPath = path.join(__dirname, 'private.key');
const projectPath = path.join(__dirname, '..'); // miniprogram 根目录

const project = new ci.Project({
  appid,
  type: 'miniProgram',
  projectPath,
  privateKeyPath,
  ignores: ['node_modules/**/*', 'ci/**/*']
});

ci.upload({
  project,
  version: '0.1.0',
  desc: 'AI职场待机模式演示版（前后端隔离，useMock=true）',
  setting: {
    urlCheck: false,
    es6: true,
    minified: true
  }
})
  .then((res) => {
    console.log('✅ 上传成功：', res);
  })
  .catch((err) => {
    console.error('❌ 上传失败：', err);
    process.exit(1);
  });
