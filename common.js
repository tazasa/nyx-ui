// What every page shares: the theme, icons, the top bar, copy buttons, Lua colouring.
import { lua, LOAD } from './lua.js';
import { themes } from './themes.js';

export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const touch = matchMedia('(pointer: coarse)').matches && !matchMedia('(any-pointer: fine)').matches;
export const REPO = 'https://github.com/tazasa/nyx-ui';
export const $ = (q, at = document) => at.querySelector(q), $$ = (q, at = document) => [...at.querySelectorAll(q)];
export const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; return e; };
export const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
export const wait = (ms) => new Promise((r) => setTimeout(r, ms));
export const paint = () => new Promise((r) => requestAnimationFrame(r));

// ---------------------------------------------------------------- icons

const ICONS = {
  copy: '<rect width="14" height="14" x="8" y="8" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>',
  check: '<path d="M20 6 9 17l-5-5"/>', arrow: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>', search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>', x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
  play: '<path d="M6 3.5v17a.5.5 0 0 0 .76.43l13.6-8.5a.5.5 0 0 0 0-.86L6.76 3.07A.5.5 0 0 0 6 3.5z"/>', link: '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>',
  stop: '<rect width="13" height="13" x="5.5" y="5.5" rx="2"/>', pen: '<path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/>', hash: '<path d="M4 9h16"/><path d="M4 15h16"/><path d="M10 3 8 21"/><path d="m16 3-2 18"/>', option: '<path d="M4 6h9"/><path d="M19 6h1"/><circle cx="16" cy="6" r="2.6"/><path d="M4 17h2"/><path d="M12 17h8"/><circle cx="9" cy="17" r="2.6"/>', words: '<path d="M4 6h16"/><path d="M4 12h16"/><path d="M4 18h9"/>',
  again: '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>', menu: '<path d="M4 7h16"/><path d="M4 12h16"/><path d="M4 17h16"/>', out: '<path d="M7 7h10v10"/><path d="M7 17 17 7"/>',
  bot: '<path d="M12 8V4H8"/><rect width="16" height="12" x="4" y="8" rx="2"/><path d="M2 14h2"/><path d="M20 14h2"/><path d="M15 13v2"/><path d="M9 13v2"/>', down: '<path d="M12 15V3"/><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/>',
  cloud: '<path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/>', rack: '<rect width="20" height="8" x="2" y="2" rx="2"/><rect width="20" height="8" x="2" y="14" rx="2"/><path d="M6 6h.01"/><path d="M6 18h.01"/>', pc: '<path d="m7 11 2-2-2-2"/><path d="M11 13h4"/><rect width="18" height="18" x="3" y="3" rx="2"/>', lock: '<rect width="18" height="11" x="3" y="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>', voice: '<path d="M11 4.7a.7.7 0 0 0-1.2-.5L6.4 7.6A1.4 1.4 0 0 1 5.4 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.4a1.4 1.4 0 0 1 1 .4l3.4 3.4a.7.7 0 0 0 1.2-.5z"/><path d="M16 9a5 5 0 0 1 0 6"/><path d="M19.4 18.4a9 9 0 0 0 0-12.8"/>', eye: '<path d="M2.06 12.35a1 1 0 0 1 0-.7 10.75 10.75 0 0 1 19.88 0 1 1 0 0 1 0 .7 10.75 10.75 0 0 1-19.88 0"/><circle cx="12" cy="12" r="3"/>',
};
const MARK = 'M12 .3a12 12 0 0 0-3.8 23.38c.6.12.83-.26.83-.57L9 21.07c-3.34.72-4.04-1.61-4.04-1.61-.55-1.39-1.34-1.76-1.34-1.76-1.08-.74.09-.73.09-.73 1.2.09 1.83 1.24 1.83 1.24 1.08 1.83 2.81 1.3 3.5 1 .1-.78.42-1.31.76-1.61-2.67-.3-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.14-.3-.54-1.52.1-3.18 0 0 1-.32 3.3 1.23a11.5 11.5 0 0 1 6 0c2.28-1.55 3.29-1.23 3.29-1.23.64 1.66.24 2.88.12 3.18a4.65 4.65 0 0 1 1.23 3.22c0 4.61-2.8 5.63-5.48 5.92.42.36.81 1.1.81 2.22l-.01 3.29c0 .31.2.69.82.57A12 12 0 0 0 12 .3';
export const icon = (n) => (n === 'github' ? `<svg class="ico full" viewBox="0 0 24 24" aria-hidden="true"><path d="${MARK}"/></svg>` : `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n]}</svg>`);
export const logo = '<svg class="logo" viewBox="0 0 100 100" aria-hidden="true"><defs><linearGradient id="lg" x1="0" y1="0" x2="1" y2="1"><stop stop-color="var(--a)"/><stop offset=".5" stop-color="var(--m)"/><stop offset="1" stop-color="var(--b)"/></linearGradient></defs><rect width="100" height="100" rx="30" fill="url(#lg)"/><path d="M33.5 66.8V33.2M66.5 66.8V33.2M33.5 33.2l33 33.6" stroke="#fff" stroke-width="12.5" stroke-linecap="round" fill="none"/><path d="M83 8q1.2 9.3 10 10.5q-8.8 1.2-10 10.5q-1.2-9.3-10-10.5q8.8-1.2 10-10.5z" fill="#fff"/></svg>';
const dress = (at) => { for (const e of $$('[data-i]', at)) { e.insertAdjacentHTML(e.dataset.at === 'end' ? 'beforeend' : 'afterbegin', icon(e.dataset.i)); e.removeAttribute('data-i'); } for (const e of $$('[data-logo]', at)) { e.insertAdjacentHTML('afterbegin', logo); e.removeAttribute('data-logo'); } };

// ---------------------------------------------------------------- theme

const root = document.documentElement, subs = new Set();
const KEYS = ['a', 'm', 'b', 'bg', 'surface', 'raised', 'element', 'hover', 'stroke', 'muted', 'sub', 'text'];
export const state = { name: 'Ember', own: null };
export const current = () => (state.own ? { ...themes[state.name], ...state.own } : themes[state.name]);
export const onTheme = (f) => { subs.add(f); return () => subs.delete(f); };
const keep = (k, v) => { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch { /* private window */ } };
const recall = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
export const memory = { keep, recall };
const mid = (x, y) => [0, 2, 4].map((i) => Math.round((parseInt(x.slice(i, i + 2), 16) + parseInt(y.slice(i, i + 2), 16)) / 2).toString(16).padStart(2, '0')).join('');
// words on the accent: dark on bright colours, white on dark ones
const light = (h) => [0.2126, 0.7152, 0.0722].reduce((s, k, i) => { const v = parseInt(h.slice(i * 2, i * 2 + 2), 16) / 255; return s + k * (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4); }, 0);
const words = (t) => { const l = [t.a, t.m, t.b].map(light); return 1.05 / (Math.max(...l) + 0.05) > (Math.min(...l) + 0.05) / 0.054 ? 'fff' : '14090f'; };
function dressRoot() {
  const t = current(), text = KEYS.map((k) => `--${k}:#${t[k]}`).join(';') + `;--glow1:#${(t.glow || [t.a])[0]};--glow2:#${(t.glow || [t.a, t.b])[1] || t.b};--deep:#${t.back ? t.back[t.back.length - 1] : t.bg};--on:#${words(t)}`;
  root.style.cssText = text;
  keep('nyx-look', text);
  const m = $('meta[name=theme-color]');
  if (m) m.content = '#' + t.bg;
}
// changes every colour on the page; with a point it spreads out from there
export function setTheme(name, { x, y, from, own = null } = {}) {
  if (!themes[name]) return;
  if (name === state.name && JSON.stringify(own) === JSON.stringify(state.own)) return;
  const go = () => {
    state.name = name; state.own = own ? { a: own.a, b: own.b, m: own.m || mid(own.a, own.b) } : null;
    keep('nyx-theme', JSON.stringify([name, state.own]));
    dressRoot();
    for (const f of subs) f(name, from, x !== undefined);
  };
  if (x === undefined || !document.startViewTransition || calm || document.hidden) { go(); return; }
  const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  root.classList.add('sweep');
  const v = document.startViewTransition(go);
  v.ready.then(() => root.animate({ clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] }, { duration: 850, easing: 'cubic-bezier(.45,.05,.2,1)', pseudoElement: '::view-transition-new(root)' })).catch(() => {});
  v.finished.finally(() => root.classList.remove('sweep'));
}
try { const [n, own] = JSON.parse(recall('nyx-theme') || '["Ember",null]'); if (themes[n]) { state.name = n; state.own = own; } } catch { /* an old visit */ }
dressRoot();


// ---------------------------------------------------------------- copying

let said;
export function say(text) {
  if (!said) { said = el('div', 'said'); said.setAttribute('role', 'status'); document.body.append(said); }
  said.textContent = text;
  said.classList.remove('on'); void said.offsetWidth; said.classList.add('on');
}
export async function copy(text, button) {
  let ok = true;
  try { await navigator.clipboard.writeText(text); } catch {
    const t = el('textarea'); t.value = text; t.style.cssText = 'position:fixed;opacity:0'; document.body.append(t); t.select();
    try { ok = document.execCommand('copy'); } catch { ok = false; }
    t.remove();
  }
  if (button) { button.classList.add('done'); clearTimeout(button.t); button.t = setTimeout(() => button.classList.remove('done'), 1600); }
  if (!ok) say("Couldn't copy it. Select the text and copy it yourself."); else if (!button) say('Copied');
  return ok;
}
document.addEventListener('click', (e) => { const b = e.target.closest && e.target.closest('[data-copy]'); if (b) copy(b.dataset.copy === 'load' ? LOAD : b.dataset.copy, b); });

// ---------------------------------------------------------------- the page itself

export function unfold(at = document) {
  const see = new IntersectionObserver((list) => { for (const e of list) if (e.isIntersecting) { e.target.classList.add('in'); see.unobserve(e.target); } }, { rootMargin: '0px 0px -12% 0px' });
  for (const e of $$('.rise,.wide', at)) see.observe(e);
}
export function start(page) {
  dress(document);
  const bar = $('.bar');
  if (bar) {
    for (const a of $$('a[data-page]', bar)) if (a.dataset.page === page) a.setAttribute('aria-current', 'page');
    // asking for the page's height on every scroll would lay it all out again
    const line = bar.appendChild(el('i', 'read')); let far = 0;
    const roll = () => { bar.classList.toggle('low', scrollY > 24); line.style.transform = `scaleX(${far > 0 ? Math.min(1, scrollY / far) : 0})`; };
    new ResizeObserver(() => { far = document.documentElement.scrollHeight - innerHeight; roll(); }).observe(document.body);
    addEventListener('scroll', roll, { passive: true }); addEventListener('resize', () => { far = document.documentElement.scrollHeight - innerHeight; roll(); });
  }
  unfold();
}
export { themes, dress };
export { lua, LOAD };
