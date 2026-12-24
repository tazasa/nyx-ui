// What fits at a place in a script: methods after a colon, options inside a table, icons and themes inside quotes.
import { methods, fields, options, nested } from './known.js';
import { parts } from './parts.js';
import { names } from './icons.js';
import { themes } from './themes.js';

const TOKEN = /--\[\[[\s\S]*?(?:\]\]|$)|--[^\n]*|"(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])*'?|\[\[[\s\S]*?(?:\]\]|$)|\d[\w.]*|[A-Za-z_]\w*|\.\.\.?|[=~<>]=|\s+|[\s\S]/g;
const KIND = { CreateWindow: 'Window', AddTab: 'Tab', AddSection: 'Section' };
const KEYS = 'LeftShift RightShift LeftControl RightControl LeftAlt RightAlt Insert Delete Home End PageUp PageDown Backquote Tab CapsLock F1 F2 F3 F4 F5 F6 F7 F8 F9 F10 F11 F12 RightClick MiddleClick'.split(' ').concat([...'QERFGTYHVBNXZCJKLUIOPMWASD']);
const COLORISH = /color/i, WORDS = ['Theme', 'Rainbow', 'Accent', 'Accent2', 'Success', 'Warning', 'Danger', 'Text', 'SubText', 'Muted'];

// the variables of a script and what they hold
export function holders(text) {
  const map = new Map([['Nyx', 'Nyx']]);
  for (const m of text.matchAll(/\b([A-Za-z_]\w*)\s*=\s*(?:([A-Za-z_]\w*)\s*:\s*(\w+)|(loadstring)\s*\()/g)) {
    if (m[4]) map.set(m[1], 'Nyx'); else if (KIND[m[3]]) map.set(m[1], KIND[m[3]]); else if (/^Add/.test(m[3])) map.set(m[1], 'Element');
  }
  return map;
}

// reads the script up to the caret: which brackets are open, and whose they are
function place(text) {
  const stack = [], t = [];
  for (const m of text.matchAll(TOKEN)) {
    const w = m[0];
    if (/^(\s|--)/.test(w)) { if (m.index + w.length === text.length && /^--/.test(w) && !/\n$/.test(w)) return null; t.space = m.index + w.length; continue; }
    const a = t[t.length - 1], b = t[t.length - 2], c = t[t.length - 3];
    if (w === '(') stack.push({ open: '(', call: a && b && (b.w === ':' || b.w === '.') ? a.w : null, n: 0 });
    else if (w === '{') {
      const top = stack[stack.length - 1];
      let who = null;
      if (a && a.w === '=' && b) who = b.w;
      else if (a && b && b.w === ':' && /^\w/.test(a.w)) who = a.w;
      else if (top && top.open === '(' && top.call && top.n === 0) who = top.call;
      else if (top && top.open === '{') who = top.who ? top.who + '.' : null;
      stack.push({ open: '{', who, up: top && top.open === '{' ? top.who : null, had: new Set(), n: 0 });
    } else if (w === '[') stack.push({ open: '[' });
    else if (w === 'function') stack.push({ open: 'function' });
    else if (w === 'if' || w === 'do' || w === 'repeat') stack.push({ open: w });
    else if (w === ')' || w === ']' || w === '}' || w === 'end' || w === 'until') stack.pop();
    else if (w === ',') { const top = stack[stack.length - 1]; if (top) top.n++; }
    else if (w === '=' && a && stack.length && stack[stack.length - 1].had) stack[stack.length - 1].had.add(a.w);
    t.push({ w, at: m.index, c });
  }
  return { stack, t };
}

const lookup = (who, up) => nested[`${up}.${who}`] || (who.endsWith('.') && nested[`${up || ''}.${who.split('.').pop()}`]) || nested[who] || options[who] || null;
function tableOf(stack) {
  const top = stack[stack.length - 1];
  if (!top || top.open !== '{' || !top.who) return null;
  // Buttons of an action bar aren't the buttons of a dialog
  const chain = stack.filter((s) => s.who).map((s) => s.who);
  if (top.who.endsWith('.')) { const owner = chain[chain.length - 3]; const own = owner && nested[`${owner.replace(/^Add(?=ActionBar)/, 'Add')}.${top.who}`]; if (own) return own; }
  return lookup(top.who, top.up);
}

const seed = (o) => {
  const [n, type = '', def = '', , words] = o;
  if (COLORISH.test(n)) return `${n} = "|Theme|",`;
  if (words && words.length) return `${n} = "|${words[0]}|",`;
  if (/^function/.test(type)) return `${n} = function()\n\t||\nend,`;
  if (/^boolean/.test(type)) return `${n} = |${def === 'true' ? 'false' : 'true'}|,`;
  if (/^string/.test(type)) return `${n} = "||",`;
  if (/^(table|list|{)/.test(type)) return `${n} = { || },`;
  return `${n} = ||,`;
};

// { from, items: [{ text, kind, type, info, put, pic, tones }] } for a place, or null
export function hints(text, pos, asked) {
  const before = text.slice(0, pos), p = place(before);
  if (!p) return null;
  const { stack, t } = p, last = t[t.length - 1], prev = t[t.length - 2], prev2 = t[t.length - 3];
  const touching = last && last.at + last.w.length === pos;
  const top = stack[stack.length - 1];

  // inside quotes
  const q = touching && /^["']/.test(last.w) && (last.w.length === 1 || last.w[last.w.length - 1] !== last.w[0] || /\\.$/.test(last.w)) ? last.w[0] : null;
  if (q) {
    const typed = last.w.slice(1), from = last.at + 1, shut = text[pos] === q ? '' : q;
    let key = null, table = null;
    if (prev && prev.w === '=' && prev2) { key = prev2.w; table = tableOf(stack); } else if (top && top.open === '{' && top.who && COLORISH.test(top.who)) key = 'TextColor';
    if (prev && prev.w === '(' && prev2) key = { SetTheme: 'Theme', SetIcon: 'Icon', SetToggleKey: 'ToggleKey', SetTextColor: 'TextColor', SetPerformance: 'Performance' }[prev2.w] || null;
    if (!key) return null;
    const opt = table && table.find((o) => o[0] === key);
    const val = (v, more) => ({ text: v, kind: 'value', put: v + shut, over: true, ...more });
    let items;
    if (/Icon$/.test(key) || key === 'Icons') items = names.map((n) => val(n, { kind: 'icon', pic: n }));
    else if (key === 'Theme') items = Object.keys(themes).map((n) => val(n, { tones: themes[n] }));
    else if (COLORISH.test(key) && !(opt && opt[4] && opt[4].length > 1)) items = [...WORDS, ...Object.keys(themes)].map((n) => val(n, { tones: themes[n] || (n === 'Theme' ? {} : n === 'Rainbow' ? { a: 'ff5a5a', m: '5aff9c', b: '6a7dff' } : undefined), info: n === 'Theme' ? 'The gradient of the theme people use.' : n === 'Rainbow' ? 'All colors.' : themes[n] ? `The gradient of the ${n} theme.` : 'One color of the theme.' }));
    else if (/Key$/.test(key) || (key === 'Default' && stack.some((s) => s.who === 'AddKeybind')) || key === 'Key') items = KEYS.map((n) => val(n));
    else if (opt && opt[4]) items = opt[4].map((n) => val(n));
    return items ? { from, typed, items, info: opt && opt[3] } : null;
  }
  if (touching && /^\d/.test(last.w)) return null;

  const word = touching && /^[A-Za-z_]/.test(last.w) ? last.w : '', from = pos - word.length;
  const a = word ? prev : last, b = word ? prev2 : prev;
  // a method or a field
  if (a && (a.w === ':' || a.w === '.') && a.at + 1 === from && b && /^\w/.test(b.w)) {
    const kind = holders(text).get(b.w);
    if (!kind) return null;
    if (a.w === '.') return fields[kind] ? { from, typed: word, items: fields[kind].map(([n, type, info]) => ({ text: n, kind: 'field', type, info })) } : null;
    const called = /^\s*[({]/.test(text.slice(pos));
    return { from, typed: word, items: methods[kind].map(([n, args = '', info]) => ({ text: n, kind: 'method', type: args ? `(${args})` : '()', info, put: called ? n : parts[n] && parts[n].body !== undefined ? `${n}(${parts[n].body})` : `${n}(${args ? '||' : ''})` })) };
  }
  // an option inside a table
  if (top && top.open === '{' && a && (a.w === '{' || a.w === ',' || a.w === ';')) {
    const table = tableOf(stack);
    if (!table || (!word && !asked)) return null;
    return { from, typed: word, items: table.filter((o) => !top.had.has(o[0])).map((o) => ({ text: o[0], kind: 'option', type: o[1], def: o[2], info: o[3], put: seed(o) })) };
  }
  // the value of an option
  if (a && a.w === '=' && b && top && top.open === '{') {
    const o = (tableOf(stack) || []).find((x) => x[0] === b.w);
    if (!o) return null;
    const type = o[1] || '', items = [];
    if (o[4]) for (const w of o[4]) items.push({ text: `"${w}"`, kind: 'value' });
    if (/boolean/.test(type)) items.push({ text: 'true', kind: 'value' }, { text: 'false', kind: 'value' });
    if (/function/.test(type)) items.push({ text: 'function() end', kind: 'value', put: 'function()\n\t||\nend' });
    return items.length && (word || asked) ? { from, typed: word, items, info: o[3] } : null;
  }
  return null;
}

// the best matches first: starts with it, a later word starts with it, contains it
export function rank(found, max = 80) {
  const w = found.typed.toLowerCase().replace(/^["']/, ''), out = [];
  if (!w) return found.items.slice(0, max);
  for (const it of found.items) {
    const s = it.text.toLowerCase().replace(/^["']/, ''), i = s.indexOf(w);
    if (i < 0) continue;
    const humps = it.text.replace(/[^A-Z]/g, '').toLowerCase();
    out.push([s === w ? 0 : i === 0 ? 1 : /[^a-z]/.test(s[i - 1]) || /[A-Z]/.test(it.text[i]) ? 2 : humps.startsWith(w) ? 2 : 3, out.length, it]);
  }
  return out.sort((x, y) => x[0] - y[0] || x[1] - y[1]).slice(0, max).map((x) => x[2]);
}
