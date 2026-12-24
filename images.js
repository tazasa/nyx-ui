// turns Roblox image addresses into pictures the page can show
import { names, ids, SIZE, COLS } from './icons.js';

const at = new Map(ids.map((id, i) => [id, i]));
export const indexOf = new Map(names.map((n, i) => [n, i]));
let sheet = null, big = null;
const made = new Map(), own = new Map();
const canvas = typeof document === 'undefined' ? null : document.createElement('canvas');

export const iconsReady = new Promise((done) => {
  if (!canvas) { done(); return; }
  const img = new Image();
  img.onload = () => {
    const c = document.createElement('canvas');
    c.width = img.width; c.height = img.height;
    const g = c.getContext('2d', { willReadFrequently: true });
    g.drawImage(img, 0, 0);
    const d = g.getImageData(0, 0, c.width, c.height), p = d.data;
    for (let i = 0; i < p.length; i += 4) { p[i + 3] = p[i]; p[i] = p[i + 1] = p[i + 2] = 255; }
    g.putImageData(d, 0, 0);
    sheet = c;
    done();
  };
  img.onerror = () => done();
  img.src = new URL('icons.png', import.meta.url).href;
});

// twice as big with harder edges, so thin lines stay sharp on good screens
const UP = 2;
function enlarge(g, w, h) {
  const d = g.getImageData(0, 0, w, h), p = d.data;
  for (let i = 3; i < p.length; i += 4) { const v = p[i]; if (v && v < 255) p[i] = v < 55 ? 0 : v > 200 ? 255 : (v - 127.5) * 1.75 + 127.5; }
  g.putImageData(d, 0, 0);
}
// every icon in one picture, white on clear
export function iconSheet() {
  if (big || !sheet) return big;
  big = document.createElement('canvas');
  big.width = sheet.width * UP; big.height = sheet.height * UP;
  const g = big.getContext('2d', { willReadFrequently: true });
  g.imageSmoothingQuality = 'high'; g.drawImage(sheet, 0, 0, big.width, big.height);
  enlarge(g, big.width, big.height);
  return big;
}

export function iconByIndex(i) {
  let u = made.get(i);
  if (u || !sheet) return u;
  const s = (canvas.width = canvas.height = SIZE * UP), g = canvas.getContext('2d', { willReadFrequently: true });
  g.imageSmoothingQuality = 'high'; g.drawImage(sheet, (i % COLS) * SIZE, Math.floor(i / COLS) * SIZE, SIZE, SIZE, 0, 0, s, s);
  enlarge(g, s, s);
  u = canvas.toDataURL();
  made.set(i, u);
  return u;
}
export const iconNamed = (n) => (indexOf.has(n) ? iconByIndex(indexOf.get(n)) : undefined);
// pictures that aren't icons, such as faces: give them an address first
export const addImage = (address, url, mask = false) => own.set(address, { url, mask });

export function iconUrl(address) {
  const o = own.get(address);
  if (o) return o;
  const m = /(?:rbxassetid:\/\/|[?&]id=)(\d+)/.exec(address);
  const i = m ? at.get(m[1]) : undefined;
  const url = i === undefined ? undefined : iconByIndex(i);
  if (url) return { url, mask: true };
  return null;
}
