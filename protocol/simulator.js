// Draws the fictional cases. The rules live in model.js. Nothing is saved or sent.
(() => {
const { start, play, run, asText, asInvitation, wasInvited, readsBack } = Draft0;
const book = draft0Cases;
const $ = selector => document.querySelector(selector);
const ids = Object.keys(book.parties);
const names = Object.fromEntries(ids.map(id => [id, book.parties[id].name]));
const titles = Object.fromEntries(Object.entries(book.offers).map(([id, { facts }]) => [id, facts.name]));
const pictures = {
  library: '../assets/library.svg', 'group-a': '../assets/kit.svg',
  'group-b': '../assets/pip.svg', noticeboard: '../assets/poppy.svg'
};
let kase, worlds, step, seat = 'all';

function make(tag, props = {}, ...children) {
  const element = document.createElement(tag);
  for (const [key, value] of Object.entries(props)) {
    if (key.startsWith('data-') || key.startsWith('aria-')) element.setAttribute(key, value);
    else element[key] = value;
  }
  element.append(...children.filter(Boolean));
  return element;
}
const list = items => items.length < 2 ? items.join('') : items.slice(0, -1).join(', ') + ' and ' + items.at(-1);
const places = count => count + (count === 1 ? ' place' : ' places');
const nameOf = id => ({ library: 'the library', noticeboard: 'the noticeboard' })[id] || names[id];
const states = { open: 'Open', closed: 'Closed', check: 'Paused', passed: 'Passed on' };

function plan(title, state, ...lines) {
  return make('div', { className: 'plan', 'data-state': state },
    make('p', { className: 'plan-title' }, make('strong', {}, title), make('span', { className: 'state' }, states[state])),
    ...lines.filter(Boolean).map(line => make('p', {}, line)));
}
function hosting(party) {
  const parts = Object.values(party.questions).map(({ from, text, state }) => make('div', { className: 'plan' },
    make('p', {}, from === party.id ? 'We asked “' + text + '”' : names[from] + ' asked “' + text + '”'),
    make('p', {}, state === 'declined' ? (from === party.id ? 'They said no.' : 'We said no.') : 'No answer yet.')));
  for (const { offer, state, sent } of Object.values(party.made)) {
    const lines = Object.entries(sent).filter(([id]) => id !== party.id).map(([id, record]) => {
      if (record.declined) return names[id] + ' passed on it.';
      if (state === 'closed') return record.close === 'received' ? names[id] + ' knows it’s off.' : 'No word from ' + names[id] + '. Call them.';
      if (record.offer === 'differs') return names[id] + ' has a copy that doesn’t match. Call them.';
      return names[id] + (record.offer === 'received' ? ' has it' : ' hasn’t confirmed') +
        (record.places === null ? '.' : ' and can promise ' + places(record.places) + '.');
    });
    parts.push(plan(titles[offer], state, ...lines, lines.length && state === 'open' && 'Who’s coming? We don’t know.'));
  }
  return parts;
}
// A close that arrives without its offer only gives a reference.
const titleFor = (party, key) => party.heard[key].terms?.facts.name || 'Reference ' + party.heard[key].offer;
function standing(party, name, key) {
  const { about, wants, checksFirst } = party.people[name], { reply, places: held } = about[key], { state } = party.heard[key];
  const notice = kind => party.notices.filter(item => item.person === name && item.key === key && item.kind === kind).at(-1)?.state;
  if (reply === 'no') return 'Not coming';
  if (state === 'closed') {
    if (!wasInvited(party, name, key)) return 'Was never sent the invitation';
    return { waiting: 'Needs to hear that it’s off', 'handed off': 'Has been sent word that it’s off' }[notice('correction')] ||
      (reply !== 'ended' ? 'Never had a place' : checksFirst ? 'Agreed to check before traveling' : wants.includes('corrections') ? 'Needs to hear that it’s off' : 'No agreed way to say it’s off');
  }
  if (reply === 'yes') {
    if (state === 'check') return 'Said yes, but the plan is paused';
    return (held ? 'Has ' + places(held) : 'Plans to come') + (notice('reminder') === 'waiting' ? '. Reminder waiting' : '');
  }
  return { waiting: 'Invitation written, not sent', stopped: 'Invitation stopped', 'handed off': 'Invitation sent' }[notice('invitation')];
}
function relaying(party) {
  const parts = Object.entries(party.heard).map(([key, { state, terms }]) => {
    const open = state === 'open' && terms, limit = open && terms.places;
    const part = plan(titleFor(party, key), state, limit >= 0 && open && places(limit - (party.given[key] || 0)) + ' left to promise');
    // Members get their own wording, without the group's limit or anyone else's name.
    if (open) part.append(make('details', {}, make('summary', {}, 'What members would read'), make('p', { className: 'words' }, asInvitation(terms))));
    return part;
  });
  for (const [name, { note, about, wants, checksFirst }] of Object.entries(party.people)) {
    const asked = !wants.length ? 'Asked for no messages' : wants.length === 1 && wants[0] === 'corrections' && 'Only wants to hear if it’s off';
    parts.push(make('div', { className: 'person' }, make('p', {}, make('strong', {}, name)), make('p', {}, note),
      ...Object.keys(about).map(key => make('p', {}, titleFor(party, key) + '. ' + standing(party, name, key))),
      asked && make('p', {}, asked), checksFirst && make('p', {}, 'Will check before traveling')));
  }
  return parts;
}
function page(party, { covered = false, moved = false, notes = [], heading = 'h3' } = {}) {
  const { name, about } = book.parties[party.id];
  const contents = covered ? [] : [...hosting(party), ...relaying(party), ...notes.map(note => make('p', { className: 'jotted' }, note))];
  return make('section', { className: 'floe', 'data-party': party.id, 'data-covered': covered, 'data-moved': moved, 'aria-label': name },
    make('img', { src: pictures[party.id], alt: '' }),
    make('div', { className: 'page' }, make(heading, {}, name), make('p', { className: 'about' }, about),
      ...(contents.length ? contents : [make('p', { className: 'blank' }, covered ? 'You can’t see this page from here.' : 'Nothing written here.')])));
}

// From one seat, describe only what that party does or receives.
const own = {
  ask: 'You send a question.', decline: 'You say no.', offer: 'You confirm a plan.', close: 'You close the plan.',
  invite: 'You get ready to invite people.', reply: ({ person, answer }) => person + ' says ' + answer + '.', withdraw: ({ person }) => person + ' can’t come.',
  choose: ({ person }) => person + ' changes what they want to hear about.', remind: 'You line up reminders.',
  'pass-on': 'You pass on anything that’s waiting.', 'send-reminders': 'You send any reminders that are waiting.'
};
// What the host has on file about one relay's copy of an offer.
const onFile = (host, offer, relay) => worlds[step].parties[host]?.made[host + '/' + offer]?.sent[relay];
// Is this the receipt that shows a bad copy? The host's record only says that there was one.
function isWrong({ type, from, to, offer, readBack }) {
  const made = type === 'receipt' && readBack && worlds[step].parties[to]?.made[to + '/' + offer];
  return !!made && !readsBack(made, from, readBack);
}
const capital = text => text[0].toUpperCase() + text.slice(1);
function arrival({ message, copied }) {
  const { type, from, to, of, offer } = message;
  const reader = worlds[step].parties[to], key = from + '/' + offer;
  const who = capital(nameOf(from)), plan = '“' + (type === 'close' ? titleFor(reader, key) : titles[offer]) + '”';
  switch (type) {
    case 'question': return who + ' asks you a question.';
    case 'offer': return (copied ? 'A copy of an offer reaches you. It’s for ' : who + ' sends you an offer. It’s for ') + plan + '.';
    case 'close': return who + ' says ' + plan + ' is off.';
    case 'decline': return who + ' says no.';
    case 'receipt': return who + (of === 'close' ? ' knows ' + plan + ' is off.' : ' reads back your offer of ' + plan + (isWrong(message) ? '. It doesn’t match what you sent.' : '.'));
  }
}
// Only what was written on this step. Old notes would describe problems that have since been settled.
const notesOf = id => step ? worlds[step].parties[id].log.slice(worlds[step - 1].parties[id].log.length) : [];
function narrate(crossed) {
  if (!step) return seat === 'all' ? 'The mistake to watch for: ' + kase.watch : 'Press Start to see what reaches you.';
  const move = kase.steps[step - 1], mine = own[move.do];
  if (seat === 'all') return move.say;
  const jotted = notesOf(seat);
  const silent = crossed.filter(({ message: { type, from, to, offer } }) => from === seat && onFile(seat, offer, to)?.[type] === 'unknown')
    .map(({ message }) => 'No word from ' + nameOf(message.to) + '.');
  // A note explains why something didn't happen, so it replaces the usual line.
  const told = [...(move.at === seat && !jotted.length ? [typeof mine === 'function' ? mine(move) : mine] : []), ...crossed.filter(({ message }) => message.to === seat).map(arrival), ...silent, ...jotted];
  return told.length ? told.join(' ') : crossed.length ? 'Your message goes out again.' : 'Something may have happened elsewhere. You can’t tell from here.';
}
function visible(record) {
  const { from, to } = record.message;
  return seat === 'all' || (from === seat && !record.copied) || (to === seat && record.arrived);
}
function slips(crossed) {
  const slips = [];
  for (const { message, arrived, copied } of crossed) {
    const text = asText(message, names), lost = !arrived && seat === 'all';
    const match = slips.find(slip => slip.text === text && slip.lost === lost && slip.message.from === message.from);
    if (match) match.to.push(message.to);
    else slips.push({ message, text, lost, copied, to: [message.to] });
  }
  return slips.map(({ message, text, lost, copied, to }) => {
    // Most receipts match, so only one that doesn't is shown in full.
    const [first, ...rest] = text.split('\n');
    // Only the host can compare the two.
    const differs = (seat === 'all' || seat === message.to) && isWrong(message);
    const words = message.type === 'receipt' && message.readBack
      ? make('details', { open: differs }, make('summary', {}, first), make('p', { className: 'words' }, rest.join('\n')))
      : make('p', { className: 'words' }, text);
    return make('article', { className: 'slip', 'data-type': message.type, 'data-lost': lost },
      make('p', { className: 'route' }, make('strong', {}, capital(message.type)),
        (copied ? ' copied by someone else, reaching ' : ' from ' + nameOf(message.from) + ' to ') + list(to.map(nameOf))),
      lost && make('p', { className: 'lost' }, 'This never arrived.'),
      words);
  });
}
function draw() {
  const world = worlds[step], before = worlds[step - 1];
  const crossed = world.crossed.filter(record => step && record.step === step && visible(record));
  $('#narration').textContent = narrate(crossed);
  $('#count').textContent = step ? step + ' of ' + kase.steps.length : kase.steps.length + ' steps';
  $('#next').textContent = !step ? 'Start' : step < kase.steps.length ? 'Next' : 'Next situation';
  $('#back').setAttribute('aria-disabled', String(!step));
  const at = step && kase.steps[step - 1].at;
  $('#messages').replaceChildren(...(crossed.length ? slips(crossed) : [make('p', { className: 'calm' },
    !step ? 'Nothing has crossed yet.' : seat !== 'all' ? 'Nothing reached you.' :
      'Nothing crossed. This stayed with ' + nameOf(at) + '.')]));
  $('#floes').replaceChildren(...ids.map(id => page(world.parties[id], {
    covered: seat !== 'all' && seat !== id, notes: notesOf(id),
    moved: (seat === 'all' || seat === id) && !!before && JSON.stringify(before.parties[id]) !== JSON.stringify(world.parties[id])
  })));
}

// Finish the story twice, with one private answer changed.
function compare() {
  // This shows two private pages, so it only appears when every page is in view. Some situations have no booking to change.
  const index = seat !== 'all' ? -1 : kase.steps.findIndex(({ do: action, at, person }, i) => action === 'reply' &&
    Object.values(worlds[i + 1].parties[at].people[person].about).some(({ reply }) => reply === 'yes'));
  $('.compare').hidden = index < 0;
  if (index < 0) {
    for (const part of ['#compare-lead', '#answers', '#verdict']) $(part).replaceChildren();
    return;
  }
  const reply = kase.steps[index], { at, person } = reply;
  const ends = ['yes', 'no'].map(answer => run(book, { ...kase, steps: kase.steps.map((step, i) => i === index ? { ...reply, answer } : step) }));
  const matches = value => new Set(ends.map(world => JSON.stringify(value(world)))).size === 1;
  $('#compare-lead').textContent = person + ' says yes to ' + nameOf(at) + ' in this situation. Here’s how both pages end up, and how they’d look if the answer had been no.';
  $('#answers').replaceChildren(...ends.map((world, i) => make('div', {}, make('h3', {}, person + ' says ' + ['yes', 'no'][i]),
    make('div', { className: 'pair' }, page(world.parties[at], { heading: 'h4' }), page(world.parties.library, { heading: 'h4' })))));
  $('#verdict').textContent = matches(world => world.crossed) && matches(world => world.parties.library)
    ? 'The library’s page is the same either way. So is every message.'
    : 'The library could tell. That’s a mistake in the draft.';
}
function open(id) {
  kase = book.cases.find(item => item.id === id);
  worlds = [start(book, kase)];
  for (const next of kase.steps) worlds.push(play(worlds.at(-1), next));
  step = 0;
  $('#situation').value = id;
  draw();
  compare();
}

$('#setup').onsubmit = event => event.preventDefault();
$('#situation').append(...book.cases.map(({ id, title }) => make('option', { value: id }, title)));
$('#situation').onchange = event => open(event.target.value);
$('#seats').append(...['all', ...ids].map(id => make('label', {},
  make('input', { type: 'radio', name: 'seat', value: id, checked: id === seat, onchange: () => { seat = id; draw(); compare(); } }),
  make('span', {}, id === 'all' ? 'Everyone’s' : id.startsWith('group') ? names[id] : { library: 'Library', noticeboard: 'Noticeboard' }[id]))));
$('#next').onclick = () => {
  if (step < kase.steps.length) { step++; draw(); }
  else open(book.cases[(book.cases.indexOf(kase) + 1) % book.cases.length].id);
};
$('#back').onclick = () => { if (step) { step--; draw(); } };
open('room-changes');
})();
