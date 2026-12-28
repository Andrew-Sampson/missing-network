// Every page, as plain HTML that works without JavaScript. The one script only adds copy buttons.
import Draft0 from '../protocol/model.js';
import { appKnows, closedToReplies, inWords, keyOf, nameOf, own, toTell } from './desk.js';
const { asInvitation, when } = Draft0;

const safe = Symbol('safe');
const escapes = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const put = value => value === null || value === undefined || value === false ? '' : Array.isArray(value) ? value.map(put).join('') :
  typeof value === 'object' && safe in value ? value[safe] : String(value).replace(/[&<>"']/g, character => escapes[character]);
// Anything placed inside html`…` is escaped unless html made it.
export const html = (parts, ...values) => ({ [safe]: parts.reduce((all, part, i) => all + put(values[i - 1]) + part) });

export function page(title, body, { home = null, preview = null } = {}) {
  return '<!doctype html>\n' + html`<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title>
${preview && html`<meta property="og:title" content="${preview}">`}
<link rel="icon" href="/icon.svg">
<link rel="stylesheet" href="/style.css">
<script defer src="/copy.js"></script>
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
${home && html`<header><a href="${home.path}">${home.name}</a>${home.links}</header>`}
<main id="main">
${body}
</main>
</body>
</html>`[safe];
}
const many = (count, one, more = one + 's') => count + ' ' + (count === 1 ? one : more);
const button = (label, fields, base, look = '') => html`<form method="post" action="${base}/do">${Object.entries(fields).map(([name, value]) => html`<input type="hidden" name="${name}" value="${value}">`)}<button class="${look}">${label}</button></form>`;
const copyBox = (id, label, words) => html`<div class="copy"><label for="${id}">${label}</label><textarea id="${id}" readonly rows="${Math.min(16, words.split('\n').reduce((rows, line) => rows + Math.ceil(line.length / 45), 1))}">${words}</textarea><button type="button" class="quiet" data-copy="${id}" hidden>Copy</button></div>`;
const facts = ({ facts }) => html`<dl class="facts">
<div><dt>When</dt><dd>${when(facts.startDate, facts.endDate)}</dd></div>
<div><dt>Where</dt><dd>${facts.location}</dd></div>
${facts.description && html`<div><dt>What</dt><dd>${facts.description}</dd></div>`}
${facts.welcome && html`<div><dt>Who it’s for</dt><dd>${facts.welcome}</dd></div>`}
<div><dt>Cost</dt><dd>${facts.cost}</dd></div>
<div><dt>Access</dt><dd>${facts.access}</dd></div>
</dl>`;
// Turn the link inside "Call … or see https://…" into one you can press.
const linked = text => String(text).split(/(https?:\/\/[^\s"<>]+)/).map((part, i) => i % 2 ? html`<a href="${part}" rel="noreferrer">${part}</a>` : part);
const states = {
  open: ['on', 'This plan is on'], closed: ['off', 'This plan is off'],
  check: ['wait', 'Two copies of this plan disagree'], passed: ['off', 'You passed on this one']
};
const sign = ([look, words], more = '') => html`<p class="sign ${look}"><strong>${words}</strong>${more && html` ${more}`}</p>`;

export const message = (title, text, back = null) => page(title, html`<h1>${title}</h1><p class="lead">${text}</p>${back && html`<p><a href="${back}">Back to your desk</a></p>`}`);

export const home = ({ title, signups, zones }) => page(title, html`
<h1>Tell other groups about a plan. Keep your people to yourself.</h1>
<p class="lead">A desk is where one group, venue or neighbor sends and receives plans. Other desks learn the time, the place and how many people you may invite. They never learn who’s coming.</p>
<p>This is an example of <a href="https://github.com/Andrew-Sampson/missing-network/tree/main/protocol">Draft 0</a>, an unreviewed proposal. Whoever runs this server can read what’s stored on it, so use pretend names and plans while you try it.</p>
${signups ? html`<form method="post" action="/start" class="card">
<h2>Start a desk</h2>
<label>What should other organizers call you?<input name="name" required maxlength="80" placeholder="Riverbend Parents"></label>
<label>Time zone<select name="zone" data-zone>${['UTC', ...zones.filter(zone => zone !== 'UTC')].map(zone => html`<option value="${zone}">${zone.replaceAll('_', ' ')}</option>`)}</select></label>
<fieldset><legend>How do your people hear from you?</legend>
<label class="pick"><input type="radio" name="reach" value="link" checked><span>I post or message them <small>Facebook, WhatsApp, email, a noticeboard. You’ll get words to paste and a link for replies.</small></span></label>
<label class="pick"><input type="radio" name="reach" value="app"><span>We have our own app <small>Your app gets each plan and keeps the replies. A developer has to add this first.</small></span></label>
<label>Where your app takes updates, if you have one<input name="app" type="url" placeholder="https://app.example/plans"></label>
</fieldset>
<button>Start</button>
</form>` : html`<p>New desks are turned off on this server.</p>`}`);

export const enter = desk => page('Open ' + desk.name, html`
<h1>Open ${desk.name}</h1>
<p class="lead">This link lets you act for ${desk.name} on this device. Only organizers should have it.</p>
<form method="post"><button>Open the desk</button></form>`);

export function publicDesk(desk, { address, now }) {
  const plans = Object.values(desk.party.made).filter(({ terms }) => terms.openTo.kind === 'anyone' && Date.parse(terms.facts.endDate) > now);
  return page(desk.name, html`
<h1>${desk.name}</h1>
<h2>Plans anyone can join</h2>
${plans.length ? plans.map(made => {
    const plan = desk.plans[keyOf(desk.id, made.offer)];
    return html`<article class="card"><h3>${made.terms.facts.name}</h3>${sign(states[made.state])}${made.state === 'open' && html`${facts(made.terms)}
${plan.link ? html`<p><a class="button" href="/i/${plan.link}">Would you like to come?</a></p>` : html`<p>Before you travel: ${linked(made.terms.facts.checkAt)}</p>`}`}</article>`;
  }) : html`<p>None right now.</p>`}
<h2>Do you organize a group?</h2>
<p>Add this address to your own desk to hear about plans from ${desk.name}. They’ll need to add yours too.</p>
${copyBox('address', 'Address', address)}`);
}

const frame = ({ desk, base }, title, body) => page(title + ' | ' + desk.name, body, { home: { path: base, name: desk.name, links: html`<nav><a href="${base}/new">Offer a plan</a><a href="${base}/connections">Connections</a></nav>` } });

const waitingOn = made => Object.entries(made.sent).filter(([, { offer, close, declined }]) => made.state === 'closed' ? close === 'unknown' : !declined && offer !== 'received');
const tellBox = (desk, base, { n, person, key, kind, note, contact }, back = '') => html`<article class="slip">
<h3>Tell ${note || 'someone'} ${kind === 'pause' ? 'not to travel yet for ' : 'that '}${desk.party.heard[key]?.terms?.facts.name || 'a plan'}${kind !== 'pause' && ' is off'}</h3>
<p>They asked you to reach them here: <strong>${contact}</strong></p>
${copyBox('tell-' + n, 'You could say', kind === 'pause' ? pauseWords(desk, key) : offWords(desk, key))}
${button('I’ve told them', { do: 'told', person, plan: key, kind, back }, base)}</article>`;
function offWords(desk, key) {
  const terms = desk.party.heard[key]?.terms;
  return terms ? terms.facts.name + ' on ' + when(terms.facts.startDate) + ' is off. Please don’t travel. If there’s another plan, I’ll ask you again.' : 'The plan is off. Please don’t travel.';
}
// It doesn’t repeat the time, because that may be the part that’s wrong.
const pauseWords = (desk, key) => 'I’m checking the details of ' + desk.party.heard[key].terms.facts.name + ' with the host. Please don’t travel unless you hear from me.';
const handBox = (desk, base, { n, message }) => html`<article class="slip"><h3>${message.type === 'close' ? 'Tell ' + nameOf(desk, message.to) + ' it’s off' : 'Give ' + nameOf(desk, message.to) + ' this ' + message.type}</h3>
${copyBox('hand-' + n, 'Read this out, print it or send it', inWords(desk, message))}
<p>${message.type === 'offer' ? 'Ask them to read it back. If anything is different, send it again.' : 'Wait until they confirm.'}</p>
${button(message.type === 'offer' ? 'They read it back correctly' : 'They’ve confirmed', { do: 'confirmed', to: message.to, offer: message.offer, of: message.type }, base)}</article>`;

export function desk(view) {
  const { desk, base, now, address, enter } = view, { party } = desk;
  const questions = Object.values(party.questions).filter(({ to, state }) => to === desk.id && state === 'waiting');
  const asked = Object.values(party.questions).filter(({ from }) => from === desk.id);
  const heard = Object.entries(party.heard).filter(([, { from, terms }]) => from !== desk.id && terms).sort(([, a], [, b]) => a.terms.facts.startDate < b.terms.facts.startDate ? -1 : 1);
  const fresh = heard.filter(([, { state, shared }]) => state === 'open' && !shared), telling = toTell(desk);
  const paused = heard.filter(([, { state }]) => state === 'check');
  const unsure = desk.app ? heard.filter(([key, { state, shared }]) => state !== 'open' && shared && !appKnows(desk, key)) : [];
  const hosting = Object.values(party.made).sort((a, b) => a.terms.facts.startDate < b.terms.facts.startDate ? -1 : 1);
  const row = (path, terms, words) => html`<li><a href="${base}/${path}"><strong>${terms.facts.name}</strong><span>${when(terms.facts.startDate)}</span></a><span>${words}</span></li>`;
  const quiet = !telling.length && !desk.byHand.length && !questions.length && !fresh.length && !paused.length && !unsure.length;
  return frame(view, 'Desk', html`
<h1>${desk.name}</h1>
<section aria-labelledby="todo"><h2 id="todo">${quiet ? 'Nothing needs you right now' : 'Needs you'}</h2>
${telling.map(item => tellBox(desk, base, item))}
${desk.byHand.filter(({ message }) => message.offer).map(item => handBox(desk, base, item))}
${unsure.map(([key, { terms, state }]) => html`<article class="slip"><h3>Your app may still say ${terms.facts.name} is on</h3><p>It ${state === 'closed' ? 'is off' : 'has to be checked'}, and your app hasn’t confirmed that it knows. We’ll keep trying. Until this goes away, tell people yourself.</p><p><a href="${base}/plan/${key}">See the plan</a></p></article>`)}
${paused.map(([key, { from, terms }]) => html`<article class="slip"><h3>Check ${terms.facts.name} with ${nameOf(desk, from)}</h3><p>Two copies disagree, so replies are paused. Call them on a number you already had. They’ll need to close this plan and offer it again.</p><p><a href="${base}/plan/${key}">See the plan</a></p></article>`)}
${fresh.map(([key, { from, terms }]) => html`<article class="slip"><h3>${nameOf(desk, from)} has a plan for your group</h3><p>${terms.facts.name}, ${when(terms.facts.startDate, terms.facts.endDate)}</p><p><a class="button" href="${base}/plan/${key}">Look at it</a></p></article>`)}
${questions.map(({ from, question, text }) => html`<article class="slip"><h3>${nameOf(desk, from)} asks</h3><p>${text}</p><p>Nothing is booked. If you can do it, offer a plan.</p><div class="actions"><a class="button" href="${base}/new?to=${from}">Offer a plan</a>${button('We can’t take this on', { do: 'decline-question', from, question }, base, 'quiet')}</div></article>`)}
</section>
${heard.length > 0 && html`<section><h2>Plans from others</h2><ul class="rows">${heard.map(([key, { from, state, shared, terms }]) => row('plan/' + key, terms, nameOf(desk, from) + '. ' + (Date.parse(terms.facts.endDate) < now ? 'Finished.' : state === 'open' ? (shared ? 'On, and shared with your people.' : 'On, not shared yet.') : states[state][1] + '.')))}</ul></section>`}
${hosting.length > 0 && html`<section><h2>Plans you’re hosting</h2><ul class="rows">${hosting.map(made => {
    const waiting = waitingOn(made).length;
    return row('hosting/' + made.offer, made.terms, (made.state === 'open' ? 'On.' : 'Off.') + (waiting ? ' ' + many(waiting, 'group hasn’t', 'groups haven’t') + ' confirmed.' : ' Every group has confirmed.'));
  })}</ul></section>`}
${asked.length > 0 && html`<section><h2>Questions you asked</h2><ul class="rows">${asked.map(({ to, text, state }) => html`<li><strong>${text}</strong><span>${nameOf(desk, to)}. ${state === 'declined' ? 'They can’t take this on.' : 'No answer yet. An answer would arrive as a plan.'}</span></li>`)}</ul></section>`}
<section><h2>Your way back in</h2>
<p>There’s no password. Keep this link somewhere safe, because anyone who has it can act for ${desk.name}.</p>
${copyBox('enter', 'Private link for organizers', enter)}
<h2>Your address</h2>
<p>Give this to organizers you’d like to hear from. It isn’t a secret. Anyone can also see <a href="${base}/public">your public page</a>, which lists plans open to everyone.</p>
${copyBox('address', 'Address', address)}</section>`);
}

export function connections(view) {
  const { desk, base, address } = view, known = Object.entries(desk.contacts);
  return frame(view, 'Connections', html`
<h1>Who you deal with</h1>
<p class="lead">Two desks can talk once each has added the other. You can also add someone who has only a phone.</p>
${known.length ? html`<ul class="rows">${known.map(([id, { name, inbox }]) => html`<li><strong>${name}</strong><span>${inbox ? 'Has a desk at ' + new URL(inbox).host : 'By phone or on paper. You’ll pass messages on.'}</span></li>`)}</ul>` : html`<p>Nobody yet.</p>`}
<div class="pair">
<form method="post" action="${base}/do" class="card"><h2>Add a desk</h2><input type="hidden" name="do" value="connect">
<label>Their address<input name="address" type="url" required placeholder="https://…"></label><p>Get it from someone you know, in a way you trust.</p><button>Add</button></form>
<form method="post" action="${base}/do" class="card"><h2>Add someone without one</h2><input type="hidden" name="do" value="add-by-hand">
<label>Their name<input name="name" required maxlength="80" placeholder="Church noticeboard"></label><p>You’ll get words to read out or print.</p><button>Add</button></form>
</div>
${known.some(([, { inbox }]) => inbox) && html`<form method="post" action="${base}/do" class="card"><h2>Ask a question</h2><input type="hidden" name="do" value="ask">
<label>Who to ask<select name="to">${known.filter(([, { inbox }]) => inbox).map(([id, { name }]) => html`<option value="${id}">${name}</option>`)}</select></label>
<label>Your question<input name="text" required maxlength="300" placeholder="Do you have a quiet room on Saturday mornings?"></label>
<p>Could they guess who’s behind it? If so, reword it or don’t send it.</p>
<label class="pick"><input type="checkbox" name="approved" value="yes" required><span>If this came from someone, they’ve approved these exact words and who gets them.</span></label>
<button>Send the question</button></form>`}
<h2>Your address</h2>${copyBox('address', 'Give this to other organizers', address)}`);
}

export function formFrom(desk, { terms, sent }) {
  const { facts, openTo, replyBy } = terms, limits = Object.values(sent).map(({ places }) => places), form = new URLSearchParams();
  const phone = facts.checkAt.match(/^Call (.*) or see /)?.[1] || '';
  const values = { ...facts, phone, date: facts.startDate.slice(0, 10), start: facts.startDate.slice(11, 16), end: facts.endDate.slice(11, 16), open: openTo.kind === 'anyone' ? 'anyone' : 'groups', limit: limits.includes(null) ? 'none' : 'some', replyBy: replyBy?.slice(0, 16) || '', capacity: limits.reduce((sum, places) => sum + places, 0) || '' };
  for (const [name, value] of Object.entries(values)) form.set(name, value);
  for (const [id, { places }] of Object.entries(sent)) { form.append('to', id); if (places !== null) form.set('places-' + id, places); }
  return form;
}
export function newOffer(view, form, problem = null, clashes = []) {
  const { desk, base } = view, chosen = form.getAll('to');
  const field = (name, label, { hint = '', ...more } = {}) => html`<label>${label}${hint && html`<small>${hint}</small>`}<input name="${name}" value="${form.get(name) || ''}" maxlength="300"${Object.entries(more).map(([key, value]) => html` ${key}="${value}"`)}></label>`;
  const radio = (name, value, label, usual) => html`<label class="pick"><input type="radio" name="${name}" value="${value}"${(form.get(name) || usual) === value && html` checked`}><span>${label}</span></label>`;
  const groups = [...Object.entries(desk.contacts), [desk.id, { name: 'People who come to you directly' }]];
  return frame(view, 'Offer a plan', html`
<h1>Offer a plan</h1>
<p class="lead">Only offer what you’ve confirmed. A plan can’t be edited once it’s sent. If something changes, you close it and offer another, so nobody is moved into a plan they didn’t choose.</p>
${problem && html`<p class="problem" role="alert">${problem}</p>`}
<form method="post" action="${base}/do" class="card"><input type="hidden" name="do" value="offer">
${clashes.length > 0 && html`<fieldset><legend>Could anyone mix these up?</legend><p>People may still be following a plan you made for that time. Only tick it if the new plan has a different place, a different way in and its own directions. If you’re not sure, wait.</p>
${clashes.map(({ offer, facts }) => html`<label class="pick"><input type="checkbox" name="apart" value="${offer}"${form.getAll('apart').includes(offer) && html` checked`}><span>Nobody could mix it up with ${facts.name}<small>${facts.location}. ${when(facts.startDate, facts.endDate)}</small></span></label>`)}</fieldset>`}
<h2>What’s happening?</h2>
${field('name', 'Name', { required: '', placeholder: 'Quiet art morning' })}
<div class="trio">${field('date', 'Date', { type: 'date', required: '' })}${field('start', 'Starts', { type: 'time', required: '' })}${field('end', 'Ends', { type: 'time', required: '' })}</div>
<p>Times are for ${desk.zone.replaceAll('_', ' ')}.</p>
${field('location', 'Place', { required: '', placeholder: 'Craft room, Riverbend Library, 12 Mill Street' })}
${field('description', 'What to expect', { placeholder: 'Paint and paper on two tables. Come and go as you like.' })}
${field('welcome', 'Who it’s for', { placeholder: 'Children up to 8, with an adult' })}
${field('cost', 'Cost', { required: '', placeholder: 'Free' })}
${field('access', 'Access', { required: '', hint: 'Include what you can’t promise.', placeholder: 'Step-free. The room next door can be loud.' })}
${field('phone', 'Phone number for checking changes', { hint: 'Optional. A web page is included anyway.', type: 'tel', maxlength: '60' })}
<h2>Who can come?</h2>
<fieldset><legend>Open to</legend>${radio('open', 'groups', 'Only people invited by the groups you choose', 'groups')}${radio('open', 'anyone', 'Anyone. It will also appear on your public page.', 'groups')}</fieldset>
<fieldset><legend>Places</legend>${radio('limit', 'some', 'There’s a limit', 'some')}${radio('limit', 'none', 'Drop in. Nobody is promised a place.', 'some')}
${field('capacity', 'People the whole space can hold', { type: 'number', min: '1', max: '9999' })}</fieldset>
<fieldset><legend>Send it to</legend><p>Give each group its own share. They won’t tell you how many they fill. Count people, not families.</p>
${groups.map(([id, { name }]) => html`<div class="share"><label class="pick"><input type="checkbox" name="to" value="${id}"${chosen.includes(id) && html` checked`}><span>${name}</span></label><label>Places<input type="number" name="places-${id}" min="1" max="9999" value="${form.get('places-' + id) || ''}"></label></div>`)}
<label class="pick"><input type="checkbox" name="named" value="yes"${form.get('named') && html` checked`}><span>If it’s only for groups you choose: they’ve agreed to see each other’s names</span></label></fieldset>
${field('replyBy', 'Reply by', { hint: 'Optional.', type: 'datetime-local' })}
<button>Send the plan</button></form>`);
}

export function hosting(view, reference) {
  const { desk, base } = view, made = desk.party.made[keyOf(desk.id, reference)], { terms, state } = made, open = state === 'open';
  const word = (id, { offer, close, declined }) => {
    if (id === desk.id) return open ? 'You answer these people yourself.' : 'Check that you’ve told everyone who asked to be told.';
    if (declined) return 'They can’t take this one on.';
    if (!open) return close === 'received' ? 'They know it’s off.' : 'Not confirmed. They may still think it’s on.';
    return { received: 'They have it, and read it back correctly.', differs: 'Their copy was wrong. They may still be using it, so call them. Then close this plan and offer it again.', unknown: 'Not confirmed. They may not have it.' }[offer];
  };
  const unreached = waitingOn(made).filter(([id]) => id !== desk.id), byHand = desk.byHand.filter(({ message }) => message.offer === reference);
  return frame(view, terms.facts.name, html`
<h1>${terms.facts.name}</h1>
${sign(states[state], open ? '' : unreached.length ? 'Some groups haven’t confirmed yet.' : 'Every group knows.')}
${byHand.map(item => handBox(desk, base, item))}
<section><h2>Who has it</h2>
<ul class="rows">${Object.entries(made.sent).map(([id, sent]) => html`<li><strong>${id === desk.id ? 'People who come to you directly' : nameOf(desk, id)}</strong><span>${sent.places !== null && many(sent.places, 'place') + '. '}${word(id, sent)}</span>
${id === desk.id ? html`<a href="${base}/plan/${keyOf(desk.id, reference)}">See replies</a>` : !open && sent.close === 'unknown' && !byHand.some(({ message }) => message.to === id) && html`<details><summary>I reached them another way</summary><p>Only say so if they told you they know it’s off.</p>${button('They’ve confirmed', { do: 'confirmed', to: id, offer: reference, of: 'close' }, base)}</details>`}</li>`)}</ul>
<p>You won’t see who’s coming from a group, or how many of its places are taken.</p></section>
<section><h2>What you sent</h2>${facts(terms)}<p>Before traveling: ${linked(terms.facts.checkAt)}</p><p>Reference: ${reference}</p></section>
${open ? html`<details class="card"><summary>Something changed, or it’s off</summary><p>Close this plan. Each group will hear that it’s over and tell its own people. If there’s another plan, offer it next. Nobody’s yes carries over.</p>${button('Close this plan', { do: 'close', offer: reference }, base, 'stop')}</details>` :
    html`<p><a class="button" href="${base}/new?from=${reference}">Offer another plan with these details</a></p>${unreached.length > 0 && html`<p>Keep trying to reach them. Until every group has confirmed, only offer another plan for that time if nobody could mix the two up.</p>`}`}`);
}

export function plan(view, key) {
  const { desk, base, origin, now, once } = view, heard = desk.party.heard[key], { from, offer, state, terms, shared } = heard, extra = desk.plans[key];
  if (!terms) return frame(view, 'Plan', html`<h1>A plan that’s already off</h1><p class="lead">${nameOf(desk, from)} closed ${offer} before its details arrived. There’s nothing to do.</p>`);
  const people = Object.entries(desk.party.people).filter(([, { about }]) => own(about, key)), telling = toTell(desk).filter(item => item.key === key);
  const given = desk.party.given[key] || 0, ours = from === desk.id, link = extra.link && origin + '/i/' + extra.link;
  const words = link && asInvitation(terms).replace(/Would you like to come\?[^\n]*$/, () => 'Would you like to come? Reply here' + (terms.replyBy ? ' by ' + when(terms.replyBy) : '') + ': ' + link + '\nPlease don’t reply in public. It’s fine to pass.');
  const closed = closedToReplies(heard, now);
  const plan = { plan: key };
  return frame(view, terms.facts.name, html`
<h1>${terms.facts.name}</h1>
${sign(states[state], state === 'check' ? 'Replies are paused. Call ' + nameOf(desk, from) + ' on a number you already had. They’ll need to close this plan and offer it again.' : '')}
${telling.map(item => tellBox(desk, base, item, 'plan'))}
${state === 'open' && !shared && html`<section class="slip"><h2>Would this suit your people?</h2><p>${terms.places === undefined ? 'It’s a drop-in, so nobody is promised a place.' : 'You can promise ' + many(terms.places, 'place') + '.'} ${nameOf(desk, from)} won’t be told who you invite.</p>
<div class="actions">${button(desk.app ? 'Show it in our app' : 'Get the invitation', { do: 'share', ...plan }, base)}${!ours && button('Pass on this one', { do: 'pass', ...plan }, base, 'quiet')}</div></section>`}
${state === 'closed' && shared && !desk.app && html`<section class="slip"><h2>Tell your group</h2>${copyBox('off', 'Paste this where you shared the invitation, and edit the original post', offWords(desk, key))}</section>`}
${desk.app && shared && html`<section><h2>In your app</h2><p>${!appKnows(desk, key) ? 'Your app hasn’t confirmed the latest update. We’ll keep trying.' + (state === 'open' ? '' : ' Until it does, it may still say the plan is on, so tell people yourself.') : { open: 'Your app has this plan.', closed: 'Your app knows it’s off.', check: 'Your app has paused replies.' }[state]} Replies stay there, so you won’t see them here.</p></section>`}
${link && !closed && html`<section><h2>Invite people</h2>${copyBox('invite', 'Paste this into your group, or send it to one person', words)}<p>Anyone with the link can reply. They don’t need an account.</p></section>`}
${link && html`<section><h2>${state === 'closed' ? 'Who was coming' : 'Who’s coming'}</h2>
<p>${terms.places === undefined ? many(people.length, 'reply', 'replies') + '.' : given + ' of ' + many(terms.places, 'place') + ' promised.'} ${ours ? '' : nameOf(desk, from) + ' can’t see this.'}</p>
${people.length > 0 && html`<ul class="rows">${people.map(([person, { note, contact, about }]) => html`<li><strong>${note || 'Someone who didn’t leave a name'}</strong><span>${about[key].reply === 'yes' ? (terms.places === undefined ? 'Coming.' : many(about[key].places, 'place') + '.') : 'Was coming.'} ${contact ? 'Tell them about changes: ' + contact : 'Will check their page before traveling.'}</span>${about[key].reply === 'yes' && html`<details><summary>Remove</summary><p>Their page will stop working. The place isn’t given to anyone else.</p>${button('Remove this reply', { do: 'remove-person', person, ...plan }, base, 'stop')}</details>`}</li>`)}</ul>`}
${!closed && html`<details class="card"><summary>Someone told you another way</summary><form method="post" action="${base}/do"><input type="hidden" name="do" value="add-person"><input type="hidden" name="plan" value="${key}"><input type="hidden" name="once" value="${once}">
<label>What you call them<input name="name" required maxlength="60"></label><label>How many people<input name="places" type="number" min="1" max="20" value="1" required></label><label>How you’ll reach them if it’s off or in doubt<input name="contact" required maxlength="120" placeholder="Messenger"></label><button>Write it down</button></form></details>`}</section>`}
<section><h2>The plan</h2>${facts(terms)}<p>From ${nameOf(desk, from)}. Before traveling: ${linked(terms.facts.checkAt)}</p><p>Reference: ${offer}</p></section>`);
}

export function invitation({ desk, heard, closed, once, form = new URLSearchParams(), problem = null }) {
  const { terms, state } = heard;
  if (!terms) return message('This plan is off', 'Please don’t travel.');
  return page(terms.facts.name, html`
<p class="from">From ${desk.name}</p>
<h1>${terms.facts.name}</h1>
${state !== 'open' ? sign([states[state][0], state === 'closed' ? 'This plan is off' : 'The details are being checked'], 'Please don’t travel.') : ''}
${facts(terms)}
<p>Before you travel: ${linked(terms.facts.checkAt)}</p>
${problem && html`<p class="problem" role="alert">${problem}</p>`}
${closed ? state === 'open' && html`<p class="lead">${closed}</p>` : html`<form method="post" class="card"><input type="hidden" name="once" value="${once}">
<h2>Would you like to come?</h2>
<label>How many people, including you?<input name="places" type="number" min="1" max="20" required value="${form.get('places') || 1}"></label>
<label>What should ${desk.name} call you?<small>Optional. A first name is plenty. Leave out children’s names.</small><input name="name" maxlength="60" value="${form.get('name') || ''}" autocomplete="off"></label>
<fieldset><legend>If it’s called off, or the details are in doubt, how will you find out?</legend>
<label class="pick"><input type="radio" name="way" value="check"${form.get('way') !== 'tell' && html` checked`}><span>I’ll check my page before I leave</span></label>
<label class="pick"><input type="radio" name="way" value="tell"${form.get('way') === 'tell' && html` checked`}><span>Please tell me</span></label>
<label>Where they can reach you<small>Only if you’d like to be told.</small><input name="contact" maxlength="120" value="${form.get('contact') || ''}" placeholder="Text 555 0142"></label></fieldset>
<p>Only ${desk.name} and whoever runs this website can see your reply. It’s deleted two weeks after the plan ends.</p>
<div class="actions"><button name="answer" value="yes">Yes, count us in</button><button name="answer" value="no" class="quiet" formnovalidate>No thanks</button></div></form>`}`, { preview: 'You’re invited' });
}

export function mine({ desk, heard, person, key, link }) {
  const { terms, state } = heard, { places } = person.about[key], open = state === 'open';
  return page(open ? 'You’re coming' : 'Please don’t travel', html`
<p class="from">From ${desk.name}</p>
<h1>${terms?.facts.name || 'Your plan'}</h1>
${open ? sign(['on', 'It’s on'], places ? 'You have ' + many(places, 'place') + '.' : 'It’s a drop-in, so no place is held for you.') : state === 'closed' ? sign(['off', 'It’s off'], 'Please don’t travel. If there’s another plan, you’d be asked again.') : sign(['wait', 'The details are being checked'], 'Please don’t travel. Look here again later.')}
${open && facts(terms)}
${open && html`<p class="lead">${person.contact ? desk.name + ' will tell you if it’s off or in doubt. It’s still worth checking this page before you leave.' : 'Nobody will message you, so check this page before you leave.'}</p>
<p>You can also check with the host: ${linked(terms.facts.checkAt)}</p>`}
${copyBox('mine', 'Your private page. Save this link.', link)}
<details class="card"><summary>${open ? 'I can’t come after all' : 'Delete my reply'}</summary><p>Your reply will be deleted. You don’t need to give a reason.</p><form method="post"><button class="stop" name="do" value="leave">${open ? 'Take me off the list' : 'Delete it'}</button></form></details>`);
}
export const door = () => page('Your private page', html`
<h1>Your private page</h1>
<p class="lead">This shows whether your plan is still on. You only need to do this once on each device.</p>
<form method="post"><button name="do" value="open">Show my page</button></form>`);

export const status = (desk, { state, terms }) => page(state === 'open' ? 'It’s on' : 'It’s off', html`
<p class="from">From ${desk.name}</p>
<h1>${terms.facts.name}</h1>
${sign(states[state], state === 'open' ? '' : 'Please don’t travel.')}
${state === 'open' && facts(terms)}
<p>This is ${desk.name}’s own page, so it’s the one to trust if someone’s copy says something else.</p>`);
