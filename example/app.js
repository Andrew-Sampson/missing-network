// The whole example as one function: a web Request goes in and a Response comes out.
// It needs a store and a way to post. server.js supplies both for Node. Another host could supply its own.
import Draft0 from '../protocol/model.js';
import * as records from './desk.js';
import * as pages from './pages.js';
import { hash, idFor, isSigned, makeKeys, ownsId, reference, seal, signAddress, token, unseal } from './sign.js';
const { DRAFT, isValid } = Draft0;
const { Problem, own, keyOf, oneLine } = records;
const LIMIT = 64 * 1024;
const zones = new Set(Intl.supportedValuesOf('timeZone'));

const headers = {
  // Page addresses here are private links. None is cached, framed, indexed, or repeated in the request for a stylesheet.
  'cache-control': 'no-store', 'referrer-policy': 'strict-origin', 'x-content-type-options': 'nosniff', 'x-robots-tag': 'noindex',
  'content-security-policy': "default-src 'none'; style-src 'self'; script-src 'self'; img-src 'self'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'"
};
const show = (page, status = 200, more = {}) => new Response(page, { status, headers: { ...headers, 'content-type': 'text/html; charset=utf-8', ...more } });
const go = (path, more = {}) => new Response(null, { status: 303, headers: { ...headers, location: path, ...more } });
const plain = (status, text = '') => new Response(text, { status, headers });

// An address holds everything another organizer needs: where to send, whose key to trust and what to call them.
export function readAddress(address) {
  try {
    const url = new URL(String(address).trim()), id = url.pathname.split('/')[2], details = new URLSearchParams(url.hash.slice(1));
    if (!/^\/d\/[a-z0-9]+(-[a-z0-9]+)*$/.test(url.pathname) || !details.get('key')) return null;
    return { id, name: details.get('name') || id, key: details.get('key'), signature: details.get('sig'), inbox: url.origin + '/d/' + id + '/inbox' };
  } catch { return null; }
}

export function createApp({ store, post, origin, assets = {}, title = 'Missing Network example', signups = true, now = Date.now, later = promise => promise }) {
  origin = new URL(origin).origin;
  const secure = origin.startsWith('https:') ? '; Secure' : '';
  const cookieOf = id => 'desk-' + id.slice(-12);
  const addressOf = async ({ id, name, keys }) => origin + '/d/' + id + '#' + new URLSearchParams({ key: keys.key, name, sig: await signAddress(keys, origin + '/d/' + id + '/inbox', name) });
  const find = async id => (await store.get('desk/' + id))?.value ?? null;

  // Read, change, save. If someone saved in between, start again from what they saved.
  async function change(id, edit) {
    for (let attempt = 0; attempt < 50; attempt++) {
      const entry = await store.get('desk/' + id);
      if (!entry) return null;
      records.forget(entry.value, now());
      const result = await edit(entry.value) ?? {};
      if (await store.put('desk/' + id, entry.value, entry.version, records.nextWake(entry.value))) {
        if (entry.value.outbox.length) later(send(id));
        return result;
      }
    }
    throw new Problem('This desk is busy. Please try again.');
  }
  // Links are saved before the record that mentions them. A crash in between leaves a link nobody has, not a page that's missing.
  const link = (name, value, until) => store.put('link/' + name, value, null, until);
  const unlink = name => store.remove('link/' + name);
  const until = facts => Date.parse(facts.endDate) + records.KEEP;

  // Delivery happens after a change is saved, so a crash can repeat a message but never lose one. The rules expect repeats.
  const sending = new Set(), urgent = ({ message, update }) => message?.type === 'close' || update?.state === 'off';
  async function send(id) {
    if (sending.has(id)) return;
    sending.add(id);
    try {
      for (let desk; (desk = await find(id));) {
        // A few at a time, with bad news first.
        const due = desk.outbox.filter(({ next }) => next <= now()).sort((a, b) => urgent(b) - urgent(a)).slice(0, 20);
        if (!due.length) return;
        const results = await Promise.all(due.map(async ({ n, to, message, update }) => {
          const url = message ? own(desk.contacts, to)?.inbox : desk.app?.url;
          if (!url) return { n, ok: true };
          const envelope = await seal(desk.keys, message ? 'message' : 'plan', message || update);
          return { n, ok: await deliver(url, envelope) };
        }));
        await change(id, desk => records.afterSending(desk, results, now()));
      }
    } finally { sending.delete(id); }
  }
  async function deliver(url, envelope) {
    try {
      // Two desks on one server don't need the internet between them.
      return url.startsWith(origin + '/') ? (await handle(new Request(url, { method: 'POST', body: envelope }))).ok : await post(url, envelope);
    } catch { return false; }
  }
  async function receive(id, request) {
    const envelope = await request.text(), desk = await find(id);
    if (!desk) return plain(404);
    const opened = envelope.length <= LIMIT ? await unseal('message', envelope) : null;
    if (!opened || !isValid(opened.value) || opened.value.to !== id) return plain(400);
    const sender = own(desk.contacts, opened.value.from);
    // Only desks the organizer has added can reach this one. Their key was checked against their ID when they were added.
    if (!sender?.key || sender.key !== opened.key) return plain(403);
    const { kept } = await change(id, desk => ({ kept: records.take(desk, opened.value, now()) }));
    // Anything but a 2xx means the sender keeps trying, and its organizer keeps seeing “not confirmed”.
    return plain(kept ? 202 : 503);
  }

  async function createDesk({ name, zone = 'UTC', app = null }) {
    const words = oneLine(name, 80);
    if (!words) throw new Problem('What should other organizers call you?');
    if (!zones.has(zone) && zone !== 'UTC') throw new Problem('Choose a time zone.');
    const keys = await makeKeys(), secret = token(), id = await idFor(words, keys.key);
    const desk = records.newDesk({ id, name: words, zone, keys, organizer: await hash(secret), app, now: now() });
    await store.put('desk/' + id, desk, null);
    return { id, secret, key: keys.key, address: await addressOf(desk), enter: origin + '/d/' + id + '/enter/' + secret };
  }
  async function connect(id, address) {
    const contact = readAddress(address);
    if (!contact || !await ownsId(contact.id, contact.key) || !await isSigned(contact)) throw new Problem('That doesn’t look like a desk’s address. Copy all of it, including the part after the #.');
    await change(id, desk => records.connect(desk, contact));
  }

  const secretIn = (request, id) => (request.headers.get('cookie') || '').split(/;\s*/).find(part => part.startsWith(cookieOf(id) + '='))?.split('=')[1];
  const keep = (id, secret) => ({ 'set-cookie': cookieOf(id) + '=' + secret + '; Path=/d/' + id + '; HttpOnly; SameSite=Lax; Max-Age=31536000' + secure });

  function readOffer(desk, form) {
    const get = name => oneLine(form.get(name)), day = get('date');
    const missing = Object.entries({ name: 'what it is', date: 'the date', start: 'a start time', end: 'an end time', location: 'the place', cost: 'the cost', access: 'access' })
      .filter(([field]) => !get(field)).map(([, words]) => words);
    if (missing.length) throw new Problem('Still needed: ' + missing.join(', ') + '.');
    const time = (at, what) => records.withOffset(at, desk.zone) || (() => { throw new Problem('Check ' + what + '. That time doesn’t exist in ' + desk.zone.replaceAll('_', ' ') + '.'); })();
    const startDate = time(day + 'T' + get('start'), 'the start time'), endDate = time(day + 'T' + get('end'), 'the end time');
    if (Date.parse(endDate) <= Date.parse(startDate)) throw new Problem('The end time should be after the start time.');
    const number = (value, what) => {
      if (!/^\d{1,4}$/.test(value)) throw new Problem('Give a number of places for ' + what + '.');
      return +value;
    };
    const dropIn = form.get('limit') === 'none', to = {};
    for (const id of form.getAll('to')) to[id] = dropIn ? null : number(get('places-' + id), records.nameOf(desk, id));
    const facts = { name: get('name'), startDate, endDate, location: get('location'), cost: get('cost'), access: get('access') };
    for (const field of ['description', 'welcome']) if (get(field)) facts[field] = get(field);
    if (form.get('open') !== 'anyone' && Object.keys(to).length > 1 && !form.get('named')) throw new Problem('Each group will see the others’ names. Check that they’ve all agreed to that.');
    return {
      facts, to, openTo: form.get('open') === 'anyone' ? 'anyone' : 'groups', phone: oneLine(form.get('phone'), 60),
      replyBy: get('replyBy') ? time(get('replyBy'), 'the reply date') : null,
      capacity: dropIn ? null : number(get('capacity'), 'the whole space'), apart: form.getAll('apart')
    };
  }

  // Each reply form carries a random word, so pressing the button twice, or again after a lost answer, books once.
  const isOnce = word => /^[\w-]{24}$/.test(word || '');
  const personFor = async word => 'p-' + (await hash(word)).slice(0, 24);

  // What an organizer can do. Each returns the page to show next.
  const tasks = {
    async connect(id, form) { await connect(id, form.get('address')); return '/connections'; },
    async 'add-by-hand'(id, form) {
      const name = oneLine(form.get('name'), 80);
      if (!name) throw new Problem('Who are they?');
      const { key } = await makeKeys(), contact = await idFor(name, key);
      await change(id, desk => records.connect(desk, { id: contact, name }));
      return '/connections';
    },
    async ask(id, form) {
      if (!form.get('approved')) throw new Problem('Only send a question that the person behind it has approved, word for word.');
      const name = reference();
      await change(id, desk => records.ask(desk, { to: form.get('to'), text: form.get('text'), reference: name }, now()));
      return '';
    },
    async 'decline-question'(id, form) {
      await change(id, desk => { records.run(desk, { do: 'decline', to: form.get('from'), question: form.get('question') }, now()); });
      return '';
    },
    async offer(id, form) {
      const name = reference(), key = keyOf(id, name), status = token(), invite = token();
      const { phone, ...plan } = readOffer(await find(id), form);
      plan.facts.checkAt = (phone ? 'Call ' + phone + ' or see ' : '') + origin + '/s/' + status;
      await link(status, { desk: id, made: name }, until(plan.facts));
      await link(invite, { desk: id, plan: key }, until(plan.facts));
      try {
        await change(id, desk => {
          records.offer(desk, { reference: name, ...plan }, now());
          desk.plans[key] ??= { at: now(), link: null };
          // Anyone may come, so the host's own page can take replies straight away.
          if (plan.openTo === 'anyone' && own(desk.party.heard, key)) records.share(desk, key, invite, now());
        });
      } catch (error) {
        await unlink(status);
        await unlink(invite);
        throw error;
      }
      return '/hosting/' + name;
    },
    async close(id, form) {
      await change(id, desk => { records.close(desk, form.get('offer'), now()); });
      return '/hosting/' + form.get('offer');
    },
    async share(id, form) {
      const key = form.get('plan'), desk = await find(id), heard = own(desk.party.heard, key);
      if (!heard?.terms) throw new Problem('This plan isn’t open, so it can’t be shared.');
      const name = desk.plans[key].link || token();
      await link(name, { desk: id, plan: key }, until(heard.terms.facts));
      await change(id, desk => { records.share(desk, key, name, now()); });
      return '/plan/' + key;
    },
    async pass(id, form) {
      const key = form.get('plan');
      const { said } = await change(id, desk => {
        const heard = own(desk.party.heard, key);
        if (!heard) throw new Problem('That plan has gone.');
        return { said: records.run(desk, { do: 'decline', host: heard.from, offer: heard.offer }, now()) };
      });
      if (said.length) throw new Problem(said.join(' '));
      return '';
    },
    async told(id, form) {
      await change(id, desk => { records.told(desk, form.get('person'), form.get('plan'), form.get('kind')); });
      return form.get('back') === 'plan' ? '/plan/' + form.get('plan') : '';
    },
    async confirmed(id, form) {
      const of = form.get('of') === 'close' ? 'close' : 'offer';
      await change(id, desk => { records.confirmed(desk, { to: form.get('to'), offer: form.get('offer'), of }, now()); });
      return '/hosting/' + form.get('offer');
    },
    // Someone replied by message instead of using the link, so the organizer writes it down.
    async 'add-person'(id, form) {
      if (!isOnce(form.get('once'))) throw new Problem('Go back to the plan and try again.');
      const person = await personFor(form.get('once'));
      await change(id, desk => { records.accept(desk, form.get('plan'), { person, name: form.get('name'), contact: form.get('contact'), places: +form.get('places') }, now()); });
      return '/plan/' + form.get('plan');
    },
    async 'remove-person'(id, form) {
      await change(id, desk => { records.leave(desk, form.get('person')); });
      return '/plan/' + form.get('plan');
    }
  };

  async function desks(request, [id, page = '', ...rest], url) {
    const base = '/d/' + id, posting = request.method === 'POST';
    if (page === 'inbox' && !rest.length) return posting ? receive(id, request) : plain(405);
    const desk = await find(id);
    if (!desk) return missing();
    if (page === 'enter' && rest.length === 1) {
      // Opening the link shows a button first. Previews fetch links too, and they shouldn't be let in.
      if (await hash(rest[0]) !== desk.organizer) return missing();
      return posting ? go(base, keep(id, rest[0])) : show(pages.enter(desk));
    }
    const address = await addressOf(desk), front = () => show(pages.publicDesk(desk, { address, now: now() }));
    // Organizers can look at this too, without signing out.
    if (page === 'public' && !rest.length && !posting) return front();
    const secret = secretIn(request, id);
    if (!secret || await hash(secret) !== desk.organizer) {
      return page || posting ? show(pages.message('This page is for the organizer', 'Open it with your private link.'), 403) : front();
    }
    const mine = { desk, base, origin, now: now(), address, once: token(), enter: origin + base + '/enter/' + secret };
    if (posting) {
      if (page !== 'do') return missing();
      const form = new URLSearchParams(await request.text()), task = own(tasks, form.get('do'));
      if (!task) return missing();
      try { return go(base + await task(id, form)); } catch (error) {
        if (!(error instanceof Problem)) throw error;
        // Keep what they typed.
        if (form.get('do') === 'offer') return show(pages.newOffer(mine, form, error.message, error.clashes), 422);
        return show(pages.message('That didn’t go through', error.message, base), 422);
      }
    }
    const key = rest.join('/');
    switch (page) {
      case '': return show(pages.desk(mine));
      case 'connections': return show(pages.connections(mine));
      case 'new': {
        const earlier = own(desk.party.made, keyOf(id, url.searchParams.get('from')));
        // A link can fill in the form. Only the organizer can send it.
        return show(pages.newOffer(mine, earlier ? pages.formFrom(desk, earlier) : url.searchParams));
      }
      case 'plan': return own(desk.party.heard, key) ? show(pages.plan(mine, key)) : missing();
      case 'hosting': return own(desk.party.made, keyOf(id, key)) ? show(pages.hosting(mine, key)) : missing();
      default: return missing();
    }
  }
  const missing = () => show(pages.message('This page isn’t here', 'The link may be incomplete, or the plan may have finished and been deleted.'), 404);

  // The three links that people without an account can open.
  async function visitors(request, [kind, name]) {
    const found = /^[\w-]{10,60}$/.test(name) ? (await store.get('link/' + name))?.value : null;
    const desk = found && await find(found.desk), posting = request.method === 'POST';
    const form = new URLSearchParams(posting ? await request.text() : '');
    if (kind === 'p') {
      // A preview fetches links too. Until someone presses a button, every private page looks the same, even one that's gone.
      const cookie = 'mine-' + name.slice(0, 12), known = (request.headers.get('cookie') || '').split(/;\s*/).includes(cookie + '=yes');
      if (!posting && !known) return show(pages.door());
      const heard = found?.person && desk && own(desk.party.heard, found.plan), person = heard && own(desk.party.people, found.person);
      if (!person) return missing();
      if (form.get('do') === 'leave') {
        await change(desk.id, desk => { records.leave(desk, found.person); });
        await unlink(name);
        return show(pages.message('Your reply is gone', 'You’re off the list, and your details have been deleted.' + (heard.from === desk.id ? '' : ' The host never had them.')));
      }
      return show(pages.mine({ desk, heard, person, key: found.plan, link: origin + '/p/' + name }), 200, { 'set-cookie': cookie + '=yes; Path=/p/' + name + '; HttpOnly; SameSite=Lax; Max-Age=31536000' + secure });
    }
    if (!desk) return missing();
    if (kind === 's' && found.made && !posting) {
      const made = own(desk.party.made, keyOf(desk.id, found.made));
      return made ? show(pages.status(desk, made)) : missing();
    }
    const heard = own(desk.party.heard, found.plan);
    if (kind === 'i' && heard && !found.person) {
      const view = { desk, heard, closed: records.closedToReplies(heard, now()), once: token() };
      if (!posting) return show(pages.invitation(view));
      if (form.get('answer') === 'no') return show(pages.message('Thanks for looking', 'Nothing was saved, and nobody was told. You can open the invitation again if you change your mind.'));
      const once = form.get('once'), way = form.get('way'), contact = oneLine(form.get('contact'), 120), again = problem => show(pages.invitation({ ...view, form, problem }), 422);
      if (view.closed) return again(view.closed);
      if (form.get('answer') !== 'yes' || !isOnce(once)) return again('Please choose yes or no.');
      if (!['check', 'tell'].includes(way)) return again('How will you find out if something’s wrong?');
      if (way === 'tell' && !contact) return again('Where can they reach you? Or choose to check your page instead.');
      const person = await personFor(once), mine = { desk: desk.id, plan: found.plan, person };
      if (!await link(once, mine, until(heard.terms.facts))) {
        const { value } = await store.get('link/' + once) || {};
        if (value?.person !== person || value.plan !== found.plan) return again('Please try again.');
      }
      try {
        await change(desk.id, desk => { records.accept(desk, found.plan, { person, name: form.get('name'), contact: way === 'tell' ? contact : '', places: +form.get('places') }, now()); });
      } catch (error) {
        if (!(error instanceof Problem)) throw error;
        return again(error.message);
      }
      return go('/p/' + once, { 'set-cookie': 'mine-' + once.slice(0, 12) + '=yes; Path=/p/' + once + '; HttpOnly; SameSite=Lax; Max-Age=31536000' + secure });
    }
    return missing();
  }

  async function handle(request) {
    const url = new URL(request.url), [first = '', ...rest] = url.pathname.split('/').slice(1).map(part => { try { return decodeURIComponent(part); } catch { return ''; } });
    if (!['GET', 'HEAD', 'POST'].includes(request.method)) return plain(405);
    if (own(assets, url.pathname)) return new Response(assets[url.pathname].text, { headers: { ...headers, 'cache-control': 'max-age=3600', 'content-type': assets[url.pathname].type } });
    // Another site can't press these buttons. Desks sign their messages instead.
    if (request.method === 'POST' && rest[1] !== 'inbox' && request.headers.get('origin') !== origin) return show(pages.message('That came from somewhere else', 'Go back to the page and try again.'), 403);
    try {
      if (first === 'd' && rest[0]) return await desks(request, rest, url);
      if (['i', 'p', 's'].includes(first) && rest.length === 1) return await visitors(request, [first, rest[0]]);
      if (url.pathname === '/') return show(pages.home({ title, signups, zones: [...zones] }));
      if (url.pathname === '/start' && request.method === 'POST' && signups) {
        const form = new URLSearchParams(await request.text());
        let app = null;
        if (form.get('reach') === 'app') {
          app = { url: String(form.get('app') || '').trim() };
          if (!URL.canParse(app.url) || !/^https?:$/.test(new URL(app.url).protocol)) throw new Problem('Where should updates to your app go? Enter a full web address.');
        }
        const { id, secret } = await createDesk({ name: form.get('name'), zone: form.get('zone') || 'UTC', app });
        return go('/d/' + id, keep(id, secret));
      }
    } catch (error) {
      if (error instanceof Problem) return show(pages.message('That didn’t go through', error.message), 422);
      throw error;
    }
    return missing();
  }

  // Run this every few seconds. It retries, and it deletes what has expired.
  async function tick() {
    for (const key of await store.due(now())) {
      if (key.startsWith('link/')) await store.remove(key);
      else {
        const id = key.slice(5);
        await change(id, () => {});
        await send(id);
      }
    }
  }
  return { fetch: handle, tick, createDesk, connect, DRAFT };
}
