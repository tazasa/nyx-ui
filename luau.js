// Luau in the browser: a compiler that turns Luau into JavaScript, and the standard library it needs.

export class LuaError {
  constructor(value, line) { this.value = value; this.line = line; }
  toString() { return typeof this.value === 'string' ? this.value : tostr(this.value); }
}
const fail = (msg) => { throw new LuaError(msg); };

export const toBytes = (s) => (/[^\x00-\x7f]/.test(s) ? unescape(encodeURIComponent(s)) : s);
export const fromBytes = (s) => {
  if (!/[\x80-\xff]/.test(s)) return s;
  try { return decodeURIComponent(escape(s)); } catch { return s; }
};

// ---------------------------------------------------------------- tables

export class LuaTable {
  constructor() { this.h = null; this.a = []; this.mt = null; this.frozen = false; this.walk = null; }
  get(k) {
    if (typeof k === 'number') {
      const a = this.a;
      if (k > 0 && k <= a.length && (k | 0) === k) return a[k - 1];
    }
    return this.h === null ? undefined : this.h.get(k);
  }
  set(k, v) {
    if (typeof k === 'number') {
      if (k !== k) fail('table index is NaN');
      const a = this.a, n = a.length;
      if (k > 0 && (k | 0) === k) {
        if (k <= n) {
          if (v === undefined && k === n) {
            a.pop();
            while (a.length && a[a.length - 1] === undefined) a.pop();
          } else a[k - 1] = v;
          return;
        }
        if (k === n + 1) {
          if (v === undefined) { if (this.h !== null) this.h.delete(k); return; }
          a.push(v);
          if (this.h !== null && this.h.size) {
            this.h.delete(k);
            for (let j = k + 1, x; (x = this.h.get(j)) !== undefined; j++) { a.push(x); this.h.delete(j); }
          }
          return;
        }
      }
    } else if (k === undefined) fail('table index is nil');
    if (v === undefined) { if (this.h !== null) this.h.delete(k); return; }
    if (this.h === null) this.h = new Map();
    this.h.set(k, v);
  }
  next(k) {
    const a = this.a;
    let i = 0;
    if (k !== undefined) {
      if (typeof k === 'number' && k > 0 && k <= a.length && (k | 0) === k) i = k;
      else i = a.length;
    }
    for (; i < a.length; i++) if (a[i] !== undefined) return [i + 1, a[i]];
    if (this.h === null) return undefined;
    let w = this.walk, at;
    if (k === undefined || (typeof k === 'number' && k > 0 && k <= a.length)) { w = this.walk = { keys: [...this.h.keys()], i: -1 }; at = 0; }
    else {
      if (w === null || w.keys[w.i] !== k) { w = this.walk = { keys: [...this.h.keys()], i: -1 }; w.i = w.keys.indexOf(k); }
      at = w.i + 1;
    }
    for (; at < w.keys.length; at++) {
      const v = this.h.get(w.keys[at]);
      if (v !== undefined) { w.i = at; return [w.keys[at], v]; }
    }
    return undefined;
  }
}

export function table(list, pairs) {
  const t = new LuaTable();
  if (list) {
    while (list.length && list[list.length - 1] === undefined) list.pop();
    t.a = list;
  }
  if (pairs) for (let i = 0; i < pairs.length; i += 2) t.set(pairs[i], pairs[i + 1]);
  return t;
}
export function fromObject(o) {
  const t = new LuaTable();
  for (const k in o) if (o[k] !== undefined) t.set(k, o[k]);
  return t;
}

// ---------------------------------------------------------------- values

function Gen() {}
Gen.prototype = Object.getPrototypeOf(function* () {}).prototype;

// drives a call that isn't allowed to wait
let barrier = 0;
export function sync(r) {
  if (!(r instanceof Gen)) return r;
  barrier++;
  let s;
  try { s = r.next(); } finally { barrier--; }
  if (!s.done) fail('attempt to yield across metamethod/C-call boundary');
  return s.value;
}
export const one = (v) => (v instanceof Array ? v[0] : v);
export const many = (v) => (v instanceof Array ? v : [v]);
const truthy = (v) => v !== undefined && v !== false;
const falsy = (v) => v === undefined || v === false;

export function luaType(v) {
  switch (typeof v) {
    case 'undefined': return 'nil';
    case 'number': return 'number';
    case 'string': return 'string';
    case 'boolean': return 'boolean';
    case 'function': return 'function';
  }
  if (v instanceof LuaTable) return 'table';
  if (v === null) return 'nil';
  if (v.$type === 'thread') return 'thread';
  if (v.$type === 'Vector3') return 'vector';
  return 'userdata';
}
export function luaTypeof(v) {
  return typeof v === 'object' && v !== null && !(v instanceof LuaTable) ? v.$type || 'userdata' : luaType(v);
}

const ids = new WeakMap();
let nextId = 0x2f4a10;
const idOf = (v) => {
  let id = ids.get(v);
  if (!id) { nextId += 0x30; id = '0x' + nextId.toString(16).padStart(16, '0'); ids.set(v, id); }
  return id;
};
export function numstr(n) {
  if (Number.isInteger(n)) return Object.is(n, -0) ? '-0' : String(n);
  if (n !== n) return 'nan';
  if (n === Infinity) return 'inf';
  if (n === -Infinity) return '-inf';
  return String(n);
}
export function tostr(v) {
  switch (typeof v) {
    case 'string': return v;
    case 'number': return numstr(v);
    case 'boolean': return v ? 'true' : 'false';
    case 'undefined': return 'nil';
    case 'function': return (v.$native ? 'builtin: ' : 'function: ') + idOf(v);
  }
  if (v instanceof LuaTable) {
    if (v.mt !== null) {
      const f = v.mt.get('__tostring');
      if (f !== undefined) return one(sync(call(f)(v)));
    }
    return 'table: ' + idOf(v);
  }
  if (v.$str) return v.$str();
  return (v.$type || 'userdata') + ': ' + idOf(v);
}
export function tonum(v, base) {
  if (base !== undefined && base !== 10) {
    const s = String(v).trim().toLowerCase();
    const digits = '0123456789abcdefghijklmnopqrstuvwxyz'.slice(0, base);
    const neg = s[0] === '-';
    const body = (neg ? s.slice(1) : s).replace(base === 16 ? /^0x/ : /^$/, '');
    if (!body) return undefined;
    let n = 0;
    for (const c of body) { const d = digits.indexOf(c); if (d < 0) return undefined; n = n * base + d; }
    return neg ? -n : n;
  }
  if (typeof v === 'number') return v;
  if (typeof v !== 'string') return undefined;
  const s = v.trim();
  if (/^[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?$/.test(s)) return Number(s);
  const m = /^([+-]?)0[xX]([0-9a-fA-F]+)$/.exec(s);
  if (m) return parseInt(m[2], 16) * (m[1] === '-' ? -1 : 1);
  return undefined;
}

const describe = (k) => (typeof k === 'string' ? `'${k}'` : luaTypeof(k) === 'number' ? `number` : luaTypeof(k));

function callMeta(f, name) {
  if (f instanceof LuaTable && f.mt !== null) {
    const h = f.mt.get('__call');
    if (h !== undefined) return (...a) => h(f, ...a);
  }
  if (name !== undefined) fail(`attempt to call missing method '${name}' of ${nameOf(f)}`);
  return fail(`attempt to call a ${luaTypeof(f)} value`);
}
const nameOf = (v) => luaTypeof(v);
export const call = (f) => (typeof f === 'function' ? f : callMeta(f));

let stringLib = null;

export function index(o, k) {
  if (o instanceof LuaTable) {
    let v;
    if (typeof k === 'string') v = o.h === null ? undefined : o.h.get(k);
    else v = o.get(k);
    if (v !== undefined || o.mt === null) return v;
    return indexMeta(o, k);
  }
  if (typeof o === 'object' && o !== null && o.$index) return o.$index(k);
  if (typeof o === 'string') {
    const v = stringLib.get(k);
    if (v !== undefined) return v;
    return fail(`attempt to index string with ${describe(k)}`);
  }
  return fail(`attempt to index ${luaTypeof(o)} with ${describe(k)}`);
}
function indexMeta(o, k) {
  for (let i = 0; i < 100; i++) {
    const h = o.mt.h === null ? undefined : o.mt.h.get('__index');
    if (h === undefined) return undefined;
    if (typeof h === 'function') return one(sync(h(o, k)));
    if (!(h instanceof LuaTable)) return index(h, k);
    const v = h.get(k);
    if (v !== undefined || h.mt === null) return v;
    o = h;
  }
  return fail("'__index' chain too long; possible loop");
}
export function setindex(o, k, v) {
  if (o instanceof LuaTable) {
    if (o.mt !== null) {
      const h = o.mt.h === null ? undefined : o.mt.h.get('__newindex');
      if (h !== undefined && o.get(k) === undefined) {
        if (typeof h === 'function') { sync(h(o, k, v)); return; }
        setindex(h, k, v);
        return;
      }
    }
    if (o.frozen) fail('attempt to modify a readonly table');
    o.set(k, v);
    return;
  }
  if (typeof o === 'object' && o !== null && o.$newindex) { o.$newindex(k, v); return; }
  fail(`attempt to index ${luaTypeof(o)} with ${describe(k)}`);
}
// obj:method
export function method(o, k) {
  const f = index(o, k);
  return typeof f === 'function' ? f : f === undefined ? fail(`attempt to call missing method '${k}' of ${nameOf(o)}`) : callMeta(f);
}

// ---------------------------------------------------------------- operators

const EVENTS = { '+': '__add', '-': '__sub', '*': '__mul', '/': '__div', '%': '__mod', '^': '__pow', '//': '__idiv' };
const JSOP = { '+': '$add', '-': '$sub', '*': '$mul', '/': '$div' };
const WORDS = { '+': 'add', '-': 'sub', '*': 'mul', '/': 'div', '%': 'mod', '^': 'pow', '//': 'idiv' };
function raw(op, a, b) {
  switch (op) {
    case '+': return a + b;
    case '-': return a - b;
    case '*': return a * b;
    case '/': return a / b;
    case '%': return modnum(a, b);
    case '^': return a ** b;
    case '//': return Math.floor(a / b);
  }
}
const modnum = (a, b) => { const r = a % b; return r !== 0 && (r < 0) !== (b < 0) ? r + b : b === Infinity && a < 0 ? b : r; };
function arith(op, a, b) {
  for (const x of [a, b]) {
    if (x instanceof LuaTable && x.mt !== null) {
      const h = x.mt.get(EVENTS[op]);
      if (h !== undefined) return one(sync(call(h)(a, b)));
    } else if (typeof x === 'object' && x !== null && JSOP[op] && x[JSOP[op]]) return x[JSOP[op]](a, b);
  }
  const x = typeof a === 'string' ? tonum(a) : a, y = typeof b === 'string' ? tonum(b) : b;
  if (typeof x === 'number' && typeof y === 'number') return raw(op, x, y);
  const ta = luaTypeof(a), tb = luaTypeof(b);
  return fail(ta === tb ? `attempt to perform arithmetic (${WORDS[op]}) on ${ta}` : `attempt to perform arithmetic (${WORDS[op]}) on ${ta} and ${tb}`);
}
const both = (a, b) => typeof a === 'number' && typeof b === 'number';
const add = (a, b) => (both(a, b) ? a + b : arith('+', a, b));
const sub = (a, b) => (both(a, b) ? a - b : arith('-', a, b));
const mul = (a, b) => (both(a, b) ? a * b : arith('*', a, b));
const div = (a, b) => (both(a, b) ? a / b : arith('/', a, b));
const mod = (a, b) => (both(a, b) ? modnum(a, b) : arith('%', a, b));
const pow = (a, b) => (both(a, b) ? a ** b : arith('^', a, b));
const idiv = (a, b) => (both(a, b) ? Math.floor(a / b) : arith('//', a, b));
function neg(a) {
  if (typeof a === 'number') return -a;
  if (a instanceof LuaTable && a.mt !== null) {
    const h = a.mt.get('__unm');
    if (h !== undefined) return one(sync(call(h)(a)));
  }
  if (typeof a === 'object' && a !== null && a.$unm) return a.$unm();
  if (typeof a === 'string' && tonum(a) !== undefined) return -tonum(a);
  return fail(`attempt to perform arithmetic (unm) on ${luaTypeof(a)}`);
}
function len(a) {
  if (typeof a === 'string') return a.length;
  if (a instanceof LuaTable) {
    if (a.mt !== null) {
      const h = a.mt.get('__len');
      if (h !== undefined) return one(sync(call(h)(a)));
    }
    return a.a.length;
  }
  return fail(`attempt to get length of a ${luaTypeof(a)} value`);
}
function concat(a, b) {
  if (typeof a === 'string') {
    if (typeof b === 'string') return a + b;
    if (typeof b === 'number') return a + numstr(b);
  } else if (typeof a === 'number' && (typeof b === 'string' || typeof b === 'number')) return numstr(a) + (typeof b === 'number' ? numstr(b) : b);
  for (const x of [a, b]) {
    if (x instanceof LuaTable && x.mt !== null) {
      const h = x.mt.get('__concat');
      if (h !== undefined) return one(sync(call(h)(a, b)));
    }
  }
  return fail(`attempt to concatenate ${luaTypeof(a)} with ${luaTypeof(b)}`);
}
export function equal(a, b) {
  if (a === b) return true;
  if (typeof a !== 'object' || typeof b !== 'object' || a === null || b === null) return false;
  if (a instanceof LuaTable) {
    if (!(b instanceof LuaTable) || a.mt === null || b.mt === null) return false;
    const h = a.mt.get('__eq');
    return h !== undefined && truthy(one(sync(call(h)(a, b))));
  }
  return a.$eq !== undefined && a.$type === b.$type && a.$eq(b);
}
function compare(a, b, event) {
  if (typeof a === 'string' && typeof b === 'string') return event === '__lt' ? a < b : a <= b;
  for (const x of [a, b]) {
    if (x instanceof LuaTable && x.mt !== null) {
      const h = x.mt.get(event);
      if (h !== undefined) return truthy(one(sync(call(h)(a, b))));
    }
  }
  const ta = luaTypeof(a), tb = luaTypeof(b);
  return fail(ta === tb ? `attempt to compare two ${ta} values` : `attempt to compare ${ta} ${event === '__lt' ? '<' : '<='} ${tb}`);
}
const lt = (a, b) => (both(a, b) ? a < b : compare(a, b, '__lt'));
const le = (a, b) => (both(a, b) ? a <= b : compare(a, b, '__le'));
const fornum = (v, what) => {
  if (typeof v === 'number') return v;
  const n = typeof v === 'string' ? tonum(v) : undefined;
  return n !== undefined ? n : fail(`invalid 'for' ${what} (number expected, got ${luaTypeof(v)})`);
};

// ---------------------------------------------------------------- for ... in

class TableIter {
  constructor(t) { this.t = t; this.i = 0; this.keys = null; this.r = [undefined, undefined]; }
  next() {
    const t = this.t, r = this.r;
    if (this.keys === null) {
      const a = t.a;
      while (this.i < a.length) {
        const v = a[this.i++];
        if (v !== undefined) { r[0] = this.i; r[1] = v; return r; }
      }
      if (t.h === null || t.h.size === 0) return null;
      this.keys = Array.from(t.h.keys());
      this.i = 0;
    }
    while (this.i < this.keys.length) {
      const k = this.keys[this.i++], v = t.h.get(k);
      if (v !== undefined) { r[0] = k; r[1] = v; return r; }
    }
    return null;
  }
}
class ArrayIter {
  constructor(t) { this.t = t; this.i = 0; this.r = [undefined, undefined]; }
  next() {
    const v = this.t.mt === null ? this.t.a[this.i] : index(this.t, this.i + 1);
    if (v === undefined) return null;
    this.r[0] = ++this.i;
    this.r[1] = v;
    return this.r;
  }
}
class CallIter {
  constructor(f, s, c) { this.f = call(f); this.s = s; this.c = c; }
  next() { const r = this.f(this.s, this.c); return r instanceof Gen ? r : this.done(r); }
  done(r) {
    const a = many(r);
    if (a[0] === undefined) return null;
    this.c = a[0];
    return a;
  }
}
const NEXT = (t, k) => (t instanceof LuaTable ? t.next(k) : fail(`invalid argument #1 to 'next' (table expected, got ${luaTypeof(t)})`));
const IPAIRS = (t, i) => { const v = index(t, i + 1); return v === undefined ? undefined : [i + 1, v]; };
function iterate(f, s, c) {
  if (f === NEXT && s instanceof LuaTable && c === undefined) return new TableIter(s);
  if (f === IPAIRS && s instanceof LuaTable && c === 0) return new ArrayIter(s);
  if (f instanceof LuaTable) {
    if (f.mt !== null) {
      const h = f.mt.get('__iter');
      if (h !== undefined) return iterate(...many(sync(call(h)(f))));
      if (f.mt.get('__call') !== undefined) return new CallIter(f, s, c);
    }
    return new TableIter(f);
  }
  if (f === undefined) fail('attempt to iterate over a nil value');
  return new CallIter(f, s, c);
}

// ---------------------------------------------------------------- lexer

const KEYWORDS = new Set('and break do else elseif end false for function if in local nil not or repeat return then true until while'.split(' '));
const ESC = { n: '\n', t: '\t', r: '\r', a: '\x07', b: '\b', f: '\f', v: '\v', '\\': '\\', '"': '"', "'": "'", '`': '`', '{': '{', '\n': '\n' };
const SYMBOLS = ['...', '..=', '//=', '==', '~=', '<=', '>=', '//', '..', '+=', '-=', '*=', '/=', '%=', '^=', '::', '->'];

export class SyntaxErr {
  constructor(msg, line) { this.message = msg; this.line = line; }
  toString() { return `${this.line}: ${this.message}`; }
}

class Lexer {
  constructor(src) { this.s = src; this.p = 0; this.at = 1; this.line = 1; this.last = 1; this.k = ''; this.v = undefined; this.next(); }
  stop(msg, line) { throw new SyntaxErr(msg, line || this.line); }
  next() {
    const s = this.s;
    this.last = this.at;
    for (;;) {
      const c = s[this.p];
      if (c === '\n') { this.at++; this.p++; }
      else if (c === ' ' || c === '\t' || c === '\r' || c === '\f' || c === '\v') this.p++;
      else if (c === '-' && s[this.p + 1] === '-') {
        this.p += 2;
        const lv = this.level();
        if (lv >= 0) this.long(lv);
        else while (this.p < s.length && s[this.p] !== '\n') this.p++;
      } else break;
    }
    this.line = this.at;
    this.from = this.p;
    if (this.p >= s.length) { this.k = '<eof>'; return; }
    const c = s[this.p];
    if (/[A-Za-z_]/.test(c)) {
      let e = this.p + 1;
      while (e < s.length && /[A-Za-z0-9_]/.test(s[e])) e++;
      const w = s.slice(this.p, e);
      this.p = e;
      if (KEYWORDS.has(w)) this.k = w; else { this.k = '<name>'; this.v = w; }
      return;
    }
    if (/[0-9]/.test(c) || (c === '.' && /[0-9]/.test(s[this.p + 1] || ''))) {
      const m = /^(0[xX][0-9a-fA-F_]+|0[bB][01_]+|(?:[0-9][0-9_]*)?\.?[0-9_]*(?:[eE][+-]?[0-9_]+)?)/.exec(s.slice(this.p, this.p + 60));
      this.p += m[0].length;
      this.k = '<number>';
      this.v = Number(m[0].replace(/_/g, ''));
      if (this.v !== this.v || /[A-Za-z0-9_]/.test(s[this.p] || '')) this.stop('Malformed number');
      return;
    }
    if (c === '"' || c === "'") { this.p++; this.v = this.quoted(c); this.p++; this.k = '<string>'; return; }
    if (c === '[') {
      const lv = this.level();
      if (lv >= 0) { this.v = this.long(lv); this.k = '<string>'; return; }
    }
    for (const w of SYMBOLS) if (s.startsWith(w, this.p)) { this.p += w.length; this.k = w; return; }
    if ('+-*/%^#<>=(){}[];:,.`|&?@~'.includes(c)) { this.p++; this.k = c; return; }
    this.stop(`Unexpected character '${c}'`);
  }
  level() {
    if (this.s[this.p] !== '[') return -1;
    let q = this.p + 1;
    while (this.s[q] === '=') q++;
    return this.s[q] === '[' ? q - this.p - 1 : -1;
  }
  long(lv) {
    let q = this.p + lv + 2;
    if (this.s[q] === '\r') q++;
    if (this.s[q] === '\n') { q++; this.at++; }
    const close = ']' + '='.repeat(lv) + ']';
    const e = this.s.indexOf(close, q);
    if (e < 0) this.stop('Unfinished long string or comment');
    const body = this.s.slice(q, e);
    for (const c of body) if (c === '\n') this.at++;
    this.p = e + close.length;
    return body.replace(/\r\n/g, '\n');
  }
  // reads up to `end` (or `{` in an interpolated string) and leaves p on it
  quoted(end) {
    const s = this.s;
    let out = '';
    for (;;) {
      const c = s[this.p];
      if (c === undefined || (c === '\n' && end !== '`')) this.stop('Unfinished string');
      if (c === end || (end === '`' && c === '{')) return out;
      if (c === '\n') this.at++;
      if (c !== '\\') { out += c; this.p++; continue; }
      const e = s[this.p + 1];
      this.p += 2;
      if (/[0-9]/.test(e)) {
        const m = /^[0-9]{1,3}/.exec(s.slice(this.p - 1))[0];
        this.p += m.length - 1;
        out += String.fromCharCode(Number(m) & 255);
      } else if (e === 'x') { out += String.fromCharCode(parseInt(s.slice(this.p, this.p + 2), 16)); this.p += 2; }
      else if (e === 'z') { while (/\s/.test(s[this.p] || '')) { if (s[this.p] === '\n') this.at++; this.p++; } }
      else if (e === 'u') {
        const m = /^\{([0-9a-fA-F]+)\}/.exec(s.slice(this.p));
        if (!m) this.stop('Malformed \\u escape');
        this.p += m[0].length;
        out += toBytes(String.fromCodePoint(parseInt(m[1], 16)));
      } else { if (e === '\n') this.at++; out += ESC[e] !== undefined ? ESC[e] : e; }
    }
  }
}

// ---------------------------------------------------------------- parser

const PRI = { or: [1, 1], and: [2, 2], '<': [3, 3], '>': [3, 3], '<=': [3, 3], '>=': [3, 3], '~=': [3, 3], '==': [3, 3], '..': [5, 4], '+': [6, 6], '-': [6, 6], '*': [7, 7], '/': [7, 7], '//': [7, 7], '%': [7, 7], '^': [10, 9] };
const COMPOUND = { '+=': '+', '-=': '-', '*=': '*', '/=': '/', '//=': '//', '%=': '%', '^=': '^', '..=': '..' };

class Parser {
  constructor(src) {
    this.x = new Lexer(src);
    this.scope = null;
    this.fn = null;
    this.funcs = [];
    this.vars = 0;
    this.fields = new Set();
    this.members = new Map();
  }
  get k() { return this.x.k; }
  stop(msg, line) { this.x.stop(msg, line); }
  what() { const k = this.k; return k === '<name>' ? `'${this.x.v}'` : k === '<eof>' ? 'the end of the script' : k === '<string>' ? 'a string' : k === '<number>' ? 'a number' : `'${k}'`; }
  take(k) { if (this.x.k !== k) return false; this.x.next(); return true; }
  need(k, opener, line) {
    if (this.x.k === k) { this.x.next(); return; }
    const near = opener && line !== this.x.line ? ` (to close '${opener}' on line ${line})` : '';
    this.stop(`Expected '${k}'${near}, got ${this.what()}`, k === 'end' || opener ? this.x.line : this.x.last);
  }
  name() { if (this.k !== '<name>') this.stop(`Expected a name, got ${this.what()}`); const v = this.x.v; this.x.next(); return v; }

  open() { this.scope = { vars: new Map(), up: this.scope }; }
  close() { this.scope = this.scope.up; }
  declare(n) { const v = { n, id: ++this.vars, sets: 0, fn: null, bare: false }; this.scope.vars.set(n, v); return v; }
  find(n) { for (let s = this.scope; s; s = s.up) { const v = s.vars.get(n); if (v) return v; } return null; }

  chunk() {
    const f = { t: 'Func', ps: [], va: true, body: null, calls: [], name: 'main', line: 1, up: null };
    this.funcs.push(f);
    this.fn = f;
    this.open();
    f.body = this.block();
    if (this.k !== '<eof>') this.stop(`Expected the end of the script, got ${this.what()}`);
    this.close();
    return f;
  }
  block() {
    const out = [];
    for (;;) {
      const k = this.k;
      if (k === 'end' || k === 'else' || k === 'elseif' || k === 'until' || k === '<eof>') return out;
      if (k === ';') { this.x.next(); continue; }
      const line = this.x.line;
      const s = this.stat();
      if (s) { s.l = line; out.push(s); }
      this.take(';');
      if (s && (s.t === 'Return' || s.t === 'Break' || s.t === 'Continue')) {
        const e = this.k;
        if (e !== 'end' && e !== 'else' && e !== 'elseif' && e !== 'until' && e !== '<eof>') this.stop(`Expected 'end' after ${s.t.toLowerCase()}, got ${this.what()}`);
        return out;
      }
    }
  }
  scoped() { this.open(); const b = this.block(); this.close(); return b; }

  stat() {
    const x = this.x, line = x.line;
    switch (this.k) {
      case 'if': {
        const arms = [];
        let other = null;
        x.next();
        let c = this.expr();
        this.need('then');
        arms.push([c, this.scoped()]);
        for (;;) {
          if (this.take('elseif')) { c = this.expr(); this.need('then'); arms.push([c, this.scoped()]); continue; }
          if (this.take('else')) other = this.scoped();
          this.need('end', 'if', line);
          return { t: 'If', arms, other };
        }
      }
      case 'while': { x.next(); const c = this.expr(); this.need('do'); const b = this.scoped(); this.need('end', 'while', line); return { t: 'While', c, b }; }
      case 'do': { x.next(); const b = this.scoped(); this.need('end', 'do', line); return { t: 'Do', b }; }
      case 'for': return this.forstat(line);
      case 'repeat': {
        x.next();
        this.open();
        const outer = this.cont;
        this.cont = false;
        const b = this.block();
        this.need('until', 'repeat', line);
        const c = this.expr();
        const has = this.cont;
        this.cont = outer;
        this.close();
        return { t: 'Repeat', b, c, has };
      }
      case 'function': {
        x.next();
        const n = this.name();
        let target = this.ref(n), full = n, self = false;
        while (this.k === '.' || this.k === ':') {
          self = this.k === ':';
          x.next();
          const m = this.name();
          full += (self ? ':' : '.') + m;
          target = { t: 'Index', o: target, k: { t: 'Str', v: m } };
          if (self) break;
        }
        const f = this.body(self, full, line);
        return this.assign([target], [f]);
      }
      case 'local': {
        x.next();
        if (this.take('function')) {
          const v = this.declare(this.name());
          const f = this.body(false, v.n, line);
          v.fn = f;
          return { t: 'LocalFunc', v, f };
        }
        const names = [];
        do {
          names.push(this.name());
          if (this.take('<')) { this.name(); this.need('>'); }
          if (this.take(':')) this.type();
        } while (this.take(','));
        const es = this.take('=') ? this.list() : [];
        const vs = names.map((n) => this.declare(n));
        if (vs.length === 1 && es.length === 1 && es[0].t === 'Func') { vs[0].fn = es[0]; if (es[0].name === '') es[0].name = vs[0].n; }
        else if (es.length === 0) vs.forEach((v) => { v.bare = true; });
        return { t: 'Local', vs, es };
      }
      case 'return': {
        x.next();
        const e = this.k;
        const es = e === 'end' || e === 'else' || e === 'elseif' || e === 'until' || e === '<eof>' || e === ';' ? [] : this.list();
        return { t: 'Return', es };
      }
      case 'break': x.next(); return { t: 'Break' };
      case '<name>': {
        const v = x.v;
        if (v === 'continue' || v === 'type' || v === 'export') {
          const save = [x.p, x.at, x.line, x.last, x.k, x.v];
          x.next();
          if (v === 'continue' && !['=', '.', ':', '(', '[', ',', '{', '<string>'].includes(this.k)) { this.cont = true; return { t: 'Continue' }; }
          if ((v === 'type' && this.k === '<name>') || (v === 'export' && this.k === '<name>' && x.v === 'type')) {
            if (v === 'export') x.next();
            this.name();
            if (this.k === '<') this.generics();
            this.need('=');
            this.type();
            return null;
          }
          [x.p, x.at, x.line, x.last, x.k, x.v] = save;
        }
      }
    }
    const e = this.suffixed();
    if (COMPOUND[this.k]) {
      if (e.t !== 'Name' && e.t !== 'Index') this.stop('Cannot assign to this');
      const op = COMPOUND[this.k];
      x.next();
      if (e.v) e.v.sets++;
      return { t: 'Compound', target: e, op, e: this.expr() };
    }
    if (this.k === '=' || this.k === ',') {
      const targets = [e];
      while (this.take(',')) targets.push(this.suffixed());
      this.need('=');
      for (const t of targets) if (t.t !== 'Name' && t.t !== 'Index') this.stop('Cannot assign to this');
      return this.assign(targets, this.list());
    }
    if (e.t !== 'Call' && e.t !== 'Method') this.stop(`Incomplete statement: expected assignment or a function call`, line);
    return { t: 'Call', e };
  }
  assign(targets, es) {
    targets.forEach((t, i) => {
      const f = es[i] && es[i].t === 'Func' ? es[i] : null;
      if (t.t === 'Name' && t.v) { t.v.sets++; if (f) { t.v.later = f; if (f.name === '') f.name = t.v.n; } }
      if (t.t === 'Index' && t.k.t === 'Str') {
        if (f) { this.fields.add(t.k.v); if (f.name === '') f.name = t.k.v; }
        if (t.o.t === 'Name' && t.o.v) {
          const key = t.o.v.id + '.' + t.k.v, m = this.members.get(key);
          this.members.set(key, m === undefined && f ? f : null);
        }
      }
    });
    return { t: 'Assign', targets, es };
  }
  forstat(line) {
    this.x.next();
    const names = [];
    do { names.push(this.name()); if (this.take(':')) this.type(); } while (this.take(','));
    if (names.length === 1 && this.take('=')) {
      const a = this.expr();
      this.need(',');
      const b = this.expr();
      const c = this.take(',') ? this.expr() : null;
      this.need('do');
      this.open();
      const v = this.declare(names[0]);
      const body = this.block();
      this.close();
      this.need('end', 'for', line);
      return { t: 'NumFor', v, a, b, c, body };
    }
    this.need('in');
    const es = this.list();
    this.need('do');
    this.open();
    const vs = names.map((n) => this.declare(n));
    const body = this.block();
    this.close();
    this.need('end', 'for', line);
    const f = es[0];
    if (!(f.t === 'Call' && f.f.t === 'Name' && !f.f.v && (f.f.n === 'pairs' || f.f.n === 'ipairs')) && !(f.t === 'Name' && !f.v && f.n === 'next')) this.fn.calls.push({ t: 'Iter', e: f });
    return { t: 'GenFor', vs, es, body };
  }
  body(self, name, line) {
    const f = { t: 'Func', ps: [], va: false, body: null, calls: [], name, line, up: this.fn };
    this.funcs.push(f);
    const up = this.fn;
    this.fn = f;
    this.open();
    if (this.k === '<') this.generics();
    this.need('(');
    if (self) f.ps.push(this.declare('self'));
    if (this.k !== ')') {
      do {
        if (this.take('...')) { f.va = true; if (this.take(':')) this.type(); break; }
        f.ps.push(this.declare(this.name()));
        if (this.take(':')) this.type();
      } while (this.take(','));
    }
    this.need(')');
    if (this.take(':')) this.type();
    f.body = this.block();
    this.close();
    this.need('end', 'function', line);
    this.fn = up;
    return f;
  }
  list() { const out = [this.expr()]; while (this.take(',')) out.push(this.expr()); return out; }
  ref(n) { return { t: 'Name', n, v: this.find(n) }; }

  expr(limit = 0) {
    let a;
    const k = this.k;
    if (k === 'not' || k === '-' || k === '#') { this.x.next(); a = { t: 'Un', op: k, a: this.expr(8) }; }
    else a = this.simple();
    for (;;) {
      if (this.k === '::') { this.x.next(); this.type(); continue; }
      const p = PRI[this.k];
      if (!p || p[0] <= limit) return a;
      const op = this.k;
      this.x.next();
      a = { t: 'Bin', op, a, b: this.expr(p[1]) };
    }
  }
  simple() {
    const x = this.x;
    let e;
    switch (this.k) {
      case '<number>': e = { t: 'Num', v: x.v }; break;
      case '<string>': e = { t: 'Str', v: x.v }; break;
      case 'nil': e = { t: 'Nil' }; break;
      case 'true': e = { t: 'True' }; break;
      case 'false': e = { t: 'False' }; break;
      case '...': if (!this.fn.va) this.stop("Cannot use '...' outside of a vararg function"); e = { t: 'Dots' }; break;
      case '{': return this.tablecon();
      case 'function': { const line = x.line; x.next(); return this.body(false, '', line); }
      case '`': return this.interp();
      case 'if': {
        x.next();
        const c = this.expr();
        this.need('then');
        const a = this.expr();
        if (this.k === 'elseif') return { t: 'IfEx', c, a, b: this.simpleElse() };
        this.need('else');
        return { t: 'IfEx', c, a, b: this.expr() };
      }
      default: return this.suffixed();
    }
    x.next();
    return e;
  }
  simpleElse() {
    this.x.next();
    const c = this.expr();
    this.need('then');
    const a = this.expr();
    if (this.k === 'elseif') return { t: 'IfEx', c, a, b: this.simpleElse() };
    this.need('else');
    return { t: 'IfEx', c, a, b: this.expr() };
  }
  interp() {
    const x = this.x, parts = [];
    for (;;) {
      const s = x.quoted('`');
      if (s) parts.push({ t: 'Str', v: s });
      if (x.s[x.p] === '`') { x.p++; x.next(); return { t: 'Interp', parts }; }
      x.p++;
      x.next();
      parts.push(this.expr());
      if (this.k !== '}') this.stop(`Expected '}' in the string, got ${this.what()}`);
    }
  }
  tablecon() {
    const line = this.x.line, items = [];
    this.need('{');
    while (this.k !== '}') {
      if (this.take('[')) { const k = this.expr(); this.need(']'); this.need('='); items.push([k, this.expr()]); }
      else if (this.k === '<name>') {
        const x = this.x, save = [x.p, x.at, x.line, x.last, x.k, x.v, x.from], n = x.v;
        x.next();
        if (this.take('=')) {
          const v = this.expr();
          if (v.t === 'Func') { this.fields.add(n); if (v.name === '') v.name = n; }
          items.push([{ t: 'Str', v: n }, v]);
        } else { [x.p, x.at, x.line, x.last, x.k, x.v, x.from] = save; items.push([null, this.expr()]); }
      } else items.push([null, this.expr()]);
      if (!this.take(',') && !this.take(';')) break;
    }
    this.need('}', '{', line);
    return { t: 'Table', items };
  }
  suffixed() {
    const x = this.x;
    let e;
    if (this.k === '<name>') { e = this.ref(x.v); x.next(); }
    else if (this.k === '(') { const line = x.line; x.next(); e = { t: 'Paren', e: this.expr() }; this.need(')', '(', line); }
    else this.stop(`Expected an expression, got ${this.what()}`);
    for (;;) {
      const line = x.line;
      switch (this.k) {
        case '.': x.next(); e = { t: 'Index', o: e, k: { t: 'Str', v: this.name() } }; break;
        case '[': { x.next(); const k = this.expr(); this.need(']'); e = { t: 'Index', o: e, k }; break; }
        case ':': { x.next(); const n = this.name(); e = { t: 'Method', o: e, n, args: this.args(), l: line }; this.fn.calls.push(e); break; }
        case '(': case '{': case '<string>': e = { t: 'Call', f: e, args: this.args(), l: line }; this.fn.calls.push(e); break;
        default: return e;
      }
    }
  }
  args() {
    if (this.k === '<string>') { const v = this.x.v; this.x.next(); return [{ t: 'Str', v }]; }
    if (this.k === '{') return [this.tablecon()];
    const line = this.x.line;
    this.need('(');
    const out = this.k === ')' ? [] : this.list();
    this.need(')', '(', line);
    return out;
  }
  // types are read and thrown away
  generics() { this.need('<'); do { if (this.k === '>') break; this.type(); if (this.take('=')) this.type(); } while (this.take(',')); this.need('>'); }
  type() {
    this.take('|'); this.take('&');
    this.simpletype();
    for (;;) {
      if (this.take('?')) continue;
      if (this.take('|') || this.take('&')) { this.simpletype(); continue; }
      return;
    }
  }
  simpletype() {
    const k = this.k;
    if (k === '<') { this.generics(); return this.simpletype(); }
    if (k === '...') { this.x.next(); return this.type(); }
    if (k === '<string>' || k === 'nil' || k === 'true' || k === 'false') { this.x.next(); if (this.take('...')) return; return; }
    if (k === '{') {
      this.x.next();
      while (this.k !== '}') {
        if (this.take('[')) { this.type(); this.need(']'); this.need(':'); this.type(); }
        else { this.type(); if (this.take(':')) this.type(); }
        if (!this.take(',') && !this.take(';')) break;
      }
      return this.need('}');
    }
    if (k === '(') {
      this.x.next();
      while (this.k !== ')') { this.type(); if (this.take(':')) this.type(); if (!this.take(',')) break; }
      this.need(')');
      if (this.take('->')) this.type();
      return;
    }
    const n = this.name();
    if (n === 'typeof' && this.k === '(') { this.x.next(); this.expr(); this.need(')'); return; }
    while (this.take('.')) this.name();
    if (this.k === '<') this.generics();
    if (this.take('...')) return;
  }
}

// ---------------------------------------------------------------- code generation

const LIBS = new Set('math string table os utf8 bit32 task coroutine debug Color3 UDim2 UDim Vector2 Vector3 CFrame NumberSequence ColorSequence NumberSequenceKeypoint ColorSequenceKeypoint NumberRange TweenInfo Font Instance Rect Random BrickColor'.split(' '));
const WAITS = new Set(['task.wait', 'coroutine.yield', 'task.synchronize', 'task.desynchronize']);
const SAFE_GLOBALS = new Set('type typeof tostring tonumber ipairs pairs next select setmetatable getmetatable rawget rawset rawequal rawlen unpack error assert print warn spawn delay'.split(' '));
const SAFE_METHODS = new Set('Connect Disconnect GetPropertyChangedSignal IsA Lerp ToHSV ToHex FindFirstChildOfClass FindFirstChild FindFirstChildWhichIsA GetChildren GetDescendants IsDescendantOf GetAttribute GetTextSize GetMouseLocation WorldToViewportPoint sub upper lower format find match gsub gmatch rep byte reverse split'.split(' '));
const SINGLE = new Set('type typeof tostring tonumber setmetatable getmetatable rawget rawequal rawlen'.split(' '));
const MANY = new Set('math.modf math.frexp string.find string.match string.gsub string.byte string.unpack table.unpack utf8.codepoint utf8.codes utf8.len coroutine.resume coroutine.running debug.info debug.getinfo Color3.toHSV'.split(' '));
const MANY_METHODS = new Set(['ToHSV', 'WorldToViewportPoint', 'find', 'match', 'gsub', 'byte']);
const BOOL = new Set(['==', '~=', '<', '>', '<=', '>=']);
const ARITH = { '+': '$add', '-': '$sub', '*': '$mul', '/': '$div', '%': '$mod', '^': '$pow', '//': '$idiv', '..': '$cat' };

const str = (s) => JSON.stringify(s).replace(/[\x7f-\uffff]/g, (c) => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0'));
const short = (n) => { let s = ''; n += 0; do { s = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ'[n % 52] + s; n = Math.floor(n / 52); } while (n > 0); return s; };

class Coder {
  constructor(p, main, opt) {
    this.p = p; this.main = main; this.opt = opt; this.lib = new Map(); this.f = null;
    this.analyse();
  }
  id(v) { return v.js || (v.js = this.opt.min ? '_' + short(v.id) : v.n.replace(/\W/g, '_') + '$' + v.id.toString(36)); }
  known(v) {
    if (!v) return null;
    if (v.fn && v.sets === 0) return v.fn;
    if (v.bare && v.sets === 1 && v.later) return v.later;
    return null;
  }
  target(e) {
    if (e.t === 'Name') return this.known(e.v);
    if (e.t === 'Index' && e.o.t === 'Name' && e.o.v && e.k.t === 'Str' && this.opt.solid && this.opt.solid.has(e.o.v.n)) return this.p.members.get(e.o.v.id + '.' + e.k.v) || null;
    return null;
  }
  path(e) {
    if (e.t === 'Name' && !e.v) return e.n;
    if (e.t === 'Index' && e.k.t === 'Str' && e.o.t === 'Name' && !e.o.v && LIBS.has(e.o.n)) return e.o.n + '.' + e.k.v;
    return null;
  }
  // which functions can never wait: those become plain functions, the rest generators
  analyse() {
    for (const f of this.p.funcs) {
      f.deps = [];
      f.plain = f !== this.main;
      for (const c of f.calls) {
        const r = this.classify(c);
        c.how = r;
        if (r === 'wait') f.plain = false; else if (r !== 'safe') f.deps.push(r);
      }
      f.single = true;
    }
    for (let again = true; again;) {
      again = false;
      for (const f of this.p.funcs) if (f.plain && f.deps.some((d) => !d.plain)) { f.plain = false; again = true; }
    }
  }
  classify(c) {
    if (c.t === 'Iter') {
      const e = c.e;
      if (e.t === 'Call') { const n = this.path(e.f); return n && (SAFE_GLOBALS.has(n) || (n.includes('.') && !WAITS.has(n))) ? 'safe' : 'wait'; }
      if (e.t === 'Method') return SAFE_METHODS.has(e.n) && !this.p.fields.has(e.n) ? 'safe' : 'wait';
      return e.t === 'Name' || e.t === 'Index' ? 'safe' : 'wait';
    }
    if (c.t === 'Method') return SAFE_METHODS.has(c.n) && !this.p.fields.has(c.n) ? 'safe' : 'wait';
    const n = this.path(c.f);
    if (n) {
      if (n === 'pcall') { const a = c.args[0]; const f = a && (a.t === 'Func' ? a : this.target(a)); return f || 'wait'; }
      return SAFE_GLOBALS.has(n) || (n.includes('.') && !WAITS.has(n)) ? 'safe' : 'wait';
    }
    return this.target(c.f) || 'wait';
  }

  global(n) {
    if (this.opt.hoist) {
      if (!this.lib.has(n)) this.lib.set(n, '$_' + short(this.lib.size));
      return this.lib.get(n);
    }
    return `$g(${str(n)})`;
  }

  func(f) {
    const up = this.f;
    this.f = f;
    f.T = f.O = false;
    const ps = f.ps.map((v) => this.id(v));
    if (f.va) ps.push('...$v');
    const body = (this.opt.guard && f !== this.main ? '$w();' : '') + this.stats(f.body);
    const temps = [f.T && 'T', f.O && 'O'].filter(Boolean);
    this.f = up;
    const star = f.plain ? '' : '*';
    return `function${star}(${ps.join(',')}){${temps.length ? `let ${temps.join(',')};` : ''}${body}}`;
  }
  stats(list) { return list.map((s) => this.stat(s)).join(this.opt.min ? '' : '\n'); }
  mark(s) { return this.opt.lines ? `$L.n=${s.l};` : ''; }
  // stops a loop that never ends
  get lap() { return this.opt.guard ? '$w();' : ''; }
  stat(s) {
    const m = this.mark(s);
    switch (s.t) {
      case 'Local': {
        if (s.es.length === 0) return this.let(s.vs, () => '', true);
        const last = s.es[s.es.length - 1];
        if (s.es.length < s.vs.length && this.isMulti(last)) {
          const n = s.es.length - 1;
          const r = '$r' + s.vs[0].id;
          let out = m;
          for (let i = 0; i < n; i++) out += this.let([s.vs[i]], () => this.expr(s.es[i]));
          out += `const ${r}=$many(${this.multi(last)});`;
          for (let i = n; i < s.vs.length; i++) out += this.let([s.vs[i]], () => `${r}[${i - n}]`);
          return out;
        }
        let out = m;
        const n = Math.max(s.vs.length, s.es.length);
        for (let i = 0; i < n; i++) {
          if (i < s.vs.length) out += this.let([s.vs[i]], () => (i < s.es.length ? this.expr(s.es[i]) : ''), i >= s.es.length);
          else out += this.expr(s.es[i]) + ';';
        }
        return out;
      }
      case 'LocalFunc': return this.let([s.v], () => '', true, true) + `${this.id(s.v)}=${this.func(s.f)};`;
      case 'Assign': {
        if (s.targets.length === 1 && s.es.length === 1) return m + this.store(s.targets[0], this.expr(s.es[0]));
        const id = ++this.p.vars;
        let pre = '', post = '';
        s.targets.forEach((t, i) => {
          if (t.t === 'Index') {
            pre += `const $o${id}_${i}=${this.expr(t.o)},$k${id}_${i}=${this.expr(t.k)};`;
            post += `$set($o${id}_${i},$k${id}_${i},$x${id}[${i}]);`;
          } else post += this.store(t, `$x${id}[${i}]`);
        });
        return `${m}{${pre}const $x${id}=[${this.list(s.es)}];${post}}`;
      }
      case 'Compound': {
        const op = ARITH[s.op];
        if (s.target.t === 'Name') return m + this.store(s.target, `${op}(${this.expr(s.target)},${this.expr(s.e)})`);
        const id = ++this.p.vars;
        return `${m}{const $o${id}=${this.expr(s.target.o)},$k${id}=${this.expr(s.target.k)};$set($o${id},$k${id},${op}($i($o${id},$k${id}),${this.expr(s.e)}));}`;
      }
      case 'Call': return m + this.multi(s.e) + ';';
      case 'Do': return `{${this.stats(s.b)}}`;
      case 'While': return `while(${m ? `(${m.slice(0, -1)},${this.cond(s.c)})` : this.cond(s.c)}){${this.lap}${this.stats(s.b)}}`;
      case 'Repeat': {
        if (!s.has) return `while(true){${this.lap}${this.stats(s.b)}if(${this.cond(s.c)})break;}`;
        const id = ++this.p.vars, up = this.hoist, lab = this.label;
        this.hoist = [];
        this.label = `$c${id}`;
        const body = this.stats(s.b);
        const names = this.hoist;
        this.hoist = up;
        this.label = lab;
        return `while(true){${this.lap}${names.length ? `let ${names.join(',')};` : ''}$c${id}:{${body}}if(${this.cond(s.c)})break;}`;
      }
      case 'If': {
        let out = m;
        s.arms.forEach(([c, b], i) => { out += `${i ? 'else ' : ''}if(${this.cond(c)}){${this.inner(b)}}`; });
        if (s.other) out += `else{${this.inner(s.other)}}`;
        return out;
      }
      case 'NumFor': {
        const id = ++this.p.vars, v = this.id(s.v);
        const own = s.v.sets > 0;
        const i = own ? `$n${id}` : v;
        const step = s.c ? (s.c.t === 'Num' ? s.c.v : s.c.t === 'Un' && s.c.op === '-' && s.c.a.t === 'Num' ? -s.c.a.v : null) : 1;
        const num = (e, w) => (e.t === 'Num' ? String(e.v) : `$num(${this.expr(e)},"${w}")`);
        const head = `let ${i}=${num(s.a, 'initial value')},$e${id}=${num(s.b, 'limit')}${step === null ? `,$s${id}=${num(s.c, 'step')}` : ''}`;
        const test = step === null ? `$s${id}>0?${i}<=$e${id}:${i}>=$e${id}` : step > 0 ? `${i}<=$e${id}` : `${i}>=$e${id}`;
        const inc = step === null ? `${i}+=$s${id}` : step === 1 ? `${i}++` : `${i}+=${step}`;
        return `${m}for(${head};${test};${inc}){${this.lap}${own ? `let ${v}=${i};` : ''}${this.loop(s.body)}}`;
      }
      case 'GenFor': {
        const id = ++this.p.vars;
        const it = `$I${id}`, r = `$R${id}`;
        const f = s.es[0];
        let make;
        if (f.t === 'Call' && f.f.t === 'Name' && !f.f.v && f.f.n === 'pairs' && s.es.length === 1) make = `$pairs(${this.list(f.args)})`;
        else if (f.t === 'Call' && f.f.t === 'Name' && !f.f.v && f.f.n === 'ipairs' && s.es.length === 1) make = `$ipairs(${this.list(f.args)})`;
        else make = `$iter(${this.list(s.es)})`;
        const wait = this.f.plain ? `if(${r} instanceof $G)${r}=${it}.done($sync(${r}));` : `if(${r} instanceof $G)${r}=${it}.done(yield* ${r});`;
        const vs = s.vs.map((v, i) => `${this.id(v)}=${r}[${i}]`).join(',');
        return `${m}for(const ${it}=${make};;){let ${r}=${it}.next();${wait}if(${r}===null)break;${this.lap}let ${vs};${this.loop(s.body)}}`;
      }
      case 'Return': {
        if (s.es.length === 0) return m + 'return;';
        if (s.es.length === 1) return `${m}return ${this.multi(s.es[0])};`;
        return `${m}return [${this.list(s.es)}];`;
      }
      case 'Break': return m + 'break;';
      case 'Continue': return this.label ? `break ${this.label};` : 'continue;';
    }
    throw new Error('stat ' + s.t);
  }
  inner(b) { const h = this.hoist; this.hoist = undefined; const r = this.stats(b); this.hoist = h; return r; }
  loop(b) { const h = this.hoist, l = this.label; this.hoist = undefined; this.label = undefined; const r = this.stats(b); this.hoist = h; this.label = l; return r; }
  let(vs, make, empty) {
    if (this.hoist) { vs.forEach((v) => this.hoist.push(this.id(v))); return empty ? vs.map((v) => `${this.id(v)}=undefined;`).join('') : `${this.id(vs[0])}=${make()};`; }
    if (empty) return `let ${vs.map((v) => this.id(v)).join(',')};`;
    return `let ${this.id(vs[0])}=${make()};`;
  }
  store(t, v) {
    if (t.t === 'Name') return t.v ? `${this.id(t.v)}=${v};` : `$G0.set(${str(t.n)},${v});`;
    return `$set(${this.expr(t.o)},${this.expr(t.k)},${v});`;
  }

  isMulti(e) { return e.t === 'Call' || e.t === 'Method' || e.t === 'Dots'; }
  list(es) {
    return es.map((e, i) => {
      if (i < es.length - 1 || !this.isMulti(e)) return this.expr(e);
      if (e.t === 'Dots') return '...$v';
      return `...$many(${this.multi(e)})`;
    }).join(',');
  }
  multi(e) {
    if (e.t === 'Dots') return '$v';
    if (e.t === 'Call' || e.t === 'Method') return this.callcode(e)[0];
    return this.expr(e);
  }
  // [code, always returns one value]
  callcode(e) {
    const plain = this.f.plain;
    const finish = (code) => {
      if (plain) return `$sync(${code})`;
      this.f.T = true;
      return `((T=${code})instanceof $G?yield* T:T)`;
    };
    if (e.t === 'Method') {
      const args = this.list(e.args);
      let o = this.expr(e.o);
      let code;
      if (e.o.t === 'Name' && e.o.v) code = `$m(${o},${str(e.n)})(${o}${args ? ',' + args : ''})`;
      else { this.f.O = true; code = `$m(O=${o},${str(e.n)})(O${args ? ',' + args : ''})`; }
      return e.how === 'safe' ? [`$sync(${code})`, !MANY_METHODS.has(e.n)] : [finish(code), false];
    }
    const n = this.path(e.f);
    if (n === 'pcall' && e.how !== 'wait' && e.how.plain) return [`$pcall(${this.list(e.args)})`, false];
    const args = this.list(e.args);
    if (n && e.how === 'safe') {
      const fn = this.opt.hoist ? this.global(n) : n.includes('.') ? `$f(${this.expr(e.f)})` : `$f(${this.global(n)})`;
      return [this.opt.hoist ? `${fn}(${args})` : `$sync(${fn}(${args}))`, n.includes('.') ? !MANY.has(n) : SINGLE.has(n)];
    }
    const known = this.target(e.f);
    if (known) {
      const fn = e.f.t === 'Name' && e.f.v.fn ? this.expr(e.f) : `$f(${this.expr(e.f)})`;
      if (e.f.t === 'Name') return [known.plain ? `${fn}(${args})` : `(yield* ${fn}(${args}))`, false];
      return [finish(`${fn}(${args})`), false];
    }
    return [finish(`$f(${this.expr(e.f)})(${args})`), false];
  }
  isBool(e) {
    return e.t === 'True' || e.t === 'False' || (e.t === 'Un' && e.op === 'not') || (e.t === 'Bin' && BOOL.has(e.op)) || (e.t === 'Bin' && (e.op === 'and' || e.op === 'or') && this.isBool(e.a) && this.isBool(e.b)) || (e.t === 'Paren' && this.isBool(e.e));
  }
  cond(e) {
    switch (e.t) {
      case 'Paren': return this.cond(e.e);
      case 'True': return 'true';
      case 'False': case 'Nil': return 'false';
      case 'Num': case 'Str': case 'Func': case 'Table': return `(${this.expr(e)},true)`;
      case 'Un': if (e.op === 'not') return `!${this.wrap(this.cond(e.a))}`; break;
      case 'Bin':
        if (e.op === 'and') return `(${this.cond(e.a)}&&${this.cond(e.b)})`;
        if (e.op === 'or') return `(${this.cond(e.a)}||${this.cond(e.b)})`;
        if (BOOL.has(e.op)) return this.expr(e);
    }
    return `$t(${this.expr(e)})`;
  }
  wrap(s) { return /^[\w$]+\(.*\)$|^\(.*\)$|^\w+$/.test(s) && !/\)[^)]*\(/.test(s.slice(1, -1)) ? s : `(${s})`; }
  constant(e) { return e.t === 'Str' || e.t === 'Num' || e.t === 'Nil' || e.t === 'True' || e.t === 'False'; }
  expr(e) {
    switch (e.t) {
      case 'Nil': return 'undefined';
      case 'True': return 'true';
      case 'False': return 'false';
      case 'Num': return e.v === Infinity ? 'Infinity' : String(e.v);
      case 'Str': return str(e.v);
      case 'Dots': return '$v[0]';
      case 'Func': return `(${this.func(e)})`;
      case 'Paren': return this.isMulti(e.e) ? this.expr(e.e) : `(${this.expr(e.e)})`;
      case 'Name': return e.v ? this.id(e.v) : this.global(e.n);
      case 'Index': {
        const n = this.path(e);
        if (n && this.opt.hoist) return this.global(n);
        if (this.opt.hoist && e.k.t === 'Str' && e.o.t === 'Index' && e.o.k.t === 'Str' && e.o.o.t === 'Name' && !e.o.o.v && e.o.o.n === 'Enum') return this.global(`Enum.${e.o.k.v}.${e.k.v}`);
        return `$i(${this.expr(e.o)},${this.expr(e.k)})`;
      }
      case 'Call': case 'Method': { const [c, single] = this.callcode(e); return single ? c : `$1(${c})`; }
      case 'Un':
        if (e.op === 'not') return `!${this.wrap(this.cond(e.a))}`;
        if (e.op === '-') return e.a.t === 'Num' ? `(-${e.a.v})` : `$neg(${this.expr(e.a)})`;
        return `$len(${this.expr(e.a)})`;
      case 'Bin': {
        const { op, a, b } = e;
        if (op === 'and') {
          if (this.isBool(a)) return `(${this.cond(a)}?${this.expr(b)}:false)`;
          if (a.t === 'Name' && a.v) return `($n(${this.expr(a)})?${this.expr(a)}:${this.expr(b)})`;
          this.f.T = true;
          return `($n(T=${this.expr(a)})?T:${this.expr(b)})`;
        }
        if (op === 'or') {
          if (this.isBool(a)) return `(${this.cond(a)}?true:${this.expr(b)})`;
          if (a.t === 'Name' && a.v) return `($t(${this.expr(a)})?${this.expr(a)}:${this.expr(b)})`;
          this.f.T = true;
          return `($t(T=${this.expr(a)})?T:${this.expr(b)})`;
        }
        const x = this.expr(a), y = this.expr(b);
        switch (op) {
          case '==': return this.constant(a) || this.constant(b) ? `(${x}===${y})` : `$eq(${x},${y})`;
          case '~=': return this.constant(a) || this.constant(b) ? `(${x}!==${y})` : `!$eq(${x},${y})`;
          case '<': return `$lt(${x},${y})`;
          case '>': return `$gt(${x},${y})`;
          case '<=': return `$le(${x},${y})`;
          case '>=': return `$ge(${x},${y})`;
        }
        return `${ARITH[op]}(${x},${y})`;
      }
      case 'IfEx': return `(${this.cond(e.c)}?${this.expr(e.a)}:${this.expr(e.b)})`;
      case 'Interp': return e.parts.length ? `(${e.parts.map((p) => (p.t === 'Str' ? str(p.v) : `$str(${this.expr(p)})`)).join('+')})` : '""';
      case 'Table': {
        const arr = [], hash = [];
        e.items.forEach(([k, v], i) => {
          if (k) hash.push(`${this.expr(k)},${this.expr(v)}`);
          else if (i === e.items.length - 1 && this.isMulti(v)) arr.push(v.t === 'Dots' ? '...$v' : `...$many(${this.multi(v)})`);
          else arr.push(this.expr(v));
        });
        if (!arr.length && !hash.length) return '$new()';
        return `$new(${arr.length ? `[${arr.join(',')}]` : '0'}${hash.length ? `,[${hash.join(',')}]` : ''})`;
      }
    }
    throw new Error('expr ' + e.t);
  }
}

const HELPERS = '$G,$i,$set,$m,$f,$1,$many,$sync,$t,$n,$new,$str,$add,$sub,$mul,$div,$mod,$pow,$idiv,$cat,$neg,$len,$eq,$lt,$gt,$le,$ge,$num,$iter,$pairs,$ipairs,$pcall,$g,$G0,$L,$w';

// options: min (short names), hoist (globals are read once, at the start), lines (remember the current line), solid (names of tables whose functions never change), guard (gives up on loops that never end)
export function compile(source, options = {}) {
  const parser = new Parser(toBytes(source));
  const main = parser.chunk();
  const coder = new Coder(parser, main, options);
  const body = coder.func(main);
  let head = '';
  if (options.hoist) {
    const lines = [];
    for (const [name, id] of coder.lib) {
      const parts = name.split('.');
      let code = `$g(${str(parts[0])})`;
      for (const p of parts.slice(1)) code = `$i(${code},${str(p)})`;
      lines.push(`${id}=${code}`);
    }
    if (lines.length) head = `const ${lines.join(',')};`;
  }
  return { code: `const {${HELPERS}}=$R;${head}return ${body}`, stats: { functions: parser.funcs.length, plain: parser.funcs.filter((f) => f.plain).length } };
}

// what stands at the top level of a script: { line, kind, names, from, method } for every statement, `end` is the last line it may use
export function outline(source) {
  const src = toBytes(source), parser = new Parser(src), list = [], lines = src.split('\n');
  for (const s of parser.chunk().body) {
    const e = s.t === 'Local' ? s.es[0] : s.t === 'Call' ? s.e : null, call = e && e.t === 'Method' ? e : null;
    list.push({ line: s.l, kind: s.t, names: s.t === 'Local' ? s.vs.map((v) => v.n) : [], from: call && call.o.t === 'Name' ? call.o.n : null, method: call ? call.n : null, loads: !!(e && e.t === 'Call' && e.f.t === 'Call') });
  }
  list.forEach((s, i) => { let end = i + 1 < list.length ? list[i + 1].line - 1 : lines.length; while (end > s.line && !lines[end - 1].trim()) end--; s.end = end; });
  return list;
}

// ---------------------------------------------------------------- string patterns

const SPECIALS = /[\^$*+?.()[\]%-]/;
function classMatch(c, cl) {
  let r;
  const code = c.charCodeAt(0);
  switch (cl.toLowerCase()) {
    case 'a': r = (code >= 65 && code <= 90) || (code >= 97 && code <= 122); break;
    case 'd': r = code >= 48 && code <= 57; break;
    case 'l': r = code >= 97 && code <= 122; break;
    case 's': r = code === 32 || (code >= 9 && code <= 13); break;
    case 'u': r = code >= 65 && code <= 90; break;
    case 'w': r = (code >= 48 && code <= 57) || (code >= 65 && code <= 90) || (code >= 97 && code <= 122); break;
    case 'x': r = (code >= 48 && code <= 57) || (code >= 65 && code <= 70) || (code >= 97 && code <= 102); break;
    case 'p': r = (code >= 33 && code <= 47) || (code >= 58 && code <= 64) || (code >= 91 && code <= 96) || (code >= 123 && code <= 126); break;
    case 'c': r = code < 32 || code === 127; break;
    case 'g': r = code > 32 && code < 127; break;
    default: return cl === c;
  }
  return cl >= 'A' && cl <= 'Z' ? !r : r;
}
class Matcher {
  constructor(s, p) { this.s = s; this.p = p; this.level = 0; this.cap = []; this.depth = 0; }
  classEnd(p) {
    const pat = this.p;
    if (p >= pat.length) fail('malformed pattern (ends with \'%\')');
    const c = pat[p++];
    if (c === '%') { if (p >= pat.length) fail("malformed pattern (ends with '%')"); return p + 1; }
    if (c === '[') {
      if (pat[p] === '^') p++;
      do {
        if (p >= pat.length) fail("malformed pattern (missing ']')");
        if (pat[p++] === '%') p++;
      } while (pat[p] !== ']' || p >= pat.length);
      return p + 1;
    }
    return p;
  }
  setMatch(c, p, e) {
    const pat = this.p;
    let yes = true;
    if (pat[p + 1] === '^') { yes = false; p++; }
    while (++p < e) {
      if (pat[p] === '%') { p++; if (classMatch(c, pat[p])) return yes; }
      else if (pat[p + 1] === '-' && p + 2 < e) { p += 2; if (pat[p - 2] <= c && c <= pat[p]) return yes; }
      else if (pat[p] === c) return yes;
    }
    return !yes;
  }
  single(s, p, ep) {
    if (s >= this.s.length) return false;
    const c = this.s[s];
    switch (this.p[p]) {
      case '.': return true;
      case '%': return classMatch(c, this.p[p + 1]);
      case '[': return this.setMatch(c, p, ep - 1);
      default: return this.p[p] === c;
    }
  }
  match(s, p) {
    if (++this.depth > 220) { this.depth--; fail('pattern too complex'); }
    try {
      for (;;) {
        const pat = this.p;
        if (p >= pat.length) return s;
        switch (pat[p]) {
          case '(': return pat[p + 1] === ')' ? this.start(s, p + 2, -2) : this.start(s, p + 1, -1);
          case ')': return this.end(s, p + 1);
          case '$': if (p + 1 === pat.length) return s === this.s.length ? s : -1; break;
          case '%': {
            const n = pat[p + 1];
            if (n === 'b') { s = this.balance(s, p + 2); if (s === -1) return -1; p += 4; continue; }
            if (n === 'f') {
              p += 2;
              const ep = this.classEnd(p);
              const prev = s === 0 ? '\0' : this.s[s - 1], cur = s < this.s.length ? this.s[s] : '\0';
              if (!this.setMatch(prev, p, ep - 1) && this.setMatch(cur, p, ep - 1)) { p = ep; continue; }
              return -1;
            }
            if (n >= '0' && n <= '9') {
              const l = this.checkCap(n), c = this.cap[l];
              const t = this.s.substr(c.s, c.l);
              if (this.s.startsWith(t, s)) { s += t.length; p += 2; continue; }
              return -1;
            }
          }
        }
        const ep = this.classEnd(p), m = this.single(s, p, ep), q = pat[ep];
        if (q === '?') { if (m) { const r = this.match(s + 1, ep + 1); if (r !== -1) return r; } p = ep + 1; continue; }
        if (q === '+') return m ? this.max(s + 1, p, ep) : -1;
        if (q === '*') return this.max(s, p, ep);
        if (q === '-') {
          for (;;) {
            const r = this.match(s, ep + 1);
            if (r !== -1) return r;
            if (this.single(s, p, ep)) s++; else return -1;
          }
        }
        if (!m) return -1;
        s++;
        p = ep;
      }
    } finally { this.depth--; }
  }
  max(s, p, ep) {
    let i = 0;
    while (this.single(s + i, p, ep)) i++;
    for (; i >= 0; i--) { const r = this.match(s + i, ep + 1); if (r !== -1) return r; }
    return -1;
  }
  start(s, p, what) {
    this.cap[this.level] = { s, l: what };
    this.level++;
    const r = this.match(s, p);
    if (r === -1) this.level--;
    return r;
  }
  end(s, p) {
    let l = -1;
    for (let i = this.level - 1; i >= 0; i--) if (this.cap[i].l === -1) { l = i; break; }
    if (l < 0) fail('invalid pattern capture');
    this.cap[l].l = s - this.cap[l].s;
    const r = this.match(s, p);
    if (r === -1) this.cap[l].l = -1;
    return r;
  }
  checkCap(c) { const l = c.charCodeAt(0) - 49; if (l < 0 || l >= this.level || this.cap[l].l === -1) fail(`invalid capture index %${l + 1}`); return l; }
  balance(s, p) {
    if (s >= this.s.length || this.s[s] !== this.p[p]) return -1;
    const b = this.p[p], e = this.p[p + 1];
    let n = 1;
    for (let i = s + 1; i < this.s.length; i++) {
      if (this.s[i] === e) { if (--n === 0) return i + 1; } else if (this.s[i] === b) n++;
    }
    return -1;
  }
  get(i, s, e) {
    if (i >= this.level) { if (i === 0) return this.s.slice(s, e); fail(`invalid capture index %${i + 1}`); }
    const c = this.cap[i];
    if (c.l === -1) fail('unfinished capture');
    return c.l === -2 ? c.s + 1 : this.s.substr(c.s, c.l);
  }
  all(s, e, whole) {
    const n = this.level === 0 && whole ? 1 : this.level, out = [];
    for (let i = 0; i < n; i++) out.push(this.get(i, s, e));
    return out;
  }
}

function findStr(s, p, init, plain, find) {
  s = argstr(s, 1, find ? 'find' : 'match');
  p = argstr(p, 2, find ? 'find' : 'match');
  let i = init === undefined ? 0 : init > 0 ? init - 1 : init < 0 ? Math.max(0, s.length + init) : 0;
  if (i > s.length) return undefined;
  if (find && (truthy(plain) || !SPECIALS.test(p))) {
    const at = s.indexOf(p, i);
    return at < 0 ? undefined : [at + 1, at + p.length];
  }
  const anchor = p[0] === '^';
  if (anchor) p = p.slice(1);
  do {
    const m = new Matcher(s, p), e = m.match(i, 0);
    if (e !== -1) return find ? [i + 1, e, ...m.all(i, e, false)] : m.all(i, e, true);
    i++;
  } while (i <= s.length && !anchor);
  return undefined;
}
function gsub(s, p, r, max) {
  s = argstr(s, 1, 'gsub');
  p = argstr(p, 2, 'gsub');
  if (typeof r === 'number') r = numstr(r);
  const anchor = p[0] === '^';
  if (anchor) p = p.slice(1);
  if (max === undefined) max = Infinity;
  let i = 0, n = 0, out = '';
  while (n < max) {
    const m = new Matcher(s, p), e = m.match(i, 0);
    if (e !== -1) {
      n++;
      const whole = s.slice(i, e);
      let v;
      if (typeof r === 'string') {
        v = r.replace(/%(.?)/g, (_, c) => {
          if (c === '0') return whole;
          if (c >= '1' && c <= '9') return tostr(m.get(c.charCodeAt(0) - 49, i, e));
          return c;
        });
      } else if (typeof r === 'function') v = one(sync(r(...m.all(i, e, true))));
      else if (r instanceof LuaTable) v = index(r, m.get(0, i, e));
      else fail(`invalid argument #3 to 'gsub' (string/function/table expected, got ${luaTypeof(r)})`);
      if (falsy(v)) out += whole;
      else if (typeof v === 'string' || typeof v === 'number') out += tostr(v);
      else fail(`invalid replacement value (a ${luaTypeof(v)})`);
    }
    if (e !== -1 && e > i) i = e;
    else if (i < s.length) out += s[i++];
    else break;
    if (anchor) break;
  }
  return [out + s.slice(i), n];
}
const argstr = (v, n, f) => (typeof v === 'string' ? v : typeof v === 'number' ? numstr(v) : fail(`invalid argument #${n} to '${f}' (string expected, got ${v === undefined ? 'no value' : luaTypeof(v)})`));
const argnum = (v, n, f) => {
  if (typeof v === 'number') return v;
  const x = typeof v === 'string' ? tonum(v) : undefined;
  return x !== undefined ? x : fail(`invalid argument #${n} to '${f}' (number expected, got ${v === undefined ? 'no value' : luaTypeof(v)})`);
};
const argtab = (v, n, f) => (v instanceof LuaTable ? v : fail(`invalid argument #${n} to '${f}' (table expected, got ${v === undefined ? 'no value' : luaTypeof(v)})`));

function format(f, ...args) {
  f = argstr(f, 1, 'format');
  let n = 0;
  return f.replace(/%(?:%|([-+ #0]*)(\d*)(?:\.(\d*))?([a-zA-Z*]))/g, (whole, flags, width, prec, c) => {
    if (whole === '%%') return '%';
    const v = args[n++];
    if (n > args.length) fail(`missing argument #${n + 1} to 'format'`);
    let s;
    switch (c) {
      case 'd': case 'i': case 'u': { const x = Math.trunc(argnum(v, n + 1, 'format')); s = String(Math.abs(x)); if (prec !== undefined) s = s.padStart(Number(prec), '0'); s = (x < 0 ? '-' : flags.includes('+') ? '+' : flags.includes(' ') ? ' ' : '') + s; break; }
      case 'c': s = String.fromCharCode(argnum(v, n + 1, 'format')); break;
      case 'x': case 'X': case 'o': { const x = Math.trunc(argnum(v, n + 1, 'format')); s = (x < 0 ? BigInt.asUintN(64, BigInt(x)) : x).toString(c === 'o' ? 8 : 16); if (prec !== undefined) s = s.padStart(Number(prec), '0'); if (c === 'X') s = s.toUpperCase(); break; }
      case 'f': case 'F': { const x = argnum(v, n + 1, 'format'); s = Number.isFinite(x) ? x.toFixed(prec === undefined ? 6 : Math.min(100, Number(prec))) : numstr(x); if (flags.includes('+') && x >= 0) s = '+' + s; break; }
      case 'e': case 'E': { const x = argnum(v, n + 1, 'format'); s = x.toExponential(prec === undefined ? 6 : Number(prec)).replace(/e([+-])(\d)$/, 'e$10$2'); if (c === 'E') s = s.toUpperCase(); break; }
      case 'g': case 'G': {
        const x = argnum(v, n + 1, 'format');
        const p = prec === undefined ? 6 : Number(prec) || 1;
        if (!Number.isFinite(x)) s = numstr(x);
        else if (x === 0) s = '0';
        else {
          const e = Number(x.toExponential(p - 1).split('e')[1]);
          if (e < -4 || e >= p) s = x.toExponential(p - 1).replace(/\.?0+e/, 'e').replace(/e([+-])(\d)$/, 'e$10$2');
          else { s = x.toFixed(Math.max(0, p - 1 - e)); if (s.includes('.')) s = s.replace(/\.?0+$/, ''); }
        }
        break;
      }
      case 's': case '*': s = tostr(v); if (prec !== undefined) s = s.slice(0, Number(prec)); break;
      case 'q': return '"' + tostr(v).replace(/[\\"\n]/g, (x) => (x === '\n' ? '\\\n' : '\\' + x)) + '"';
      default: fail(`invalid conversion '%${c}' to 'format'`);
    }
    const w = Number(width || 0);
    if (s.length < w) {
      if (flags.includes('-')) s = s.padEnd(w);
      else if (flags.includes('0') && 'diuxXfeEgG'.includes(c)) { const sign = /^[+-]/.test(s) ? s[0] : ''; s = sign + s.slice(sign.length).padStart(w - sign.length, '0'); }
      else s = s.padStart(w);
    }
    return s;
  });
}

// ---------------------------------------------------------------- the machine

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

class Thread {
  constructor(f) { this.f = f; this.g = null; this.state = 'suspended'; this.line = 0; }
  get $type() { return 'thread'; }
  $index() { return fail('attempt to index a thread value'); }
}

export const TIMEOUT = 'Script timeout: exhausted allowed execution time';

export class Machine {
  constructor() {
    this.G = new LuaTable();
    this.now = 0;
    this.epoch = Date.now() / 1000;
    this.queue = [];
    this.line = { n: 0 };
    this.laps = 0; this.limit = 1.5; this.until = 0; this.spent = false; this.dead = false;
    this.cur = null;
    this.onPrint = () => {};
    this.onError = (err, where) => console.error('[lua]', where || '', err);
    this.libs();
    const G = this.G;
    this.R = {
      $G: Gen, $i: index, $set: setindex, $m: method, $f: call, $1: one, $many: many, $sync: sync, $t: truthy, $n: falsy,
      $new: table, $str: tostr, $add: add, $sub: sub, $mul: mul, $div: div, $mod: mod, $pow: pow, $idiv: idiv, $cat: concat, $neg: neg, $len: len,
      $eq: equal, $lt: lt, $gt: (a, b) => lt(b, a), $le: le, $ge: (a, b) => le(b, a), $num: fornum, $iter: iterate,
      $pairs: (t, ...rest) => {
        if (t instanceof LuaTable) {
          if (t.mt !== null) { const h = t.mt.get('__pairs') || t.mt.get('__iter'); if (h !== undefined) return iterate(...many(sync(call(h)(t)))); }
          return new TableIter(t);
        }
        return fail(`invalid argument #1 to 'pairs' (table expected, got ${rest.length ? '' : luaTypeof(t)})`);
      },
      $ipairs: (t) => (t instanceof LuaTable ? new ArrayIter(t) : fail(`invalid argument #1 to 'ipairs' (table expected, got ${luaTypeof(t)})`)),
      $pcall: (f, ...a) => { try { return [true, ...many(sync(call(f)(...a)))]; } catch (e) { return [false, this.caught(e)]; } },
      $g: (n) => G.get(n), $G0: G, $L: this.line, $w: () => { if (++this.laps > 2000 || this.spent) this.clock(); },
    };
  }
  // a script gets `limit` seconds in one go, as in Roblox; the next turn of the page starts a new count
  clock() {
    this.laps = 0;
    if (this.spent) fail(TIMEOUT);
    const t = performance.now();
    if (!this.until) { this.until = t + this.limit * 1000; queueMicrotask(() => { this.until = 0; this.spent = false; }); } else if (t > this.until) { this.spent = true; if (this.onTimeout) this.onTimeout(); fail(TIMEOUT); }
  }
  // JavaScript's own errors turned into Lua ones
  caught(e) {
    if (e instanceof LuaError) return this.tell && e.line === undefined && typeof e.value === 'string' && this.line.n ? `${this.chunk || 'Script'}:${this.line.n}: ${e.value}` : e.value;
    if (e instanceof RangeError && /call stack/i.test(e.message)) return 'stack overflow';
    if (this.debug) console.error(e);
    return String(e && e.message ? e.message : e);
  }
  load(code) { return new Function('$R', code)(this.R); }
  run(source, options) { return this.load(compile(source, options).code); }

  resume(th, args) {
    if (th.state !== 'suspended') return [false, `cannot resume ${th.state === 'dead' ? 'dead' : 'non-suspended'} coroutine`];
    const prev = this.cur, held = barrier, at = this.line.n;
    if (prev) prev.state = 'normal';
    this.cur = th;
    this.line.n = th.line;
    barrier = 0;
    th.state = 'running';
    try {
      let r;
      if (th.g === null) {
        r = call(th.f)(...args);
        if (!(r instanceof Gen)) { th.state = 'dead'; return [true, ...many(r)]; }
        th.g = r;
        r = r.next();
      } else r = th.g.next(args.length === 1 ? args[0] : args);
      if (r.done) { th.state = 'dead'; return [true, ...many(r.value)]; }
      if (th.state === 'running') th.state = 'suspended';
      return [true, ...r.value];
    } catch (e) {
      th.state = 'dead';
      th.error = e;
      return [false, this.caught(e)];
    } finally {
      th.line = this.line.n;
      this.line.n = at;
      barrier = held;
      this.cur = prev;
      if (prev) prev.state = 'running';
    }
  }
  // nothing in this script runs any more
  halt() { this.dead = true; this.queue = []; }
  // runs f on its own thread; errors go to onError
  spawn(f, args, where) {
    const th = f instanceof Thread ? f : new Thread(f);
    if (this.dead) return th;
    const r = this.resume(th, args);
    if (!r[0]) this.onError(r[1], where || 'task', th.error);
    return th;
  }
  fire(f, args) {
    if (this.dead) return;
    const at = this.line.n;
    this.line.n = 0;
    try {
      const r = f(...args);
      if (r instanceof Gen) {
        const th = new Thread(f);
        th.g = r;
        th.line = this.line.n;
        const back = this.kick(th);
        if (back) this.onError(back.value, 'event', back.error);
      }
    } catch (e) { this.onError(this.caught(e), 'event', e); } finally { this.line.n = at; }
  }
  kick(th) {
    const prev = this.cur, held = barrier, at = this.line.n;
    if (prev) prev.state = 'normal';
    this.cur = th;
    this.line.n = th.line;
    barrier = 0;
    th.state = 'running';
    try {
      const r = th.g.next();
      th.state = r.done ? 'dead' : 'suspended';
      return null;
    } catch (e) { th.state = 'dead'; return { value: this.caught(e), error: e }; } finally { th.line = this.line.n; this.line.n = at; barrier = held; this.cur = prev; if (prev) prev.state = 'running'; }
  }
  later(at, th, args) { this.queue.push({ at, th, args, from: this.now }); }
  // resumes everything whose time has come
  step() {
    if (!this.queue.length) return;
    const due = [], rest = [];
    for (const q of this.queue) (q.at <= this.now + 1e-9 && q.from < this.now ? due : rest).push(q);
    this.queue = rest;
    for (const q of due) {
      if (this.dead) return;
      if (q.th.state !== 'suspended' || q.th.cancelled) continue;
      const r = this.resume(q.th, q.args || [this.now - q.from]);
      if (!r[0]) this.onError(r[1], 'task', q.th.error);
    }
  }
  lib(name, fns) {
    const t = new LuaTable();
    for (const k in fns) { if (typeof fns[k] === 'function') fns[k].$native = true; t.set(k, fns[k]); }
    if (name) this.G.set(name, t);
    return t;
  }

  libs() {
    const vm = this, G = this.G;
    const set = (o) => { for (const k in o) { if (typeof o[k] === 'function') o[k].$native = true; G.set(k, o[k]); } };
    const rnd = (a, b) => {
      if (a === undefined) return Math.random();
      a = argnum(a, 1, 'random');
      if (b === undefined) { b = a; a = 1; }
      b = argnum(b, 2, 'random');
      if (b < a) fail("invalid argument #1 to 'random' (interval is empty)");
      return Math.floor(Math.random() * (Math.floor(b) - Math.ceil(a) + 1)) + Math.ceil(a);
    };
    const m1 = (name, f) => (x) => f(typeof x === 'number' ? x : argnum(x, 1, name));
    this.lib('math', {
      pi: Math.PI, huge: Infinity,
      floor: m1('floor', Math.floor), ceil: m1('ceil', Math.ceil), abs: m1('abs', Math.abs), sqrt: m1('sqrt', Math.sqrt), sin: m1('sin', Math.sin), cos: m1('cos', Math.cos), tan: m1('tan', Math.tan),
      asin: m1('asin', Math.asin), acos: m1('acos', Math.acos), exp: m1('exp', Math.exp), sinh: m1('sinh', Math.sinh), cosh: m1('cosh', Math.cosh), tanh: m1('tanh', Math.tanh),
      atan: (y, x) => (x === undefined ? Math.atan(argnum(y, 1, 'atan')) : Math.atan2(argnum(y, 1, 'atan'), argnum(x, 2, 'atan'))),
      atan2: (y, x) => Math.atan2(argnum(y, 1, 'atan2'), argnum(x, 2, 'atan2')),
      deg: m1('deg', (x) => (x * 180) / Math.PI), rad: m1('rad', (x) => (x * Math.PI) / 180),
      log: (x, b) => (b === undefined ? Math.log(argnum(x, 1, 'log')) : b === 2 ? Math.log2(x) : b === 10 ? Math.log10(x) : Math.log(x) / Math.log(b)), log10: m1('log10', Math.log10),
      pow: (a, b) => argnum(a, 1, 'pow') ** argnum(b, 2, 'pow'), fmod: (a, b) => argnum(a, 1, 'fmod') % argnum(b, 2, 'fmod'),
      modf: (x) => { const i = Math.trunc(argnum(x, 1, 'modf')); return [i, x - i]; },
      max: (a, ...r) => { let v = argnum(a, 1, 'max'); for (let i = 0; i < r.length; i++) { const x = argnum(r[i], i + 2, 'max'); if (x > v) v = x; } return v; },
      min: (a, ...r) => { let v = argnum(a, 1, 'min'); for (let i = 0; i < r.length; i++) { const x = argnum(r[i], i + 2, 'min'); if (x < v) v = x; } return v; },
      clamp: (x, a, b) => { argnum(x, 1, 'clamp'); argnum(a, 2, 'clamp'); argnum(b, 3, 'clamp'); if (a > b) fail('max must be greater than or equal to min'); return x < a ? a : x > b ? b : x; },
      sign: m1('sign', Math.sign), round: m1('round', (x) => (x < 0 ? -Math.round(-x) : Math.round(x))),
      lerp: (a, b, t) => a + (b - a) * t, map: (x, a, b, c, d) => c + ((x - a) * (d - c)) / (b - a),
      random: rnd, randomseed: () => undefined,
      noise: (x = 0, y = 0, z = 0) => noise(x, y, z),
    });
    const sidx = (i, n, d) => { if (i === undefined) return d; return i < 0 ? Math.max(n + i + 1, d === 1 ? 1 : 0) : i; };
    stringLib = this.lib('string', {
      len: (s) => argstr(s, 1, 'len').length, upper: (s) => argstr(s, 1, 'upper').replace(/[a-z]+/g, (x) => x.toUpperCase()), lower: (s) => argstr(s, 1, 'lower').replace(/[A-Z]+/g, (x) => x.toLowerCase()),
      reverse: (s) => argstr(s, 1, 'reverse').split('').reverse().join(''),
      sub: (s, i, j) => { s = argstr(s, 1, 'sub'); const n = s.length; let a = sidx(i, n, 1), b = j === undefined ? n : j < 0 ? n + j + 1 : j; if (a < 1) a = 1; if (b > n) b = n; return a > b ? '' : s.slice(a - 1, b); },
      byte: (s, i, j) => { s = argstr(s, 1, 'byte'); const a = sidx(i, s.length, 1); let b = j === undefined ? a : j < 0 ? s.length + j + 1 : j; if (b > s.length) b = s.length; const out = []; for (let k = Math.max(1, a); k <= b; k++) out.push(s.charCodeAt(k - 1)); return out; },
      char: (...a) => String.fromCharCode(...a), rep: (s, n, sep) => { s = argstr(s, 1, 'rep'); n = Math.max(0, Math.floor(argnum(n, 2, 'rep'))); if (s.length * n > 6.7e7) fail('resulting string too large'); return sep === undefined ? s.repeat(n) : Array(n).fill(s).join(sep); },
      format, find: (s, p, i, plain) => findStr(s, p, i, plain, true), match: (s, p, i) => findStr(s, p, i, false, false), gsub,
      gmatch: (s, p) => {
        s = argstr(s, 1, 'gmatch'); p = argstr(p, 2, 'gmatch');
        let i = 0, last = -1;
        return () => {
          for (; i <= s.length; i++) {
            const m = new Matcher(s, p), e = m.match(i, 0);
            if (e !== -1 && e !== last) { const r = m.all(i, e, true); i = last = e; return r; }
          }
          return undefined;
        };
      },
      split: (s, sep) => table(argstr(s, 1, 'split').split(sep === undefined ? ',' : sep)),
    });
    const T = (f, name) => (t, ...a) => f(argtab(t, 1, name), ...a);
    this.lib('table', {
      insert: (...a) => {
        const t = argtab(a[0], 1, 'insert');
        if (t.frozen) fail('attempt to modify a readonly table');
        if (a.length === 2) { if (a[1] !== undefined) t.set(t.a.length + 1, a[1]); return undefined; }
        if (a.length !== 3) fail("wrong number of arguments to 'insert'");
        const p = argnum(a[1], 2, 'insert'), n = t.a.length;
        if (p === n + 1 || p > n) t.set(p, a[2]); else if (p >= 1) { if (a[2] !== undefined) t.a.splice(p - 1, 0, a[2]); } else t.set(p, a[2]);
        return undefined;
      },
      remove: T((t, p) => {
        const n = t.a.length;
        if (t.frozen) fail('attempt to modify a readonly table');
        if (p === undefined) { const v = t.a.pop(); while (t.a.length && t.a[t.a.length - 1] === undefined) t.a.pop(); return v; }
        if (p < 1 || p > n) { const v = t.get(p); if (v !== undefined) t.set(p, undefined); return v; }
        const v = t.a.splice(p - 1, 1)[0];
        while (t.a.length && t.a[t.a.length - 1] === undefined) t.a.pop();
        return v;
      }, 'remove'),
      concat: T((t, sep = '', i = 1, j) => {
        const e = j === undefined ? t.a.length : j;
        let out = '';
        for (let k = i; k <= e; k++) {
          const v = t.get(k);
          if (typeof v !== 'string' && typeof v !== 'number') fail(`invalid value (${luaTypeof(v)}) at index ${k} in table for 'concat'`);
          out += (k > i ? sep : '') + tostr(v);
        }
        return out;
      }, 'concat'),
      sort: T((t, f) => {
        const less = f === undefined ? lt : (a, b) => truthy(one(sync(f(a, b))));
        t.a.sort((a, b) => (less(a, b) ? -1 : less(b, a) ? 1 : 0));
        return undefined;
      }, 'sort'),
      unpack: T((t, i = 1, j) => unpack(t, i, j), 'unpack'), pack: (...a) => { const n = a.length, t = table(a); t.set('n', n); return t; },
      find: T((t, v, i = 1) => { for (let k = i - 1; k < t.a.length; k++) if (equal(t.a[k], v)) return k + 1; return undefined; }, 'find'),
      clear: T((t) => { t.a.length = 0; t.h = null; return undefined; }, 'clear'), create: (n, v) => { if (!(n >= 0 && n <= 1.6e7)) fail("invalid argument #1 to 'create' (size out of range)"); return table(v === undefined ? [] : Array(Math.floor(n)).fill(v)); },
      clone: T((t) => { const c = new LuaTable(); c.a = t.a.slice(); c.h = t.h === null ? null : new Map(t.h); c.mt = t.mt; return c; }, 'clone'),
      move: T((a, f, e, t, b = a) => { const v = []; for (let k = f; k <= e; k++) v.push(a.get(k)); v.forEach((x, k) => setindex(b, t + k, x)); return b; }, 'move'),
      freeze: T((t) => { t.frozen = true; return t; }, 'freeze'), isfrozen: T((t) => t.frozen, 'isfrozen'), maxn: T((t) => t.a.length, 'maxn'), getn: T((t) => t.a.length, 'getn'),
      foreach: T((t, f) => { for (const it = new TableIter(t); ;) { const r = it.next(); if (r === null) return undefined; const v = one(sync(f(r[0], r[1]))); if (v !== undefined) return v; } }, 'foreach'),
    });
    const cps = (s) => { const out = []; for (let i = 0; i < s.length;) { const c = s.charCodeAt(i); const n = c < 128 ? 1 : c < 224 ? 2 : c < 240 ? 3 : 4; let v = n === 1 ? c : c & (n === 2 ? 31 : n === 3 ? 15 : 7); for (let k = 1; k < n; k++) v = (v << 6) | (s.charCodeAt(i + k) & 63); out.push([i + 1, v, n]); i += n; } return out; };
    this.lib('utf8', {
      charpattern: '[\x00-\x7F\xC2-\xF4][\x80-\xBF]*', char: (...a) => a.map((c) => toBytes(String.fromCodePoint(c))).join(''),
      len: (s, i = 1, j) => { s = argstr(s, 1, 'len'); if (/[\x80-\xff]/.test(s)) { try { decodeURIComponent(escape(s)); } catch { return [undefined, s.search(/[\x80-\xff]/) + 1]; } } const e = j === undefined || j === -1 ? s.length : j < 0 ? s.length + j + 1 : j; return cps(s).filter((c) => c[0] >= i && c[0] <= e).length; },
      codes: (s) => { const l = cps(argstr(s, 1, 'codes')); let i = 0; return () => (i < l.length ? [l[i][0], l[i++][1]] : undefined); },
      codepoint: (s, i = 1, j = i) => cps(argstr(s, 1, 'codepoint')).filter((c) => c[0] >= i && c[0] <= (j < 0 ? s.length + j + 1 : j)).map((c) => c[1]),
      offset: (s, n, i) => { const l = cps(argstr(s, 1, 'offset')); if (n > 0) { const at = i === undefined ? 0 : l.findIndex((c) => c[0] >= i); const c = l[(at < 0 ? l.length : at) + n - 1]; return c ? c[0] : (at < 0 ? l.length : at) + n - 1 === l.length ? s.length + 1 : undefined; } const at = i === undefined ? l.length : l.findIndex((c) => c[0] >= i); const c = l[(at < 0 ? l.length : at) + n]; return c ? c[0] : undefined; },
      graphemes: (s) => { const l = cps(s); let i = 0; return () => (i < l.length ? [l[i][0], l[i][0] + l[i++][2] - 1] : undefined); },
    });
    this.lib('bit32', {
      band: (...a) => a.reduce((x, y) => x & y, -1) >>> 0, bor: (...a) => a.reduce((x, y) => x | y, 0) >>> 0, bxor: (...a) => a.reduce((x, y) => x ^ y, 0) >>> 0, bnot: (a) => ~a >>> 0,
      lshift: (a, n) => (n > 31 ? 0 : n < 0 ? a >>> -n : (a << n) >>> 0), rshift: (a, n) => (n > 31 ? 0 : n < 0 ? (a << -n) >>> 0 : a >>> n), arshift: (a, n) => (a >> Math.min(31, n)) >>> 0,
      lrotate: (a, n) => ((a << (n & 31)) | (a >>> ((32 - n) & 31))) >>> 0, rrotate: (a, n) => ((a >>> (n & 31)) | (a << ((32 - n) & 31))) >>> 0,
      extract: (a, f, w = 1) => (a >>> f) & (w > 31 ? -1 : (1 << w) - 1), replace: (a, v, f, w = 1) => { const m = (1 << w) - 1; return ((a & ~(m << f)) | ((v & m) << f)) >>> 0; }, btest: (...a) => a.reduce((x, y) => x & y, -1) !== 0, countlz: (a) => Math.clz32(a), countrz: (a) => (a === 0 ? 32 : 31 - Math.clz32(a & -a)),
    });
    this.lib('os', {
      clock: () => vm.now, difftime: (a, b) => a - (b || 0),
      time: (t) => {
        if (t === undefined) return Math.floor(vm.epoch + vm.now);
        const g = (k, d) => { const v = t.get(k); return v === undefined ? d : v; };
        return Math.floor(Date.UTC(g('year', 1970), g('month', 1) - 1, g('day', 1), g('hour', 12), g('min', 0), g('sec', 0)) / 1000);
      },
      date: (f = '%c', at) => {
        let d = new Date((at === undefined ? vm.epoch + vm.now : at) * 1000);
        const utc = f[0] === '!';
        if (utc) { f = f.slice(1); d = new Date(d.getTime() + d.getTimezoneOffset() * 60000); }
        const p = (n, w = 2) => String(n).padStart(w, '0');
        const yday = Math.floor((new Date(d.getFullYear(), d.getMonth(), d.getDate()) - new Date(d.getFullYear(), 0, 1)) / 86400000 + 1.5);
        if (f.startsWith('*t')) return fromObject({ year: d.getFullYear(), month: d.getMonth() + 1, day: d.getDate(), hour: d.getHours(), min: d.getMinutes(), sec: d.getSeconds(), wday: d.getDay() + 1, yday, isdst: false });
        const one = (c) => ({ Y: d.getFullYear(), y: p(d.getFullYear() % 100), m: p(d.getMonth() + 1), d: p(d.getDate()), H: p(d.getHours()), M: p(d.getMinutes()), S: p(d.getSeconds()), I: p(d.getHours() % 12 || 12), p: d.getHours() < 12 ? 'AM' : 'PM', a: DAYS[d.getDay()].slice(0, 3), A: DAYS[d.getDay()], b: MONTHS[d.getMonth()].slice(0, 3), B: MONTHS[d.getMonth()], j: p(yday, 3), w: d.getDay(), '%': '%' }[c]);
        return f.replace(/%c/g, '%a %b %d %H:%M:%S %Y').replace(/%x/g, '%m/%d/%y').replace(/%X/g, '%H:%M:%S').replace(/%(.)/g, (w, c) => { const v = one(c); return v === undefined ? w : String(v); });
      },
    });
    const pcall = function* (f, ...a) {
      try {
        let r = call(f)(...a);
        if (r instanceof Gen) r = yield* r;
        return [true, ...many(r)];
      } catch (e) { return [false, vm.caught(e)]; }
    };
    const xpcall = function* (f, h, ...a) {
      try {
        let r = call(f)(...a);
        if (r instanceof Gen) r = yield* r;
        return [true, ...many(r)];
      } catch (e) {
        let r = call(h)(vm.caught(e));
        if (r instanceof Gen) r = yield* r;
        return [false, ...many(r)];
      }
    };
    const meta = (v) => { const m = v instanceof LuaTable ? v.mt : null; if (!m) return undefined; const p = m.get('__metatable'); return p !== undefined ? p : m; };
    set({
      _VERSION: 'Luau', type: luaType, typeof: luaTypeof, tostring: (v) => tostr(v), tonumber: (v, b) => tonum(v, b), next: NEXT, pcall, xpcall,
      ipairs: (t) => (t instanceof LuaTable ? [IPAIRS, t, 0] : fail(`invalid argument #1 to 'ipairs' (table expected, got ${luaTypeof(t)})`)),
      pairs: (t) => (t instanceof LuaTable ? [NEXT, t, undefined] : fail(`invalid argument #1 to 'pairs' (table expected, got ${luaTypeof(t)})`)),
      select: (n, ...a) => (n === '#' ? a.length : n < 0 ? a.slice(n) : a.slice(n - 1)), unpack: (t, i = 1, j) => unpack(argtab(t, 1, 'unpack'), i, j),
      setmetatable: (t, m) => { argtab(t, 1, 'setmetatable'); if (t.mt !== null && t.mt.get('__metatable') !== undefined) fail('cannot change a protected metatable'); t.mt = m === undefined ? null : m; return t; }, getmetatable: meta,
      rawget: (t, k) => argtab(t, 1, 'rawget').get(k), rawset: (t, k, v) => { argtab(t, 1, 'rawset').set(k, v); return t; }, rawequal: (a, b) => a === b, rawlen: (t) => (typeof t === 'string' ? t.length : t.a.length),
      error: (v, level = 1) => { throw new LuaError(typeof v === 'string' && level > 0 && vm.line.n ? `${vm.chunk || 'Script'}:${vm.line.n}: ${v}` : v, vm.line.n); },
      assert: (...a) => { if (falsy(a[0])) throw new LuaError(a.length > 1 ? a[1] : 'assertion failed!', vm.line.n); return a; },
      print: (...a) => vm.onPrint(a.map((v) => tostr(v)).join(' '), 'print'), warn: (...a) => vm.onPrint(a.map((v) => tostr(v)).join(' '), 'warn'),
      collectgarbage: () => 0, gcinfo: () => 0, newproxy: () => ({ $type: 'userdata' }),
    });
    G.set('_G', G);
    G.set('shared', new LuaTable());
    this.lib('coroutine', {
      create: (f) => new Thread(f), resume: (th, ...a) => vm.resume(th, a), status: (th) => th.state, running: () => [vm.cur || undefined, vm.cur === null], isyieldable: () => vm.cur !== null && barrier === 0,
      yield: function* (...a) { return yield a; }, close: (th) => { th.state = 'dead'; return true; },
      wrap: (f) => { const th = new Thread(f); return (...a) => { const r = vm.resume(th, a); if (!r[0]) throw new LuaError(r[1]); return r.slice(1); }; },
    });
    const wait = function* (t) {
      if (vm.cur === null) fail('attempt to yield from outside a coroutine');
      vm.later(vm.now + Math.max(0, typeof t === 'number' ? t : 0), vm.cur);
      return yield [];
    };
    const spawn = (f, ...a) => vm.spawn(f, a, 'task');
    const delay = (t, f, ...a) => { const th = f instanceof Thread ? f : new Thread(f); vm.later(vm.now + Math.max(0, t || 0), th, a); return th; };
    this.lib('task', { spawn, delay, wait, defer: (f, ...a) => delay(0, f, ...a), cancel: (th) => { th.cancelled = true; if (th.state === 'suspended') th.state = 'dead'; } });
    set({ wait: function* (t) { return yield* wait(t); }, spawn, delay, tick: () => vm.epoch + vm.now, time: () => vm.now, elapsedTime: () => vm.now });
    this.lib('debug', { traceback: (m) => (m === undefined ? '' : typeof m === 'object' && m.$type === 'thread' ? '' : m), info: (f, o) => (o === 'n' ? (typeof f === 'function' ? f.name || '' : '') : o === 's' ? 'Nyx' : o === 'l' ? vm.line.n : undefined), profilebegin: () => undefined, profileend: () => undefined });
  }
}

function unpack(t, i, j) {
  const e = j === undefined ? t.a.length : j;
  if (i === 1 && e === t.a.length) return t.a.slice();
  const out = [];
  for (let k = i; k <= e; k++) out.push(t.get(k));
  return out;
}

const PERM = [];
{ let s = 1337; const p = [...Array(256).keys()]; for (let i = 255; i > 0; i--) { s = (s * 16807) % 2147483647; const j = s % (i + 1); [p[i], p[j]] = [p[j], p[i]]; } for (let i = 0; i < 512; i++) PERM[i] = p[i & 255]; }
function noise(x, y, z) {
  const X = Math.floor(x) & 255, Y = Math.floor(y) & 255, Z = Math.floor(z) & 255;
  x -= Math.floor(x); y -= Math.floor(y); z -= Math.floor(z);
  const f = (t) => t * t * t * (t * (t * 6 - 15) + 10), l = (t, a, b) => a + t * (b - a);
  const g = (h, a, b, c) => { h &= 15; const u = h < 8 ? a : b, v = h < 4 ? b : h === 12 || h === 14 ? a : c; return ((h & 1) === 0 ? u : -u) + ((h & 2) === 0 ? v : -v); };
  const u = f(x), v = f(y), w = f(z), A = PERM[X] + Y, B = PERM[X + 1] + Y, a = PERM[A] + Z, b = PERM[A + 1] + Z, c = PERM[B] + Z, d = PERM[B + 1] + Z;
  return l(w, l(v, l(u, g(PERM[a], x, y, z), g(PERM[c], x - 1, y, z)), l(u, g(PERM[b], x, y - 1, z), g(PERM[d], x - 1, y - 1, z))), l(v, l(u, g(PERM[a + 1], x, y, z - 1), g(PERM[c + 1], x - 1, y, z - 1)), l(u, g(PERM[b + 1], x, y - 1, z - 1), g(PERM[d + 1], x - 1, y - 1, z - 1))));
}

export { fail, argnum, argstr, argtab, Thread, Gen };
