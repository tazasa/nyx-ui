// Fonts and text layout with Roblox's rules: TextSize is the height of one line.
const WEIGHTS = { Thin: 100, ExtraLight: 200, Light: 300, Regular: 400, Medium: 500, SemiBold: 600, Bold: 700, ExtraBold: 800, Heavy: 900 };

// web fonts standing in for Roblox's. k: font size for a TextSize of 1, base: where the baseline sits in the line
const FAMILIES = {
  BuilderSans: { css: 'Figtree', k: 0.8, base: 0.7778 }, GothamSSm: { css: 'Montserrat' }, Montserrat: { css: 'Montserrat' }, RobotoMono: { css: 'Roboto Mono' }, BuilderMono: { css: 'Roboto Mono' }, Inconsolata: { css: 'Inconsolata' }, SourceSansPro: { css: 'Source Sans 3' }, LegacyArial: { css: 'Arimo' }, Arimo: { css: 'Arimo' },
  AmaticSC: { css: 'Amatic SC' }, DenkOne: { css: 'Denk One' }, FredokaOne: { css: 'Fredoka' }, GrenzeGotisch: { css: 'Grenze Gotisch' }, IndieFlower: { css: 'Indie Flower' }, JosefinSans: { css: 'Josefin Sans' }, LuckiestGuy: { css: 'Luckiest Guy' }, PatrickHand: { css: 'Patrick Hand' }, PermanentMarker: { css: 'Permanent Marker' }, RobotoCondensed: { css: 'Roboto Condensed' }, SpecialElite: { css: 'Special Elite' }, TitilliumWeb: { css: 'Titillium Web' }, PressStart2P: { css: 'Press Start 2P' }, HighwayGothic: { css: 'Overpass' }, Zekton: { css: 'Michroma' }, RomanAntique: { css: 'Caudex' }, AccanthisADFStd: { css: 'Crimson Text' }, Guru: { css: 'Overlock' }, ComicNeueAngular: { css: 'Comic Neue' },
};
const ONE_WEIGHT = new Set(['Denk One', 'Indie Flower', 'Luckiest Guy', 'Patrick Hand', 'Permanent Marker', 'Special Elite', 'Press Start 2P', 'Michroma', 'Bangers', 'Creepster', 'Balthazar']);
const FALLBACK = ', "Segoe UI", system-ui, sans-serif';

const ctx = typeof document === 'undefined' ? null : document.createElement('canvas').getContext('2d');
const faces = new Map(), widths = new Map(), layouts = new Map(), listeners = new Set(), asked = new Set();
export const onFonts = (f) => { listeners.add(f); return () => listeners.delete(f); };
export function fontsChanged() {
  faces.clear(); widths.clear(); layouts.clear();
  for (const f of listeners) f();
}
const ready = new Set();
export const preloaded = (...names) => names.forEach((n) => ready.add(n));

function want(css, weight) {
  const key = css + weight;
  if (asked.has(key) || typeof document === 'undefined') return;
  asked.add(key);
  if (!ready.has(css)) {
    ready.add(css);
    const l = document.createElement('link');
    l.rel = 'stylesheet';
    l.href = `https://fonts.googleapis.com/css2?family=${css.replace(/ /g, '+')}${ONE_WEIGHT.has(css) ? '' : ':wght@400;700'}&display=swap`;
    l.onload = () => document.fonts.load(`${weight} 20px "${css}"`).then(fontsChanged, () => {});
    document.head.append(l);
  } else document.fonts.load(`${weight} 20px "${css}"`).then((r) => { if (r.length && r.some((f) => f.status === 'loaded') && !loaded.has(key)) { loaded.add(key); fontsChanged(); } }, () => {});
}
const loaded = new Set();
export async function loadFonts(list) {
  await Promise.all(list.map(([css, weight]) => { asked.add(css + weight); loaded.add(css + weight); return document.fonts.load(`${weight} 20px "${css}"`).catch(() => {}); }));
  fontsChanged();
}

function face(family, weight, italic) {
  const key = `${family}|${weight}|${italic}`;
  let f = faces.get(key);
  if (f) return f;
  const name = (/families\/([^/]+?)\.json$/i.exec(family) || [])[1] || 'BuilderSans';
  const info = FAMILIES[name] || { css: name.replace(/([a-z])([A-Z])/g, '$1 $2') };
  const mono = /mono|inconsolata|code/i.test(name);
  want(info.css, weight);
  const font = (px) => `${italic ? 'italic ' : ''}${weight} ${px}px "${info.css}"${mono ? ', Consolas, monospace' : FALLBACK}`;
  let up = 0.98, down = 0.28;
  if (ctx) {
    ctx.font = font(100);
    const m = ctx.measureText('Hg');
    up = m.fontBoundingBoxAscent / 100;
    down = m.fontBoundingBoxDescent / 100;
  }
  f = { key, font, up, down, k: info.k || 1 / (up + down), base: info.base || up / (up + down), weight, italic, css: `"${info.css}"${mono ? ', Consolas, monospace' : FALLBACK}` };
  faces.set(key, f);
  return f;
}
export function faceOf(font) { return face(font.Family, font.Weight.v, font.Style.n === 'Italic'); }

function width(f, px, s) {
  const key = f.key + px + '|' + s;
  let w = widths.get(key);
  if (w === undefined) {
    if (ctx) { ctx.font = f.font(px); w = ctx.measureText(s).width; } else w = s.length * px * 0.52;
    if (widths.size > 20000) widths.clear();
    widths.set(key, w);
  }
  return w;
}

// ---------------------------------------------------------------- rich text

const decode = (s) => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&');
function color(v) {
  let m = /^#?([0-9a-f]{6})$/i.exec(v);
  if (m) return '#' + m[1];
  m = /rgb\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*\)/i.exec(v);
  return m ? `rgb(${m[1]},${m[2]},${m[3]})` : undefined;
}
export function parseRich(s) {
  const runs = [], stack = [{}], re = /<\s*(\/?)\s*([a-zA-Z]+)([^>]*?)(\/?)\s*>/g;
  let last = 0, m;
  const push = (t) => { if (t) runs.push({ ...stack[stack.length - 1], text: decode(t) }); };
  while ((m = re.exec(s))) {
    push(s.slice(last, m.index));
    last = re.lastIndex;
    const tag = m[2].toLowerCase();
    if (tag === 'br') { push('\n'); continue; }
    if (m[1]) { if (stack.length > 1) stack.pop(); continue; }
    const st = { ...stack[stack.length - 1] };
    if (tag === 'b') st.bold = true;
    else if (tag === 'i') st.italic = true;
    else if (tag === 'u') st.under = true;
    else if (tag === 's') st.strike = true;
    else if (tag === 'uc' || tag === 'uppercase') st.upper = true;
    else if (tag === 'font') {
      for (const a of m[3].matchAll(/(\w+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g)) {
        const k = a[1].toLowerCase(), v = a[2] !== undefined ? a[2] : a[3];
        if (k === 'color') st.color = color(v) || st.color;
        else if (k === 'size') st.size = Number(v) || st.size;
        else if (k === 'transparency') st.fade = Number(v) || 0;
        else if (k === 'weight') st.weight = /^\d+$/.test(v) ? Number(v) : WEIGHTS[Object.keys(WEIGHTS).find((w) => w.toLowerCase() === v.toLowerCase())];
        else if (k === 'face' || k === 'family') st.family = v.includes('://') ? v : `rbxasset://fonts/families/${v.replace(/\s/g, '')}.json`;
      }
    }
    if (m[4] !== '/') stack.push(st);
  }
  push(s.slice(last));
  return runs;
}

// ---------------------------------------------------------------- layout

const trimEnd = (l) => { while (l.segs.length && l.segs[l.segs.length - 1].space) l.w -= l.segs.pop().w; };
function cut(line, max, force) {
  if (!force && line.w <= max + 0.01) return;
  const tail = line.segs[line.segs.length - 1] || line.last;
  if (!tail) return;
  const dots = { ...tail, text: '\u2026', space: false };
  dots.w = width(dots.f, dots.px, dots.text);
  trimEnd(line);
  while (line.segs.length && line.w + dots.w > max + 0.01) {
    const sg = line.segs[line.segs.length - 1] = { ...line.segs[line.segs.length - 1] };
    const chars = Array.from(sg.text);
    chars.pop();
    line.w -= sg.w;
    if (!chars.length) { line.segs.pop(); trimEnd(line); continue; }
    sg.text = chars.join('').trimEnd();
    sg.w = width(sg.f, sg.px, sg.text);
    line.w += sg.w;
  }
  line.segs.push(dots);
  line.w += dots.w;
}

// text, rich, font (a Font value), size, lh (LineHeight), wrap (px or -1), boxW and boxH with trunc
export function layout(o) {
  const base = faceOf(o.font);
  const key = `${base.key}|${o.size}|${o.lh}|${o.wrap}|${o.rich ? 1 : 0}|${o.trunc ? o.boxW + 'x' + o.boxH : ''}|${o.text}`;
  const hit = layouts.get(key);
  if (hit) return hit;
  const runs = o.rich ? parseRich(o.text) : [{ text: o.text }];
  const wrap = o.wrap >= 0 ? o.wrap : Infinity;
  const atoms = [];
  let size = o.size;
  for (const run of runs) {
    let f = base;
    if (run.weight || run.bold || run.italic || run.family) {
      let wt = run.weight || base.weight;
      if (run.bold && wt < 700) wt = 700;
      f = face(run.family || o.font.Family, wt, run.italic || base.italic);
    }
    const sz = run.size || o.size;
    if (sz > size) size = sz;
    const px = Math.round(sz * f.k * 100) / 100;
    const text = run.upper ? run.text.toUpperCase() : run.text;
    for (const tok of text.split(/(\n|[ \t]+)/)) {
      if (!tok) continue;
      const kind = tok === '\n' ? 'n' : /^[ \t]/.test(tok) ? 's' : 'w';
      const seg = { text: tok, f, px, size: sz, run, space: kind === 's', w: kind === 'n' ? 0 : width(f, px, tok) };
      const prev = atoms[atoms.length - 1];
      if (kind === 'w' && prev && prev.kind === 'w') { prev.segs.push(seg); prev.w += seg.w; } else atoms.push({ kind, segs: [seg], w: seg.w });
    }
  }
  const lines = [];
  let cur = { segs: [], w: 0, last: null, soft: false };
  const close = (soft) => { trimEnd(cur); lines.push(cur); cur = { segs: [], w: 0, last: null, soft }; };
  const put = (sg) => { cur.segs.push(sg); cur.w += sg.w; cur.last = sg; };
  const hasWord = () => cur.segs.some((s) => !s.space);
  for (const a of atoms) {
    if (a.kind === 'n') { close(false); continue; }
    if (a.kind === 's') { if (!(cur.soft && !cur.segs.length)) a.segs.forEach(put); continue; }
    if (hasWord() && cur.w + a.w > wrap + 0.01) close(true);
    if (a.w <= wrap + 0.01) { a.segs.forEach(put); continue; }
    for (const sg of a.segs) for (const c of Array.from(sg.text)) {
      const piece = { ...sg, text: c, w: width(sg.f, sg.px, c) };
      if (hasWord() && cur.w + piece.w > wrap + 0.01) close(true);
      put(piece);
    }
  }
  trimEnd(cur);
  lines.push(cur);
  const lineH = size * o.lh;
  if (o.trunc) {
    if (o.wrap >= 0) {
      const max = Math.max(1, Math.floor((o.boxH + 0.01) / lineH));
      if (lines.length > max) { lines.length = max; cut(lines[max - 1], o.boxW, true); }
    }
    for (const l of lines) cut(l, o.boxW, false);
  }
  let w = 0;
  for (const l of lines) if (l.w > w) w = l.w;
  const empty = lines.length === 1 && !lines[0].segs.length;
  const r = { lines, w, h: empty ? 0 : lines.length * lineH, lineH, size, base, empty };
  if (layouts.size > 6000) layouts.clear();
  layouts.set(key, r);
  return r;
}

export function fit(o, w, h) {
  let lo = 1, hi = 100;
  while (lo < hi) {
    const mid = Math.ceil((lo + hi) / 2), r = layout({ ...o, size: mid, wrap: o.wrap >= 0 ? w : -1, trunc: false });
    if (r.w <= w + 0.01 && r.h <= h + 0.01) lo = mid; else hi = mid - 1;
  }
  return lo;
}

// writes a finished layout into an element
export function draw(el, lay, scale) {
  const one = lay.lines.length === 1 && lay.lines[0].segs.every((s) => s.run === lay.lines[0].segs[0].run && s.f === lay.base);
  const plain = lay.lines.every((l) => l.segs.every((s) => s.f === lay.base && s.size === lay.size && !s.run.color && !s.run.under && !s.run.strike && s.run.fade === undefined));
  if (one || plain) { el.textContent = lay.lines.map((l) => l.segs.map((s) => s.text).join('')).join('\n'); return; }
  el.textContent = '';
  lay.lines.forEach((l, i) => {
    if (i) el.append('\n');
    let run = null, span = null;
    for (const s of l.segs) {
      if (s.run !== run || !span) {
        run = s.run;
        span = document.createElement('span');
        const st = span.style;
        if (s.f !== lay.base) { st.fontFamily = s.f.css; st.fontWeight = s.f.weight; if (s.f.italic) st.fontStyle = 'italic'; }
        if (s.f !== lay.base || s.size !== lay.size) st.fontSize = s.px * scale + 'px';
        if (run.color) { st.color = run.color; st.webkitTextFillColor = run.color; }
        if (run.fade !== undefined) st.opacity = 1 - run.fade;
        if (run.under || run.strike) st.textDecoration = [run.under && 'underline', run.strike && 'line-through'].filter(Boolean).join(' ');
        el.append(span);
      }
      span.textContent += s.text;
    }
  });
}
