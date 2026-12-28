// A stand-in for a group's own app. It has no real app's code or data.
// To connect a real app, write the one function marked below. Members, replies and notices stay in the app.
// This one keeps everything in memory, so a restart forgets it all. A real app must save before it answers,
// because the desk stops sending an update once it hears a 2xx.
import { unseal } from './sign.js';
import { html, page } from './pages.js';
import Draft0 from '../protocol/model.js';
const { when } = Draft0;

const KEEP = 14 * 864e5;

export function createGroupApp({ name, members, origin, assets = {}, now = Date.now }) {
  const plans = new Map(), notices = Object.fromEntries(members.map(member => [member, []]));
  let deskKey = null;
  // Two weeks after a plan ends, it goes, and an old copy can't bring it back.
  const ended = ({ facts }) => Date.parse(facts.endDate) + KEEP <= now();
  const tidy = () => { for (const [id, plan] of plans) if (ended(plan)) plans.delete(id); };

  // ── The connection. A desk sends the latest state of one plan: on, paused or off. ──
  function update({ plan: id, number, state, ...details }) {
    const known = plans.get(id);
    // Updates can repeat or arrive late. The highest number wins, and off is final, even if it's the first thing to arrive.
    if (known && (number <= known.number || known.state === 'off')) return;
    const plan = { replies: {}, held: {}, shown: false, ...known, ...details, id, number, state };
    if (ended(plan)) return;
    plans.set(id, plan);
    if (state === 'on' && !plan.shown) {
      plan.shown = true;
      for (const member of members) notices[member].push('New meetup: ' + plan.facts.name);
    }
    if (state === 'paused') for (const member of Object.keys(plan.replies)) notices[member].push('The details of ' + plan.facts.name + ' are being checked. Please don’t travel yet.');
    if (state === 'off') {
      // Being told not to travel can't wait for quiet hours.
      for (const member of Object.keys(plan.replies)) notices[member].push(plan.facts.name + ' is off. Please don’t travel.');
      plan.replies = {};
      plan.held = {};
    }
  }
  async function receive(request) {
    const opened = await unseal('plan', await request.text());
    tidy();
    if (!opened || opened.key !== deskKey) return new Response(null, { status: 403 });
    update(opened.value);
    return new Response(null, { status: 202 });
  }

  // ── Everything below is what an app like this already has. ──
  // "held" is the most each member has asked for. If someone cancels, nobody else is offered their places,
  // so nobody can tell that they left.
  const heldByOthers = ({ held }, member) => Object.entries(held).reduce((sum, [other, count]) => sum + (other === member ? 0 : count), 0);
  const late = ({ facts, replyBy }) => Math.min(Date.parse(facts.startDate), replyBy ? Date.parse(replyBy) : Infinity) <= now();
  function reply(member, id, count) {
    const plan = plans.get(id);
    if (!plan || plan.state !== 'on' || !(count >= 0 && count <= 20)) return;
    if (count === 0) delete plan.replies[member];
    else if (late(plan)) notices[member].push('The time to reply to ' + plan.facts.name + ' has passed.');
    else if (plan.places !== null && heldByOthers(plan, member) + count > plan.places) notices[member].push('There isn’t room for ' + count + ' at ' + plan.facts.name + '.');
    else {
      plan.replies[member] = count;
      plan.held[member] = Math.max(count, plan.held[member] || 0);
    }
  }
  const card = (member, plan) => {
    const { id, state, facts, places, replies } = plan, mine = replies[member], hidden = html`<input type="hidden" name="plan" value="${id}">`;
    return html`<article class="card"><h3>${facts.name}</h3>
<p class="sign ${{ on: 'on', off: 'off', paused: 'wait' }[state]}"><strong>${{ on: 'This meetup is on', off: 'This meetup is off', paused: 'Details are being checked' }[state]}</strong></p>
${state === 'on' && html`<p>${when(facts.startDate, facts.endDate)}<br>${facts.location}<br>Cost: ${facts.cost}<br>Access: ${facts.access}</p>
${mine > 0 && html`<p>You said ${mine} ${mine === 1 ? 'person is' : 'people are'} coming.</p>`}
${late(plan) ? html`<p>The time to reply has passed.</p>` : html`<form method="post">${hidden}<label>How many of you are coming?<input name="count" type="number" min="1" max="20" value="${mine || 1}"></label><p>If you’re coming, we’ll tell you here if it’s off or the details are in doubt.</p><button>${mine ? 'Change my reply' : 'Count us in'}</button></form>`}
${mine > 0 && html`<form method="post">${hidden}<button name="count" value="0" class="quiet">We can’t come</button></form>`}`}</article>`;
  };
  async function handle(request) {
    const url = new URL(request.url), member = decodeURIComponent(url.pathname.slice(1));
    const reply200 = body => new Response(body, { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'referrer-policy': 'same-origin' } });
    if (Object.hasOwn(assets, url.pathname)) return new Response(assets[url.pathname].text, { headers: { 'content-type': assets[url.pathname].type } });
    if (url.pathname === '/plans' && request.method === 'POST') return receive(request);
    if (url.pathname === '/') return reply200(page(name, html`<h1>${name}</h1><p class="lead">A pretend app for one group. Choose who you are.</p><ul class="rows">${members.map(member => html`<li><a href="/${member}"><strong>${member}</strong></a></li>`)}</ul>`));
    if (!members.includes(member)) return new Response('Not found', { status: 404 });
    tidy();
    if (request.method === 'POST') {
      if (request.headers.get('origin') !== origin) return new Response(null, { status: 403 });
      const form = new URLSearchParams(await request.text());
      reply(member, form.get('plan'), Math.trunc(+form.get('count')));
      return new Response(null, { status: 303, headers: { location: '/' + encodeURIComponent(member) } });
    }
    // A plan that was never on here has nothing to show.
    const shown = [...plans.values()].filter(({ shown }) => shown).reverse();
    return reply200(page(name, html`<h1>Hello, ${member}</h1>
${notices[member].length > 0 && html`<h2>Notices</h2><ul class="rows">${notices[member].slice(-5).reverse().map(text => html`<li>${text}</li>`)}</ul>`}
<h2>Meetups</h2>${shown.length ? shown.map(plan => card(member, plan)) : html`<p>None yet.</p>`}`, { home: { path: '/', name, links: '' } }));
  }
  return { fetch: handle, trust: key => { deskKey = key; }, plans, notices };
}
