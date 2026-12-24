// The Roblox classes a menu touches: their properties, events and methods.
import { fail, luaTypeof, LuaTable, table, fromObject, tostr } from './luau.js';
import { Color3, UDim, UDim2, Vector2, Vector3, CFrame, E, isEnum, enumType, fontFromEnum } from './types.js';

export class Signal {
  constructor(vm) { this.vm = vm; this.list = []; }
  get $type() { return 'RBXScriptSignal'; }
  get size() { return this.list.length; }
  connect(fn, once) {
    if (typeof fn !== 'function') fail(`Attempt to connect failed: Passed value is not a function`);
    const c = new Connection(this, fn, once);
    this.list.push(c);
    return c;
  }
  fire(...args) {
    if (this.list.length === 0) return;
    for (const c of this.list.slice()) {
      if (!c.on) continue;
      if (c.once) c.off();
      if (c.js) c.fn(...args); else this.vm.fire(c.fn, args);
    }
  }
  js(fn) { const c = new Connection(this, fn); c.js = true; this.list.push(c); return c; }
  $index(k) {
    switch (k) {
      case 'Connect': case 'connect': case 'ConnectParallel': return SIGNAL.connect;
      case 'Once': return SIGNAL.once;
      case 'Wait': case 'wait': return SIGNAL.wait;
    }
    return fail(`${k} is not a valid member of RBXScriptSignal`);
  }
  $newindex(k) { fail(`${k} cannot be assigned to`); }
  $str() { return 'Signal'; }
}
const SIGNAL = {
  connect: (s, fn) => s.connect(fn),
  once: (s, fn) => s.connect(fn, true),
  wait: function* (s) {
    const vm = s.vm, th = vm.cur;
    const c = s.js((...args) => { c.off(); vm.later(vm.now, th, args); });
    return yield [];
  },
};
class Connection {
  constructor(s, fn, once) { this.s = s; this.fn = fn; this.once = once; this.on = true; this.js = false; }
  get $type() { return 'RBXScriptConnection'; }
  off() { if (!this.on) return; this.on = false; const i = this.s.list.indexOf(this); if (i >= 0) this.s.list.splice(i, 1); }
  $index(k) { return k === 'Connected' ? this.on : k === 'Disconnect' || k === 'disconnect' ? (c) => c.off() : fail(`${k} is not a valid member of RBXScriptConnection`); }
  $newindex(k) { fail(`${k} cannot be assigned to`); }
}

// ---------------------------------------------------------------- class table

export const classes = new Map();
const nil = (type) => ({ nil: type });
function def(name, base, props = {}, more = {}) {
  const b = base ? classes.get(base) : null;
  const c = { name, base: b, props: Object.create(b ? b.props : null), values: Object.create(b ? b.values : null), events: new Set([...(b ? b.events : []), ...(more.events || [])]), methods: Object.assign(Object.create(b ? b.methods : null), more.methods), read: Object.assign(Object.create(b ? b.read : null), more.read), is: new Set([...(b ? b.is : []), name]), make: more.make !== false, gui: b ? b.gui : false, mod: b ? b.mod : false, text: b ? b.text : false };
  Object.assign(c, more.flags);
  for (const k in props) {
    const v = props[k];
    if (v && v.nil) c.props[k] = { type: v.nil, maybe: true };
    else { c.props[k] = { type: luaTypeof(v), en: isEnum(v) ? v.e.n : null }; c.values[k] = v; }
  }
  classes.set(name, c);
  return c;
}

const rgb = (r, g, b) => new Color3(r / 255, g / 255, b / 255);
const white = rgb(255, 255, 255), dark = rgb(27, 42, 53);
const v2 = new Vector2(0, 0), z2 = new UDim2(0, 0, 0, 0), z1 = new UDim(0, 0);
const INPUT = ['InputBegan', 'InputChanged', 'InputEnded'];

def('Instance', null, { Name: 'Instance', Archivable: true }, { make: false, events: ['ChildAdded', 'ChildRemoved', 'DescendantAdded', 'DescendantRemoving', 'AncestryChanged', 'Destroying', 'Changed', 'AttributeChanged'] });
def('GuiBase2d', 'Instance', {}, { make: false });
def('GuiObject', 'GuiBase2d', {
  Active: false, AnchorPoint: v2, AutomaticSize: E('AutomaticSize', 'None'), BackgroundColor3: rgb(163, 162, 165), BackgroundTransparency: 0, BorderColor3: dark, BorderSizePixel: 1, BorderMode: E('BorderMode', 'Outline'), ClipsDescendants: false, Interactable: true,
  LayoutOrder: 0, Position: z2, Rotation: 0, Selectable: false, SelectionOrder: 0, Size: z2, SizeConstraint: E('SizeConstraint', 'RelativeXY'), Visible: true, ZIndex: 1, NextSelectionDown: nil('Instance'), NextSelectionUp: nil('Instance'), NextSelectionLeft: nil('Instance'), NextSelectionRight: nil('Instance'), SelectionImageObject: nil('Instance'),
}, { make: false, flags: { gui: true }, events: [...INPUT, 'MouseEnter', 'MouseLeave', 'MouseMoved', 'MouseWheelForward', 'MouseWheelBackward', 'SelectionGained', 'SelectionLost', 'TouchTap', 'TouchPan', 'TouchLongPress', 'TouchSwipe', 'TouchPinch'] });
def('Frame', 'GuiObject', { Style: E('FrameStyle', 'Custom') });
def('CanvasGroup', 'GuiObject', { GroupTransparency: 0, GroupColor3: white });
def('ScrollingFrame', 'GuiObject', {
  Active: true, ClipsDescendants: true, CanvasSize: new UDim2(0, 0, 2, 0), CanvasPosition: v2, AutomaticCanvasSize: E('AutomaticSize', 'None'), ScrollBarThickness: 12, ScrollBarImageColor3: rgb(0, 0, 0), ScrollBarImageTransparency: 0, ScrollingDirection: E('ScrollingDirection', 'XY'), ScrollingEnabled: true, ElasticBehavior: E('ElasticBehavior', 'WhenScrollable'),
  VerticalScrollBarInset: E('ScrollBarInset', 'None'), HorizontalScrollBarInset: E('ScrollBarInset', 'None'), VerticalScrollBarPosition: E('VerticalScrollBarPosition', 'Right'), TopImage: '', MidImage: '', BottomImage: '',
});
const TEXT = {
  Text: 'Label', TextColor3: dark, TextSize: 14, Font: E('Font', 'SourceSans'), FontFace: fontFromEnum(E('Font', 'SourceSans')), TextTransparency: 0, TextStrokeTransparency: 1, TextStrokeColor3: rgb(0, 0, 0), TextWrapped: false, TextScaled: false, TextTruncate: E('TextTruncate', 'None'),
  TextXAlignment: E('TextXAlignment', 'Center'), TextYAlignment: E('TextYAlignment', 'Center'), RichText: false, LineHeight: 1, MaxVisibleGraphemes: -1, TextDirection: E('TextDirection', 'Auto'), OpenTypeFeatures: '',
};
const BUTTON = { Active: true, AutoButtonColor: true, Modal: false, Selected: false, Selectable: true, Style: E('ButtonStyle', 'Custom') };
const CLICKS = ['MouseButton1Click', 'MouseButton1Down', 'MouseButton1Up', 'MouseButton2Click', 'MouseButton2Down', 'MouseButton2Up', 'Activated'];
const IMAGE = { Image: '', ImageColor3: white, ImageTransparency: 0, ScaleType: E('ScaleType', 'Stretch'), ImageRectOffset: v2, ImageRectSize: v2, SliceScale: 1, ResampleMode: E('ResamplerMode', 'Default'), TileSize: new UDim2(1, 0, 1, 0) };
def('TextLabel', 'GuiObject', TEXT, { flags: { text: true } });
def('GuiButton', 'GuiObject', BUTTON, { make: false, events: CLICKS });
def('TextButton', 'GuiButton', { ...TEXT, Text: 'Button' }, { flags: { text: true } });
def('ImageLabel', 'GuiObject', IMAGE);
def('ImageButton', 'GuiButton', { ...IMAGE, HoverImage: '', PressedImage: '' });
def('TextBox', 'GuiObject', { ...TEXT, Active: true, Text: '', PlaceholderText: '', PlaceholderColor3: rgb(178, 178, 178), ClearTextOnFocus: true, CursorPosition: 1, SelectionStart: -1, TextEditable: true, MultiLine: false, ShowNativeInput: true }, {
  flags: { text: true }, events: ['Focused', 'FocusLost', 'ReturnPressedFromOnScreenKeyboard'], methods: { CaptureFocus: (o) => o.stage.focus(o), ReleaseFocus: (o, enter) => o.stage.blur(o, enter === true), IsFocused: (o) => o.stage.focused === o },
});
def('LayerCollector', 'GuiBase2d', { Enabled: true, ResetOnSpawn: true, ZIndexBehavior: E('ZIndexBehavior', 'Sibling') }, { make: false });
def('ScreenGui', 'LayerCollector', { DisplayOrder: 0, IgnoreGuiInset: false, ScreenInsets: E('ScreenInsets', 'CoreUISafeInsets'), ClipToDeviceSafeArea: true, SafeAreaCompatibility: E('SafeAreaCompatibility', 'FullscreenExtension') });
def('BillboardGui', 'LayerCollector', { Active: false, Adornee: nil('Instance'), AlwaysOnTop: false, Brightness: 1, ClipsDescendants: false, DistanceLowerLimit: 0, DistanceUpperLimit: -1, DistanceStep: 0, ExtentsOffset: new Vector3(0, 0, 0), ExtentsOffsetWorldSpace: new Vector3(0, 0, 0), LightInfluence: 0, MaxDistance: Infinity, PlayerToHideFrom: nil('Instance'), Size: z2, SizeOffset: v2, StudsOffset: new Vector3(0, 0, 0), StudsOffsetWorldSpace: new Vector3(0, 0, 0) });

const mod = { flags: { mod: true } };
def('UICorner', 'Instance', { CornerRadius: new UDim(0, 8) }, mod);
def('UIStroke', 'Instance', { Color: rgb(0, 0, 0), Thickness: 1, Transparency: 0, Enabled: true, ApplyStrokeMode: E('ApplyStrokeMode', 'Contextual'), LineJoinMode: E('LineJoinMode', 'Round'), BorderStrokePosition: E('BorderStrokePosition', 'Outer') }, mod);
def('UIGradient', 'Instance', { Color: nil('ColorSequence'), Transparency: nil('NumberSequence'), Offset: v2, Rotation: 0, Enabled: true }, mod);
def('UIPadding', 'Instance', { PaddingLeft: z1, PaddingTop: z1, PaddingRight: z1, PaddingBottom: z1 }, mod);
def('UIListLayout', 'Instance', { Padding: z1, SortOrder: E('SortOrder', 'Name'), FillDirection: E('FillDirection', 'Vertical'), HorizontalAlignment: E('HorizontalAlignment', 'Left'), VerticalAlignment: E('VerticalAlignment', 'Top'), Wraps: false, HorizontalFlex: E('UIFlexAlignment', 'None'), VerticalFlex: E('UIFlexAlignment', 'None'), ItemLineAlignment: E('ItemLineAlignment', 'Automatic') }, { ...mod, events: [] });
def('UIGridLayout', 'Instance', { CellSize: new UDim2(0, 100, 0, 100), CellPadding: new UDim2(0, 5, 0, 5), SortOrder: E('SortOrder', 'Name'), FillDirection: E('FillDirection', 'Horizontal'), FillDirectionMaxCells: 0, HorizontalAlignment: E('HorizontalAlignment', 'Left'), VerticalAlignment: E('VerticalAlignment', 'Top'), StartCorner: E('StartCorner', 'TopLeft') }, mod);
def('UIScale', 'Instance', { Scale: 1 }, mod);
def('UISizeConstraint', 'Instance', { MaxSize: new Vector2(Infinity, Infinity), MinSize: v2 }, mod);
def('UITextSizeConstraint', 'Instance', { MaxTextSize: 100, MinTextSize: 1 }, mod);
def('UIAspectRatioConstraint', 'Instance', { AspectRatio: 1, AspectType: E('AspectType', 'FitWithinMaxSize'), DominantAxis: E('DominantAxis', 'Width') }, mod);
def('UIFlexItem', 'Instance', { FlexMode: E('UIFlexMode', 'None') }, mod);

for (const n of ['Folder', 'Configuration', 'ModuleScript', 'LocalScript', 'Script', 'Backpack', 'PlayerGui', 'Attachment', 'Animation', 'Highlight', 'Sound', 'BlurEffect', 'ColorCorrectionEffect']) def(n, 'Instance');
def('Highlight', 'Instance', { Adornee: nil('Instance'), DepthMode: E('HighlightDepthMode', 'AlwaysOnTop'), Enabled: true, FillColor: rgb(255, 0, 0), FillTransparency: 0.5, OutlineColor: white, OutlineTransparency: 0 });
def('Sound', 'Instance', { SoundId: '', Volume: 0.5, Playing: false, Looped: false, PlaybackSpeed: 1 }, { methods: { Play() {}, Stop() {}, Pause() {} }, events: ['Ended'] });
def('BlurEffect', 'Instance', { Size: 24, Enabled: true });
def('BindableEvent', 'Instance', {}, { events: ['Event'], methods: { Fire: (o, ...a) => o.signal('Event').fire(...a) } });
for (const [n, d] of [['StringValue', ''], ['IntValue', 0], ['NumberValue', 0], ['BoolValue', false]]) def(n, 'Instance', { Value: d });
def('ObjectValue', 'Instance', { Value: nil('Instance') });
def('GetTextBoundsParams', 'Instance', { Text: '', Font: fontFromEnum(E('Font', 'SourceSans')), Size: 20, Width: 0, RichText: false });

def('BasePart', 'Instance', { Position: new Vector3(0, 0, 0), Size: new Vector3(4, 1, 2), CFrame: new CFrame(), Color: rgb(163, 162, 165), Transparency: 0, Anchored: false, CanCollide: true, Velocity: new Vector3(0, 0, 0), AssemblyLinearVelocity: new Vector3(0, 0, 0), Material: E('Material', 'Plastic') }, { make: false, events: ['Touched', 'TouchEnded'] });
def('Part', 'BasePart');
def('MeshPart', 'BasePart');
def('BindableEvent', 'Instance', {}, { events: ['Event'], methods: { Fire: (o, ...a) => { o.emit('Event', ...a); } } });
def('Trail', 'Instance', { Enabled: true, Lifetime: 0.5, Color: nil('ColorSequence'), Transparency: nil('NumberSequence'), Attachment0: nil('Instance'), Attachment1: nil('Instance'), LightEmission: 1, WidthScale: nil('NumberSequence') });
def('Attachment', 'Instance', { Position: new Vector3(0, 0, 0), WorldPosition: new Vector3(0, 0, 0) });
def('Model', 'Instance', { PrimaryPart: nil('Instance') }, {
  methods: {
    GetBoundingBox: (o) => { const p = o.p.PrimaryPart || o.find('HumanoidRootPart'); return p ? [p.p.CFrame, new Vector3(4, 5.6, 2)] : [new CFrame(), new Vector3(0, 0, 0)]; },
    GetPivot: (o) => { const p = o.p.PrimaryPart || o.find('HumanoidRootPart'); return p ? p.p.CFrame : new CFrame(); },
    PivotTo: (o, cf) => { const p = o.p.PrimaryPart || o.find('HumanoidRootPart'); if (p) p.$newindex('CFrame', cf); }, MoveTo: (o, v) => { const p = o.p.PrimaryPart || o.find('HumanoidRootPart'); if (p) p.$newindex('CFrame', new CFrame(v.X, v.Y, v.Z)); },
  },
});
def('Workspace', 'Model', { Gravity: 196.2, CurrentCamera: nil('Instance'), DistributedGameTime: 0, FallenPartsDestroyHeight: -500 }, { make: false, methods: { GetServerTimeNow: (o) => o.stage.vm.epoch + o.stage.vm.now, Raycast: () => undefined, FindPartOnRay: () => undefined } });
def('Camera', 'Instance', { CFrame: new CFrame(0, 5, 12), FieldOfView: 70, ViewportSize: new Vector2(1280, 720), CameraType: E('CameraType', 'Custom'), CameraSubject: nil('Instance'), Focus: new CFrame() }, {
  methods: {
    WorldToViewportPoint: (o, v) => o.stage.project(v), WorldToScreenPoint: (o, v) => o.stage.project(v),
    ViewportPointToRay: () => ({ $type: 'Ray', $index: (k) => (k === 'Origin' ? new Vector3(0, 0, 0) : new Vector3(0, 0, -1)) }),
  },
});
def('Humanoid', 'Instance', { Health: 100, MaxHealth: 100, WalkSpeed: 16, JumpPower: 50, JumpHeight: 7.2, UseJumpPower: true, HipHeight: 2, DisplayName: '', Jump: false, MoveDirection: new Vector3(0, 0, 0), PlatformStand: false, Sit: false, RigType: E('HumanoidRigType', 'R6') }, { events: ['Died', 'HealthChanged', 'StateChanged', 'Running', 'Jumping', 'FreeFalling'], methods: { GetState: () => E('HumanoidStateType', 'Running'), ChangeState: (o, s) => { if (s && s.n === 'Jumping') o.p.Jump = true; }, TakeDamage: (o, n) => o.$newindex('Health', Math.max(0, o.p.Health - n)), MoveTo: () => undefined } });
def('Tool', 'Instance', { ToolTip: '', Enabled: true });
def('Team', 'Instance', { TeamColor: nil('BrickColor') });
def('Player', 'Instance', { DisplayName: '', UserId: 1, Character: nil('Instance'), Team: nil('Instance'), TeamColor: nil('BrickColor'), AccountAge: 900, Neutral: true, LocaleId: 'en-us' }, {
  events: ['CharacterAdded', 'CharacterRemoving', 'Chatted', 'Idled'],
  methods: { GetNetworkPing: (o) => o.stage.ping / 1000, IsInGroup: () => false, GetRankInGroup: () => 0, GetRoleInGroup: () => 'Guest', IsFriendsWith: () => false, GetMouse: (o) => o.stage.mouse, DistanceFromCharacter: (o, v) => { const h = o.p.Character && o.p.Character.find('Head'); return h ? Math.hypot(h.p.Position.X - v.X, h.p.Position.Y - v.Y, h.p.Position.Z - v.Z) : 0; }, Kick: (o, msg) => o.stage.note(`Kicked: ${msg || ''}`) },
});

// ---------------------------------------------------------------- methods every instance has

Object.assign(classes.get('Instance').methods, {
  Destroy: (o) => o.destroy(),
  ClearAllChildren: (o) => { for (const c of o.kids.slice()) c.destroy(); },
  Clone: (o) => o.clone(),
  GetChildren: (o) => table(o.kids.slice()),
  GetDescendants: (o) => { const out = []; const walk = (x) => { for (const c of x.kids) { out.push(c); walk(c); } }; walk(o); return table(out); },
  FindFirstChild: (o, n, deep) => o.find(n, deep === true),
  FindFirstChildOfClass: (o, n) => o.kids.find((c) => c.c.name === n),
  FindFirstChildWhichIsA: (o, n, deep) => { for (const c of o.kids) { if (c.c.is.has(n)) return c; if (deep) { const r = classes.get('Instance').methods.FindFirstChildWhichIsA(c, n, true); if (r) return r; } } return undefined; },
  FindFirstAncestor: (o, n) => { let p = o.parent; while (p && p.p.Name !== n) p = p.parent; return p || undefined; },
  FindFirstAncestorOfClass: (o, n) => { let p = o.parent; while (p && p.c.name !== n) p = p.parent; return p || undefined; },
  FindFirstAncestorWhichIsA: (o, n) => { let p = o.parent; while (p && !p.c.is.has(n)) p = p.parent; return p || undefined; },
  WaitForChild: function* (o, n, limit) {
    const vm = o.stage.vm, from = vm.now;
    for (;;) {
      const c = o.find(n);
      if (c) return c;
      if (limit !== undefined && vm.now - from > limit) return undefined;
      vm.later(vm.now, vm.cur);
      yield [];
    }
  },
  IsA: (o, n) => o.c.is.has(n),
  IsDescendantOf: (o, a) => { let p = o.parent; while (p) { if (p === a) return true; p = p.parent; } return false; },
  IsAncestorOf: (o, d) => { let p = d.parent; while (p) { if (p === o) return true; p = p.parent; } return false; },
  GetFullName: (o) => o.fullName(),
  GetAttribute: (o, n) => (o.attrs ? o.attrs.get(n) : undefined),
  SetAttribute: (o, n, v) => { (o.attrs || (o.attrs = new Map())).set(n, v); const s = o.sigs && o.sigs.get('@' + n); if (s) s.fire(); o.emit('AttributeChanged', n); },
  GetAttributes: (o) => { const t = new LuaTable(); if (o.attrs) for (const [k, v] of o.attrs) if (v !== undefined) t.set(k, v); return t; },
  GetAttributeChangedSignal: (o, n) => o.signal('@' + n),
  GetPropertyChangedSignal: (o, n) => {
    if (!o.c.props[n] && !o.c.read[n] && n !== 'Parent' && !(o.c.gui || o.c.is.has('LayerCollector') || o.c.mod)) fail(`${n} is not a valid property name.`);
    o.stage.watch(o, n);
    return o.signal('=' + n);
  },
  GetDebugId: (o) => String(o.id), GetTags: () => table([]), HasTag: () => false, AddTag: () => undefined,
});

// ---------------------------------------------------------------- instances

let made = 0;
export class Instance {
  constructor(stage, cls, name) {
    this.stage = stage;
    this.c = cls;
    this.p = Object.create(cls.values);
    this.p.Name = name || cls.name;
    this.id = ++made;
    this.kids = [];
    this.parent = null;
    this.dead = false;
    this.sigs = null;
    this.attrs = null;
    this.m = null;
    if (cls.gui || cls.is.has('LayerCollector')) {
      this.el = null; this.box = null; this.home = null;
      this.x = 0; this.y = 0; this.w = 0; this.h = 0; this.lw = 0; this.lh = 0; this.S = 1;
      this.needKids = true; this.below = true; this.pf = 511; this.pbelow = true;
      this.mok = false; this.mpw = 0; this.mph = 0; this.mw = 0; this.mh = 0;
      this.canW = 0; this.canH = 0;
      this.t = null; this.i = null; this.s = null; this.b = null; this.lay = null; this.over = false;
    }
  }
  get $type() { return 'Instance'; }
  $str() { return this.p.Name; }
  fullName() { let n = this.p.Name, p = this.parent; while (p && p !== this.stage.game) { n = p.p.Name + '.' + n; p = p.parent; } return n; }
  find(n, deep) {
    for (const c of this.kids) if (c.p.Name === n) return c;
    if (deep) for (const c of this.kids) { const r = c.find(n, true); if (r) return r; }
    return undefined;
  }
  signal(n) {
    if (this.sigs === null) this.sigs = new Map();
    let s = this.sigs.get(n);
    if (!s) { s = new Signal(this.stage.vm); this.sigs.set(n, s); }
    return s;
  }
  emit(n, ...args) { if (this.sigs !== null) { const s = this.sigs.get(n); if (s) s.fire(...args); } }
  has(n) { const s = this.sigs !== null && this.sigs.get(n); return !!s && s.list.length > 0; }
  changed(k) { if (this.sigs !== null) { const s = this.sigs.get('=' + k); if (s) s.fire(); if (this.sigs.has('Changed')) this.emit('Changed', k); } }

  $index(k) {
    const v = this.p[k];
    if (v !== undefined) return v;
    if (k === 'Parent') return this.parent || undefined;
    if (k === 'ClassName') return this.c.name;
    const m = this.c.methods[k];
    if (m !== undefined) return m;
    const r = this.c.read[k];
    if (r !== undefined) return r(this);
    if (this.c.events.has(k)) return this.signal(k);
    if (this.c.props[k]) return undefined;
    const layout = this.stage.query(this, k);
    if (layout !== null) return layout;
    const c = typeof k === 'string' ? this.find(k) : undefined;
    return c !== undefined ? c : fail(`${tostr(k)} is not a valid member of ${this.c.name} "${this.fullName()}"`);
  }
  $newindex(k, v) {
    if (k === 'Parent') { this.setParent(v); return; }
    const d = this.c.props[k];
    if (d === undefined) {
      if (this.c.methods[k] || this.c.events.has(k) || k === 'ClassName' || this.stage.query(this, k) !== null) fail(`Unable to assign property ${k}. Property is read only`);
      fail(`${tostr(k)} is not a valid member of ${this.c.name} "${this.fullName()}"`);
    }
    const t = luaTypeof(v);
    if (t !== d.type) {
      if (v === undefined && d.maybe) { /* cleared */ }
      else if (d.type === 'EnumItem' && (t === 'string' || t === 'number')) {
        const e = enumType(d.en), it = t === 'string' ? e.items.get(v) || (e.strict ? undefined : e.get(v)) : [...e.items.values()].find((i) => i.v === v);
        if (!it) fail(`Unable to assign property ${k}. Invalid value "${v}" for enum ${d.en}`);
        v = it;
      } else if (d.type === 'string' && t === 'number') v = tostr(v);
      else fail(`Unable to assign property ${k}. ${d.type} expected, got ${t}`);
    }
    const old = this.p[k];
    if (old === v || (typeof v === 'object' && old !== undefined && v.$type === old.$type && v.$eq && v.$eq(old))) return;
    this.p[k] = v;
    this.stage.effect(this, k, v);
    if (this.sigs !== null) this.changed(k);
  }
  setParent(v) {
    if (v !== undefined && !(v instanceof Instance)) fail(`Unable to assign property Parent. Instance expected, got ${luaTypeof(v)}`);
    v = v || null;
    if (this.parent === v) return;
    if (this.dead) fail(`The Parent property of ${this.p.Name} is locked, current parent: NULL, new parent ${v ? v.p.Name : 'NULL'}`);
    for (let q = v; q; q = q.parent) if (q === this) fail(`Attempt to set parent of ${this.p.Name} to ${v.p.Name} would result in circular reference`);
    const old = this.parent;
    if (old) {
      const i = old.kids.indexOf(this);
      if (i >= 0) old.kids.splice(i, 1);
      this.stage.left(this, old);
      old.emit('ChildRemoved', this);
    }
    this.parent = v;
    if (v) {
      v.kids.push(this);
      this.stage.joined(this, v);
      v.emit('ChildAdded', this);
    }
    this.changed('Parent');
    this.emit('AncestryChanged', this, v || undefined);
  }
  destroy() {
    if (this.dead) return;
    this.emit('Destroying');
    this.setParent(undefined);
    this.dead = true;
    for (const c of this.kids.slice()) c.destroy();
    this.stage.gone(this);
    if (this.sigs !== null) { for (const s of this.sigs.values()) for (const c of s.list.slice()) c.off(); }
  }
  clone() {
    const n = new Instance(this.stage, this.c, this.p.Name);
    for (const k of Object.keys(this.p)) n.p[k] = this.p[k];
    if (this.attrs) n.attrs = new Map(this.attrs);
    for (const c of this.kids) c.clone().setParent(n);
    return n;
  }
}

export { def, nil, fromObject };
