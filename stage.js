// A small Roblox client for the browser: it lays out, draws and drives a menu with ordinary HTML elements.
import { Machine, LuaTable, LuaError, compile, table, fromObject, toBytes, fromBytes, fail, luaTypeof, tostr, sync, Thread } from './luau.js';
import { Color3, UDim, UDim2, Vector2, Vector3, CFrame, E, typeGlobals, isEnum } from './types.js';
import { Instance, Signal, classes, def, nil } from './classes.js';
import * as text from './text.js';

const POS = 1, SIZE = 2, BG = 4, TXT = 8, IMG = 16, Z = 32, VIS = 64, CLIP = 128, GRP = 256, SCR = 512, ALL = 1023;
const LAY = 2048;
const FX = {
  Position: LAY, AnchorPoint: LAY, Size: LAY, AutomaticSize: LAY, SizeConstraint: LAY, LayoutOrder: LAY, Visible: VIS, Rotation: POS, ZIndex: Z, ClipsDescendants: CLIP, BackgroundColor3: BG, BackgroundTransparency: BG, BorderColor3: BG, BorderSizePixel: BG,
  Text: TXT | LAY, TextSize: TXT | LAY, Font: TXT | LAY, FontFace: TXT | LAY, TextWrapped: TXT | LAY, TextScaled: TXT | LAY, RichText: TXT | LAY, LineHeight: TXT | LAY, TextColor3: TXT, TextTransparency: TXT, TextStrokeTransparency: TXT, TextStrokeColor3: TXT, TextTruncate: TXT, TextXAlignment: TXT, TextYAlignment: TXT, PlaceholderText: TXT, PlaceholderColor3: TXT, MaxVisibleGraphemes: TXT,
  Image: IMG, ImageColor3: IMG, ImageTransparency: IMG, ScaleType: IMG, GroupTransparency: GRP, GroupColor3: GRP,
  CanvasSize: SCR | LAY, AutomaticCanvasSize: SCR | LAY, CanvasPosition: SCR, ScrollBarThickness: SCR, ScrollBarImageColor3: SCR, ScrollBarImageTransparency: SCR, ScrollingDirection: SCR,
};
const MODS = { UICorner: BG, UIStroke: BG | TXT, UIGradient: BG | TXT | IMG, UIPadding: LAY | TXT, UIListLayout: LAY, UIGridLayout: LAY, UIScale: LAY, UISizeConstraint: LAY, UIAspectRatioConstraint: LAY, UITextSizeConstraint: TXT };
const QUERY = new Set(['AbsolutePosition', 'AbsoluteSize', 'AbsoluteRotation', 'TextBounds', 'TextFits', 'ContentText', 'AbsoluteContentSize', 'AbsoluteCanvasSize', 'AbsoluteWindowSize']);

const r2 = (v) => Math.round(v * 100) / 100;
const rgba = (c, a) => `rgba(${Math.round(Math.max(0, Math.min(1, c.R)) * 255)},${Math.round(Math.max(0, Math.min(1, c.G)) * 255)},${Math.round(Math.max(0, Math.min(1, c.B)) * 255)},${a >= 1 ? 1 : a <= 0 ? 0 : Math.round(a * 1000) / 1000})`;
const isLayer = (o) => o.c.is.has('LayerCollector');
const guiParent = (o) => { let p = o.parent; while (p && p.c.name === 'Folder') p = p.parent; return p && (p.c.gui || isLayer(p)) ? p : null; };

// ---------------------------------------------------------------- layout

function mods(n) {
  if (n.m !== null) return n.m;
  const m = { k: [], pad: null, list: null, grid: null, scale: null, cons: null, ratio: null, corner: null, grad: null, strokes: [], textCons: null, loose: null };
  const scan = (list, folder) => {
    for (const c of list) {
      if (c.c.gui) { m.k.push(c); if (folder) (m.loose || (m.loose = new Set())).add(c); }
      else if (c.c.name === 'Folder') scan(c.kids, true);
      else if (!folder && c.c.mod) {
        switch (c.c.name) {
          case 'UIPadding': m.pad = m.pad || c; break;
          case 'UIListLayout': m.list = m.list || c; break;
          case 'UIGridLayout': m.grid = m.grid || c; break;
          case 'UIScale': m.scale = m.scale || c; break;
          case 'UISizeConstraint': m.cons = m.cons || c; break;
          case 'UIAspectRatioConstraint': m.ratio = m.ratio || c; break;
          case 'UITextSizeConstraint': m.textCons = c; break;
          case 'UICorner': m.corner = m.corner || c; break;
          case 'UIGradient': m.grad = m.grad || c; break;
          case 'UIStroke': m.strokes.push(c); break;
        }
      }
    }
  };
  scan(n.kids, false);
  return (n.m = m);
}
const scaleOf = (n) => { const s = mods(n).scale; return s === null ? 1 : s.p.Scale; };
const NOPAD = [0, 0, 0, 0];
function pads(m, w, h) {
  if (m.pad === null) return NOPAD;
  const p = m.pad.p;
  return [p.PaddingLeft.Scale * w + p.PaddingLeft.Offset, p.PaddingTop.Scale * h + p.PaddingTop.Offset, p.PaddingRight.Scale * w + p.PaddingRight.Offset, p.PaddingBottom.Scale * h + p.PaddingBottom.Offset];
}
function constrain(m, w, h) {
  if (m.ratio !== null) {
    const a = m.ratio.p.AspectRatio;
    if (w / a <= h) h = w / a; else w = h * a;
  }
  if (m.cons === null) return [w, h];
  const { MaxSize: a, MinSize: b } = m.cons.p;
  return [Math.max(Math.min(w, a.X), b.X), Math.max(Math.min(h, a.Y), b.Y)];
}
const shown = (n) => n.p.Visible;
const textSpec = (n, wrap) => { const p = n.p; return { text: fromBytes(p.Text), rich: p.RichText, font: p.FontFace, size: p.TextSize, lh: p.LineHeight, wrap }; };

function sizeOf(n, pw, ph) {
  if (n.mok && n.mpw === pw && n.mph === ph) return n;
  const p = n.p, m = mods(n), s = p.Size;
  let [w, h] = constrain(m, pw * s.xs + s.xo, ph * s.ys + s.yo);
  const auto = p.AutomaticSize.n;
  if (auto !== 'None') {
    const ax = auto !== 'Y', ay = auto !== 'X';
    const [pl, pt, pr, pb] = pads(m, w, h);
    const [ew, eh] = extent(n, m, Math.max(0, w - pl - pr), Math.max(0, h - pt - pb), ax);
    if (ax && ew + pl + pr > w) w = ew + pl + pr;
    if (ay && eh + pt + pb > h) h = eh + pt + pb;
    [w, h] = constrain(m, w, h);
  }
  n.mpw = pw; n.mph = ph; n.mw = Math.max(0, w); n.mh = Math.max(0, h); n.mok = true;
  return n;
}
function extent(n, m, cw, ch, autoX) {
  let ew = 0, eh = 0;
  if (n.c.text) {
    let wrap = -1;
    if (n.p.TextWrapped) {
      wrap = cw;
      if (autoX) {
        wrap = -1;
        if (m.cons !== null && m.cons.p.MaxSize.X < 1e6) { const mx = m.cons.p.MaxSize.X, [pl, , pr] = pads(m, mx, 0); wrap = Math.max(0, mx - pl - pr); }
      }
    }
    const l = text.layout(textSpec(n, wrap));
    ew = l.w; eh = l.h;
  }
  if (m.list !== null || m.grid !== null) {
    const f = m.list !== null ? flow(n, m, cw, ch) : grid(n, m, cw, ch);
    ew = Math.max(ew, f.horiz ? f.main : f.cross);
    eh = Math.max(eh, f.horiz ? f.cross : f.main);
  }
  for (const k of m.k) {
    if (!shown(k) || ((m.list !== null || m.grid !== null) && !(m.loose !== null && m.loose.has(k)))) continue;
    sizeOf(k, cw, ch);
    const u = scaleOf(k), pos = k.p.Position, a = k.p.AnchorPoint;
    ew = Math.max(ew, cw * pos.xs + pos.xo + (1 - a.X) * k.mw * u);
    eh = Math.max(eh, ch * pos.ys + pos.yo + (1 - a.Y) * k.mh * u);
  }
  return [ew, eh];
}
function sorted(m, by) {
  const items = m.k.filter((k) => shown(k) && !(m.loose !== null && m.loose.has(k)));
  const at = new Map(items.map((k, i) => [k, i]));
  return items.sort((a, b) => (by === 'Name' ? (a.p.Name < b.p.Name ? -1 : a.p.Name > b.p.Name ? 1 : 0) : a.p.LayoutOrder - b.p.LayoutOrder) || at.get(a) - at.get(b));
}
function flow(n, m, cw, ch) {
  const lp = m.list.p, horiz = lp.FillDirection.n === 'Horizontal', avail = horiz ? cw : ch;
  const gap = lp.Padding.Scale * avail + lp.Padding.Offset, lines = [];
  let line = null;
  for (const k of sorted(m, lp.SortOrder.n)) {
    sizeOf(k, cw, ch);
    const u = scaleOf(k), w = k.mw * u, h = k.mh * u, main = horiz ? w : h, cross = horiz ? h : w;
    if (line === null || (lp.Wraps && line.items.length && line.main + gap + main > avail + 0.01)) { line = { items: [], main: 0, cross: 0 }; lines.push(line); }
    if (line.items.length) line.main += gap;
    line.items.push([k, line.main, cross]);
    line.main += main;
    if (cross > line.cross) line.cross = cross;
  }
  let main = 0, cross = 0;
  lines.forEach((l, i) => { main = Math.max(main, l.main); cross += l.cross + (i ? gap : 0); });
  return { lines, main, cross, horiz, gap, lp };
}
function grid(n, m, cw, ch) {
  const lp = m.grid.p, horiz = lp.FillDirection.n === 'Horizontal', c = lp.CellSize, g = lp.CellPadding;
  const w = c.xs * cw + c.xo, h = c.ys * ch + c.yo, gx = g.xs * cw + g.xo, gy = g.ys * ch + g.yo;
  const items = sorted(m, lp.SortOrder.n);
  let per = Math.max(1, Math.floor(((horiz ? cw : ch) + (horiz ? gx : gy) + 0.01) / ((horiz ? w : h) + (horiz ? gx : gy))));
  if (lp.FillDirectionMaxCells > 0) per = Math.min(per, lp.FillDirectionMaxCells);
  const lines = [];
  items.forEach((k, i) => {
    if (i % per === 0) lines.push({ items: [], main: 0, cross: horiz ? h : w });
    const l = lines[lines.length - 1], at = (i % per) * (horiz ? w + gx : h + gy);
    l.items.push([k, at, horiz ? h : w]);
    l.main = at + (horiz ? w : h);
  });
  const gap = horiz ? gy : gx;
  return { lines, main: lines.reduce((a, l) => Math.max(a, l.main), 0), cross: lines.length * (horiz ? h : w) + Math.max(0, lines.length - 1) * gap, horiz, gap, lp, cell: [w, h] };
}
const frac = (n) => (n === 'Center' ? 0.5 : n === 'Right' || n === 'Bottom' ? 1 : 0);
function slots(f, cw, ch) {
  const { lp, horiz } = f, out = new Map(), ha = frac(lp.HorizontalAlignment.n), va = frac(lp.VerticalAlignment.n);
  const fm = horiz ? ha : va, fc = horiz ? va : ha, availM = horiz ? cw : ch, availC = horiz ? ch : cw;
  let at = (availC - f.cross) * fc;
  for (const l of f.lines) {
    const start = (availM - l.main) * fm;
    for (const [k, m, cross] of l.items) { const c = at + (l.cross - cross) * fc; out.set(k, horiz ? [start + m, c] : [c, start + m]); }
    at += l.cross + f.gap;
  }
  return out;
}

function mark(n, bits) {
  n.pf |= bits;
  let p = guiParent(n);
  while (p !== null && !p.pbelow) { p.pbelow = true; p = guiParent(p); }
}
// something about n's own size or place changed
function touch(n) {
  n.mok = false;
  let p = guiParent(n), auto = true;
  if (p === null) return;
  p.needKids = true;
  while (p !== null) {
    if (auto && p.c.gui && p.p.AutomaticSize.n !== 'None') { p.mok = false; const q = guiParent(p); if (q !== null) q.needKids = true; } else if (auto && p.c.gui) auto = false;
    p.below = true;
    p = guiParent(p);
  }
}
function touchKids(n) {
  n.needKids = true;
  if (n.c.gui && n.p.AutomaticSize.n !== 'None') { touch(n); return; }
  let p = guiParent(n);
  while (p !== null && !p.below) { p.below = true; p = guiParent(p); }
}
function layKids(n) {
  n.needKids = false;
  const m = mods(n), S = n.S;
  let [pl, pt, pr, pb] = pads(m, n.lw, n.lh);
  let cw = Math.max(0, n.lw - pl - pr), ch = Math.max(0, n.lh - pt - pb);
  if (n.c.name === 'ScrollingFrame') {
    const cs = n.p.CanvasSize, auto = n.p.AutomaticCanvasSize.n;
    let w = Math.max(n.lw, n.lw * cs.xs + cs.xo), h = Math.max(n.lh, n.lh * cs.ys + cs.yo);
    if (auto !== 'None') {
      const [ew, eh] = extent(n, m, Math.max(0, w - pl - pr), Math.max(0, h - pt - pb), false);
      if (auto !== 'Y') w = Math.max(w, ew + pl + pr);
      if (auto !== 'X') h = Math.max(h, eh + pt + pb);
    }
    if (w !== n.canW || h !== n.canH) { n.canW = w; n.canH = h; mark(n, SCR); }
    cw = Math.max(0, w - pl - pr); ch = Math.max(0, h - pt - pb);
  }
  const f = m.list !== null ? flow(n, m, cw, ch) : m.grid !== null ? grid(n, m, cw, ch) : null;
  const place = f === null ? null : slots(f, cw, ch);
  if (f !== null) { const c = f.horiz ? [f.main, f.cross] : [f.cross, f.main]; n.contentW = c[0] * S; n.contentH = c[1] * S; }
  for (const k of m.k) {
    sizeOf(k, cw, ch);
    let w = k.mw, h = k.mh;
    if (f !== null && f.cell && place.has(k)) [w, h] = f.cell;
    const kS = S * scaleOf(k), sw = w * kS, sh = h * kS, at = place === null ? undefined : place.get(k);
    let x, y;
    if (at !== undefined) { x = (pl + at[0]) * S; y = (pt + at[1]) * S; }
    else {
      const pos = k.p.Position, a = k.p.AnchorPoint;
      x = (pl + cw * pos.xs + pos.xo) * S - a.X * sw;
      y = (pt + ch * pos.ys + pos.yo) * S - a.Y * sh;
    }
    if (k.x !== x || k.y !== y) { k.x = x; k.y = y; mark(k, POS); }
    if (k.w !== sw || k.h !== sh || k.S !== kS || k.lw !== w || k.lh !== h) {
      k.w = sw; k.h = sh; k.S = kS; k.lw = w; k.lh = h;
      k.needKids = true;
      n.below = true;
      mark(k, SIZE | BG | (k.c.text ? TXT : 0) | (k.c.name === 'ScrollingFrame' ? SCR : 0));
    }
  }
}
function visit(n) {
  if (n.needKids) layKids(n);
  n.below = false;
  for (const k of mods(n).k) if ((k.needKids || k.below) && shown(k)) visit(k);
}
// brings n's own rectangle up to date
function ensure(n) {
  const p = guiParent(n);
  if (p === null) {
    if (n.c.gui) { sizeOf(n, 0, 0); const S = scaleOf(n); if (n.lw !== n.mw || n.lh !== n.mh || n.S !== S) { n.lw = n.mw; n.lh = n.mh; n.S = S; n.w = n.mw * S; n.h = n.mh * S; n.x = n.p.Position.xo - n.p.AnchorPoint.X * n.w; n.y = n.p.Position.yo - n.p.AnchorPoint.Y * n.h; n.needKids = true; } }
    return;
  }
  ensure(p);
  if (p.needKids) layKids(p);
}
function spot(n) {
  let x = 0, y = 0;
  for (let q = n; q !== null;) {
    x += q.x; y += q.y;
    const p = guiParent(q);
    if (p !== null && p.c.name === 'ScrollingFrame') { x -= p.p.CanvasPosition.X * p.S; y -= p.p.CanvasPosition.Y * p.S; }
    q = p;
  }
  return [x, y];
}

// ---------------------------------------------------------------- paint

const at = (kps, t) => {
  if (t <= kps[0].Time) return kps[0].Value;
  for (let i = 1; i < kps.length; i++) {
    if (t <= kps[i].Time) {
      const a = kps[i - 1], b = kps[i], f = (t - a.Time) / Math.max(1e-9, b.Time - a.Time);
      return typeof a.Value === 'number' ? a.Value + (b.Value - a.Value) * f : Color3.lerp(a.Value, b.Value, f);
    }
  }
  return kps[kps.length - 1].Value;
};
// a UIGradient as CSS. Roblox turns it inside the box's own 0..1 space, so the angle depends on the shape
function gradient(g, w, h, base, alpha) {
  const p = g.p, cs = p.Color ? p.Color.Keypoints.a : null, ts = p.Transparency ? p.Transparency.Keypoints.a : null;
  if (w < 0.01 || h < 0.01) return 'none';
  const th = (p.Rotation * Math.PI) / 180, c = Math.cos(th), s = Math.sin(th), gx = c / w, gy = s / h, len = Math.hypot(gx, gy), dx = gx / len, dy = gy / len;
  const k = 1 / (len * (Math.abs(w * dx) + Math.abs(h * dy))), off = c * p.Offset.X + s * p.Offset.Y;
  const times = new Set([0, 1]);
  if (cs) for (const x of cs) times.add(x.Time);
  if (ts) for (const x of ts) times.add(x.Time);
  let list = [...times].sort((a, b) => a - b);
  const varies = cs && ts && cs.some((x) => !x.Value.$eq(cs[0].Value)) && ts.some((x) => x.Value !== ts[0].Value);
  if (varies) list = list.flatMap((t, i) => (i + 1 < list.length ? [t, t + (list[i + 1] - t) / 3, t + ((list[i + 1] - t) * 2) / 3] : [t]));
  const stops = list.map((t) => {
    const q = cs ? at(cs, t) : null, col = q ? new Color3(base.R * q.R, base.G * q.G, base.B * q.B) : base;
    return `${rgba(col, alpha * (1 - (ts ? at(ts, t) : 0)))} ${r2((0.5 + (t - 0.5 + off) * k) * 100)}%`;
  });
  return `linear-gradient(${r2((Math.atan2(dx, -dy) * 180) / Math.PI)}deg,${stops.join(',')})`;
}
const live = (g) => (g !== null && g.p.Enabled ? g : null);
const make = (cls) => { const e = document.createElement('div'); e.className = cls; return e; };

export class Stage {
  constructor(host, options = {}) {
    this.o = options;
    this.host = host;
    this.vm = new Machine();
    this.vm.onPrint = (s, kind) => { if (this.o.onPrint) this.o.onPrint(fromBytes(s), kind); };
    this.vm.onError = (e, where, raw) => { if (this.o.onError) this.o.onError(fromBytes(tostr(e)), raw); else console.error('[stage]', where, e, raw); };
    this.touch = !!options.touch;
    this.ping = 24;
    this.W = this.H = this.VW = this.VH = this.ox = this.oy = 0;
    this.guis = new Set();
    this.watched = new Map();
    this.tweens = [];
    this.hover = [];
    this.presses = new Map();
    this.held = new Set();
    this.focused = null;
    this.mouseAt = [-1, -1];
    this.files = new Map(Object.entries(options.files || {}));
    this.running = false;
    this.world = options.world || null;
    this.speed = 1;
    host.classList.add('nyx-stage');
    this.layer = make('nyx-layer');
    host.append(this.layer);
    this.build();
    this.globals();
    this.listen();
    this.unfont = text.onFonts(() => this.refont());
    this.resize();
  }

  // ---------------------------------------------------------------- the game tree

  make(cls, name, parent) { const o = new Instance(this, classes.get(cls), name); if (parent) o.setParent(parent); return o; }
  build() {
    const g = (this.game = new Instance(this, classes.get('DataModel'), 'Game'));
    this.services = new Map();
    for (const n of ['Workspace', 'Players', 'Lighting', 'RunService', 'UserInputService', 'TweenService', 'TextService', 'HttpService', 'CoreGui', 'GuiService', 'MarketplaceService', 'RbxAnalyticsService', 'Stats', 'StarterGui', 'ReplicatedStorage', 'Teams', 'TeleportService', 'SoundService', 'ContextActionService', 'LocalizationService']) this.services.set(n, this.make(n, n, g));
    this.workspace = this.services.get('Workspace');
    this.lighting = this.services.get('Lighting');
    this.run_ = this.services.get('RunService');
    this.uis = this.services.get('UserInputService');
    this.uis.p.TouchEnabled = this.touch;
    this.uis.p.MouseEnabled = this.uis.p.KeyboardEnabled = !this.touch;
    this.camera = this.make('Camera', 'Camera', this.workspace);
    this.workspace.p.CurrentCamera = this.camera;
    this.players = this.services.get('Players');
    const me = this.o.player || { name: 'you', display: 'You', id: 1 };
    this.me = this.addPlayer(me);
    this.players.p.LocalPlayer = this.me;
    this.pgui = this.make('PlayerGui', 'PlayerGui', this.me);
    this.hui = this.make('Folder', 'Hui', this.services.get('CoreGui'));
    this.mouse = { $type: 'Instance', $index: (k) => ({ X: this.mouseAt[0], Y: this.mouseAt[1], Hit: new CFrame() })[k], $newindex() {} };
  }
  addPlayer({ name, display, id }) {
    const p = new Instance(this, classes.get('Player'), name);
    p.p.DisplayName = display || name;
    p.p.UserId = id;
    const m = new Instance(this, classes.get('Model'), name);
    const part = (n, sx, sy, sz) => { const q = new Instance(this, classes.get('Part'), n); q.p.Size = new Vector3(sx, sy, sz); q.setParent(m); return q; };
    p.parts = { HumanoidRootPart: part('HumanoidRootPart', 2, 2, 1), Head: part('Head', 1.2, 1.2, 1.2), Torso: part('Torso', 2, 2, 1) };
    m.p.PrimaryPart = p.parts.HumanoidRootPart;
    const h = (p.human = new Instance(this, classes.get('Humanoid'), 'Humanoid'));
    h.p.DisplayName = p.p.DisplayName;
    h.setParent(m);
    p.p.Character = m;
    this.make('Folder', 'Backpack', p);
    p.setParent(this.players);
    m.setParent(this.workspace);
    if (this.running) this.players.emit('PlayerAdded', p);
    return p;
  }
  removePlayer(p) { this.players.emit('PlayerRemoving', p); if (p.p.Character) p.p.Character.destroy(); p.destroy(); }

  globals() {
    const vm = this.vm, G = vm.G, stage = this;
    typeGlobals(vm);
    vm.lib('Instance', {
      new: (cls, parent) => {
        const c = classes.get(cls);
        if (!c || !c.make) fail(`Unable to create an Instance of type "${tostr(cls)}"`);
        const o = new Instance(stage, c);
        if (parent) o.setParent(parent);
        return o;
      },
    });
    const file = (p) => String(p).replace(/\\/g, '/').replace(/^\.?\//, '');
    const all = {
      game: this.game, Game: this.game, workspace: this.workspace, Workspace: this.workspace,
      getgenv: () => G, getrenv: () => G, gethui: () => this.hui, getexecutorname: () => this.o.executor || 'Browser', identifyexecutor: () => [this.o.executor || 'Browser', this.o.executorVersion || '1.0'],
      setclipboard: (s) => { const t = fromBytes(tostr(s)); if (this.o.onCopy) this.o.onCopy(t); else if (navigator.clipboard) navigator.clipboard.writeText(t).catch(() => {}); },
      writefile: (p, c) => { this.files.set(file(p), tostr(c)); }, appendfile: (p, c) => { this.files.set(file(p), (this.files.get(file(p)) || '') + tostr(c)); },
      readfile: (p) => { const f = this.files.get(file(p)); return f === undefined ? fail(`file does not exist: ${p}`) : f; }, isfile: (p) => this.files.has(file(p)),
      isfolder: (p) => { const d = file(p) + '/'; if (this.files.has(d)) return true; for (const k of this.files.keys()) if (k.startsWith(d)) return true; return false; }, makefolder: (p) => { this.files.set(file(p) + '/', ''); },
      listfiles: (p) => { const d = file(p) + '/'; return table([...this.files.keys()].filter((k) => k.startsWith(d) && !k.endsWith('/') && !k.slice(d.length).includes('/'))); },
      delfile: (p) => { this.files.delete(file(p)); }, delfolder: (p) => { const d = file(p) + '/'; for (const k of [...this.files.keys()]) if (k.startsWith(d)) this.files.delete(k); },
      loadstring: (s, name) => {
        if (s === LIBRARY) return this.library();
        try { return vm.load(compile(s, { lines: true, guard: !!this.o.guard }).code); } catch (e) { return [undefined, `${name || 'Script'}:${e.line || '?'}: ${e.message}`]; }
      },
      require: () => this.library()(), getconnections: () => table([]), isexecutorclosure: () => true, checkcaller: () => true, cloneref: (x) => x, newcclosure: (f) => f,
      queue_on_teleport: () => undefined, setfpscap: () => undefined, getcustomasset: (p) => 'rbxasset://' + p, hookfunction: undefined,
    };
    for (const k in all) { if (typeof all[k] === 'function') all[k].$native = true; G.set(k, all[k]); }
    G.set('clipboard', undefined);
    for (const [a, b] of [['toclipboard', 'setclipboard']]) G.set(a, G.get(b));
  }
  // the library itself, compiled ahead of time
  library() {
    if (!this.lib) this.lib = this.o.library(this.vm.R);
    return this.lib;
  }

  // ---------------------------------------------------------------- property changes

  effect(o, k) {
    const c = o.c;
    if (c.gui) {
      const f = FX[k];
      if (f === undefined) return;
      if (k === 'Font') { o.p.FontFace = text.faceOf && fontFace(o.p.Font); } else if (k === 'CanvasPosition') { this.scrolled(o); return; }
      if (f & LAY) {
        if (!(f & TXT) || o.p.AutomaticSize.n !== 'None') touch(o);
        if (k === 'CanvasSize' || k === 'AutomaticCanvasSize') touchKids(o);
      }
      if (f === VIS) { touch(o); o.pbelow = true; mark(o, VIS); return; }
      if (f & ALL) mark(o, f & ALL);
      return;
    }
    if (c.mod) { this.modded(o, o.parent, k); return; }
    if (isLayer(o)) { touchKids(o); o.pf = ALL; return; }
    if (c.name === 'Humanoid' && k === 'Health') o.emit('HealthChanged', o.p.Health);
    if (c.is.has('BasePart') && k === 'CFrame') { o.p.Position = new Vector3(o.p.CFrame.x, o.p.CFrame.y, o.p.CFrame.z); if (this.world && this.world.moved) this.world.moved(o); }
    else if (c.is.has('BasePart') && k === 'Position') o.$newindex('CFrame', new CFrame(o.p.Position.X, o.p.Position.Y, o.p.Position.Z, o.p.CFrame.r));
  }
  modded(o, host) {
    if (!host) return;
    const f = MODS[o.c.name];
    if (f === undefined) return;
    if (host.c.name === 'UIStroke') { if (host.parent && host.parent.c.gui) mark(host.parent, BG | TXT); return; }
    if (host.c.gui) {
      if (f & LAY) {
        if (o.c.name === 'UIPadding' || o.c.name.endsWith('Layout')) touchKids(host); else touch(host);
        if (o.c.name === 'UIScale') host.needKids = true;
      }
      if (f & ALL) mark(host, f & ALL);
    } else if (isLayer(host)) touchKids(host);
  }
  joined(o, p) {
    if (o.c.gui) {
      let h = p;
      while (h && h.c.name === 'Folder') h = h.parent;
      if (h && (h.c.gui || isLayer(h))) { h.m = null; o.needKids = true; o.below = true; o.pbelow = true; touch(o); mark(o, ALL); }
    } else if (o.c.mod) {
      if (p.m !== undefined) p.m = null;
      this.modded(o, p);
      if (o.c.name === 'UIGradient' && p.c.name === 'UIStroke') this.modded(p, p.parent);
    } else if (isLayer(o)) this.guis.add(o);
    else if (o.c.name === 'Folder') { for (const k of o.kids) this.joined(k, o); }
    if (this.guis && o.kids.length && !o.c.gui) { const walk = (x) => { for (const k of x.kids) { if (isLayer(k)) this.guis.add(k); else if (!k.c.gui) walk(k); } }; walk(o); }
  }
  left(o, p) {
    if (o.c.gui) {
      let h = p;
      while (h && h.c.name === 'Folder') h = h.parent;
      if (h && (h.c.gui || isLayer(h))) { h.m = null; touchKids(h); }
      if (o.el) { o.el.remove(); o.home = null; }
    } else if (o.c.mod) { if (p.m !== undefined) p.m = null; this.modded(o, p); } else if (isLayer(o) && o.el) { o.el.remove(); o.home = null; }
  }
  gone(o) {
    if (o.el) { o.el.remove(); o.el = null; o.box = null; o.t = o.i = o.s = o.b = null; }
    this.guis.delete(o);
    this.watched.delete(o);
    if (this.focused === o) this.blur(o);
    const i = this.hover.indexOf(o);
    if (i >= 0) this.hover.splice(i, 1);
  }

  // ---------------------------------------------------------------- questions about the layout

  query(o, k) {
    if (!QUERY.has(k)) return null;
    const c = o.c;
    if (c.gui || isLayer(o)) {
      switch (k) {
        case 'AbsoluteSize': ensure(o); return new Vector2(o.w, o.h);
        case 'AbsolutePosition': { ensure(o); const [x, y] = spot(o); return new Vector2(x, y); }
        case 'AbsoluteRotation': { let r = 0; for (let q = o; q; q = guiParent(q)) r += q.p.Rotation || 0; return r; }
      }
      if (c.text) {
        if (k === 'ContentText') return o.p.RichText ? toBytes(text.parseRich(fromBytes(o.p.Text)).map((r) => r.text).join('')) : o.p.Text;
        ensure(o);
        const [pl, , pr] = pads(mods(o), o.lw, o.lh), l = text.layout(textSpec(o, o.p.TextWrapped ? Math.max(0, o.lw - pl - pr) : -1));
        if (k === 'TextBounds') return new Vector2(l.w * o.S, l.h * o.S);
        if (k === 'TextFits') return l.w <= o.lw - pl - pr + 0.01 && l.h <= o.lh + 0.01;
      }
      if (c.name === 'ScrollingFrame') {
        ensure(o);
        if (o.needKids) layKids(o);
        if (k === 'AbsoluteCanvasSize') return new Vector2(o.canW * o.S, o.canH * o.S);
        if (k === 'AbsoluteWindowSize') return new Vector2(o.w, o.h);
      }
    } else if ((c.name === 'UIListLayout' || c.name === 'UIGridLayout') && k === 'AbsoluteContentSize') {
      const h = o.parent;
      if (!h || !h.c.gui) return new Vector2(0, 0);
      ensure(h);
      if (h.needKids) layKids(h);
      return new Vector2(h.contentW || 0, h.contentH || 0);
    }
    return null;
  }
  watch(o, k) {
    if (!QUERY.has(k)) return;
    let w = this.watched.get(o);
    if (!w) { w = {}; this.watched.set(o, w); }
    if (!(k in w)) w[k] = null;
  }
  tellWatchers() {
    for (let turn = 0; turn < 4; turn++) {
      const todo = [];
      for (const [o, w] of this.watched) {
        for (const k in w) {
          const v = this.query(o, k);
          if (v === null) continue;
          const old = w[k];
          if (old === null || (typeof v === 'object' ? Math.abs(old.X - v.X) > 1e-4 || Math.abs(old.Y - v.Y) > 1e-4 : old !== v)) { w[k] = v; if (old !== null || (typeof v === 'object' && (v.X !== 0 || v.Y !== 0))) todo.push([o, k]); }
        }
      }
      if (!todo.length) return;
      for (const [o, k] of todo) o.changed(k);
    }
  }

  // ---------------------------------------------------------------- drawing

  mounted(g) { let p = g.parent; while (p) { if (p === this.game) return true; if (p.c.gui || isLayer(p)) return false; p = p.parent; } return false; }
  roots() {
    const out = [];
    for (const g of this.guis) if (g.p.Enabled && this.mounted(g)) out.push(g); else if (g.el && g.home) { g.el.remove(); g.home = null; }
    return out;
  }
  layRoots() {
    this.top = this.roots();
    for (const g of this.top) {
      const S = scaleOf(g);
      let w = this.W, h = this.H, x = 0, y = 0;
      if (g.c.name === 'BillboardGui') {
        const spot = this.billboard(g);
        g.off = spot === null;
        if (g.off) { if (g.el) g.el.style.display = 'none'; continue; }
        [x, y, w, h] = spot;
      }
      if (g.x !== x || g.y !== y || g.w !== w || g.h !== h || g.S !== S) {
        const same = g.w === w && g.h === h && g.S === S;
        g.x = x; g.y = y; g.w = w; g.h = h; g.S = S; g.lw = w / S; g.lh = h / S;
        g.pf |= POS;
        if (!same) { g.needKids = true; g.below = true; }
      }
      if (g.needKids || g.below) visit(g);
    }
  }
  billboard(g) {
    const p = g.p;
    let on = p.Adornee || g.parent;
    if (!on || !this.W) return null;
    if (on.c.name === 'Model') on = on.p.PrimaryPart || on.find('HumanoidRootPart');
    if (!on || (!on.c.is.has('BasePart') && on.c.name !== 'Attachment')) return null;
    const cam = this.camera.p.CFrame, base = on.c.name === 'Attachment' ? on.p.WorldPosition : on.p.Position, off = p.StudsOffsetWorldSpace, so = p.StudsOffset, r = cam.r;
    const v = new Vector3(base.X + off.X + r[0] * so.X + r[1] * so.Y + r[2] * so.Z, base.Y + off.Y + r[3] * so.X + r[4] * so.Y + r[5] * so.Z, base.Z + off.Z + r[6] * so.X + r[7] * so.Y + r[8] * so.Z);
    const c = cam.inverse().apply(v), depth = -c.Z;
    if (depth <= 0.2 || depth > p.MaxDistance) return null;
    const V = this.lens(), k = V.k / depth, w = p.Size.xs * k + p.Size.xo, h = p.Size.ys * k + p.Size.yo;
    const x = V.cx + c.X * k - w / 2 + p.SizeOffset.X * w, y = V.cy - c.Y * k - h / 2 - p.SizeOffset.Y * h;
    g.depth = depth;
    return x > this.VW - this.ox + 200 || y > this.VH - this.oy + 200 || x + w < -this.ox - 200 || y + h < -this.oy - 200 ? null : [x, y, w, h];
  }
  // where the middle of the picture is and how far it zooms; a world can move it aside
  lens() { return this.view || { cx: this.W / 2, cy: this.H / 2, k: this.H / 2 / Math.tan((this.camera.p.FieldOfView * Math.PI) / 360) }; }
  project(v) {
    const c = this.camera.p.CFrame.inverse().apply(v), depth = -c.Z, V = this.lens(), k = V.k / (Math.abs(depth) < 0.01 ? 0.01 : depth);
    const x = V.cx + c.X * k, y = V.cy - c.Y * k;
    return [new Vector3(x, y, depth), depth > 0 && x >= 0 && y >= 0 && x <= this.W && y <= this.H];
  }
  paint() {
    for (const g of this.top) {
      if (g.off) continue;
      if (!g.el) { g.el = make(g.c.name === 'BillboardGui' ? 'nyx-gui nyx-bill' : 'nyx-gui'); g.pf = ALL; g.pbelow = true; }
      if (!g.home) { this.layer.append(g.el); g.home = this.layer; g.pf = ALL; }
      if (g.pf) {
        const st = g.el.style;
        st.display = '';
        st.zIndex = g.c.name === 'BillboardGui' ? 1 : 1000 + Math.max(-900, Math.min(1e6, g.p.DisplayOrder));
        if (g.c.name === 'BillboardGui') st.transform = `translate(${r2(g.x)}px,${r2(g.y)}px)`;
        g.pf = 0;
      } else if (g.c.name === 'BillboardGui') g.el.style.display = '';
      if (g.pbelow) this.walk(g);
    }
  }
  walk(n) {
    n.pbelow = false;
    const host = n.box || n.el, list = mods(n).k;
    for (let i = 0; i < list.length; i++) {
      const k = list[i];
      if (!shown(k)) { if (k.el && k.pf & VIS) { k.el.style.display = 'none'; k.pf &= ~VIS; } continue; }
      if (!k.el) this.create(k);
      if (k.home !== host) {
        let next = null;
        for (let j = i + 1; j < list.length; j++) if (list[j].home === host) { next = list[j].el; break; }
        host.insertBefore(k.el, next);
        k.home = host;
      }
      if (k.pf) this.draw(k);
      if (k.pbelow) this.walk(k);
    }
  }
  create(n) {
    n.el = make('g');
    n.pf = ALL;
    n.pbelow = true;
    if (n.c.name === 'ScrollingFrame') {
      const clip = make('c');
      n.box = make('d');
      clip.append(n.box);
      n.el.append(clip);
      n.clip = clip;
    }
  }
  draw(n) {
    const f = n.pf, p = n.p, st = n.el.style;
    n.pf = 0;
    if (f & VIS) st.display = '';
    if (f & (POS | SIZE)) {
      st.transform = `translate(${r2(n.x)}px,${r2(n.y)}px)${p.Rotation ? ` rotate(${r2(p.Rotation)}deg)` : ''}`;
      if (f & SIZE) { st.width = r2(n.w) + 'px'; st.height = r2(n.h) + 'px'; }
    }
    if (f & Z) st.zIndex = 1000 + p.ZIndex;
    if (f & CLIP && n.c.name !== 'ScrollingFrame' && p.ClipsDescendants !== !!n.clip) {
      if (p.ClipsDescendants) { n.clip = n.box = make('c'); while (n.el.querySelector(':scope > .g')) n.box.append(n.el.querySelector(':scope > .g')); n.el.append(n.box); for (const k of mods(n).k) if (k.home) k.home = n.box; if (n.radius) n.clip.style.borderRadius = n.radius; }
      else { while (n.box.firstChild) n.el.append(n.box.firstChild); n.box.remove(); n.clip = n.box = null; for (const k of mods(n).k) if (k.home) k.home = n.el; }
    }
    if (f & GRP && n.c.name === 'CanvasGroup') { st.opacity = r2(1 - p.GroupTransparency); if (!n.clip) { n.clip = n.box = make('c'); while (n.el.querySelector(':scope > .g')) n.box.append(n.el.querySelector(':scope > .g')); n.el.append(n.box); for (const k of mods(n).k) if (k.home) k.home = n.box; } }
    if (f & BG) this.background(n);
    if (f & TXT && n.c.text) this.words(n);
    if (f & (IMG | SIZE) && p.Image !== undefined) this.image(n);
    if (f & SCR && n.c.name === 'ScrollingFrame') this.scrollbar(n);
  }
  background(n) {
    const p = n.p, m = mods(n), st = n.el.style, a = 1 - p.BackgroundTransparency;
    let r = 0;
    if (m.corner !== null) { const c = m.corner.p.CornerRadius, mn = Math.min(n.w, n.h); r = Math.max(0, Math.min(mn / 2, mn * c.Scale + c.Offset * n.S)); }
    const rad = r > 0.05 ? r2(r) + 'px' : '';
    if (n.radius !== rad) { n.radius = rad; st.borderRadius = rad; if (n.clip) n.clip.style.borderRadius = rad; if (n.i) n.i.style.borderRadius = rad; }
    const g = live(m.grad);
    st.background = a <= 0.001 ? '' : g !== null ? gradient(g, n.w, n.h, p.BackgroundColor3, a) : rgba(p.BackgroundColor3, a);
    if (n.c.name === 'CanvasGroup') st.maskImage = g !== null ? gradient(g, n.w, n.h, new Color3(1, 1, 1), 1) : '';
    let shadow = '';
    let rings = 0;
    if (p.BorderSizePixel > 0 && a > 0.001) shadow = `0 0 0 ${p.BorderSizePixel * n.S}px ${rgba(p.BorderColor3, a)}`;
    for (const s of m.strokes) {
      const q = s.p;
      if (!q.Enabled || q.Thickness <= 0 || q.Transparency >= 0.999 || (n.c.text && q.ApplyStrokeMode.n !== 'Border')) continue;
      const t = q.Thickness * n.S, sg = live(mods(s).grad);
      if (sg === null) { shadow += `${shadow ? ',' : ''}0 0 0 ${r2(t)}px ${rgba(q.Color, 1 - q.Transparency)}`; continue; }
      if (!n.s) n.s = [];
      let ring = n.s[rings];
      if (!ring) { ring = make('s'); n.s.push(ring); if (n.clip) n.el.insertBefore(ring, n.clip); else n.el.prepend(ring); }
      rings++;
      const rs = ring.style;
      rs.display = '';
      rs.inset = `${-r2(t)}px`;
      rs.padding = `${r2(t)}px`;
      rs.borderRadius = r > 0.05 ? r2(r + t) + 'px' : `${r2(t)}px`;
      rs.background = gradient(sg, n.w + 2 * t, n.h + 2 * t, q.Color, 1 - q.Transparency);
    }
    if (n.s) for (let i = rings; i < n.s.length; i++) n.s[i].style.display = 'none';
    if (n.shadow !== shadow) { n.shadow = shadow; st.boxShadow = shadow; }
  }
  words(n) {
    const p = n.p, m = mods(n);
    let body = p.Text, color = p.TextColor3;
    if (n.c.name === 'TextBox' && body === '') { body = p.PlaceholderText; color = p.PlaceholderColor3; }
    const a = 1 - p.TextTransparency;
    if (n.input) this.dressInput(n);
    if (body === '' || a <= 0.002 || n.input) { if (n.t) n.t.style.display = 'none'; return; }
    if (!n.t) { n.t = make('t'); n.el.insertBefore(n.t, n.el.firstChild); }
    const [pl, pt, pr, pb] = pads(m, n.lw, n.lh), S = n.S, bw = Math.max(0, n.lw - pl - pr), bh = Math.max(0, n.lh - pt - pb), st = n.t.style;
    const o = { text: fromBytes(body), rich: p.RichText, font: p.FontFace, size: p.TextSize, lh: p.LineHeight, wrap: p.TextWrapped || p.TextScaled ? bw : -1, trunc: p.TextTruncate.n !== 'None', boxW: bw, boxH: bh };
    if (p.TextScaled) o.size = Math.min(text.fit(o, bw, bh), m.textCons ? m.textCons.p.MaxTextSize : 100);
    if (p.MaxVisibleGraphemes >= 0) o.text = Array.from(o.text).slice(0, p.MaxVisibleGraphemes).join('');
    const l = text.layout(o), H = l.lines.length * l.lineH, xa = p.TextXAlignment.n, ya = p.TextYAlignment.n, b = l.base, px = Math.round(l.size * b.k * 100) / 100;
    const own = Math.round(o.size * b.k * 100) / 100;
    const x = pl + (xa === 'Left' ? 0 : xa === 'Right' ? bw - l.w : (bw - l.w) / 2);
    const y = pt + (ya === 'Top' ? 0 : ya === 'Bottom' ? bh - H : (bh - H) / 2) + l.size * b.base - l.size / 2 + ((b.up + b.down) * px) / 2 - b.up * px;
    if (n.lay !== l || n.layS !== S) {
      n.lay = l; n.layS = S;
      text.draw(n.t, l, S);
      st.font = `${b.italic ? 'italic ' : ''}${b.weight} ${r2(own * S)}px/${r2(l.lineH * S)}px ${b.css}`;
      st.textAlign = xa.toLowerCase();
      st.width = r2(l.w * S) + 'px';
    } else st.textAlign = xa.toLowerCase();
    st.display = '';
    st.left = r2(x * S - 4) + 'px';
    st.top = r2(y * S - 4) + 'px';
    const g = live(m.grad);
    if (g !== null) {
      st.backgroundImage = gradient(g, n.w, n.h, color, a);
      st.backgroundSize = `${r2(n.w)}px ${r2(n.h)}px`;
      st.backgroundPosition = `${r2(4 - x * S)}px ${r2(4 - y * S)}px`;
      if (!n.clipped) { n.clipped = true; n.t.classList.add('k'); }
      st.color = '';
    } else {
      if (n.clipped) { n.clipped = false; n.t.classList.remove('k'); st.backgroundImage = ''; }
      st.color = rgba(color, a);
    }
    if (p.RichText && n.left !== a) { n.left = a; st.setProperty('--left', Math.round(a * 1000) / 1000); }
    let stroke = '';
    for (const s of m.strokes) if (s.p.Enabled && s.p.ApplyStrokeMode.n !== 'Border' && s.p.Transparency < 0.999) stroke = `${r2(s.p.Thickness * 2 * S)}px ${rgba(s.p.Color, (1 - s.p.Transparency) * a)}`;
    if (n.stroke !== stroke) { n.stroke = stroke; st.webkitTextStroke = stroke; }
    const sh = p.TextStrokeTransparency < 0.999 ? ['1px 0', '-1px 0', '0 1px', '0 -1px'].map((v) => `${v} 0 ${rgba(p.TextStrokeColor3, (1 - p.TextStrokeTransparency) * a)}`).join(',') : '';
    if (n.tshadow !== sh) { n.tshadow = sh; st.textShadow = sh; }
  }
  image(n) {
    const p = n.p, a = 1 - p.ImageTransparency;
    if (!p.Image || a <= 0.002) { if (n.i) n.i.style.display = 'none'; return; }
    const src = this.o.image ? this.o.image(p.Image) : null;
    if (!src) { if (n.i) n.i.style.display = 'none'; return; }
    if (!n.i) { n.i = make('i'); n.el.insertBefore(n.i, n.el.firstChild); if (n.radius) n.i.style.borderRadius = n.radius; }
    const st = n.i.style, g = live(mods(n).grad), fit = p.ScaleType.n === 'Fit' ? 'contain' : p.ScaleType.n === 'Crop' ? 'cover' : '100% 100%';
    st.display = '';
    if (src.mask) {
      if (n.src !== src.url) { st.webkitMaskImage = st.maskImage = `url(${src.url})`; n.src = src.url; }
      st.webkitMaskSize = st.maskSize = fit;
      st.background = g !== null ? gradient(g, n.w, n.h, p.ImageColor3, a) : rgba(p.ImageColor3, a);
      st.opacity = '';
    } else {
      if (n.src !== src.url) { st.maskImage = st.webkitMaskImage = ''; n.src = src.url; }
      st.background = `center / ${fit} no-repeat url("${src.url}")`;
      st.opacity = r2(a);
    }
  }
  scrollbar(n) {
    const p = n.p, S = n.S, max = Math.max(0, n.canH - n.lh);
    n.box.style.transform = `translate(${r2(-p.CanvasPosition.X * S)}px,${r2(-p.CanvasPosition.Y * S)}px)`;
    if (p.ScrollBarThickness <= 0 || p.ScrollBarImageTransparency >= 0.999 || max <= 0.5 || p.ScrollingDirection.n === 'X') { if (n.b) n.b.style.display = 'none'; return; }
    if (!n.b) { n.b = make('b'); n.el.append(n.b); }
    const st = n.b.style, th = p.ScrollBarThickness, len = Math.max(th * 2, (n.lh * n.lh) / n.canH);
    st.display = '';
    st.width = r2(th * S) + 'px';
    st.height = r2(len * S) + 'px';
    st.borderRadius = r2((th * S) / 2) + 'px';
    st.background = rgba(p.ScrollBarImageColor3, 1 - p.ScrollBarImageTransparency);
    st.transform = `translate(${r2((n.lw - th) * S)}px,${r2((n.lh - len) * S * Math.max(0, Math.min(1, p.CanvasPosition.Y / max)))}px)`;
  }
  scrolled(o) {
    ensure(o);
    if (o.needKids) layKids(o);
    const c = o.p.CanvasPosition, x = Math.max(0, Math.min(c.X, Math.max(0, o.canW - o.lw))), y = Math.max(0, Math.min(c.Y, Math.max(0, o.canH - o.lh)));
    if (x !== c.X || y !== c.Y) o.p.CanvasPosition = new Vector2(x, y);
    mark(o, SCR);
  }
  refont() {
    const walk = (n) => { if (n.c.text) { n.lay = null; n.mok = false; touch(n); mark(n, TXT); } for (const k of n.kids) if (k.kids) walk(k); };
    for (const g of this.guis) { walk(g); g.needKids = g.below = true; }
  }

  // ---------------------------------------------------------------- time

  // the menu's screen is the whole host, or the part of it that o.region() gives back
  resize(w, h) {
    const r = w ? { width: w, height: h } : { width: this.host.clientWidth, height: this.host.clientHeight };
    if (!r.width || !r.height) return;
    this.VW = r.width; this.VH = r.height;
    const q = this.o.region ? this.o.region(r.width, r.height) : null;
    if (q) {
      const st = this.layer.style;
      this.ox = q.x; this.oy = q.y;
      st.left = q.x + 'px'; st.top = q.y + 'px'; st.width = q.w + 'px'; st.height = q.h + 'px'; st.right = st.bottom = 'auto';
      this.layer.classList.add('open');
      r.width = q.w; r.height = q.h;
    }
    if (r.width === this.W && r.height === this.H) return;
    this.W = r.width; this.H = r.height;
    this.camera.p.ViewportSize = new Vector2(this.W, this.H);
    // whoever hears about it finds the new sizes everywhere
    this.layRoots();
    this.camera.changed('ViewportSize');
  }
  start() {
    if (this.running) return;
    this.running = true;
    let last = performance.now();
    const loop = (t) => {
      if (!this.running) return;
      this.raf = requestAnimationFrame(loop);
      const dt = Math.min(0.1, Math.max(0, (t - last) / 1000));
      last = t;
      if (dt > 0) { this.frame(dt * this.speed); if (this.world && this.world.draw) this.world.draw(this); if (this.o.onFrame) this.o.onFrame(dt); }
    };
    this.raf = requestAnimationFrame(loop);
  }
  stop() { this.running = false; cancelAnimationFrame(this.raf); this.letGo(); }
  // lets go of every key and finger, for when the page stops listening
  letGo() { for (const k of [...this.held]) if (k[0] === 'k') this.key(k.slice(1), false); for (const id of [...this.presses.keys()]) this.release(id, -1, -1, true); }
  frame(dt) {
    const vm = this.vm;
    vm.now += dt;
    if (this.world && this.world.update) this.world.update(dt, this);
    for (const t of this.tweens.slice()) t.step();
    this.run_.emit('PreRender', dt);
    this.run_.emit('RenderStepped', dt);
    this.run_.emit('Stepped', vm.now, dt);
    this.run_.emit('Heartbeat', dt);
    vm.step();
    this.glide(dt);
    this.layRoots();
    this.tellWatchers();
    this.layRoots();
    this.paint();
  }
  // runs the script; errors in it go to onError
  run(code, name = 'Script') {
    let main;
    const vm = this.vm;
    if (!vm.chunk) vm.chunk = name;
    try { main = vm.load(compile(code, { lines: true, guard: !!this.o.guard }).code); } catch (e) {
      if (e.line === undefined) throw e;
      if (this.o.onError) this.o.onError(`${name}:${e.line}: ${e.message}`, e);
      return false;
    }
    vm.spawn(main, [], name);
    return true;
  }
  // calls a function the script put into getgenv()
  call(name, ...args) {
    const f = this.vm.G.get(name);
    if (f === undefined) return false;
    this.vm.spawn(f, args.map((a) => (typeof a === 'string' ? toBytes(a) : a)), name);
    return true;
  }
  // the running library's own table
  get nyx() { return this.vm.G.get('__NYX_UI'); }
  destroy() {
    this.stop();
    this.unlisten();
    this.unfont();
    this.layer.remove();
    this.host.classList.remove('nyx-stage');
    this.guis.clear();
    this.vm.queue = [];
  }
  note(s) { if (this.o.onPrint) this.o.onPrint(s, 'info'); }

  // ---------------------------------------------------------------- input

  input(type, x, y, key) {
    const stage = this;
    return {
      $type: 'Instance', type, state: 'Begin', x, y, key: key || 'Unknown', z: 0, sig: new Map(),
      signal(n) { let s = this.sig.get(n); if (!s) { s = new Signal(stage.vm); this.sig.set(n, s); } return s; },
      become(state) { this.state = state; const s = this.sig.get('=UserInputState'), c = this.sig.get('Changed'); if (s) s.fire(); if (c) c.fire('UserInputState'); },
      $index(k) {
        switch (k) {
          case 'UserInputType': return E('UserInputType', this.type);
          case 'UserInputState': return E('UserInputState', this.state);
          case 'KeyCode': return E('KeyCode', this.key);
          case 'Position': return new Vector3(this.x, this.y, this.z);
          case 'Delta': return new Vector3(this.dx || 0, this.dy || 0, 0);
          case 'Changed': return this.signal('Changed');
          case 'GetPropertyChangedSignal': return (o, n) => o.signal('=' + n);
          case 'IsModifierKeyDown': return () => false;
          case 'IsA': return (o, n) => n === 'InputObject' || n === 'Instance';
          case 'ClassName': case 'Name': return 'InputObject';
        }
        return fail(`${k} is not a valid member of InputObject`);
      },
      $newindex(k) { fail(`${k} cannot be assigned to`); },
      $str: () => 'InputObject',
    };
  }
  // everything under a point, topmost first
  under(x, y) {
    const out = [];
    const go = (n, ox, oy) => {
      const p = n.p, l = ox + n.x, t = oy + n.y, inside = x >= l && x < l + n.w && y >= t && y < t + n.h;
      if (!inside && (p.ClipsDescendants || n.c.name === 'CanvasGroup')) return;
      const m = mods(n);
      if (m.k.length) {
        let kx = l, ky = t;
        if (n.c.name === 'ScrollingFrame') { kx -= p.CanvasPosition.X * n.S; ky -= p.CanvasPosition.Y * n.S; }
        for (const k of order(m.k)) if (shown(k) && k.p.Interactable) go(k, kx, ky);
      }
      if (inside && n.c.gui) out.push(n);
    };
    const list = (this.top || []).filter((g) => !g.off).sort((a, b) => (a.c.name === 'BillboardGui') - (b.c.name === 'BillboardGui') || (b.p.DisplayOrder || 0) - (a.p.DisplayOrder || 0) || b.id - a.id);
    for (const g of list) for (const k of order(mods(g).k)) if (shown(k) && k.p.Interactable) go(k, g.x, g.y);
    return out;
  }
  // whether something of the menu can be seen here, so the page below keeps its hands off
  solid(x, y) { return this.under(x, y).some((n) => n.p.Active || n.c.is.has('GuiButton') || n.c.name === 'TextBox' || n.c.name === 'ScrollingFrame' || (n.p.BackgroundTransparency < 0.6 && n.w < this.W * 0.98)); }
  hovering(list, x, y) {
    const old = this.hover;
    this.hover = list;
    for (const n of old) if (!list.includes(n) && !n.dead) { n.emit('MouseLeave', x, y); if (n.has('InputEnded') && !this.touch) { const i = this.input('MouseMovement', x, y); i.state = 'End'; n.emit('InputEnded', i); } }
    for (const n of list) if (!old.includes(n)) { n.emit('MouseEnter', x, y); if (n.has('InputBegan') && !this.touch) n.emit('InputBegan', this.input('MouseMovement', x, y)); }
  }
  point(e) { const r = this.host.getBoundingClientRect(); return [((e.clientX - r.left) * this.VW) / r.width - this.ox, ((e.clientY - r.top) * this.VH) / r.height - this.oy]; }
  press(id, x, y, button) {
    const type = this.touch ? 'Touch' : button === 2 ? 'MouseButton2' : button === 1 ? 'MouseButton3' : 'MouseButton1';
    const i = this.input(type, x, y), list = this.under(x, y);
    this.mouseAt = [x, y];
    if (this.focused && !list.includes(this.focused)) this.blur(this.focused);
    this.hovering(list, x, y);
    const pr = { i, x, y, list, button: null, scroll: null, moved: false, seen: [], t: performance.now(), vy: 0 };
    this.presses.set(id, pr);
    this.held.add(type);
    let used = false;
    for (const n of list) {
      if (n.dead) continue;
      pr.seen.push(n);
      if (n.c.is.has('GuiButton') || n.c.name === 'TextBox' || n.p.Active) used = true;
      if (n.c.is.has('GuiButton') && !pr.button) { pr.button = n; if (type === 'MouseButton2') n.emit('MouseButton2Down', x, y); else n.emit('MouseButton1Down', x, y); }
      n.emit('InputBegan', i, false);
      if (used) break;
    }
    if (this.touch) pr.scroll = list.find((n) => n.c.name === 'ScrollingFrame' && n.p.ScrollingEnabled && n.canH > n.lh + 0.5) || null;
    if (pr.scroll) { pr.from = pr.scroll.p.CanvasPosition.Y; pr.scroll.glide = null; }
    this.uis.emit('InputBegan', i, used);
    if (this.touch) this.uis.emit('TouchStarted', i, used);
    return used;
  }
  move(id, x, y) {
    const pr = this.presses.get(id);
    const [ox, oy] = this.mouseAt;
    this.mouseAt = [x, y];
    if (pr) {
      const dy = y - pr.i.y;
      pr.i.dx = x - pr.i.x; pr.i.dy = dy;
      pr.i.x = x; pr.i.y = y; pr.i.state = 'Change';
      if (pr.scroll && !pr.moved && Math.abs(y - pr.y) > 8 && Math.abs(y - pr.y) > Math.abs(x - pr.x)) { pr.moved = true; pr.button = null; pr.y0 = y; }
      if (pr.moved && pr.scroll) { const s = pr.scroll, to = pr.from + (pr.y0 - y) / s.S, now = performance.now(); pr.vy = 0.7 * pr.vy + (0.3 * -dy) / s.S / Math.max(0.004, (now - pr.t) / 1000); pr.t = now; s.$newindex('CanvasPosition', new Vector2(s.p.CanvasPosition.X, Math.max(0, Math.min(to, s.canH - s.lh)))); }
    }
    if (this.touch) {
      if (pr) { for (const n of pr.seen) if (!n.dead) n.emit('InputChanged', pr.i); this.uis.emit('InputChanged', pr.i, false); this.uis.emit('TouchMoved', pr.i, false); }
      return;
    }
    const list = this.under(x, y);
    this.hovering(list, x, y);
    const i = this.input('MouseMovement', x, y);
    i.state = 'Change'; i.dx = x - ox; i.dy = y - oy;
    for (const n of list) { if (n.has('InputChanged')) n.emit('InputChanged', i); n.emit('MouseMoved', x, y); }
    this.uis.emit('InputChanged', i, list.some((n) => n.p.Active));
    this.cursor(list);
  }
  release(id, x, y, cancelled) {
    const pr = this.presses.get(id);
    if (!pr) return;
    this.presses.delete(id);
    this.held.delete(pr.i.type);
    pr.i.x = x; pr.i.y = y;
    pr.i.become(cancelled ? 'Cancel' : 'End');
    const list = this.under(x, y);
    for (const n of pr.seen) if (!n.dead) n.emit('InputEnded', pr.i);
    this.uis.emit('InputEnded', pr.i, pr.seen.some((n) => n.p.Active));
    if (this.touch) this.uis.emit('TouchEnded', pr.i, false);
    const b = pr.button;
    if (b && !b.dead && !cancelled) {
      const right = pr.i.type === 'MouseButton2';
      b.emit(right ? 'MouseButton2Up' : 'MouseButton1Up', x, y);
      if (list.includes(b)) { if (right) b.emit('MouseButton2Click'); else { b.emit('MouseButton1Click'); b.emit('Activated', pr.i, 1); } }
    }
    const box = pr.seen.find((n) => n.c.name === 'TextBox');
    if (box && !box.dead && !pr.moved && !cancelled && box.p.TextEditable && this.focused !== box) this.focus(box);
    if (pr.moved && pr.scroll && Math.abs(pr.vy) > 60) pr.scroll.glide = { v: pr.vy };
    if (this.touch) this.hovering([], x, y);
  }
  wheel(dy, x, y) {
    const list = this.under(x, y);
    const i = this.input('MouseWheel', x, y);
    i.z = dy > 0 ? -1 : 1;
    i.state = 'Change';
    for (const n of list) n.emit(dy > 0 ? 'MouseWheelBackward' : 'MouseWheelForward', x, y);
    this.uis.emit('InputChanged', i, list.length > 0);
    for (const s of list) {
      if (s.c.name !== 'ScrollingFrame' || !s.p.ScrollingEnabled) continue;
      const max = s.canH - s.lh;
      if (max <= 0.5) continue;
      const now = s.glide && s.glide.to !== undefined ? s.glide.to : s.p.CanvasPosition.Y, to = Math.max(0, Math.min(max, now + dy / s.S));
      if (Math.abs(to - now) < 0.5) return false;
      s.glide = { to };
      this.gliding = this.gliding || new Set();
      this.gliding.add(s);
      return true;
    }
    return false;
  }
  glide(dt) {
    for (const pr of this.presses.values()) if (pr.scroll && pr.scroll.glide) pr.scroll.glide = null;
    for (const g of this.top || []) if (g.c.gui) break;
    if (!this.gliding) this.gliding = new Set();
    for (const s of this.gliding) {
      const g = s.glide;
      if (!g || s.dead) { this.gliding.delete(s); continue; }
      const y = s.p.CanvasPosition.Y;
      let to;
      if (g.to !== undefined) { to = y + (g.to - y) * (1 - Math.exp(-dt * 16)); if (Math.abs(g.to - to) < 0.3) { to = g.to; s.glide = null; } }
      else { to = y + g.v * dt; g.v *= Math.exp(-dt * 4.5); if (Math.abs(g.v) < 12) s.glide = null; }
      s.$newindex('CanvasPosition', new Vector2(s.p.CanvasPosition.X, Math.max(0, Math.min(to, Math.max(0, s.canH - s.lh)))));
    }
  }
  cursor(list) {
    let c = '';
    for (const n of list) {
      if (n.c.name === 'TextBox') { c = 'text'; break; }
      if (n.c.is.has('GuiButton')) { c = 'pointer'; break; }
      if (n.p.Active) break;
    }
    if (this.cur !== c) { this.cur = c; this.host.style.cursor = c; }
  }
  key(name, down) {
    const i = this.input('Keyboard', 0, 0, name);
    if (down) { if (this.held.has('k' + name)) return; this.held.add('k' + name); this.uis.emit('InputBegan', i, this.focused !== null); } else { this.held.delete('k' + name); i.state = 'End'; this.uis.emit('InputEnded', i, this.focused !== null); }
  }

  focus(o) {
    if (this.focused === o || o.dead) return;
    if (this.focused) this.blur(this.focused);
    this.focused = o;
    if (o.p.ClearTextOnFocus) o.$newindex('Text', '');
    const inp = document.createElement(o.p.MultiLine ? 'textarea' : 'input');
    inp.className = 'e';
    inp.spellcheck = false;
    inp.autocomplete = 'off';
    inp.setAttribute('aria-label', fromBytes(o.p.PlaceholderText || o.p.Name || 'Text'));
    inp.value = fromBytes(o.p.Text);
    o.input = inp;
    inp.addEventListener('input', () => { const v = toBytes(inp.value); if (o.p.Text !== v) o.$newindex('Text', v); if (o.p.Text !== v) inp.value = fromBytes(o.p.Text); });
    inp.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Enter' && !o.p.MultiLine) { e.preventDefault(); this.blur(o, true); } else if (e.key === 'Escape') this.blur(o); });
    inp.addEventListener('blur', () => { if (this.focused === o) this.blur(o); });
    if (o.el) { o.el.append(inp); this.dressInput(o); inp.focus({ preventScroll: true }); inp.setSelectionRange(inp.value.length, inp.value.length); }
    mark(o, TXT);
    this.uis.emit('TextBoxFocused', o);
    o.emit('Focused');
  }
  dressInput(o) {
    const p = o.p, m = mods(o), [pl, pt, pr, pb] = pads(m, o.lw, o.lh), st = o.input.style, b = text.faceOf(p.FontFace), S = o.S;
    st.padding = [pt, pr, pb, pl].map((v) => r2(v * S) + 'px').join(' ');
    st.font = `${b.weight} ${r2(p.TextSize * b.k * S)}px${p.MultiLine ? `/${r2(p.TextSize * p.LineHeight * S)}px` : ''} ${b.css}`;
    st.color = rgba(p.TextColor3, 1);
    st.textAlign = p.TextXAlignment.n.toLowerCase();
    st.opacity = r2(1 - p.TextTransparency);
    if (document.activeElement === o.input && toBytes(o.input.value) !== p.Text) o.input.value = fromBytes(p.Text);
    o.input.placeholder = fromBytes(p.PlaceholderText);
  }
  blur(o, enter) {
    if (!o || this.focused !== o) return;
    this.focused = null;
    const inp = o.input;
    o.input = null;
    if (inp) inp.remove();
    if (o.dead) return;
    mark(o, TXT);
    this.uis.emit('TextBoxFocusReleased', o);
    const i = this.input('Keyboard', 0, 0, enter ? 'Return' : 'Unknown');
    o.emit('FocusLost', !!enter, i);
  }

  listen() {
    const h = this.host, on = (t, n, f, o) => { t.addEventListener(n, f, o); this.offs.push(() => t.removeEventListener(n, f, o)); };
    this.offs = [];
    let inside = false;
    on(h, 'pointerdown', (e) => {
      if (e.target.closest('.e')) return;
      const [x, y] = this.point(e);
      this.active = true;
      const link = e.target.closest('a,button,input,textarea,select,[data-page]'), solid = this.solid(x, y);
      this.over = solid;
      if (link && !solid) { inside = true; return; }
      const used = this.press(e.pointerId, x, y, e.button) || solid;
      if (used) { try { h.setPointerCapture(e.pointerId); } catch { /* the pointer is already gone */ } }
      if (used && e.pointerType === 'mouse') { e.preventDefault(); if (document.activeElement && document.activeElement !== document.body && !h.contains(document.activeElement)) document.activeElement.blur(); }
      if (!used && this.o.onGround) this.o.onGround('down', x, y, e);
    });
    on(h, 'click', (e) => { if (this.over && !e.target.closest('.e')) { e.preventDefault(); e.stopPropagation(); } }, true);
    on(h, 'touchstart', (e) => { const t = e.changedTouches[0]; if (t && !(e.target.closest && e.target.closest('.e')) && this.solid(...this.point(t)) && e.cancelable) e.preventDefault(); }, { passive: false });
    on(h, 'pointermove', (e) => { inside = true; const [x, y] = this.point(e); this.move(e.pointerId, x, y); if (this.o.onGround) this.o.onGround('move', x, y, e); });
    on(h, 'pointerup', (e) => { const [x, y] = this.point(e); this.release(e.pointerId, x, y); if (this.o.onGround) this.o.onGround('up', x, y, e); });
    on(h, 'pointercancel', (e) => { const [x, y] = this.point(e); this.release(e.pointerId, x, y, true); if (this.o.onGround) this.o.onGround('cancel', x, y, e); });
    on(h, 'pointerleave', () => { inside = false; if (!this.presses.size) { this.mouseAt = [-1, -1]; this.hovering([], -1, -1); } });
    on(h, 'contextmenu', (e) => { if (this.under(...this.point(e)).length) e.preventDefault(); });
    on(h, 'wheel', (e) => {
      if (e.ctrlKey) return;
      if (this.o.pageScrolling && this.o.pageScrolling()) return;
      const dy = e.deltaMode === 1 ? e.deltaY * 32 : e.deltaY;
      if (this.wheel(dy, ...this.point(e))) e.preventDefault();
    }, { passive: false });
    on(document, 'pointerdown', (e) => { if (!h.contains(e.target)) { this.active = false; if (this.focused) this.blur(this.focused); } }, true);
    const code = (e) => KEYS[e.code] || (/^Key[A-Z]$/.test(e.code) ? e.code[3] : /^Digit\d$/.test(e.code) ? DIGITS[e.code[5]] : /^F\d+$/.test(e.code) ? e.code : null);
    on(window, 'keydown', (e) => {
      if (!(this.active || inside) || !this.running || (e.target.closest && e.target.closest('input,textarea,[contenteditable]') && !this.host.contains(e.target))) return;
      const k = code(e);
      if (!k || e.metaKey) return;
      if (e.repeat) { if (this.o.grab && this.o.grab(k) && !this.focused) e.preventDefault(); return; }
      this.asked = false;
      this.key(k, true);
      // somebody looked for a held Ctrl, so the menu has a combo with this key: then it isn't the browser's
      if (((this.o.grab && this.o.grab(k)) || (e.ctrlKey && this.asked)) && !this.focused) e.preventDefault();
    });
    on(window, 'keyup', (e) => { const k = code(e); if (k && this.held.has('k' + k)) this.key(k, false); });
    on(window, 'blur', () => { for (const k of [...this.held]) if (k[0] === 'k') this.key(k.slice(1), false); });
    if (typeof ResizeObserver !== 'undefined' && !this.o.fixed) { const ro = new ResizeObserver(() => this.resize()); ro.observe(h); this.offs.push(() => ro.disconnect()); }
  }
  unlisten() { for (const f of this.offs) f(); }
}
const order = (list) => list.map((k, i) => [k, i]).sort((a, b) => b[0].p.ZIndex - a[0].p.ZIndex || b[1] - a[1]).map((x) => x[0]);
const DIGITS = ['Zero', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'];
const KEYS = {
  ShiftRight: 'RightShift', ShiftLeft: 'LeftShift', ControlLeft: 'LeftControl', ControlRight: 'RightControl', AltLeft: 'LeftAlt', AltRight: 'RightAlt', Enter: 'Return', NumpadEnter: 'KeypadEnter', Escape: 'Escape', Space: 'Space', Backspace: 'Backspace', Tab: 'Tab', Delete: 'Delete', Insert: 'Insert', Home: 'Home', End: 'End', PageUp: 'PageUp', PageDown: 'PageDown', ArrowUp: 'Up', ArrowDown: 'Down', ArrowLeft: 'Left', ArrowRight: 'Right',
  Minus: 'Minus', Equal: 'Equals', BracketLeft: 'LeftBracket', BracketRight: 'RightBracket', Backslash: 'BackSlash', Semicolon: 'Semicolon', Quote: 'Quote', Backquote: 'Backquote', Comma: 'Comma', Period: 'Period', Slash: 'Slash', CapsLock: 'CapsLock',
};

import { fontFromEnum } from './types.js';
const fontFace = (e) => fontFromEnum(e);

// the text HttpGet gives back for the library's address; loadstring turns it into the real thing
const LIBRARY = '--[[ Nyx_Library.lua ]]';
// the menu's words in another language are files next to this page
const words = function* (vm, code) {
  let got = null, bad = false;
  fetch(new URL(`lang/${code}.json`, import.meta.url)).then((r) => (r.ok ? r.text() : Promise.reject(r.status))).then((t) => { got = t; }, () => { bad = true; });
  while (got === null && !bad) { vm.later(vm.now, vm.cur); yield []; }
  return bad ? fail('HTTP 404 (Not Found)') : toBytes(got);
};
const spoken = (typeof navigator === 'object' && navigator.language || 'en-us').toLowerCase();

// ---------------------------------------------------------------- services

def('DataModel', 'Instance', { PlaceId: 1, GameId: 1, JobId: 'browser', PlaceVersion: 1 }, {
  make: false, events: ['Loaded'],
  methods: {
    GetService: (o, n) => o.stage.services.get(n) || fail(`'${tostr(n)}' is not a valid Service name`), FindService: (o, n) => o.stage.services.get(n), IsLoaded: () => true, BindToClose: () => undefined,
    HttpGet: (o, url) => (/Nyx_Library\.lua/i.test(url) || (o.stage.o.home && String(url).startsWith(o.stage.o.home)) ? LIBRARY : /\/nyx-ui\/lang\/[a-z]+\.json/.test(url) ? words(o.stage.vm, /lang\/([a-z]+)/.exec(url)[1]) : fail('HttpGet only knows the address of Nyx on this page')),
  },
});
classes.get('DataModel').methods.HttpGetAsync = classes.get('DataModel').methods.HttpGet;
def('LocalizationService', 'Instance', { RobloxLocaleId: spoken, SystemLocaleId: spoken }, { make: false });
def('Players', 'Instance', { LocalPlayer: nil('Instance'), MaxPlayers: 12 }, {
  make: false, events: ['PlayerAdded', 'PlayerRemoving'],
  methods: {
    GetPlayers: (o) => table(o.kids.filter((k) => k.c.name === 'Player')), GetPlayerFromCharacter: (o, m) => o.kids.find((k) => k.p.Character === m), GetPlayerByUserId: (o, id) => o.kids.find((k) => k.p.UserId === id),
    GetUserThumbnailAsync: (o, id) => [`rbxthumb://type=AvatarHeadShot&id=${id}&w=150&h=150`, true], GetNameFromUserIdAsync: (o, id) => { const p = o.kids.find((k) => k.p.UserId === id); return p ? p.p.Name : 'someone'; },
  },
});
def('Lighting', 'Instance', { Brightness: 1.2, ClockTime: 0, FogEnd: 420, FogStart: 60, FogColor: new Color3(0.05, 0.06, 0.12), GlobalShadows: true, Ambient: new Color3(0.08, 0.08, 0.14), OutdoorAmbient: new Color3(0.08, 0.08, 0.14), ExposureCompensation: 0, TimeOfDay: '00:00:00' }, { make: false });
def('RunService', 'Instance', {}, { make: false, events: ['Heartbeat', 'RenderStepped', 'Stepped', 'PreRender', 'PreSimulation', 'PostSimulation', 'PreAnimation'], methods: { IsClient: () => true, IsServer: () => false, IsStudio: () => false, IsRunning: () => true, IsEdit: () => false, BindToRenderStep: (o, n, p, f) => { (o.steps || (o.steps = new Map())).set(n, o.signal('RenderStepped').connect(f)); }, UnbindFromRenderStep: (o, n) => { const c = o.steps && o.steps.get(n); if (c) c.off(); } } });
def('UserInputService', 'Instance', { TouchEnabled: false, KeyboardEnabled: true, MouseEnabled: true, GamepadEnabled: false, VREnabled: false, MouseIconEnabled: true, MouseBehavior: E('MouseBehavior', 'Default'), OnScreenKeyboardVisible: false, ModalEnabled: false }, {
  make: false, events: ['InputBegan', 'InputChanged', 'InputEnded', 'TextBoxFocused', 'TextBoxFocusReleased', 'TouchStarted', 'TouchMoved', 'TouchEnded', 'TouchTap', 'JumpRequest', 'WindowFocused', 'WindowFocusReleased', 'LastInputTypeChanged'],
  methods: {
    GetFocusedTextBox: (o) => o.stage.focused || undefined, GetMouseLocation: (o) => new Vector2(o.stage.mouseAt[0], o.stage.mouseAt[1]), GetPlatform: () => E('Platform', 'Windows'), GetLastInputType: (o) => E('UserInputType', o.stage.touch ? 'Touch' : 'MouseMovement'),
    IsMouseButtonPressed: (o, b) => o.stage.held.has(b.n), IsKeyDown: (o, k) => { if (/Control/.test(k.n)) o.stage.asked = true; return o.stage.held.has('k' + k.n); }, GetKeysPressed: () => table([]), GetStringForKeyCode: (o, k) => k.n, IsGamepadButtonDown: () => false,
  },
});
def('TextService', 'Instance', {}, {
  make: false,
  methods: {
    GetTextSize: (o, s, size, f, box) => { const l = text.layout({ text: fromBytes(tostr(s)), rich: false, font: isEnum(f) ? fontFromEnum(f) : f, size, lh: 1, wrap: box && box.X < 1e5 ? box.X : -1 }); return new Vector2(Math.ceil(l.w), Math.ceil(l.h)); },
    GetTextBoundsAsync: (o, q) => { const p = q.p, l = text.layout({ text: fromBytes(p.Text), rich: p.RichText, font: p.Font, size: p.Size, lh: 1, wrap: p.Width > 0 && p.Width < 1e5 ? p.Width : -1 }); return new Vector2(Math.ceil(l.w), Math.ceil(l.h)); },
  },
});
const toJS = (v) => {
  if (typeof v === 'string') return fromBytes(v);
  if (v instanceof LuaTable) {
    if (v.a.length && (v.h === null || v.h.size === 0)) return v.a.map((x) => (x === undefined ? null : toJS(x)));
    const o = {};
    v.a.forEach((x, i) => { if (x !== undefined) o[i + 1] = toJS(x); });
    if (v.h) for (const [k, x] of v.h) o[fromBytes(tostr(k))] = toJS(x);
    return v.a.length || (v.h && v.h.size) ? o : [];
  }
  return typeof v === 'number' || typeof v === 'boolean' ? v : v === undefined ? null : fail(`Can't convert to JSON`);
};
const toLua = (v) => (typeof v === 'string' ? toBytes(v) : v === null ? undefined : Array.isArray(v) ? table(v.map(toLua)) : typeof v === 'object' ? fromObject(Object.fromEntries(Object.entries(v).map(([k, x]) => [toBytes(k), toLua(x)]))) : v);
def('HttpService', 'Instance', { HttpEnabled: false }, {
  make: false,
  methods: {
    JSONEncode: (o, v) => toBytes(JSON.stringify(toJS(v))), JSONDecode: (o, s) => { try { return toLua(JSON.parse(fromBytes(s))); } catch { return fail("Can't parse JSON"); } }, UrlEncode: (o, s) => encodeURIComponent(fromBytes(s)),
    GenerateGUID: (o, b) => { const h = () => Math.floor(Math.random() * 65536).toString(16).padStart(4, '0').toUpperCase(), g = `${h()}${h()}-${h()}-${h()}-${h()}-${h()}${h()}${h()}`; return b === false ? g : `{${g}}`; },
  },
});
for (const n of ['CoreGui', 'StarterGui', 'ReplicatedStorage', 'Teams', 'TeleportService', 'SoundService', 'ContextActionService']) def(n, 'Instance', {}, { make: false, methods: { SetCore: () => undefined, GetTeams: () => table([]) } });
// the browser's own wish for less movement counts like Roblox's
const still = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
def('GuiService', 'Instance', { MenuIsOpen: false, ReducedMotionEnabled: still, PreferredTransparency: 1, PreferredTextSize: E('PreferredTextSize', 'Medium') }, { make: false, events: ['MenuOpened', 'MenuClosed'], methods: { GetGuiInset: () => [new Vector2(0, 0), new Vector2(0, 0)], IsTenFootInterface: () => false } });
def('MarketplaceService', 'Instance', {}, { make: false, methods: { GetProductInfo: (o) => fromObject({ Name: o.stage.o.place || 'Nyx Island', Description: '' }), UserOwnsGamePassAsync: () => false, PromptGamePassPurchase: () => undefined } });
def('RbxAnalyticsService', 'Instance', {}, { make: false, methods: { GetClientId: () => 'BROWSER0-0000-4000-8000-000000000001' } });
const pingItem = (stage) => ({ $type: 'Instance', $index: (k) => (k === 'GetValue' ? () => stage.ping + Math.sin(stage.vm.now * 0.7) * 3 : k === 'GetValueString' ? () => `${stage.ping} ms` : undefined) });
def('Stats', 'Instance', {}, { make: false, read: { Network: (o) => fromObject({ ServerStatsItem: fromObject({ 'Data Ping': pingItem(o.stage) }) }) }, methods: { GetTotalMemoryUsageMb: () => 640 } });

// ---------------------------------------------------------------- tweens

const EASE = {
  Linear: (t) => t, Sine: (t) => 1 - Math.cos((t * Math.PI) / 2), Quad: (t) => t ** 2, Cubic: (t) => t ** 3, Quart: (t) => t ** 4, Quint: (t) => t ** 5, Exponential: (t) => (t === 0 ? 0 : 2 ** (10 * t - 10)), Circular: (t) => 1 - Math.sqrt(1 - t * t), Back: (t) => 2.70158 * t ** 3 - 1.70158 * t ** 2,
  Elastic: (t) => (t === 0 || t === 1 ? t : -(2 ** (10 * t - 10)) * Math.sin(((t * 10 - 10.75) * 2 * Math.PI) / 3)),
  Bounce: (t) => { let u = 1 - t, v; if (u < 1 / 2.75) v = 7.5625 * u * u; else if (u < 2 / 2.75) { u -= 1.5 / 2.75; v = 7.5625 * u * u + 0.75; } else if (u < 2.5 / 2.75) { u -= 2.25 / 2.75; v = 7.5625 * u * u + 0.9375; } else { u -= 2.625 / 2.75; v = 7.5625 * u * u + 0.984375; } return 1 - v; },
};
const ease = (s, d, t) => { const f = EASE[s] || EASE.Quad; return d === 'In' ? f(t) : d === 'InOut' ? (t < 0.5 ? f(t * 2) / 2 : 1 - f((1 - t) * 2) / 2) : 1 - f(1 - t); };
const mix = (a, b, t) => {
  if (typeof a === 'number' && typeof b === 'number') return a + (b - a) * t;
  if (a instanceof Color3) return Color3.lerp(a, b, t);
  if (a instanceof UDim2) return UDim2.lerp(a, b, t);
  if (a instanceof UDim) return new UDim(a.Scale + (b.Scale - a.Scale) * t, a.Offset + (b.Offset - a.Offset) * t);
  if (a instanceof Vector2) return new Vector2(a.X + (b.X - a.X) * t, a.Y + (b.Y - a.Y) * t);
  if (a instanceof Vector3) return new Vector3(a.X + (b.X - a.X) * t, a.Y + (b.Y - a.Y) * t, a.Z + (b.Z - a.Z) * t);
  if (a instanceof CFrame) return new CFrame(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t, a.z + (b.z - a.z) * t, t < 0.5 ? a.r : b.r);
  return t >= 1 ? b : a;
};
class Tween {
  constructor(stage, inst, info, goal) { this.stage = stage; this.inst = inst; this.info = info; this.goal = [...(goal.h || [])]; this.state = 'Begin'; this.done = new Signal(stage.vm); }
  get $type() { return 'Instance'; }
  play() { this.t0 = this.stage.vm.now; this.from = this.goal.map(([k]) => this.inst.$index(k)); this.state = 'Playing'; this.inst.tw = this.inst.tw || {}; for (const [k] of this.goal) this.inst.tw[k] = this; if (!this.stage.tweens.includes(this)) this.stage.tweens.push(this); }
  halt(state) { const i = this.stage.tweens.indexOf(this); if (i >= 0) this.stage.tweens.splice(i, 1); this.state = state; if (state !== 'Paused') this.done.fire(E('PlaybackState', state)); }
  step() {
    const { Time: d, EasingStyle: s, EasingDirection: dir, RepeatCount: n, Reverses: rev, DelayTime: wait } = this.info.f;
    const t = this.stage.vm.now - this.t0 - wait, cycle = d * (rev ? 2 : 1);
    if (t < 0) return;
    const end = n >= 0 && t >= cycle * (n + 1);
    let a = end ? (rev ? 0 : 1) : d > 0 ? Math.min(1, (t % cycle) / d) : 1;
    if (!end && rev && t % cycle > d) a = 1 - Math.min(1, ((t % cycle) - d) / d);
    const e = ease(s.n, dir.n, a);
    if (this.inst.dead) { this.halt('Cancelled'); return; }
    this.goal.forEach(([k, v], i) => { if (this.inst.tw[k] === this) this.inst.$newindex(k, mix(this.from[i], v, e)); });
    if (end) this.halt('Completed');
  }
  $index(k) {
    switch (k) {
      case 'Play': return (o) => o.play();
      case 'Cancel': return (o) => o.halt('Cancelled');
      case 'Pause': return (o) => o.halt('Paused');
      case 'Destroy': return (o) => o.halt('Cancelled');
      case 'Completed': return this.done;
      case 'PlaybackState': return E('PlaybackState', this.state);
      case 'Instance': return this.inst;
      case 'TweenInfo': return this.info;
      case 'IsA': return (o, n) => n === 'Tween' || n === 'Instance';
    }
    return fail(`${k} is not a valid member of Tween`);
  }
  $newindex(k) { fail(`${k} cannot be assigned to`); }
}
def('TweenService', 'Instance', {}, { make: false, methods: { Create: (o, inst, info, goal) => { if (!(inst instanceof Instance)) fail(`Unable to cast value to Object`); for (const [k] of goal.h || []) if (!inst.c.props[k]) fail(`TweenService:Create no property named '${k}' for object '${inst.p.Name}'`); return new Tween(o.stage, inst, info, goal); }, GetValue: (o, a, s, d) => ease(s.n, d.n, a) } });

export { mods, LuaError, sync, Thread, luaTypeof };
