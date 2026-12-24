// The docs: contents that follow along, search, and examples that open their menu right below the code.
import { $, $$, el, esc, icon, start, copy, calm, touch } from './common.js';
import { tones } from './tones.js';

start('docs');
tones();
const text = $('#text'), side = $('.side'), nav = $('.side nav');
// fonts that arrive late move everything a little, so a link to a heading is followed again
{
  const goal = location.hash.length > 1 && document.getElementById(decodeURIComponent(location.hash.slice(1)));
  let mine = true;
  for (const k of ['wheel', 'touchstart', 'keydown', 'pointerdown']) addEventListener(k, () => { mine = false; }, { once: true, passive: true });
  if (goal) document.fonts.ready.then(() => { if (mine && Math.abs(goal.getBoundingClientRect().top - 92) > 4) goal.scrollIntoView(); });
}

// ---------------------------------------------------------------- the contents at the side

const links = new Map($$('a', nav).map((a) => [a.hash.slice(1), a])), marks = $$('h2[id],h3[id]', text).filter((h) => links.has(h.id)), glide = el('i', 'glide');
nav.prepend(glide);
let now = null, from = null, until = 0, raf = 0;
const spring = { y: 0, h: 0 };
// the highlight slides along while the lists open and close
function slide(t) {
  raf = 0;
  if (!now) return;
  const y = now.getBoundingClientRect().top - nav.getBoundingClientRect().top, h = now.offsetHeight, first = from === null, k = first || calm ? 1 : 0.24;
  spring.y += (y - spring.y) * k; spring.h += (h - spring.h) * k; from = now;
  glide.style.transform = `translateY(${spring.y.toFixed(2)}px)`; glide.style.height = spring.h.toFixed(2) + 'px';
  if (t < until || Math.abs(y - spring.y) > 0.2) raf = requestAnimationFrame(slide);
}
function follow() {
  let a = 0, b = marks.length - 1, at = -1;
  while (a <= b) { const m = (a + b) >> 1; if (marks[m].getBoundingClientRect().top < 150) { at = m; a = m + 1; } else b = m - 1; }
  const link = at < 0 ? links.get(marks[0].id) : links.get(marks[at].id);
  if (link === now) return;
  if (now) now.removeAttribute('aria-current');
  now = link;
  now.setAttribute('aria-current', 'location');
  const top = nav.contains(link.closest('div')) ? link.closest('div').parentElement : link.parentElement;
  for (const li of $$('li.on', nav)) if (li !== top) li.classList.remove('on');
  top.classList.add('on');
  until = performance.now() + 500;
  if (!raf) raf = requestAnimationFrame(slide);
  setTimeout(() => {
    if (link !== now || side.matches(':hover')) return;
    const y = link.getBoundingClientRect().top - side.getBoundingClientRect().top;
    if (y < 60 || y > side.clientHeight - 130) side.scrollTo({ top: side.scrollTop + y - side.clientHeight * 0.36, behavior: calm ? 'auto' : 'smooth' });
  }, 260);
}
let due = false;
addEventListener('resize', () => { from = null; if (!raf) raf = requestAnimationFrame(slide); });
addEventListener('scroll', () => { if (!due) { due = true; requestAnimationFrame(() => { due = false; follow(); }); } }, { passive: true });
follow();

// on a phone the contents come up from below
const shade = el('div', 'shade');
document.body.append(shade);
const drawer = (on) => { side.classList.toggle('open', on); shade.classList.toggle('on', on); if (on && now) { side.scrollTop = 0; side.scrollTop = now.getBoundingClientRect().top - side.getBoundingClientRect().top - 160; } };
shade.onclick = () => drawer(false);
nav.addEventListener('click', (e) => { if (e.target.closest('a')) drawer(false); });
addEventListener('keydown', (e) => { if (e.key === 'Escape') drawer(false); });

// ---------------------------------------------------------------- search

const find = $('.hunt'), box = $('input', find), hits = $('.hits');
let index = null, list = [], at = 0;
const clean = (e) => { const c = e.cloneNode(true); for (const h of $$('.hook', c)) h.remove(); return c.textContent.trim().replace(/\s+/g, ' '); };
function build() {
  index = { names: [], text: [] };
  const path = [];
  let here = null;
  for (const e of $$('h2,h3,h4,h5,tr[id],p,li,.two tr,.many tr', text)) {
    const m = /^H(\d)$/.exec(e.tagName);
    if (m) {
      const n = Number(m[1]), title = clean(e);
      path.length = n - 2;
      index.names.push({ title, where: path.filter(Boolean).join(', '), e, kind: 'hash', info: '', low: title.toLowerCase() });
      path[n - 2] = title; here = { title, e };
    } else if (e.id) {
      const title = $('code', e).textContent, last = e.lastElementChild;
      index.names.push({ title, where: here.title, e, kind: 'option', info: clean(last), low: title.toLowerCase() });
    } else if (here && !e.closest('.lead')) { const t = e.cells ? `${clean(e.cells[0])}: ${[...e.cells].slice(1).map(clean).join(', ')}` : clean(e); if (t.length > 12) index.text.push({ t, low: t.toLowerCase(), e, where: here.title }); }
  }
}
const lit = (s, words) => { let out = esc(s); for (const w of words) { const i = out.toLowerCase().indexOf(esc(w)); if (i >= 0 && !/<mark>/.test(out.slice(0, i + 1))) out = `${out.slice(0, i)}<mark>${out.slice(i, i + esc(w).length)}</mark>${out.slice(i + esc(w).length)}`; } return out; };
function seek() {
  const q = box.value.trim().toLowerCase(), words = q.split(/\s+/).filter(Boolean);
  if (!index) build();
  const out = [];
  if (!words.length) for (const id of ['your-first-menu', 'elements', 'key-system', 'themes', 'text-colors', 'configs', 'billboards', 'phones-and-tablets', 'common-questions']) { const n = index.names.find((x) => x.e.id === id); if (n) out.push([0, n]); } else {
    for (const n of index.names) {
      const all = `${n.low} ${n.where.toLowerCase()}`;
      if (!words.every((w) => all.includes(w))) continue;
      const bare = n.low.replace(/^.*[:.](?=\w)/, '').replace(/\(.*/, ''), i = n.low.indexOf(words[0]);
      let score = bare === q || n.low === q ? 0 : bare.startsWith(q) || n.low.startsWith(q) ? 2 : i > 0 && /\W/.test(n.low[i - 1]) ? 4 : i >= 0 ? 6 : 9;
      if (n.kind === 'hash') score -= n.e.tagName === 'H2' ? 1.2 : 0.8;
      out.push([score + n.low.length / 400, n]);
    }
    out.sort((x, y) => x[0] - y[0]);
    out.length = Math.min(out.length, 36);
    let n = 0;
    for (const x of index.text) {
      if (!words.every((w) => x.low.includes(w))) continue;
      const i = x.low.indexOf(words[0]);
      out.push([20, { title: x.where, where: '', e: x.e, kind: 'words', info: (i > 50 ? '...' : '') + x.t.slice(Math.max(0, i - 48), i + 130) }]);
      if (++n > 14) break;
    }
  }
  list = out.map((x) => x[1]);
  hits.innerHTML = list.length ? '' : `<p>Nothing in the docs has "${esc(box.value.trim())}" in it.</p>`;
  list.forEach((n, i) => {
    const b = el('button', n.kind === 'option' ? 'o' : '', `${icon(n.kind)}<b>${lit(n.title, words)}</b><em>${esc(n.where)}</em>${n.info ? `<span>${lit(n.info, words)}</span>` : ''}`);
    b.type = 'button'; b.id = `hit${i}`; b.setAttribute('role', 'option'); b.tabIndex = -1;
    b.onclick = () => go(n); b.onpointermove = () => { if (at !== i) pick(i, true); };
    hits.append(b);
  });
  at = 0; hits.scrollTop = 0;
  if (list.length) pick(0, true);
}
function pick(i, still) {
  const old = hits.children[at];
  if (old) old.removeAttribute('aria-selected');
  at = (i + list.length) % list.length;
  hits.children[at].setAttribute('aria-selected', 'true');
  box.setAttribute('aria-activedescendant', `hit${at}`);
  if (!still) hits.children[at].scrollIntoView({ block: 'nearest' });
}
function go(n) {
  find.close();
  const e = n.e, head = e.id ? e : null;
  if (head) history.pushState(null, '', `#${e.id}`);
  e.scrollIntoView({ block: /^H/.test(e.tagName) ? 'start' : 'center' });
  if (getComputedStyle(e).position === 'static') e.style.position = 'relative';
  e.classList.remove('hit'); void e.offsetWidth; e.classList.add('hit');
  setTimeout(() => e.classList.remove('hit'), 2200);
}
const ask = () => { if (find.open) return; drawer(false); find.showModal(); box.select(); seek(); };
box.addEventListener('input', seek);
box.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (list.length) pick(at + (e.key === 'ArrowDown' ? 1 : -1)); } else if (e.key === 'Enter') { e.preventDefault(); if (list[at]) go(list[at]); }
});
find.addEventListener('click', (e) => { if (e.target === find) find.close(); });
addEventListener('keydown', (e) => { const typing = /^(INPUT|TEXTAREA)$/.test(document.activeElement.tagName); if ((e.key === '/' && !typing && !e.ctrlKey) || (e.key.toLowerCase() === 'k' && (e.ctrlKey || e.metaKey))) { e.preventDefault(); ask(); } });
for (const b of $$('[data-open]')) b.onclick = () => (b.dataset.open === 'find' ? ask() : drawer(true));

// ---------------------------------------------------------------- examples

let lab = null, live = null, view = null, busy = 0;
const said = (words, bad) => { if (!live) return; const p = $('.do p', live); p.textContent = words; p.classList.toggle('bad', !!bad); };
const near = (ex) => { let e = ex; while (e && !/^H[2-5]$/.test(e.tagName)) e = e.previousElementSibling; return e ? clean(e) : 'Example'; };
function close(ex) {
  ex.classList.remove('live');
  $('.play', ex).innerHTML = `${icon('play')}Run`;
  $('.do p', ex).textContent = '';
  if (live === ex) { live = null; busy++; if (lab) lab.menu.hold(true); }
}
async function open(ex) {
  if (live) close(live);
  const me = ++busy;
  live = ex;
  $('.play', ex).innerHTML = `${icon('stop')}Close`;
  said('Loading');
  const [{ Lab }, { complete }] = await Promise.all([import('./lab.js'), import('./complete.js')]);
  if (me !== busy) return;
  if (!lab) {
    view = el('div', 'view');
    lab = new Lab(view, { area: (W, H) => ({ x: 0, y: 0, w: W, h: H }), narrow: () => view.clientWidth < 600, fill: 0.86, note: (kind, words) => said(kind === 'print' ? `Printed: ${words}` : words, kind !== 'print'), fail: (words) => said(words, true) });
    window.nyx = { lab };
  }
  let room = $('.box', ex);
  if (!room) { room = el('div', 'box'); ex.append(room); }
  room.append(view);
  void room.offsetHeight;
  ex.classList.add('live');
  lab.menu.held = false;
  said('');
  const code = $('code', ex).textContent;
  // what only phones get is shown the way a phone would
  lab.menu.o.touch = touch || /ShowOn = "Touch"/.test(code);
  await lab.run(complete(code), ex.dataset.run);
  if (me !== busy) return;
  const r = ex.getBoundingClientRect(), over = r.bottom - innerHeight + (getComputedStyle($('.dock')).display === 'none' ? 24 : 88);
  if (over > 0 && r.top > 120) scrollBy({ top: Math.min(over, r.top - 90), behavior: calm ? 'auto' : 'smooth' });
}
for (const ex of $$('.ex')) {
  const c = el('button', 'cp', `<span class="no">${icon('copy')}</span><span class="yes">${icon('check')}</span>`);
  c.type = 'button'; c.setAttribute('aria-label', 'Copy this code');
  c.onclick = () => copy($('code', ex).textContent, c);
  if (!ex.dataset.run) { ex.append(c); continue; }
  const bar = el('div', 'do'), run = el('button', 'play', `${icon('play')}Run`), edit = el('button', '', `${icon('pen')}Edit`), p = el('p');
  run.type = edit.type = 'button';
  edit.title = 'Open it in the playground';
  run.onclick = () => (live === ex ? close(ex) : open(ex));
  edit.onclick = async () => {
    const [{ complete }, { pack }] = await Promise.all([import('./complete.js'), import('./share.js')]);
    location.href = `play.html#${await pack(complete($('code', ex).textContent))}&n=${encodeURIComponent(near(ex))}`;
  };
  p.setAttribute('role', 'status');
  bar.append(run, edit, p, c);
  ex.append(bar);
}

