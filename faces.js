// Profile pictures for the people on the island, drawn from the front. The background stays clear, so the menu's own shows.
const LOOKS = {
  you: { skin: '#eebd96', top: '#f1ecf4', hair: '#43304a', style: 'mop', scarf: '#ff8f6b' },
  Selene: { skin: '#f3cfb0', top: '#cfd6f2', hair: '#e9e6f5', style: 'long' },
  Hypnos: { skin: '#c98d62', top: '#8f7bd6', hair: '#7a68c4', style: 'cap' },
  Eris: { skin: '#d9a173', top: '#e4b44f', hair: '#33253a', style: 'spikes' },
  Nemesis: { skin: '#8a5a3f', top: '#9b3a54', hair: '#b0495c', style: 'long' },
  Erebus: { skin: '#b98260', top: '#474459', hair: '#5d596f', style: 'hood' },
};
const mix = (c, to, k) => { const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), a = p(c), b = p(to); return `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * k))})`; };

export function face(name, size = 150) {
  const L = LOOKS[name] || LOOKS.Selene, c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true });
  c.width = c.height = size;
  g.scale(size / 150, size / 150);
  const box = (x, y, w, h, r, fill, turn = 0) => {
    g.save();
    g.translate(x + w / 2, y + h / 2); g.rotate(turn);
    const s = g.createLinearGradient(-w / 2, -h / 2, w / 3, h / 2);
    s.addColorStop(0, mix(fill, '#ffffff', 0.14)); s.addColorStop(1, mix(fill, '#1a0f22', 0.16));
    g.fillStyle = s;
    g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, r); g.fill();
    g.restore();
  };
  const { style, hair } = L;
  if (style === 'hood') box(23, 24, 104, 108, 26, L.top);
  if (style === 'long') box(25, 34, 100, 92, 16, mix2(hair));
  box(14, 116, 122, 60, 18, L.top);
  if (L.scarf) box(36, 110, 78, 20, 9, L.scarf);
  box(36, 42, 78, 74, 15, L.skin);
  g.fillStyle = '#1d1320';
  for (const x of [54, 84]) { g.beginPath(); g.roundRect(x, 68, 12, 19, 5); g.fill(); }
  g.beginPath(); g.roundRect(64, 98, 22, 5, 2.5); g.fill();
  if (style === 'mop') { box(29, 26, 92, 32, 13, hair); box(32, 44, 42, 20, 8, hair, 0.16); box(76, 42, 40, 18, 8, hair, -0.14); box(56, 15, 44, 24, 9, hair, 0.12); }
  if (style === 'long') { box(29, 26, 92, 32, 13, hair); box(24, 44, 17, 78, 8, hair); box(109, 44, 17, 78, 8, hair); }
  if (style === 'spikes') { for (const [x, y, t] of [[30, 18, -0.42], [52, 10, -0.12], [76, 10, 0.14], [97, 18, 0.44]]) box(x, y, 24, 36, 7, hair, t); box(31, 32, 88, 24, 10, hair); }
  if (style === 'cap') { box(30, 24, 90, 34, 14, hair); box(26, 50, 98, 13, 6, L.top); }
  if (style === 'hood') box(28, 26, 94, 26, 13, L.top);
  return c.toDataURL();
}
function mix2(c) { return '#' + [1, 3, 5].map((i) => Math.round(parseInt(c.slice(i, i + 2), 16) * 0.78).toString(16).padStart(2, '0')).join(''); }
export const headshot = (id) => `rbxthumb://type=AvatarHeadShot&id=${id}&w=150&h=150`;
