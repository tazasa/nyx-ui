// The page about the Nyx app and the Discord bot: the app opening, its dashboard, the bot's real answers, the server builder, and the five steps.
import { $, $$, el, start, calm, wait, dress, esc, icon, say as tell } from './common.js';
import { tones } from './tones.js';
import { answers } from './answers.js';

start('bot');
tones();

// ---------------------------------------------------------------- the app opens like it does for real

const first = $('.win.first'), stand = $('.stand');
if (calm || document.hidden) first.classList.add('done');
else {
  Promise.race([Promise.all($$('img', first).map((i) => i.decode().catch(() => {}))), wait(2500)]).then(() => {
    first.classList.add('open');
    setTimeout(() => first.classList.add('done'), 2900);
  });
  if (matchMedia('(hover:hover) and (min-width:1181px)').matches) $('.top').addEventListener('pointermove', (e) => { const r = stand.getBoundingClientRect(); stand.style.setProperty('--x', Math.max(-1, Math.min(1, (e.clientX - r.left) / r.width * 2 - 1)).toFixed(3)); stand.style.setProperty('--y', Math.max(-1, Math.min(1, (e.clientY - r.top) / r.height * 2 - 1)).toFixed(3)); });
}

// ---------------------------------------------------------------- the bot answers

const LINES = { panel: '/panel', make: '/key make time:30d count:3 note:Giveaway winners', find: '/key find key:StarryNoob', stats: '/stats', player: '/players find:vortexq', ban: '/ban who:vortexq time:3d reason:Sharing keys', online: '/online', trial: '/trial who:blox_fan22', server: '/server build', announce: '/announce discord channel:announcements kind:Update', tell: '/announce game time:45 seconds pinned:True', errors: '/errors', switch: "/switch off feature:Visuals: Full bright why:Broken after the game's update time:1d", giveaway: '/giveaway new', redeem: '/redeem key:MOON-****-****-****', settings: '/settings' };
const ROOMS = { bot: ['Where your staff types commands', null], stats: ['One message that stays up to date', 'board'], activity: ['What people do with your script, as it happens', 'activity'], logs: ['What your staff does with the bot', 'log'], announcements: ['News for everyone, posted by your bot', 'news'] };
const chat = $('#try'), feed = $('.feed', chat), typed = $('.type span', chat), type = $('.type', chat), says = $$('.says button', chat), rooms = $$('.rooms button', chat);
let turn = 0, room = 'bot', last = 'panel';
typed.dataset.room = 'bot';
$$('.feed [data-to]').forEach((b) => { b.dataset.go = b.dataset.to; });

const from = (inside) => `<div class="from"><i class="face"></i><div><p class="who"><b>Moonlight Hub</b><span>APP</span></p>${inside}</div></div>`;
const only = '<p class="only" data-i="eye">Only you can see this</p>';
const show = (html) => { const m = el('div', 'msg new', html); feed.replaceChildren(m); dress(m); feed.scrollTop = 0; return m; };
const press = (list, on) => { for (const b of list) b.setAttribute('aria-pressed', String(b === on)); };
function enter(name) {
  room = name;
  typed.dataset.room = name; typed.textContent = ''; type.classList.remove('busy');
  $('.topic b', chat).textContent = name; $('.topic span', chat).textContent = ROOMS[name][0];
  press(rooms, rooms.find((b) => b.dataset.room === name));
}
async function say(name) {
  const me = ++turn, line = LINES[name];
  last = name;
  if (room !== 'bot') { enter('bot'); feed.replaceChildren(); }
  press(says, says.find((b) => b.dataset.say === name));
  const ask = `<p class="ask"><i class="face you"></i><b>you</b> used <code>${esc(line.split(' ').slice(0, /^\/(key|server|switch|giveaway)/.test(line) ? 2 : 1).join(' '))}</code></p>`;
  if (!calm) {
    type.classList.add('busy');
    for (let i = 1; i <= line.length; i += 1) { typed.textContent = line.slice(0, i); await wait(Math.max(9, 420 / line.length)); if (me !== turn) return; }
    await wait(170); if (me !== turn) return;
    typed.textContent = ''; type.classList.remove('busy');
    show(ask + from('<div class="dots"><i></i><i></i><i></i></div>'));
    await wait(480); if (me !== turn) return;
  }
  const m = show(ask + from(answers[name] + only));
  m.classList.remove('new');
  $('.card', m).classList.add('new');
}
// a button in a message changes that message, like in Discord
function change(name) {
  turn++;
  const old = $('.card', feed);
  if (!old || !answers[name]) return;
  const who = $('.who', feed), parts = [...el('div', '', answers[name]).children];
  for (const e of [...who.parentElement.children]) if (e !== who && !e.matches('.only')) e.remove();
  who.after(...parts);
  parts[0].classList.add('new');
  feed.scrollTop = 0;
  const at = says.find((b) => b.dataset.say === name);
  press(says, at);
}
for (const b of says) b.onclick = () => { say(b.dataset.say); if (innerWidth < 720) b.scrollIntoView({ inline: 'center', block: 'nearest', behavior: calm ? 'auto' : 'smooth' }); };
for (const b of rooms) b.onclick = () => {
  const name = b.dataset.room;
  if (name === room) return;
  if (name === 'bot') { enter('bot'); turn++; press(says, says.find((x) => x.dataset.say === last)); show(`<p class="ask"><i class="face you"></i><b>you</b> used <code>${esc(LINES[last].split(' ')[0])}</code></p>` + from(answers[last] + only)); return; }
  turn++;
  enter(name); press(says, null);
  show(from(answers[ROOMS[name][1]]));
};
feed.addEventListener('click', (e) => { const b = e.target.closest('[data-go]'); if (b && room === 'bot') { change(b.dataset.go); feed.focus({ preventScroll: true }); } });
feed.addEventListener('change', (e) => { if (e.target.matches('select') && e.target.value) change(e.target.value); });

// ---------------------------------------------------------------- the server builder: every template, the way the bot makes it

const made = $('#build'), kinds = $$('.kinds button', made), tree = $('.tree', made), inside = $('.feed', made), foot = $('.type span', made);
let all = null, kind = null, spot = null, grown = 0;
const find = (test) => { for (const [, list] of kind.groups) for (const r of list) if (test(r)) return r; return null; };
// a channel with the message the bot wrote in it, or how it looks while it's empty
function visit(r) {
  spot = r;
  for (const b of $$('button', tree)) b.setAttribute('aria-pressed', String(b.room === r));
  $('.topic b', made).textContent = r.name; $('.topic', made).classList.toggle('voice', r.type === 2); $('.topic span', made).textContent = r.type === 2 ? '' : r.about;
  $('.type', made).hidden = r.type === 2;
  foot.textContent = ''; foot.dataset.room = r.name; foot.parentElement.classList.toggle('shut', !!r.calm);
  const html = r.html || (r.note !== undefined ? all.notes[r.note] : r.same ? answers[r.same] : '');
  const m = el('div', 'msg new', html ? from(html) : `<div class="blank">${icon(r.type === 2 ? 'voice' : 'hash')}<b>${esc(r.name)}</b><p>${esc(r.about)}</p></div>`);
  inside.replaceChildren(m); dress(m); inside.scrollTop = 0;
}
function plant(grow) {
  let i = 0;
  tree.replaceChildren(...kind.groups.filter(([, list]) => list.length).map(([title, list]) => {
    const part = el('div', 'part', `<h4 style="--i:${i++}">${esc(title)}</h4>`);
    for (const r of list) {
      const b = el('button', r.html ? 'fresh' : '', `${icon(r.type === 2 ? 'voice' : 'hash')}<span>${esc(r.name)}</span>${r.lock ? icon('lock') : ''}`);
      b.type = 'button'; b.room = r; b.style.setProperty('--i', i++); b.setAttribute('aria-pressed', String(r === spot));
      b.onclick = () => { visit(r); if (innerWidth <= 860) inside.parentElement.scrollIntoView({ block: 'nearest', behavior: calm ? 'auto' : 'smooth' }); };
      part.append(b);
    }
    return part;
  }));
  tree.classList.toggle('grow', grow && !calm);
  return i;
}
async function choose(id, grow = true) {
  const me = ++grown;
  press(kinds, kinds.find((b) => b.dataset.kind === id));
  kind = structuredClone(all.kinds.find((k) => k.id === id));
  spot = null;
  const n = plant(grow), rooms = kind.groups.reduce((sum, [, list]) => sum + list.length, 0), size = $('.flag small', made);
  tree.parentElement.scrollTop = 0;
  if (grow && !calm) {
    inside.replaceChildren(); $('.topic b', made).textContent = ''; $('.topic span', made).textContent = '';
    for (let i = 1; i <= rooms; i++) { size.textContent = `Making channel ${i} of ${rooms}`; await wait(n * 34 / rooms); if (me !== grown) return; }
  }
  size.textContent = `${rooms} channels, ${kind.roles.length} roles`;
  visit(find((r) => r.note !== undefined) || find(() => true));
}
// a ticket is a channel of its own, for the one who asked and the team
function ticket(topic) {
  const desk = kind.groups.find(([title]) => /open tickets/i.test(title)), t = { ...all.ticket[topic], type: 0, lock: 1 };
  desk[1] = [t]; visit(t); plant(false);
  $('.fresh', tree).scrollIntoView({ block: 'nearest', behavior: 'instant' });
}
const under = (html) => { $('.said1', inside)?.remove(); const m = el('div', 'msg said1 new', from(html + only)); inside.append(m); dress(m); m.scrollIntoView({ block: 'nearest', behavior: calm ? 'auto' : 'smooth' }); };
inside.addEventListener('click', (e) => {
  const b = e.target.closest('[data-ticket],[data-role],[data-shut],[data-spot]');
  if (!b || b.closest('.said1') && !b.dataset.spot) return;
  if (b.dataset.ticket) ticket(b.dataset.ticket);
  else if (b.dataset.role) { const on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', String(on)); if (on) under(all.role[b.dataset.role]); else $('.said1', inside)?.remove(); }
  else if (b.dataset.shut) { kind.groups.find(([title]) => /open tickets/i.test(title))[1] = []; const log = find((r) => r.id === 'tickets'); visit(log); plant(false); tell('Closed. Your team finds a copy in ticket-log'); }
  else { const to = find((r) => r.name === b.dataset.spot); if (to) visit(to); }
});
inside.addEventListener('change', (e) => { if (e.target.matches('[data-faq]') && e.target.value) under(all.faq[e.target.value]); });
for (const b of kinds) b.onclick = () => { if (all) choose(b.dataset.kind); if (innerWidth < 720) b.scrollIntoView({ inline: 'center', block: 'nearest', behavior: calm ? 'auto' : 'smooth' }); };
// it's loaded a bit before it's seen, and builds itself once it is
const near = new IntersectionObserver(async ([e]) => {
  if (!e.isIntersecting) return;
  near.disconnect();
  all = (await import('./builds.js')).builds;
  await choose('hub', false);
  if (calm) return;
  const seen = new IntersectionObserver(([x]) => { if (x.isIntersecting) { seen.disconnect(); if (grown === 1) choose('hub'); } }, { threshold: 0.35 });
  seen.observe($('.made', made));
}, { rootMargin: '900px' });
near.observe(made);

// ---------------------------------------------------------------- the dashboard's pages, and the five steps

for (const five of $$('.five')) {
  const steps = $$('button', five), wins = $$('.win', five);
  let step = 0;
  function go(i) {
    step = i;
    press(steps, steps[i]);
    wins.forEach((w, n) => w.classList.toggle('on', n === i));
  }
  steps.forEach((b, i) => { b.onclick = () => { five.classList.remove('runs'); go(i); }; });
  if (!calm) {
    let used = false;
    five.addEventListener('pointerdown', () => { used = true; five.classList.remove('runs'); });
    five.addEventListener('focusin', () => { if (five.matches(':has(:focus-visible)')) { used = true; five.classList.remove('runs'); } });
    five.addEventListener('pointerenter', () => five.classList.add('held'));
    five.addEventListener('pointerleave', () => five.classList.remove('held'));
    five.addEventListener('animationend', (e) => { if (e.animationName === 'run') go((step + 1) % steps.length); });
    new IntersectionObserver(([e]) => five.classList.toggle('runs', e.isIntersecting && !used && innerWidth > 720), { threshold: 0.45 }).observe(five);
  }
}
