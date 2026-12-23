// Take every route through the story and check what each one says, shares and ends with.
const assert = require('node:assert/strict');
const { tell, words, lights } = require('../site/saturday/story.js');

async function routes() {
  const waiting = [[]], count = { all: 0, came: 0, home: 0, declined: 0 };
  while (waiting.length) {
    const plan = waiting.pop(), log = [];
    let turn = 0;
    const choose = options => {
      const keys = Object.keys(options);
      if (turn === plan.length) {
        for (let i = 1; i < keys.length; i++) waiting.push([...plan, i]);
        plan.push(0);
      }
      return keys[plan[turn++]];
    };
    const ui = new Proxy({}, { get: (_, act) => async (...said) => {
      assert(!/undefined|\[object/.test(JSON.stringify(said, (key, value) => value === undefined ? 'undefined' : value)), act + ' has a gap at ' + plan);
      log.push([act, ...said]);
      if (act === 'say') return choose(said[1]);
      if (act === 'pick') return choose(said[0]);
      if (act === 'write') return choose(said[3]);
      if (act === 'share') return said[0];
    } });
    await tell(ui);
    const acts = log.map(([act]) => act), of = act => log.filter(([name]) => name === act);
    assert.equal(acts.at(-1), 'finish');
    assert.match(log.at(-1)[1].note, /no AI was running/);
    // The assistant says what it is before asking anything.
    assert.match(of('them')[0][2], /I’m an AI/);
    // Nothing that names or describes someone in particular is passed along.
    for (const [, shared, kept] of of('share')) {
      assert(shared.length === 4 && kept.length === 3);
      assert(!/Theo|Dana|splash|backyard|July/.test(shared.join()));
    }
    // Nobody meets the others until everyone has said yes, and only after agreeing to an introduction.
    const met = log.findIndex(([act, contact]) => act === 'open' && contact.faces.includes('priya'));
    if (met >= 0) assert(acts.indexOf('connect') >= 0 && acts.indexOf('connect') < met);
    // The post you couldn't send on Tuesday is the one you send on Sunday.
    assert.equal(of('write')[0][3], words);
    if (acts.includes('send')) assert.equal(of('send')[0][1], words);
    count.all++;
    if (!acts.includes('gather')) count.declined++;
    else count[of('gather')[0][1] ? 'came' : 'home']++;
  }
  return count;
}

routes().then(count => {
  assert(count.came && count.home && count.declined);
  assert.equal(Object.keys(lights).length, 3);
  console.log(`Verified all ${count.all} routes through the story, including ${count.home} that stay home and ${count.declined} that say no`);
});
