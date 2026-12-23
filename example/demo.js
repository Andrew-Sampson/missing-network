// Starts a pretend Saturday on this computer: a library, a group on Facebook, a group with its own app, and nobody else's server.
// Each desk is its own server with its own records. Everything disappears when you stop it.
import { createApp } from './app.js';
import { createGroupApp } from './group-app.js';
import { memoryStore } from './store.js';
import { assets, createPost, listen, quietly } from './server.js';
import { html, page } from './pages.js';
import Draft0 from '../protocol/model.js';

export async function startDemo({ port = 4100, zone = Intl.DateTimeFormat().resolvedOptions().timeZone } = {}) {
  const at = n => 'http://localhost:' + (port + n), crossed = [], posts = [], servers = [], clocks = [];
  const names = {}, send = createPost({ allowLocal: true }), ours = new Set([1, 2, 3, 4].map(at));
  // The demo watches the wire so that you can see everything one party told another.
  // It delivers only to the servers it started, whatever address someone types in.
  const post = async (url, envelope) => {
    const ok = ours.has(new URL(url).origin) && await send(url, envelope), value = JSON.parse(JSON.parse(envelope).body);
    crossed.push({ ok, value });
    return ok;
  };
  const serve = async (n, handle) => { servers.push(await listen({ handle, port: port + n, host: 'localhost', limit: 1000 })); };
  const desk = async (n, options) => {
    const app = createApp({ store: memoryStore(), post, origin: at(n), assets, signups: false, later: quietly });
    await serve(n, app.fetch);
    clocks.push(setInterval(() => quietly(app.tick()), 2e3));
    const made = await app.createDesk({ zone, ...options });
    names[made.id] = options.name;
    return { ...made, app };
  };
  const library = await desk(1, { name: 'Riverbend Library' });
  const parents = await desk(2, { name: 'Riverbend Parents' });
  const circle = createGroupApp({ name: 'Cedar Circle', members: ['Luis', 'Priya', 'Mei'], origin: at(4), assets });
  const cedar = await desk(3, { name: 'Cedar Circle', app: { url: at(4) + '/plans' } });
  circle.trust(cedar.key);
  await serve(4, circle.fetch);
  for (const group of [parents, cedar]) {
    await library.app.connect(library.id, group.address);
    await group.app.connect(group.id, library.address);
  }

  // The Saturday after next, so the sample plan is always ahead.
  const ahead = new Date(Date.now() + 7 * 864e5);
  ahead.setUTCDate(ahead.getUTCDate() + 6 - ahead.getUTCDay());
  const day = ahead.toISOString().slice(0, 10);
  const sample = at(1) + '/d/' + library.id + '/new?' + new URLSearchParams([...Object.entries({
    name: 'Quiet art morning', date: day, start: '10:00', end: '11:30', location: 'Craft room, Riverbend Library, 12 Mill Street',
    description: 'Paint and paper on two tables. Come and go as you like.', welcome: 'Children up to 8, with an adult', cost: 'Free',
    access: 'Step-free. The room next door can be loud.', phone: '555 0100', open: 'anyone', limit: 'some', capacity: 16,
    ['places-' + parents.id]: 6, ['places-' + cedar.id]: 6, ['places-' + library.id]: 4
  }), ...[parents, cedar, library].map(({ id }) => ['to', id])]);
  const linked = text => text.split(/(https?:\/\/\S+)/).map((part, i) => i % 2 ? html`<a href="${part}">${part}</a>` : part);
  const hub = () => page('A pretend Saturday', html`
<h1>One plan, three places people already are</h1>
<p class="lead">A library has a room. One group uses Facebook, one has its own app, and someone belongs to neither. Everyone here is made up, and nothing leaves this computer.</p>
<h2>Try this</h2>
<ol class="steps">
<li><strong>The library offers a room.</strong> <a href="${library.enter}">Open its desk</a>, come back here, then <a href="${sample}">send this sample plan</a>. Six places go to each group and four to people who come directly.</li>
<li><strong>A parent hears on Facebook.</strong> <a href="${parents.enter}">Open Riverbend Parents’ desk</a>, get the invitation and paste it into <a href="/group">their group</a>. Then follow the link and reply.</li>
<li><strong>A member hears in their own app.</strong> <a href="${cedar.enter}">Open Cedar Circle’s desk</a> and show the plan. Then reply as someone in <a href="${at(4)}">their app</a>.</li>
<li><strong>A neighbor belongs to neither.</strong> Start from <a href="${at(1)}/d/${library.id}/public">the library’s public page</a> and reply. No account needed.</li>
<li><strong>What does everyone know?</strong> Read <a href="/crossed">every message that crossed</a>. Nobody’s name or reply is in it.</li>
<li><strong>The room falls through.</strong> Close the plan from the library’s desk. Then look at each person’s page again.</li>
</ol>
<h2>All the seats</h2>
<ul class="rows">
<li><a href="${library.enter}"><strong>Riverbend Library’s organizer</strong><span>Offer a plan. Close it later and see who has confirmed.</span></a></li>
<li><a href="${parents.enter}"><strong>Riverbend Parents’ organizer</strong><span>Their group is on Facebook, so they paste an invitation into it.</span></a></li>
<li><a href="/group"><strong>Riverbend Parents’ group</strong><span>A stand-in for the Facebook group. Paste there, then open the link as a member.</span></a></li>
<li><a href="${cedar.enter}"><strong>Cedar Circle’s organizer</strong><span>They show plans in their own app.</span></a></li>
<li><a href="${at(4)}"><strong>Cedar Circle’s app</strong><span>A stand-in for a group’s own app.</span></a></li>
<li><a href="${at(1)}/d/${library.id}/public"><strong>Someone in neither group</strong><span>The library’s public page. No account needed.</span></a></li>
</ul>`);
  const group = () => page('Riverbend Parents’ group', html`
<h1>Riverbend Parents’ group</h1><p class="lead">This stands in for a Facebook group. Facebook has no way for an app to post in one, so a person pastes.</p>
<form method="post" class="card"><label>Write a post<textarea name="text" rows="6" required maxlength="4000"></textarea></label><button>Post</button></form>
${posts.map(text => html`<article class="card"><p class="words">${linked(text)}</p></article>`).reverse()}`, { home: { path: '/', name: 'A pretend Saturday', links: '' } });
  const wire = () => page('What crossed', html`
<h1>What crossed between them</h1><p class="lead">This is every message that left one desk for another, and every update from a desk to its own group’s app.</p>
<p><a href="/crossed">Refresh</a></p>
${crossed.length ? crossed.map(({ ok, value }) => value.draft ? html`<article class="slip"><h3>${names[value.from]} to ${names[value.to]}: ${value.type}</h3><p class="words">${Draft0.asText(value, names)}</p>${!ok && html`<p><strong>This didn’t arrive. It will be tried again.</strong></p>`}</article>` :
    html`<article class="card"><h3>Cedar Circle’s desk to its app: plan ${value.state}</h3><p>This stays inside Cedar Circle.</p></article>`).reverse() : html`<p>Nothing yet.</p>`}`, { home: { path: '/', name: 'A pretend Saturday', links: '' } });
  await serve(0, async request => {
    const { pathname } = new URL(request.url);
    if (Object.hasOwn(assets, pathname)) return new Response(assets[pathname].text, { headers: { 'content-type': assets[pathname].type } });
    if (pathname === '/group' && request.method === 'POST') {
      if (request.headers.get('origin') !== at(0)) return new Response(null, { status: 403 });
      posts.push(new URLSearchParams(await request.text()).get('text') || '');
      return new Response(null, { status: 303, headers: { location: '/group' } });
    }
    const body = { '/': hub, '/group': group, '/crossed': wire }[pathname];
    return body ? new Response(body(), { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'referrer-policy': 'same-origin' } }) : new Response('Not found', { status: 404 });
  });
  return {
    url: at(0), library, parents, cedar, circle, crossed,
    async stop() { clocks.forEach(clearInterval); await Promise.all(servers.map(server => new Promise(resolve => { server.close(resolve); server.closeAllConnections(); }))); }
  };
}

if (process.argv[1]?.endsWith('demo.js')) {
  const demo = await startDemo({ port: +process.env.PORT || 4100 });
  console.log('Open ' + demo.url + '\nPress Ctrl+C to stop. Nothing is kept.');
}
