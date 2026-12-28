// Every icon in Nyx: search them, pick one, and see it on a character and in a menu.
import { $, $$, el, start, copy, say, lua, calm } from './common.js';
import { tones } from './tones.js';
import { names } from './icons.js';
import { iconsReady, iconNamed } from './images.js';
import { iconsLike } from './words.js';
import { LOAD } from './lua.js';

start('icons');
tones();
const field = $('.field'), input = $('.find input'), out = $('.find output'), none = $('.none'), ideas = $('.ideas'), seek = $('.seek');

// ---------------------------------------------------------------- the wall

// 64 icons share a picture (build.mjs draws them), 28 pixels each
const mould = document.createElement('template');
mould.innerHTML = names.map((n, i) => `<button class="one" type="button" role="option" aria-selected="false" tabindex="-1" name="${n}"><i style="-webkit-mask-image:url(wall/${i >> 6}.png);-webkit-mask-position:${-28 * (i & 7)}px ${-28 * ((i >> 3) & 7)}px"></i><span>${n}</span></button>`).join('');
const cells = [...mould.content.children];
for (const b of cells) b.l = b.to = 0;
const at = new Map(cells.map((b) => [b.name, b]));
let shown = cells, mine = null, cols = 0, stop = cells[0];
stop.tabIndex = 0;
// a few rows share a block, and the browser leaves out the blocks nobody sees: 812 single ones were too many for a phone
const blocks = [], tops = [], four = matchMedia('(max-width:560px)'), long = (b) => b.name.length > 26 && b.name.split('-').length > 3;
const across = () => (four.matches ? 4 : Math.max(1, Math.floor(field.clientWidth / 98)));
function lay() {
  cols = across();
  const each = cols * Math.max(1, Math.round(8 / cols)), need = Math.ceil(shown.length / each), tall = parseFloat(getComputedStyle(field).getPropertyValue('--tall'));
  let top = tops.length = 0;
  for (let i = 0; i < need; i++) {
    const part = shown.slice(i * each, (i + 1) * each), b = (blocks[i] ||= el('div', 'some'));
    // the longest names take a fourth line on a phone
    const rows = Math.ceil(part.length / cols), high = tall + (four.matches && part.some(long) ? 15 : 0);
    b.style.cssText = `--rows:${rows};--tall:${high}px`;
    for (let j = 0; j < rows; j++, top += high) tops.push(top);
    if (b.childElementCount !== part.length || part.some((c, j) => b.children[j] !== c)) b.replaceChildren(...part);
  }
  field.style.setProperty('--cols', cols);
  field.replaceChildren(...blocks.slice(0, need));
}
lay();
new ResizeObserver(() => { if (across() !== cols) lay(); }).observe(field);
// the rest of the pictures come once the page has nothing else to do
const rest = () => { if (!navigator.connection || !navigator.connection.saveData) for (let i = 0; i <= (names.length - 1) >> 6; i++) new Image().src = new URL(`wall/${i}.png`, import.meta.url).href; };
addEventListener('load', () => (window.requestIdleCallback ? requestIdleCallback(rest, { timeout: 4000 }) : setTimeout(rest, 1500)));
const come = (list, step) => {
  if (calm) return;
  const some = list.slice(0, cols * 9);
  some.forEach((b, i) => { b.style.setProperty('--n', ((i % cols) + Math.floor(i / cols)) * step); b.classList.remove('come'); });
  void field.offsetWidth;
  for (const b of some) b.classList.add('come');
};
field.addEventListener('animationend', (e) => { if (e.animationName === 'come') e.target.classList.remove('come'); });
come(cells, 34);

// they swell under the pointer like a dock
const moving = new Set();
let spot = null, going = false;
function swell() {
  const r = field.getBoundingClientRect(), w = r.width / cols, h = shown[0] ? shown[0].offsetHeight : 110;
  for (const b of moving) b.to = 0;
  if (spot) {
    const x = spot[0] - r.left, y = spot[1] - r.top, c = Math.floor(x / w), q = tops.findLastIndex((t) => t <= y);
    for (let j = q - 2; j <= q + 2; j++) for (let i = c - 2; i <= c + 2; i++) {
      const b = i >= 0 && i < cols && j >= 0 && j < tops.length ? shown[j * cols + i] : null;
      if (!b) continue;
      const near = Math.max(0, 1 - Math.hypot((i + 0.5) * w - x, tops[j] + 0.42 * h - y) / (w * 2.1));
      if (near > 0.02) { b.to = near * near * 1.12; if (!moving.has(b)) { moving.add(b); b.classList.add('near'); } }
    }
  }
  for (const b of moving) {
    b.l += (b.to - b.l) * 0.2;
    if (b.to === 0 && b.l < 0.006) { b.l = 0; moving.delete(b); b.classList.remove('near'); }
    b.style.setProperty('--l', b.l.toFixed(3));
  }
  if (moving.size) requestAnimationFrame(swell); else going = false;
}
const wake = () => { if (!going && !calm) { going = true; requestAnimationFrame(swell); } };
field.addEventListener('pointermove', (e) => { if (e.pointerType === 'touch') return; spot = [e.clientX, e.clientY]; wake(); });
field.addEventListener('pointerleave', () => { spot = null; });
new IntersectionObserver(([x]) => seek.classList.toggle('stuck', x.intersectionRatio < 1 && x.boundingClientRect.top <= 66.5), { rootMargin: '-67px 0px 0px', threshold: [0.98, 1] }).observe(seek);

// ---------------------------------------------------------------- searching

// the Tab key only stops at one of them
const reach = (b) => { stop.tabIndex = -1; stop = b; b.tabIndex = 0; };
function filter(text) {
  const l = iconsLike(text);
  shown = l ? l.map((n) => at.get(n)) : cells;
  lay();
  out.textContent = l ? `${l.length} found` : '';
  none.hidden = shown.length > 0;
  if (!shown.length) none.innerHTML = 'Nothing here fits that. Try a simpler word, or <button type="button">see all of them</button>.';
  if (shown[0]) reach(shown.includes(mine) ? mine : shown[0]);
  for (const b of ideas.children) b.setAttribute('aria-pressed', String(b.textContent === text.trim().toLowerCase()));
  come(shown, 16);
  // what was found is always in sight
  const top = field.getBoundingClientRect().top + scrollY - seek.offsetHeight - 58, small = innerWidth < 1021;
  if (scrollY > top || (small && l && scrollY < top)) scrollTo({ top, behavior: calm || !small ? 'auto' : 'smooth' });
}
input.addEventListener('input', () => filter(input.value));
none.addEventListener('click', (e) => { if (e.target.tagName === 'BUTTON') { input.value = ''; filter(''); input.focus(); } });
input.addEventListener('keydown', (e) => { if (e.key === 'Enter' && shown[0]) { e.preventDefault(); pick(shown[0]); } else if (e.key === 'ArrowDown' && shown[0]) { e.preventDefault(); shown[0].focus(); } else if (e.key === 'Escape') { input.value = ''; filter(''); } });
addEventListener('keydown', (e) => { if (e.key === '/' && document.activeElement !== input) { e.preventDefault(); input.focus(); input.select(); } });
for (const n of ['money', 'fight', 'night', 'player', 'speed', 'farm', 'magic', 'weather', 'time']) { const b = el('button', '', n); b.type = 'button'; b.setAttribute('aria-pressed', 'false'); b.onclick = () => { const again = b.getAttribute('aria-pressed') === 'true'; input.value = again ? '' : n; filter(input.value); }; ideas.append(b); }

field.addEventListener('keydown', (e) => {
  const i = shown.indexOf(document.activeElement), step = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: cols, ArrowUp: -cols }[e.key];
  if (i < 0 || !step) return;
  e.preventDefault();
  const to = shown[i + step];
  if (to) { reach(to); to.focus(); } else if (step < 0) input.focus();
});

// ---------------------------------------------------------------- trying one on

const SHAPES = {
  Circle: '<circle cx="12" cy="12" r="11"/>', Rounded: '<rect x="1.5" y="1.5" width="21" height="21" rx="6.4"/>', Square: '<rect x="2" y="2" width="20" height="20" rx="2.4"/>', Diamond: '<path d="M12 .8 23.2 12 12 23.2.8 12z"/>',
  Hexagon: '<path d="M12 .8 21.9 6.4v11.2L12 23.2 2.1 17.6V6.4z"/>', Octagon: '<path d="M7.4 1h9.2L23 7.4v9.2L16.6 23H7.4L1 16.6V7.4z"/>', Shield: '<path d="M2.6 2.6h18.8v9.2c0 5.4-4 9-9.4 11.6-5.4-2.6-9.4-6.200-9.4-11.600z"/>', Star: '<path d="m12 .9 3.300 7.300 7.900.900-5.900 5.300 1.600 7.800L12 18.300l-6.900 3.900 1.600-7.800L.8 9.100l7.900-.9z"/>',
  Seal: '<path d="m12 .8 2.700 2.200 3.500-.3 1 3.300 3 1.800-1.200 3.300 1.200 3.300-3 1.800-1 3.300-3.500-.3L12 21.400l-2.700-2.200-3.500.3-1-3.300-3-1.800L3 11.100 1.800 7.800l3-1.800 1-3.300 3.500.3z"/>', Heart: '<path d="M12 22.300 2.800 13C-.2 9.900.500 4.700 4.500 2.900 7.300 1.700 10.400 2.700 12 5.200c1.600-2.500 4.700-3.500 7.500-2.300 4 1.800 4.700 7 1.700 10.100z"/>',
};
const ring = (c, w = 2) => `inset 0 0 0 ${w}px ${c}`;
const LOOKS = {
  Medal: ['radial-gradient(circle at 50% 30%,color-mix(in srgb,var(--a) 60%,#000),color-mix(in srgb,var(--a) 20%,#000))', ring('var(--a)')], Solid: ['var(--a)'], Sticker: ['var(--a)', ring('#fff', 2.5)], Glass: ['linear-gradient(140deg,rgb(255 255 255/.5),rgb(255 255 255/.1))', ring('rgb(255 255 255/.5)', 1.5)], Neon: ['#0b0b10', `${ring('var(--a)')},0 0 9px var(--a)`], Light: ['radial-gradient(circle,var(--a) 34%,#fff 38%)'], Minimal: ['radial-gradient(circle,var(--a) 34%,transparent 38%)', ring('var(--stroke)', 1.5)], Classic: ['#17151d', ring('#3b3847', 1.5)],
  Gold: ['linear-gradient(145deg,#fff1b8,#f0b52e 45%,#8d5a0c)'], Silver: ['linear-gradient(145deg,#fff,#b9c2d0 45%,#5c6675)'], Bronze: ['linear-gradient(145deg,#ffd9b8,#c9783f 45%,#6a3413)'], Ice: ['linear-gradient(145deg,#eaffff,#7fd6ff 45%,#2b6fd6)'], Fire: ['linear-gradient(145deg,#ffe27a,#ff7a2e 45%,#c81e3a)'], Toxic: ['linear-gradient(145deg,#eaff8a,#7be03a 45%,#1f7a2e)'], Galaxy: ['linear-gradient(145deg,#ff9df0,#7a5cff 45%,#1a1c5c)'], Rainbow: ['conic-gradient(#ff5a5a,#ffc53d,#5ee06a,#3dc8ff,#8a6bff,#ff5ab8,#ff5a5a)'], Dark: ['linear-gradient(145deg,#4a4954,#15141a)'],
};
const script = `${LOAD}

local Window = Nyx:CreateWindow({
	Title = "My Hub",
	Subtitle = "with your icon",
	Credit = "Below",
	Icon = "ICON",
	Size = UDim2.fromOffset(470, 300),
	ToggleButton = "Never",
	Watermark = false,
})
local Main = Window:AddTab({ Name = "Main", Icon = "ICON" })
local Section = Main:AddSection({ Name = "Your icon", Icon = "ICON" })
Section:AddButton({ Name = "Show a message", Icon = "ICON", Callback = function() getgenv().message() end })
Section:AddToggle({ Name = "Badge over my head", Default = true, Callback = function(on) getgenv().badge(on) end })

local Icons = Nyx:AddUserIcons({ Icon = "ICON", Icons = Nyx.Icons, Look = "LOOK", Shape = "SHAPE", Size = 56, Gap = 3 })
local Now = "ICON"
local Test = Instance.new("Frame")
getgenv().message = function() Nyx:Notify({ Title = "Your icon", Content = "This is how a message looks with it.", Icon = Now, Duration = 3 }) end
getgenv().badge = function(on) Icons:SetVisible(on) end
getgenv().icon = function(name)
	local old, new = Nyx.Icon(Test, Now, 10).Image, Nyx.Icon(Test, name, 10).Image
	Test:ClearAllChildren()
	Now = name
	Window:SetIcon(name)
	Icons:SetIcon(name)
	for _, d in ipairs(Window.Gui:GetDescendants()) do
		if d:IsA("ImageLabel") and d.Image == old then d.Image = new end
	end
end
getgenv().dress = function(look, shape) Icons:Set({ Look = look, Shape = shape }) end
`;
const made = { name: 'moon', look: 'Medal', shape: 'Circle' };
const hash = decodeURIComponent(location.hash.slice(1));
if (at.has(hash)) made.name = hash;
const text = () => { const more = [made.look !== 'Medal' && `Look = "${made.look}"`, made.shape !== 'Circle' && `Shape = "${made.shape}"`].filter(Boolean).join(', '); return `Nyx:AddUserIcons({ Icon = "${made.name}"${more ? `,\n\t${more}` : ''} })`; };
let lab = null, up = false;
const show = () => {
  const p = iconNamed(made.name);
  $('.got b').textContent = made.name; $('.open code').textContent = `Icon = "${made.name}"`;
  if (p) $('.got i').style.setProperty('--p', `url(${p})`);
  $('.lines .code').innerHTML = lua(text());
  for (const b of $$('.shapes button')) b.setAttribute('aria-pressed', String(b.title === made.shape));
  for (const b of $$('.tints button')) b.setAttribute('aria-pressed', String(b.title === made.look));
};
const dress = () => { show(); if (up) lab.menu.call('dress', made.look, made.shape); };
function pick(b, quiet) {
  // a timer, because the browser plays nothing on icons that are out of sight
  if (mine) { const old = mine; old.setAttribute('aria-selected', 'false'); if (old !== b && !calm) { old.classList.add('was'); setTimeout(() => old.classList.remove('was'), 230); } }
  b.classList.remove('was');
  mine = b; b.setAttribute('aria-selected', 'true');
  made.name = b.name;
  reach(b);
  show();
  if (up) lab.menu.call('icon', made.name);
  if (quiet) return;
  history.replaceState(null, '', `#${made.name}`);
  copy(made.name);
  say(`Copied "${made.name}"`);
}
field.addEventListener('click', (e) => { const b = e.target.closest('.one'); if (b) pick(b); });
for (const n in SHAPES) { const b = el('button', '', `<svg viewBox="0 0 24 24" aria-hidden="true">${SHAPES[n]}</svg>`); b.type = 'button'; b.title = n; b.setAttribute('aria-label', n); b.onclick = () => { made.shape = n; dress(); }; $('.shapes').append(b); }
for (const n in LOOKS) { const [t, r] = LOOKS[n], b = el('button', '', `<i style="--t:${t}${r ? `;--r:${r}` : ''}"></i>`); b.type = 'button'; b.title = n; b.setAttribute('aria-label', n); b.onclick = () => { made.look = n; dress(); }; $('.tints').append(b); }
$('[data-get=name]').onclick = (e) => copy(made.name, e.currentTarget);
$('[data-get=code]').onclick = (e) => copy(text(), e.currentTarget);
iconsReady.then(() => pick(at.get(made.name), true));
addEventListener('hashchange', () => { const b = at.get(decodeURIComponent(location.hash.slice(1))); if (b && b !== mine) pick(b, true); });
show();

// the character stands on the island with the badge, the menu is below
{
  const look = $('.look');
  new IntersectionObserver(async (l, o) => {
    if (!l.some((x) => x.isIntersecting)) return;
    o.disconnect();
    const { Lab } = await import('./lab.js');
    const split = (H) => (H > 420 ? 0.5 : 0.96);
    lab = new Lab(look, {
      alone: true, note() {}, fail: (w) => console.warn(w),
      area: (W, H) => ({ x: 0, y: H * split(H), w: W, h: H * (1 - split(H)) }),
      region: (W, H) => (H > 420 ? { x: 0, y: H * split(H) - 12, w: W, h: H * (1 - split(H)) + 4 } : { x: 0, y: H + 60, w: W, h: 300 }),
      view: (t, W, H, zoom) => { const y = lab.world.you, tall = H > 420; y.goal = null; return { x: y.x, y: y.y + 5.2, z: y.z, yaw: 0.17 + (calm ? 0 : Math.sin(t * 0.21) * 0.2) + lab.world.drag.yaw, pitch: 0.035 + lab.world.drag.pitch * 0.4, d: 17, k: Math.min(W * 1.42, H * (tall ? 0.96 : 1.5)) * zoom, cx: W / 2, cy: tall ? Math.max(128, H * 0.285) : H * 0.46 }; },
      setup() { if (lab.world) { lab.world.auto = lab.world.playable = false; Object.assign(lab.world.you, { x: 10, y: 1.55, z: 41.4, yaw: 0.12, speed: 0 }); } },
    });
    window.nyx = { lab };
    await lab.run(script.replaceAll('ICON', made.name).replace('LOOK', made.look).replace('SHAPE', made.shape), 'ahead');
    up = true;
    if (mine) lab.menu.call('icon', made.name);
    lab.menu.call('dress', made.look, made.shape);
  }).observe(look);
}
