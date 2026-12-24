// A script running on the island, for the playground and the docs.
import { calm, touch as finger } from './common.js';
import { Live } from './live.js';
import { island, outfit, people, steer } from './isle.js';

const HERE = [['Selene', { x: -5.7, z: 11, yaw: 0.4 }, 1240, 100, 'Lantern'], ['Eris', { x: -0.7, z: 12.4, yaw: 0.1 }, 860, 64, 'Torch'], ['Nemesis', { x: 4.1, z: 10.2, yaw: -0.4 }, 2310, 88, 'Scales'], ['Hypnos', { x: -3.4, z: 1.5, yaw: 0.5 }, 410, 100, 'Pillow'], ['Erebus', { x: 5, z: 0.5, yaw: -0.4 }, 1705, 37]];
const nice = (t) => (/^Script timeout/.test(t) ? 'This loop never takes a break. Put task.wait() in it.' : t);
const cut = (t) => { const m = /^Script:(\d+): ([\s\S]*)$/.exec(t); return m ? [m[2], Number(m[1])] : [t, 0]; };
export const windowOf = (s) => { const n = s && s.nyx, w = n && n.get('Windows'); return w && w.a[0]; };
const pageOf = (s) => { const w = windowOf(s), t = w && w.get('Current'); return t ? t.get('Name') : null; };

export class Lab {
  // o: area(W, H) (where the menu belongs), region(W, H) (if the menu's screen is something else), view (the camera, if it shouldn't look at the island), narrow() (a phone held upright), note(kind, words, line), fail(words, line), day(on), touch, alone (nobody else around)
  constructor(host, o) {
    this.host = host; this.o = o; this.count = 0; this.stage = null; this.halted = false; this.greeted = true;
    const lab = this, world = (this.world = island()), ground = steer(world, host, () => true);
    if (world) { world.auto = true; world.playable = true; }
    this.menu = new Live(host, {
      name: 'Script', world, region: o.region || o.area, guard: true, keep: true, wait: true, touch: o.touch === undefined ? finger : o.touch, files: {},
      decides: (code) => /\bTheme\s*=\s*["{]|[:.]SetTheme\s*\(/.test(code.replace(/--[^\n]*/g, '')),
      onGround: (kind, x, y, e) => { const f = document.activeElement; if (kind === 'down' && f && /^(TEXTAREA|INPUT)$/.test(f.tagName)) f.blur(); ground(kind, x, y, e); },
      grab: (k) => ['Space', 'Up', 'Down', 'Left', 'Right'].includes(k) && !!world && (world.you.idle < 90 || (k === 'Space' && lab.menu.stage.active)),
      setup: (s) => this.setup(s),
      onPrint: (t, kind) => this.printed(t, kind),
      onError: (t, raw) => { const [w, l] = cut(t); o.fail(nice(w), l || (raw && raw.line) || 0); },
      frame: (dt, s) => this.frame(dt, s),
    });
  }
  setup(s) {
    const { world } = this;
    outfit(world, s);
    const teams = ['Moon', 'Sun'].map((n, i) => { const t = s.make('Team', n, s.services.get('Teams')); t.$newindex('TeamColor', s.vm.G.get('BrickColor').get('new')(i ? 'Bright yellow' : 'Lavender')); return t; });
    people(world, s, this.o.alone ? [] : HERE).forEach((p, i) => { s.make('IntValue', 'Cash', p.stats).p.Value = p.coins.p.Value * 7; s.make('IntValue', 'Level', p.stats).p.Value = 3 + i * 4; p.p.Team = teams[i % 2]; p.p.TeamColor = p.p.Team.p.TeamColor; });
    const mine = s.make('Folder', 'leaderstats', s.me);
    for (const [n, v] of [['Coins', 980], ['Cash', 6400], ['Level', 12]]) s.make('IntValue', n, mine).p.Value = v;
    s.vm.limit = 1.2; s.vm.tell = true;
    s.born = [s.W, s.H];
    s.vm.onTimeout = () => { this.halted = true; };
    this.greeted = !this.ahead;
    if (this.o.setup) this.o.setup(s);
  }
  printed(t, kind) {
    const { note, fail } = this.o;
    if (kind !== 'warn') { note('print', t, 0); return; }
    // Nyx reports a broken callback as a warning: show it on its line like any other mistake
    const m = /Script:(\d+): ([^\n]*)/.exec(t), own = /^\[Nyx [^\]]*\] error in ([^\n]*)/.exec(t);
    if (m && own) fail(`${m[2]} (in ${own[1]})`, Number(m[1])); else note('warn', own ? t.replace(/^\[Nyx [^\]]*\] error in /, '').replace(/\n+$/, '').replace(/\n/, ': ') : t, m ? Number(m[1]) : 0);
  }
  frame(dt, s) {
    if (this.halted) { this.halted = false; s.vm.halt(); }
    if (!this.greeted) this.quiet(s);
    const { world } = this;
    if (!world) return;
    world.tune(); this.look();
    const c = world.clock, day = c > 5.6 && c < 18.4;
    if (day !== this.bright) { this.bright = day; if (this.o.day) this.o.day(day); }
  }
  // the welcome message is nice once, not after every change
  quiet(s) {
    const seek = (o) => { for (const c of o.kids) { if (typeof c.p.Text === 'string' && c.p.Text.startsWith('Welcome to <font')) return c; const r = seek(c); if (r) return r; } return null; };
    for (const g of s.guis) {
      if (g.p.DisplayOrder !== 1000) continue;
      let c = seek(g);
      if (!c) continue;
      while (c.parent.parent && c.parent.parent !== g) c = c.parent;
      c.$newindex('Visible', false);
      this.greeted = true;
      return;
    }
  }
  // the island sits around the menu; cards over heads need a view that's closer
  look() {
    const { world, stage, host, o } = this;
    if (!world || !stage) return;
    if (o.view) { world.mode = o.view; return; }
    const W = host.clientWidth, H = host.clientHeight, a = o.area(W, H), narrow = o.narrow && o.narrow(), wide = Math.max(0.94, Math.min(1.9, (a.w / a.h) * 0.62)), w = Math.min(a.w * (narrow ? 1 : 0.92), a.h * (o.fill || wide));
    world.frame = { x: (a.x + a.w / 2) / W, y: (a.y + Math.min(Math.max(w * 0.46, a.h * 0.36), a.h * 0.62)) / H, w: w / W };
    world.play = { x: (a.x + a.w / 2) / W, y: 0.6 };
    const cards = [...stage.guis].some((g) => g.c.name === 'BillboardGui');
    if (cards === this.cards) return;
    this.cards = cards;
    if (world.mode !== 'follow') world.mode = cards ? (t, W, H, zoom) => this.crowd(t, W, H, zoom) : 'isle';
  }
  crowd(t, W, H, zoom) { const a = this.o.area(W, H), low = this.o.narrow && this.o.narrow(); return { x: 0, y: 4.7, z: 7, yaw: calm ? 0 : Math.sin(t * 0.12) * 0.13, pitch: 0.12, d: 32, k: Math.min(a.h * 1.06, a.w * 1.3, 900) * zoom, cx: a.x + a.w / 2, cy: a.y + a.h * (low ? 0.6 : 0.62) }; }
  // how long a menu runs ahead before people see it: until its startup is over
  opened(page) {
    return (s) => {
      const now = s.vm.now, w = windowOf(s);
      if (this.halted || s.vm.dead || now > 16) return false;
      if (!w) return now < 1.2;
      if (w.get('_intro')) return true;
      if (s.up === undefined) {
        s.up = now;
        if (page && pageOf(s) !== page) s.run(`local w = getgenv().__NYX_UI.Windows[1] for _, t in ipairs(w.Tabs) do if t.Name == ${JSON.stringify(page)} then w:SelectTab(t) end end`, 'page');
      }
      return now - s.up < 1;
    };
  }
  // a menu picks its size once, when it opens: did it open in a tight spot, and is there clearly more room now?
  cramped() {
    const s = this.stage, w = windowOf(s), gui = w && w.get('Gui'), box = gui && gui.kids.find((k) => k.p.Name === 'Window'), fill = w && w.get('_fill');
    if (!box || !fill || w.get('_intro') || !w.get('Visible')) return false;
    const most = (v, i) => Math.min(v * fill.get(i + 1), v - 12) / (fill.get(1) < 0.85 ? 0.75 : 0.85), room = [s.W, s.H];
    return [box.lw, box.lh].some((v, i) => v > most(s.born[i], i) - 2 && most(room[i], i) > v * 1.12);
  }
  // how: 'start' plays everything from the beginning, 'ahead' skips to the open menu, 'live' does that while the old menu stays, and keeps what the script saved, 'soft' is the same with a fade
  async run(code, how = 'start') {
    const me = ++this.count, { menu, world } = this, live = (how === 'live' || how === 'soft') && menu.front;
    this.halted = false; this.ahead = how !== 'start'; this.code = code;
    menu.booted = true; menu.o.keep = !!live; menu.o.soft = how === 'soft' && !calm;
    menu.o.files = live ? Object.fromEntries(menu.front.files) : {};
    const s = await menu.run(code, this.ahead ? this.opened(live ? pageOf(menu.front) : null) : 0);
    if (!s || me !== this.count) return null;
    this.stage = s;
    if (world) { world.attach(s, this.host); if (!world.cam) world.snap = true; this.look(); }
    return s;
  }
}
