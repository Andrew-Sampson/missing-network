// Runs the story on the page: the phone, the words on the snow and the camera.
(() => {
  const get = selector => document.querySelector(selector);
  const body = document.body, phone = get('#phone'), chat = get('#chat'), replies = get('#replies'), bank = get('#bank'), lamps = get('#lights'), again = get('#again');
  const still = matchMedia('(prefers-reduced-motion:reduce)');
  const pictures = { light: '../assets/network-light.svg', priya: '../assets/pip.svg', sam: '../assets/kit.svg', group: '../assets/network-people.svg' };
  const names = { priya: 'Priya', sam: 'Sam', light: '' };
  const make = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  };
  const button = (text, className, click) => {
    const node = make('button', className, text);
    node.type = 'button';
    node.onclick = click;
    return node;
  };

  // The part of the window the phone or the snow doesn't cover.
  function space() {
    const top = get('header').offsetHeight, front = phone.hidden ? bank : phone;
    // Beside the scene on a wide screen, below it on a tall one.
    if (front.offsetLeft > innerWidth * .3) return { left: 14, top: top + 8, width: front.offsetLeft - 42, height: innerHeight - top - 30 };
    return { left: 12, top, width: innerWidth - 24, height: Math.max(90, front.offsetTop - top - 8) };
  }
  const beside = () => innerHeight <= 520 && innerWidth > innerHeight;
  const moveLamps = () => {
    for (const node of lamps.children) {
      const [x, y] = world.spot(node.dataset.id);
      node.style.transform = `translate(${x}px,${y}px)`;
    }
  };
  const world = scene.build(get('#world'), () => moveLamps());
  addEventListener('resize', () => world.resize(space()));

  let run = 0;
  function start() {
    const mine = ++run;
    // Starting over leaves the old telling waiting forever.
    const live = promise => new Promise(done => promise.then(value => mine === run && done(value)));
    let hurry = null, place = 'home';
    const wait = ms => live(new Promise(done => {
      const timer = setTimeout(done, (still.matches ? .35 : 1) * (globalThis.pace ?? 1) * ms);
      hurry = () => { clearTimeout(timer); done(); };
    }));
    chat.onclick = () => hurry?.();
    const down = () => { chat.scrollTo({ top: chat.scrollHeight, behavior: still.matches ? 'auto' : 'smooth' }); };
    const add = node => { chat.append(node); down(); return node; };
    const camera = ms => world.look(place, space(), globalThis.pace === 0 ? 0 : ms);
    // Hide what was there, show what's next and let the camera make room for it.
    function show(what) {
      const changed = what.hidden;
      phone.hidden = what !== phone;
      bank.hidden = what !== bank;
      if (what !== bank) lamps.hidden = true;
      if (changed) camera(1500);
    }
    const ask = (options, className = '') => live(new Promise(done => {
      replies.replaceChildren(...Object.entries(options).map(([key, text]) => button(text, className, () => done(key))));
      down();
    })).then(key => {
      if (replies.contains(document.activeElement)) replies.focus({ preventScroll: true });
      replies.replaceChildren();
      return key;
    });
    const dots = who => {
      const node = make('div', 'typing');
      node.append(make('span', 'who', who), make('i'), make('i'), make('i'));
      node.setAttribute('aria-hidden', 'true');
      return node;
    };
    const mineSays = text => add(make('p', 'me', text));

    return saturday.tell({
      look(where, time) {
        place = where;
        body.dataset.time = time;
        body.classList.remove('together', 'joined', 'all-lit');
        world.drift(false);
        return live(camera(2000));
      },
      async say({ when, title, text, note }, options = {}) {
        const words = make('started' in body.dataset ? 'h2' : 'h1', '', title);
        words.tabIndex = -1;
        const actions = make('div', 'actions');
        bank.replaceChildren(...[when && make('p', 'when', when), words, text && make('p', 'text', text), actions, note && make('p', 'note', note)].filter(Boolean));
        show(bank);
        if ('started' in body.dataset) words.focus({ preventScroll: true });
        const key = await live(new Promise(done => actions.append(...Object.entries(options).map(([key, text], i) => button(text, i ? 'plain' : 'go', () => done(key))))));
        body.dataset.started = '';
        again.hidden = false;
        return key;
      },
      async open({ name, about, faces }, when) {
        get('.contact strong').textContent = name;
        get('.contact p span').textContent = about;
        get('.faces').replaceChildren(...faces.map(face => Object.assign(make('img', face), { src: pictures[face], alt: '' })));
        chat.replaceChildren();
        replies.replaceChildren();
        show(phone);
        if (when) add(make('p', 'time', when));
        replies.focus({ preventScroll: true });
        await wait(500);
      },
      async them(who, ...texts) {
        for (const text of texts) {
          const thinking = add(dots(names[who]));
          await wait(Math.min(1600, 500 + text.length * 14));
          thinking.remove();
          const node = make('p', 'them ' + who);
          if (names[who]) node.append(make('span', 'who', names[who]));
          node.append(text);
          add(node);
          body.classList.remove('buzz');
          void chat.offsetWidth;
          body.classList.add('buzz');
          await wait(400);
        }
      },
      async me(text) { mineSays(text); await wait(300); },
      async pick(options) {
        const key = await ask(options);
        mineSays(options[key]);
        await wait(450);
        return key;
      },
      // What leaves the conversation, and what doesn't.
      async share(items, kept) {
        const card = make('div', 'slip'), list = make('ul'), stays = make('ul', 'kept');
        for (const text of items) {
          const chip = button(text, '', () => chip.setAttribute('aria-pressed', chip.getAttribute('aria-pressed') !== 'true'));
          chip.setAttribute('aria-pressed', 'true');
          list.append(make('li'));
          list.lastChild.append(chip);
        }
        stays.append(...kept.map(text => make('li', '', text)));
        card.append(make('h3', '', 'What I’d pass along'), list, make('h3', '', 'What stays here'), stays);
        add(card);
        // The next Tab goes to the first choice, not past them all.
        card.tabIndex = -1;
        card.focus({ preventScroll: true });
        await wait(700);
        await ask({ done: 'That’s right.' });
        const passed = [...list.querySelectorAll('[aria-pressed=true]')].map(chip => chip.textContent);
        for (const chip of list.querySelectorAll('button')) chip.disabled = true;
        mineSays(passed.length === items.length ? 'That’s right.' : passed.length ? 'Just those, please.' : 'I’d rather keep all of it.');
        await wait(450);
        return passed;
      },
      async plan({ title, place: room, time, facts }) {
        const card = make('div', 'plan'), art = Object.assign(make('img'), { src: '../assets/art-morning.svg', alt: '' });
        card.append(art, make('strong', '', title), make('span', '', room), make('span', '', time), make('span', 'facts', facts));
        add(card);
        await wait(1100);
      },
      // A post, typed out in front of you.
      async write(contact, when, text, options) {
        await this.open(contact, when);
        const box = add(make('div', 'draft')), words = make('p');
        box.append(words);
        if (still.matches || globalThis.pace === 0) words.textContent = text;
        else for (const letter of text) { words.textContent += letter; await wait(/[.?]/.test(letter) ? 260 : 34); }
        await wait(300);
        const key = await ask(options, 'button');
        if (options.send) box.remove();
        return key;
      },
      async erase(thought) {
        const box = get('.draft'), words = box.firstChild;
        box.before(make('p', 'thought', thought));
        await wait(1500);
        while (words.textContent) { words.textContent = words.textContent.slice(0, still.matches ? 0 : -2); await wait(22); }
        await wait(900);
      },
      async send(text) { mineSays(text).classList.add('sent'); await wait(1100); },
      async typing(people) {
        for (const name of people) add(dots(name));
        await wait(2600);
      },
      pause: () => wait(1500),

      async lights({ when, title, text }, people) {
        const heading = make('h2', '', title), detail = make('p', 'text', text), quote = make('p', 'quote'), time = make('p', 'when', when), actions = make('div', 'actions');
        heading.tabIndex = -1;
        bank.replaceChildren(time, heading, detail, quote, actions);
        bank.classList.add('steady');
        phone.hidden = lamps.hidden = true;
        bank.hidden = false;
        lamps.replaceChildren();
        place = 'sea';
        heading.focus({ preventScroll: true });
        // Pull back from your window first. Then the others light up.
        await live(camera(3800));
        for (const id of Object.keys(people)) {
          get('#world #' + id).classList.add('on');
          await wait(450);
        }
        lamps.hidden = false;
        await live(new Promise(done => {
          for (const [id, { name, where, text, quote: said }] of Object.entries(people)) {
            const lamp = button('', '', () => {
              time.textContent = where;
              heading.textContent = name;
              detail.textContent = text;
              quote.textContent = '“' + said + '”';
              for (const other of lamps.children) other.setAttribute('aria-pressed', String(other === lamp));
              lamp.classList.add('seen');
              const left = Object.keys(people).length - lamps.querySelectorAll('.seen').length;
              actions.replaceChildren(left ? make('p', 'note', left === 1 ? 'One more light.' : left + ' more lights.') : button('What do they have in common?', 'go', done));
            });
            lamp.dataset.id = id;
            lamp.append(make('i'), make('span', '', name));
            lamp.setAttribute('aria-pressed', 'false');
            lamps.append(lamp);
          }
          moveLamps();
        }));
      },
      async connect() {
        body.classList.add('joined');
        navigator.vibrate?.([60, 80, 60]);
        for (const lamp of lamps.children) lamp.disabled = true;
        bank.classList.remove('steady');
        bank.querySelector('.actions').replaceChildren();
        await wait(2300);
      },
      async gather(came) {
        phone.hidden = true;
        body.dataset.time = 'day';
        body.classList.remove('joined');
        body.classList.toggle('home-today', !came);
        body.classList.add('together');
        place = beside() ? 'party' : 'library';
        world.drift(true);
        bank.replaceChildren();
        await live(world.look(place, beside() ? space() : { left: 12, top: get('header').offsetHeight, width: innerWidth - 24, height: innerHeight * .58 }, globalThis.pace === 0 ? 0 : 3200));
        await wait(900);
      },
      async finish({ title, text, last, note }) {
        phone.hidden = true;
        bank.replaceChildren();
        bank.hidden = true;
        body.dataset.time = 'evening';
        body.classList.remove('together', 'joined');
        body.classList.add('all-lit');
        world.drift(false);
        place = 'sky';
        await live(world.look('sky', { left: 0, top: get('header').offsetHeight, width: innerWidth, height: innerHeight * .62 }, globalThis.pace === 0 ? 0 : 6500));
        await wait(1200);
        const heading = make('h2', '', title), actions = make('div', 'actions');
        heading.tabIndex = -1;
        const link = (text, href, className) => Object.assign(make('a', className, text), { href });
        actions.append(link('Picture it in your town', '../index.html#your-town', 'go'), link('Why we’re building this', '../index.html#story', 'plain'));
        const credit = make('p', 'note', note + ' ');
        credit.append(link('Reuse and credit', '../license.txt'));
        bank.replaceChildren(heading, make('p', 'text', text), make('p', 'last', last), actions, credit);
        bank.hidden = false;
        bank.classList.add('end');
        heading.focus({ preventScroll: true });
        world.look('sky', space(), 1800);
      }
    });
  }
  again.onclick = () => {
    body.className = '';
    bank.className = '';
    delete body.dataset.started;
    again.hidden = true;
    lamps.replaceChildren();
    for (const home of document.querySelectorAll('#world .home')) home.classList.toggle('on', home.id === 'you');
    start();
    bank.querySelector('h1').focus();
  };
  get('#world #you').classList.add('on');
  start();
})();
