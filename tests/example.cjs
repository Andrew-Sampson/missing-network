// Runs the example app the way people would use it, then tries to break it. Everyone here is fictional.
const assert = require('node:assert/strict');
const { mkdtempSync, rmSync, readFileSync } = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const DAY = 864e5;

async function main() {
  const { createApp, readAddress } = await import('../example/app.js');
  const { createGroupApp } = await import('../example/group-app.js');
  const { memoryStore, fileStore } = await import('../example/store.js');
  const { seal, unseal, makeKeys, idFor, reference, signAddress } = await import('../example/sign.js');
  const { withOffset } = await import('../example/desk.js');
  const { createPost, isPublic, mayReach } = await import('../example/server.js');
  const { startDemo } = await import('../example/demo.js');
  const { isValid } = require('../protocol/model.js');

  // A small internet: each server is a function, some can be down, and everything sent is kept.
  function town({ makeStore = memoryStore } = {}) {
    const hosts = {}, wire = [], down = new Set(), jobs = new Set();
    let clock = Date.parse('2027-03-01T12:00:00Z');
    const post = async (url, envelope) => {
      const { origin } = new URL(url), up = hosts[origin] && !down.has(origin);
      wire.push({ url, envelope, value: JSON.parse(JSON.parse(envelope).body), up });
      return up ? (await hosts[origin](new Request(url, { method: 'POST', body: envelope }))).ok : false;
    };
    const later = promise => { jobs.add(promise); promise.finally(() => jobs.delete(promise)); };
    const quiet = async () => { while (jobs.size) await Promise.all(jobs); };
    const place = origin => {
      const store = makeStore(), app = createApp({ store, post, origin, now: () => clock, later });
      hosts[origin] = app.fetch;
      return { app, store };
    };
    async function desk(origin, options, server = place(origin)) {
      const made = await server.app.createDesk({ zone: 'America/Chicago', ...options }), cookie = 'desk-' + made.id.slice(-12) + '=' + made.secret;
      const base = origin + '/d/' + made.id;
      const get = async (page = '') => {
        const response = await server.app.fetch(new Request(base + page, { headers: { cookie } }));
        return { status: response.status, text: await response.text() };
      };
      const act = async (task, fields = {}) => {
        const form = new URLSearchParams({ do: task });
        for (const [name, value] of Object.entries(fields)) for (const one of [value].flat()) form.append(name, one);
        const response = await server.app.fetch(new Request(base + '/do', { method: 'POST', headers: { cookie, origin }, body: form }));
        await quiet();
        return { status: response.status, text: await response.text(), to: response.headers.get('location') };
      };
      return { ...made, ...server, origin, base, get, act, cookie, read: async () => (await server.store.get('desk/' + made.id)).value };
    }
    return { hosts, wire, down, post, later, quiet, place, desk, now: () => clock,
      async pass(time) { clock += time; for (const { app } of this.all) await app.tick(); await quiet(); }, all: [] };
  }
  const saturday = { name: 'Quiet art morning', date: '2027-03-06', start: '10:00', end: '11:30', location: 'Craft room, 12 Mill Street', cost: 'Free', access: 'Step-free. The room next door can be loud.', phone: '555 0100' };
  // Someone without an account. A reply form carries a word that's used once, and a private page opens with a button.
  const word = () => reference() + reference() + reference().slice(0, 6);
  const visit = async (server, url, form = new URL(url).pathname.startsWith('/p/') ? { do: 'open' } : null) => {
    const { origin, pathname } = new URL(url);
    const response = await server.app.fetch(new Request(origin + pathname, form ? { method: 'POST', headers: { origin }, body: new URLSearchParams({ once: word(), ...form }) } : {}));
    return { status: response.status, text: await response.text(), to: response.headers.get('location') };
  };
  const linkIn = (text, kind) => text.match(new RegExp('https?://[^\\s"<]+/' + kind + '/[\\w-]+'))?.[0];
  const meet = async (a, b) => { await a.app.connect(a.id, b.address); await b.app.connect(b.id, a.address); };

  // The whole story. Returns what people see at the end and what crossed.
  async function story({ dana = 'yes', luis = 4 } = {}) {
    const world = town();
    const library = await world.desk('https://library.example', { name: 'Riverbend Library' });
    const parents = await world.desk('https://parents.example', { name: 'Riverbend Parents' });
    const circle = createGroupApp({ name: 'Cedar Circle', members: ['Luis', 'Priya'], origin: 'https://app.example', now: world.now });
    world.hosts['https://app.example'] = circle.fetch;
    const cedar = await world.desk('https://cedar.example', { name: 'Cedar Circle', app: { url: 'https://app.example/plans' } });
    circle.trust(cedar.key);
    world.all = [library, parents, cedar];
    await meet(library, parents);
    await meet(library, cedar);
    const offered = await library.act('offer', { ...saturday, open: 'anyone', limit: 'some', capacity: 16, to: [parents.id, cedar.id, library.id], ['places-' + parents.id]: 6, ['places-' + cedar.id]: 6, ['places-' + library.id]: 4 });
    assert.equal(offered.status, 303, offered.text);
    const reference = offered.to.split('/').at(-1), key = library.id + '/' + reference;
    assert.equal(((await library.get(offered.to.replace('/d/' + library.id, ''))).text.match(/read it back correctly/g) || []).length, 2, 'both groups confirm the offer');
    assert.equal(circle.plans.size, 0, 'an app hears nothing until its organizer shares');

    // Facebook: words to paste, with a link.
    assert((await parents.get()).text.includes('Riverbend Library has a plan for your group'));
    await parents.act('share', { plan: key });
    const page = (await parents.get('/plan/' + key)).text, invite = linkIn(page, 'i');
    assert(page.includes('Please don’t reply in public') && invite, 'words to paste');
    assert((await visit(parents, invite)).text.includes('Would you like to come?'));
    const reply = await visit(parents, invite, { answer: dana, places: 3, name: 'Dana', way: 'tell', contact: 'Messenger' });
    assert.equal(reply.status, dana === 'yes' ? 303 : 200, reply.text);
    const danaPage = dana === 'yes' ? parents.origin + reply.to : null;
    const kai = await visit(parents, invite, { answer: 'yes', places: 1, name: '', way: 'check' });
    assert.equal(kai.status, 303, kai.text);

    // The group with its own app.
    await cedar.act('share', { plan: key });
    assert.equal(circle.plans.get(key).state, 'on');
    const asLuis = count => circle.fetch(new Request('https://app.example/Luis', { method: 'POST', headers: { origin: 'https://app.example' }, body: new URLSearchParams({ plan: key, count }) }));
    await asLuis(luis);

    // Someone in neither group starts from the library's public page.
    const front = await (await library.app.fetch(new Request(library.base))).text();
    assert.equal((await library.get('/public')).text, front, 'an organizer can see their own public page');
    const door = library.origin + front.match(/\/i\/[\w-]+/)[0];
    const noor = await visit(library, door, { answer: 'yes', places: 2, name: 'Noor', way: 'check' });
    assert.equal(noor.status, 303, noor.text);
    const status = linkIn(page, 's');
    assert((await visit(library, status)).text.includes('This plan is on'));
    assert((await visit(parents, parents.origin + kai.to)).text.includes('It’s on'));

    // The room falls through.
    await library.act('close', { offer: reference });
    return { world, library, parents, cedar, circle, key, reference, danaPage, invite, status, kaiPage: parents.origin + kai.to, noorPage: library.origin + noor.to };
  }

  const full = await story();
  {
    const { library, parents, circle, key, reference, danaPage, kaiPage, noorPage, status, invite, world } = full;
    for (const [who, server, url] of [['Dana', parents, danaPage], ['Kai', parents, kaiPage], ['Noor', library, noorPage]]) {
      const { text } = await visit(server, url);
      assert(text.includes('It’s off') && text.includes('Please don’t travel') && !text.includes('It’s on'), who + ' can see that it’s off');
    }
    assert((await visit(library, status)).text.includes('This plan is off'));
    assert((await visit(parents, invite)).text.includes('This plan is off'));
    assert.equal(circle.plans.get(key).state, 'off');
    assert(circle.notices.Luis.at(-1).includes('is off') && !circle.notices.Priya.some(text => text.includes('is off')), 'only people who were coming are told');
    const todo = (await parents.get()).text;
    assert(todo.includes('Tell Dana that Quiet art morning is off') && todo.includes('Messenger'), 'the organizer has someone to tell');
    const [person] = Object.entries((await parents.read()).party.people).find(([, { note }]) => note === 'Dana');
    await parents.act('told', { person, plan: key });
    assert(!(await parents.get()).text.includes('Tell Dana'));
    assert((await library.get('/hosting/' + reference)).text.includes('Every group knows.'));
    // Nothing that crossed names anyone, and every message follows the draft.
    const between = world.wire.filter(({ value }) => value.draft);
    assert(between.length === 8 && between.every(({ value, up }) => up && isValid(value)), 'two offers, two closes and four receipts');
    for (const { envelope } of world.wire) for (const secret of ['Dana', 'Luis', 'Noor', 'Messenger']) assert(!envelope.includes(secret), secret + ' crossed');
    for (const secret of ['Dana', 'Luis', 'Messenger']) assert(!JSON.stringify(await library.read()).includes(secret), 'the library knows ' + secret);
    // An answer that closed can't be used again.
    assert.equal((await visit(parents, invite, { answer: 'yes', places: 1, way: 'check' })).status, 422);
    // Two weeks later the people are gone.
    await world.pass(20 * DAY);
    const kept = JSON.stringify(await parents.read());
    assert(!kept.includes('Dana') && !kept.includes('Messenger') && !kept.includes(key), 'old plans and people are deleted');
    for (const [server, url] of [[parents, danaPage], [parents, invite], [library, status], [library, noorPage]]) {
      assert.equal((await visit(server, url)).status, 404);
      assert.equal(await server.store.get('link/' + url.split('/').at(-1)), null, 'the link is deleted too');
    }
  }

  // Change the private answers. The library must not be able to tell.
  {
    const other = await story({ dana: 'no', luis: 0 });
    const shape = ({ world, library, parents, cedar, reference, status }) => JSON.parse([library.id, parents.id, cedar.id, reference, status.split('/').at(-1)]
      .reduce((text, id, i) => text.replaceAll(id, 'id-' + i), JSON.stringify(world.wire.filter(({ url }) => !url.startsWith('https://app.example/')).map(({ url, value }) => ({ url, value }))))).map(value => JSON.stringify(value)).sort();
    assert.deepEqual(shape(other), shape(full), 'the library sees the same messages either way');
    assert.equal(Object.values((await other.parents.read()).party.people).length, 1, 'a no isn’t written down');
  }

  // Replies stop at the reply date and at the start, whatever the host does.
  for (const [replyBy, wait, words] of [['2027-03-04T18:00', 4 * DAY, 'The time to reply has passed'], ['', 5.2 * DAY, 'already started']]) {
    const world = town(), host = await world.desk('https://one.example', { name: 'Pip' });
    world.all = [host];
    const offered = await host.act('offer', { ...saturday, replyBy, open: 'anyone', limit: 'none', to: host.id });
    const key = host.id + '/' + offered.to.split('/').at(-1), invite = linkIn((await host.get('/plan/' + key)).text, 'i'), yes = { answer: 'yes', places: 1, way: 'check' };
    assert.equal((await visit(host, invite, yes)).status, 303);
    await world.pass(wait);
    const late = await visit(host, invite, yes);
    assert(late.status === 422 && late.text.includes(words) && Object.keys((await host.read()).party.people).length === 1, words);
  }

  // An app can get updates twice, or in the wrong order.
  {
    const keys = await makeKeys(), app = createGroupApp({ name: 'Circle', members: ['Luis'], origin: 'https://app.example' }), key = 'a/b';
    app.trust(keys.key);
    const tell = async (number, state, by = keys, kind = 'plan') => (await app.fetch(new Request('https://app.example/plans', { method: 'POST', body: await seal(by, kind, { plan: key, number, state, facts: { ...saturday, startDate: '2027-03-06T10:00-06:00', endDate: '2027-03-06T11:00-06:00' }, places: 4 }) }))).status;
    assert.equal(await tell(3, 'on'), 202);
    await tell(5, 'paused');
    await tell(3, 'on');
    assert.equal(app.plans.get(key).state, 'paused', 'an old update is ignored');
    assert.equal(await tell(9, 'off', await makeKeys()), 403);
    assert.equal(await tell(9, 'off', keys, 'message'), 403);
    assert.equal(app.plans.get(key).state, 'paused', 'only its own desk can update it');
    await tell(7, 'off');
    await tell(8, 'on');
    assert.equal(app.plans.get(key).state, 'off', 'off is final');
    assert.equal(app.notices.Luis.length, 1);
  }

  // Limits hold when everyone replies at once, on both kinds of storage.
  const folder = mkdtempSync(path.join(os.tmpdir(), 'missing-network-')), files = [];
  try {
    // Older versions of Node 22 don't include SQLite.
    const sqlite = await import('node:sqlite').catch(() => console.log('Skipped the SQLite check. It needs Node 22.13 or later.') || null);
    for (const makeStore of [memoryStore, ...(sqlite ? [null] : [])]) {
      const store = makeStore ? makeStore() : await fileStore(path.join(folder, 'desks.db'));
      if (store.close) files.push(store);
      // Everyone reads before anyone saves, so only the version check keeps them from overwriting each other.
      const slow = { ...store, get: async key => { const entry = await store.get(key); await new Promise(setImmediate); return entry; } };
      const world = town({ makeStore: () => slow }), host = await world.desk('https://one.example', { name: 'Pip’s <b>blanket</b>' });
      world.all = [host];
      const offered = await host.act('offer', { ...saturday, open: 'anyone', limit: 'some', capacity: 5, to: host.id, ['places-' + host.id]: 5 });
      const key = host.id + '/' + offered.to.split('/').at(-1), page = (await host.get('/plan/' + key)).text, invite = linkIn(page, 'i');
      assert(!page.includes('<b>blanket') && page.includes('&lt;b&gt;blanket'), 'names are escaped');
      const before = JSON.stringify(await host.read());
      for (const places of ['0', '-1', '1.5', '21', 'x']) assert.equal((await visit(host, invite, { answer: 'yes', places, way: 'check' })).status, 422, places + ' places');
      for (const answer of [{ answer: 'yes', places: 1, way: 'tell', contact: ' ' }, { answer: 'yes', places: 1 }, { places: 1, way: 'check' }]) assert.equal((await visit(host, invite, answer)).status, 422, 'a yes needs an answer and a way to hear');
      assert.equal(JSON.stringify(await host.read()), before, 'nothing is saved');
      // Two plans for one time, sent at once. One goes out, and the other asks about it.
      const other = town({ makeStore: () => slow }), venue = await other.desk('https://three.example', { name: 'Hall' });
      const both = await Promise.all(['Hall A', 'Hall B'].map(location => venue.act('offer', { ...saturday, location, open: 'anyone', limit: 'none', to: venue.id })));
      assert.deepEqual(both.map(({ status }) => status).sort(), [303, 422]);
      assert(both.find(({ status }) => status === 422).text.includes('name="apart"'), 'the form asks about a plan that was only just made');
      const answers = await Promise.all(Array.from({ length: 12 }, () => visit(host, invite, { answer: 'yes', places: 1, name: '<script>alert(1)</script>', way: 'check' })));
      assert.equal(answers.filter(({ status }) => status === 303).length, 5, 'five places, five people');
      assert(!(await host.get('/plan/' + key)).text.includes('<script>alert'));
      // A place that comes back isn't handed out again.
      await visit(host, host.origin + answers.find(({ to }) => to).to, { do: 'leave' });
      assert.equal(Object.keys((await host.read()).party.people).length, 4);
      const full = await visit(host, invite, { answer: 'yes', places: 1, way: 'check' });
      assert(full.status === 422 && full.text.includes('enough places left') && Object.keys((await host.read()).party.people).length === 4);
    }

    // A server that was down catches up, and until then the host is told that nobody has confirmed.
    {
      const world = town(), host = await world.desk('https://one.example', { name: 'Library' }), group = await world.desk('https://two.example', { name: 'Group' });
      world.all = [host, group];
      await meet(host, group);
      const plan = { ...saturday, open: 'groups', limit: 'some', capacity: 4, to: group.id, ['places-' + group.id]: 4 };
      const offered = await host.act('offer', plan), reference = offered.to.split('/').at(-1), key = host.id + '/' + reference;
      await group.act('share', { plan: key });
      world.down.add(group.origin);
      await host.act('close', { offer: reference });
      assert((await host.get('/hosting/' + reference)).text.includes('Not confirmed. They may still think it’s on.'));
      const blocked = await host.act('offer', { ...plan, location: 'Garden' });
      assert(blocked.status === 422 && blocked.text.includes('confirmed that the last plan is off') && blocked.text.includes('value="Garden"'), 'a replacement waits, and the form keeps what was typed');
      await world.pass(60e3);
      assert.equal((await group.read()).party.heard[key].state, 'open');
      world.down.clear();
      await world.pass(60 * 60e3);
      assert.equal((await group.read()).party.heard[key].state, 'closed', 'it arrives late');
      assert((await host.get('/hosting/' + reference)).text.includes('They know it’s off.'));
      assert.equal((await host.read()).outbox.length, 0);
      const again = await host.act('offer', { ...plan, location: 'Garden' });
      assert.equal(again.status, 303);
      // Another plan at that time goes ahead only once the host says that nobody could mix them up. Two names for one place don't count.
      const first = again.to.split('/').at(-1), nearby = { ...plan, name: 'Chess', location: 'The garden' };
      for (const [change, status, asks] of [[{}, 422, true], [{ apart: 'wxyz-wxyz' }, 422, true], [{ location: 'garden ', apart: first }, 422, false]]) {
        const { status: got, text } = await host.act('offer', { ...nearby, ...change });
        assert.deepEqual([got, text.includes('name="apart" value="' + first + '"')], [status, asks], JSON.stringify(change));
      }
      const chess = await host.act('offer', { ...nearby, location: 'Town hall', apart: first });
      assert.equal(chess.status, 303, chess.text);
      await host.act('close', { offer: chess.to.split('/').at(-1) });
      // Offered to a named group, so it stays off the public page.
      assert(!(await (await host.app.fetch(new Request(host.base))).text()).includes('Quiet art morning'));
      // A phone call counts as a confirmation too.
      world.down.add(group.origin);
      const second = again.to.split('/').at(-1);
      await host.act('close', { offer: second });
      await host.act('confirmed', { to: group.id, offer: second, of: 'close' });
      assert((await host.get('/hosting/' + second)).text.includes('Every group knows.'));
      world.down.clear();

      // Questions go one way, and a plan or a no comes back.
      await group.act('ask', { to: host.id, text: 'Do you have a quiet room on Saturdays?', approved: 'yes' });
      assert((await host.get()).text.includes('Do you have a quiet room on Saturdays?'));
      assert.equal((await group.act('ask', { to: host.id, text: 'Sam needs a quiet room' })).status, 422, 'a question needs permission');
      const [asked] = Object.values((await host.read()).party.questions);
      await host.act('decline-question', { from: group.id, question: asked.question });
      assert((await group.get()).text.includes('They can’t take this on.'));

      // A desk with only a phone gets words to read out.
      await host.act('add-by-hand', { name: 'Church noticeboard' });
      const board = Object.entries((await host.read()).contacts).find(([, { name }]) => name === 'Church noticeboard')[0];
      const sent = world.wire.length, third = (await host.act('offer', { ...saturday, date: '2027-03-13', open: 'anyone', limit: 'none', to: board })).to;
      assert.equal(world.wire.length, sent, 'nothing is sent by software');
      assert((await host.get()).text.includes('Give Church noticeboard this offer'));
      await host.act('confirmed', { to: board, offer: third.split('/').at(-1), of: 'offer' });
      assert((await host.get('/hosting/' + third.split('/').at(-1))).text.includes('They have it, and read it back correctly.'));

      // Forged, misdirected, tampered and unknown messages.
      const stranger = await makeKeys(), strange = await idFor('Library', stranger.key), inbox = group.base + '/inbox';
      const before = JSON.stringify(await group.read()), hostKeys = (await host.read()).keys;
      const close = { draft: 'missing-network/draft-0', type: 'close', from: host.id, to: group.id, offer: 'abcd-efgh' };
      const good = await seal(hostKeys, 'message', close), tampered = JSON.parse(good);
      tampered.body = tampered.body.replace('abcd-efgh', 'abcd-efgj');
      for (const [why, envelope, status] of [
        ['someone else’s key', await seal(stranger, 'message', close), 403], ['a stranger', await seal(stranger, 'message', { ...close, from: strange }), 403],
        ['a changed message', JSON.stringify(tampered), 400], ['an app update', await seal(hostKeys, 'plan', close), 400],
        ['another desk’s mail', await seal(hostKeys, 'message', { ...close, to: 'someone-else' }), 400], ['an extra field', await seal(hostKeys, 'message', { ...close, note: 'Sam' }), 400],
        ['nonsense', '{', 400], ['a null', 'null', 400], ['too much', ' '.repeat(70000) + good, 400]
      ]) assert.equal((await group.app.fetch(new Request(inbox, { method: 'POST', body: envelope }))).status, status, why);
      assert.equal(JSON.stringify(await group.read()), before, 'bad messages change nothing');
      assert.equal(await unseal('message', JSON.stringify(tampered)), null);

      // Only the organizer gets in, and only from the desk's own pages.
      const ask = (url, options) => group.app.fetch(new Request(url, options));
      for (const page of ['/new', '/connections', '/plan/' + key]) assert.equal((await ask(group.base + page)).status, 403, page);
      const press = headers => ask(group.base + '/do', { method: 'POST', headers, body: new URLSearchParams({ do: 'add-by-hand', name: 'X' }) });
      assert.equal((await press({ origin: group.origin })).status, 403);
      assert.equal((await press({ cookie: group.cookie })).status, 403);
      assert.equal((await press({ cookie: group.cookie, origin: 'https://elsewhere.example' })).status, 403);
      assert.equal((await press({ cookie: host.cookie, origin: group.origin })).status, 403);
      assert.equal(JSON.stringify(await group.read()), before);
      const front = await ask(group.base), entering = await ask(group.base + '/enter/' + group.secret);
      assert(!(await front.text()).includes(group.secret) && !entering.headers.has('set-cookie'), 'looking at a link doesn’t sign anyone in');
      assert.match(front.headers.get('content-security-policy'), /script-src 'self'/);
      const inside = await ask(group.base + '/enter/' + group.secret, { method: 'POST', headers: { origin: group.origin } });
      assert.match(inside.headers.get('set-cookie'), /HttpOnly; SameSite=Lax; Max-Age=\d+; Secure$/);
      assert(!JSON.stringify(await group.read()).includes(group.secret), 'the private link isn’t stored');
      for (const page of ['/d/constructor', '/d/' + group.id + '/plan/constructor', '/i/constructor', '/%E0%A4%A']) assert.equal((await ask(group.origin + page, { headers: { cookie: group.cookie } })).status, 404, page);
    }

    // ── Faults a reviewer reproduced. Each one stays fixed. ──
    async function pair({ app = false, places = 6 } = {}) {
      const world = town(), host = await world.desk('https://one.example', { name: 'Library' });
      const circle = createGroupApp({ name: 'Circle', members: ['Luis', 'Mei'], origin: 'https://app.example', now: world.now });
      world.hosts['https://app.example'] = circle.fetch;
      const group = await world.desk('https://two.example', { name: 'Group', ...(app ? { app: { url: 'https://app.example/plans' } } : {}) });
      circle.trust(group.key);
      world.all = [host, group];
      await meet(host, group);
      return { world, host, group, circle,
        async offer(more = {}) {
          const made = await host.act('offer', { ...saturday, open: 'groups', limit: 'some', capacity: places, to: group.id, ['places-' + group.id]: places, ...more });
          assert.equal(made.status, 303, made.text);
          return { offer: made.to.split('/').at(-1), key: host.id + '/' + made.to.split('/').at(-1) };
        },
        state: async key => (await group.read()).party.heard[key]?.state,
        deliver: envelope => group.app.fetch(new Request(group.base + '/inbox', { method: 'POST', body: envelope })),
        member: async (name, form) => (await circle.fetch(new Request('https://app.example/' + name, form ? { method: 'POST', headers: { origin: 'https://app.example' }, body: new URLSearchParams(form) } : {}))).text()
      };
    }
    {
      // An app that's down for days still hears that a plan is off. Until it does, the organizer isn't told that it knows.
      const { world, host, group, circle, offer } = await pair({ app: true }), plan = await offer();
      await group.act('share', { plan: plan.key });
      world.down.add('https://app.example');
      await host.act('close', plan);
      await world.pass(4 * DAY);
      const page = (await group.get('/plan/' + plan.key)).text;
      assert(page.includes('hasn’t confirmed') && !page.includes('Your app knows') && (await group.get()).text.includes('Your app may still say'));
      world.down.clear();
      await world.pass(DAY / 24);
      assert.equal(circle.plans.get(plan.key).state, 'off');
      assert((await group.get('/plan/' + plan.key)).text.includes('Your app knows it’s off'));
    }
    {
      // An app that missed the start of a plan can still take in the end of it, and show the others.
      const { world, host, group, circle, offer, member } = await pair({ app: true }), plan = await offer();
      world.down.add('https://app.example');
      await group.act('share', { plan: plan.key });
      await host.act('close', plan);
      world.down.clear();
      await world.pass(DAY / 24);
      assert.equal(circle.plans.get(plan.key).state, 'off');
      const other = await offer({ name: 'Garden hour', date: '2027-03-13' });
      await group.act('share', { plan: other.key });
      const page = await member('Luis');
      assert(page.includes('Garden hour') && !page.includes('Quiet art morning'), 'a plan nobody saw has no card');
    }
    {
      // An offer that turns up long after its close stays closed.
      const { world, host, group, offer, state, deliver } = await pair();
      world.down.add(group.origin);
      const plan = await offer({ date: '2027-07-10' }), old = world.wire.find(({ value }) => value.type === 'offer').envelope;
      await host.act('close', plan);
      assert.deepEqual((await host.read()).outbox.map(({ message }) => message.type), ['close'], 'a closed offer is no longer sent');
      world.down.clear();
      await world.pass(DAY / 24);
      assert((await host.get('/hosting/' + plan.offer)).text.includes('Every group knows.'));
      for (const days of [0, 75, 60, 300]) {
        await world.pass(days * DAY);
        await deliver(old);
        assert([undefined, 'closed'].includes(await state(plan.key)), 'reopened after ' + days + ' more days');
      }
      // The same goes for words the organizer hasn't read out yet.
      await host.act('add-by-hand', { name: 'Noticeboard' });
      const board = Object.keys((await host.read()).contacts).find(id => id !== group.id);
      const { offer: spoken } = await offer({ date: '2028-05-13', to: board, limit: 'none' });
      await host.act('close', { offer: spoken });
      const { text } = await host.get();
      assert(!text.includes('Give Noticeboard this offer') && text.includes('Tell Noticeboard it’s off'));
    }
    // Saving fails at each step in turn. Trying again gives one plan that has a page, one invitation and one reply.
    for (const step of [1, 2, 3, 4]) {
      let fuse = Infinity;
      const world = town({ makeStore: () => { const store = memoryStore(); return { ...store, put: async (...entry) => { if (--fuse === 0) throw Error('The power went out'); return store.put(...entry); } }; } });
      const host = await world.desk('https://one.example', { name: 'Pip' }), fail = async job => { fuse = step; await job().catch(() => {}); fuse = Infinity; };
      const plan = { ...saturday, open: 'groups', limit: 'some', capacity: 6, to: host.id, ['places-' + host.id]: 6 };
      await fail(() => host.act('offer', plan));
      if (!Object.keys((await host.read()).party.made).length) await host.act('offer', plan);
      const [[key, { terms }]] = Object.entries((await host.read()).party.made);
      assert.equal((await visit(host, linkIn(terms.facts.checkAt, 's'))).status, 200, 'the status page exists');
      await fail(() => host.act('share', { plan: key }));
      await host.act('share', { plan: key });
      const invite = linkIn((await host.get('/plan/' + key)).text, 'i'), answer = { answer: 'yes', places: 2, way: 'check', once: word() };
      assert.equal((await visit(host, invite)).status, 200, 'the invitation exists');
      await fail(() => visit(host, invite, answer));
      const [again, twice] = [await visit(host, invite, answer), await visit(host, invite, answer)], { party } = await host.read();
      assert(again.status === 303 && again.to === twice.to && party.given[key] === 2 && Object.keys(party.people).length === 1, 'one reply, however often it’s sent');
      assert((await visit(host, host.origin + again.to)).text.includes('You have 2 places'));
    }
    {
      // Someone with the link can't read off how many places have gone, and a private page gives nothing away until it's opened.
      const { group, offer } = await pair(), plan = await offer();
      await group.act('share', { plan: plan.key });
      const invite = linkIn((await group.get('/plan/' + plan.key)).text, 'i'), look = async form => (await visit(group, invite, form)).text.replace(/name="once" value="[^"]+"/, '');
      const probe = { answer: 'yes', places: 20, way: 'check' }, before = [await look(), await look(probe)];
      const mine = group.origin + (await visit(group, invite, { answer: 'yes', places: 3, way: 'check' })).to, peek = async url => (await group.app.fetch(new Request(url))).text();
      const closed = await peek(mine);
      assert(!closed.includes('Quiet art') && closed === await peek(group.origin + '/p/' + 'a'.repeat(24)));
      await visit(group, invite, { answer: 'yes', places: 3, way: 'check' });
      assert.deepEqual([await look(), await look(probe)], before, 'full looks the same as empty');
      await visit(group, mine, { do: 'leave' });
      assert.equal(await peek(mine), closed);
      assert.equal((await visit(group, mine)).status, 404);
    }
    {
      // A group's app counts its own places, and only it does.
      const { world, group, circle, offer, member } = await pair({ app: true, places: 2 }), plan = await offer({ replyBy: '2027-03-04T18:00' });
      await group.act('share', { plan: plan.key });
      const replies = () => circle.plans.get(plan.key).replies, say = (name, count) => member(name, { plan: plan.key, count });
      assert.equal((await group.act('add-person', { plan: plan.key, once: word(), name: 'Sam', contact: 'Text', places: 1 })).status, 422);
      assert.deepEqual((await group.read()).party.people, {}, 'the desk doesn’t promise the app’s places');
      await say('Luis', 2);
      await say('Luis', 0);
      await say('Mei', 1);
      assert.deepEqual(replies(), {}, 'a returned place isn’t offered to anyone else');
      await say('Luis', 2);
      await say('Luis', 1);
      await say('Mei', 1);
      assert.deepEqual(replies(), { Luis: 1 }, 'but it’s still there for the person who had it');
      await say('Luis', 0);
      await world.pass(4 * DAY);
      await say('Luis', 1);
      assert.deepEqual(replies(), {}, 'the time to reply has passed');
      await world.pass(20 * DAY);
      await member('Luis');
      assert.equal(circle.plans.size, 0, 'old plans go');
    }
    {
      // Nobody can move a desk to their own server by handing out its name and key with a different address.
      const { world, host, group, offer, deliver } = await pair();
      for (const address of [host.address.replace('one.example', 'elsewhere.example'), host.address.replace('name=Library', 'name=Museum')]) {
        await assert.rejects(group.app.connect(group.id, address), /doesn’t look like/);
      }
      assert.equal((await group.read()).contacts[host.id].inbox, host.base + '/inbox');
      // Repeats don't pile up, one sender can't fill a desk, and what's left unsent goes when the plan does.
      const plan = await offer(), { keys } = await host.read();
      world.down.add(host.origin);
      const close = offer => seal(keys, 'message', { draft: 'missing-network/draft-0', type: 'close', from: host.id, to: group.id, offer }), once = await close(plan.offer);
      for (let i = 0; i < 8; i++) await deliver(once);
      await world.quiet();
      assert.equal((await group.read()).outbox.length, 1);
      const answers = [];
      for (let i = 0; i < 310; i++) answers.push((await deliver(await close(reference()))).status);
      assert.deepEqual([answers.filter(status => status === 202).length, answers.filter(status => status === 503).length], [299, 11], 'a sender hears that its message wasn’t kept');
      await world.quiet();
      assert.equal(Object.keys((await group.read()).party.heard).length, 300);
      await world.pass(500 * DAY);
      assert.deepEqual([(await group.read()).outbox, (await group.read()).party.heard], [[], {}]);
    }
    {
      // People say yes to a wrong copy, and then the right one turns up. Everyone who asked to be told hears not to travel, and hears again when it closes.
      for (const app of [false, true]) {
        const { world, host, group, circle, offer, state, deliver, member } = await pair({ app });
        world.down.add(group.origin);
        const plan = await offer(), right = world.wire.find(({ value }) => value.type === 'offer').value;
        await deliver(await seal((await host.read()).keys, 'message', { ...right, facts: { ...right.facts, startDate: '2027-03-06T09:00-06:00' } }));
        await group.act('share', { plan: plan.key });
        if (app) await member('Luis', { plan: plan.key, count: 2 });
        const invite = app ? null : linkIn((await group.get('/plan/' + plan.key)).text, 'i');
        const kai = app ? null : group.origin + (await visit(group, invite, { answer: 'yes', places: 1, name: 'Kai N.', way: 'check' })).to;
        if (!app) await visit(group, invite, { answer: 'yes', places: 2, name: 'Dana', way: 'tell', contact: 'Messenger' });
        assert(!(await group.get()).text.includes('Tell Dana'), 'nobody is told while nothing is wrong');
        world.down.clear();
        await world.pass(DAY / 24);
        assert.equal(await state(plan.key), 'check');
        assert((await host.get('/hosting/' + plan.offer)).text.includes('close this plan and offer it again'), 'the host knows what to do');
        if (app) {
          assert(circle.notices.Luis.at(-1).includes('Please don’t travel yet') && !circle.notices.Mei.some(text => text.includes('travel')), 'only people who were coming are told');
        } else {
          for (const page of ['', '/plan/' + plan.key]) {
            const { text } = await group.get(page), words = text.match(/<textarea id="tell-[^>]*>([^<]*)/)[1];
            assert(text.includes('Tell Dana not to travel yet') && text.includes('Messenger') && !text.includes('Tell Kai'), 'the organizer has someone to tell');
            assert(words.includes('Quiet art morning') && !/9 a\.m\.|10 a\.m\./.test(words), 'a time that may be wrong isn’t repeated');
          }
          const { text } = await visit(group, kai);
          assert(text.includes('Please don’t travel') && !text.includes('says it’s on'), 'a paused plan doesn’t promise to come back');
          const [person] = Object.entries((await group.read()).party.people).find(([, { note }]) => note === 'Dana'), press = () => group.act('told', { person, plan: plan.key, kind: 'pause' });
          await press();
          assert(!(await group.get()).text.includes('Tell Dana'));
          await host.act('close', plan);
          // Pressing the old button again, from a page left open, doesn’t count as telling Dana that it’s off.
          await press();
          assert((await group.get()).text.includes('Tell Dana that Quiet art morning is off'));
          await group.act('told', { person, plan: plan.key, kind: 'correction' });
          assert(!(await group.get()).text.includes('Tell Dana'));
        }
        for (const { url, value } of world.wire) for (const secret of ['Dana', 'Kai N.', 'Messenger', 'Luis']) assert(!JSON.stringify(value).includes(secret), secret + ' crossed to ' + url);
      }
    }
    {
      // A full desk says so. The host sees that nobody has confirmed, and the plan arrives once there’s room.
      const { world, host, group, offer, state, deliver } = await pair(), { keys } = await host.read();
      for (let i = 0; i < 300; i++) await deliver(await seal(keys, 'message', { draft: 'missing-network/draft-0', type: 'question', from: host.id, to: group.id, question: reference(), text: 'Is anyone free?' }));
      // A question it already has isn't refused, or its sender would keep trying for nothing.
      const [{ question, text }] = Object.values((await group.read()).party.questions), ask = question => seal(keys, 'message', { draft: 'missing-network/draft-0', type: 'question', from: host.id, to: group.id, question, text });
      assert.deepEqual([(await deliver(await ask(question))).status, (await deliver(await ask(reference()))).status], [202, 503]);
      const plan = await offer({ date: '2027-06-12' });
      assert.equal(await state(plan.key), undefined);
      assert((await host.get('/hosting/' + plan.offer)).text.includes('Not confirmed. They may not have it.'));
      assert.equal((await host.read()).outbox.length, 1, 'it’s still waiting to be sent');
      await world.pass(61 * DAY);
      assert.equal(await state(plan.key), 'open', 'it arrives once old questions have gone');
      assert((await host.get('/hosting/' + plan.offer)).text.includes('read it back correctly'));
    }
  } finally {
    files.forEach(store => store.close());
    rmSync(folder, { recursive: true });
  }

  // Times keep the place's own clock, and a time that the clocks skip is refused.
  assert.equal(withOffset('2027-03-06T10:00', 'America/Chicago'), '2027-03-06T10:00-06:00');
  assert.equal(withOffset('2027-07-06T10:00', 'America/Chicago'), '2027-07-06T10:00-05:00');
  assert.equal(withOffset('2027-03-14T02:30', 'America/Chicago'), null);
  assert.equal(withOffset('2027-03-14T03:00', 'America/Chicago'), '2027-03-14T03:00-05:00');
  assert.equal(withOffset('2027-07-06T10:00', 'Asia/Kolkata'), '2027-07-06T10:00+05:30');
  assert.equal(withOffset('2027-07-06T10:00', 'UTC'), '2027-07-06T10:00+00:00');
  for (let i = 0; i < 200; i++) assert.match(reference(), /^[a-z2-9]{4}-[a-z2-9]{4}$/);
  assert.equal(readAddress('https://x.example/d/abc'), null);
  assert.equal(readAddress('javascript:alert(1)'), null);
  {
    // An address whose key was swapped on the way is refused.
    const world = town(), host = await world.desk('https://one.example', { name: 'Library' }), other = await makeKeys(), inbox = 'https://two.example/d/' + await idFor('Group', (await makeKeys()).key);
    const swapped = inbox + '#' + new URLSearchParams({ key: other.key, name: 'Group', sig: await signAddress(other, inbox + '/inbox', 'Group') });
    await assert.rejects(host.app.connect(host.id, swapped), /doesn’t look like/);
  }

  // The server won't be talked into reaching a private network.
  for (const address of ['127.0.0.1', '10.1.2.3', '172.16.0.1', '192.168.1.1', '169.254.169.254', '100.64.0.1', '0.0.0.0', '255.255.255.255', '::1', '::', 'fe80::1', 'fd00::1', '::ffff:127.0.0.1', '64:ff9b::7f00:1', '2002:7f00:1::', '2001:db8::1', 'nonsense']) assert(!isPublic(address), address);
  for (const address of ['8.8.8.8', '1.1.1.1', '2606:4700:4700::1111']) assert(isPublic(address), address);
  for (const url of ['http://desk.example/', 'https://127.0.0.1/', 'https://[::1]/', 'https://[::ffff:10.0.0.1]/', 'https://2130706433/', 'https://0x7f.1/', 'ftp://desk.example/']) assert(!mayReach(url), url);
  assert(mayReach('https://desk.example/') && mayReach('https://1.1.1.1/'));
  // A name that leads home is caught when it's looked up. Something is listening, so only the check can stop it.
  let reached = 0;
  const trap = require('node:net').createServer(socket => { reached++; socket.destroy(); });
  await new Promise(resolve => trap.listen(0, 'localhost', resolve));
  const { port } = trap.address();
  assert.equal(await createPost()('https://localhost:' + port + '/', '{}'), false);
  assert.equal(reached, 0, 'nothing connects to a private address');
  await createPost({ allowLocal: true })('https://localhost:' + port + '/', '{}');
  assert.equal(reached, 1, 'the trap works');
  await new Promise(resolve => trap.close(resolve));

  // The demo, over real connections.
  const demo = await startDemo({ port: 4800 + process.pid % 1000 * 5, zone: 'America/Chicago' });
  try {
    const origin = new URL(demo.library.address).origin, cookie = 'desk-' + demo.library.id.slice(-12) + '=' + demo.library.secret;
    const post = (base, form) => fetch(base, { method: 'POST', redirect: 'manual', headers: { cookie, origin }, body: new URLSearchParams(form) });
    const next = new Date(Date.now() + 7 * DAY).toISOString().slice(0, 10);
    const offered = await post(origin + '/d/' + demo.library.id + '/do', [...Object.entries({ do: 'offer', ...saturday, date: next, open: 'anyone', limit: 'none' }), ...[demo.parents.id, demo.cedar.id].map(id => ['to', id])]);
    assert.equal(offered.status, 303, await offered.text());
    for (let i = 0; i < 100 && demo.crossed.length < 4; i++) await new Promise(resolve => setTimeout(resolve, 20));
    assert.deepEqual(demo.crossed.map(({ ok, value }) => ok && value.type).sort(), ['offer', 'offer', 'receipt', 'receipt']);
    for (const page of ['/', '/group', '/crossed', '/style.css', '/copy.js', '/icon.svg']) assert.equal((await fetch(demo.url + page)).status, 200, page);
    assert((await (await fetch(demo.url + '/crossed')).text()).includes('Riverbend Parents to Riverbend Library: receipt'));
    assert.equal((await post(origin + '/start', { name: 'x'.repeat(70000) })).status, 413);
    // Nothing leaves the demo, even if someone adds a desk that's somewhere else.
    assert.equal((await post(origin + '/start', { name: 'Someone' })).status, 404);
    let visits = 0;
    const outside = require('node:http').createServer((request, response) => { visits++; response.end(); });
    await new Promise(resolve => outside.listen(0, 'localhost', resolve));
    try {
      const far = await createApp({ store: memoryStore(), origin: 'http://localhost:' + outside.address().port }).createDesk({ name: 'Far away' });
      await demo.library.app.connect(demo.library.id, far.address);
      await post(origin + '/d/' + demo.library.id + '/do', { do: 'offer', ...saturday, name: 'Far', date: next, start: '14:00', end: '15:00', open: 'anyone', limit: 'none', to: far.id });
      for (let i = 0; i < 100 && !demo.crossed.some(({ ok }) => !ok); i++) await new Promise(resolve => setTimeout(resolve, 20));
      assert(demo.crossed.some(({ ok, value }) => !ok && value.to === far.id) && visits === 0);
    } finally { await new Promise(resolve => outside.close(resolve)); }
  } finally { await demo.stop(); }

  // Pages must never show a stray value.
  for (const { read, get } of [full.library, full.parents, full.cedar]) {
    await read();
    for (const page of ['', '/new', '/connections']) {
      const { text } = await get(page);
      assert(!/\b(undefined|null|NaN|\[object)\b/.test(text.replace(/<[^>]*>/g, ' ')), page);
      assert(!/(\ssrc|<link[^>]*href)="(?!\/)/.test(text), page + ' loads something from elsewhere');
    }
  }
  assert(!/https?:/.test(readFileSync(path.join(__dirname, '../example/style.css'), 'utf8')), 'pages load nothing from elsewhere');
  console.log('Example app passed: a full Saturday between three servers, private answers changed, and forged, late and simultaneous messages');
}
main().catch(error => { console.error(error); process.exit(1); });
