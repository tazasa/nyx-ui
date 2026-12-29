// Some of the icons are from Lucide (lucide.dev, ISC licence).
import { APPS } from "./apps.js";
export function h(tag, more = {}, ...kids) {
  const [name, ...classes] = tag.split("."), e = document.createElement(name);
  if (classes.length > 0) e.className = classes.join(" ");
  for (const [k, v] of Object.entries(more)) {
    if (k.startsWith("on")) e.addEventListener(k.slice(2), v);
    else if (k === "html") e.innerHTML = v;
    else if (v === true) e.setAttribute(k, "");
    else if (v !== false && v !== undefined && v !== null) e.setAttribute(k, v);
  }
  e.append(...kids.flat(9).filter((x) => x || x === 0));
  return e;
}

const DRAW = {
  key: '<path d="m15.5 7.5 2.3 2.3a1 1 0 0 0 1.4 0l2.1-2.1a1 1 0 0 0 0-1.4L19 4M21 2l-9.6 9.6"/><circle cx="7.5" cy="15.5" r="5.5"/>',
  check: '<path d="m5 13 5 5 9-11"/>', more: '<path d="m9 6 6 6-6 6"/>', back: '<path d="M19 12H5M11 6l-6 6 6 6"/>', next: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  list: '<path d="M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01"/>', web: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3.5 3.5 3.5 14.5 0 18M12 3c-3.5 3.5-3.5 14.5 0 18"/>',
  bot: '<rect x="4" y="8" width="16" height="11" rx="4"/><path d="M12 8V4.5M9 13v1M15 13v1M2 13v2M22 13v2"/>', stats: '<path d="M5 20v-7M12 20V5M19 20V10"/>',
  players: '<circle cx="9" cy="8" r="3.5"/><path d="M3 20c0-4 2.7-6 6-6s6 2 6 6M16 5a3.5 3.5 0 0 1 0 6.5M18 14.5c2 .8 3 2.7 3 5.5"/>',
  trial: '<path d="M10 2.5h4M12 14l3-3"/><circle cx="12" cy="14" r="8"/>', custom: '<path d="m8 8-4 4 4 4M16 8l4 4-4 4M13 6l-2 12"/>',
  cloudflare: '<path d="M7 18a4 4 0 0 1-.5-8 5.5 5.5 0 0 1 10.7 1A3.5 3.5 0 0 1 17 18H7Z"/>', host: '<rect x="4" y="5" width="16" height="6" rx="2"/><rect x="4" y="13" width="16" height="6" rx="2"/><path d="M8 8h.01M8 16h.01"/>',
  backup: '<path d="M12 3 5 6v5c0 4.6 2.9 8.2 7 10 4.1-1.8 7-5.4 7-10V6z"/><path d="m9 11.8 2.2 2.2L15 10"/>',
  vps: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m7 10 2.5 2L7 14M12.5 14H16"/>', fresh: '<path d="M12 5v14M5 12h14"/>', live: '<path d="M4 12h4l2.5-7 4 14 2.5-7h3"/>',
  lock: '<rect x="4" y="11" width="16" height="10" rx="3"/><path d="M8 11V7.5a4 4 0 0 1 8 0V11"/>', copy: '<rect x="9" y="9" width="11" height="11" rx="3"/><path d="M5.5 15A1.5 1.5 0 0 1 4 13.5V6.5A2.5 2.5 0 0 1 6.5 4h7A1.5 1.5 0 0 1 15 5.5"/>',
  folder: '<path d="M4 18V6.5A1.5 1.5 0 0 1 5.5 5H9l2 2.5h7.5A1.5 1.5 0 0 1 20 9v9a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 18Z"/>', out: '<path d="M8 16 17 7M9.5 7H17v7.5"/>', eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="2.8"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>', home: '<path d="M15 21v-8H9v8M3 10.5 12 3l9 7.5V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/>', gear: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>', user: '<circle cx="12" cy="8" r="4"/><path d="M5 21c0-4 3-6.5 7-6.5s7 2.5 7 6.5"/>',
  icons: '<path d="m12 3.5 2.6 5.3 5.9.8-4.3 4.1 1 5.8-5.2-2.8-5.2 2.8 1-5.8-4.3-4.1 5.9-.8Z"/>', star: '<path d="m12 3.5 2.6 5.3 5.9.8-4.3 4.1 1 5.8-5.2-2.8-5.2 2.8 1-5.8-4.3-4.1 5.9-.8Z"/>',
  crown: '<path d="M11.562 3.266a.5.5 0 0 1 .876 0L15.39 8.87a1 1 0 0 0 1.516.294L21.183 5.5a.5.5 0 0 1 .798.519l-2.834 10.246a1 1 0 0 1-.956.734H5.81a1 1 0 0 1-.957-.734L2.02 6.02a.5.5 0 0 1 .798-.519l4.276 3.664a1 1 0 0 0 1.516-.294zM5 21h14"/>',
  heart: '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>',
  flame: '<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>',
  zap: '<path d="M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z"/>',
  gem: '<path d="M6 3h12l4 6-10 13L2 9ZM11 3 8 9l4 13 4-13-3-6M2 9h20"/>', shield: '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/>',
  ghost: '<path d="M9 10h.01M15 10h.01M12 2a8 8 0 0 0-8 8v12l3-3 2.5 2.5L12 19l2.5 2.5L17 19l3 3V10a8 8 0 0 0-8-8z"/>', skull: '<path d="m12.5 17-.5-1-.5 1h1zM15 22a1 1 0 0 0 1-1v-1a2 2 0 0 0 1.56-3.25 8 8 0 1 0-11.12 0A2 2 0 0 0 8 20v1a1 1 0 0 0 1 1zM15 12h.01M9 12h.01"/>',
  swords: '<path d="M14.5 17.5 3 6V3h3l11.5 11.5M13 19l6-6M16 16l4 4M19 21l2-2M14.5 6.5 18 3h3v3l-3.5 3.5M5 14l4 4M7 17l-3 3M3 19l2 2"/>', moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
  rocket: '<path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09zM12 15l-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2zM9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5"/>',
};
export const svg = (id, thick = 2) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${thick}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${DRAW[id] || DRAW.key}</svg>`;
export const pic = (id, thick) => h("span.pic", { html: svg(id, thick) });
export const LOGO = '<svg viewBox="0 0 100 100" aria-hidden="true"><rect width="100" height="100" rx="28" fill="url(#g)"/><path d="M33.5 66.8V33.2M66.5 66.8V33.2M33.5 33.2l33 33.6" stroke="#fff" stroke-width="12.5" stroke-linecap="round" fill="none"/><path d="M83 8q1.2 9.3 10 10.5q-8.8 1.2-10 10.5q-1.2-9.3-10-10.5q8.8-1.2 10-10.5z" fill="#fff"/></svg>';

// The real logos, cut to size. logos/ABOUT.txt says where each one is from.
export const LOGOS = ["luarmor", "junkie", "panda", "platoboost", "keyauth", "workink", "linkvertise", "lootlabs", "gumroad", "polar", "lemonsqueezy", "keygen", "keyforge", "licensegate", "discord", "cloudflare"];
const PLACES = Object.fromEntries(APPS.map((id, i) => [id, i])), ALIAS = { arceus: "arceusx", madius: "madium", matrix: "matrixhub" };
export function appMark(name) {
  const words = String(name || "").toLowerCase().split(/[^a-z0-9]+/).filter(Boolean).slice(0, 3);
  let id = words.length > 0 ? "executor" : "";
  for (let n = words.length; n > 0 && id === "executor"; n--) { const all = words.slice(0, n).join(""); id = [all, ALIAS[all], all.replace(/v?\d+$/, "")].find((x) => x && Object.hasOwn(PLACES, x)) || "executor"; }
  return id && h("span.n-app", { "aria-hidden": "true", style: `background-position:${(-20 * PLACES[id])}px 0;background-size:${20 * APPS.length}px 20px` });
}
const MARKS = { list: [190, 210], web: [214, 236], stats: [160, 182], players: [200, 222], trial: [36, 20], icons: [48, 30], custom: [280, 304], card: [330, 350], server: [206, 228], host: [206, 228], vps: [262, 286] };
const AS = { card: "key", server: "host" };
export function mark(id, size = "") {
  const kind = size ? "." + size : "", logo = id === "bot" ? "discord" : id;
  if (id === "nyx") return h("span.mark.nyx" + kind, { html: LOGO, "aria-hidden": "true" });
  if (LOGOS.includes(logo)) return h("span.mark.real" + kind, { "aria-hidden": "true" }, h("img", { src: `logos/${logo}.webp`, alt: "", decoding: "sync", draggable: "false" }));
  const [from, to] = MARKS[id] || [330, 350];
  return h("span.mark" + kind, { style: `--h1:${from};--h2:${to}`, "aria-hidden": "true" }, pic(AS[id] || id, 2.2));
}

// the light under the picked button. It's only ever moved and stretched: animating its width would lay out the whole window for every picture,
// 240 times a second on some screens, and then nothing else gets a turn while somebody clicks around
export function glideTo(e, x, wide, calm) {
  const there = `translateX(${x}px)`;
  if (e.style.transform === there && e.style.width === wide + "px") return;
  const was = e.getBoundingClientRect(), row = e.offsetParent, from = row ? was.left - row.getBoundingClientRect().left - row.clientLeft + row.scrollLeft - e.offsetLeft : 0;
  e.getAnimations().forEach((a) => a.cancel());
  e.style.width = wide + "px";
  e.style.transform = there;
  if (!calm && row && wide > 0 && was.width > 0) e.animate([{ transform: `translateX(${from}px) scaleX(${was.width / wide})` }, { transform: there + " scaleX(1)" }], { duration: 550, easing: "cubic-bezier(.2, .8, .2, 1)" });
}
