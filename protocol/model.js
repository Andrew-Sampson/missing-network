// Draft 0, as a small model to argue with. Everything here is fictional and runs in memory.
// It has no network, storage, accounts or clock. See README.md for the rules it follows.
(function (root) {
'use strict';
const inNode = typeof module !== 'undefined';
const schema = inNode ? require('./messages.schema.json') : root.draft0Schema;
const DRAFT = schema.$defs.draft.const;
const has = (object, key) => Object.prototype.hasOwnProperty.call(object, key);
const isObject = value => !!value && typeof value === 'object' && !Array.isArray(value);

// The parts of JSON Schema that messages.schema.json uses. An unfamiliar keyword is an error, so nothing goes unchecked.
function fits(value, rule = schema) {
  if (typeof rule === 'boolean') return rule;
  return Object.keys(rule).every(keyword => {
    const want = rule[keyword];
    switch (keyword) {
      case '$schema': case '$defs': case 'title': case 'description': return true;
      case '$ref': return fits(value, schema.$defs[want.replace('#/$defs/', '')]);
      case 'oneOf': return want.filter(option => fits(value, option)).length === 1;
      case 'const': return value === want;
      case 'enum': return want.includes(value);
      case 'type': return want === 'object' ? isObject(value) : want === 'array' ? Array.isArray(value) :
        want === 'integer' ? Number.isInteger(value) : typeof value === want;
      case 'required': return !isObject(value) || want.every(key => has(value, key));
      case 'properties': return !isObject(value) || Object.keys(want).every(key => !has(value, key) || fits(value[key], want[key]));
      case 'additionalProperties': return want || !isObject(value) || Object.keys(value).every(key => has(rule.properties, key));
      case 'pattern': return typeof value !== 'string' || new RegExp(want, 'u').test(value);
      case 'maxLength': return typeof value !== 'string' || [...value].length <= want;
      case 'minimum': return typeof value !== 'number' || value >= want;
      case 'maximum': return typeof value !== 'number' || value <= want;
      case 'minItems': return !Array.isArray(value) || value.length >= want;
      case 'uniqueItems': return !Array.isArray(value) || new Set(value.map(item => JSON.stringify(item))).size === value.length;
      case 'items': return !Array.isArray(value) || value.every(item => fits(item, want));
      default: throw Error('Unchecked schema keyword ' + keyword);
    }
  });
}
// A schema can't tell that February 30 doesn't exist or that a gathering ends before it starts.
function isRealDate(date) {
  const [year, month, day] = date.split(/\D/).map(Number);
  return new Date(Date.UTC(year, month - 1, day)).getUTCDate() === day;
}
function areSensible({ facts, replyBy }) {
  return [facts.startDate, facts.endDate, replyBy].every(date => date === undefined || isRealDate(date)) &&
    Date.parse(facts.startDate) < Date.parse(facts.endDate);
}
const isValid = message => fits(message) &&
  (message.type !== 'offer' || areSensible(message)) && (!message.readBack || areSensible(message.readBack)) &&
  (!message.answerBy || isRealDate(message.answerBy));

// The connector is the only part that knows which tool a party uses.
// Neither version can tell the host anything. "Handed off" never means that someone read it.
const connectors = {
  tool: { immediate: true, deliver: () => 'handed off', stop: () => 'stopped' },
  person: { immediate: false, deliver: () => 'handed off', stop: () => 'stopped' }
};

// Nobody is sent anything they didn't agree to, so an empty "wants" means no messages at all.
function createParty({ id, name, roles, reach, people = {} }) {
  const everyone = {};
  for (const [person, { note = '', wants = [], mayAsk = [], checksFirst = false }] of Object.entries(structuredClone(people))) {
    everyone[person] = { note, wants, checksFirst, mayAsk, about: {} };
  }
  // "made" is the host's record. "heard", "given", "people" and "notices" belong to a relay.
  return { id, name, roles, reach, questions: {}, made: {}, heard: {}, given: {}, people: everyone, notices: [], log: [] };
}

// A reference belongs to the party that made it, so the same word from someone else is a different thing.
const keyOf = (party, reference) => party + '/' + reference;
function sorted(value) {
  if (Array.isArray(value)) return value.map(sorted);
  return isObject(value) ? Object.fromEntries(Object.keys(value).sort().map(key => [key, sorted(value[key])])) : value;
}
const same = (a, b) => JSON.stringify(sorted(a)) === JSON.stringify(sorted(b));
function termsOf(message) {
  const terms = {};
  for (const key of ['facts', 'openTo', 'places', 'replyBy']) if (has(message, key)) terms[key] = message[key];
  return terms;
}
const isOpenTo = (openTo, party) => openTo.kind === 'anyone' || openTo.groups.includes(party);
const samePlace = (a, b) => a.location.trim().toLowerCase() === b.location.trim().toLowerCase();
const overlap = (a, b) => Date.parse(a.startDate) < Date.parse(b.endDate) && Date.parse(b.startDate) < Date.parse(a.endDate);
// The host's plans that somebody could still be following when this one happens. "here" means the host wrote the same place.
const clashes = (party, facts) => Object.values(party.made)
  .filter(({ state, terms, sent }) => overlap(terms.facts, facts) && (state === 'open' || Object.values(sent).some(({ close }) => close === 'unknown')))
  .map(({ offer, state, terms }) => ({ offer, state, facts: terms.facts, here: samePlace(terms.facts, facts) }));
const say = (party, text) => { party.log.push(text); };

const needs = { invitation: 'invitations', correction: 'corrections', reminder: 'reminders' };
function agreed(party, { person, kind, key }) {
  const { wants, about } = party.people[person];
  // Someone who only wants corrections hears about a place they had, not one they never took.
  return wants.includes(needs[kind]) && (kind !== 'correction' || about[key].reply === 'ended' || wants.includes('invitations'));
}
// Only a correction still makes sense once a plan has closed or been paused.
const isCurrent = (party, { kind, key }) => kind === 'correction' || party.heard[key].state === 'open';
const wasInvited = (party, person, key) => party.notices.some(notice =>
  notice.person === person && notice.key === key && notice.kind === 'invitation' && notice.state === 'handed off');

function queue(party, person, kind, key, later = false) {
  party.notices.push({ person, kind, key, later, state: 'waiting' });
}
function stopWaiting(party, matches) {
  for (const notice of party.notices) {
    if (notice.state === 'waiting' && matches(notice)) notice.state = connectors[party.reach].stop(notice);
  }
}
// Whoever had a place is owed word that it's gone, however often they change what they want to receive.
function settleUp(party, name, key) {
  const { wants, checksFirst } = party.people[name];
  if (party.notices.some(notice => notice.person === name && notice.key === key && notice.kind === 'correction' && notice.state !== 'stopped')) return;
  if (wants.includes('corrections')) queue(party, name, 'correction', key);
  else if (checksFirst) say(party, name + ' won’t get a message about this, but agreed to check before traveling.');
  else say(party, 'There’s no agreed way to tell ' + name + ' it’s off. The organizer has to sort this out.');
}
function handOff(party, matches) {
  stopWaiting(party, notice => !agreed(party, notice) || !isCurrent(party, notice));
  for (const notice of party.notices) {
    if (notice.state === 'waiting' && matches(notice)) notice.state = connectors[party.reach].deliver(notice);
  }
}
// A tool passes notices on at once. A person does it when they get to it.
function settle(party, send) {
  if (connectors[party.reach].immediate) handOff(party, notice => !notice.later);
  return { party, send };
}

// The offer one group gets, with its own limit. A drop-in has none.
function offerFor({ offer, terms, sent }, to) {
  const { places } = sent[to];
  return { type: 'offer', to, offer, ...terms, ...(places === null ? {} : { places }) };
}

const readsBack = (made, relay, terms) => same(terms, termsOf(offerFor(made, relay)));

// What a party does when a message reaches it.
const receivers = {
  question(party, { from, question, text }, send) {
    if (!party.roles.includes('host')) return send({ type: 'decline', to: from, question });
    const key = keyOf(from, question), known = party.questions[key];
    if (known && known.text !== text) return say(party, 'Two different questions share a reference. Ask which one they meant.');
    if (!known) party.questions[key] = { from, to: party.id, question, text, state: 'waiting' };
  },
  offer(party, message, send) {
    const { from, offer } = message, key = keyOf(from, offer), terms = termsOf(message);
    const ours = party.roles.includes('relay') && isOpenTo(message.openTo, party.id);
    const known = party.heard[key];
    if (!known) party.heard[key] = { from, offer, state: ours ? 'open' : 'passed', terms };
    else if (['open', 'passed'].includes(known.state) && !same(known.terms, terms)) {
      // Two versions of something that never changes. Stop and ask.
      known.state = 'check';
      stopWaiting(party, notice => notice.key === key);
      say(party, 'Two copies of this offer disagree. Pause it and check with the host.');
    }
    if (party.heard[key].state === 'passed') return send({ type: 'decline', to: from, offer });
    // Read back what arrived, so the host can catch a bad copy even if the right one never came.
    send({ type: 'receipt', to: from, offer, of: 'offer', readBack: terms });
  },
  close(party, { from, offer }, send) {
    const key = keyOf(from, offer);
    // The close can arrive before the offer does. Remember it either way.
    const known = party.heard[key] ??= { from, offer, state: 'open', terms: null };
    if (known.state !== 'closed') {
      known.state = 'closed';
      stopWaiting(party, notice => notice.key === key);
      for (const [name, person] of Object.entries(party.people)) {
        const about = person.about[key];
        if (!about || about.reply === 'no') continue;
        about.reply = about.reply === 'yes' ? 'ended' : 'expired';
        about.places = 0;
        if (about.reply === 'ended') settleUp(party, name, key);
        // Someone whose invitation never went out has nothing to unlearn.
        else if (wasInvited(party, name, key)) queue(party, name, 'correction', key);
      }
    }
    send({ type: 'receipt', to: from, offer, of: 'close' });
  },
  decline(party, { from, question, offer }) {
    const sent = offer && party.made[keyOf(party.id, offer)]?.sent;
    if (sent && has(sent, from)) sent[from].declined = true;
    // Only the party that was asked can say no.
    const asked = question && party.questions[keyOf(party.id, question)];
    if (asked && asked.to === from) asked.state = 'declined';
  },
  receipt(party, { from, offer, of, readBack }, send) {
    const made = party.made[keyOf(party.id, offer)];
    if (!made || !has(made.sent, from)) return;
    const sent = made.sent[from];
    if (of === 'close') { if (sent.close) sent.close = 'received'; return; }
    const matches = readsBack(made, from, readBack);
    // They're still working from something old or wrong. Send it again, so they close it or see two copies that disagree.
    if (made.state === 'closed') { if (sent.close === 'unknown') send({ type: 'close', to: from, offer }); }
    else if (!matches && sent.offer !== 'differs') send(offerFor(made, from));
    if (!matches) sent.offer = 'differs';
    else if (sent.offer === 'unknown') sent.offer = 'received';
  }
};

// What a party decides for itself. Only four of these ever send a message.
const actions = {
  // Someone approved these exact words, for this one recipient, once.
  ask(party, { question, for: name }, send) {
    const approved = party.people[name].mayAsk.find(item => item.question === question);
    // The record of a question also uses up the permission.
    if (!approved || party.questions[keyOf(party.id, question)]) return say(party, 'No permission to ask that. Nothing sent.');
    const { to, text } = approved;
    if (!isValid({ draft: DRAFT, type: 'question', from: party.id, to, question, text })) return say(party, 'That question doesn’t follow the draft. Nothing sent.');
    party.questions[keyOf(party.id, question)] = { from: party.id, to, question, text, state: 'waiting' };
    send({ type: 'question', to, question, text });
  },
  decline(party, { question, to, host, offer }, send) {
    if (question) {
      const asked = party.questions[keyOf(to, question)];
      if (!asked) return say(party, 'Nobody asked that.');
      asked.state = 'declined';
      return send({ type: 'decline', to, question });
    }
    const key = keyOf(host, offer), heard = party.heard[key];
    if (heard?.state !== 'open') return say(party, 'There’s no open offer to decline.');
    // This depends on what the organizer did. Depending on who agreed to hear about it would tell the host something.
    if (heard.shared) return say(party, 'You’ve started inviting people. Talk to the host.');
    heard.state = 'passed';
    send({ type: 'decline', to: host, offer });
  },
  // "apart" lists earlier plans that the host has checked nobody could mix up with this one.
  offer(party, { offer, terms, to, capacity, apart = [] }, send) {
    const key = keyOf(party.id, offer), limits = Object.values(to), { facts, openTo, replyBy, ...extra } = terms;
    if (!party.roles.includes('host')) return say(party, 'Only a host can confirm an offer.');
    if (party.made[key]) return say(party, 'An offer never changes. Close it and make another.');
    const made = { offer, state: 'open', terms, sent: {} };
    for (const [id, places] of Object.entries(to)) made.sent[id] = { places, offer: 'unknown', close: null, declined: false };
    const messages = Object.keys(to).map(id => offerFor(made, id));
    if (Object.keys(extra).length || !messages.every(message => isValid({ draft: DRAFT, from: party.id, ...message }))) {
      return say(party, 'Something in that offer is missing, extra or doesn’t make sense.');
    }
    if (Object.keys(to).some(id => !isOpenTo(openTo, id))) return say(party, 'That group was not included.');
    if (capacity !== undefined && limits.includes(null)) return say(party, 'A room with a limit needs a limit for each group.');
    if (capacity !== undefined && limits.reduce((sum, places) => sum + places, 0) > capacity) {
      return say(party, 'Those limits add up to more places than the room has.');
    }
    // Someone may still expect the earlier plan. Meeting a different one unannounced could expose or strand them.
    // One room can have two names, so different words for the place aren't enough. The host has to say.
    const clash = clashes(party, facts).find(({ offer, here }) => here || !Array.isArray(apart) || !apart.includes(offer));
    if (clash) {
      return say(party, clash.state === 'closed' ? 'Someone hasn’t confirmed that the last plan is off. Reach them before offering another for that time.'
        : clash.here ? 'There’s already a plan there at that time. Close it first.' : 'There’s another plan at that time. Check that nobody could mix them up, or close it first.');
    }
    party.made[key] = made;
    messages.forEach(send);
  },
  close(party, { offer }, send) {
    const made = party.made[keyOf(party.id, offer)];
    if (!made || made.state === 'closed') return;
    made.state = 'closed';
    for (const [id, sent] of Object.entries(made.sent)) {
      sent.close = 'unknown';
      send({ type: 'close', to: id, offer });
    }
  },
  // Everything below stays inside the party.
  invite(party, { host, offer, people }) {
    const key = keyOf(host, offer);
    if (party.heard[key]?.state !== 'open') return say(party, 'No confirmed offer. Nobody was invited.');
    party.heard[key].shared = true;
    for (const name of people) {
      const person = party.people[name];
      if (person.about[key]) continue;
      if (!person.wants.includes('invitations')) { say(party, name + ' hasn’t agreed to hear about new plans.'); continue; }
      person.about[key] = { reply: 'none', places: 0 };
      queue(party, name, 'invitation', key);
    }
  },
  reply(party, { host, offer, person: name, answer, places = 1 }) {
    const key = keyOf(host, offer), heard = party.heard[key], person = party.people[name], about = person.about[key];
    if (answer === 'no') return actions.withdraw(party, { host, offer, person: name });
    if (answer !== 'yes') return say(party, name + ' hasn’t decided. That isn’t a yes.');
    if (!heard) return say(party, 'There is no confirmed offer to say yes to.');
    if (heard.state === 'closed') return say(party, 'That yes was for a plan that has closed. It holds no place.');
    if (heard.state !== 'open') return say(party, 'That offer isn’t open. No place is confirmed.');
    if (!about || !wasInvited(party, name, key)) return say(party, name + ' hasn’t been sent this offer.');
    if (about.reply === 'yes') return;
    // It may be an old message arriving late. The organizer has to ask.
    if (about.reply === 'no') return say(party, name + ' said no earlier. Ask before counting this as a yes.');
    if (!person.wants.includes('corrections') && !person.checksFirst) {
      return say(party, 'Agree on how ' + name + ' will hear about a change first.');
    }
    if (has(heard.terms, 'places')) {
      const given = party.given[key] || 0;
      if (!Number.isInteger(places) || places < 1) return say(party, 'That isn’t a number of places.');
      if (given + places > heard.terms.places) return say(party, 'No places left to promise here. Nothing was confirmed.');
      // A place that comes back is not handed out again.
      party.given[key] = given + places;
      about.places = places;
    }
    about.reply = 'yes';
  },
  withdraw(party, { host, offer, person: name }) {
    const key = keyOf(host, offer), about = party.people[name].about[key];
    if (!about || ['ended', 'expired'].includes(about.reply)) return;
    about.reply = 'no';
    about.places = 0;
    stopWaiting(party, notice => notice.key === key && notice.person === name);
  },
  choose(party, { person: name, wants, checksFirst }) {
    const person = party.people[name];
    person.wants = wants;
    if (checksFirst !== undefined) person.checksFirst = checksFirst;
    stopWaiting(party, notice => notice.person === name && !agreed(party, notice));
    for (const [key, { reply }] of Object.entries(person.about)) if (reply === 'ended') settleUp(party, name, key);
    if (!wants.includes('corrections') && !person.checksFirst && Object.values(person.about).some(({ reply }) => reply === 'yes')) {
      say(party, name + ' has a booking and no way to hear about a change. Settle that now.');
    }
  },
  // Someone changes their mind before their question is sent.
  'take-back'(party, { person: name, question }) {
    party.people[name].mayAsk = party.people[name].mayAsk.filter(item => item.question !== question);
  },
  remind(party, { host, offer }) {
    const key = keyOf(host, offer);
    if (party.heard[key]?.state !== 'open') return say(party, 'That plan isn’t open. No reminders.');
    for (const [name, person] of Object.entries(party.people)) {
      if (person.about[key]?.reply === 'yes' && person.wants.includes('reminders')) queue(party, name, 'reminder', key, true);
    }
  },
  'pass-on': party => handOff(party, notice => !notice.later),
  'send-reminders': party => handOff(party, notice => notice.later)
};

// Copies go in and out, so nobody can edit an offer by holding on to it.
function sender(party, messages) {
  return ({ type, to, ...rest }) => { messages.push(structuredClone({ draft: DRAFT, type, from: party.id, to, ...rest })); };
}
function receive(before, message) {
  const party = structuredClone(before), send = [];
  if (!isValid(message)) say(party, 'Set aside a message that doesn’t follow the draft.');
  else if (message.to !== party.id) say(party, 'Set aside a message meant for someone else.');
  else receivers[message.type](party, structuredClone(message), sender(party, send));
  return settle(party, send);
}
function act(before, step) {
  const party = structuredClone(before), send = [];
  actions[step.do](party, structuredClone(step), sender(party, send));
  return settle(party, send);
}

// Plain words for the phone, a printout or a message between organizers.
const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
function when(start, end) {
  // Read the local time as written. Converting it could move the gathering.
  const read = date => {
    const [year, month, day, hour, minute] = date.split(/\D/).map(Number);
    return {
      day: days[new Date(Date.UTC(year, month - 1, day)).getUTCDay()] + ', ' + months[month - 1] + ' ' + day + ', ' + year,
      time: (hour % 12 || 12) + (minute ? ':' + String(minute).padStart(2, '0') : ''),
      half: hour < 12 ? 'a.m.' : 'p.m.',
      offset: date.match(/(Z|[+-]\d\d:\d\d)$/)[0].replace('Z', '+00:00')
    };
  };
  const from = read(start), to = end && read(end);
  if (!to) return from.day + ', ' + from.time + ' ' + from.half;
  // The clocks may change during a gathering.
  const shifted = from.offset !== to.offset, sameDay = from.day === to.day;
  const zone = ({ offset }) => shifted ? ' (UTC' + offset + ')' : '';
  return from.day + ', ' + from.time + (sameDay && !shifted && from.half === to.half ? '' : ' ' + from.half) + zone(from) + ' to ' +
    (sameDay ? '' : to.day + ', ') + to.time + ' ' + to.half + zone(to);
}
function describe({ facts }) {
  return [facts.name, when(facts.startDate, facts.endDate), facts.location,
    ...(facts.description ? [facts.description] : []), ...(facts.welcome ? [facts.welcome] : []),
    'Cost: ' + facts.cost, 'Access: ' + facts.access];
}
function asText(message, names = {}) {
  const reference = 'Reference: ' + (message.offer || message.question);
  const terms = ({ openTo, places, replyBy, ...rest }) => [...describe(rest),
    'Who can come: ' + (openTo.kind === 'anyone' ? 'Anyone' : 'People invited by ' + openTo.groups.map(id => names[id] || id).join(' and ')),
    ...(places === undefined ? [] : ['Places you can promise: ' + places]),
    ...(replyBy ? ['Reply by ' + when(replyBy)] : []), 'Before traveling: ' + rest.facts.checkAt];
  switch (message.type) {
    case 'question': return [message.text, ...(message.answerBy ? ['Please answer by ' + when(message.answerBy)] : []),
      'This is only a question. Nothing is booked.', reference].join('\n');
    case 'offer': return [...terms(message), reference].join('\n');
    case 'close': return 'This plan is off. Please tell anyone who was coming.\n' + reference;
    case 'decline': return 'We can’t take this one on.\n' + reference;
    case 'receipt': return message.of === 'close' ? 'We know the plan is off.\n' + reference
      : ['We have your offer. Here’s what it says.', ...terms(message.readBack), reference].join('\n');
  }
}
// What a member reads. It leaves out the group's limit, the reference and the names of other groups.
function asInvitation(terms) {
  const { openTo, facts, replyBy } = terms;
  return [...describe(terms),
    'Who can come: ' + (openTo.kind === 'anyone' ? 'Anyone' : openTo.groups.length > 1 ? 'People invited through a few local groups' : 'People invited through this group'),
    'Before traveling: ' + facts.checkAt, 'Would you like to come? Reply to me privately' + (replyBy ? ' by ' + when(replyBy) : '') + '. It’s fine to pass.'].join('\n');
}

// A pretend town. Messages a party sends to itself never leave it, so they are not recorded.
function start(book, kase, { swap = false } = {}) {
  const parties = {};
  for (const [id, party] of Object.entries(book.parties)) {
    const reach = swap ? { tool: 'person', person: 'tool' }[party.reach] : party.reach;
    parties[id] = createParty({ ...party, id, reach, people: kase.people?.[id] });
  }
  return { offers: book.offers, parties, crossed: [], step: 0 };
}
function route(world, messages, { lost = [], copied = false } = {}) {
  const pending = messages.map(message => ({ message, copied }));
  while (pending.length) {
    const { message, copied } = pending.shift(), arrived = !lost.includes(message.to);
    if (message.from !== message.to) world.crossed.push({ step: world.step, message, arrived, copied });
    if (!arrived) continue;
    const result = receive(world.parties[message.to], message);
    world.parties[message.to] = result.party;
    pending.push(...result.send.map(message => ({ message, copied: false })));
  }
}
function play(before, step) {
  const world = { ...before, parties: { ...before.parties }, crossed: [...before.crossed], step: before.step + 1 };
  if (step.do === 'repeat' || step.do === 'miscopy') {
    const type = step.type || 'offer';
    const earlier = world.crossed.find(({ message, copied }) => !copied && message.type === type && message.offer === step.offer && message.to === step.to);
    if (!earlier) return world;
    // A miscopy names the host, but the host didn't send it.
    if (step.do === 'repeat') route(world, [earlier.message]);
    else route(world, [{ ...earlier.message, facts: { ...earlier.message.facts, ...step.facts } }], { copied: true });
  } else {
    const terms = step.do === 'offer' ? world.offers[step.offer] : undefined;
    const result = act(world.parties[step.at], { host: 'library', ...step, ...(terms && { terms }) });
    world.parties[step.at] = result.party;
    route(world, result.send, { lost: step.lost });
  }
  return world;
}
const run = (book, kase, options) => kase.steps.reduce(play, start(book, kase, options));

const model = { DRAFT, fits, isValid, createParty, receive, act, asText, asInvitation, when, wasInvited, readsBack, clashes, start, play, run };
if (inNode) module.exports = model;
else root.Draft0 = model;
})(globalThis);
