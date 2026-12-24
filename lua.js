// The line that loads Nyx, and Lua in colour as HTML
export const LOAD = 'local Nyx = loadstring(game:HttpGet("https://raw.githubusercontent.com/tazasa/nyx-ui/main/Nyx_Library.lua"))()';
const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const WORDS = new Set('and break do else elseif end false for function if in local nil not or repeat return then true until while'.split(' '));
export function lua(src) {
  const re = /(--\[\[[\s\S]*?\]\]|--[^\n]*)|("(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])*'?|\[\[[\s\S]*?\]\])|(\b0x[\da-fA-F]+|\b\d+\.?\d*(?:e[+-]?\d+)?)|([A-Za-z_]\w*)|([{}()[\],;]|[^\s\w])/g;
  let out = '', at = 0, m;
  while ((m = re.exec(src))) {
    out += esc(src.slice(at, m.index));
    at = re.lastIndex;
    const t = esc(m[0]);
    if (m[1]) out += `<i class="lc">${t}</i>`; else if (m[2]) out += `<i class="ls">${t}</i>`; else if (m[3]) out += `<i class="ln">${t}</i>`;
    else if (m[4]) { const then = src.slice(at, at + 24), next = /^\s*[({"]/.test(then), key = /^\s*=[^=]/.test(then) && /(^|[{,(;])\s*$/.test(src.slice(Math.max(0, m.index - 60), m.index)); out += WORDS.has(m[4]) ? `<i class="lk">${t}</i>` : next && !key ? `<i class="lf">${t}</i>` : key ? `<i class="lp">${t}</i>` : t; } else out += `<i class="lo">${t}</i>`;
  }
  return out + esc(src.slice(at));
}
