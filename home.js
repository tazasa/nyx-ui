// The front page: one island, several live menus, and the scrolling that ties them together.
import { $, $$, el, esc, start, setTheme, onTheme, state, current, themes, lua, copy, say, calm, touch, paint, wait, icon } from './common.js';
import { tones } from './tones.js';
import { Live, themeCall } from './live.js';
import { scene } from './world.js';
import { island, outfit, people, steer } from './isle.js';
import * as S from './scripts.js';
import { fromBytes } from './luau.js';

start('home');
tones();
const small = matchMedia('(max-width:860px)');
const menus = {};
const near = (e, f, margin = '60%') => { const o = new IntersectionObserver((l) => { if (l.some((x) => x.isIntersecting)) { o.disconnect(); f(); } }, { rootMargin: margin }); o.observe(e); };

// ---------------------------------------------------------------- the island, which moves to wherever it's needed

const world = island();
// browsers without 3D graphics get pictures of the island
if (!world) { document.documentElement.classList.add('flat'); for (const h of $$('.hero,.dawn,.glass')) h.prepend(el('div', 'sky')); }
const scenes = [];
let on = null;
function bring(s) {
  if (!world || on === s) return;
  on = s;
  world.attach(s.stage, s.host);
  world.snap = true;
  world.you.idle = 99; world.you.goal = null;
  world.onPlay = s.onPlay || null;
  s.enter();
}
function place(s) {
  scenes.push(s);
  new IntersectionObserver((l) => { s.seen = l[l.length - 1].isIntersecting; if (s.seen) return bring(s); const other = on === s && scenes.find((x) => x.seen); if (other) bring(other); }, {}).observe(s.host);
  return s;
}
const walk = (n, f) => { if (f(n)) return n; for (const k of n.kids || []) { if (k.p && k.p.Visible === false) continue; const r = walk(k, f); if (r) return r; } return null; };
const find = (stage, f) => { for (const g of stage.top || []) { const r = walk(g, f); if (r) return r; } return null; };
const words = (n) => (n.p && typeof n.p.Text === 'string' ? fromBytes(n.p.Text) : '');
const middle = (n) => { let x = 0, y = 0; for (let q = n; q && q.x !== undefined; q = q.parent) { x += q.x; y += q.y; if (q.parent && q.parent.c.name === 'ScrollingFrame') y -= q.parent.p.CanvasPosition.Y * q.parent.S; } return [x + n.w / 2, y + n.h / 2]; };
async function until(f, ms = 4000) { const t = performance.now(); while (performance.now() - t < ms) { const r = f(); if (r) return r; await wait(60); } return null; }
const isHub = (q) => q.c.name === 'TextButton' && q.h > 38 && q.parent && q.parent.c.name === 'ScreenGui';
// puts the round button of a small preview at the bottom, where it covers nothing
const park = (s) => { const n = find(s, isHub); if (!n || n.y < 0) return false; const [x, y] = middle(n), ty = s.H - 33; s.press('park', x, y, 0); for (let i = 1; i < 5; i++) s.move('park', x, y + ((ty - y) * i) / 4); s.release('park', x, ty); return true; };

// ---------------------------------------------------------------- the opening

const hero = $('.hero'), isle = $('.isle'), spot = $('.menu-spot');
const frameIsle = () => {
  const a = isle.getBoundingClientRect(), b = hero.getBoundingClientRect(), copyTop = small.matches ? a.bottom : $('.hero-copy').getBoundingClientRect().top, h = Math.max(160, copyTop - a.top - 22), w = Math.min(a.width * (small.matches ? 0.86 : 0.93), h / 0.7);
  world.frame = { x: (a.left - b.left + a.width / 2) / b.width, y: (a.top - b.top + (h - 0.69 * w) / 2 + 0.455 * w) / b.height, w: w / b.width };
  world.play = small.matches ? { x: 0.5, y: Math.min(0.5, 300 / b.height) } : { x: 0.25, y: 0.62 };
};
const region = (W, H) => {
  if (small.matches) { const a = spot.getBoundingClientRect(), b = hero.getBoundingClientRect(); return { x: 0, y: a.top - b.top, w: W, h: a.height }; }
  const x = Math.round(W * 0.47);
  return { x, y: 64, w: W - x, h: H - 64 };
};
// on a phone the island's picture is shorter than the opening, so it has a height of its own
const tall = () => { world.tall = small.matches ? world.canvas.clientHeight : 0; };
const heroScene = { host: hero, stage: null, enter() { world.mode = 'isle'; world.auto = true; world.playable = true; world.drag.yaw = world.drag.pitch = 0; tall(); frameIsle(); }, onPlay: (yes) => hero.classList.toggle('playing', yes) };
if (world) {
  // the island is up before the menu has loaded
  const early = scene(hero);
  heroScene.stage = early;
  place(heroScene);
  bring(heroScene);
  let last = performance.now();
  const loop = (t) => { if (heroScene.stage !== early) return; requestAnimationFrame(loop); const dt = Math.min(0.05, (t - last) / 1000); last = t; if (on !== heroScene || !heroScene.seen) return; early.resize(); world.update(dt, early); world.draw(); };
  requestAnimationFrame(loop);
  addEventListener('resize', () => { if (on === heroScene) tall(); frameIsle(); });
}
// on a phone the round button lands on the island, so it moves on to the free place under the menu
const glide = (o, st, dt) => {
  if (o.parked) return;
  const g = o.grip;
  if (!g) { const n = find(st, isHub); if (!n || n.y < 9 || (o.rest = (o.rest || 0) + dt) < 0.5) return; const [x, y] = middle(n); o.grip = { x, y, to: st.H - 33, t: 0 }; st.press('park', x, y, 0); return; }
  g.t = Math.min(1, g.t + dt / 0.8);
  st.move('park', g.x, g.y + (g.to - g.y) * g.t * g.t * (3 - 2 * g.t));
  if (g.t === 1) { st.release('park', g.x, g.to); o.parked = true; }
};
const heroMenu = (menus.hero = new Live(hero, {
  name: 'Island', world, region,
  // on a phone the menu sits below the words, so it opens once it can be seen
  script: (s) => (small.matches ? S.island(Math.min(560, Math.round(s.W * 0.94)), 520).replace('\n', '\nwhile not getgenv().go do task.wait() end\n') : S.island(Math.min(s.W > 980 ? 800 : 720, Math.round(s.W * 0.92)), Math.min(s.W > 980 ? 530 : 480, Math.max(400, Math.round(s.H * 0.64))))),
  onGround: steer(world, hero, () => on === heroScene), grab: (k) => ['Space', 'Up', 'Down', 'Left', 'Right'].includes(k) && !!world && on === heroScene && (world.you.idle < 90 || (k === 'Space' && heroMenu.stage.active)),
  setup(stage) {
    outfit(world, stage);
    if (world) { people(world, stage, [['Selene', { x: -5.4, z: 7.6, yaw: 0.35 }, 1240, 100], ['Eris', { x: 5.6, z: 8.2, yaw: -0.45 }, 860, 82], ['Hypnos', { x: -19.4, z: 9.4, yaw: -1.9, sit: 1, asleep: true }, 90, 100]]); heroScene.stage = stage; if (on === heroScene) { world.attach(stage, hero); } }
  },
  onRun() { setTimeout(() => $('.keysy').classList.add('on'), 8200); },
  frame(dt, st) { if (this.went) glide(this, st, dt); if (small.matches && (this.fit = (this.fit || 0) + dt) > 0.4) { this.fit = 0; st.resize(); if (world && on === heroScene) tall(); } if (!world || on !== heroScene) return; world.tune(); const c = world.clock; const day = c > 5.6 && c < 18.4; if (day !== this.day) { this.day = day; $('.bar').classList.toggle('day', day); } },
  onSee(yes) { if (!yes) { this.day = undefined; $('.bar').classList.remove('day'); } },
}));
if (small.matches) {
  const half = spot.appendChild(el('i'));
  heroMenu.ready.then((s) => { const open = () => { if (heroMenu.o.went) return; heroMenu.o.went = true; s.run('getgenv().go = true', 'go'); }; near(half, open, '0px'); small.addEventListener('change', open); });
}
addEventListener('keydown', (e) => { if (e.key === 'Escape' && hero.classList.contains('playing')) world.rest(); });

// ---------------------------------------------------------------- the script that builds itself

{
  const box = $('.build'), code = $('.paper .code'), say2 = $('.step'), ticks = $('.ticks'), set = $('.build .set'), count = $('.count'), bits = [], says = [], lines = [];
  S.steps.forEach((s, i) => {
    const d = el('div', '', `<h3>${esc(s.title)}</h3><p>${esc(s.text)}</p>`); say2.append(d); says.push(d);
    const b = el('span', 'bit', lua(s.code).split('\n').map((l, n) => `<span class="ln1" style="--n:${n}">${l || ' '}</span>`).join('') + '<span class="ln1"> </span>');
    b.hidden = true; code.append(b); bits.push(b);
    lines.push((lines[i - 1] || 0) + s.code.split('\n').filter((l) => l.trim()).length);
    const t = el('button'); t.type = 'button'; t.setAttribute('aria-label', `Step ${i + 1}: ${s.title}`);
    t.onclick = () => { const r = box.getBoundingClientRect(); scrollTo({ top: scrollY + r.top + ((i + 0.4) / S.steps.length) * (r.height - innerHeight), behavior: calm ? 'auto' : 'smooth' }); };
    ticks.append(t);
  });
  let step = -1;
  const menu = menus.build = new Live(set, { name: 'My script', script: `getgenv().step = 1\n${S.building()}`, skip: 5.2, early: '90%', margin: '-34%', frame(dt, st) { if (small.matches && !this.parked && st.vm.now > 7) this.parked = park(st); } });
  let goal = 0, gliding = false;
  const glide = (y) => {
    goal = y;
    if (calm) { code.scrollTop = y; return; }
    if (gliding) return;
    gliding = true;
    let at = code.scrollTop;
    const move = () => { at += (goal - at) * 0.13; if (Math.abs(goal - at) < 0.5) { code.scrollTop = goal; gliding = false; return; } code.scrollTop = at; requestAnimationFrame(move); };
    requestAnimationFrame(move);
  };
  const go = (n) => {
    if (n === step) return;
    const back = n < step;
    step = n;
    bits.forEach((b, i) => { b.hidden = i > n; b.classList.toggle('now', i === n); });
    says.forEach((d, i) => d.classList.toggle('on', i === n));
    count.textContent = `${lines[n]} lines`;
    [...ticks.children].forEach((t, i) => (i === n ? t.setAttribute('aria-current', 'step') : t.removeAttribute('aria-current')));
    glide(Math.max(0, Math.min(bits[n].offsetTop - 18, code.scrollHeight - code.clientHeight)));
    if (menu.stage) { const G = menu.stage.vm.G; if (!back) G.set('step', Math.max(G.get('step') || 1, n + 1)); menu.call('open', n + 1); }
  };
  const roll = () => { const r = box.getBoundingClientRect(), p = -r.top / Math.max(1, r.height - innerHeight); if (r.top < innerHeight && r.bottom > 0) go(Math.max(0, Math.min(S.steps.length - 1, Math.floor(p * S.steps.length)))); };
  menu.ready.then(() => { menu.stage.vm.G.set('step', step + 1); });
  addEventListener('scroll', roll, { passive: true });
  go(0); roll();
}

// ---------------------------------------------------------------- twenty nights

{
  const grid = $('.nights'), cards = new Map();
  const names = Object.keys(themes);
  for (const n of names) {
    const t = themes[n], b = el('button', 'night', `<canvas width="480" height="300"></canvas><b>${n}</b><i></i>`);
    b.type = 'button';
    b.style.cssText = `--ta:#${t.a};--tm:#${t.m};--tb:#${t.b};--c:linear-gradient(160deg,#${(t.back || [t.surface])[0]},#${(t.back || [t.bg, t.bg]).slice(-1)[0]} 70%)`;
    b.setAttribute('aria-label', `Use the ${n} theme`);
    b.onclick = (e) => { const r = b.getBoundingClientRect(); setTheme(n, { x: e.clientX || r.left + r.width / 2, y: e.clientY || r.top + r.height / 2 }); };
    const c = $('canvas', b), card = { b, c, yaw: 0.1, t: 0, over: false, busy: false };
    const live = () => {
      if (!card.over && Math.abs(card.yaw - 0.1) < 0.004) { card.busy = false; return; }
      requestAnimationFrame(live);
      card.t += 1 / 60;
      const to = card.over ? 0.1 + Math.sin(card.t * 0.8) * 0.42 : 0.1;
      card.yaw += (to - card.yaw) * 0.09;
      world.postcard(c, n, { yaw: card.yaw });
    };
    if (world && !calm && !touch) {
      b.onpointerenter = () => { card.over = true; card.t = 0; if (!card.busy) { card.busy = true; live(); } };
      b.onpointerleave = () => { card.over = false; };
    }
    cards.set(n, card);
    grid.append(b);
  }
  const mark = () => { for (const [n, c] of cards) c.b.setAttribute('aria-pressed', String(n === state.name)); };
  onTheme(mark); mark();
  if (world) near(grid, async () => { for (const [n, c] of cards) { await paint(); if (!world.eye) await heroMenu.ready; world.postcard(c.c, n); c.c.classList.add('on'); } }, '50%');

  const ca = $('.ca'), cb = $('.cb'), out = $('.mixed'), button = $('.mix .cp');
  const text = () => `Nyx:${themeCall(state.name, state.own)}`;
  const show = () => { const t = current(); ca.value = '#' + t.a; cb.value = '#' + t.b; out.innerHTML = lua(text()); };
  let queued = false;
  const mixed = () => { if (queued) return; queued = true; requestAnimationFrame(() => { queued = false; setTheme(state.name, { own: { a: ca.value.slice(1), b: cb.value.slice(1) } }); }); };
  ca.oninput = cb.oninput = mixed;
  button.onclick = () => copy(text(), button);
  onTheme(show); show();
}

// ---------------------------------------------------------------- players

{
  const host = $('.crowd'), yard = $('.yard'), chips = $('.chips');
  // narrow windows get the words above the scene, wide ones beside it
  const tight = matchMedia('(max-width:1180px)').matches;
  const HERE = tight ? [['Selene', { x: -5.7, z: 11, yaw: 0.4 }, 1240, 100, 'Lantern'], ['Eris', { x: 0.1, z: 12.6, yaw: 0 }, 860, 64, 'Torch'], ['Nemesis', { x: 5.8, z: 10.4, yaw: -0.5 }, 2310, 88, 'Scales'], ['Hypnos', { x: -3.4, z: 1.5, yaw: 0.5 }, 410, 100, 'Pillow'], ['Erebus', { x: 5, z: 0.5, yaw: -0.4 }, 1705, 37]] : [['Selene', { x: -8.6, z: 11.4, yaw: 0.55 }, 1240, 100, 'Lantern'], ['Eris', { x: -1.2, z: 13.2, yaw: 0.1, walk: null }, 860, 64, 'Torch'], ['Nemesis', { x: 7.4, z: 11.2, yaw: -0.6 }, 2310, 88, 'Scales'], ['Hypnos', { x: -14.8, z: 4.4, yaw: 0.9 }, 410, 100, 'Pillow'], ['Erebus', { x: -7.2, z: 1.6, yaw: 0.4, walk: [[-7.2, 1.6], [-5, -5], [2, -8], [-5, -5]] }, 1705, 37]];
  const view = (t, W, H, zoom) => {
    return { x: tight ? 0 : -1.5, y: tight ? 4.6 : 4.8, z: 7, yaw: Math.sin(t * 0.12) * 0.16 * (calm ? 0 : 1), pitch: 0.12, d: tight ? 34 : 30, k: (tight ? Math.min(760, W * 1.45) : Math.min(H, 980) * 1.02) * zoom, cx: W * (tight ? 0.5 : 0.655), cy: tight ? H - 270 : H * 0.655 };
  };
  const s = { host, stage: null, enter() { world.mode = view; world.auto = false; world.playable = false; Object.assign(world.you, { x: tight ? -2.6 : 3, z: 17.5, yaw: Math.PI, speed: 0 }); world.trail.length = 0; } };
  const menu = menus.crowd = new Live(host, {
    name: 'Players', world, script: small.matches ? S.crowd.replace('"TopRight"', '"Bottom"').replace('Max = 5, Position = "BottomLeft"', 'Max = 3, Position = "Top"') : tight ? S.crowd : S.crowd.replace('"TopRight"', '"BottomRight"'), wait: true, skip: 0.5,
    region: (W, H) => (tight ? { x: 0, y: H - 640, w: W, h: 640 } : { x: 0, y: 64, w: W, h: H - 64 }),
    setup(stage) {
      outfit(world, stage);
      people(world, stage, HERE);
      const wave = stage.make('BindableEvent', 'Wave', stage.workspace);
      wave.signal('Event').js((yes) => { for (const p of stage.cast || []) p.greet = !!yes; if (yes) for (const p of stage.cast || []) p.t = 5 + Math.random(); });
      s.stage = stage;
      if (world) { place(s); }
    },
    onGround(kind, x, y, e) { if (kind === 'move' && world && e.pointerType === 'mouse') world.mouse = [(e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1]; },
    frame(dt, stage) {
      if (world && on === s) world.tune();
      this.t = (this.t || 0) + dt;
      if (this.t < 1.4) return;
      this.t = 0;
      const all = stage.cast || [], p = all[Math.floor(Math.random() * all.length)];
      if (!p) return;
      p.player.coins.$newindex('Value', p.player.coins.p.Value + Math.round(20 + Math.random() * 260));
      const h = p.player.human; h.$newindex('Health', Math.max(18, Math.min(100, h.p.Health + (Math.random() - 0.42) * 46)));
    },
  });
  for (const [key, text, yes] of [['cards', 'Cards', true], ['icons', 'Icons', true], ['target', 'Big card', !small.matches], ['board', 'Leaderboard', !small.matches], ['bar', 'Action bar', true], ['list', 'Plain list style', false]]) {
    const b = el('button', 'chip', text); b.type = 'button';
    b.setAttribute('aria-pressed', String(yes));
    b.onclick = () => { const now = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', String(now)); if (key === 'list') menu.call('style', now ? 'List' : 'Card'); else menu.call('show', key, now); };
    chips.append(b);
    if (!yes && key !== 'list') menu.ready.then(() => menu.call('show', key, false));
  }
  if (world) near(host, () => menu.boot(), '70%'); else yard.hidden = true;
}

// ---------------------------------------------------------------- keys

{
  const set = $('.keys .set'), deeds = $('.deeds');
  const menu = menus.keys = new Live(set, { name: 'Keys', script: S.keys, skip: 8.6, margin: '10%' });
  let n = 0;
  const type = async (me, text, enter = true) => {
    const s = menu.stage, box = await until(() => find(s, (q) => q.c.name === 'TextBox' && q.w > 60));
    if (!box || me !== n) return;
    s.focus(box);
    for (let i = 1; i <= text.length; i++) { if (me !== n || s !== menu.stage) return; box.$newindex('Text', text.slice(0, i)); await wait(calm ? 5 : 34); }
    await wait(260);
    if (enter && me === n && s === menu.stage) s.blur(box, true);
  };
  const press = async (me, test) => { const s = menu.stage, b = await until(() => { const l = find(s, (q) => test(words(q))); let q = l; while (q && !(q.c.is.has('GuiButton'))) q = q.parent; return q && q.c ? q : null; }); if (!b || me !== n) return; const [x, y] = middle(b); s.move('page', x, y); await wait(160); s.press('page', x, y, 0); await wait(110); s.release('page', x, y); };
  const list = [
    ['key', 'Type a key that works', 'The menu opens and shows how long the key lasts', async (me) => type(me, 'NYX-7K2M-VALID')],
    ['x', 'Type a wrong one', 'After three of them it waits a while', async (me) => { for (const k of ['let me in', 'NYX-0000-NOPE', 'please?']) { await type(me, k); await wait(1500); } }],
    ['clock', 'Start a free trial', 'The time belongs to the device, not the account', async (me) => press(me, (t) => /try it free/i.test(t))],
    ['ban', 'Use a banned key', 'They see why, for how long, and where to appeal', async (me) => type(me, 'NYX-9XQT-BANNED')],
  ];
  const pics = { key: '<path d="m15.5 7.5 2.3 2.3a1 1 0 0 0 1.4 0l2.1-2.1a1 1 0 0 0 0-1.4L19 4"/><path d="m21 2-9.6 9.6"/><circle cx="7.5" cy="15.5" r="5.5"/>', x: '<circle cx="12" cy="12" r="10"/><path d="m15 9-6 6"/><path d="m9 9 6 6"/>', clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>', ban: '<circle cx="12" cy="12" r="10"/><path d="m4.9 4.9 14.2 14.2"/>' };
  for (const [pic, title, text, act] of list) {
    const b = el('button', 'deed', `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${pics[pic]}</svg><b>${title}</b><span>${text}</span>`);
    b.type = 'button';
    b.onclick = async () => {
      const me = ++n;
      for (const o of deeds.children) o.setAttribute('aria-pressed', String(o === b));
      if (small.matches) set.scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' });
      menu.booted = true;
      const s = await menu.run(S.keys, 8.6);
      if (!s || me !== n) return;
      await wait(500);
      if (me === n) act(me);
    };
    deeds.append(b);
  }
}

// ---------------------------------------------------------------- a phone and a finger

{
  const phone = $('.phone'), glass = $('.glass'), finger = $('.finger');
  let k = 0.8;
  // the screen has the size of a real phone and is drawn smaller
  const fit = () => { const edge = glass.offsetLeft, w = phone.clientWidth - edge * 2, h = phone.clientHeight - edge * 2, full = Math.max(620, Math.min(844, w / 0.86)); k = w / full; phone.style.setProperty('--gw', full); phone.style.setProperty('--gh', h / k); phone.style.setProperty('--gk', k); };
  fit(); new ResizeObserver(fit).observe(phone);
  let mine = true, busy = false;
  const still = el('canvas', 'shot'); still.width = 960; still.height = 466;
  glass.append(still);
  const shoot = () => { if (world && world.eye) world.postcard(still, current(), { yaw: 0.3, pitch: 0.12, k: 1.9, fill: 1.25, y: 0.7, clock: 21.4 }); };
  onTheme(() => { if (still.shown) shoot(); });
  const menu = menus.phone = new Live(glass, { name: 'Phone', script: S.phone, touch: true, skip: 9.4, margin: '20%', onSee: (yes) => { if (yes) { if (!still.shown) { still.shown = true; shoot(); } play(); } } });
  const at = (x, y) => { const g = menu.stage; finger.style.transform = `translate(${glass.offsetLeft + (x * glass.clientWidth * k) / g.W}px,${glass.offsetTop + (y * glass.clientHeight * k) / g.H}px)`; };
  const up = (n, name) => { let q = n; while (q && q.p && q.p.Name !== name) q = q.parent; return q && q.c && q.c.name !== 'DataModel' ? q : null; };
  const on = { hub: (q) => isHub(q) && q, bar: (t) => (q) => words(q) === t && up(q, 'Button'), list: (t) => (q) => words(q) === t && up(q, 'Row') };
  const spot = (test) => until(() => { const n = find(menu.stage, test); return n && test(n); }, 1500);
  const go = async (x, y) => { finger.style.transition = 'opacity .3s,transform .75s cubic-bezier(.45,.05,.25,1)'; at(x, y); finger.classList.add('on'); await wait(820); };
  const tap = async (test, hold = 120) => {
    const s = menu.stage, n = await spot(test);
    if (!n || !mine) return;
    const [x, y] = middle(n);
    await go(x, y);
    if (!mine) return;
    finger.classList.add('down'); s.press('ghost', x, y, 0); await wait(hold); s.release('ghost', x, y); finger.classList.remove('down');
    await wait(900);
  };
  // carries the round button somewhere else; fx and fy are parts of the screen
  const carry = async (fx, fy) => {
    const s = menu.stage, n = await spot(on.hub);
    if (!n || !mine) return;
    const [x, y] = middle(n), tx = s.W * fx, ty = s.H * fy;
    await go(x, y);
    if (!mine) return;
    finger.style.transition = 'opacity .3s';
    finger.classList.add('down'); s.press('ghost', x, y, 0);
    for (let i = 1; i <= 44; i++) { const t = i / 44, e = t * t * (3 - 2 * t), cx = x + (tx - x) * e, cy = y + (ty - y) * e - Math.sin(t * Math.PI) * 18; at(cx, cy); s.move('ghost', cx, cy); await paint(); if (!mine) break; }
    await wait(120);
    s.release('ghost', tx, ty); finger.classList.remove('down');
    await wait(900);
  };
  async function play() {
    if (busy || !mine || calm) return;
    busy = true;
    await menu.ready;
    await wait(900);
    const steps = [() => tap(on.hub), () => tap(on.bar('Trail')), () => tap(on.list('Glide')), () => tap(on.bar('Up'), 800), () => tap(on.bar('Dash')), () => carry(0.86, 0.3), () => tap(on.hub), () => wait(1300), () => tap(on.hub), () => tap(on.list('Dash')), () => tap(on.list('Glide')), () => tap(on.bar('Trail')), () => carry(0.5, 0.09), () => tap(on.hub), () => wait(1300)];
    while (mine && menu.seen) for (const f of steps) { if (!mine || !menu.seen) break; await f(); }
    finger.classList.remove('on');
    busy = false;
  }
  phone.addEventListener('pointerdown', () => { mine = false; finger.classList.remove('on'); });
  if (!touch) { phone.addEventListener('pointerenter', () => { phone.style.setProperty('--ry', '0deg'); phone.style.setProperty('--rx', '0deg'); mine = false; finger.classList.remove('on'); }); phone.addEventListener('pointerleave', () => { phone.style.removeProperty('--ry'); phone.style.removeProperty('--rx'); mine = true; setTimeout(play, 1400); }); } else { phone.style.setProperty('--ry', '0deg'); phone.style.setProperty('--rx', '0deg'); }
}

// ---------------------------------------------------------------- icons

near($('.sea'), async () => {
  const { Sea } = await import('./sea.js');
  const sea = new Sea($('.sea'), { onPick: (n) => { copy(n); say(`Copied "${n}"`); } });
  const input = $('.find input'), out = $('.find output');
  input.oninput = () => { out.textContent = sea.filter(input.value) + (input.value.trim() ? ' found' : ''); if (!input.value.trim()) out.textContent = ''; };
}, '40%');

// ---------------------------------------------------------------- morning

if (world) {
  const host = $('.dawn'), st = scene(host);
  const s = place({ host, stage: st, enter() { world.mode = 'isle'; world.auto = true; world.playable = false; world.drag.yaw = -0.4; world.drag.pitch = -0.05; const w = small.matches ? 0.98 : 0.58; world.frame = { x: small.matches ? 0.5 : 0.69, y: small.matches ? 0.4 : 0.45, w }; begin(); } });
  let last = performance.now(), going = false;
  const loop = (t) => {
    going = !!s.seen && on === s;
    if (!going) return;
    requestAnimationFrame(loop);
    const dt = Math.min(0.05, (t - last) / 1000); last = t;
    st.resize();
    const r = host.getBoundingClientRect(), p = Math.max(0, Math.min(1, 1 - r.top / innerHeight));
    st.lighting.p.ClockTime = 4.7 + p * 1.75;
    world.update(dt, st); world.draw(); world.tune();
  };
  // starts again whenever this island comes back into view, or gets the canvas back from another one
  function begin() { if (going || !s.seen || on !== s) return; going = true; last = performance.now(); requestAnimationFrame(loop); }
  new IntersectionObserver(() => setTimeout(begin, 0), {}).observe(host);
}

window.nyx = { world: () => world, on: () => on, menus };
