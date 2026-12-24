// All 812 icons as one surface that swells under the pointer.
import { names, COLS } from './icons.js';
import { iconsReady, iconSheet } from './images.js';
import { onTheme, current, calm } from './common.js';
import { iconsLike } from './words.js';


export class Sea {
  // o: onPick(name), cell (pixels between icons), flat (a grid that scrolls with the page instead of drifting)
  constructor(host, o = {}) {
    this.host = host; this.o = o;
    this.canvas = document.createElement('canvas');
    this.canvas.setAttribute('role', 'img'); this.canvas.setAttribute('aria-label', 'All 812 icons');
    this.tip = document.createElement('div'); this.tip.className = 'name';
    host.append(this.canvas, this.tip);
    this.g = this.canvas.getContext('2d');
    this.glow = document.createElement('canvas'); this.lit = this.glow.getContext('2d');
    this.all = names.map((n, i) => ({ n, i, x: 0, y: 0, s: 0, to: 1, lift: 0, hue: 0 }));
    this.list = this.all;
    this.at = null; this.pick = null; this.t = 0; this.scroll = 0;
    iconsReady.then(() => { this.sheet = iconSheet(); this.tint(); });
    onTheme(() => this.tint());
    const spot = (e) => { const r = this.canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    this.canvas.addEventListener('pointermove', (e) => { this.at = spot(e); });
    this.canvas.addEventListener('pointerleave', () => { this.at = null; });
    this.canvas.addEventListener('click', (e) => { this.at = spot(e); const q = this.near(); if (q) { q.lift = 1.6; this.ring = { x: q.px, y: q.py, t: 0 }; if (o.onPick) o.onPick(q.n); } });
    new ResizeObserver(() => this.size()).observe(host);
    new IntersectionObserver((l) => { this.seen = l[l.length - 1].isIntersecting; if (this.seen && !this.going) { this.going = true; this.last = performance.now(); requestAnimationFrame((t) => this.loop(t)); } }).observe(host);
    this.size(true);
  }
  tint() {
    if (!this.sheet) return;
    const t = current();
    this.hues = ['#' + t.a, '#' + t.m, '#' + t.b];
    const s = this.plain || (this.plain = document.createElement('canvas'));
    s.width = this.sheet.width; s.height = this.sheet.height;
    const g = s.getContext('2d'); g.drawImage(this.sheet, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#' + t.sub; g.fillRect(0, 0, s.width, s.height);
    this.big = s.width / COLS;
  }
  size(first) {
    const W = this.host.clientWidth, H = this.host.clientHeight, d = Math.min(2, devicePixelRatio || 1);
    if (!W || !H) return;
    this.W = W; this.H = H; this.d = d;
    this.canvas.width = this.glow.width = W * d; this.canvas.height = this.glow.height = H * d;
    this.lay(first);
  }
  lay(now) {
    const c = this.o.cell || Math.max(46, Math.min(62, this.W / 22)), n = this.list.length;
    this.c = c;
    const cols = Math.max(4, this.o.flat || n < 90 ? Math.min(Math.floor((this.W - 24) / c), Math.max(6, Math.ceil(Math.sqrt(n * 2.6)))) : Math.ceil(n / Math.ceil(this.H / c + 1)));
    const rows = Math.ceil(n / cols), wide = cols * c;
    this.cols = cols; this.wide = wide; this.drift = !(this.o.flat || n < 90) && wide > this.W;
    const top = this.drift ? (this.H - (rows - 1) * c) / 2 : this.o.flat ? c * 0.7 : Math.max(c, Math.min(this.H * 0.26, (this.H - (rows - 1) * c) / 2)), left = this.drift ? 0 : (this.W - (Math.min(cols, n) - 1) * c) / 2;
    const on = new Set(this.list);
    this.list.forEach((q, i) => { q.gx = left + (i % cols) * c; q.gy = top + Math.floor(i / cols) * c; q.to = 1; if (now || q.s < 0.02) { q.x = q.gx; q.y = q.gy; } });
    for (const q of this.all) if (!on.has(q)) q.to = 0;
  }
  filter(text) {
    const l = iconsLike(text);
    if (l) { const by = new Map(this.all.map((q) => [q.n, q])); this.list = l.map((n) => by.get(n)); } else this.list = this.all;
    this.scroll = 0;
    this.lay();
    return this.list.length;
  }
  near() { if (!this.at) return null; let best = null, d = this.c * 0.62; for (const q of this.list) { if (q.s < 0.5) continue; const e = Math.hypot(q.px - this.at[0], q.py - this.at[1]); if (e < d) { d = e; best = q; } } return best; }
  loop(t) {
    if (!this.seen) { this.going = false; return; }
    requestAnimationFrame((x) => this.loop(x));
    const dt = Math.min(0.05, (t - this.last) / 1000); this.last = t; this.t += dt;
    if (!this.plain) return;
    const { g, lit, W, H, d, c } = this, k = 1 - Math.exp(-dt * 7), fast = 1 - Math.exp(-dt * 13);
    if (this.drift && !calm) this.scroll += dt * (this.at ? 6 : 24);
    g.setTransform(d, 0, 0, d, 0, 0);
    g.clearRect(0, 0, W, H);
    lit.setTransform(d, 0, 0, d, 0, 0); lit.clearRect(0, 0, W, H);
    const hot = this.near(), base = c * 0.4, tall = [];
    for (const q of this.all) {
      q.s += (q.to - q.s) * k;
      if (q.s < 0.02) continue;
      q.x += (q.gx - q.x) * k; q.y += (q.gy - q.y) * k;
      let x = q.x;
      if (this.drift) { x = ((q.x - this.scroll) % this.wide + this.wide) % this.wide; if (x > this.wide - c) x -= this.wide; }
      if (x < -c || x > W + c) { q.px = -999; q.py = -999; continue; }
      const e = this.at ? Math.hypot(x - this.at[0], q.y - this.at[1]) : 1e4, up = Math.max(0, 1 - e / (c * 3.1)), swell = calm ? 0 : Math.sin(this.t * 1.1 + x * 0.011 + q.y * 0.017) * Math.sin(this.t * 0.63 - x * 0.007 + q.y * 0.009);
      q.lift += (up * up * 1.25 - q.lift) * fast;
      const y = q.y + swell * 9 - q.lift * 5;
      q.px = x; q.py = y;
      const r = base * q.s * (0.92 + swell * 0.16 + q.lift * 0.95), glow = Math.max(q.lift, q === hot ? 1 : 0, swell * 0.5 - 0.02);
      if (q.lift > 0.25) { tall.push([q, x, y, r]); continue; }
      this.stamp(q, x, y, r, glow);
    }
    for (const [q, x, y, r] of tall) this.stamp(q, x, y, r, 1);
    // the bright ones take their colour from where they are
    const hue = lit.createLinearGradient(0, 0, W, 0);
    this.hues.forEach((h, i) => hue.addColorStop(i / 2, h));
    lit.globalCompositeOperation = 'source-in'; lit.fillStyle = hue; lit.fillRect(0, 0, W, H); lit.globalCompositeOperation = 'source-over';
    g.drawImage(this.glow, 0, 0, W, H);
    if (this.ring) { const p = (this.ring.t += dt * 2.2); if (p >= 1) this.ring = null; else { g.strokeStyle = this.hues[1]; g.globalAlpha = 1 - p; g.lineWidth = 2.5; g.beginPath(); g.arc(this.ring.x, this.ring.y, c * (0.5 + p * 0.9), 0, 6.3); g.stroke(); g.globalAlpha = 1; } }
    if (hot !== this.pick) { this.pick = hot; if (hot) this.tip.textContent = hot.n; this.tip.classList.toggle('on', !!hot); }
    if (hot) this.tip.style.cssText = `left:${Math.max(70, Math.min(W - 70, hot.px))}px;top:${Math.max(40, hot.py - c * 0.62)}px`;
  }
  stamp(q, x, y, r, glow) {
    const { g, lit, big } = this, u = (q.i % COLS) * big, v = Math.floor(q.i / COLS) * big, s = r * 2;
    if (glow < 0.98) { g.globalAlpha = Math.min(1, q.s) * (0.62 * (1 - Math.max(0, glow))); g.drawImage(this.plain, u, v, big, big, x - r, y - r, s, s); g.globalAlpha = 1; }
    if (glow > 0.02) { lit.globalAlpha = Math.min(1, q.s * glow * 1.2); lit.drawImage(this.sheet, u, v, big, big, x - r, y - r, s, s); lit.globalAlpha = 1; }
  }
}
