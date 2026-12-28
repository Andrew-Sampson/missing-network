// Do the Draft 0 rules agree with each other? Run the fictional cases, then try to break them.
// Passing shows one model is consistent. It says nothing about interoperability, privacy in practice or need.
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const path = require('node:path');
const folder = process.env.DRAFT_0 || path.join(__dirname, '../protocol');
const model = require(path.join(folder, 'model.js'));
const book = JSON.parse(readFileSync(path.join(folder, 'cases.json'), 'utf8'));
const { isValid, asText, asInvitation, when, wasInvited, start, play, run } = model;

const find = id => book.cases.find(kase => kase.id === id);
const names = Object.fromEntries(Object.entries(book.parties).map(([id, { name }]) => [id, name]));
const messages = world => world.crossed.map(({ message }) => message);
const mapValues = (object, value) => Object.fromEntries(Object.entries(object)
  .map(([key, item]) => [key, value(item, key)]).filter(([, item]) => item !== undefined));
const orNothing = object => Object.keys(object).length ? object : undefined;
const promised = ({ people }, key) => Object.values(people).reduce((sum, { about }) => sum + (about[key]?.places || 0), 0);
const secretsOf = kase => Object.values(kase.people).flatMap(people => Object.entries(people).flatMap(([name, { note }]) => [name, note]));
const has = (object, key) => Object.prototype.hasOwnProperty.call(object, key);
const byKey = object => Object.entries(object).sort(([a], [b]) => a < b ? -1 : 1);

function outcome({ parties, crossed }) {
  return {
    crossed: crossed.map(({ message }) => message.type),
    offers: mapValues(parties, ({ heard }) => orNothing(mapValues(heard, ({ state }) => state))),
    places: mapValues(parties, party => orNothing(mapValues(party.heard, (_, key) => promised(party, key)))),
    told: mapValues(parties, ({ notices }) => {
      const told = {};
      for (const { person, kind, key, state } of notices) if (state === 'handed off') (told[person] ??= []).push(kind + ' ' + key);
      return orNothing(told);
    })
  };
}

// These have to hold after every step of every story.
function checkStep(before, world, step, secrets) {
  for (const { message, copied } of world.crossed.slice(before.crossed.length)) {
    assert(isValid(message), 'invalid message ' + JSON.stringify(message));
    const text = JSON.stringify(message) + asText(message, names);
    for (const secret of secrets) assert(!text.includes(secret), 'a message reveals ' + secret);
    if (message.type === 'offer' && !copied && step.do === 'offer') {
      for (const { offer, state, terms, sent } of Object.values(before.parties[message.from].made)) {
        const overlaps = Date.parse(terms.facts.startDate) < Date.parse(message.facts.endDate) &&
          Date.parse(message.facts.startDate) < Date.parse(terms.facts.endDate);
        const settled = state === 'closed' && Object.values(sent).every(({ close }) => close !== 'unknown');
        assert(!overlaps || settled || step.apart?.includes(offer), 'a new offer went out before the last one was settled');
        assert(!overlaps || settled || terms.facts.location !== message.facts.location, 'two plans in one place at one time');
      }
    }
  }
  for (const [id, party] of Object.entries(world.parties)) {
    const earlier = before.parties[id];
    party.notices.forEach(({ person, kind, key, state }, i) => {
      if (state !== 'handed off' || earlier.notices[i]?.state === state) return;
      const { about, wants } = party.people[person];
      assert(wants.includes({ invitation: 'invitations', correction: 'corrections', reminder: 'reminders' }[kind]), 'an unwanted ' + kind);
      assert(kind === 'correction' || party.heard[key].state === 'open', kind + ' for a plan that isn’t open');
      assert(kind !== 'correction' || wasInvited(party, person, key), 'a correction to an unseen invitation');
      assert(kind !== 'correction' || about[key].reply === 'ended' || wants.includes('invitations'), 'a correction about a place they never had');
      assert(kind !== 'reminder' || about[key].reply === 'yes', 'a reminder without a booking');
    });
    for (const [key, { state, terms }] of Object.entries(party.heard)) {
      if (earlier.heard[key]?.state === 'closed') assert.equal(state, 'closed', 'a closed plan reopened');
      if (state === 'closed') assert.equal(promised(party, key), 0, 'a closed plan still holds places');
      if (state === 'open' && terms) assert(promised(party, key) <= (terms.places ?? 0), 'too many places promised');
    }
    for (const [name, { about, wants, checksFirst }] of Object.entries(party.people)) {
      for (const [key, { reply, places }] of Object.entries(about)) {
        const last = earlier.people[name].about[key]?.reply, limited = has(party.heard[key].terms || {}, 'places');
        assert(Number.isInteger(places) && places >= (reply === 'yes' && limited ? 1 : 0), places + ' is not a number of places');
        if (last === 'no') assert.equal(reply, 'no', 'a withdrawal was undone');
        if (reply === 'ended' && wants.includes('corrections')) {
          assert(party.notices.some(notice => notice.person === name && notice.key === key && notice.kind === 'correction' && notice.state !== 'stopped'),
            'someone who had a place was forgotten');
        }
        if (reply !== 'yes' || last === 'yes') continue;
        assert(wasInvited(party, name, key), 'a booking without an invitation');
        assert(wants.includes('corrections') || checksFirst, 'a booking with no way to hear about changes');
      }
    }
    // Nobody can work from an offer that the host didn't make, and "received" has to mean the right one.
    for (const [key, { terms, sent }] of Object.entries(party.made)) {
      for (const [relay, { offer, places }] of Object.entries(sent)) {
        const held = world.parties[relay].heard[key];
        if (held?.state === 'open') assert.deepEqual(held.terms, places === null ? terms : { ...terms, places }, 'working from a bad copy');
        if (offer === 'received') assert(held, 'a receipt for nothing');
      }
    }
  }
}
function checkCapacity(world, capacities) {
  for (const [key, capacity] of Object.entries(capacities)) {
    const total = Object.values(world.parties).reduce((sum, party) => sum + promised(party, key), 0);
    assert(total <= capacity, total + ' places promised in a room for ' + capacity);
  }
}
// Tell a story one step at a time, checking as we go.
function tell(kase, { offers = book.offers } = {}) {
  const secrets = secretsOf(kase), capacities = {};
  let world = start({ ...book, offers }, kase);
  for (const step of kase.steps) {
    const next = play(world, step);
    const key = step.at + '/' + step.offer;
    if (step.do === 'offer' && step.capacity !== undefined && next.parties[step.at].made[key] && !world.parties[step.at].made[key]) {
      capacities[key] = step.capacity;
    }
    checkStep(world, next, step, secrets);
    checkCapacity(next, capacities);
    world = next;
  }
  return world;
}

// Every way a person could have answered differently, for each case.
function privateChanges(kase) {
  const changes = [], edit = (index, replacement) =>
    changes.push([kase.steps[index].at, { ...kase, steps: [...kase.steps.slice(0, index), ...replacement, ...kase.steps.slice(index + 1)] }]);
  kase.steps.forEach((step, index) => {
    if (['reply', 'withdraw', 'choose'].includes(step.do)) edit(index, []);
    if (step.do !== 'reply') return;
    edit(index, [{ ...step, answer: step.answer === 'yes' ? 'no' : 'yes' }]);
    edit(index, [{ ...step, places: (step.places || 1) + 1 }]);
    edit(index, [step, { ...step, do: 'withdraw' }]);
  });
  for (const [party, people] of Object.entries(kase.people)) {
    for (const [name, { wants }] of Object.entries(people)) {
      for (const want of wants) {
        const changed = structuredClone(kase);
        changed.people[party][name].wants = wants.filter(item => item !== want);
        changes.push([party, changed]);
      }
    }
  }
  return changes;
}
const everyoneElse = (world, id) => JSON.stringify(Object.entries(world.parties).filter(([other]) => other !== id));

function* orders(items) {
  if (items.length < 2) return yield items;
  for (let i = 0; i < items.length; i++) {
    for (const rest of orders([...items.slice(0, i), ...items.slice(i + 1)])) yield [items[i], ...rest];
  }
}
// What a party ends up believing about offers, given these messages in this order.
function beliefs(party, order) {
  for (const message of order) ({ party } = model.receive(party, message));
  return JSON.stringify([byKey(party.heard).map(([key, { state, terms }]) => [key, state, state === 'open' && terms]), byKey(party.made)]);
}
function unanswered(party) {
  const copy = structuredClone(party);
  for (const { sent } of Object.values(copy.made)) {
    for (const record of Object.values(sent)) Object.assign(record, { offer: 'unknown', close: record.close && 'unknown', declined: false });
  }
  return { ...copy, heard: {}, notices: [], given: {}, people: {} };
}

const seen = new Set();
let changed = 0, shuffled = 0;
for (const kase of book.cases) {
  const step = check => { try { check(); } catch (error) { error.message = kase.id + '. ' + error.message; throw error; } };
  let world, wire;
  step(() => {
    world = tell(kase);
    wire = JSON.stringify(messages(world));
    messages(world).forEach(({ type }) => seen.add(type));
    const { receipts = {}, ...expected } = kase.expect;
    assert.deepEqual(outcome(world), expected);
    for (const [offer, groups] of Object.entries(receipts)) {
      assert.deepEqual(mapValues(world.parties.library.made['library/' + offer].sent, ({ offer, close }) => [offer, close]), groups);
    }
  });

  // Only a permitted question may reflect one person's wishes. Nothing else they decide reaches another party.
  step(() => {
    for (const [party, variant] of privateChanges(kase)) {
      const other = tell(variant);
      assert.equal(JSON.stringify(messages(other)), wire, 'a private choice changed a message');
      assert.equal(everyoneElse(other, party), everyoneElse(world, party), 'a private choice was visible elsewhere');
      // Some edits have no effect, such as taking away a second yes. Count the rest.
      changed += JSON.stringify(other.parties[party]) !== JSON.stringify(world.parties[party]);
    }
  });

  // Every order, with each message repeated straight away or all of them repeated at the end.
  step(() => {
    for (const party of Object.values(world.parties)) {
      const received = world.crossed.filter(({ message, arrived }) => arrived && message.to === party.id).map(({ message }) => message);
      if (received.length < 2) continue;
      const results = new Set();
      for (const order of orders(received)) {
        results.add(beliefs(unanswered(party), [...order, ...order]));
        results.add(beliefs(unanswered(party), order.flatMap(message => [message, message])));
        shuffled++;
      }
      assert.equal(results.size, 1, party.id + ' depends on the order messages arrive');
    }
  });

  // Swap software for a person who passes invitations on before anyone answers. Outside, nothing should change.
  step(() => {
    const steps = kase.steps.flatMap(step => step.do === 'invite' && book.parties[step.at].reach === 'tool' ? [step, { at: step.at, do: 'pass-on' }] : [step]);
    const swapped = run(book, { ...kase, steps }, { swap: true });
    assert.equal(JSON.stringify(messages(swapped)), wire, 'the connector changed a message');
    assert.deepEqual([outcome(swapped).offers, outcome(swapped).places], [outcome(world).offers, outcome(world).places]);
  });
}
assert.deepEqual([...seen].sort(), ['close', 'decline', 'offer', 'question', 'receipt'], 'every message type is used');

// Random stories with lost, repeated and miscopied messages. The seed is fixed, so a failure can be repeated.
function random(seed) {
  return () => {
    seed = seed + 0x6D2B79F5 | 0;
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
const offers = { ...book.offers };
offers.evening = { ...offers.green, facts: { ...offers.green.facts, startDate: '2027-03-06T18:00-06:00', endDate: '2027-03-06T19:00-06:00' } };
const everyWant = ['invitations', 'corrections', 'reminders'];
const members = { 'group-a': ['Dana', 'Theo'], 'group-b': ['Luis', 'Priya'], noticeboard: ['Rosa'] };
function invent(next) {
  const pick = items => items[Math.floor(next() * items.length)], some = items => items.filter(() => next() < 0.65);
  const people = mapValues(members, group => Object.fromEntries(group.map(name =>
    [name, { note: 'Private to ' + name, wants: some(everyWant), checksFirst: next() < 0.3 }])));
  const announce = offer => {
    const to = some(offers[offer].openTo.kind === 'anyone' ? Object.keys(members) : offers[offer].openTo.groups), dropIn = next() < 0.2;
    const limits = to.map(() => dropIn ? null : 1 + Math.floor(next() * 4)), total = limits.reduce((sum, places) => sum + places, 0);
    return { at: 'library', do: 'offer', offer, to: Object.fromEntries(to.map((id, i) => [id, limits[i]])),
      ...(dropIn ? {} : { capacity: total + pick([-1, 0, 0, 2]) }), lost: to.filter(() => next() < 0.2), apart: next() < 0.15 ? Object.keys(offers) : [] };
  };
  // Begin sensibly, then let anything happen in any order.
  const first = pick(['blue', 'green', 'open-green']), steps = [announce(first)];
  for (const at of Object.keys(members)) {
    steps.push({ at, do: 'invite', offer: first, people: members[at] });
    if (next() < 0.8) steps.push({ at, do: 'pass-on' });
    steps.push({ at, do: 'reply', offer: first, person: pick(members[at]), answer: pick(['yes', 'yes', 'yes', 'no']) });
    if (next() < 0.6) steps.push({ at, do: 'remind', offer: first });
    if (next() < 0.3) steps.push({ at, do: 'send-reminders' });
  }
  while (steps.length < 32) {
    const at = pick(Object.keys(members)), offer = pick([first, first, 'blue', 'green', 'open-green', 'evening']), person = pick(members[at]);
    steps.push(pick([
      announce(offer), announce(offer),
      { at: 'library', do: 'close', offer, lost: Object.keys(members).filter(() => next() < 0.3) },
      { at: 'library', do: 'close', offer: first, lost: Object.keys(members).filter(() => next() < 0.3) },
      { do: 'repeat', type: pick(['offer', 'close']), offer, to: at },
      { do: 'repeat', type: 'receipt', offer, to: 'library' },
      { do: 'miscopy', offer, to: at, facts: { startDate: '2027-03-06T09:30-06:00' } },
      { at, do: 'invite', offer, people: members[at] }, { at, do: 'pass-on' }, { at, do: 'pass-on' },
      { at, do: 'reply', offer, person, answer: 'yes', places: pick([1, 2, 3, 0, -2, 1.5]) },
      { at, do: 'reply', offer, person, answer: 'yes' }, { at, do: 'reply', offer, person, answer: pick(['no', 'maybe']) },
      { at, do: 'withdraw', offer, person }, { at, do: 'choose', person, wants: some(everyWant) },
      { at, do: 'remind', offer }, { at, do: 'send-reminders' }, { at, do: 'send-reminders' }, { at, do: 'decline', offer }
    ]));
  }
  return { people, steps };
}
const stories = 1500, reached = { booked: 0, closed: 0, paused: 0, corrected: 0, reminded: 0, waited: 0, overlapped: 0 };
for (let seed = 1; seed <= stories; seed++) {
  const next = random(seed), story = invent(next);
  try {
    const world = tell(story, { offers }), relays = Object.keys(members).map(id => world.parties[id]);
    reached.booked += relays.some(({ given }) => Object.keys(given).length);
    reached.closed += relays.some(({ heard }) => Object.values(heard).some(({ state }) => state === 'closed'));
    reached.paused += relays.some(({ heard }) => Object.values(heard).some(({ state }) => state === 'check'));
    reached.corrected += relays.some(({ notices }) => notices.some(({ kind, state }) => kind === 'correction' && state === 'handed off'));
    reached.reminded += relays.some(({ notices }) => notices.some(({ kind, state }) => kind === 'reminder' && state === 'handed off'));
    reached.waited += world.parties.library.log.some(line => line.includes('Reach them'));
    reached.overlapped += Object.values(world.parties.library.made).some(({ offer, terms }) => model.clashes(world.parties.library, terms.facts).some(other => other.offer !== offer));

    // Change everything the members of one group decided.
    const group = Object.keys(members)[seed % 3], other = structuredClone(story);
    for (const person of Object.values(other.people[group])) Object.assign(person, { wants: everyWant.filter(() => next() < 0.5), checksFirst: next() < 0.5 });
    other.steps = other.steps.map(step => step.at === group && ['reply', 'withdraw', 'choose'].includes(step.do)
      ? { at: group, do: 'reply', offer: step.offer || 'green', person: step.person, answer: next() < 0.5 ? 'yes' : 'no' } : step);
    const changedWorld = tell(other, { offers });
    assert.deepEqual(messages(changedWorld), messages(world), 'a private choice changed a message');
    assert.equal(everyoneElse(changedWorld, group), everyoneElse(world, group), 'a private choice was visible elsewhere');

    for (const party of relays) {
      const received = world.crossed.filter(({ message, arrived }) => arrived && message.to === party.id).map(({ message }) => message);
      const shuffle = () => received.map(message => [next(), message]).sort(([a], [b]) => a - b).map(([, message]) => message);
      assert.equal(beliefs(unanswered(party), shuffle()), beliefs(unanswered(party), shuffle()), 'order matters');
    }
  } catch (error) { error.message = 'Story ' + seed + '. ' + error.message; throw error; }
}
for (const [event, count] of Object.entries(reached)) assert(count > stories / 20, 'too few stories were ' + event + ' (' + count + ')');

// Counterexamples from review, kept so they stay fixed.
const from = (id, count, ...more) => ({ ...find(id), steps: [...find(id).steps.slice(0, count), ...more] });
let world = tell(from('room-changes', 7, { at: 'group-b', do: 'remind', offer: 'blue' }, { at: 'group-b', do: 'send-reminders' }));
assert(!world.parties['group-b'].notices.some(({ kind }) => kind === 'reminder'), 'a reminder followed a cancellation');
world = tell(from('room-changes', 0, { ...find('room-changes').steps[0], to: { 'group-a': null, 'group-b': 1 }, capacity: 1 }));
assert.equal(world.crossed.length, 0, 'an unlimited group in a room for one');
world = tell(from('which-is-current', 0, { ...find('which-is-current').steps[0], lost: ['group-a'] }, find('which-is-current').steps[2]));
assert.equal(world.parties.library.made['library/green'].sent['group-a'].offer, 'differs', 'a bad copy counted as receipt');
world = tell(from('reminder-waiting', 5, find('reminder-waiting').steps[2]));
assert.equal(promised(world.parties['group-b'], 'library/green'), 0, 'an old yes undid a withdrawal');
world = tell(from('last-place', 4, { ...find('last-place').steps[5], answer: 'maybe' }));
assert.equal(promised(world.parties['group-b'], 'library/blue'), 0, 'a maybe counted as a yes');

// Skipping the close would turn a private plan into a public one.
const opened = find('opened-to-everyone');
world = tell(from('opened-to-everyone', 4, opened.steps[5]));
assert.equal(world.parties['group-a'].heard['library/open-green'], undefined, 'a private plan was opened while people still had places');
// When two plans overlap, the host has to say that nobody could mix them up. Saying so about one room does nothing.
{
  const [offerBlue, ...rest] = find('cannot-reach').steps, closeLost = rest.at(-2), green = { ...offerBlue, offer: 'green' };
  const renamed = { ...book.offers, alias: { ...book.offers.blue, facts: { ...book.offers.blue.facts, location: 'The side room' } }, again: book.offers.blue };
  assert(closeLost.do === 'close' && closeLost.lost.length);
  for (const [why, steps, offer, more, goes] of [
    ['another name for the room', [offerBlue], 'alias', {}, false], ['another room, not checked', [offerBlue], 'green', {}, false],
    ['another room, checked', [offerBlue], 'green', { apart: ['blue'] }, true], ['a different plan was checked', [offerBlue], 'green', { apart: ['outing'] }, false],
    ['a name that contains another', [offerBlue], 'green', { apart: 'blue-room' }, false],
    ['the same room, whatever they say', [offerBlue], 'again', { apart: ['blue'] }, false],
    ['a silent group, not checked', [offerBlue, closeLost], 'green', {}, false], ['a silent group, checked', [offerBlue, closeLost], 'green', { apart: ['blue'] }, true],
    ['a silent group and the same room', [offerBlue, closeLost], 'again', { apart: ['blue'] }, false], ['everyone knows', [offerBlue, { ...closeLost, lost: [] }], 'again', {}, true]
  ]) {
    const { parties } = tell({ ...find('cannot-reach'), steps: [...steps, { ...green, offer, ...more }] }, { offers: renamed });
    assert.equal(has(parties.library.made, 'library/' + offer), goes, why);
    // Going ahead somewhere else doesn't settle the first plan.
    if (goes && steps.includes(closeLost)) assert.equal(parties.library.made['library/blue'].sent['group-b'].close, 'unknown', why);
  }
}
// A place that has gone still has to be mentioned after someone changes what they receive.
const choose = wants => ({ at: 'group-a', do: 'choose', person: 'Dana', wants }), passOn = { at: 'group-a', do: 'pass-on' };
const corrections = ({ parties }, id, name) => parties[id].notices.filter(({ person, kind, state }) => person === name && kind === 'correction' && state === 'handed off').length;
world = tell(from('opened-to-everyone', 5, choose([]), passOn));
assert.equal(corrections(world, 'group-a', 'Dana'), 0);
assert.match(world.parties['group-a'].log.at(-1), /no agreed way to tell Dana/);
world = tell(from('opened-to-everyone', 5, choose([]), choose(['corrections']), passOn, choose([]), choose(['corrections']), passOn));
assert.equal(corrections(world, 'group-a', 'Dana'), 1, 'one correction, however often they change their mind');
world = tell(from('last-place', 7, { at: 'group-b', do: 'choose', person: 'Priya', wants: ['corrections'] }, { at: 'library', do: 'close', offer: 'blue' }));
assert.deepEqual([corrections(world, 'group-b', 'Luis'), corrections(world, 'group-b', 'Priya')], [1, 0]);
// If only a bad copy arrives, nobody is invited on its terms.
const current = find('which-is-current');
world = tell(from('which-is-current', 0, { ...current.steps[0], lost: ['group-a'] }, current.steps[2], current.steps[1], passOn));
assert.equal(world.parties['group-a'].heard['library/green'].state, 'check');
assert.equal(world.parties['group-a'].notices.length, 0, 'an invitation from a bad copy');
// Pausing isn't declining, even when the copy leaves the group out.
world = tell(from('opened-to-everyone', 4));
const excluded = { ...messages(world)[0], openTo: { kind: 'groups', groups: ['group-b'] } };
assert.deepEqual(model.receive(world.parties['group-a'], excluded).send.map(({ type }) => type), ['receipt']);

// Permission covers approved words, one recipient and one use.
const question = find('only-a-question'), asked = question.steps[0];
world = tell({ ...question, steps: [asked, { ...asked, text: 'Luis needs privacy' }, { ...asked, question: 'another', to: 'group-a', text: 'Luis needs privacy' }] });
assert.equal(world.crossed.length, 1, 'one permission was used more than once');
assert.equal(messages(world)[0].text, question.people['group-b'].Luis.mayAsk[0].text);
world = tell({ ...question, steps: [{ at: 'group-b', do: 'take-back', person: 'Luis', question: asked.question }, asked] });
assert.equal(world.crossed.length, 0, 'a withdrawn question was sent');
// Editing the original request afterwards changes nothing, and a blank question goes nowhere.
const people = structuredClone(question.people['group-b']), groupB = model.createParty({ ...book.parties['group-b'], id: 'group-b', people });
people.Luis.mayAsk[0].text = 'Luis needs privacy';
assert.equal(model.act(groupB, asked).send[0].text, question.people['group-b'].Luis.mayAsk[0].text);
const blank = model.createParty({ ...book.parties['group-b'], id: 'group-b', people: { Luis: { mayAsk: [{ question: asked.question, to: 'library', text: '   ' }] } } });
assert.equal(model.act(blank, asked).send.length, 0, 'a blank question was sent');
// Nobody else can answer it.
let party = tell({ ...question, steps: [asked] }).parties['group-b'];
({ party } = model.receive(party, { draft: model.DRAFT, type: 'decline', from: 'group-a', to: 'group-b', question: asked.question }));
assert.equal(party.questions['group-b/' + asked.question].state, 'waiting');

// Without corrections, a booking needs another agreed way to find out. Losing it later has to be noticed.
const quiet = structuredClone(find('corrections-only'));
quiet.people['group-b'].Luis.wants = ['invitations'];
assert.equal(promised(tell({ ...quiet, steps: quiet.steps.slice(0, 3) }).parties['group-b'], 'library/blue'), 0);
quiet.people['group-b'].Luis.checksFirst = true;
assert.equal(promised(tell({ ...quiet, steps: quiet.steps.slice(0, 3) }).parties['group-b'], 'library/blue'), 1);
world = tell(from('corrections-only', 3, { at: 'group-b', do: 'choose', person: 'Luis', wants: [] }));
assert.match(world.parties['group-b'].log.at(-1), /no way to hear/);

// Another party can't close the library's offer by reusing its reference.
const group = model.createParty({ ...book.parties['group-a'], id: 'group-a' });
const offer = messages(run(book, find('late-yes')))[0];
({ party } = model.receive(group, offer));
({ party } = model.receive(party, { draft: model.DRAFT, type: 'close', from: 'group-b', to: 'group-a', offer: offer.offer }));
assert.equal(party.heard['library/' + offer.offer].state, 'open');
// A copy with a different audience is still a different copy.
({ party } = model.receive(party, { ...offer, openTo: { kind: 'groups', groups: ['group-b'] } }));
assert.equal(party.heard['library/' + offer.offer].state, 'check');

// Messages that don't follow the draft leave no trace beyond a note.
const { facts } = offer, receipt = messages(run(book, find('late-yes')))[1];
assert(isValid(offer) && isValid(receipt));
const bad = [
  { attending: 4 }, { requestedBy: 'Dana' }, { constructor: 'Dana' }, { type: 'invite' }, { draft: 'draft-1' }, { from: undefined }, { to: 7 },
  { offer: { attending: 'Dana' } }, { offer: 'Two Words' }, { places: -1 }, { places: 1.5 }, { places: '3' }, { facts: null }, { openTo: null },
  { openTo: { kind: 'anyone', names: ['Dana'] } }, { openTo: { kind: 'groups', groups: [] } }, { openTo: { kind: 'groups', groups: ['group-a', 'group-a'] } },
  { facts: { ...facts, attendee: 'Dana' } }, { facts: { ...facts, checkAt: '   ' } }, { facts: { ...facts, name: 'Painting\nReference: other' } },
  { facts: { ...facts, startDate: '2027-13-45T27:80+92:61' } }, { facts: { ...facts, startDate: '2027-02-30T10:00-06:00', endDate: '2027-03-02T11:00-06:00' } },
  { facts: { ...facts, endDate: facts.startDate } }, { facts: { ...facts, startDate: '2027-03-06T10:00:30-06:00' } }, { facts: { ...facts, cost: undefined } }
].map(change => JSON.parse(JSON.stringify({ ...offer, ...change })));
bad.push(...[{ of: 'places' }, { of: 'close' }, { readBack: undefined }, { readBack: { ...receipt.readBack, coming: 2 } }]
  .map(change => JSON.parse(JSON.stringify({ ...receipt, to: 'group-a', ...change }))));
bad.push({ draft: model.DRAFT, type: 'decline', from: 'library', to: 'group-a', offer: 'blue', question: 'quiet-room' },
  { draft: model.DRAFT, type: 'decline', from: 'library', to: 'group-a' }, null, 'close', []);
for (const message of bad) {
  assert(!isValid(message), 'accepted ' + JSON.stringify(message));
  const { party, send } = model.receive(group, message);
  assert.deepEqual([{ ...party, log: [] }, send, party.log.length], [group, [], 1]);
}

// A host can't edit an offer, overfill a room or send it to a group it left out.
const library = model.createParty({ ...book.parties.library, id: 'library' });
const make = (host, step) => model.act(host, { do: 'offer', offer: 'blue', terms: structuredClone(book.offers.blue), to: { 'group-a': 3, 'group-b': 3 }, ...step });
const made = make(library, {});
assert.equal(made.send.length, 2);
assert.equal(make(made.party, { terms: book.offers.green }).send.length, 0, 'an offer was changed');
assert.equal(make(library, { to: { 'group-a': 4, 'group-b': 3 }, capacity: 6 }).send.length, 0, 'a room was overfilled');
assert.equal(make(library, { to: { 'group-a': 9, 'group-b': -3 }, capacity: 6 }).send.length, 0, 'a negative limit made room');
assert.equal(make(library, { to: { noticeboard: 1 } }).send.length, 0, 'an audience was widened');
for (const extra of [{ to: 'noticeboard' }, { offer: 'other' }, { from: 'group-a' }, { places: 9 }]) {
  assert.equal(make(library, { terms: { ...book.offers.blue, ...extra } }).send.length, 0, 'extra terms redirected an offer');
}
assert.equal(make(library, { offer: 'constructor' }).send.length, 2, 'an ordinary word broke the model');
// Holding on to a message doesn't let anyone edit the offer.
made.send[0].facts.location = 'Somewhere else';
assert.equal(made.party.made['library/blue'].terms.facts.location, facts.location);
assert.equal(made.send[1].facts.location, facts.location);

// Plain words, compared with sentences written by hand.
assert.equal(when('2027-03-06T10:00-06:00', '2027-03-06T11:00-06:00'), 'Saturday, March 6, 2027, 10 to 11 a.m.');
assert.equal(when('2027-03-06T11:30-06:00', '2027-03-06T13:00-06:00'), 'Saturday, March 6, 2027, 11:30 a.m. to 1 p.m.');
assert.equal(when('2027-12-31T22:00-06:00', '2028-01-01T00:30-06:00'), 'Friday, December 31, 2027, 10 p.m. to Saturday, January 1, 2028, 12:30 a.m.');
assert.equal(when('2027-11-07T01:45-05:00', '2027-11-07T01:15-06:00'), 'Sunday, November 7, 2027, 1:45 a.m. (UTC-05:00) to 1:15 a.m. (UTC-06:00)');
const spoken = asText(offer, names), invitation = asInvitation(offer);
for (const key of ['name', 'location', 'description', 'welcome', 'cost', 'access', 'checkAt']) {
  assert(spoken.includes(facts[key]) && invitation.includes(facts[key]), key + ' is missing from the plain words');
}
assert(spoken.includes('Places you can promise: 3') && spoken.includes('Reference: blue') && spoken.includes('Group A and Group B'));
assert(!/promise|Reference|Group [AB]/.test(invitation), 'an invitation shows what only organizers need');

if (process.env.STORIES) console.log(reached);
console.log('Draft 0 held up in ' + book.cases.length + ' fictional cases (' + changed + ' private changes, ' + shuffled +
  ' message orders) and ' + stories + ' random stories');
