// 公司：晋江市虹启智信息咨询工作室 / 飞扬研发中心 / 负责人：吴赐虹
// 比赛 demo 托管服务（零 npm 依赖，仅 Node 内置模块）
// 1) 静态托管网页版 demo（index.html / style.css / app.js / local-llm.js）
// 2) 提供 /api/ai 服务端代理：OpenCSG AI Gateway 不允许浏览器跨域直连，
//    由本服务持有网关 Key 转发 chat/completions，浏览器只调同源 /api/ai。
//    —— 这样公开链接可跑「平台模型」，同时 Key 只留在服务端/本地、不入版本库。
// 3) /api/ai 调用失败（401/429/网络）时，前端自动降级到内置离线引擎。
// 4) 本地运行需先设置环境变量 OPENCSG_KEY / OPENCSG_MODEL，否则 /api/ai 返回 503 降级。

const http = require('http');
const https = require('https');
const fs = require('fs');
const path = require('path');

const PORT = Number(process.env.PORT) || 3000;
const DIR = __dirname;

// OpenCSG 网关配置（Key 仅来自环境变量或本地 .env，不写进代码/仓库）
function loadLocalEnv() {
  // 支持 .env 文件（纯文本 KEY=VALUE，逐行解析），本地开发用
  try {
    const envFile = path.join(DIR, '.env');
    if (fs.existsSync(envFile)) {
      fs.readFileSync(envFile, 'utf8').split('\n').forEach(function (line) {
        line = line.trim();
        if (!line || line.startsWith('#') || line.indexOf('=') < 0) return;
        const k = line.slice(0, line.indexOf('=')).trim();
        const v = line.slice(line.indexOf('=') + 1).trim();
        if (!process.env[k]) process.env[k] = v;
      });
    }
  } catch (e) { /* ignore */ }
}
loadLocalEnv();

const OPENCSG = {
  baseUrl: process.env.OPENCSG_BASE_URL || 'https://opencsg.com/aigateway/v1',
  key: process.env.OPENCSG_KEY || '',
  model: process.env.OPENCSG_MODEL || 'James/GLM-5.3-Flash-IQ2_XXS',
};

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
};

function sendJson(res, code, obj) {
  res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(obj));
}

// 转发到 OpenCSG chat/completions（服务端，无 CORS 限制）
function proxyToOpenCSG(req, res, body) {
  let model;
  try { model = JSON.parse(body).model || OPENCSG.model; } catch (e) { model = OPENCSG.model; }

  if (!OPENCSG.key) {
    // 没注入 Key：返回 503，让前端自动降级离线引擎
    return sendJson(res, 503, { ok: false, error: 'no-key', message: '未配置 OpenCSG 网关 Key，已降级离线引擎' });
  }

  const url = new URL(OPENCSG.baseUrl + '/chat/completions');
  const payload = JSON.stringify({
    model,
    messages: JSON.parse(body).messages || [],
    max_tokens: (JSON.parse(body).max_tokens) || 300,
  });

  const options = {
    hostname: url.hostname,
    port: 443,
    path: url.pathname + url.search,
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + OPENCSG.key,
      'Content-Length': Buffer.byteLength(payload),
    },
  };

  const r = https.request(options, (up) => {
    let data = '';
    up.on('data', (c) => { data += c; });
    up.on('end', () => {
      if (up.statusCode === 200) {
        try {
          const j = JSON.parse(data);
          const content = j && j.choices && j.choices[0] && j.choices[0].message && j.choices[0].message.content;
          return sendJson(res, 200, { ok: true, content: content || '', model: j.model, usage: j.usage });
        } catch (e) {
          return sendJson(res, 502, { ok: false, error: 'bad-json', raw: data.slice(0, 300) });
        }
      }
      // 非 200：透传错误，前端据 code 降级
      return sendJson(res, up.statusCode, { ok: false, error: 'http-' + up.statusCode, raw: data.slice(0, 300) });
    });
  });
  r.on('error', (e) => sendJson(res, 502, { ok: false, error: 'upstream', message: e.message }));
  r.write(payload);
  r.end();
}

const server = http.createServer((req, res) => {
  // 同源 CORS 头（前端与代理同域时通常用不到，保留以防子路径部署）
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
  if (req.method === 'OPTIONS') { res.writeHead(204); return res.end(); }

  // AI 代理端点（容忍 share-URL 前缀 / 末尾斜杠）
  var apiPath = (req.url || '').split('?')[0];
  if ((apiPath === '/api/ai' || apiPath === '/api/ai/') && req.method === 'POST') {
    let body = '';
    req.on('data', (c) => { body += c; if (body.length > 1e6) req.destroy(); });
    req.on('end', () => proxyToOpenCSG(req, res, body));
    return;
  }

  // 静态文件
  let p = req.url.split('?')[0];
  if (p === '/' || p === '') p = '/index.html';
  const file = path.normalize(path.join(DIR, '.' + p));
  // 防目录穿越
  if (!file.startsWith(DIR)) { res.writeHead(403); return res.end('forbidden'); }
  fs.readFile(file, (err, buf) => {
    if (err) { res.writeHead(404); return res.end('not found'); }
    const ext = path.extname(file).toLowerCase();
    res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
    res.end(buf);
  });
});

server.listen(PORT, '0.0.0.0', () => {
  console.log('[workbreathe] demo server on :' + PORT + ' (OpenCSG key set=' + (!!OPENCSG.key) + ', model=' + OPENCSG.model + ')');
});
