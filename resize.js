// The playground's script box: drag its edges to resize it, and the menu glides into the room that's left.
import { el, calm, memory } from './common.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
// the box on a big screen: the air around it, the smallest it gets, and the room a menu needs beside it or below it
const TOP = 70, GAP = 14, BAR = 62, LEAST = { w: 340, h: 230 }, BESIDE = 330, BELOW = 250;
// the same on a phone, where only the height changes: what's above it, the buttons below it, and its own top row
const P = { top: 58, low: 64, row: 64, least: 230, room: 170 };
const VARS = { w: '--desk', h: '--tall', half: '--half' };
const WHERE = { x: ['w'], y: ['h'], z: ['w', 'h'] };

export class Sizer {
  // o: small (is it a phone), fits(area) (how wide the menu gets in there), moved() (the room for the menu changed), rest() (somebody picked a size, and everything is where it belongs)
  constructor(play, desk, o) {
    this.play = play; this.desk = desk; this.log = desk.querySelector('.log'); this.o = o;
    // what somebody picked; 0 is the size it comes with
    this.own = { w: 0, h: 0, half: 0 };
    const kept = memory.recall('nyx-desk') || '';
    for (const k in VARS) this.own[k] = Number((new RegExp(`${VARS[k]}:(\\d+)`).exec(kept) || [])[1]) || 0;
    this.now = { w: 0, h: 0 }; this.place = { x: 0, y: 0, w: 0, h: 0 };
    this.W = this.H = 0; this.raf = 0; this.last = 0; this.held = null; this.under = this.picked = false; this.tap = { t: 0, k: '' };
    this.grips = ['x', 'y', 'z'].map((k) => this.grip(k));
    desk.append(...this.grips);
    const see = () => this.area(play.clientWidth, play.clientHeight);
    addEventListener('resize', see); see();
  }
  get phone() { return this.o.small.matches; }
  // on a phone: code above, menu below
  get split() { return this.phone && this.play.dataset.side === 'code' && this.H - P.low - P.top - this.want().h >= P.room; }

  // ---- how big

  most() { return this.phone ? { w: this.W, h: Math.max(P.least, this.H - P.top - P.low) } : { w: Math.max(LEAST.w, this.W - 2 * GAP), h: Math.max(LEAST.h, this.H - TOP - GAP) }; }
  // a wide box is only as tall as the menu below it allows, and a tall one only as wide as the menu beside it does
  fit(w, h, k) {
    const m = this.most();
    if (this.phone) return { w: m.w, h: clamp(h, P.least, m.h) };
    const next = Math.max(LEAST.w, this.W - GAP - BESIDE), low = this.H - TOP - BELOW;
    w = clamp(w, LEAST.w, m.w); h = clamp(h, LEAST.h, m.h);
    if (w > next && h > low) { if (low < LEAST.h || k === 'x' || (k !== 'y' && w - next <= h - low)) w = next; else h = low; }
    return { w, h };
  }
  // the size it's on its way to
  want() {
    const { own } = this, m = this.most();
    return this.phone ? this.fit(0, own.half || m.h) : this.fit(own.w || clamp(this.W * 0.45, 430, 820), own.h || m.h, own.h ? '' : 'x');
  }
  // the room a box of that size leaves
  left(b) {
    const { W, H } = this;
    if (this.phone) {
      const y = P.top + b.h, h = H - P.low - y;
      return this.play.dataset.side === 'code' && h >= P.room ? { x: 0, y, w: W, h } : { x: 0, y: P.top + P.row, w: W, h: H - P.top - P.row - P.low };
    }
    const y = TOP + b.h, beside = { x: b.w + GAP, y: BAR, w: W - b.w - GAP, h: H - BAR }, below = { x: 0, y, w: W, h: H - y }, { fits } = this.o;
    this.under = fits(below) > fits(beside) * (this.under ? 0.9 : 1.1);
    return this.under ? below : beside;
  }
  // where the menu belongs right now
  area(W, H) {
    if (W !== this.W || H !== this.H) {
      this.W = W; this.H = H;
      const g = this.want();
      this.now = { ...g }; Object.assign(this.place, this.left(g));
      this.wear(false);
    }
    const p = this.place;
    return { x: Math.round(p.x), y: Math.round(p.y), w: Math.round(p.w), h: Math.round(p.h) };
  }

  // ---- getting there

  go() { if (!this.raf && this.W) { this.last = performance.now(); this.raf = requestAnimationFrame((t) => this.step(t)); } }
  step(t) {
    const dt = clamp((t - this.last) / 1000, 0.004, 0.05), g = this.want(), a = this.left(g), ease = (v) => (calm ? 1 : 1 - Math.exp(-dt * v));
    let still = true;
    const near = (o, to, k) => { for (const i in to) { const d = to[i] - o[i]; if (Math.abs(d) < 0.4) o[i] = to[i]; else { still = false; o[i] += d * k; } } };
    this.last = t;
    near(this.now, g, ease(this.held ? 46 : 14)); near(this.place, a, ease(12));
    this.wear(!still);
    this.o.moved();
    this.raf = still ? 0 : requestAnimationFrame((n) => this.step(n));
    if (still && this.picked && !this.held) { this.picked = false; this.o.rest(); }
  }
  // On the way the size goes straight onto the box, because a changed variable makes the browser go through every coloured
  // word of the script. At rest it's a variable again, and the size it comes with is left to the stylesheet, so it follows the window.
  wear(busy) {
    const { own, now, play, desk, log, phone } = this, px = (v) => `${v.toFixed(1)}px`, tall = phone ? 'half' : 'h';
    const put = (e, k, v) => { if (v) e.style.setProperty(k, px(v)); else e.style.removeProperty(k); };
    put(desk, 'width', busy && !phone && now.w); put(desk, 'height', busy && !(phone && play.dataset.side === 'menu') && now.h); put(log, VARS[tall], busy && now.h);
    if (!busy) { put(play, VARS[tall], own[tall] && now.h); if (!phone) put(play, VARS.w, own.w && now.w); }
    play.classList.toggle('split', this.split);
    // a phone lying on its side is too low for both
    play.classList.toggle('low', this.phone && this.most().h - P.least < P.room);
    if (!busy) this.tell();
  }
  tell() {
    const g = this.want(), least = this.phone ? { w: 0, h: P.least } : LEAST, m = { w: this.fit(1e5, g.h, 'x').w, h: this.fit(g.w, 1e5, 'y').h };
    this.grips.slice(0, 2).forEach((e, i) => { const k = 'wh'[i]; e.setAttribute('aria-valuemin', least[k]); e.setAttribute('aria-valuemax', Math.round(m[k])); e.setAttribute('aria-valuenow', Math.round(g[k])); e.setAttribute('aria-valuetext', `${Math.round(g[k])} pixels`); });
  }
  save() {
    const { own } = this, m = this.most();
    // pulled all the way down: it stays that way in a bigger window too
    if (this.phone) { if (this.H - P.top - P.low - own.half < P.room) own.half = 0; } else if (own.h >= m.h - 2) own.h = 0;
    const css = Object.keys(VARS).filter((k) => own[k]).map((k) => `${VARS[k]}:${(own[k] = Math.round(own[k]))}px`).join(';');
    memory.keep('nyx-desk', css || null);
    this.picked = true;
    this.go();
  }
  // k: which edge; a null stays as it is
  pull(k, w, h) {
    const { own } = this, at = this.want(), f = this.fit(w === null ? at.w : w, h === null ? at.h : h, k);
    if (this.phone) own.half = f.h; else { if (w !== null) own.w = f.w; if (h !== null) own.h = f.h; }
    this.go();
  }
  reset(k) { for (const i of WHERE[k]) this.own[i] = 0; if (this.phone) this.own.half = 0; this.save(); }

  // ---- the edges

  grip(k) {
    const g = el('div', `grip ${k}`), root = document.documentElement, turn = k === 'x' ? 'vertical' : 'horizontal';
    if (k === 'z') {
      g.setAttribute('aria-hidden', 'true');
      g.innerHTML = '<svg viewBox="0 0 44 44"><path d="M37.5 8A29.5 29.5 0 0 1 8 37.5"/><path d="M36.5 15.6A29.5 29.5 0 0 1 15.6 36.5"/></svg>';
    } else {
      g.tabIndex = 0; g.title = 'Drag to resize, double-click to reset';
      for (const [n, v] of [['role', 'separator'], ['aria-orientation', turn], ['aria-label', k === 'x' ? 'Width of the script box' : 'Height of the script box'], ['aria-controls', this.desk.id]]) g.setAttribute(n, v);
    }
    // the script keeps the cursor while somebody drags
    g.addEventListener('mousedown', (e) => e.preventDefault());
    g.addEventListener('pointerdown', (e) => {
      if (e.button || this.held) return;
      try { g.setPointerCapture(e.pointerId); } catch { /* a pointer that's gone already */ }
      this.held = { k, id: e.pointerId, x: e.clientX, y: e.clientY, ...this.want(), moved: false };
      g.classList.add('on'); root.classList.add('sizing', `by-${k}`);
    });
    g.addEventListener('pointermove', (e) => {
      const s = this.held;
      if (!s || s.id !== e.pointerId) return;
      const dx = e.clientX - s.x, dy = e.clientY - s.y;
      if (!s.moved && Math.hypot(dx, dy) < 3) return;
      s.moved = true;
      this.pull(k, k === 'y' ? null : s.w + dx, k === 'x' ? null : s.h + dy);
    });
    const end = (e) => {
      const s = this.held;
      if (!s || s.id !== e.pointerId) return;
      this.held = null;
      g.classList.remove('on'); root.classList.remove('sizing', `by-${k}`);
      if (s.moved) { this.tap.t = 0; this.save(); return; }
      if (e.type !== 'pointerup') return;
      // two quick clicks or taps put it back
      const twice = this.tap.k === k && e.timeStamp - this.tap.t < 420;
      this.tap = { t: twice ? 0 : e.timeStamp, k };
      if (twice) this.reset(k);
    };
    for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) g.addEventListener(n, end);
    g.addEventListener('keydown', (e) => {
      const way = { ArrowLeft: ['x', -1], ArrowRight: ['x', 1], ArrowUp: ['y', -1], ArrowDown: ['y', 1] }[e.key], at = this.want(), i = k === 'x' ? 'w' : 'h';
      let to;
      if (way && way[0] === k) to = at[i] + way[1] * (e.shiftKey ? 96 : 24); else if (e.key === 'Home') to = 0; else if (e.key === 'End') to = 1e5; else if (e.key !== 'Enter') return;
      e.preventDefault();
      if (to === undefined) { this.reset(k); return; }
      this.pull(k, k === 'x' ? to : null, k === 'y' ? to : null);
      this.save();
    });
    return g;
  }
}
