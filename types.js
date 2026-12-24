// Roblox's value types: colours, sizes, vectors, sequences, enums and fonts.
import { fail, LuaTable, argnum, luaTypeof, table } from './luau.js';

const fmt = (n) => String(Number.isInteger(n) ? n : Number(n.toFixed(6)));
const num = (v, d = 0) => (v === undefined ? d : typeof v === 'number' ? v : argnum(v, 1, 'new'));
const member = (o, k) => fail(`${k} is not a valid member of ${o.$type}`);
const readonly = (o, k) => fail(`${k} cannot be assigned to`);

class Value {
  $index(k) { const v = this.constructor.read(this, k); return v === undefined ? member(this, k) : v; }
  $newindex(k) { readonly(this, k); }
}

export class Color3 extends Value {
  constructor(r, g, b) { super(); this.R = r; this.G = g; this.B = b; }
  get $type() { return 'Color3'; }
  static read(o, k) {
    switch (k) {
      case 'R': case 'r': return o.R;
      case 'G': case 'g': return o.G;
      case 'B': case 'b': return o.B;
      case 'Lerp': return Color3.lerp;
      case 'ToHSV': return Color3.hsv;
      case 'ToHex': return Color3.hex;
    }
  }
  static lerp(a, b, t) { return new Color3(a.R + (b.R - a.R) * t, a.G + (b.G - a.G) * t, a.B + (b.B - a.B) * t); }
  static hsv({ R, G, B }) {
    const mx = Math.max(R, G, B), d = mx - Math.min(R, G, B);
    let h = 0;
    if (d > 0) h = (mx === R ? ((G - B) / d + 6) % 6 : mx === G ? (B - R) / d + 2 : (R - G) / d + 4) / 6;
    return [h, mx === 0 ? 0 : d / mx, mx];
  }
  static hex(c) { return [c.R, c.G, c.B].map((v) => Math.round(Math.max(0, Math.min(1, v)) * 255).toString(16).padStart(2, '0')).join(''); }
  static fromHSV(h, s, v) {
    const i = Math.floor(h * 6), f = h * 6 - i, p = v * (1 - s), q = v * (1 - f * s), t = v * (1 - (1 - f) * s);
    return new Color3(...[[v, t, p], [q, v, p], [p, v, t], [p, q, v], [t, p, v], [v, p, q]][((i % 6) + 6) % 6]);
  }
  static fromHex(s) {
    let h = String(s).replace(/^#/, '');
    if (h.length === 3) h = [...h].map((c) => c + c).join('');
    if (!/^[0-9a-f]{6}$/i.test(h)) fail('Unable to convert characters to hex value');
    const n = parseInt(h, 16);
    return new Color3((n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255);
  }
  $eq(o) { return this.R === o.R && this.G === o.G && this.B === o.B; }
  $str() { return `${fmt(this.R)}, ${fmt(this.G)}, ${fmt(this.B)}`; }
}

export class UDim extends Value {
  constructor(s, o) { super(); this.Scale = s; this.Offset = o; }
  get $type() { return 'UDim'; }
  static read(o, k) { return k === 'Scale' ? o.Scale : k === 'Offset' ? o.Offset : undefined; }
  $eq(o) { return this.Scale === o.Scale && this.Offset === o.Offset; }
  $add(a, b) { return new UDim(a.Scale + b.Scale, a.Offset + b.Offset); }
  $sub(a, b) { return new UDim(a.Scale - b.Scale, a.Offset - b.Offset); }
  $str() { return `${fmt(this.Scale)}, ${fmt(this.Offset)}`; }
}

export class UDim2 extends Value {
  constructor(xs, xo, ys, yo) { super(); this.xs = xs; this.xo = xo; this.ys = ys; this.yo = yo; }
  get $type() { return 'UDim2'; }
  static read(o, k) {
    switch (k) {
      case 'X': case 'Width': return new UDim(o.xs, o.xo);
      case 'Y': case 'Height': return new UDim(o.ys, o.yo);
      case 'Lerp': return UDim2.lerp;
    }
  }
  static lerp(a, b, t) { return new UDim2(a.xs + (b.xs - a.xs) * t, a.xo + (b.xo - a.xo) * t, a.ys + (b.ys - a.ys) * t, a.yo + (b.yo - a.yo) * t); }
  $eq(o) { return this.xs === o.xs && this.xo === o.xo && this.ys === o.ys && this.yo === o.yo; }
  $add(a, b) { return new UDim2(a.xs + b.xs, a.xo + b.xo, a.ys + b.ys, a.yo + b.yo); }
  $sub(a, b) { return new UDim2(a.xs - b.xs, a.xo - b.xo, a.ys - b.ys, a.yo - b.yo); }
  $unm() { return new UDim2(-this.xs, -this.xo, -this.ys, -this.yo); }
  $str() { return `{${fmt(this.xs)}, ${fmt(this.xo)}}, {${fmt(this.ys)}, ${fmt(this.yo)}}`; }
}

export class Vector2 extends Value {
  constructor(x, y) { super(); this.X = x; this.Y = y; }
  get $type() { return 'Vector2'; }
  static read(o, k) {
    switch (k) {
      case 'X': case 'x': return o.X;
      case 'Y': case 'y': return o.Y;
      case 'Magnitude': case 'magnitude': return Math.hypot(o.X, o.Y);
      case 'Unit': { const m = Math.hypot(o.X, o.Y); return new Vector2(o.X / m, o.Y / m); }
      case 'Lerp': return (a, b, t) => new Vector2(a.X + (b.X - a.X) * t, a.Y + (b.Y - a.Y) * t);
      case 'Dot': return (a, b) => a.X * b.X + a.Y * b.Y;
      case 'Cross': return (a, b) => a.X * b.Y - a.Y * b.X;
      case 'Max': return (a, b) => new Vector2(Math.max(a.X, b.X), Math.max(a.Y, b.Y));
      case 'Min': return (a, b) => new Vector2(Math.min(a.X, b.X), Math.min(a.Y, b.Y));
      case 'Floor': return (a) => new Vector2(Math.floor(a.X), Math.floor(a.Y));
      case 'Abs': return (a) => new Vector2(Math.abs(a.X), Math.abs(a.Y));
    }
  }
  $eq(o) { return this.X === o.X && this.Y === o.Y; }
  $add(a, b) { return new Vector2(a.X + b.X, a.Y + b.Y); }
  $sub(a, b) { return new Vector2(a.X - b.X, a.Y - b.Y); }
  $mul(a, b) { return typeof a === 'number' ? new Vector2(a * b.X, a * b.Y) : typeof b === 'number' ? new Vector2(a.X * b, a.Y * b) : new Vector2(a.X * b.X, a.Y * b.Y); }
  $div(a, b) { return typeof b === 'number' ? new Vector2(a.X / b, a.Y / b) : typeof a === 'number' ? new Vector2(a / b.X, a / b.Y) : new Vector2(a.X / b.X, a.Y / b.Y); }
  $unm() { return new Vector2(-this.X, -this.Y); }
  $str() { return `${fmt(this.X)}, ${fmt(this.Y)}`; }
}

export class Vector3 extends Value {
  constructor(x, y, z) { super(); this.X = x; this.Y = y; this.Z = z; }
  get $type() { return 'Vector3'; }
  static read(o, k) {
    switch (k) {
      case 'X': case 'x': return o.X;
      case 'Y': case 'y': return o.Y;
      case 'Z': case 'z': return o.Z;
      case 'Magnitude': case 'magnitude': return Math.hypot(o.X, o.Y, o.Z);
      case 'Unit': { const m = Math.hypot(o.X, o.Y, o.Z); return new Vector3(o.X / m, o.Y / m, o.Z / m); }
      case 'Lerp': return (a, b, t) => new Vector3(a.X + (b.X - a.X) * t, a.Y + (b.Y - a.Y) * t, a.Z + (b.Z - a.Z) * t);
      case 'Dot': return (a, b) => a.X * b.X + a.Y * b.Y + a.Z * b.Z;
      case 'Cross': return (a, b) => new Vector3(a.Y * b.Z - a.Z * b.Y, a.Z * b.X - a.X * b.Z, a.X * b.Y - a.Y * b.X);
    }
  }
  $eq(o) { return this.X === o.X && this.Y === o.Y && this.Z === o.Z; }
  $add(a, b) { return new Vector3(a.X + b.X, a.Y + b.Y, a.Z + b.Z); }
  $sub(a, b) { return new Vector3(a.X - b.X, a.Y - b.Y, a.Z - b.Z); }
  $mul(a, b) { return typeof a === 'number' ? new Vector3(a * b.X, a * b.Y, a * b.Z) : typeof b === 'number' ? new Vector3(a.X * b, a.Y * b, a.Z * b) : new Vector3(a.X * b.X, a.Y * b.Y, a.Z * b.Z); }
  $div(a, b) { return typeof b === 'number' ? new Vector3(a.X / b, a.Y / b, a.Z / b) : new Vector3(a.X / b.X, a.Y / b.Y, a.Z / b.Z); }
  $unm() { return new Vector3(-this.X, -this.Y, -this.Z); }
  $str() { return `${fmt(this.X)}, ${fmt(this.Y)}, ${fmt(this.Z)}`; }
}

const I3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];
export class CFrame extends Value {
  constructor(x = 0, y = 0, z = 0, r = I3) { super(); this.x = x; this.y = y; this.z = z; this.r = r; }
  get $type() { return 'CFrame'; }
  static read(o, k) {
    const r = o.r;
    switch (k) {
      case 'X': return o.x;
      case 'Y': return o.y;
      case 'Z': return o.z;
      case 'Position': case 'p': return new Vector3(o.x, o.y, o.z);
      case 'Rotation': return new CFrame(0, 0, 0, r);
      case 'RightVector': return new Vector3(r[0], r[3], r[6]);
      case 'UpVector': return new Vector3(r[1], r[4], r[7]);
      case 'LookVector': return new Vector3(-r[2], -r[5], -r[8]);
      case 'Inverse': return (c) => c.inverse();
      case 'PointToObjectSpace': return (c, v) => c.inverse().apply(v);
      case 'PointToWorldSpace': return (c, v) => c.apply(v);
      case 'ToObjectSpace': return (c, d) => c.inverse().times(d);
      case 'ToWorldSpace': return (c, d) => c.times(d);
      case 'Lerp': return (a, b, t) => new CFrame(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t, a.z + (b.z - a.z) * t, t < 0.5 ? a.r : b.r);
      case 'GetComponents': case 'components': return (c) => [c.x, c.y, c.z, ...c.r];
    }
  }
  apply(v) { const r = this.r; return new Vector3(r[0] * v.X + r[1] * v.Y + r[2] * v.Z + this.x, r[3] * v.X + r[4] * v.Y + r[5] * v.Z + this.y, r[6] * v.X + r[7] * v.Y + r[8] * v.Z + this.z); }
  times(o) {
    const a = this.r, b = o.r, m = [];
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) m.push(a[i * 3] * b[j] + a[i * 3 + 1] * b[3 + j] + a[i * 3 + 2] * b[6 + j]);
    const p = this.apply(new Vector3(o.x, o.y, o.z));
    return new CFrame(p.X, p.Y, p.Z, m);
  }
  inverse() {
    const r = this.r, t = [r[0], r[3], r[6], r[1], r[4], r[7], r[2], r[5], r[8]];
    return new CFrame(-(t[0] * this.x + t[1] * this.y + t[2] * this.z), -(t[3] * this.x + t[4] * this.y + t[5] * this.z), -(t[6] * this.x + t[7] * this.y + t[8] * this.z), t);
  }
  static angles(x, y, z) {
    const [a, b, c, d, e, f] = [Math.cos(x), Math.sin(x), Math.cos(y), Math.sin(y), Math.cos(z), Math.sin(z)];
    return new CFrame(0, 0, 0, [c * e, -c * f, d, a * f + b * d * e, a * e - b * d * f, -b * c, b * f - a * d * e, b * e + a * d * f, a * c]);
  }
  static look(p, at) {
    let z = [p.X - at.X, p.Y - at.Y, p.Z - at.Z];
    const m = Math.hypot(...z) || 1;
    z = z.map((v) => v / m);
    let x = [z[2], 0, -z[0]];
    const n = Math.hypot(...x) || 1;
    x = x.map((v) => v / n);
    const y = [z[1] * x[2] - z[2] * x[1], z[2] * x[0] - z[0] * x[2], z[0] * x[1] - z[1] * x[0]];
    return new CFrame(p.X, p.Y, p.Z, [x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]]);
  }
  $eq(o) { return this.x === o.x && this.y === o.y && this.z === o.z && this.r.every((v, i) => v === o.r[i]); }
  $mul(a, b) { return b instanceof Vector3 ? a.apply(b) : a.times(b); }
  $add(a, b) { return new CFrame(a.x + b.X, a.y + b.Y, a.z + b.Z, a.r); }
  $sub(a, b) { return new CFrame(a.x - b.X, a.y - b.Y, a.z - b.Z, a.r); }
  $str() { return [this.x, this.y, this.z, ...this.r].map(fmt).join(', '); }
}

// plain records such as TweenInfo or a sequence's keypoints
class Record extends Value {
  constructor(type, fields) { super(); this.t = type; this.f = fields; Object.assign(this, fields); }
  get $type() { return this.t; }
  static read(o, k) { return Object.hasOwn(o.f, k) ? o.f[k] : undefined; }
  $index(k) { if (Object.hasOwn(this.f, k)) return this.f[k]; return member(this, k); }
  $eq(o) {
    for (const k in this.f) {
      const a = this.f[k], b = o.f[k];
      if (a === b) continue;
      if (a instanceof LuaTable && b instanceof LuaTable && a.a.length === b.a.length && a.a.every((x, i) => x === b.a[i] || (x.$eq && x.$eq(b.a[i])))) continue;
      if (a && b && a.$eq && a.$type === b.$type && a.$eq(b)) continue;
      return false;
    }
    return true;
  }
  $str() { return Object.values(this.f).map((v) => (typeof v === 'number' ? fmt(v) : v && v.$str ? v.$str() : '')).join(' '); }
}
const record = (t, f) => new Record(t, f);

function sequence(type, kind, isValue, a, b) {
  let kps;
  if (a instanceof LuaTable) kps = a.a.slice();
  else if (isValue(a)) kps = [record(kind, { Time: 0, Value: a, Envelope: 0 }), record(kind, { Time: 1, Value: b === undefined ? a : b, Envelope: 0 })];
  else fail(`${type}.new: expected a value or a table of keypoints, got ${luaTypeof(a)}`);
  if (kps.length < 2) fail(`${type}: requires at least 2 keypoints`);
  if (kps[0].Time !== 0) fail(`${type}: first keypoint must be at time 0`);
  if (kps[kps.length - 1].Time !== 1) fail(`${type}: last keypoint must be at time 1`);
  for (let i = 1; i < kps.length; i++) if (kps[i].Time < kps[i - 1].Time) fail(`${type}: all keypoints must be ordered by time`);
  if (kps.length > 20) fail(`${type}: too many keypoints`);
  return record(type, { Keypoints: table(kps) });
}

// ---------------------------------------------------------------- enums

class EnumItem extends Value {
  constructor(type, name, value) { super(); this.e = type; this.n = name; this.v = value; }
  get $type() { return 'EnumItem'; }
  $index(k) {
    if (k === 'Name') return this.n;
    if (k === 'Value') return this.v;
    if (k === 'EnumType') return this.e;
    if (k === 'IsA') return (o, n) => n === this.e.n;
    return member(this, k);
  }
  $str() { return `Enum.${this.e.n}.${this.n}`; }
}
class EnumType extends Value {
  constructor(name, items) {
    super();
    this.n = name;
    this.items = new Map();
    this.strict = !!items;
    (items || []).forEach((it, i) => { const [n, v] = Array.isArray(it) ? it : [it, i]; this.items.set(n, new EnumItem(this, n, v)); });
  }
  get $type() { return 'Enum'; }
  get(n) {
    let it = this.items.get(n);
    if (!it && !this.strict) { it = new EnumItem(this, n, this.items.size); this.items.set(n, it); }
    return it;
  }
  $index(k) {
    if (k === 'GetEnumItems') return () => table([...this.items.values()]);
    if (k === 'FromName') return (o, n) => this.items.get(n);
    if (k === 'FromValue') return (o, v) => [...this.items.values()].find((i) => i.v === v);
    const it = typeof k === 'string' ? this.get(k) : undefined;
    return it || fail(`${k} is not a valid member of "Enum.${this.n}"`);
  }
  $str() { return this.n; }
}
const letters = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'];
const keys = [['Unknown', 0], ['Backspace', 8], ['Tab', 9], ['Clear', 12], ['Return', 13], ['Pause', 19], ['Escape', 27], ['Space', 32], ['Quote', 39], ['Comma', 44], ['Minus', 45], ['Period', 46], ['Slash', 47],
  ...['Zero', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'].map((n, i) => [n, 48 + i]), ['Semicolon', 59], ['Equals', 61], ['LeftBracket', 91], ['BackSlash', 92], ['RightBracket', 93], ['Backquote', 96],
  ...letters.map((n, i) => [n, 97 + i]), ['Delete', 127], ...['Zero', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'].map((n, i) => ['Keypad' + n, 256 + i]), ['KeypadPeriod', 266], ['KeypadDivide', 267], ['KeypadMultiply', 268], ['KeypadMinus', 269], ['KeypadPlus', 270], ['KeypadEnter', 271], ['KeypadEquals', 272],
  ['Up', 273], ['Down', 274], ['Right', 275], ['Left', 276], ['Insert', 277], ['Home', 278], ['End', 279], ['PageUp', 280], ['PageDown', 281], ...Array.from({ length: 12 }, (_, i) => ['F' + (i + 1), 282 + i]), ['NumLock', 300], ['CapsLock', 301], ['ScrollLock', 302], ['RightShift', 303], ['LeftShift', 304], ['RightControl', 305], ['LeftControl', 306], ['RightAlt', 307], ['LeftAlt', 308], ['RightMeta', 309], ['LeftMeta', 310], ['LeftSuper', 311], ['RightSuper', 312], ['Menu', 319],
  ...['ButtonX', 'ButtonY', 'ButtonA', 'ButtonB', 'ButtonR1', 'ButtonL1', 'ButtonR2', 'ButtonL2', 'ButtonR3', 'ButtonL3', 'ButtonStart', 'ButtonSelect', 'DPadLeft', 'DPadRight', 'DPadUp', 'DPadDown', 'Thumbstick1', 'Thumbstick2'].map((n, i) => [n, 1000 + i])];
const FONTS = 'Legacy Arial ArialBold SourceSans SourceSansBold SourceSansLight SourceSansItalic Bodoni Garamond Cartoon Code Highway SciFi Arcade Fantasy Antique SourceSansSemibold Gotham GothamMedium GothamBold GothamBlack AmaticSC Bangers Creepster DenkOne Fondamento FredokaOne GrenzeGotisch IndieFlower JosefinSans Jura Kalam LuckiestGuy Merriweather Michroma Nunito Oswald PatrickHand PermanentMarker Roboto RobotoCondensed RobotoMono Sarpanch SpecialElite TitilliumWeb Ubuntu BuilderSans BuilderSansMedium BuilderSansBold BuilderSansExtraBold Arimo ArimoBold Montserrat MontserratMedium MontserratBold MontserratBlack Unknown'.split(' ');
const ENUMS = {
  KeyCode: keys, Font: FONTS,
  FontWeight: [['Thin', 100], ['ExtraLight', 200], ['Light', 300], ['Regular', 400], ['Medium', 500], ['SemiBold', 600], ['Bold', 700], ['ExtraBold', 800], ['Heavy', 900]],
  FontStyle: ['Normal', 'Italic'], UserInputType: ['MouseButton1', 'MouseButton2', 'MouseButton3', 'MouseWheel', 'MouseMovement', ['Touch', 7], ['Keyboard', 8], ['Focus', 9], ['Accelerometer', 10], ['Gyro', 11], ['Gamepad1', 12], ['TextInput', 20], ['None', 22]],
  UserInputState: ['Begin', 'Change', 'End', 'Cancel', 'None'], EasingStyle: ['Linear', 'Sine', 'Back', 'Quad', 'Quart', 'Quint', 'Bounce', 'Elastic', 'Exponential', 'Circular', 'Cubic'], EasingDirection: ['In', 'Out', 'InOut'],
  AutomaticSize: ['None', 'X', 'Y', 'XY'], TextXAlignment: ['Left', 'Right', 'Center'], TextYAlignment: ['Top', 'Center', 'Bottom'], TextTruncate: ['None', 'AtEnd', 'SplitWord'], HorizontalAlignment: ['Center', 'Left', 'Right'], VerticalAlignment: ['Center', 'Top', 'Bottom'],
  FillDirection: ['Horizontal', 'Vertical'], SortOrder: ['Name', 'Custom', 'LayoutOrder'], ApplyStrokeMode: ['Contextual', 'Border'], LineJoinMode: ['Round', 'Bevel', 'Miter'], ScaleType: ['Stretch', 'Slice', 'Tile', 'Fit', 'Crop'], ZIndexBehavior: ['Global', 'Sibling'], ScrollingDirection: [['X', 1], ['Y', 2], ['XY', 4]], ElasticBehavior: ['WhenScrollable', 'Always', 'Never'],
};
const enums = new Map();
export const enumType = (n) => { let e = enums.get(n); if (!e) { e = new EnumType(n, ENUMS[n]); enums.set(n, e); } return e; };
export const E = (t, n) => enumType(t).get(n);
export const isEnum = (v) => v instanceof EnumItem;
export const EnumLib = { $type: 'Enums', $index: (k) => (k === 'GetEnums' ? () => table([...enums.values()]) : enumType(k)), $newindex: (k) => readonly(EnumLib, k), $str: () => 'Enums' };

// ---------------------------------------------------------------- fonts

const LEGACY = {
  Legacy: ['LegacyArial', 400], Arial: ['LegacyArial', 400], ArialBold: ['LegacyArial', 700], SourceSans: ['SourceSansPro', 400], SourceSansLight: ['SourceSansPro', 300], SourceSansSemibold: ['SourceSansPro', 600], SourceSansBold: ['SourceSansPro', 700], SourceSansItalic: ['SourceSansPro', 400, 'Italic'],
  Gotham: ['GothamSSm', 400], GothamMedium: ['GothamSSm', 500], GothamBold: ['GothamSSm', 700], GothamBlack: ['GothamSSm', 900], BuilderSansMedium: ['BuilderSans', 500], BuilderSansBold: ['BuilderSans', 700], BuilderSansExtraBold: ['BuilderSans', 800], Code: ['Inconsolata', 400], Arcade: ['PressStart2P', 400],
  ArimoBold: ['Arimo', 700], MontserratMedium: ['Montserrat', 500], MontserratBold: ['Montserrat', 700], MontserratBlack: ['Montserrat', 900],
};
const familyUrl = (n) => `rbxasset://fonts/families/${n}.json`;
export const font = (family, weight, style) => record('Font', { Family: family, Weight: weight || E('FontWeight', 'Regular'), Style: style || E('FontStyle', 'Normal'), Bold: !!weight && weight.v >= 600 });
export const fontFromEnum = (e) => { const l = LEGACY[e.n] || [e.n, 400]; const w = enumType('FontWeight').items; return font(familyUrl(l[0]), [...w.values()].find((i) => i.v === l[1]), E('FontStyle', l[2] || 'Normal')); };

// ---------------------------------------------------------------- the globals

export function typeGlobals(vm) {
  const L = (n, f) => vm.lib(n, f);
  const c3 = L('Color3', { new: (r, g, b) => new Color3(num(r), num(g), num(b)), fromRGB: (r, g, b) => new Color3(num(r) / 255, num(g) / 255, num(b) / 255), fromHSV: (h, s, v) => Color3.fromHSV(num(h), num(s), num(v)), fromHex: (s) => Color3.fromHex(s), toHSV: (c) => Color3.hsv(c) });
  L('UDim', { new: (s, o) => new UDim(num(s), num(o)) });
  L('UDim2', {
    new: (a, b, c, d) => (a instanceof UDim ? new UDim2(a.Scale, a.Offset, b ? b.Scale : 0, b ? b.Offset : 0) : new UDim2(num(a), num(b), num(c), num(d))),
    fromScale: (x, y) => new UDim2(num(x), 0, num(y), 0), fromOffset: (x, y) => new UDim2(0, num(x), 0, num(y)),
  });
  L('Vector2', { new: (x, y) => new Vector2(num(x), num(y)), zero: new Vector2(0, 0), one: new Vector2(1, 1), xAxis: new Vector2(1, 0), yAxis: new Vector2(0, 1) });
  L('Vector3', { new: (x, y, z) => new Vector3(num(x), num(y), num(z)), zero: new Vector3(0, 0, 0), one: new Vector3(1, 1, 1), xAxis: new Vector3(1, 0, 0), yAxis: new Vector3(0, 1, 0), zAxis: new Vector3(0, 0, 1) });
  L('CFrame', {
    new: (x, y, z, ...r) => (x instanceof Vector3 ? (y instanceof Vector3 ? CFrame.look(x, y) : new CFrame(x.X, x.Y, x.Z)) : new CFrame(num(x), num(y), num(z), r.length === 9 ? r : undefined)),
    Angles: (x, y, z) => CFrame.angles(num(x), num(y), num(z)), fromEulerAnglesXYZ: (x, y, z) => CFrame.angles(num(x), num(y), num(z)), lookAt: (a, b) => CFrame.look(a, b), identity: new CFrame(),
  });
  L('NumberSequenceKeypoint', { new: (t, v, e) => record('NumberSequenceKeypoint', { Time: num(t), Value: num(v), Envelope: num(e) }) });
  L('ColorSequenceKeypoint', { new: (t, v) => (v instanceof Color3 ? record('ColorSequenceKeypoint', { Time: num(t), Value: v }) : fail(`ColorSequenceKeypoint.new: Color3 expected, got ${luaTypeof(v)}`)) });
  L('NumberSequence', { new: (a, b) => sequence('NumberSequence', 'NumberSequenceKeypoint', (v) => typeof v === 'number', a, b) });
  L('ColorSequence', { new: (a, b) => sequence('ColorSequence', 'ColorSequenceKeypoint', (v) => v instanceof Color3, a, b) });
  L('NumberRange', { new: (a, b) => record('NumberRange', { Min: num(a), Max: num(b, a) }) });
  L('Rect', { new: (a, b, c, d) => (a instanceof Vector2 ? record('Rect', { Min: a, Max: b, Width: b.X - a.X, Height: b.Y - a.Y }) : record('Rect', { Min: new Vector2(a, b), Max: new Vector2(c, d), Width: c - a, Height: d - b })) });
  L('TweenInfo', { new: (t, s, d, r, rev, delay) => record('TweenInfo', { Time: num(t, 1), EasingStyle: s || E('EasingStyle', 'Quad'), EasingDirection: d || E('EasingDirection', 'Out'), RepeatCount: num(r), Reverses: rev === true, DelayTime: num(delay) }) });
  L('Font', { new: (f, w, s) => font(f, w, s), fromEnum: (e) => (isEnum(e) ? fontFromEnum(e) : fail('Font.fromEnum: expected a Font enum')), fromName: (n, w, s) => font(familyUrl(n), w, s), fromId: (id, w, s) => font('rbxassetid://' + id, w, s) });
  const BRICKS = { White: 'f2f3f3', Black: '1b2a35', Gold: 'efb838', Lavender: '8c5b9f', Magenta: 'aa00aa', Cyan: '04afec', Toothpaste: '00ffff', 'Medium stone grey': 'a3a2a5', 'Institutional white': 'f8f8f8', 'Bright red': 'c4281c', 'Bright blue': '0d69ac', 'Bright yellow': 'f5cd30', 'Bright green': '4b974b', 'Bright orange': 'da8541', 'Bright violet': '6b327c', 'Really black': '111111', 'Really red': 'ff0000', 'Really blue': '0000ff', 'Lime green': '00ff00', 'New Yeller': 'ffff00', 'Hot pink': 'ff00bf', 'Royal purple': '6225d1', 'Pastel Blue': '80bbdb', 'Dark green': '287f47' };
  const brick = (n, g, b) => { if (n instanceof Color3) return record('BrickColor', { Name: 'Medium stone grey', Color: n, Number: 194 }); if (typeof n === 'number' && g !== undefined) return record('BrickColor', { Name: 'Medium stone grey', Color: new Color3(n, num(g), num(b)), Number: 194 }); const h = parseInt(BRICKS[n] || 'a3a2a5', 16); return record('BrickColor', { Name: BRICKS[n] ? String(n) : 'Medium stone grey', Color: new Color3((h >> 16) / 255, ((h >> 8) & 255) / 255, (h & 255) / 255), Number: 194 }); };
  L('BrickColor', { new: brick, random: () => record('BrickColor', { Name: 'Random', Color: new Color3(Math.random(), Math.random(), Math.random()), Number: 1 }) });
  L('Random', { new: () => ({ $type: 'Random', $index: (k) => ({ NextNumber: (o, a, b) => (a === undefined ? Math.random() : a + Math.random() * (b - a)), NextInteger: (o, a, b) => Math.floor(Math.random() * (b - a + 1)) + a, Shuffle: (o, t) => { for (let i = t.a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [t.a[i], t.a[j]] = [t.a[j], t.a[i]]; } } })[k] }) });
  const when = (s) => ({ $type: 'DateTime', $index: (k) => ({ UnixTimestamp: Math.floor(s), UnixTimestampMillis: Math.floor(s * 1000), ToIsoDate: () => new Date(s * 1000).toISOString() })[k] });
  L('DateTime', { now: () => when(vm.epoch + vm.now), fromUnixTimestamp: (s) => when(s) });
  vm.G.set('Enum', EnumLib);
  return c3;
}

export { record, Record, EnumItem, familyUrl, num };
