// 公司：晋江市虹启智信息咨询工作室 / 飞扬研发中心 / 负责人：吴赐虹
// 比赛 demo 网页版逻辑：页面导航 + AI 对话（OpenCSG + 离线兜底）+ 心理自评 + 危机干预
(function () {
  'use strict';

  /* ---------- 1. 页面导航 ---------- */
  var pages = ['home', 'ai', 'assessment', 'crisis'];
  var navBtns = document.querySelectorAll('.nav-btn');
  var pageEls = {};
  pages.forEach(function (p) { pageEls[p] = document.getElementById('page-' + p); });

  function showPage(name) {
    if (!pageEls[name]) name = 'home';
    pages.forEach(function (p) {
      pageEls[p].classList.toggle('hidden', p !== name);
    });
    navBtns.forEach(function (b) {
      b.classList.toggle('active', b.dataset.page === name);
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (name === 'ai') setTimeout(function () { chatScroll.scrollTop = chatScroll.scrollHeight; }, 50);
  }

  navBtns.forEach(function (b) {
    b.addEventListener('click', function () { showPage(b.dataset.page); });
  });
  document.querySelectorAll('[data-goto]').forEach(function (el) {
    el.addEventListener('click', function () { showPage(el.dataset.goto); });
  });

  /* ---------- 2. AI 搭子（OpenCSG + 离线兜底）---------- */
  var chatScroll = document.getElementById('chatScroll');
  var chatMsgs = document.getElementById('chatMsgs');
  var chatInput = document.getElementById('chatInput');
  var sendBtn = document.getElementById('sendBtn');
  var aiDemoTip = document.getElementById('aiDemoTip');
  var aiStatus = document.getElementById('aiStatus');
  var history = [];

  function appendMsg(role, text, extra) {
    var row = document.createElement('div');
    row.className = 'msg-row ' + (role === 'user' ? 'user' : 'ai');
    var html = '';
    if (role !== 'user') {
      html += '<div class="ai-avatar">搭</div>';
    }
    var b = document.createElement('div');
    b.className = 'bubble ' + (role === 'user' ? 'bubble-user' : 'bubble-ai');
    b.textContent = text;
    row.innerHTML = html;
    row.appendChild(b);
    if (extra && extra.crisis) {
      var chip = document.createElement('span');
      chip.className = 'hotline-chip';
      chip.textContent = '📞 心理援助热线：' + window.localLLM.HOTLINES.join(' / ');
      b.appendChild(chip);
    }
    chatMsgs.appendChild(row);
    chatScroll.scrollTop = chatScroll.scrollHeight;
    return row;
  }

  function setStatus(mode, tip) {
    aiStatus.style.background = (mode === 'opencsg') ? '#2dd4bf' : '#f59e0b';
    aiDemoTip.textContent = tip;
  }

  // 调 OpenCSG：走同源 /api/ai 服务端代理（OpenCSG 网关不允许浏览器跨域直连）。
  // 代理由 server.js 提供，Key 在服务端；本地静态打开时若无代理，则自动降级离线引擎。
  function callOpenCSG(history) {
    var msgs = [
      { role: 'system', content: '你是「职场待机AI搭子」，一位面向25-40岁都市白领的温和、共情的职场心理陪伴助手。你只做情绪陪伴与可行动的小建议，不做医学诊断；一旦用户表达自伤或轻生念头，你必须优先给出心理援助热线 400-161-9995 / 010-82951332 并建议联系信任的人。语气短句、温和、不堆砌，控制在3-5句。' }
    ].concat(history.map(function (m) { return { role: m.role === 'ai' ? 'assistant' : m.role, content: m.content }; }));

    return fetch('/api/ai', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: 'James/GLM-5.3-Flash-IQ2_XXS', messages: msgs })
    })
      .then(function (r) {
        return r.json().then(function (j) {
          if (!r.ok) { var e = new Error('http ' + r.status); e.status = r.status; e.noKey = j && j.error === 'no-key'; throw e; }
          if (!j || j.ok === false || !j.content) { var e2 = new Error('empty'); e2.noKey = j && j.error === 'no-key'; throw e2; }
          return j.content;
        });
      });
  }

  // 本地静态环境（file:// 或未启动 server.js）时 /api/ai 不可用 → 走离线引擎
  function isLocalStatic() {
    return location.protocol === 'file:' || !location.origin || location.origin === 'null';
  }

  var typingEl = null;
  function showTyping() {
    typingEl = appendMsg('ai', '搭子正在思考…');
    typingEl.querySelector('.bubble').classList.add('typing');
  }
  function clearTyping() { if (typingEl) { typingEl.remove(); typingEl = null; } }

  function send() {
    var text = chatInput.value.trim();
    if (!text || sendBtn.disabled) return;
    chatInput.value = '';
    appendMsg('user', text);
    history.push({ role: 'user', content: text });
    sendBtn.disabled = true;
    showTyping();

    callOpenCSG(history)
      .then(function (reply) {
        clearTyping();
        history.push({ role: 'ai', content: reply });
        appendMsg('ai', reply, { crisis: window.localLLM.isCrisisText(text) });
        setStatus('opencsg', '已连接 OpenCSG 平台模型 · 实时生成中');
      })
      .catch(function () {
        clearTyping();
        var off = window.localLLM.getReply(text, history);
        history.push({ role: 'ai', content: off });
        appendMsg('ai', off, { crisis: window.localLLM.isCrisisText(text) });
        setStatus('local', 'OpenCSG 不可用，已自动切换到内置离线引擎（演示模式）');
      })
      .finally(function () { sendBtn.disabled = false; });
  }

  sendBtn.addEventListener('click', send);
  chatInput.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') send();
  });

  // 初始化状态
  // 托管环境有 /api/ai 代理（server.js）→ 可连 OpenCSG；本地静态 → 直接标离线
  if (isLocalStatic()) {
    setStatus('local', '当前为内置演示模式 · 回复由本地引擎生成，非真人咨询');
  } else {
    setStatus('opencsg', '已连接 OpenCSG 平台模型（服务端代理）· 实时生成中');
  }

  /* ---------- 3. 心理自评 ---------- */
  var PHQ9 = ['做事提不起劲或没有兴趣', '感到心情低落、沮丧或绝望', '入睡困难、睡不安稳或睡眠过多', '感觉疲倦或没有活力', '食欲不振或吃太多', '觉得自己很糟，或觉得自己很失败，或让自己/家人失望', '对事物专注有困难，例如阅读报纸或看电视时', '动作或说话速度缓慢到别人已经察觉，或正好相反——烦躁或坐立不安、动来动去的情况更胜于平常', '有不如死掉或用某种方式伤害自己的念头'];
  var GAD7 = ['感觉紧张、焦虑或急切', '不能够停止或控制担忧', '对各种各样的事情担忧过多', '很难放松下来', '由于不安而无法静坐', '变得容易烦恼或急躁', '感到似乎将有可怕的事情发生而害怕'];
  var OPTIONS = ['完全不会', '有几天', '一半以上天数', '几乎每天'];
  var PHQ9_LEVELS = [
    { max: 4, label: '无明显抑郁', advice: '您的回答提示当前抑郁情绪不明显，继续保持规律作息与积极状态。若日后有明显不适，欢迎随时回来做一次自评。' },
    { max: 9, label: '轻度', advice: '您的回答提示可能存在轻度抑郁情绪。可尝试规律运动、充足睡眠与倾诉，若持续两周以上建议寻求专业评估。' },
    { max: 14, label: '中度', advice: '您的回答提示可能存在中度抑郁情绪。建议寻求专业心理评估，并适当安排休息，让信任的人陪伴在侧。' },
    { max: 19, label: '中重度', advice: '您的回答提示可能存在较明显的抑郁情绪，建议尽快寻求专业心理评估，不要独自承受。' },
    { max: 27, label: '重度', advice: '您的回答提示抑郁情绪可能较为明显，建议尽快寻求专业心理救助，如有需要请立即联系危机干预热线。' }
  ];
  var GAD7_LEVELS = [
    { max: 4, label: '无明显焦虑', advice: '您的回答提示当前焦虑情绪不明显，保持良好的放松习惯即可。若日后有明显不适，欢迎随时回来做一次自评。' },
    { max: 9, label: '轻度', advice: '您的回答提示可能存在轻度焦虑。可尝试深呼吸、放缓节奏与规律作息，若持续请寻求专业评估。' },
    { max: 14, label: '中度', advice: '您的回答提示可能存在中度焦虑。建议寻求专业心理评估，并适当减少压力源，让信任的人陪伴在侧。' },
    { max: 21, label: '重度', advice: '您的回答提示焦虑情绪可能较为明显，建议尽快寻求专业心理救助，不要独自承受。' }
  ];

  var curScale = 'phq9';
  var answers = [];
  var assessBody = document.getElementById('assessBody');
  var assessResult = document.getElementById('assessResult');
  var assessTitle = document.getElementById('assessTitle');
  var assessDesc = document.getElementById('assessDesc');

  function levelOf(score, levels) {
    for (var i = 0; i < levels.length; i++) { if (score <= levels[i].max) return levels[i]; }
    return levels[levels.length - 1];
  }

  function renderScale() {
    assessResult.classList.add('hidden');
    var qs = curScale === 'gad7' ? GAD7 : PHQ9;
    var meta = curScale === 'gad7'
      ? { t: 'GAD-7 焦虑筛查', d: '7 题，约 2 分钟' }
      : { t: 'PHQ-9 抑郁筛查', d: '9 题，约 2 分钟' };
    assessTitle.textContent = meta.t;
    assessDesc.textContent = meta.d;
    answers = qs.map(function () { return -1; });
    assessBody.innerHTML = '';
    qs.forEach(function (q, qi) {
      var box = document.createElement('div');
      box.className = 'assess-q';
      var qline = document.createElement('div');
      qline.className = 'q-text';
      var idx = document.createElement('span');
      idx.className = 'q-idx';
      idx.textContent = (qi + 1) + '.';
      qline.appendChild(idx);
      qline.appendChild(document.createTextNode(q));
      box.appendChild(qline);
      var row = document.createElement('div');
      row.className = 'opt-row';
      OPTIONS.forEach(function (opt, oi) {
        var lab = document.createElement('label');
        var input = document.createElement('input');
        input.type = 'radio';
        input.name = 'q' + qi;
        input.value = String(oi);
        var span = document.createElement('span');
        span.textContent = opt;
        lab.appendChild(input);
        lab.appendChild(span);
        input.addEventListener('change', function () {
          answers[qi] = oi;
          row.querySelectorAll('label').forEach(function (l) { l.classList.remove('sel'); });
          lab.classList.add('sel');
        });
        row.appendChild(lab);
      });
      box.appendChild(row);
      assessBody.appendChild(box);
    });
  }

  document.querySelectorAll('.scale-tab').forEach(function (tab) {
    tab.addEventListener('click', function () {
      curScale = tab.dataset.scale;
      document.querySelectorAll('.scale-tab').forEach(function (t) { t.classList.toggle('active', t === tab); });
      renderScale();
    });
  });

  document.getElementById('assessSubmit').addEventListener('click', function () {
    if (answers.indexOf(-1) >= 0) { alert('请完成全部题目'); return; }
    var total = answers.reduce(function (a, b) { return a + b; }, 0);
    var crisisFlag = false;
    var result;
    if (curScale === 'phq9') {
      var selfharm = answers[8] > 0;
      crisisFlag = selfharm || total >= 15;
      var level = levelOf(total, PHQ9_LEVELS);
      var advice = selfharm
        ? '您的回答中提到有伤害自己的想法，我们很担心您现在的状态。这不代表您"患有"什么，但这是一个需要被认真对待的信号，请一定联系专业的人来支持您。'
        : (crisisFlag ? '您的回答提示情绪负担较重，我们很关心您现在的状态。这不等于任何诊断，但如果这些感受持续存在，请一定联系专业的人聊一聊，不必独自承受。' : level.advice);
      result = { scaleName: 'PHQ-9', total: total, max: 27, level: level.label, advice: advice, crisis: crisisFlag };
    } else {
      result = { scaleName: 'GAD-7', total: total, max: 21, level: levelOf(total, GAD7_LEVELS).label, advice: levelOf(total, GAD7_LEVELS).advice, crisis: false };
    }
    var html = '<div class="assess-result' + (result.crisis ? ' crisis' : '') + '">' +
      '<div><span class="score">' + result.total + ' / ' + result.max + '</span><span class="level">' + result.level + '</span></div>' +
      '<p class="advice">' + result.advice + '</p>' +
      (result.crisis ? '<p style="margin-top:12px;font-size:14px;color:var(--accent);font-weight:bold;">📞 如感到难以承受，请立即拨打心理援助热线 400-161-9995 / 010-82951332，或前往就近医院急诊。</p>' : '') +
      '</div>';
    assessResult.innerHTML = html;
    assessResult.classList.remove('hidden');
    assessResult.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });

  /* ---------- 4. 危机干预 ---------- */
  var HOTLINES_UI = [
    { name: '全国24小时心理援助热线', number: '400-161-9995' },
    { name: '北京心理危机研究与干预中心', number: '010-82951332' }
  ];
  var ACTIONS_UI = [
    '试着做几次深长的呼吸，让身体先慢下来。',
    '联系一个你信任的人，告诉他你现在需要陪伴。',
    '走到人多、安全的公共场合，让自己暂时被周围环绕。',
    '如果此刻难以承受，请立即拨打下方任一热线，有人会接听。'
  ];
  var hotlineList = document.getElementById('hotlineList');
  var actionList = document.getElementById('actionList');
  HOTLINES_UI.forEach(function (h) {
    var el = document.createElement('div');
    el.className = 'hotline-item';
    el.innerHTML = '<div class="hotline-info"><span class="hotline-name">' + h.name + '</span><span class="hotline-number">' + h.number + '</span></div><div class="hotline-action">拨打</div>';
    el.addEventListener('click', function () { window.location.href = 'tel:' + h.number.replace(/-/g, ''); });
    hotlineList.appendChild(el);
  });
  ACTIONS_UI.forEach(function (a) {
    var li = document.createElement('li');
    li.textContent = a;
    actionList.appendChild(li);
  });

  // 初始化
  renderScale();
  showPage('home');
})();
