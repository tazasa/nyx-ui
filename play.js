// The playground: a script on the left, the real menu it makes on the right.
import { $, $$, el, start, say, copy, memory, touch as finger } from './common.js';
import { tones } from './tones.js';
import { Lab } from './lab.js';
import { Editor } from './editor.js';
import { parts } from './parts.js';
import { holders } from './hints.js';
import { compile, outline } from './luau.js';
import { iconNamed, iconsReady } from './images.js';
import { pack, unpack } from './share.js';
import { Sizer } from './resize.js';
import * as S from './scripts.js';
import * as X from './examples.js';

start('play');
tones();
const play = $('.play'), view = $('.view'), slab = $('.slab'), small = matchMedia('(max-width:860px)');

// ---------------------------------------------------------------- the scripts to start from, and what people made of them

const shelf = {
  yours: ['Your script', 'Stays in this browser while you work on it', S.first],
  every: ['Every element', 'Toggles, sliders, dropdowns and the rest', S.every],
  island: ['Nyx Island', 'Changes the sky, the walking and the gravity', S.island(660, 440)],
  colors: ['Words and colors', 'A gradient on any text', S.colors],
  keys: ['Key system', 'The key is NYX-7K2M-VALID', S.keys],
  players: ['Players', 'Cards, a leaderboard and quick buttons', S.players],
  overlays: ['Panels and lists', 'Boxes that stay on the screen', X.overlays],
  billboards: ['Card styles', 'Eight looks for cards over players', X.billboards],
  starter: ['Starter template', 'The file from GitHub', X.starter],
  demo: ['The whole demo', 'Everything Nyx can do, in one script', X.demo],
};
let saved = { now: 'yours', edits: {}, live: true };
try { saved = { ...saved, ...JSON.parse(memory.recall('nyx-play') || '{}') }; } catch { /* a visit from an older version */ }
const store = () => memory.keep('nyx-play', JSON.stringify(saved));
const original = (id) => (id === 'shared' ? saved.shared : shelf[id][2]);
const text = (id) => (saved.edits[id] === undefined ? original(id) : saved.edits[id]);
const title = (id) => (id === 'shared' ? saved.name || 'Shared script' : shelf[id][0]);

const sent = await unpack(location.hash);
if (sent !== null) {
  const name = /[#&]n=([^&]*)/.exec(location.hash);
  saved.shared = sent; saved.name = name ? decodeURIComponent(name[1]).slice(0, 60) : ''; saved.now = 'shared'; delete saved.edits.shared;
  store();
  history.replaceState(null, '', location.pathname + location.search);
} else if (/[#&][st]=/.test(location.hash)) say("That link is cut off, so the script in it can't be read.");
const wanted = new URLSearchParams(location.search).get('open');
if (wanted && shelf[wanted]) saved.now = wanted;
if (!shelf[saved.now] && !(saved.now === 'shared' && saved.shared)) saved.now = 'yours';

// ---------------------------------------------------------------- the island behind the menu

let device = finger ? 'own' : 'pc';
const phoneIn = (a) => Math.min(a.w - 70, 844, (a.h - 90) * 2.16);
const sizer = new Sizer(play, $('.desk'), { small, fits: (a) => (device === 'phone' ? phoneIn(a) : Math.min(a.w, a.h * 1.45)), moved: () => { for (const s of new Set([lab.menu.stage, lab.menu.front])) if (s) s.resize(); }, rest: () => { if (saved.live && lab.code === ed.value && lab.cramped()) run(true, 'soft'); } }), area = (W, H) => sizer.area(W, H);
const region = (W, H) => {
  const a = area(W, H);
  if (device !== 'phone') { slab.hidden = true; return a; }
  const w = phoneIn(a), h = w / 2.16, r = { x: Math.round(a.x + (a.w - w) / 2), y: Math.round(a.y + (a.h - h) / 2), w: Math.round(w), h: Math.round(h) };
  slab.hidden = false;
  slab.style.cssText = `left:${r.x}px;top:${r.y}px;width:${r.w}px;height:${r.h}px`;
  return r;
};

// ---------------------------------------------------------------- running a script

const state = $('.state'), log = $('.log');
let notes = [], bad = null;
const show = (kind, words) => { state.className = `state ${kind}`; $('span', state).textContent = words; $('.flip').classList.toggle('bad', kind === 'bad'); };
function note(kind, words, line) {
  const last = notes[notes.length - 1];
  if (last && last.kind === kind && last.words === words && last.line === line) { last.n++; last.em.textContent = `${last.n}x`; return; }
  const p = el('p', kind), s = el('span'), em = el('em');
  if (line) { const b = el('button'); b.type = 'button'; b.textContent = `Line ${line}`; b.onclick = () => { side('code'); ed.go(line); }; p.append(b); }
  s.textContent = words; p.append(s, em);
  if (!notes.length) log.innerHTML = '';
  const low = log.scrollHeight - log.scrollTop - log.clientHeight < 40;
  notes.push({ kind, words, line, n: 1, em }); log.append(p);
  if (notes.length > 300) { notes.shift(); log.firstChild.remove(); }
  if (low) log.scrollTop = log.scrollHeight;
}
const wipe = () => { notes = []; log.innerHTML = '<p class="none">Nothing printed yet. print() and errors show up here.</p>'; };
function fail(t, line) {
  bad = { t, line };
  note('error', t, line);
  if (line) ed.mark(line, t);
  show('bad', line ? `Line ${line}: ${t}` : t);
}

const lab = new Lab(view, { area, region, narrow: () => small.matches, note, fail, setup: () => view.classList.toggle('held', device === 'phone'), day: (on) => $('.bar').classList.toggle('day', on) });
window.nyx = { lab, sizer };
async function run(quick, how = 'live') {
  const code = ed.value;
  clearTimeout(timer);
  bad = null; ed.mark(null); wipe();
  show('busy', quick ? 'Updating' : 'Starting');
  if (await lab.run(code, quick ? how : 'start') && !bad) show('', `${code.split('\n').filter((l) => l.trim()).length} lines, running`);
}
// what's wrong with a script before it runs
const wrong = (code) => { try { compile(code); return null; } catch (e) { if (e.line === undefined) throw e; return e; } };

// ---------------------------------------------------------------- the editor

let timer = 0;
const changed = (code) => {
  if (code === original(saved.now)) delete saved.edits[saved.now]; else saved.edits[saved.now] = code;
  store(); name();
  clearTimeout(timer);
  timer = setTimeout(() => {
    const e = wrong(code);
    if (e) { ed.mark(e.line, e.message); show('bad', `Line ${e.line}: ${e.message}`); return; }
    if (saved.live) run(true); else show('', 'Changed. Press Run to see it.');
  }, 750);
};
const ed = new Editor($('.pad'), { value: text(saved.now), label: 'Your script', onInput: changed, onRun: () => { look(); run(); } });
document.fonts.ready.then(() => { ed.wide = 0; });
addEventListener('keydown', (e) => { if ((e.ctrlKey || e.metaKey) && (e.key === 'Enter' || e.key.toLowerCase() === 's') && !e.defaultPrevented) { e.preventDefault(); run(); } });

function side(which) { play.dataset.side = which; for (const b of $$('.flip button')) b.setAttribute('aria-pressed', String(b.dataset.side === which)); if (which === 'code') ed.high = 0; sizer.go(); }
// on a phone the menu comes to the front, unless it shows below the script already
const look = () => { if (!sizer.split) side('menu'); };
for (const b of $$('.flip button')) b.onclick = () => side(b.dataset.side);

// ---------------------------------------------------------------- choosing a script

const pickB = $('.pick-b'), pickL = $('.pick-l');
const name = () => { $('span', pickB).textContent = title(saved.now); $('[data-do=reset]').hidden = saved.edits[saved.now] === undefined; };
const openPick = (on) => {
  pickL.hidden = !on; pickB.setAttribute('aria-expanded', String(on));
  if (!on) return;
  pickL.innerHTML = '';
  for (const id of [...(saved.shared ? ['shared'] : []), ...Object.keys(shelf)]) {
    const b = el('button'), t = el('b'), s = el('span');
    b.type = 'button'; t.textContent = title(id); s.textContent = id === 'shared' ? 'From a link you opened' : shelf[id][1];
    if (saved.edits[id] !== undefined) { const i = el('i'); i.title = 'You changed this one'; t.append(i); }
    if (id === saved.now) b.setAttribute('aria-current', 'true');
    b.append(t, s);
    b.onclick = () => { openPick(false); saved.now = id; store(); name(); ed.value = text(id); look(); run(); };
    pickL.append(b);
  }
};
pickB.onclick = () => openPick(pickL.hidden);
document.addEventListener('pointerdown', (e) => { if (!$('.pick').contains(e.target)) openPick(false); }, true);
addEventListener('keydown', (e) => { if (e.key === 'Escape' && !pickL.hidden) { openPick(false); pickB.focus(); } });

// ---------------------------------------------------------------- the buttons

$('.run').onclick = () => { look(); run(); };
$('[data-do=copy]').onclick = async (e) => { if (await copy(ed.value, e.currentTarget)) say('Copied. Paste it into your executor.'); };
$('[data-do=share]').onclick = async () => {
  const link = `${location.origin}${location.pathname}#${await pack(ed.value)}`;
  if (await copy(link, el('i'))) say(link.length > 1900 ? "Link copied. It's long: some chats cut links like this." : 'Link copied. Anyone who opens it sees this script running.');
};
$('[data-do=reset]').onclick = () => { delete saved.edits[saved.now]; store(); name(); const t = original(saved.now); ed.type(t, 0, ed.value.length); ed.t.setSelectionRange(0, 0); ed.roll.scrollTo(0, 0); clearTimeout(timer); run(true); };
const flick = $('.flick input');
flick.checked = saved.live;
flick.onchange = () => { saved.live = flick.checked; store(); if (saved.live) run(true); };
state.onclick = () => { log.hidden = !log.hidden; state.setAttribute('aria-expanded', String(!log.hidden)); log.scrollTop = log.scrollHeight; if (bad && bad.line) ed.see(bad.line); };
for (const b of $$('.duo button')) b.onclick = () => {
  if (device === b.dataset.device) return;
  device = b.dataset.device; lab.menu.o.touch = device === 'phone'; sizer.go();
  for (const o of $$('.duo button')) o.setAttribute('aria-pressed', String(o === b));
  run(true);
};

// ---------------------------------------------------------------- adding a piece

const free = (n, all) => { if (!all.has(n)) return n; let i = 2; while (all.has(n + i)) i++; return n + i; };
function add(id) {
  const p = parts[id], code = ed.value;
  let list;
  try { list = outline(code); } catch (e) { say(`Line ${e.line} has a mistake. Fix it first.`); ed.go(e.line); return; }
  const kinds = holders(code), here = ed.touched ? ed.line : 1e9, on = p.on || 'Section';
  const made = (method) => list.filter((s) => s.method === method && s.names.length && !s.names[0].startsWith('_'));
  const owner = (method) => { const all = made(method), up = all.filter((s) => s.line <= here); return ed.touched && up.length ? up[up.length - 1] : all[0]; };
  // everything that hangs on a variable, down to the elements of its sections
  const family = (n) => { const all = new Set([n]); for (const s of list) if (s.from && all.has(s.from)) for (const x of s.names) all.add(x); return all; };
  const lines = [], names = new Set(kinds.keys());
  let after = list.length ? list[list.length - 1].end : 1, who = 'Nyx';
  const window = made('CreateWindow')[0];
  if (on === 'Nyx') { if (!list.some((s) => s.loads)) lines.push(S.first.split('\n')[0]); } else if (!window) { say('This script has no window yet. Add one first.'); return; } else {
    who = window.names[0];
    if (on === 'Tab' || on === 'Section') {
      const tab = owner('AddTab'), section = owner('AddSection');
      if (on === 'Section' && section) { who = section.names[0]; const mine = list.filter((s) => s === section || s.from === who); after = mine[mine.length - 1].end; } else {
        let t = tab && tab.names[0];
        if (tab) { const kin = family(t), mine = list.filter((s) => s === tab || kin.has(s.from)); after = mine[mine.length - 1].end; } else { t = free('Main', names); lines.push(`local ${t} = ${who}:AddTab({ Name = "Main", Icon = "home" })`); }
        who = t;
        if (on === 'Section') { const s = free('Section', names); lines.push(`local ${s} = ${t}:AddSection({ Name = "Section", Icon = "star" })`); who = s; }
      }
    }
  }
  const keep = id === 'AddTab' || id === 'AddSection' ? `local ${free(p.name, names)} = ` : '';
  const piece = [...lines, `${keep}${who}:${id}(${p.body})`].join('\n'), gap = p.on ? '\n\n' : '\n';
  const at = ed.startOf(after + 1) - (after >= ed.n ? 0 : 1);
  side('code');
  ed.put(gap + piece, at, at);
  ed.touched = true;
  const first = ed.lineOf(at) + gap.length, last = first + piece.split('\n').length - 1;
  ed.flash(first, last);
}
iconsReady.then(() => {
  const box = $('.adds');
  for (const id in parts) {
    const p = parts[id];
    if (p.quiet) continue;
    const b = el('button'), i = el('i', 'pic'), u = iconNamed(p.icon);
    b.type = 'button'; b.title = `Add: ${p.name}`;
    if (u) i.style.setProperty('--i', `url(${u})`);
    b.append(i, p.name);
    b.onclick = () => add(id);
    box.append(b);
  }
  box.addEventListener('wheel', (e) => { if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) { box.scrollLeft += e.deltaY; e.preventDefault(); } }, { passive: false });
});
ed.t.addEventListener('focus', () => { ed.touched = true; });

name(); wipe();
run();
