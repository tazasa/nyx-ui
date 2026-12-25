// The page about the Nyx app and the Discord bot: the app opening, its dashboard, the bot's real answers, and the five steps.
import { $, $$, el, start, calm, wait, dress, esc } from './common.js';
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

const LINES = { panel: '/panel', make: '/key make time:30d count:3 note:Giveaway winners', find: '/key find key:StarryNoob', stats: '/stats', player: '/players find:vortexq', ban: '/ban who:vortexq time:3d reason:Sharing keys', online: '/online', trial: '/trial who:blox_fan22', announce: '/announce new channel:announcements kind:Update', settings: '/settings' };
const ROOMS = { bot: ['Where your staff types commands', null], stats: ['One message that stays up to date', 'board'], activity: ['What people do with your script, as it happens', 'activity'], logs: ['What your staff does with the bot', 'log'], announcements: ['News for everyone, posted by your bot', 'news'] };
const feed = $('.feed'), typed = $('.type span'), type = $('.type'), says = $$('.says button'), rooms = $$('.rooms button');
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
  $('.topic b').textContent = name; $('.topic span').textContent = ROOMS[name][0];
  press(rooms, rooms.find((b) => b.dataset.room === name));
}
async function say(name) {
  const me = ++turn, line = LINES[name];
  last = name;
  if (room !== 'bot') { enter('bot'); feed.replaceChildren(); }
  press(says, says.find((b) => b.dataset.say === name));
  const ask = `<p class="ask"><i class="face you"></i><b>you</b> used <code>${esc(line.split(' ').slice(0, line.startsWith('/key') ? 2 : 1).join(' '))}</code></p>`;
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
