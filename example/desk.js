// One group's or host's records. The rules come from Draft 0. This file adds what a real desk needs around them:
// contacts, a clock, an outbox, and people who arrive through a link. Nothing here touches the network.
import Draft0 from '../protocol/model.js';
const { DRAFT, isValid, createParty, receive, act, asText, clashes } = Draft0;

export const DAY = 864e5;
// Everything about a plan, including who was coming, is deleted this long after it ends.
export const KEEP = 14 * DAY;
// Nothing is offered further ahead than this. A closed plan whose details never came is remembered for longer.
const AHEAD = 366 * DAY;
const waits = [5e3, 15e3, 60e3, 5 * 60e3, 15 * 60e3, 60 * 60e3];

// Something to tell the person at the keyboard, in their words.
export class Problem extends Error {}
const refuse = text => { throw new Problem(text); };
const has = Object.hasOwn;
export const own = (object, key) => has(object, key) ? object[key] : undefined;
export const keyOf = (host, reference) => host + '/' + reference;
export const oneLine = (value, limit = 300) => [...String(value ?? '').replace(/\s+/g, ' ').trim()].slice(0, limit).join('');

export function newDesk({ id, name, zone, keys, organizer, app = null, now }) {
  return {
    id, name, zone, keys, organizer, app, made: now,
    contacts: {}, // the desks and people this one deals with
    plans: {},    // what this app adds to a plan the rules already track
    asked: {},    // when each question came or went
    outbox: [],   // messages that software will deliver, and retry
    byHand: [],   // messages that the organizer will pass on
    sent: 0,
    // Every desk can host and invite. Handing notices on is this app's job, so the rules never assume they went out.
    party: createParty({ id, name, roles: ['host', 'relay'], reach: 'person' })
  };
}
export const nameOf = (desk, id) => id === desk.id ? desk.name : own(desk.contacts, id)?.name ?? id;

// A local date and time as Draft 0 writes it, or null when the clocks skip over it.
export function withOffset(local, zone) {
  if (!/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(local) || Number.isNaN(Date.parse(local + 'Z'))) return null;
  const minutesAt = time => {
    const part = new Intl.DateTimeFormat('en-US', { timeZone: zone, timeZoneName: 'longOffset' }).formatToParts(time).find(({ type }) => type === 'timeZoneName').value;
    const [, sign, hours, minutes] = part.match(/([+-])(\d\d):(\d\d)/) || [null, '+', 0, 0];
    return (sign === '-' ? -1 : 1) * (hours * 60 + +minutes);
  };
  const wanted = Date.parse(local + 'Z');
  const minutes = minutesAt(wanted - minutesAt(wanted) * 6e4);
  if (minutesAt(wanted - minutes * 6e4) !== minutes) return null;
  const two = number => String(number).padStart(2, '0'), size = Math.abs(minutes);
  return local + (minutes < 0 ? '-' : '+') + two(Math.floor(size / 60)) + ':' + two(size % 60);
}

// The host's ID and reference name a plan, whichever way a message about it is going.
const planOf = ({ type, from, to, offer }) => offer && keyOf(['offer', 'close'].includes(type) ? from : to, offer);
function mail(desk, item, now) {
  // The same thing twice is no use to anyone, and a flood of repeats shouldn't fill the outbox.
  const same = item.message && JSON.stringify(item.message);
  if (same && desk.outbox.some(({ message }) => JSON.stringify(message) === same)) return;
  desk.outbox.push({ n: ++desk.sent, tries: 0, next: now, ...item });
}
// Follows what the rules decided. A desk's messages to itself never leave it.
function follow(desk, { party, send }, now) {
  desk.party = party;
  const waiting = [...send];
  while (waiting.length) {
    const message = waiting.shift();
    if (message.to === desk.id) {
      const result = receive(desk.party, message);
      desk.party = result.party;
      waiting.push(...result.send);
    } else if (own(desk.contacts, message.to)?.inbox) mail(desk, { to: message.to, message, plan: planOf(message), question: message.question && keyOf(message.type === 'question' ? message.from : message.to, message.question) }, now);
    else if (own(desk.contacts, message.to)) desk.byHand.push({ n: ++desk.sent, message });
  }
  for (const key of Object.keys(desk.party.heard)) desk.plans[key] ??= { at: now, link: null };
  for (const key of Object.keys(desk.party.questions)) desk.asked[key] ??= { at: now };
  if (desk.app) updateApp(desk, now);
}
// A group's own app only ever hears the latest state of a plan. The number lets it ignore an old update that arrives late.
function updateApp(desk, now) {
  for (const [key, { from, offer, state, shared, terms }] of Object.entries(desk.party.heard)) {
    const plan = desk.plans[key], next = { open: 'on', check: 'paused', closed: 'off' }[state];
    if (!shared || !next || plan.told === next) continue;
    plan.told = next;
    desk.outbox = desk.outbox.filter(({ update }) => update?.plan !== key);
    // Always the whole plan, because an earlier update may never have arrived.
    mail(desk, { plan: key, update: {
      plan: key, number: ++desk.sent, state: next, facts: terms.facts, openTo: terms.openTo.kind,
      places: terms.places ?? null, replyBy: terms.replyBy ?? null, host: nameOf(desk, from), reference: offer
    } }, now);
  }
}

// Runs one action and passes on anything the rules had to say about it.
export function run(desk, step, now) {
  const before = desk.party.log.length;
  follow(desk, act(desk.party, step), now);
  return desk.party.log.slice(before);
}
// Returns false if it can't be kept yet. The sender has to hear that, or both sides would think it arrived.
export function take(desk, message, now) {
  if (message.type === 'offer') {
    const end = Date.parse(message.facts.endDate);
    // The record of an old plan may be gone. An ancient copy must not bring it back.
    if (end < now) return true;
    if (end > now + AHEAD) return false;
  }
  // One noisy neighbor can't fill this desk.
  const { heard, questions } = desk.party, theirs = [...Object.values(heard), ...Object.values(questions)].filter(({ from }) => from === message.from).length;
  const already = message.type === 'question' ? own(questions, keyOf(message.from, message.question)) : own(heard, planOf(message));
  if (theirs >= 300 && message.from !== desk.id && !already && ['offer', 'close', 'question'].includes(message.type)) return false;
  follow(desk, receive(desk.party, message), now);
  return true;
}

export function connect(desk, { id, name, key = null, inbox = null }) {
  if (id === desk.id) refuse('That’s this desk’s own address. You need the other organizer’s.');
  if (Object.keys(desk.contacts).length >= 200) refuse('This desk already knows 200 others.');
  desk.contacts[id] = { name: oneLine(name, 80) || 'Unnamed', key, inbox };
}

export function ask(desk, { to, text, reference }, now) {
  if (!own(desk.contacts, to)) refuse('Choose who to ask.');
  const words = oneLine(text);
  if (!words) refuse('Write the question first.');
  // The rules want permission from someone for these exact words. The organizer vouches for it on the form.
  desk.party.people.organizer = { note: '', wants: [], checksFirst: false, mayAsk: [{ question: reference, to, text: words }], about: {} };
  const said = run(desk, { do: 'ask', question: reference, for: 'organizer' }, now);
  delete desk.party.people.organizer;
  if (said.length) refuse(said.join(' '));
}

export function offer(desk, { reference, facts, openTo, to, replyBy, capacity, apart = [] }, now) {
  const terms = { facts, openTo: openTo === 'anyone' ? { kind: 'anyone' } : { kind: 'groups', groups: Object.keys(to) }, ...(replyBy ? { replyBy } : {}) };
  if (!Object.keys(to).length) refuse('Choose at least one group, or people who come to you directly.');
  if (Object.keys(to).some(id => id !== desk.id && !own(desk.contacts, id))) refuse('One of those groups isn’t in your connections.');
  if (Date.parse(facts.startDate) < now) refuse('That start time has already passed.');
  if (Date.parse(facts.endDate) > now + AHEAD) refuse('That’s more than a year away.');
  if (replyBy && Date.parse(replyBy) > Date.parse(facts.startDate)) refuse('The reply date is after the plan starts.');
  if (Object.values(to).some(places => places !== null && places < 1)) refuse('Give each group at least one place, or leave it out.');
  const said = run(desk, { do: 'offer', offer: reference, terms, to, apart, ...(capacity === null ? {} : { capacity }) }, now);
  // The form asks about each plan at that time that isn't plainly in the same place.
  if (!desk.party.made[keyOf(desk.id, reference)]) throw Object.assign(new Problem(said.join(' ')), { clashes: clashes(desk.party, facts).filter(({ here }) => !here) });
}

export function close(desk, reference, now) {
  // An offer that hasn't gone out yet shouldn't follow the news that it's off.
  const stale = message => message?.type === 'offer' && message.offer === reference;
  desk.outbox = desk.outbox.filter(({ message }) => !stale(message));
  desk.byHand = desk.byHand.filter(({ message }) => !stale(message));
  run(desk, { do: 'close', offer: reference }, now);
}

// The organizer decides when their own people hear. Nothing tells the host.
export function share(desk, key, link, now) {
  const heard = own(desk.party.heard, key);
  if (heard?.state !== 'open') refuse('This plan isn’t open, so it can’t be shared.');
  if (!desk.app) desk.plans[key].link ??= link;
  run(desk, { do: 'invite', host: heard.from, offer: heard.offer, people: [] }, now);
  return desk.plans[key].link;
}

export function closedToReplies(heard, now) {
  if (!heard) return 'This invitation has expired.';
  if (heard.state === 'closed') return 'This plan is off.';
  if (heard.state !== 'open') return 'The organizer is checking the details. Please try again later.';
  if (Date.parse(heard.terms.facts.startDate) <= now) return 'This plan has already started.';
  if (heard.terms.replyBy && Date.parse(heard.terms.replyBy) <= now) return 'The time to reply has passed. You could ask the organizer directly.';
  return null;
}
// Someone followed the link. A yes is the only answer that gets written down.
export function accept(desk, key, { person, name, contact, places }, now) {
  // The same reply sent twice is still one reply.
  if (own(desk.party.people, person)) return;
  // One plan's places are counted in one place.
  if (desk.app) refuse('Replies to this plan are in your app.');
  const heard = own(desk.party.heard, key), closed = closedToReplies(heard, now);
  if (closed) refuse(closed);
  if (!Number.isInteger(places) || places < 1 || places > 20) refuse('How many people are coming? Choose a number from 1 to 20.');
  // Saying how many are left would tell anyone with the link, including the host, how many are taken.
  if (has(heard.terms, 'places') && (desk.party.given[key] || 0) + places > heard.terms.places) refuse('There aren’t enough places left here. You could ask the organizer about other plans.');
  const route = { host: heard.from, offer: heard.offer }, reach = oneLine(contact, 120);
  desk.party.people[person] = { note: oneLine(name, 60), contact: reach, wants: ['invitations', ...(reach ? ['corrections'] : [])], checksFirst: !reach, mayAsk: [], about: {} };
  run(desk, { do: 'invite', ...route, people: [person] }, now);
  // They already have the invitation. That’s how they got here.
  desk.party.notices.find(notice => notice.person === person).state = 'handed off';
  const said = run(desk, { do: 'reply', ...route, person, answer: 'yes', places }, now);
  if (desk.party.people[person].about[key]?.reply !== 'yes') refuse(said.join(' ') || 'That didn’t work. Nothing was saved.');
  // They agreed to hear about this plan, not the next one.
  run(desk, { do: 'choose', person, wants: reach ? ['corrections'] : [] }, now);
}
// Their record goes. Their place isn’t handed out again, so nobody can work out from the numbers that they left.
export function leave(desk, person) {
  delete desk.party.people[person];
  desk.party.notices = desk.party.notices.filter(notice => notice.person !== person);
}

// People who asked to be told, and haven’t been yet. A paused plan can’t be trusted, so they hear about that as well as about the end.
export const toTell = ({ party }) => [
  ...party.notices.flatMap((notice, n) => notice.kind === 'correction' && notice.state === 'waiting' ? [{ n, ...notice, ...party.people[notice.person] }] : []),
  ...Object.entries(party.people).flatMap(([person, details]) => Object.entries(details.about)
    .filter(([key, { reply }]) => reply === 'yes' && details.contact && !details.warned && party.heard[key].state === 'check')
    .map(([key]) => ({ n: person, person, key, kind: 'pause', ...details })))
];
export function told(desk, person, key, kind) {
  // The plan may have closed while they were being told about the pause. That’s still to come.
  if (kind === 'pause') {
    if (own(desk.party.people, person)) desk.party.people[person].warned = true;
    return;
  }
  for (const notice of desk.party.notices) {
    if (notice.person === person && notice.key === key && notice.kind === 'correction' && notice.state === 'waiting') notice.state = 'handed off';
  }
}

// Someone confirmed over the phone. That counts as much as software saying so.
export function confirmed(desk, { to, offer, of }, now) {
  const made = own(desk.party.made, keyOf(desk.id, offer));
  if (!made || !own(made.sent, to)) refuse('There’s no such message to confirm.');
  const { places } = made.sent[to], { facts, openTo, replyBy } = made.terms;
  const readBack = { facts, openTo, ...(places === null ? {} : { places }), ...(replyBy ? { replyBy } : {}) };
  desk.byHand = desk.byHand.filter(({ message }) => !(message.to === to && message.offer === offer && message.type === of));
  take(desk, { draft: DRAFT, type: 'receipt', from: to, to: desk.id, offer, of, ...(of === 'offer' ? { readBack } : {}) }, now);
}
export const inWords = (desk, message) => asText(message, { ...Object.fromEntries(Object.entries(desk.contacts).map(([id, { name }]) => [id, name])), [desk.id]: desk.name });

// Whether the group's own app has said it knows the latest. An empty outbox isn't proof.
export const appKnows = (desk, key) => desk.plans[key].known === desk.plans[key].told;

// The clock: what to send again and what to forget. A message is tried until its plan is forgotten.
export function afterSending(desk, results, now) {
  for (const { n, ok } of results) {
    const item = desk.outbox.find(item => item.n === n);
    if (!item) continue;
    item.tries++;
    item.next = now + waits[Math.min(item.tries, waits.length) - 1];
    if (!ok) continue;
    if (item.update && desk.plans[item.plan]) desk.plans[item.plan].known = item.update.state;
    desk.outbox.splice(desk.outbox.indexOf(item), 1);
  }
}
const endOf = (desk, key) => {
  const terms = own(desk.party.heard, key)?.terms || own(desk.party.made, key)?.terms;
  return terms ? Date.parse(terms.facts.endDate) : (desk.plans[key]?.at || desk.made) + AHEAD;
};
const known = desk => [...new Set([...Object.keys(desk.party.heard), ...Object.keys(desk.party.made)])];
export function forget(desk, now) {
  const { party } = desk;
  for (const key of known(desk)) {
    if (endOf(desk, key) + KEEP > now) continue;
    for (const part of [party.heard, party.made, party.given, desk.plans]) delete part[key];
    party.notices = party.notices.filter(notice => notice.key !== key);
    for (const [person, { about }] of Object.entries(party.people)) {
      delete about[key];
      if (!Object.keys(about).length) delete party.people[person];
    }
    desk.byHand = desk.byHand.filter(({ message }) => planOf(message) !== key);
    desk.outbox = desk.outbox.filter(({ plan }) => plan !== key);
  }
  for (const [key, { at }] of Object.entries(desk.asked)) {
    if (at + 60 * DAY > now) continue;
    delete desk.asked[key];
    delete party.questions[key];
    desk.outbox = desk.outbox.filter(({ question }) => question !== key);
  }
  party.log = party.log.slice(-50);
}
export const nextWake = desk => {
  const times = [...desk.outbox.map(({ next }) => next), ...known(desk).map(key => endOf(desk, key) + KEEP), ...Object.values(desk.asked).map(({ at }) => at + 60 * DAY)];
  return times.length ? Math.min(...times) : null;
};
export { isValid };
