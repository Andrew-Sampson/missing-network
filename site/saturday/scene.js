// The sea, the ice, the houses and the camera. Colors come from style.css, which changes them with the time of day.
(() => {
  let seed = 90210;
  const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const between = (a, b) => a + rnd() * (b - a);
  const at = ([x, y, s = 1], body) => `<g transform="translate(${x} ${y}) scale(${s})">${body}</g>`;
  const picture = (file, x, y, w, h, flip) => `<image href="${file}" x="${x}" y="${y}" width="${w}" height="${h}"${flip ? ` transform="translate(${2 * x + w} 0) scale(-1 1)"` : ''}/>`;
  const birds = { you: '../assets/poppy.svg', priya: '../assets/pip.svg', sam: '../assets/kit.svg', joan: '../assets/joan.svg' };

  // Where everything sits, on a wide screen and on a tall one: across, down and size.
  const layouts = {
    wide: { joan: [40, 262, 1], priya: [-650, 420, 1.12], sam: [715, 455, 1.15], you: [-60, 745, 1.5], sea: [-890, -170, 1840, 990], library: [-570, -30, 1200, 400], party: [-280, -40, 640, 420], sky: [-3300, -520, 6600, 3300] },
    tall: { joan: [0, 262, 1], priya: [-300, 610, 1.1], sam: [300, 700, 1.1], you: [0, 1070, 1.4], sea: [-520, -70, 1040, 1190], library: [-285, -20, 590, 640], party: [-285, -20, 590, 640], sky: [-1500, -500, 3000, 4300] }
  };
  const drifted = {
    wide: { priya: [-318, 128, .82], sam: [600, 318, 1.15], you: [-520, 345, 1.25] },
    tall: { priya: [-236, 96, .7], sam: [196, 640, 1.05], you: [-190, 610, 1.15] }
  };

  const floe = (sx, sy) => `<g transform="scale(${sx} ${sy})"><path class="deep" d="M-184-6L188-8 172 24 118 46-46 52-146 36Z"/><path class="side" d="M-184-6L-146 36-46 52-38 32ZM60 34L186-8 172 24 118 46Z"/><path class="ice" d="M-184-6-118-48 38-58 150-42 188-8 112 24-40 33-142 18Z"/></g>`;
  const house = (inside = '') => `<path class="shadow" d="M-104-14H122L104 0H-92Z"/><path class="wall" d="M-82-122H86V-8H-82Z"/><path class="shade-wall" d="M58-122H86V-8H58Z"/><path class="brick" d="M44-206H66V-150H44Z"/><path class="snow" d="M40-212H70V-200H40Z"/><path class="roof" d="M-106-110-70-184H74L110-110Z"/><path class="roof-shade" d="M74-184L110-110H72L52-184Z"/><path class="snow" d="M-73-190H77L92-159Q80-146 66-155T36-152 6-146-26-155-54-147-88-158Z"/><path class="snow" d="M-112-118Q-108-124-100-121H104Q114-123 117-116V-107H-112Z"/><path class="door" d="M40-78H74V-8H40Z"/><circle class="knob" cx="67" cy="-42" r="2.4"/><rect class="frame" x="-66" y="-98" width="88" height="70" rx="4"/><rect class="glass" x="-60" y="-92" width="76" height="58" rx="2"/>${inside && `<g clip-path="url(#pane)" class="inside">${inside}</g>`}<path class="frame" d="M-72-32H28V-25H-72Z"/>`;
  const lamp = '<circle class="glow" cx="-22" cy="-62" r="150" fill="url(#glow)"/><path class="spill" d="M-58-8H14L58 22-86 24Z"/>';
  const phone = '<g class="phone-glow"><circle cx="9" cy="-42" r="19" fill="url(#screen)"/><rect x="4" y="-51" width="10" height="17" rx="2" fill="#effcff" stroke="#102f49" stroke-width="1.4" transform="rotate(12 9 -43)"/></g>';
  const inside = {
    you: '<path fill="#f3b04b" d="M-60-40H16V-34H-60Z"/><path fill="#fff4d5" d="M-54-86H-36V-70H-54Z"/><path fill="#8ddadd" d="M-52-84H-38V-72H-52Z"/>' + picture(birds.you, -62, -94, 84, 70) + phone,
    priya: '<path fill="#e79a5b" d="M-60-92H-44V-34H-60ZM0-92H16V-34H0Z"/>' + picture(birds.priya, -55, -91, 58, 79) + phone,
    sam: '<path fill="#c98645" d="M-58-52H-38V-34H-58ZM-54-68H-38V-54H-54Z"/>' + picture(birds.sam, -47, -91, 58, 79) + phone
  };
  const home = id => `<g class="home" id="${id}">${floe(1, 1)}${lamp}<g transform="translate(0 -4)">${house(inside[id])}</g></g>`;

  const small = { theo: '../assets/chick-blue.svg', maya: '../assets/chick-red.svg', third: '../assets/chick.svg' };
  const party = `<g class="party">
    <g>${picture(birds.sam, -58, -100, 74, 100)}</g>
    <g class="mine">${picture(small.theo, -64, -8, 46, 46)}</g>
    <g>${picture(small.maya, -14, -8, 46, 46, true)}</g>
    <g>${picture('../assets/table.svg', -112, -78, 206, 138)}</g>
    <g class="mine">${picture(birds.you, -236, -58, 118, 99)}</g>
    <g>${picture(birds.priya, 116, -56, 78, 106, true)}</g>
    <g>${picture(small.third, 194, 4, 46, 46, true)}</g>
  </g>`;
  const library = `<g class="home" id="joan">${floe(1.85, 1.5)}<circle class="glow" cx="0" cy="-90" r="250" fill="url(#glow)"/><path class="spill" d="M-34-28H34L96 34-90 36Z"/>${picture('../assets/library.svg', -175, -262, 350, 257)}<path class="closed" d="M-168-148 0-252 168-148 157-134H133V-14H-133V-134H-157Z"/><g class="inside">${picture(birds.joan, 62, -94, 62, 84, true)}</g>${party}</g>`;

  // Everyone else. Dark until the end of the story.
  const field = [];
  for (let tries = 0; field.length < 270 && tries < 9000; tries++) {
    const far = rnd() < .25, x = between(-5200, 5200), y = far ? between(14, 170) : between(150, 4500);
    const s = far ? .16 + y / 420 : .62 + y / 2600;
    if (Math.abs(x) < 1120 && y > 40 && y < 1290) continue;
    if (Math.abs(x) < 420 && y <= 40) continue;
    if (field.some(o => Math.hypot(o.x - x, (o.y - y) * 1.5) < 250 * (o.s + s))) continue;
    field.push({ x, y, s, from: Math.hypot(x, y - 500) });
  }
  field.sort((a, b) => a.y - b.y);
  const others = field.map(({ x, y, s, from }) => `<use href="#house" transform="translate(${x | 0} ${y | 0}) scale(${s.toFixed(2)})"/><use href="#lit" class="lamp" style="transition-delay:${(from / 1500 + rnd() * .8).toFixed(2)}s" transform="translate(${x | 0} ${y | 0}) scale(${s.toFixed(2)})"/>`).join('');
  // Then the lights find each other.
  const thread = (a, b) => {
    const [ax, ay, bx, by] = [a.x - 22 * a.s, a.y - 60 * a.s, b.x - 22 * b.s, b.y - 60 * b.s];
    return `<path pathLength="100" style="transition-delay:${(2.6 + (a.from + b.from) / 3400).toFixed(2)}s" d="M${ax | 0} ${ay | 0}Q${(ax + bx) / 2 | 0} ${(Math.min(ay, by) - Math.hypot(ax - bx, ay - by) * .22) | 0} ${bx | 0} ${by | 0}"/>`;
  };
  const nearest = (a, n) => field.filter(b => b !== a).sort((p, q) => Math.hypot(p.x - a.x, p.y - a.y) - Math.hypot(q.x - a.x, q.y - a.y)).slice(0, n);
  const strands = [], joined = new Set();
  for (const a of field) {
    for (const b of nearest(a, 2)) {
      const name = [field.indexOf(a), field.indexOf(b)].sort().join();
      if (!joined.has(name)) strands.push(thread(a, b));
      joined.add(name);
    }
  }
  // The people in the story join in, too.
  const ties = Object.entries(layouts).map(([name, homes]) => `<g data-layout="${name}">${['you', 'priya', 'sam'].flatMap(id => {
    const [x, y, s] = homes[id], a = { x, y, s, from: 0 };
    return nearest(a, 2).map(b => thread(a, b));
  }).join('')}</g>`).join('');

  const dots = (n, x, y) => Array.from({ length: n }, () => `M${between(-x, x) | 0} ${between(-y, -20) | 0}h0`).join('');
  const glints = (n, x, y0, y1, w) => Array.from({ length: n }, () => `M${between(-x, x) | 0} ${y0 + (y1 - y0) * rnd() ** 1.3 | 0}h${between(w * .2, w) | 0}`).join('');
  const hills = (top, step) => {
    let d = 'M-7000 2';
    for (let x = -7000; x < 7000; x += step * between(.7, 1.3)) d += `L${x | 0} ${-top * between(.25, 1) | 0}`;
    return d + 'L7000 2Z';
  };

  const art = `<defs>
    <linearGradient id="sky-fill" x2="0" y2="1"><stop class="sky1"/><stop class="sky2" offset="1"/></linearGradient>
    <linearGradient id="sea-fill" x2="0" y2="1"><stop class="sea1"/><stop class="sea2" offset=".105"/><stop class="sea2" offset="1"/></linearGradient>
    <radialGradient id="glow"><stop stop-color="#ffcf66" stop-opacity=".62"/><stop offset=".45" stop-color="#ffc257" stop-opacity=".2"/><stop offset="1" stop-color="#ffc257" stop-opacity="0"/></radialGradient>
    <radialGradient id="screen"><stop stop-color="#dcf7ff" stop-opacity=".95"/><stop offset="1" stop-color="#bfeeff" stop-opacity="0"/></radialGradient>
    <clipPath id="pane"><rect x="-60" y="-92" width="76" height="58" rx="2"/></clipPath>
    <g id="house">${floe(1, 1)}<g transform="translate(0 -4)">${house()}</g></g>
    <g id="lit"><circle cx="-22" cy="-66" r="190" fill="url(#glow)"/><rect x="-60" y="-96" width="76" height="58" rx="2" fill="#ffd77c"/></g>
  </defs>
  <rect x="-9000" y="-5000" width="18000" height="5002" class="sky-top"/>
  <rect x="-9000" y="-900" width="18000" height="902" fill="url(#sky-fill)"/>
  <path class="stars" d="${dots(120, 1500, 700)}"/><path class="stars big" d="${dots(170, 5200, 2300)}"/>
  <g id="disc"><circle class="halo" r="72"/><circle class="orb" r="42"/></g>
  <path class="hill far" d="${hills(150, 210)}"/><path class="hill" d="${hills(80, 130)}"/>
  <rect x="-9000" width="18000" height="9000" fill="url(#sea-fill)"/>
  <path class="glint" d="${glints(120, 1500, 14, 1350, 70)}"/><path class="glint big" d="${glints(260, 5200, 400, 4600, 200)}"/>
  <g class="field">${others}</g><g class="strands">${strands.join('')}${ties}</g>
  ${home('priya')}${library}
  <g class="routes"><path pathLength="100"/><path pathLength="100"/><path pathLength="100"/></g>
  ${home('sam')}${home('you')}`;

  function build(svg, onMove) {
    svg.innerHTML = art;
    const get = id => svg.querySelector('#' + id), disc = get('disc'), routes = svg.querySelectorAll('.routes path');
    const still = matchMedia('(prefers-reduced-motion:reduce)');
    let view, target = 'home', area, moving = 0, together = false;

    const layout = () => layouts[innerWidth / innerHeight < .82 ? 'tall' : 'wide'];
    const places = () => ({ ...layout(), ...together && drifted[layout() === layouts.tall ? 'tall' : 'wide'] });
    const where = id => {
      const [x, y, s] = places()[id];
      return id === 'joan' ? [x, y - 90] : [x - 22 * s, y - 66 * s];
    };
    function settle() {
      for (const group of svg.querySelectorAll('[data-layout]')) group.style.display = layouts[group.dataset.layout] === layout() ? '' : 'none';
      for (const id of ['you', 'priya', 'sam', 'joan']) {
        const [x, y, s] = places()[id];
        get(id).style.transform = `translate(${x}px,${y}px) scale(${s})`;
      }
      const [jx, jy] = where('joan');
      ['priya', 'you', 'sam'].forEach((id, i) => {
        const [x, y] = where(id);
        routes[i].setAttribute('d', `M${jx} ${jy}Q${(jx + x) / 2} ${Math.min(jy, y) - 150} ${x} ${y}`);
      });
    }
    // Fit the part of the world that matters into the part of the window nothing covers.
    function aim(name) {
      const [px, py, s] = places().you;
      const [x, y, w, h] = name === 'home' ? [px - 116 * s, py - 164 * s, 218 * s, 176 * s] : layout()[name];
      const k = Math.min(area.width / w, area.height / h), W = innerWidth / k, H = innerHeight / k;
      return { x: x + w / 2 - (area.left + area.width / 2) / k, y: y + h / 2 - (area.top + area.height / 2) / k, w: W, h: H };
    }
    function show(next) {
      view = next;
      svg.setAttribute('viewBox', [view.x, view.y, view.w, view.h].map(n => n.toFixed(2)).join(' '));
      const s = view.w / Math.max(innerWidth, 700), spot = innerWidth < 700 ? .72 : .8;
      disc.setAttribute('transform', `translate(${view.x + view.w * spot} ${view.y + view.h * .085}) scale(${s})`);
      onMove();
    }
    function look(name, space, ms = 2800) {
      const turn = ++moving;
      [target, area] = [name, space];
      settle();
      const from = view, to = aim(name);
      if (!from || still.matches || !ms) return show(to), Promise.resolve();
      return new Promise(done => {
        const start = performance.now(), zoom = to.w / from.w, flat = Math.abs(zoom - 1) < .02;
        const step = now => {
          if (turn !== moving) return done();
          const t = Math.min(1, (now - start) / ms), e = t < .5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2;
          // Zoom by an even factor, so pulling back feels steady all the way out.
          const w = from.w * zoom ** e, p = flat ? e : (w - from.w) / (to.w - from.w), h = w * innerHeight / innerWidth;
          const cx = from.x + from.w / 2, cy = from.y + from.h / 2;
          show({ w, h, x: cx + (to.x + to.w / 2 - cx) * p - w / 2, y: cy + (to.y + to.h / 2 - cy) * p - h / 2 });
          t < 1 ? requestAnimationFrame(step) : done();
        };
        requestAnimationFrame(step);
      });
    }
    return {
      look,
      // The ice drifts together on Saturday. The rest of the time, homes stay where they are.
      drift(on) {
        if (on !== together) svg.style.setProperty('--drift', on ? '3.6s' : '1.4s');
        together = on;
        settle();
      },
      resize(space) { if (view) look(target, space, 0); },
      // Where a home's window is on the page.
      spot(id) {
        const [x, y] = where(id);
        return [(x - view.x) / view.w * innerWidth, (y - view.y) / view.h * innerHeight];
      }
    };
  }
  globalThis.scene = { build };
})();
