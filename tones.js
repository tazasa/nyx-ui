// The theme button in the top bar.
import { $, el, setTheme, onTheme, state, themes } from './common.js';

export function tones() {
  const b = $('.tone'), bar = $('.bar');
  if (!b) return;
  const box = el('div', 'tones'), label = $('span', b);
  box.id = 'tones'; box.setAttribute('role', 'group'); box.setAttribute('aria-label', 'Themes');
  b.setAttribute('aria-controls', 'tones');
  for (const n in themes) {
    const o = el('button', '', n), t = themes[n];
    o.type = 'button'; o.dataset.name = n;
    o.style.cssText = `--ta:#${t.a};--tm:#${t.m};--tb:#${t.b}`;
    o.onclick = (e) => { const r = o.getBoundingClientRect(); setTheme(n, { x: e.clientX || r.left + 20, y: e.clientY || r.top + 14 }); };
    box.append(o);
  }
  bar.append(box);
  const open = (on) => { box.classList.toggle('on', on); b.setAttribute('aria-expanded', String(on)); };
  b.onclick = () => open(!box.classList.contains('on'));
  document.addEventListener('pointerdown', (e) => { if (!box.contains(e.target) && !b.contains(e.target)) open(false); }, true);
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && box.classList.contains('on')) { open(false); b.focus(); } });
  const show = () => { if (label) label.textContent = state.own ? 'Yours' : state.name; for (const o of box.children) o.setAttribute('aria-pressed', String(o.dataset.name === state.name)); };
  onTheme(show); show();
}
