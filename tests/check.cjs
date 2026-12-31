// Check the draft's rules and the example app, run both production builds, then generate a self-contained browser test page.
require('./protocol.cjs');
const { execFileSync } = require('node:child_process');
const { readFileSync, writeFileSync } = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..');
const site = path.join(root, 'site');
for (const test of ['story.cjs', 'example.cjs']) execFileSync(process.execPath, [path.join(__dirname, test)], { stdio: 'inherit' });
const assert = require('node:assert/strict');
const demo = 'https://themissing.network/saturday/';
const story = 'https://thepenguinproblem.org/';
const previews = [];
for (const [project, url] of [['site', new URL(demo).origin + '/'], ['penguins', story]]) {
  execFileSync(process.execPath, [path.join(root, 'build.cjs'), project]);
  const dir = path.join(root, 'dist', project);
  const html = readFileSync(path.join(dir, 'index.html'), 'utf8');
  for (const [, file] of html.matchAll(/(?:src|href)="(assets\/[\w.-]+)"/g)) {
    assert(readFileSync(path.join(dir, file)).length, 'Missing illustration ' + file);
  }
  for (const file of project === 'site' ? ['style.css', 'site.js'] : ['story.css', 'story.js']) {
    const bytes = readFileSync(path.join(dir, file));
    const version = require('node:crypto').createHash('sha256').update(bytes).digest('hex').slice(0, 12);
    assert(html.includes('"' + file + '?v=' + version + '"'), 'Missing asset version for ' + file);
  }
  // Every published page names its author and links to the terms, and the terms travel with it.
  const terms = readFileSync(path.join(dir, 'license.txt'), 'utf8');
  for (const file of ['LICENSING.md', 'NOTICE', 'LICENSE', 'LICENSE-CC-BY-4.0.txt']) {
    assert(terms.includes(readFileSync(path.join(root, file), 'utf8').trim()), 'Missing terms from ' + file);
  }
  for (const page of project === 'site' ? ['index.html', 'protocol/index.html', 'saturday/index.html'] : ['index.html']) {
    const text = readFileSync(path.join(dir, page), 'utf8');
    assert(text.includes('<meta name="author" content="Andrew Sampson">'), 'Missing author on ' + page);
    const [, link] = text.match(/<link rel="license" href="([^"]+)">/) || [];
    assert(link && path.join(dir, path.dirname(page), link) === path.join(dir, 'license.txt'), 'Missing terms link on ' + page);
  }
  const tags = Object.fromEntries([...html.matchAll(/<meta (?:property|name)="([^"]+)" content="([^"]+)"/g)]
    .map(match => match.slice(1)));
  assert.equal(tags['og:url'], url);
  assert(html.includes('<link rel="canonical" href="' + url + '">'));
  assert.equal(tags['twitter:card'], 'summary_large_image');
  for (const key of ['title', 'description', 'image', 'image:alt']) {
    assert(tags['og:' + key]);
    assert.equal(tags['og:' + key], tags['twitter:' + key]);
  }
  const image = new URL(tags['og:image']);
  assert.equal(tags['og:type'], 'website');
  assert.equal(tags['og:image:type'], 'image/png');
  assert.equal(tags['og:site_name'], project === 'site' ? 'The Missing Network' : 'The Penguin Problem');
  previews.push(tags);
  assert.equal(image.origin + '/', url);
  const png = readFileSync(path.join(dir, image.pathname));
  assert.equal(png.toString('ascii', 1, 4), 'PNG');
  assert.equal(png.readUInt32BE(16), +tags['og:image:width']);
  assert.equal(png.readUInt32BE(20), +tags['og:image:height']);
  assert.equal(png.readUInt32BE(16), 1200);
  assert.equal(png.readUInt32BE(20), 627);
  console.log('Verified sharing metadata for ' + url);
}
for (const key of ['og:title', 'og:description', 'og:image']) {
  assert.notEqual(previews[0][key], previews[1][key]);
}
execFileSync(process.execPath, [path.join(site, 'standalone.cjs')]);
const source = readFileSync(path.join(site, 'The-Missing-Network.html'), 'utf8');
const penguins = path.join(root, 'dist/penguins');
const read = file => readFileSync(path.join(penguins, file), 'utf8');
const storySource = read('index.html')
  .replace(/<link rel="stylesheet" href="story\.css\?v=[a-f0-9]+">/, () => '<style>' + read('story.css') + '</style>')
  .replace(/<script src="story\.js\?v=[a-f0-9]+" defer><\/script>/, '')
  .replace('</body>', () => '<script>' + read('story.js') + '</script></body>')
  .replace(/assets\/[\w-]+\.svg/g, file => 'data:image/svg+xml;base64,' + readFileSync(path.join(penguins, file)).toString('base64'));

const protocol = path.join(root, 'dist/site/protocol');
const readDraft = file => readFileSync(path.join(protocol, file), 'utf8');
const draftPage = readDraft('index.html');
for (const file of ['../style.css', 'simulator.css', 'data.js', 'model.js', 'simulator.js']) {
  const version = require('node:crypto').createHash('sha256').update(readFileSync(path.join(protocol, file))).digest('hex').slice(0, 12);
  assert(draftPage.includes('"' + file + '?v=' + version + '"'), 'Missing asset version for ' + file);
}
const draftSource = draftPage
  .replace(/<link rel="stylesheet" href="([\w./]+)\?v=[a-f0-9]+">/g, (_, file) => '<style>' + readDraft(file) + '</style>')
  .replace(/<script defer src="[\w.]+\?v=[a-f0-9]+"><\/script>\n/g, '')
  .replace('</body>', () => ['data.js', 'model.js', 'simulator.js'].map(file => '<script>' + readDraft(file) + '</script>').join('') + '</body>')
  .replace(/\.\.\/assets\/[\w-]+\.svg/g, file => 'data:image/svg+xml;base64,' + readFileSync(path.join(protocol, file)).toString('base64'));

const week = path.join(root, 'dist/site/saturday');
const readWeek = file => readFileSync(path.join(week, file), 'utf8');
const weekPage = readWeek('index.html');
for (const file of ['style.css', 'story.js', 'scene.js', 'stage.js']) {
  const version = require('node:crypto').createHash('sha256').update(readFileSync(path.join(week, file))).digest('hex').slice(0, 12);
  assert(weekPage.includes('"' + file + '?v=' + version + '"'), 'Missing asset version for ' + file);
}
const weekCard = readFileSync(path.join(root, 'dist/site/assets/saturday-social.png'));
assert.deepEqual([weekCard.readUInt32BE(16), weekCard.readUInt32BE(20)], [1200, 627]);
// The checks don't wait for typing, and measure things where they come to rest.
const weekSource = weekPage
  .replace(/<link rel="stylesheet" href="style\.css\?v=[a-f0-9]+">/, () => '<style>' + readWeek('style.css') + '*{animation:none!important;transition:none!important}</style>')
  .replace(/<script defer src="[\w.]+\?v=[a-f0-9]+"><\/script>\n/g, '')
  .replace('</body>', () => '<script>globalThis.pace = 0</script>' + ['story.js', 'scene.js', 'stage.js'].map(file => '<script>' + readWeek(file) + '</script>').join('') + '</body>')
  .replace(/\.\.\/assets\/[\w-]+\.svg/g, file => 'data:image/svg+xml;base64,' + readFileSync(path.join(week, file)).toString('base64'));

async function check(source, storySource, draftSource, weekSource, story, demo) {
  const output = document.querySelector('pre');
  const frame = document.querySelector('iframe');
  const viewports = [
    [320,568], [360,690], [375,667], [390,844], [480,900], [481,900],
    [568,320], [700,390], [701,900], [768,1024], [800,900], [801,900], [844,390],
    [1024,640], [1051,900], [1280,720], [1366,768], [1440,900], [1655,1009], [1920,1080]
  ];
  for (const [width, height] of viewports) {
    frame.width = width;
    frame.height = height;
    const size = width + ' × ' + height;
    let sceneTop, controlsTop;
    const loaded = new Promise(resolve => frame.onload = resolve);
    frame.srcdoc = source;
    await loaded;
    let d = frame.contentDocument;
    const get = selector => d.querySelector(selector);
    const expect = (ok, step) => { if (!ok) throw Error(step); };
    const fits = () => {
      expect(d.documentElement.scrollWidth <= width, 'horizontal overflow');
      if (get('.moon')) {
        const scene = get('.scene').getBoundingClientRect().top;
        const controls = get('.controls').getBoundingClientRect().top;
        sceneTop ??= scene;
        controlsTop ??= controls;
        expect(d.documentElement.scrollHeight <= height, 'story scrolls vertically');
        expect(Math.abs(scene - sceneTop) < 1, 'scene moved after changing dialogue');
        expect(Math.abs(controls - controlsTop) < 1, 'controls moved after changing dialogue');
        const gap = get('.moon').getBoundingClientRect().top - get('#line').getBoundingClientRect().bottom;
        expect(gap >= 24, 'moon too close to story text (' + gap + ' px)');
      }
      for (const el of d.querySelectorAll('a,button,summary,input,dialog[open]')) {
        if (!el.getClientRects().length) continue;
        const box = el.getBoundingClientRect();
        expect(box.left >= -1 && box.right <= width + 1, 'clipped control ' + el.textContent.trim().slice(0,30));
      }
    };
    const click = selector => { get(selector).click(); fits(); };
    try {
      fits();
      expect([...d.images].every(img => img.naturalWidth), 'illustrations');
      expect([...d.links].every(a => !a.hash || d.getElementById(a.hash.slice(1))), 'anchors');
      expect(get('.intro .actions a:first-child').getAttribute('href') === 'https://themissing.network/saturday/', 'primary action');
      expect(get('.intro .play').href === story, 'story link');
      expect(get('#demo .unsent .pill').href === 'https://themissing.network/saturday/', 'way into the story');
      expect(get('.byline a').getAttribute('aria-label').includes('LinkedIn'), 'profile label');
      expect(get('.byline a').href === 'https://www.linkedin.com/in/andrew-r-sampson/', 'profile destination');
      expect(get('.byline a').href === get('footer a[href*="linkedin.com"]').href, 'footer profile');
      expect(get('footer a[href="https://github.com/Andrew-Sampson/missing-network"]'), 'repository');
      expect(get('#story a[href="https://ourcircle.org"]'), 'origin story');
      expect(get('#demo + #network + #story') && d.querySelectorAll('#demo details').length === 3, 'network placement');
      expect(get('nav a[href="#demo"] + a[href="#network"] + a[href="#story"]'), 'network navigation');
      expect(get('#network a[href="https://github.com/Andrew-Sampson/missing-network"]'), 'network project link');
      expect(get('#network a[href="https://themissing.network/protocol/"]'), 'draft link');
      expect(get('#your-town h3'), 'where the story ends up');
      expect(get('#network .network-status').textContent.includes('No live integrations exist yet.'), 'proposal disclosure');
      if (width <= 800) {
        get('.menu').focus();
        click('.menu');
        expect(get('nav').offsetHeight, 'menu');
        get('.mobile-pilot').focus();
        click('.mobile-pilot');
      } else click('.navy');
      expect(get('#pilot').open, 'pilot');
      click('.close-plan');
      expect(!get('#pilot').open, 'close pilot');
      if (width <= 800) expect(d.activeElement === get('.menu'), 'menu focus');
      get('.explain').focus();
      click('.explain');
      expect(get('#penguins').open, 'penguins');
      click('#penguins .close');
      expect(!get('#penguins').open, 'close penguins');
      expect(d.activeElement === get('.explain'), 'explanation focus');
      const parts = d.querySelectorAll('#network [data-part]');
      const detail = get('#network-detail');
      const hint = detail.textContent;
      const descriptions = new Set();
      expect(parts.length === 5 && d.querySelectorAll('#network .island').length === 4 &&
        parts[4] === get('button.beacon[data-part="protocol"]') && !get('#network .sequence'), 'lighthouse and four islands');
      for (const part of parts) {
        part.focus();
        click('[data-part="' + part.dataset.part + '"]');
        expect(part.getAttribute('aria-controls') === detail.id && d.activeElement === part, 'inline details');
        expect(get('#network [aria-pressed="true"]') === part &&
          d.querySelectorAll('#network [aria-pressed="true"]').length === 1, 'one selected part');
        expect(detail.textContent && detail.textContent !== hint, 'contribution');
        if (part.dataset.part === 'protocol') {
          expect(detail.querySelectorAll('p').length === 3 && detail.textContent.includes('Each community keeps its own member list.'), 'protocol and privacy');
        }
        descriptions.add(detail.textContent);
      }
      expect(descriptions.size === 5, 'distinct contributions');
      click('#network [aria-pressed="true"]');
      expect(!get('#network [aria-pressed="true"]') && detail.textContent === hint, 'clear selection');
      const ready = new Promise(resolve => frame.onload = resolve);
      frame.srcdoc = storySource;
      await ready;
      d = frame.contentDocument;
      fits();
      expect([...d.images].every(img => img.naturalWidth), 'story illustrations');
      expect(get('footer .demo-link').href === demo, 'always available demo');
      const birds = [...d.querySelectorAll('[data-name]')];
      for (const bird of birds) {
        bird.focus();
        click('[data-name="' + bird.dataset.name + '"]');
        expect(bird.getAttribute('aria-pressed') === 'true', 'choice');
      }
      const labels = birds.map(bird => bird.querySelector('span').getBoundingClientRect());
      expect(labels.every((box, i) => box.left >= 0 && box.right <= width && (!i || box.left >= labels[i-1].right)), 'penguin labels');
      expect(!get('#next').hidden, 'signal');
      click('#next');
      click('#next');
      expect(d.activeElement === get('#visit') && get('#visit').href === demo, 'demo focus and link');
      click('#reset');
      expect(d.activeElement === get('h1') && get('#visit').hidden, 'restart focus');
      // Step through every situation in the draft, then sit in one seat.
      const drafted = new Promise(resolve => frame.onload = resolve);
      frame.srcdoc = draftSource;
      await drafted;
      d = frame.contentDocument;
      const { cases, parties } = frame.contentWindow.draft0Cases;
      const crossed = () => get('#messages').textContent;
      const choose = id => {
        get('#situation').value = id;
        get('#situation').dispatchEvent(new frame.contentWindow.Event('change'));
      };
      expect([...d.images].every(img => img.naturalWidth), 'draft illustrations');
      expect(get('#main .status').textContent.includes('No live integrations exist.'), 'draft disclosure');
      for (const { id, watch, steps, people } of cases) {
        choose(id);
        get('#next').focus();
        const top = Math.round(get('#next').getBoundingClientRect().top + frame.contentWindow.scrollY);
        for (let i = 1; i <= steps.length; i++) {
          click('#next');
          expect(get('#count').textContent === i + ' of ' + steps.length, id + ' step count');
          expect(get('#narration').textContent === steps[i - 1].say, id + ' narration');
          expect(d.activeElement === get('#next'), id + ' keeps focus');
          expect(Math.round(get('#next').getBoundingClientRect().top + frame.contentWindow.scrollY) === top, id + ' moves the button');
          expect(!/\b(false|undefined|null|NaN)\b/.test(get('#main').textContent), id + ' stray text');
          for (const name of Object.values(people).flatMap(Object.keys)) expect(!crossed().includes(name), id + ' names ' + name);
        }
        expect(get('.compare').hidden || get('#verdict').textContent.includes('same either way'), id + ' comparison');
        click('#back');
        expect(get('#count').textContent === steps.length - 1 + ' of ' + steps.length, id + ' back');
        // From one seat, nothing on the page may show another party's people.
        for (const seat of Object.keys(parties)) {
          click('[name=seat][value=' + seat + ']');
          const mine = Object.keys(people[seat] || {});
          const theirs = Object.entries(people).filter(([party]) => party !== seat).flatMap(([, group]) =>
            Object.entries(group).flatMap(([name, { note }]) => mine.includes(name) ? [note] : [name, note]));
          choose(id);
          for (let i = 0; i <= steps.length; i++) {
            const shown = get('#main').textContent;
            expect(!shown.includes(watch), id + ' gives the story away to ' + seat);
            for (const secret of theirs) expect(!shown.split(/\b/).includes(secret) && !(secret.includes(' ') && shown.includes(secret)), id + ' shows ' + seat + ' “' + secret + '”');
            expect(!/\b(false|undefined|null|NaN)\b/.test(shown), id + ' stray text from ' + seat);
            expect([...d.querySelectorAll('.plan-title')].every(title => title.querySelector('strong')?.textContent), id + ' names every plan for ' + seat);
            if (i < steps.length) click('#next');
          }
        }
        click('[name=seat][value=all]');
      }
      choose('which-is-current');
      for (let i = 0; i < 3; i++) click('#next');
      const read = [...d.querySelectorAll('#messages details')];
      expect(read.length === 2 && read[0].open && !read[1].open, 'only the bad copy is opened');
      choose('cannot-reach');
      expect(!get('.compare').hidden, 'comparison');
      for (let i = 0; i < 7; i++) click('#next');
      expect(crossed().includes('This never arrived.'), 'a lost message is marked');
      for (const seat of Object.keys(parties)) {
        click('[name=seat][value=' + seat + ']');
        expect(d.querySelectorAll('.floe[data-covered=true]').length === 3, 'covers the other pages');
        expect(get('.compare').hidden, 'no comparison from one seat');
        expect(!crossed().includes('This never arrived.'), 'nobody can see a message go missing');
        expect(get('#floes').textContent.includes('Luis') === (seat === 'group-b'), 'only Group B knows Luis');
        expect(get('#floes').textContent.includes('Dana') === (seat === 'group-a'), 'only Group A knows Dana');
      }
      // Live the week three times, always taking the first, last or middle reply.
      for (const [route, choose] of Object.entries({ first: () => 0, last: n => n - 1, middle: n => n >> 1 })) {
        const begun = new Promise(resolve => frame.onload = resolve);
        frame.srcdoc = weekSource;
        await begun;
        d = frame.contentDocument;
        const shown = selector => [...d.querySelectorAll(selector)].filter(el => el.getClientRects().length && !el.disabled);
        const ready = async () => {
          for (let i = 0; i < 600; i++) {
            if (shown('#replies button,#bank .go,#lights button:not(.seen)').length) return;
            await new Promise(resolve => setTimeout(resolve, 5));
          }
          throw Error(route + ' story got stuck');
        };
        const bank = get('#bank'), chat = get('#chat'), sideways = height <= 520 && width > height;
        for (let stop = 0; ; stop++) {
          expect(stop < 60, route + ' story never ended');
          await ready();
          const at = route + ' story at “' + (bank.hidden ? chat.lastElementChild : bank.querySelector('h1,h2')).textContent.slice(0, 32) + '” ';
          expect(d.documentElement.scrollWidth <= width, at + 'overflows');
          expect(!/undefined|null|NaN|\[object/.test(d.body.innerText), at + 'stray text');
          const snow = bank.hidden ? null : bank.getBoundingClientRect(), head = get('header').getBoundingClientRect().bottom;
          // The ending may scroll on a very short screen.
          if (!(sideways && bank.scrollHeight > bank.clientHeight)) for (const el of shown('#replies button,#bank button,#bank a,#again,#lights span')) {
            const box = el.getBoundingClientRect();
            expect(box.left >= -1 && box.right <= width + 1 && box.top >= 0 && box.bottom <= height + 1, at + 'cuts off ' + el.textContent);
          }
          if (snow && !sideways) expect(snow.top > head + 50, at + 'hides the scene');
          if (!snow) expect(chat.clientHeight > 64, at + 'hides the messages');
          const labels = shown('#lights span').map(el => el.getBoundingClientRect());
          for (const label of labels) {
            expect(sideways ? label.right < snow.left + 10 : label.bottom < snow.top + 14, at + 'covers a name');
            expect(labels.every(other => other === label || other.left >= label.right || other.right <= label.left || other.top >= label.bottom || other.bottom <= label.top), at + 'overlaps names');
          }
          if (bank.classList.contains('end') && !bank.hidden) break;
          const light = shown('#lights button:not(.seen)')[0];
          const options = shown('#replies button').length ? shown('#replies button') : shown('#bank button');
          (light || options[choose(options.length)]).click();
          await new Promise(resolve => setTimeout(resolve, 0));
        }
        expect(bank.textContent.includes('no AI was running'), 'story disclosure');
        expect(bank.textContent.includes('Andrew Sampson') && get('#bank .note a').getAttribute('href') === '../license.txt', 'story credit');
        expect([...d.images].every(img => img.naturalWidth), 'story pictures');
      }
      click('#again');
      expect(d.activeElement === get('h1') && get('#again').hidden && get('#phone').hidden, 'start the week over');
      output.textContent += size + ' passed\n';
    } catch (error) {
      output.textContent += size + ' FAILED ' + error.message + '\n';
    }
  }
  frame.remove();
  output.textContent += 'Finished';
}
writeFileSync(path.join(__dirname, 'check.html'),
  '<!doctype html><meta charset="utf-8"><title>Walkthrough checks</title><pre></pre><iframe></iframe><script>(' +
  check.toString() + ')(...' + JSON.stringify([source, storySource, draftSource, weekSource, story, demo]).replaceAll('<', '\\u003c') + ')</script>');
