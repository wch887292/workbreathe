// 职场待机AI搭子 - 心理自评页
// 公司：晋江市飞虹智科技企业管理有限公司 / 飞扬企源研发中心 / 负责人：吴赐虹
// PHQ-9（抑郁筛查）与 GAD-7（焦虑筛查）两套量表，本地演示，结果存本地 storage。

// PHQ-9 标准中文版题干
var PHQ9_QUESTIONS = [
  '做事提不起劲或没有兴趣',
  '感到心情低落、沮丧或绝望',
  '入睡困难、睡不安稳或睡眠过多',
  '感觉疲倦或没有活力',
  '食欲不振或吃太多',
  '觉得自己很糟，或觉得自己很失败，或让自己/家人失望',
  '对事物专注有困难，例如阅读报纸或看电视时',
  '动作或说话速度缓慢到别人已经察觉，或正好相反——烦躁或坐立不安、动来动去的情况更胜于平常',
  '有不如死掉或用某种方式伤害自己的念头'
];

// GAD-7 标准中文版题干
var GAD7_QUESTIONS = [
  '感觉紧张、焦虑或急切',
  '不能够停止或控制担忧',
  '对各种各样的事情担忧过多',
  '很难放松下来',
  '由于不安而无法静坐',
  '变得容易烦恼或急躁',
  '感到似乎将有可怕的事情发生而害怕'
];

// 每题四个选项（0-3 分）
var OPTIONS = ['完全不会', '有几天', '一半以上天数', '几乎每天'];

// 分级阈值：每项 { max, label, advice }，从高到低匹配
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

function levelOf(score, levels) {
  var i;
  for (i = 0; i < levels.length; i++) {
    if (score <= levels[i].max) {
      return levels[i];
    }
  }
  return levels[levels.length - 1];
}

Page({
  data: {
    scale: 'phq9',
    scaleTitle: 'PHQ-9 抑郁筛查',
    scaleDesc: '9 题，约 2 分钟',
    questions: PHQ9_QUESTIONS,
    options: OPTIONS,
    answers: []
  },

  onLoad() {
    this.initAnswers();
  },

  // 根据当前量表重建 answers（默认 -1 表示未答）
  initAnswers() {
    var scale = this.data.scale;
    var count = scale === 'gad7' ? GAD7_QUESTIONS.length : PHQ9_QUESTIONS.length;
    var answers = [];
    var i;
    for (i = 0; i < count; i++) {
      answers.push(-1);
    }
    this.setData({ answers: answers });
  },

  // 切换量表
  switchScale: function (e) {
    var scale = e.currentTarget.dataset.scale;
    if (scale === this.data.scale) {
      return;
    }
    var meta = scale === 'gad7'
      ? { scaleTitle: 'GAD-7 焦虑筛查', scaleDesc: '7 题，约 2 分钟', questions: GAD7_QUESTIONS }
      : { scaleTitle: 'PHQ-9 抑郁筛查', scaleDesc: '9 题，约 2 分钟', questions: PHQ9_QUESTIONS };
    var self = this;
    this.setData({
      scale: scale,
      scaleTitle: meta.scaleTitle,
      scaleDesc: meta.scaleDesc,
      questions: meta.questions
    }, function () {
      self.initAnswers();
    });
  },

  // 选择某题答案（radio-group 的 bindchange：detail.value 为选中值，currentTarget.dataset.q 为题目下标）
  onOption: function (e) {
    var qIndex = Number(e.currentTarget.dataset.q);
    var value = Number(e.detail.value);
    var answers = this.data.answers.slice();
    answers[qIndex] = value;
    this.setData({ answers: answers });
  },

  // 是否全部作答
  isComplete() {
    var answers = this.data.answers;
    var i;
    for (i = 0; i < answers.length; i++) {
      if (answers[i] < 0) {
        return false;
      }
    }
    return true;
  },

  // 查看结果
  showResult: function () {
    if (!this.isComplete()) {
      wx.showToast({ title: '请完成全部题目', icon: 'none' });
      return;
    }
    var answers = this.data.answers;
    var total = 0;
    var i;
    for (i = 0; i < answers.length; i++) {
      total += answers[i];
    }

    var scale = this.data.scale;
    var crisisFlag = false;
    var result;

    if (scale === 'phq9') {
      // 危机判定：第9题（下标 8）得分 > 0 或总分 >= 15，均需提示危机干预
      var selfharm = answers[8] > 0;
      crisisFlag = selfharm || total >= 15;
      var crisisReason = selfharm ? 'selfharm' : (crisisFlag ? 'heavy' : '');
      result = this.buildResult('phq9', total, PHQ9_LEVELS, crisisFlag, crisisReason);
    } else {
      result = this.buildResult('gad7', total, GAD7_LEVELS, false);
    }

    this.saveResult(result);
    this.setData({
      result: result,
      showResultView: true
    });
  },

  // 组装结果对象（温和、非诊断口吻）
  buildResult(scale, total, levels, crisisFlag, crisisReason) {
    var level = levelOf(total, levels);
    var advice;
    if (scale === 'phq9' && crisisFlag) {
      if (crisisReason === 'selfharm') {
        advice = '您的回答中提到有伤害自己的想法，我们很担心您现在的状态。这不代表您"患有"什么，但这是一个需要被认真对待的信号，请一定联系专业的人来支持您。';
      } else {
        advice = '您的回答提示情绪负担较重，我们很关心您现在的状态。这不等于任何诊断，但如果这些感受持续存在，请一定联系专业的人聊一聊，不必独自承受。';
      }
    } else {
      advice = level.advice;
    }
    return {
      scale: scale,
      scaleName: scale === 'phq9' ? 'PHQ-9' : 'GAD-7',
      total: total,
      maxScore: scale === 'phq9' ? 27 : 21,
      level: level.label,
      advice: advice,
      crisisFlag: crisisFlag,
      crisisReason: crisisReason || '',
      time: new Date().toISOString()
    };
  },

  // 结果存本地，便于"我的"页或历史查看
  saveResult(result) {
    try {
      wx.setStorageSync('wb_assessment_last', result);
    } catch (e) {
      console.error('[Assessment] 保存结果失败:', e && e.message);
    }
  },

  // 跳转危机干预页
  openCrisis: function () {
    wx.navigateTo({ url: '/pages/crisis/index' });
  },

  // 返回继续作答
  backToEdit: function () {
    this.setData({ showResultView: false });
  }
});
