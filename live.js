// A real Nyx menu on the page. The library is loaded once, and a menu sleeps while nobody can see it.
import { state, current, themes, onTheme, setTheme, copy, paint, wait, memory, touch as finger } from './common.js';

let parts;
export const engine = () => parts || (parts = Promise.all([import('./stage.js'), import('./nyx.js'), import('./images.js'), import('./text.js')]).then(async ([s, l, i, t]) => {
  await Promise.all([i.iconsReady, Promise.race([t.loadFonts([['Figtree', 400], ['Figtree', 500], ['Figtree', 700], ['Figtree', 800], ['Roboto Mono', 500]]), wait(3000)])]);
  return { Stage: s.Stage, library: l.default, version: l.version, ...i };
}));

// getting a menu ready is the heaviest thing a page does: while somebody scrolls it waits a moment
let rolled = -1e4;
if (typeof addEventListener === 'function') addEventListener('scroll', () => { rolled = performance.now(); }, { passive: true, capture: true });
const settled = async (most) => { const t = performance.now(); while (performance.now() - rolled < 170 && performance.now() - t < most) await paint(); };

const rgb = (h) => `Color3.fromRGB(${[0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)).join(', ')})`;
export const themeCall = (name, own) => (own ? `SetTheme({ Accent = ${rgb(own.a)}, Accent2 = ${rgb(own.b)} })` : `SetTheme("${name}")`);
const errorText = (e) => String((e && e.message) || e);

export class Live {
  // o: script, name, skip (seconds that pass before anyone looks, or a function that says when it's enough), world, region, files, touch, setup(stage), frame(dt), wait, guard, keep (the old menu stays until the new one is up), decides(script) (whether it picks its own theme)
  constructor(host, o) {
    this.host = host; this.o = o; this.seen = false; this.stage = this.front = null; this.held = false; this.n = 0;
    this.ready = new Promise((r) => { this.done = r; });
    this.eye = new IntersectionObserver((l) => { this.seen = l[l.length - 1].isIntersecting; this.flow(); if (this.seen && !this.o.wait) this.boot(); if (this.o.onSee) this.o.onSee(this.seen); }, { rootMargin: o.margin || '0px' });
    this.eye.observe(host);
    // o.early: gets ready before it can be seen, and plays once it is
    if (o.early) { this.soon = new IntersectionObserver((l) => { if (l.some((x) => x.isIntersecting)) { this.soon.disconnect(); this.boot(); } }, { rootMargin: o.early }); this.soon.observe(host); }
    this.off = onTheme((name, from) => { if (from !== this) this.look(); });
  }
  // sleeps and wakes with what can be seen
  flow() { const s = this.stage; if (!s || !this.up) return; if (this.seen && !this.held) s.start(); else s.stop(); }
  hold(on) { this.held = on; this.flow(); }
  async boot() {
    if (this.booted) return this.ready;
    this.booted = true;
    try { await this.run(this.o.script, this.o.skip); } catch (e) { console.error(e); if (this.o.onError) this.o.onError(errorText(e)); }
    return this.ready;
  }
  // starts a script from nothing; an older one is thrown away
  async run(script, skip = 0) {
    const n = ++this.n, o = this.o, { Stage, library, iconUrl } = await engine();
    if (n !== this.n) return null;
    this.up = false;
    const old = this.front, keep = o.keep && skip && old;
    if (this.stage && this.stage !== old) this.stage.destroy();
    if (old) { old.stop(); if (!keep) { old.destroy(); this.front = null; } }
    await settled(500);
    if (n !== this.n) return null;
    const world = o.world || null;
    const s = (this.stage = new Stage(this.host, {
      library, image: iconUrl, world, guard: o.guard, region: o.region, touch: o.touch === undefined ? finger : o.touch, files: { 'NyxUI/performance.txt': 'High', ...(o.files || {}) },
      player: o.player || { name: 'you', display: 'You', id: 1 }, place: 'Nyx Island', executor: 'your browser', executorVersion: '',
      onCopy: (t) => copy(t, document.createElement('i')), onPrint: o.onPrint, onError: o.onError || ((e) => console.warn('[menu]', e)), onGround: o.onGround, grab: o.grab,
      onFrame: (dt) => { this.watch(); if (o.frame) o.frame(dt, s); },
    }));
    s.layer.style.opacity = 0;
    // the stage, the library and the script are three long steps, so the page gets a picture in between
    await paint();
    if (n !== this.n) return null;
    s.library();
    await paint();
    if (n !== this.n) return null;
    if (o.setup) o.setup(s);
    const ok = s.run(typeof script === 'function' ? script(s) : script, o.name || 'Script');
    // a script that picks its own theme keeps it, and the page follows
    if (o.decides && o.decides(script)) this.last = undefined; else this.look();
    const more = typeof skip === 'function' ? () => skip(s) : () => s.vm.now < (skip || 0);
    let left = 4000;
    while (more()) {
      const t = performance.now();
      let did = 0;
      while (performance.now() - t < 11 && more()) { s.frame(1 / 24); did++; }
      const now = performance.now(), slow = (now - t) / did > 8;
      await paint();
      // on a slow phone one step takes longer than a picture may
      if (slow && left > 0) { await settled(left); left -= performance.now() - now; }
      if (n !== this.n) return null;
    }
    s.frame(1 / 60);
    const gone = () => { old.destroy(); this.host.classList.add('nyx-stage'); };
    this.front = s;
    // o.soft: one menu fades into the other
    if (keep && o.soft) { s.layer.style.transition = old.layer.style.transition = 'opacity .32s'; await paint(); old.layer.style.opacity = 0; setTimeout(gone, 340); } else if (keep) gone();
    if (skip && !keep) { s.layer.style.transition = 'opacity .5s'; await paint(); }
    s.layer.style.opacity = '';
    this.up = true; this.ok = ok;
    this.flow();
    this.done(s);
    if (o.onRun) o.onRun(s, ok);
    return s;
  }
  // the page's theme onto the menu, and onto the rows of its settings
  look() {
    const s = this.stage;
    if (!s || !s.nyx || this.o.plain) return;
    const { name, own } = state;
    s.run(`local n = getgenv().__NYX_UI
n:SetTheme("${name}")${own ? `\nn:${themeCall(name, own)}` : ''}
local list, accent = n.Options.NyxTheme, n.Options.NyxAccent
if list then list:Set("${own ? 'Custom' : name}", true) end
if accent then accent:Set(n.Theme.Accent, true) end`, 'theme');
    const w = this.worn();
    this.last = w && w.key;
  }
  // what the menu wears: a theme, or one with its own accent
  worn() {
    const n = this.stage.nyx, set = n && n.get('Settings'), t = n && n.get('Theme'), name = set && set.get('Theme'), base = themes[name];
    if (!base || !t) return null;
    const [a, b] = ['Accent', 'Accent2'].map((k) => { const c = t.get(k); return [c.R, c.G, c.B].map((v) => Math.round(Math.max(0, Math.min(1, v)) * 255).toString(16).padStart(2, '0')).join(''); });
    return { name, own: a === base.a && b === base.b ? null : { a, b }, key: `${name} ${a} ${b}` };
  }
  // a theme or an accent picked inside the menu goes onto the page
  watch() {
    if (this.o.plain) return;
    const w = this.worn();
    if (!w || w.key === this.last) return;
    this.last = w.key;
    setTheme(w.name, { own: w.own, from: this });
  }
  call(name, ...a) { return this.stage ? this.stage.call(name, ...a) : false; }
  destroy() { this.eye.disconnect(); if (this.soon) this.soon.disconnect(); this.off(); if (this.stage) this.stage.destroy(); }
}
export { memory, current };
