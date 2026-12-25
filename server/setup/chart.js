// The chart on the dashboard: one bar for each day, a small card with the numbers of a day, and a table with the same numbers.
import { h } from "./art.js";

const NS = "http://www.w3.org/2000/svg", TOP = 14, LOW = 26;
const s = (tag, more = {}) => {
  const e = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(more)) e.setAttribute(k, v);
  return e;
};
export const number = (n) => Math.round(n).toLocaleString("en-US");
export const date = (day, more = { day: "numeric", month: "short" }) => new Date(day * 864e5).toLocaleDateString("en", { timeZone: "UTC", ...more });
const nice = (most) => {
  const rough = Math.max(1, most / 4), size = 10 ** Math.floor(Math.log10(rough)), step = [1, 2, 5, 10].map((n) => n * size).find((n) => n >= rough);
  return Math.max(1, step);
};

// days: [{ day, ... }], parts: [[field, name]] for the small card, the first one is drawn
export function chart({ days, field, name, parts, calm }) {
  const pic = s("svg", { role: "img", "aria-label": `${name} for each of the last ${days.length} days`, tabindex: "0" }), card = h("div.n-tip", { hidden: true, role: "status" }), e = h("div.n-chart", {}, pic, card);
  let wide = 0, at = -1, spots = [], first = true;
  const value = (d) => d[field] || 0;
  function show(i) {
    if (spots.length === 0) return;
    at = i;
    for (const [n, x] of spots.entries()) x.band.classList.toggle("n-here", n === i);
    card.hidden = i < 0;
    if (i < 0) return;
    const d = days[i], x = spots[i].x;
    card.replaceChildren(h("b", {}, i === days.length - 1 ? "Today so far" : date(d.day, { weekday: "long", day: "numeric", month: "long" })), ...parts.map(([f, label]) => h("span", {}, label, h("i", {}, number(d[f] || 0)))));
    const size = card.offsetWidth, side = spots.length > 1 ? (spots[1].x - spots[0].x) / 2 + 8 : 24;
    card.style.transform = `translate(${x + side + size <= wide ? x + side : Math.max(0, x - side - size)}px, 0)`;
  }
  function draw() {
    const box = e.getBoundingClientRect(), high = e.clientHeight;
    if (box.width < 40 || (Math.round(box.width) === wide && !first)) return;
    wide = Math.round(box.width);
    const step = nice(Math.max(...days.map(value))), top = Math.max(1, Math.ceil(Math.max(...days.map(value)) / step)) * step, left = 12 + number(top).length * 8, room = wide - left, down = high - LOW, y = (v) => down - (v / top) * (down - TOP);
    pic.setAttribute("viewBox", `0 0 ${wide} ${high}`);
    pic.replaceChildren();
    for (let v = 0; v <= top; v += step) {
      pic.append(s("line", { x1: left, x2: wide, y1: y(v), y2: y(v), class: v === 0 ? "n-base" : "n-grid" }));
      const t = s("text", { x: left - 10, y: y(v) + 4.5, "text-anchor": "end" });
      t.textContent = number(v);
      pic.append(t);
    }
    const slot = room / days.length, bar = Math.max(2, Math.min(34, slot - Math.max(2, slot * 0.28))), every = Math.max(1, Math.ceil(62 / slot));
    spots = days.map((d, i) => {
      const x = left + slot * (i + 0.5), v = value(d), tall = v > 0 ? Math.max(3, down - y(v)) : 0, r = Math.min(4, bar / 2, tall);
      const band = s("rect", { x: left + slot * i, y: 0, width: slot, height: down, class: "n-band" });
      pic.append(band);
      if (tall > 0) {
        const p = s("path", { d: `M${x - bar / 2} ${down}v${-(tall - r)}q0 ${-r} ${r} ${-r}h${bar - r * 2}q${r} 0 ${r} ${r}v${tall - r}z`, class: "n-day" });
        if (first && !calm) p.style.animationDelay = `${Math.round((i / days.length) * 320)}ms`;
        else p.style.animation = "none";
        pic.append(p);
      }
      if ((days.length - 1 - i) % every === 0 && x > left + 14) {
        const t = s("text", { x: Math.min(x, wide - 20), y: high - 6, "text-anchor": "middle" });
        t.textContent = i === days.length - 1 ? "Today" : days.length <= 7 ? date(d.day, { weekday: "short" }) : date(d.day);
        pic.append(t);
      }
      return { x, band };
    });
    first = false;
    if (at >= 0) show(at);
  }
  const under = (x) => { const box = e.getBoundingClientRect(), slot = spots[1] ? spots[1].x - spots[0].x : wide; return Math.max(0, Math.min(days.length - 1, Math.floor((x - box.left - (spots[0].x - slot / 2)) / slot))); };
  e.addEventListener("pointermove", (x) => spots.length > 0 && show(under(x.clientX)));
  e.addEventListener("pointerleave", () => show(-1));
  pic.addEventListener("focus", () => pic.matches(":focus-visible") && show(days.length - 1));
  pic.addEventListener("blur", () => show(-1));
  pic.addEventListener("keydown", (k) => {
    const way = { ArrowLeft: -1, ArrowRight: 1 }[k.key];
    if (!way) return;
    k.preventDefault();
    show(Math.max(0, Math.min(days.length - 1, (at < 0 ? days.length : at) + way)));
  });
  new ResizeObserver(draw).observe(e);
  return e;
}

export const table = ({ days, parts }) => h("div.n-sheet", { tabindex: "0" }, h("table", {}, h("thead", {}, h("tr", {}, h("th", {}, "Day"), parts.map(([, name]) => h("th", {}, name)))),
  h("tbody", {}, [...days].reverse().map((d, i) => h("tr", {}, h("td", {}, i === 0 ? "Today so far" : date(d.day, { weekday: "short", day: "numeric", month: "short" })), parts.map(([f]) => h("td", {}, number(d[f] || 0))))))));
