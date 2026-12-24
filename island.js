// The shape of Nyx Island and everything standing on it. No drawing in here, only numbers.

export const rng = (seed) => { let s = seed; return () => ((s = (s * 16807) % 2147483647) / 2147483647); };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

// ---------------------------------------------------------------- transforms: 3 rows of 4

export const place = (x, y, z, yaw = 0, pitch = 0, roll = 0) => {
  const cy = Math.cos(yaw), sy = Math.sin(yaw), cx = Math.cos(pitch), sx = Math.sin(pitch), cz = Math.cos(roll), sz = Math.sin(roll);
  return [cy * cz + sy * sx * sz, -cy * sz + sy * sx * cz, sy * cx, x, cx * sz, cx * cz, -sx, y, -sy * cz + cy * sx * sz, sy * sz + cy * sx * cz, cy * cx, z];
};
export const join = (a, b) => {
  const m = new Array(12);
  for (let r = 0; r < 12; r += 4) {
    for (let c = 0; c < 4; c++) m[r + c] = a[r] * b[c] + a[r + 1] * b[4 + c] + a[r + 2] * b[8 + c];
    m[r + 3] += a[r + 3];
  }
  return m;
};

export const FLOATS = 24;
// a list of parts for one kind of shape
export class Batch {
  constructor() { this.d = []; this.n = 0; }
  // m: transform, s: half sizes, e: edge or taper, c: colour, o: glow, tint (1 accent, 2 middle, 3 second, 4 gradient; the rest is how much), wind, gloss, shade
  add(m, s, e, c, o = {}) {
    this.d.push(...m, s[0], s[1], s[2], e, c[0], c[1], c[2], o.glow || 0, o.tint || 0, o.wind || 0, o.gloss || 0, o.shade === undefined ? 0.35 : o.shade);
    this.n++;
  }
  clear() { this.d.length = 0; this.n = 0; }
}

const lin = (v) => Math.pow(v / 255, 2.2);
export const rgb = (hex) => { const n = parseInt(hex.replace('#', ''), 16); return [lin(n >> 16), lin((n >> 8) & 255), lin(n & 255)]; };

// ---------------------------------------------------------------- the ground

export const SIZE = 104, R = 37;
const edge = (a) => 1 + 0.07 * Math.sin(3 * a + 0.6) + 0.045 * Math.sin(5 * a + 2.1) + 0.025 * Math.sin(9 * a + 4);
const bump = (x, z, cx, cz, r, h) => { const d = ((x - cx) ** 2 + (z - cz) ** 2) / (r * r); return d < 1 ? h * (1 - d) ** 2 : 0; };
export const LOOP = { x: 15.6, z: 13.2 };
export const TOWER = [-20, -19];
export const HOUSE = [22, -12];
export const FIRE = [-23, 8];
export const TOWER_TOP = [20];
export const PIER = { x: 10, from: 28, to: 45, y: 1.55 };

export function ground(x, z) {
  const a = Math.atan2(z, x), r = Math.hypot(x, z * 1.06) / (R * edge(a));
  let h = 3.1 * (1 - smooth(0.7, 1, r)) - 5.5 * smooth(0.93, 1.32, r);
  h += bump(x, z, TOWER[0], TOWER[1], 17, 8.2) + bump(x, z, 13, -24, 13, 4.2) + bump(x, z, 28, 8, 9, 1.6);
  h += (Math.sin(x * 0.42 + 1.3) * Math.sin(z * 0.37 + 0.4) * 0.28 + Math.sin(x * 0.93 + z * 0.71) * 0.1) * smooth(0.18, 0.5, r) * (1 - smooth(0.9, 1.1, r));
  return h;
}
export const onPier = (x, z) => Math.abs(x - PIER.x) < 1.7 && z > PIER.from - 1.5 && z < PIER.to + 0.4;
export const floor = (x, z) => (onPier(x, z) ? Math.max(PIER.y, ground(x, z)) : ground(x, z));

// where paving lies: used for the picture on the ground
export const PATHS = [
  [[10, 29], [9, 22], [6.5, 14.5], [3, 9]],
  [[-8, -8], [-13, -13], [-17.5, -13.5], [-19, -16]],
  [[10, -6.5], [15, -8.2], [18.5, -7.6]],
  [[-13.6, 6.6], [-18, 7.6], [-20.5, 8]],
];

// ---------------------------------------------------------------- everything standing on it

export const LAMP = 6.9;
export const LAMPS = [[4.2, 21.2], [12.8, 25.4], [-16.6, 10.8], [17.6, 4.6], [-17.2, -5.4], [9.6, -15.4], [-7.6, 17]];
export const solids = [[0, 0, 4.7], [TOWER[0], TOWER[1], 5], [FIRE[0], FIRE[1], 2.2]];

const WOOD = rgb('#8a5a3c'), DARKWOOD = rgb('#5d3b2a'), STONE = rgb('#b9b3c4'), PALE = rgb('#e8e2ee'), ROCK = rgb('#7d7a8c'), IRON = rgb('#34313f');
const LEAF = [rgb('#3f8f55'), rgb('#4fa35c'), rgb('#2f7a52'), rgb('#6aae5a')], PINE = [rgb('#2b6b52'), rgb('#33785a'), rgb('#24604c')];

export function furnish() {
  const box = new Batch(), tube = new Batch(), blob = new Batch(), rnd = rng(11);
  const B = (x, y, z, w, h, d, c, o = {}) => box.add(place(x, y + h / 2, z, o.yaw || 0, o.pitch || 0, o.roll || 0), [w / 2, h / 2, d / 2], o.edge === undefined ? Math.min(0.12, Math.min(w, h, d) * 0.22) : o.edge, c, o);
  const T = (x, y, z, r, h, top, c, o = {}) => tube.add(place(x, y + h / 2, z, o.yaw || 0, o.pitch || 0, o.roll || 0), [r, h / 2, r], top, c, o);
  const O = (x, y, z, rx, ry, rz, c, o = {}) => blob.add(place(x, y, z, o.yaw === undefined ? rnd() * 6.28 : o.yaw, (o.lean || 0) * (rnd() - 0.5), 0), [rx, ry, rz], 0, c, o);

  // the middle: three steps for the letter to float over
  T(0, 3, 0, 4.7, 0.55, 0.97, STONE); T(0, 3.5, 0, 3.7, 0.5, 0.97, PALE); T(0, 3.95, 0, 2.7, 0.42, 0.96, STONE);
  T(0, 4.32, 0, 2.15, 0.12, 1, PALE, { glow: 2.2, tint: 1.9 });

  // the lighthouse
  {
    const [x, z] = TOWER, y = ground(x, z) - 0.6, T0 = T, B0 = B, q = 1.2, T1 = (a, b, c, r, h, ...o) => T0(x + (a - x) * q, y + (b - y) * q, z + (c - z) * q, r * q, h * q, ...o), B1 = (a, b, c, w, h, d, ...o) => B0(x + (a - x) * q, y + (b - y) * q, z + (c - z) * q, w * q, h * q, d * q, ...o);
    TOWER_TOP[0] = y + 18.3 * q;
    const lighthouse = (T, B) => {
    T(x, y, z, 4.1, 1.5, 0.92, ROCK);
    for (let i = 0; i < 5; i++) { const a = 3 - i * 0.24; T(x, y + 1.3 + i * 3.1, z, a, 3.12, (a - 0.24) / a, i % 2 ? PALE : rgb('#d9c9cf'), i % 2 ? {} : { tint: 1.82 }); }
    T(x, y + 16.8, z, 2.7, 0.45, 1, IRON); T(x, y + 17.2, z, 1.35, 2.3, 1, PALE, { glow: 5, tint: 1.35 });
    for (let i = 0; i < 8; i++) { const a = (i / 8) * 6.283; T(x + Math.cos(a) * 1.55, y + 17.2, z + Math.sin(a) * 1.55, 0.1, 2.3, 1, IRON); T(x + Math.cos(a) * 2.45, y + 17.2, z + Math.sin(a) * 2.45, 0.07, 0.9, 1, IRON); }
    T(x, y + 19.5, z, 2.1, 1.7, 0.12, IRON, { tint: 1.4 }); T(x, y + 21.1, z, 0.12, 1, 0.5, IRON);
    B(x + 1.6, y + 1.4, z + 2.4, 1.5, 2.7, 0.5, DARKWOOD, { yaw: 0.58 }); B(x + 1.1, y + 7.6, z + 2.05, 0.8, 1.1, 0.3, PALE, { glow: 2.4, tint: 1.3, yaw: 0.5 }); B(x + 1, y + 12, z + 1.75, 0.7, 1, 0.3, PALE, { glow: 2.4, tint: 1.3, yaw: 0.5 });
    };
    lighthouse(T1, B1);
  }

  // the house
  {
    const [x, z] = HOUSE, y = ground(x, z) - 0.5, w = -0.42, Q = 1.32, at = (ex, ez) => { const dx = ex * Q, dz = ez * Q; return [x + dx * Math.cos(w) + dz * Math.sin(w), z - dx * Math.sin(w) + dz * Math.cos(w)]; };
    const P = (dx, dy, dz, sx, sy, sz, c, o = {}) => { const [px, pz] = at(dx, dz); B(px, y + dy * Q, pz, sx * Q, sy * Q, sz * Q, c, { yaw: w, ...o }); };
    P(0, 0, 0, 10.6, 1.2, 8.4, ROCK); P(0, 1.1, 0, 9.6, 4.7, 7.4, rgb('#d8c4b4')); P(0, 1.1, 0, 9.9, 0.4, 7.7, DARKWOOD); P(0, 5.5, 0, 9.9, 0.4, 7.7, DARKWOOD);
    for (const s of [-1, 1]) for (const t of [-1, 1]) P(s * 4.75, 1.1, t * 3.65, 0.5, 4.8, 0.5, DARKWOOD);
    for (const s of [-1, 1]) { const m = join(place(x, y + 7.45 * Q, z, w), place(0, 0, s * 2.35 * Q, 0, s * 0.72, 0)); box.add(m, [5.7 * Q, 0.24 * Q, 3.2 * Q], 0.1, rgb('#8d4a4a'), { tint: 3.42 }); }
    for (let i = 0; i < 4; i++) { const k = 3.1 - i * 0.85; P(0, 5.8 + i * 0.75, 0, 9.4, 0.8, k * 2, rgb('#d8c4b4'), { edge: 0.02 }); }
    P(-3.1, 6.5, -1.6, 1.3, 4.6, 1.3, ROCK); P(-3.1, 10.9, -1.6, 1.6, 0.4, 1.6, IRON);
    P(-2.6, 1.2, 3.75, 1.9, 3.3, 0.3, DARKWOOD); P(-1.95, 2.7, 3.95, 0.18, 0.18, 0.2, PALE, { glow: 1.5, tint: 1.6 });
    for (const dx of [0.7, 3.1]) { P(dx, 2.6, 3.78, 1.7, 1.7, 0.2, rgb('#ffd9a0'), { glow: 3, tint: 1.28 }); P(dx, 2.6, 3.9, 0.14, 1.7, 0.16, DARKWOOD); P(dx, 3.38, 3.9, 1.7, 0.14, 0.16, DARKWOOD); P(dx, 2.3, 4, 2, 0.35, 0.6, WOOD); }
    P(-4.86, 2.6, 0.3, 0.2, 1.7, 1.9, rgb('#ffd9a0'), { glow: 3, tint: 1.28 }); P(4.86, 2.6, 0.3, 0.2, 1.7, 1.9, rgb('#ffd9a0'), { glow: 3, tint: 1.28 });
    P(-2.6, 0.3, 4.7, 2.4, 0.5, 1.4, STONE);
    for (const [dx, dz] of [[-2.6, 0], [0, 0], [2.6, 0]]) solids.push([...at(dx, dz), 5.9]);
  }

  // lanterns
  LAMPS.forEach(([x, z], i) => {
    const y = ground(x, z) - 0.3, a = Math.atan2(-x, -z);
    T(x, y, z, 0.42, 0.6, 0.8, ROCK); T(x, y + 0.4, z, 0.17, LAMP + 0.9, 0.8, IRON);
    const hx = x + Math.sin(a) * 0.75, hz = z + Math.cos(a) * 0.75;
    B((x + hx) / 2, y + LAMP + 1.05, (z + hz) / 2, 0.16, 0.16, 1, IRON, { yaw: a });
    B(hx, y + LAMP - 0.1, hz, 0.76, 0.95, 0.76, rgb('#ffe0b0'), { glow: 4.2, tint: i % 3 === 1 ? 3.62 : 1.55, yaw: a }); B(hx, y + LAMP + 0.84, hz, 1, 0.18, 1, IRON, { yaw: a }); B(hx, y + LAMP - 0.22, hz, 0.86, 0.12, 0.86, IRON, { yaw: a });
    solids.push([x, z, 0.6]);
  });

  // the pier and a small boat's post
  for (let z = PIER.from; z < PIER.to; z += 1.05) B(PIER.x + (rnd() - 0.5) * 0.12, PIER.y - 0.28, z, 3.5, 0.26, 0.94, rnd() > 0.5 ? WOOD : rgb('#7c5136'), { yaw: (rnd() - 0.5) * 0.05 });
  for (let z = PIER.from + 1; z < PIER.to + 1; z += 5) for (const s of [-1.65, 1.65]) { T(PIER.x + s, -3, z, 0.24, 5.6, 0.9, DARKWOOD); T(PIER.x + s, 2.5, z, 0.3, 0.2, 1, IRON); }

  // the fire
  {
    const [x, z] = FIRE, y = ground(x, z);
    for (let i = 0; i < 9; i++) { const a = (i / 9) * 6.283; O(x + Math.cos(a) * 1.55, y + 0.15, z + Math.sin(a) * 1.55, 0.44, 0.34, 0.44, ROCK); }
    for (let i = 0; i < 4; i++) tube.add(place(x, y + 0.5, z, i * 0.8, 0, 1.15), [0.17, 0.95, 0.17], 0.9, DARKWOOD, { glow: 0.12, tint: 1.4 });
    for (const [a, d] of [[2.5, 3.9], [4.5, 3.8], [0.4, 4]]) { const lx = x + Math.cos(a) * d, lz = z + Math.sin(a) * d; tube.add(place(lx, ground(lx, lz) + 0.45, lz, -a, 0, Math.PI / 2).map((v, i) => v), [0.55, 1.5, 0.55], 0.94, WOOD); }
  }

  // trees, away from the paths
  const free = (x, z, r) => {
    if (ground(x, z) < 1.7) return false;
    const e = Math.hypot(x / LOOP.x, z / LOOP.z);
    if (e < 1.24) return false;
    for (const p of PATHS) for (let i = 1; i < p.length; i++) { const [ax, az] = p[i - 1], [bx, bz] = p[i], t = clamp(((x - ax) * (bx - ax) + (z - az) * (bz - az)) / ((bx - ax) ** 2 + (bz - az) ** 2), 0, 1); if (Math.hypot(x - ax - (bx - ax) * t, z - az - (bz - az) * t) < r + 1.7) return false; }
    for (const [sx, sz, sr] of solids) if (Math.hypot(x - sx, z - sz) < sr + r) return false;
    return Math.hypot(x - FIRE[0], z - FIRE[1]) > 6 + r;
  };
  const pine = (x, z, k) => {
    const y = ground(x, z) - 0.3, c = PINE[Math.floor(rnd() * 3)];
    T(x, y, z, 0.42 * k, 2.6 * k, 0.8, DARKWOOD);
    for (let i = 0; i < 4; i++) T(x, y + (1.7 + i * 1.95) * k, z, (2.7 - i * 0.55) * k, 2.9 * k, 0.08, c.map((v) => v * (0.86 + i * 0.13)), { wind: 0.5 + i * 0.3, yaw: rnd() * 6, shade: 0.6 });
    solids.push([x, z, 0.9 * k]);
  };
  const round = (x, z, k) => {
    const y = ground(x, z) - 0.3, c = LEAF[Math.floor(rnd() * 4)];
    T(x, y, z, 0.5 * k, 4.4 * k, 0.72, WOOD);
    O(x, y + 5.7 * k, z, 2.7 * k, 2.3 * k, 2.6 * k, c, { wind: 0.9, shade: 0.7 }); O(x + 1.5 * k, y + 5 * k, z + 0.8 * k, 1.7 * k, 1.5 * k, 1.7 * k, c.map((v) => v * 0.9), { wind: 0.8, shade: 0.7 }); O(x - 1.3 * k, y + 5.1 * k, z - 0.6 * k, 1.8 * k, 1.5 * k, 1.7 * k, c.map((v) => v * 1.12), { wind: 0.8, shade: 0.7 }); O(x + 0.1 * k, y + 7.3 * k, z + 0.2 * k, 1.6 * k, 1.3 * k, 1.6 * k, c.map((v) => v * 1.2), { wind: 1.1, shade: 0.7 });
    solids.push([x, z, 0.8 * k]);
  };
  for (const [x, z, k, p] of [[-29, -10, 1.15, 1], [-27.5, -2, 0.9, 1], [-9, -27, 1.25, 1], [-3, -29, 1, 1], [3.5, -27, 1.3, 1], [9.5, -28, 1.05, 1], [16, -25, 1.3, 1], [21, -22, 1, 1], [28, -17, 1.1, 1], [-31, 1, 0.8, 1], [30.5, 2, 1.05, 0], [27, 9, 1.2, 0], [22, 16, 1, 0], [-24, 18, 1.1, 0], [-16, 24, 0.95, 0], [-28, -15, 0.85, 1], [-1, -23.5, 0.9, 0], [31, -8, 0.9, 1], [-11, -21, 0.8, 0], [18.5, 22.5, 0.8, 1]]) if (free(x, z, 0.6)) (p ? pine : round)(x, z, k * (1.2 + rnd() * 0.14));

  // rocks along the water, bushes and flowers on the grass
  for (let i = 0; i < 46; i++) { const a = (i / 46) * 6.283 + rnd() * 0.1, d = R * edge(a) * (0.93 + rnd() * 0.16), x = Math.cos(a) * d, z = (Math.sin(a) * d) / 1.06, k = 0.5 + rnd() ** 2 * 1.7; if (Math.abs(x - PIER.x) < 3 && z > 20) continue; O(x, ground(x, z) + k * 0.12, z, k * 1.2, k * 0.85, k, ROCK.map((v) => v * (0.75 + rnd() * 0.5)), { shade: 0.5, lean: 0.8 }); }
  for (let i = 0, n = 0; i < 400 && n < 34; i++) { const a = rnd() * 6.283, d = 17 + rnd() * 16, x = Math.cos(a) * d, z = Math.sin(a) * d; if (!free(x, z, 0.4)) continue; n++; const k = 0.6 + rnd() * 0.6; O(x, ground(x, z) + k * 0.4, z, k * 1.2, k * 0.85, k * 1.1, LEAF[Math.floor(rnd() * 4)], { wind: 0.25, shade: 0.8 }); }
  const grass = [];
  for (let i = 0, n = 0; i < 16000 && n < 4600; i++) {
    const a = rnd() * 6.283, d = Math.sqrt(rnd()) * 35, x = Math.cos(a) * d, z = Math.sin(a) * d, h = ground(x, z), e = Math.hypot(x / LOOP.x, z / LOOP.z);
    if (h < 1.5 || (e > 0.86 && e < 1.15) || Math.hypot(x, z) < 9.6 || !clearOfPaths(x, z)) continue;
    n++;
    grass.push(x, h, z, rnd() * 6.283, 0.35 + rnd() * 0.5, rnd() < 0.06 ? 1 + Math.floor(rnd() * 3) : 0);
  }
  return { box, tube, blob, grass };
}
function clearOfPaths(x, z) {
  for (const p of PATHS) for (let i = 1; i < p.length; i++) { const [ax, az] = p[i - 1], [bx, bz] = p[i], t = clamp(((x - ax) * (bx - ax) + (z - az) * (bz - az)) / ((bx - ax) ** 2 + (bz - az) ** 2), 0, 1); if (Math.hypot(x - ax - (bx - ax) * t, z - az - (bz - az) * t) < 1.8) return false; }
  return true;
}

// the picture on the ground: red = paving, green = light and dark, blue = worn earth
export function paintGround(px) {
  const c = document.createElement('canvas');
  c.width = c.height = px;
  const g = c.getContext('2d'), rnd = rng(5), k = px / SIZE, X = (v) => (v + SIZE / 2) * k;
  g.fillStyle = 'rgb(0,128,0)';
  g.fillRect(0, 0, px, px);
  for (let i = 0; i < 900; i++) { const v = Math.floor(128 + (rnd() - 0.5) * 70), r = (0.6 + rnd() * 3.4) * k, x = rnd() * px, y = rnd() * px, f = g.createRadialGradient(x, y, 0, x, y, r); f.addColorStop(0, `rgba(0,${v},0,.4)`); f.addColorStop(1, `rgba(0,${v},0,0)`); g.fillStyle = f; g.fillRect(x - r, y - r, r * 2, r * 2); }
  const curve = (p) => { g.beginPath(); g.moveTo(X(p[0][0]), X(p[0][1])); for (let i = 1; i < p.length - 1; i++) { const [ax, ay] = p[i], [bx, by] = p[i + 1], last = i === p.length - 2; g.quadraticCurveTo(X(ax), X(ay), X(last ? bx : (ax + bx) / 2), X(last ? by : (ay + by) / 2)); } };
  g.lineCap = 'round';
  const lay = (draw, w) => { g.strokeStyle = 'rgba(0,96,190,.85)'; g.lineWidth = (w + 0.9) * k; draw(); g.stroke(); g.strokeStyle = 'rgb(200,96,0)'; g.lineWidth = w * k; draw(); g.stroke(); };
  for (const p of PATHS) lay(() => curve(p), 2.5);
  lay(() => { g.beginPath(); g.ellipse(X(0), X(0), LOOP.x * k, LOOP.z * k, 0, 0, 6.3); }, 3.1);
  g.fillStyle = 'rgba(0,96,190,.85)'; g.beginPath(); g.arc(X(0), X(0), 9.4 * k, 0, 6.3); g.fill();
  g.fillStyle = 'rgb(200,96,0)'; g.beginPath(); g.arc(X(0), X(0), 9 * k, 0, 6.3); g.fill();
  const slab = (x, y, a, w, h) => { g.save(); g.translate(X(x), X(y)); g.rotate(a); g.fillStyle = `rgb(255,${Math.floor(118 + rnd() * 62)},0)`; g.beginPath(); g.roundRect((-w / 2) * k, (-h / 2) * k, w * k, h * k, 0.16 * k); g.fill(); g.restore(); };
  for (let r = 5; r < 9; r += 1.02) { const n = Math.round((6.283 * r) / 1.5); for (let i = 0; i < n; i++) { const a = ((i + (r % 2)) / n) * 6.283; slab(Math.cos(a) * r, Math.sin(a) * r, a, 0.9, (6.283 * r) / n - 0.13); } }
  for (let row = -1; row <= 1; row++) { const n = 62; for (let i = 0; i < n; i++) { const a = ((i + row * 0.5) / n) * 6.283, nx = Math.cos(a) / LOOP.x, nz = Math.sin(a) / LOOP.z, l = Math.hypot(nx, nz), o = row * 0.98; slab(Math.cos(a) * LOOP.x + (nx / l) * o, Math.sin(a) * LOOP.z + (nz / l) * o, Math.atan2(nz, nx), 0.86, 1.34); } }
  for (const p of PATHS) for (let i = 1; i < p.length; i++) { const [ax, ay] = p[i - 1], [bx, by] = p[i], l = Math.hypot(bx - ax, by - ay), a = Math.atan2(by - ay, bx - ax); for (let d = 0.4; d < l; d += 0.95) for (const s of [-0.62, 0.62]) slab(ax + ((bx - ax) * d) / l - Math.sin(a) * s + (rnd() - 0.5) * 0.2, ay + ((by - ay) * d) / l + Math.cos(a) * s + (rnd() - 0.5) * 0.2, a + (rnd() - 0.5) * 0.24, 0.82, 1.1); }
  return c;
}

// ---------------------------------------------------------------- people

const SKIN = ['#f3c9a5', '#c68c62', '#8d5a3c', '#e0a982', '#5f3b28'].map(rgb), EYE = rgb('#1a1420');
export const LOOKS = {
  you: { skin: SKIN[0], top: rgb('#ffffff'), topTint: 1.92, legs: rgb('#262330'), hair: rgb('#2a1d2e'), style: 'mop', scarf: 3.9 },
  Selene: { skin: SKIN[1], top: rgb('#cfd6f2'), legs: rgb('#4a4d78'), hair: rgb('#e9e6f5'), style: 'long' },
  Hypnos: { skin: SKIN[3], top: rgb('#5b6ea8'), legs: rgb('#3a3f63'), hair: rgb('#c9b6e8'), style: 'cap', topTint: 3.35 },
  Eris: { skin: SKIN[2], top: rgb('#e4b44f'), legs: rgb('#3b2f3d'), hair: rgb('#1d1622'), style: 'spikes' },
  Nemesis: { skin: SKIN[4], top: rgb('#7d2f45'), legs: rgb('#241c28'), hair: rgb('#8c3a4a'), style: 'long', topTint: 1.3 },
  Erebus: { skin: SKIN[3], top: rgb('#2c2a3a'), legs: rgb('#1c1b26'), hair: rgb('#4d4a5e'), style: 'hood' },
};

// pose: x, y, z, yaw, swing (-1..1), stride, lean, crouch, arms, sit, look
export function person(out, look, p) {
  const s = 1, sit = p.sit || 0, hip = 2 - sit * 1.05 - (p.crouch || 0) * 0.45, base = join(place(p.x, p.y, p.z, p.yaw), place(0, 0, 0, 0, p.lean || 0, p.roll || 0));
  const put = (m, w, h, d, c, o = {}) => out.add(join(base, m).map((v, i) => (i % 4 === 3 ? v : v)), [(w / 2) * s, (h / 2) * s, (d / 2) * s], (o.edge === undefined ? 0.13 : o.edge) * s, c, o);
  const sw = p.swing || 0, st = p.stride || 0, br = p.breath || 0;
  const limb = (x, y, a, side, c, tint, foot) => {
    const m = join(place(x, y, 0, 0, a, side), place(0, -1, 0));
    put(m, 0.96, 2, 0.96, c, { tint, shade: 0.4 });
    if (foot) put(join(m, place(0, foot[0], foot[1])), foot[2], foot[3], foot[4], foot[5], { edge: 0.1 });
  };
  const la = sw * st * 0.95, shoe = rgb('#e9e4ee');
  limb(-0.5, hip, sit ? -1.42 : la, 0, look.legs, look.legTint, [-0.86, 0.1, 1.02, 0.34, 1.2, shoe]); limb(0.5, hip, sit ? -1.52 : -la, 0, look.legs, look.legTint, [-0.86, 0.1, 1.02, 0.34, 1.2, shoe]);
  put(place(0, hip + 1 + br * 0.03, 0), 1.98, 2 + br * 0.05, 1, look.top, { tint: look.topTint, shade: 0.45 });
  const arms = p.arms || 0, up = p.wave || 0;
  limb(-1.5, hip + 1.96, -la * 0.92 - arms * 2.6 - sit * 0.7, -0.05 - arms * 0.25, look.skin); limb(1.5, hip + 1.96, la * 0.92 - arms * 2.6 - sit * 0.7 - up * 2.7, 0.05 + arms * 0.25 + up * (0.25 + Math.sin((p.t || 0) * 9) * 0.22), look.skin);
  put(join(place(-1.5, hip + 1.96, 0, 0, -la * 0.92 - arms * 2.6 - sit * 0.7, -0.05 - arms * 0.25), place(0, -0.42, 0)), 1.06, 0.95, 1.06, look.top, { tint: look.topTint }); put(join(place(1.5, hip + 1.96, 0, 0, la * 0.92 - arms * 2.6 - sit * 0.7 - up * 2.7, 0.05 + arms * 0.25 + up * (0.25 + Math.sin((p.t || 0) * 9) * 0.22)), place(0, -0.42, 0)), 1.06, 0.95, 1.06, look.top, { tint: look.topTint });
  const head = join(place(0, hip + 2.02 + br * 0.05, 0, p.look || 0, p.nod || 0), place(0, 0.66, 0));
  put(head, 1.36, 1.32, 1.28, look.skin, { edge: 0.24, shade: 0.2 });
  const face = (x, y, w, h) => put(join(head, place(x, y, 0.645)), w, h, 0.05, EYE, { edge: 0.02, shade: 0 });
  if (p.blink || p.asleep) { face(-0.27, 0.04, 0.24, 0.05); face(0.27, 0.04, 0.24, 0.05); } else { face(-0.27, 0.07, 0.17, 0.27); face(0.27, 0.07, 0.17, 0.27); }
  face(0, -0.26, 0.36, 0.07);
  const H = (x, y, z, w, h, d, o = {}) => put(join(head, place(x, y, z, o.yaw || 0, o.pitch || 0, o.roll || 0)), w, h, d, o.c || look.hair, { edge: o.edge || 0.16, shade: 0.25, tint: o.tint });
  if (look.style === 'mop') { H(0, 0.56, -0.05, 1.56, 0.5, 1.5); H(0, 0.1, -0.52, 1.54, 1, 0.5); H(-0.34, 0.5, 0.6, 0.72, 0.34, 0.3, { roll: 0.16 }); H(0.36, 0.55, 0.6, 0.66, 0.28, 0.28, { roll: -0.14 }); H(0.1, 0.88, -0.1, 0.8, 0.3, 0.8, { yaw: 0.4 }); }
  else if (look.style === 'long') { H(0, 0.56, -0.04, 1.54, 0.46, 1.48); H(0, -0.3, -0.56, 1.56, 1.9, 0.46); H(-0.7, -0.05, -0.1, 0.24, 1.3, 0.9); H(0.7, -0.05, -0.1, 0.24, 1.3, 0.9); H(0, 0.5, 0.62, 1.3, 0.26, 0.24); }
  else if (look.style === 'spikes') { H(0, 0.54, -0.06, 1.5, 0.4, 1.44); for (const [x, z, r] of [[-0.45, 0.1, 0.4], [0, 0.3, 0], [0.45, 0.1, -0.4], [-0.25, -0.4, 0.3], [0.3, -0.4, -0.3]]) H(x, 0.86, z, 0.44, 0.62, 0.44, { roll: r, pitch: z > 0 ? 0.3 : -0.25 }); H(0, 0.1, -0.55, 1.46, 0.9, 0.4); }
  else if (look.style === 'cap') { H(0, 0.58, -0.02, 1.5, 0.5, 1.46, { tint: 3.6 }); H(0, 0.4, 0.86, 1.2, 0.14, 0.8, { tint: 3.6, edge: 0.06 }); H(0, -0.02, -0.55, 1.46, 0.7, 0.34); }
  else { H(0, 0.42, -0.14, 1.68, 0.86, 1.5, { c: look.top }); H(0, -0.2, -0.5, 1.66, 1, 0.66, { c: look.top }); H(-0.75, 0, 0.05, 0.22, 1.1, 1.1, { c: look.top }); H(0.75, 0, 0.05, 0.22, 1.1, 1.1, { c: look.top }); }
  if (look.scarf) {
    const f = p.flow || 0;
    put(place(0, hip + 2.02, 0), 1.5, 0.42, 1.3, look.top, { tint: look.scarf, edge: 0.14, glow: 0.25 });
    let m = place(0.35, hip + 2, -0.55, 0, 0.25 + f * 1.05);
    for (let i = 0; i < 4; i++) { const w = Math.sin((p.t || 0) * 7 - i * 1.1) * (0.1 + f * 0.24); m = join(m, place(0, -0.32, 0, 0, w, 0)); put(m, 0.56 - i * 0.05, 0.62, 0.12, look.top, { tint: look.scarf, edge: 0.05, glow: 0.25 }); m = join(m, place(0, -0.28, 0)); }
  }
}

// the N of the logo, floating in the middle
export function letter(out, t, k = 1) {
  const y = 9.1 + Math.sin(t * 0.9) * 0.28, yaw = Math.sin(t * 0.42) * 0.5, w = 1.02, h = 4.7, gap = 3.36, m = place(0, y, 0, yaw), dx = gap, dy = h - w, a = Math.atan2(dx, dy), len = Math.hypot(dx, dy) + w * 0.9;
  const o = { glow: 2.4 * k, tint: 4.94, shade: 0 };
  out.add(join(m, place(-gap / 2, 0, 0)), [w / 2, h / 2, w * 0.46], 0.3, [1, 1, 1], o); out.add(join(m, place(gap / 2, 0, 0)), [w / 2, h / 2, w * 0.46], 0.3, [1, 1, 1], o); out.add(join(m, place(0, 0, 0, 0, 0, a)), [w / 2 - 0.02, len / 2, w * 0.44], 0.3, [1, 1, 1], o);
  const s = 0.75 + 0.25 * Math.sin(t * 2.3), g = join(m, place(gap / 2 + 1.3, h / 2 + 0.7, 0.2, 0, 0, t * 0.35));
  const white = { glow: 5 * k, shade: 0 };
  out.add(g, [0.07, 1.05 * s, 0.07], 0.03, [1, 0.96, 0.92], white); out.add(g, [1.05 * s, 0.07, 0.07], 0.03, [1, 0.96, 0.92], white); out.add(join(g, place(0, 0, 0, 0, 0, 0.785)), [0.24, 0.24, 0.24], 0.05, [1, 0.96, 0.92], white);
  return { x: 0, y, z: 0, yaw };
}

export function boat(out, tube, t) {
  const m = place(PIER.x + 5.2, 0.28 + Math.sin(t * 0.8) * 0.12, PIER.to - 5, 0.18, Math.sin(t * 0.7) * 0.03, Math.sin(t * 0.9) * 0.05), a = rgb('#8f4f3a'), b = rgb('#e6d7c8');
  const P = (x, y, z, w, h, d, c, o = {}) => out.add(join(m, place(x, y, z, o.yaw || 0, o.pitch || 0, o.roll || 0)), [w / 2, h / 2, d / 2], 0.08, c, o);
  P(0, 0, 0, 2.2, 0.4, 5.6, a); P(-1.15, 0.45, 0, 0.26, 0.9, 5.8, a, { roll: 0.16, tint: 1.5 }); P(1.15, 0.45, 0, 0.26, 0.9, 5.8, a, { roll: -0.16, tint: 1.5 }); P(0, 0.45, 2.95, 2, 0.95, 0.26, a, { pitch: 0.3, tint: 1.5 }); P(0, 0.45, -2.95, 2.1, 0.95, 0.26, a, { tint: 1.5 }); P(0, 0.55, 0.9, 2.2, 0.16, 0.8, b); P(0, 0.55, -1.4, 2.2, 0.16, 0.8, b);
  tube.add(join(m, place(0, 1.4, 2.5)), [0.09, 1.2, 0.09], 0.9, rgb('#34313f')); P(0, 2.7, 2.5, 0.5, 0.6, 0.5, rgb('#ffe0b0'), { glow: 4, tint: 3.5 });
}
