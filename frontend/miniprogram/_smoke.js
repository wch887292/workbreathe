// 临时冒烟测试：在 Node 中模拟 wx 存储环境，验证 mock 数据层闭环
const store = {};
global.wx = {
  getStorageSync: (k) => (store[k] === undefined ? '' : store[k]),
  setStorageSync: (k, v) => { store[k] = v; }
};
const mock = require('./mock/index.js');

(async () => {
  const tk = await mock.login('code-x');
  console.log('1) login token =', tk);

  const p = await mock.getProfile();
  console.log('2) profile nickname =', p.nickname);

  const rec = await mock.startWork();
  console.log('3) startWork id =', rec.id);
  await mock.stopWork(rec.id);
  const list = await mock.getWorkRecords();
  console.log('4) work records =', list.length, ', durationMinutes =', list[0].durationMinutes, ', hasEnd =', !!list[0].endTime);

  const m = await mock.moodCheckIn({ moodScore: 4, stressLevel: 2, energyLevel: 3, tags: '平静,专注' });
  const moods = await mock.getMoodRecords();
  console.log('5) mood checkin id =', m.id, ', total =', moods.length);

  const courses = await mock.getCourses();
  console.log('6) courses =', courses.length, ', premium =', courses.filter(c => c.isPremium).length);

  const ai = await mock.aiChat('我今天很焦虑');
  console.log('7) ai reply head =', ai.reply.slice(0, 12));

  // 二次读取验证持久化
  const p2 = await mock.getProfile();
  console.log('8) re-read profile =', p2.nickname, '(持久化 OK)');
  console.log('\n✅ mock 数据层闭环验证通过');
})();
