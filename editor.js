// A small code editor: a text box nobody can see, on top of a coloured copy of its text.
import { el, lua } from './common.js';
import { hints, rank } from './hints.js';
import { iconNamed } from './images.js';

const TAB = 4;
const OPENS = { '(': ')', '{': '}', '[': ']', '"': '"' };
// how many `end`s a script still needs
const owed = (text) => { let n = 0; for (const m of text.replace(/--\[\[[\s\S]*?\]\]|--[^\n]*|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|\[\[[\s\S]*?\]\]/g, ' ').matchAll(/\b(function|do|if|repeat|end|until)\b/g)) n += m[1] === 'end' || m[1] === 'until' ? -1 : 1; return n; };

export class Editor {
  // o: value, label, onInput(text), onRun()
  constructor(host, o) {
    this.o = o; this.host = host;
    host.classList.add('ed');
    host.innerHTML = '<div class="ed-roll"><div class="ed-grid"><div class="ed-nums" aria-hidden="true"></div><div class="ed-face"><i class="ed-row"></i><pre class="ed-paint" aria-hidden="true"></pre><textarea wrap="off" spellcheck="false" autocomplete="off" autocapitalize="off" autocorrect="off" translate="no" aria-describedby="ed-how"></textarea></div></div></div><div class="ed-help" id="ed-help" role="listbox" hidden></div><p id="ed-how" hidden>Tab indents. Press Escape and then Tab to leave the editor.</p>';
    const q = (s) => host.querySelector(s);
    this.roll = q('.ed-roll'); this.nums = q('.ed-nums'); this.face = q('.ed-face'); this.skin = q('.ed-paint'); this.t = q('textarea'); this.row = q('.ed-row'); this.help = q('.ed-help');
    this.t.setAttribute('aria-label', o.label || 'Script');
    this.t.setAttribute('aria-autocomplete', 'list'); this.t.setAttribute('aria-controls', 'ed-help');
    this.found = null; this.at = 0; this.marks = [];
    this.t.addEventListener('input', () => { this.draw(); this.mark(null); if (this.o.onInput) this.o.onInput(this.value); if (!this.quiet) this.ask(false); });
    this.t.addEventListener('keydown', (e) => this.key(e));
    this.t.addEventListener('blur', () => { this.shut(); this.leave = false; this.host.classList.remove('here'); });
    this.t.addEventListener('focus', () => { this.host.classList.add('here'); this.caret(); });
    document.addEventListener('selectionchange', () => { if (document.activeElement === this.t) this.caret(); });
    this.t.addEventListener('pointerdown', () => this.shut());
    this.roll.addEventListener('scroll', () => { if (this.found) this.set(); }, { passive: true });
    // clicks below the last line land in the text too
    this.roll.addEventListener('pointerdown', (e) => { if (e.target === this.roll || e.target.classList.contains('ed-grid')) { e.preventDefault(); this.t.focus({ preventScroll: true }); this.t.setSelectionRange(this.value.length, this.value.length); } });
    this.t.value = o.value || '';
    this.draw(); this.caret();
  }
  get value() { return this.t.value; }
  // a whole new script
  set value(v) { this.t.value = v; this.draw(); this.mark(null); this.shut(); this.t.setSelectionRange(0, 0); this.caret(); this.roll.scrollTo(0, 0); }
  get lh() { return this.high || (this.high = parseFloat(getComputedStyle(this.skin).lineHeight)); }
  lineOf(pos) { let n = 1; for (let i = this.value.indexOf('\n'); i >= 0 && i < pos; i = this.value.indexOf('\n', i + 1)) n++; return n; }
  startOf(line) { let i = 0; for (let n = 1; n < line; n++) { const j = this.value.indexOf('\n', i); if (j < 0) return this.value.length; i = j + 1; } return i; }
  get line() { return this.lineOf(this.t.selectionStart); }

  draw() {
    const v = this.value, n = v.split('\n').length;
    this.skin.innerHTML = lua(v) + '\n ';
    if (this.n !== n) { this.n = n; let s = ''; for (let i = 1; i <= n; i++) s += i + '\n'; this.nums.textContent = s; }
  }
  caret() {
    const l = this.line;
    if (this.now !== l) { this.now = l; this.row.style.transform = `translateY(${(l - 1) * this.lh}px)`; }
  }
  // columns up to a place, tabs counted as they look
  column(pos) { const v = this.value, s = v.lastIndexOf('\n', pos - 1) + 1; let c = 0; for (let i = s; i < pos; i++) c += v[i] === '\t' ? TAB - (c % TAB) : 1; return c; }
  // puts text in as if it was typed, so Ctrl+Z still works
  type(text, from = this.t.selectionStart, to = this.t.selectionEnd) {
    this.t.focus({ preventScroll: true });
    this.t.setSelectionRange(from, to);
    this.quiet = true;
    let ok = false;
    try { ok = text === '' ? (from === to ? true : document.execCommand('delete')) : document.execCommand('insertText', false, text); } catch { ok = false; }
    if (!ok) { this.t.setRangeText(text, from, to, 'end'); this.t.dispatchEvent(new Event('input')); }
    this.quiet = false;
  }
  // a piece with | around what should be selected, indented like the line it lands on
  put(piece, from, to) {
    const v = this.value, s = v.lastIndexOf('\n', from - 1) + 1, pad = /^[\t ]*/.exec(v.slice(s, from))[0], text = piece.replace(/\n/g, '\n' + pad), a = text.indexOf('|'), b = text.indexOf('|', a + 1);
    this.type(a < 0 ? text : text.replace(/\|/g, ''), from, to);
    if (a >= 0) this.t.setSelectionRange(from + a, from + (b < 0 ? a : b - 1));
    this.see();
  }
  // brings the caret into view
  see(line = this.line) {
    const y = (line - 1) * this.lh, r = this.roll, top = r.scrollTop, h = r.clientHeight;
    if (y < top + 30 || y > top + h - 90) r.scrollTo({ top: Math.max(0, y - h * 0.35), behavior: 'smooth' });
  }
  go(line, column = 1) { const p = this.startOf(line) + column - 1; this.t.focus({ preventScroll: true }); this.t.setSelectionRange(p, p); this.see(line); this.caret(); }
  // shows a problem on its line
  mark(line, text) {
    for (const m of this.marks) m.remove();
    this.marks = [];
    if (!line) return;
    const m = el('div', 'ed-bad'), end = this.startOf(line + 1) - 1, v = this.value, last = line >= this.n ? v.length : end;
    m.style.top = `calc(var(--top) + ${(line - 1) * this.lh}px)`;
    if (text) { const b = el('span'); b.textContent = text; b.style.left = `calc(var(--side) + ${this.column(last) + 2}ch)`; m.append(b); }
    this.face.append(m); this.marks.push(m);
  }
  // lights up lines that were just put in
  flash(from, to) { const f = el('i', 'ed-new'); f.style.cssText = `top:calc(var(--top) + ${(from - 1) * this.lh}px);height:${(to - from + 1) * this.lh}px`; this.face.append(f); f.addEventListener('animationend', () => f.remove()); }

  key(e) {
    const cmd = e.ctrlKey || e.metaKey, t = this.t, v = this.value, a = t.selectionStart, b = t.selectionEnd;
    if (this.found) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); this.pick(this.at + (e.key === 'ArrowDown' ? 1 : -1)); return; }
      if ((e.key === 'Enter' && !cmd) || e.key === 'Tab') { e.preventDefault(); this.take(); return; }
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); this.shut(); return; }
      if (/^(Arrow(Left|Right)|Home|End|Page)/.test(e.key)) this.shut();
    }
    if (cmd && e.key === 'Enter') { e.preventDefault(); this.o.onRun(); return; }
    if (e.ctrlKey && e.code === 'Space') { e.preventDefault(); this.ask(true); return; }
    if (cmd && e.key === '/') { e.preventDefault(); this.comment(); return; }
    if (e.key === 'Escape') { this.leave = true; return; }
    if (e.key === 'Tab') {
      if (this.leave || cmd || e.altKey) { this.leave = false; return; }
      e.preventDefault();
      if (a !== b || e.shiftKey) this.shift(e.shiftKey ? -1 : 1); else this.type('\t');
      return;
    }
    this.leave = false;
    if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); this.enter(); return; }
    if (cmd || e.altKey || e.isComposing || a !== b) return;
    const next = v[a] || '', prev = v[a - 1] || '';
    if (OPENS[e.key] === next && (e.key === '"') && prev !== '\\') { e.preventDefault(); t.setSelectionRange(a + 1, a + 1); this.shut(); return; }
    if (OPENS[e.key] && (!next || /[\s)\]},;]/.test(next)) && !(e.key === '"' && /["\w\\]/.test(prev))) { e.preventDefault(); this.type(e.key + OPENS[e.key]); t.setSelectionRange(a + 1, a + 1); this.ask(false); return; }
    if ((e.key === ')' || e.key === '}' || e.key === ']') && next === e.key) { e.preventDefault(); t.setSelectionRange(a + 1, a + 1); return; }
    if (e.key === 'Backspace' && prev && OPENS[prev] === next) { e.preventDefault(); this.type('', a - 1, a + 1); }
  }
  enter() {
    const v = this.value, a = this.t.selectionStart, b = this.t.selectionEnd, s = v.lastIndexOf('\n', a - 1) + 1, line = v.slice(s, a), pad = /^[\t ]*/.exec(line)[0], next = v[b] || '';
    const block = /(\bthen|\bdo|\brepeat|\belse|\bfunction\s*[\w.:]*\s*\([^()]*\))\s*$/.test(line), open = /[({[]\s*$/.test(line);
    let after = '';
    if (open && /[)}\]]/.test(next)) after = '\n' + pad;
    else if (block && !/\belse\s*$/.test(line) && /^\s*(\n|$|[)},])/.test(v.slice(b)) && owed(v) > 0) after = '\n' + pad + (/\brepeat\s*$/.test(line) ? 'until ' : 'end');
    this.type('\n' + pad + (block || open ? '\t' : '') + after, a, b);
    const p = a + 1 + pad.length + (block || open ? 1 : 0);
    this.t.setSelectionRange(p, p);
    this.near();
  }
  // keeps the line somebody types in on screen
  near() { const y = (this.line - 1) * this.lh, r = this.roll; if (y + 70 > r.scrollTop + r.clientHeight) r.scrollTop = y + 70 - r.clientHeight; }
  lines() { const v = this.value, a = v.lastIndexOf('\n', this.t.selectionStart - 1) + 1; let b = v.indexOf('\n', Math.max(a, this.t.selectionEnd - (this.t.selectionEnd > this.t.selectionStart ? 1 : 0))); if (b < 0) b = v.length; return [a, b, v.slice(a, b)]; }
  change(f) { const [a, b, text] = this.lines(), out = f(text); this.type(out, a, b); this.t.setSelectionRange(a, a + out.length); }
  shift(way) { this.change((s) => (way > 0 ? s.replace(/^(?=.)/gm, '\t') : s.replace(/^(\t| {1,4})/gm, ''))); }
  comment() { this.change((s) => (s.split('\n').every((l) => !l.trim() || /^\s*--/.test(l)) ? s.replace(/^(\s*)-- ?/gm, '$1') : s.replace(/^(\s*)(?=\S)/gm, '$1-- '))); }

  // ---- suggestions

  // `over`: the selected text is what gets replaced
  ask(asked, over) {
    const p = this.t.selectionStart, q = this.t.selectionEnd, v = this.value;
    if (p !== q && !over) { this.shut(); return; }
    const f = hints(v.slice(0, p) + v.slice(q), p, asked), list = f && rank(f);
    if (!list || !list.length || (list.length === 1 && list[0].text === f.typed && !list[0].put)) { this.shut(); return; }
    this.found = { ...f, list };
    this.help.innerHTML = '';
    list.forEach((it, i) => {
      const r = el('button'); r.type = 'button'; r.tabIndex = -1; r.id = 'hint' + i; r.setAttribute('role', 'option');
      if (it.pic) { const u = iconNamed(it.pic), g = el('i', 'pic'); if (u) g.style.setProperty('--i', `url(${u})`); r.append(g); }
      if (it.tones) { const g = el('i', 'drop'); if (it.tones.a) g.style.background = `linear-gradient(135deg,#${it.tones.a},#${it.tones.m},#${it.tones.b})`; r.append(g); }
      const b = el('b'); b.textContent = it.text; r.append(b);
      if (it.type) { const s = el('span'); s.textContent = it.type; r.append(s); }
      r.onpointerdown = (e) => { e.preventDefault(); this.pick(i); this.take(); };
      r.onpointermove = () => { if (this.at !== i) this.pick(i, true); };
      this.help.append(r);
    });
    this.tip = el('p'); this.help.append(this.tip);
    this.help.hidden = false;
    this.pick(over ? Math.max(0, list.findIndex((x) => x.text === v.slice(p, q))) : 0); this.set();
  }
  pick(i, still) {
    const { list } = this.found, rows = this.help.children;
    if (rows[this.at]) rows[this.at].removeAttribute('aria-selected');
    this.at = (i + list.length) % list.length;
    const r = rows[this.at], it = list[this.at];
    r.setAttribute('aria-selected', 'true');
    if (!still) r.scrollIntoView({ block: 'nearest' });
    this.t.setAttribute('aria-activedescendant', r.id);
    const info = it.info || this.found.info || '';
    this.tip.textContent = info + (it.def ? `${info ? ' ' : ''}Default: ${it.def}.` : '');
    this.tip.hidden = !this.tip.textContent;
  }
  // next to the word, above it when there's no room below
  set() {
    const p = this.found.from, line = this.lineOf(p), r = this.roll, x = this.face.offsetLeft + this.column(p) * this.ch - r.scrollLeft, y = (line - 1) * this.lh + this.pad - r.scrollTop, h = this.help, W = this.host.clientWidth, H = this.host.clientHeight;
    if (y < -4 || y > H) { this.shut(); return; }
    h.style.left = Math.max(8, Math.min(x, W - h.offsetWidth - 8)) + 'px';
    const below = y + this.lh + 6, high = h.offsetHeight;
    h.style.top = (below + high > H + 60 && y - high - 6 > -40 ? y - high - 6 : below) + 'px';
  }
  get ch() { if (!this.wide) { const s = el('span'); s.textContent = '0'.repeat(50); s.style.cssText = 'position:absolute;visibility:hidden;white-space:pre'; this.face.append(s); this.wide = s.getBoundingClientRect().width / 50; s.remove(); } return this.wide; }
  get pad() { return parseFloat(getComputedStyle(this.skin).paddingTop); }
  take() {
    const { from, list } = this.found, it = list[this.at], end = this.t.selectionEnd;
    this.shut();
    if (it.put) this.put(it.put, from, end); else this.type(it.text, from, end);
    if (it.over && /["']/.test(this.value[this.t.selectionStart] || '')) { const p = this.t.selectionStart + 1; this.t.setSelectionRange(p, p); }
    // a new option with a list of words opens it right away
    if (it.kind === 'option' && /= "\|\w/.test(it.put || '')) this.ask(true, true);
    this.t.focus({ preventScroll: true });
  }
  shut() { if (!this.found) return; this.found = null; this.help.hidden = true; this.help.innerHTML = ''; this.at = 0; this.t.removeAttribute('aria-activedescendant'); }
}
