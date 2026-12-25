// Draws the icon over a head the way the library does, so the preview is what people get.
import { h, pic } from "./art.js";
import { COLS, also, emoji, names } from "./icons.js";

const WHITE = [255, 255, 255], BLACK = [0, 0, 0], INK = [9, 8, 13];
const mix = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t);
export const rgb = (hex) => [0, 2, 4].map((i) => parseInt(hex.replace("#", "").slice(i, i + 2), 16));
const css = (c) => `rgb(${c.map((x) => Math.round(x)).join(" ")})`;
const clamp = (v, low, high) => Math.min(Math.max(v, low), high);
const inkOn = (c) => ((c[0] * 0.299 + c[1] * 0.587 + c[2] * 0.114) / 255 > 0.66 ? mix(c, INK, 0.8) : WHITE);
const metal = (rim, back, icon, glow) => ({ Outline: rim, OutlineThickness: 2.5, OutlineRotation: 55, Ring: back[1], RingThickness: 1, Background: back, IconColor: icon, Glow: glow, GlowStrength: 0.4, Shine: 0.1 });
const L = {
  Medal: (c) => ({ Outline: [mix(c, WHITE, 0.62), c, mix(c, INK, 0.42)], Background: [mix(c, INK, 0.58), mix(c, INK, 0.86)], Ring: mix(c, INK, 0.9), IconColor: [mix(c, WHITE, 0.9), mix(c, WHITE, 0.42)], Glow: c, GlowStrength: 0.35, Shine: 0.1 }),
  Solid: (c) => ({ Outline: [mix(c, WHITE, 0.75), mix(c, WHITE, 0.2)], OutlineThickness: 1.5, Background: [mix(c, WHITE, 0.12), mix(c, INK, 0.24)], Ring: false, IconColor: inkOn(c), IconShadow: inkOn(c) === WHITE ? 0.5 : 0, Glow: c, GlowStrength: 0.3, Shine: 0.14 }),
  Sticker: (c) => ({ Outline: [WHITE, [226, 228, 236]], OutlineThickness: 3, Background: [mix(c, WHITE, 0.16), mix(c, INK, 0.2)], Ring: false, IconColor: WHITE, Glow: false, Shadow: 0.6, Shine: 0 }),
  Glass: (c) => ({ Outline: [WHITE, mix(c, WHITE, 0.35)], OutlineThickness: 1.5, OutlineTransparency: 0.15, Background: [mix(c, WHITE, 0.4), mix(c, INK, 0.2)], Transparency: 0.45, Ring: false, IconColor: WHITE, Glow: false, Shadow: 0, Shine: 0.25 }),
  Neon: (c) => ({ Outline: [mix(c, WHITE, 0.45), c], Background: [mix(c, INK, 0.86), INK], Ring: mix(c, INK, 0.7), IconColor: [WHITE, mix(c, WHITE, 0.35)], Glow: c, GlowStrength: 0.85, GlowSize: 1.25, Shine: 0, Animate: "Pulse" }),
  Gold: () => metal([[255, 246, 196], [240, 186, 58], [142, 90, 20], [255, 224, 122], [176, 118, 28]], [[78, 52, 14], [28, 18, 6]], [[255, 249, 214], [244, 186, 56]], [255, 190, 60]),
  Silver: () => metal([WHITE, [184, 194, 210], [98, 106, 124], [236, 241, 250], [138, 148, 168]], [[62, 68, 84], [22, 24, 32]], [WHITE, [176, 188, 208]], [196, 210, 236]),
  Bronze: () => metal([[255, 222, 190], [214, 134, 76], [112, 58, 28], [240, 172, 118], [142, 78, 40]], [[74, 38, 20], [28, 14, 8]], [[255, 232, 208], [220, 142, 84]], [226, 140, 80]),
  Ice: () => metal([WHITE, [134, 220, 255], [48, 128, 226], [196, 242, 255]], [[24, 74, 122], [8, 22, 48]], [WHITE, [150, 224, 255]], [96, 196, 255]),
  Fire: () => metal([[255, 236, 140], [255, 138, 46], [222, 34, 56]], [[104, 28, 18], [30, 8, 12]], [[255, 244, 176], [255, 142, 58]], [255, 92, 40]),
  Toxic: () => metal([[240, 255, 158], [116, 232, 66], [20, 126, 72]], [[26, 84, 38], [6, 26, 18]], [[244, 255, 196], [126, 236, 78]], [110, 236, 80]),
  Galaxy: () => metal([[255, 190, 244], [166, 96, 255], [62, 100, 255], [126, 226, 255]], [[66, 32, 128], [14, 10, 42]], [WHITE, [196, 164, 255]], [150, 92, 255]),
  Rainbow: () => ({ Outline: [[255, 82, 96], [255, 178, 62], [132, 232, 92], [72, 206, 246], [140, 112, 255], [255, 104, 206]], OutlineThickness: 2.5, Background: [[42, 40, 58], [14, 13, 22]], Ring: [12, 11, 18], IconColor: WHITE, Glow: [150, 130, 255], GlowStrength: 0.35, Shine: 0.1, Animate: "Spin" }),
  Dark: () => ({ Outline: [[112, 114, 130], [38, 39, 48]], OutlineThickness: 1.5, Background: [[38, 38, 48], [13, 13, 18]], Ring: false, IconColor: [WHITE, [196, 198, 214]], Glow: false, Shine: 0.06 }),
  Light: (c) => ({ Outline: [WHITE, [204, 208, 222]], OutlineThickness: 1.5, Background: [WHITE, [228, 231, 241]], Ring: false, IconColor: [c, mix(c, INK, 0.28)], Glow: false, Shine: 0, IconShadow: 0 }),
  Minimal: (c) => ({ Outline: false, Background: INK, Transparency: 0.4, Ring: false, IconColor: mix(c, WHITE, 0.2), Glow: false, Shadow: 0, Shine: 0 }),
  Classic: (c) => ({ Outline: "Accent", OutlineThickness: 1, OutlineTransparency: 0.35, Background: ["Background", "Background"], Ring: false, IconColor: c, Glow: false, Shadow: 0, Shine: 0, Padding: 5, IconShadow: 0 }),
};
// two more that only the key button has
const K = {
  Ring: (c) => ({ Outline: [mix(c, WHITE, 0.45), c, mix(c, INK, 0.25)], Background: ["Hover", "Element"], IconColor: mix(c, WHITE, 0.35), Shadow: 0 }),
  Tint: (c) => ({ Outline: c, OutlineThickness: 1, OutlineTransparency: 0.45, Background: c, Transparency: 0.82, IconColor: mix(c, WHITE, 0.4), Shadow: 0, IconShadow: 0 }),
};
export const LOOKS = Object.keys(L);
export const lookOf = (name, c) => (L[name] || K[name])(c);
export const SHAPES = {
  Circle: { R: 0.5, Y: 0.5, Parts: [[0.5, 0.5, 1, 1, 0, 0.5]] }, Rounded: { R: 0.47, Y: 0.5, Parts: [[0.5, 0.5, 0.94, 0.94, 0, 0.3]] }, Square: { R: 0.46, Y: 0.5, Parts: [[0.5, 0.5, 0.92, 0.92, 0, 0.12]] }, Diamond: { R: 0.41, Y: 0.5, Parts: [[0.5, 0.5, 0.76, 0.76, 45, 0.2]] },
  Hexagon: { R: 0.433, Y: 0.5, Parts: [[0.5, 0.5, 0.866, 0.5, 0, 0], [0.5, 0.5, 0.866, 0.5, 60, 0], [0.5, 0.5, 0.866, 0.5, 120, 0]] },
  Octagon: { R: 0.48, Y: 0.5, Parts: [[0.5, 0.5, 0.96, 0.398, 0, 0], [0.5, 0.5, 0.96, 0.398, 45, 0], [0.5, 0.5, 0.96, 0.398, 90, 0], [0.5, 0.5, 0.96, 0.398, 135, 0]] },
  Shield: { R: 0.39, Y: 0.434, Parts: [[0.5, 0.244, 0.78, 0.4, 0, 0.22], [0.5, 0.373, 0.78, 0.386, 0, 0], [0.5, 0.566, 0.5932, 0.5932, 45, 0.12]] },
  Star: { R: 0.385, Y: 0.5, Parts: [[0.5, 0.5, 0.74, 0.74, 0, 0.08], [0.5, 0.5, 0.74, 0.74, 45, 0.08]] },
  Seal: { R: 0.42, Y: 0.5, Parts: [[0.5, 0.5, 0.82, 0.82, 0, 0.24], [0.5, 0.5, 0.82, 0.82, 30, 0.24], [0.5, 0.5, 0.82, 0.82, 60, 0.24]] },
  Heart: { R: 0.36, Y: 0.5, Inset: true, Parts: [[0.5, 0.54, 0.57, 0.57, 45, 0], [0.2985, 0.3385, 0.57, 0.57, 0, 0.5], [0.7015, 0.3385, 0.57, 0.57, 0, 0.5]] },
};
export const START = { Padding: 8, Transparency: 0, GradientRotation: 90, OutlineThickness: 2, OutlineTransparency: 0, OutlineRotation: 60, Ring: false, RingThickness: 1, Glow: false, GlowStrength: 0.35, GlowSize: 1, Shadow: 0.45, Shine: 0, Animate: "None", Speed: 1, Fill: true, IconShadow: 0.5, Size: 24 };

const set = (v) => v !== undefined && v !== "";
export function toneOf(v) {
  if (!set(v)) return undefined;
  if (v === "none") return false;
  if (v === "on") return true;
  const all = v.split(",").map((c) => (c[0] === "#" ? rgb(c) : c));
  return all.length > 1 ? all : all[0];
}
const many = (v) => Array.isArray(v) && typeof v[0] !== "number";
const first = (v) => (many(v) ? v[0] : v);
const TONES = ["Background", "Outline", "Ring", "IconColor", "Glow"], NUMBERS = ["Padding", "Corner", "Transparency", "GradientRotation", "OutlineThickness", "OutlineTransparency", "OutlineRotation", "RingThickness", "GlowStrength", "GlowSize", "Shadow", "Shine", "IconShadow", "Speed", "Size"];

// what every setting ends up as: the start, then the look, then what was picked
export function styleOf(o, theme) {
  const say = (c, base) => (c === "Icon" ? base : typeof c === "string" ? rgb({ Accent: theme.a, Accent2: theme.b, Background: theme.bg, Hover: theme.hover, Element: theme.element }[c] || theme.a) : c);
  const color = toneOf(o.Color), base = say(first(color === undefined ? "Accent" : color));
  const out = { ...START, ...(L[o.Look] || K[o.Look] || L.Medal)(base) };
  for (const k of TONES) if (set(o[k])) out[k] = toneOf(o[k]);
  for (const k of NUMBERS) if (set(o[k])) out[k] = Number(o[k]);
  if (set(o.Animate)) out.Animate = o.Animate;
  if (set(o.Fill)) out.Fill = false;
  if (out.Background === false && !(set(o.Outline) && out.Outline !== false)) out.Outline = false;
  if (!set(o.IconColor) && many(color)) out.IconColor = color;
  else if (out.Background === false && !set(o.IconColor)) out.IconColor = [mix(base, WHITE, 0.3), base];
  const plain = (v) => (many(v) ? v.map((c) => say(c, base)) : typeof v === "string" ? say(v, base) : v);
  for (const k of TONES) out[k] = plain(out[k]);
  out.Glow = out.Glow === true ? base : first(out.Glow);
  out.Shape = set(o.Shape) ? o.Shape : set(o.Corner) ? "Rounded" : "Circle";
  return out;
}

const stops = (v) => (many(v) ? v.map((c, i) => [i / (v.length - 1), c]) : [[0, v]]);
const at = (all, t) => { for (let i = 1; i < all.length; i++) if (t <= all[i][0]) return mix(all[i - 1][1], all[i][1], (t - all[i - 1][0]) / Math.max(all[i][0] - all[i - 1][0], 1e-4)); return all[all.length - 1][1]; };
function lit(all, shine) {
  if (!shine) return all;
  const spots = [0, 0.25, 0.5, 0.75, 1, ...(all.length > 2 ? all.map((s) => s[0]).filter((t) => t % 0.25 > 0.01) : [])].sort((a, b) => a - b);
  return spots.map((t) => [t, mix(all.length > 1 ? at(all, t) : all[0][1], WHITE, clamp(shine, 0, 1) * Math.max(1 - t * 1.7, 0))]);
}
const loop = (all) => (all.length < 2 ? all : [...all.map(([t, c]) => [t / 2, c]), ...all.slice(0, -1).reverse().map(([t, c]) => [1 - t / 2, c])]);

export function glyph(name, px, paint = "currentColor", drop = 0) {
  const i = names.indexOf(also[name] || name), where = `width:${px}px;height:${px}px;`;
  const spot = i < 0 ? "" : `-webkit-mask-size:${COLS * px}px auto;mask-size:${COLS * px}px auto;-webkit-mask-position:-${(i % COLS) * px}px -${Math.floor(i / COLS) * px}px;mask-position:-${(i % COLS) * px}px -${Math.floor(i / COLS) * px}px;`;
  return h("span.glyph" + (i < 0 ? ".none" : ""), { style: `${where}${spot}background:${paint};${drop ? `opacity:${drop};` : ""}` });
}

export const smiley = (id, px) => h("img.smiley", { src: `https://cdn.discordapp.com/emojis/${id}.png?size=128`, alt: "", width: String(px), height: String(px), draggable: "false" });

let count = 0;
export function badge(o, theme, k = 1, still = false) {
  const s = styleOf(o, theme), own = /^\d+$/.test(s.Shape), shape = own ? { ...SHAPES.Rounded, R: 0.42 } : SHAPES[s.Shape] || SHAPES.Circle, id = "b" + ++count;
  const several = shape.Parts.length > 1 || own, bare = s.Background === false, clear = several ? 0 : clamp(s.Transparency, 0, 1), size = Math.max(s.Size, 6) * k;
  const thick = s.Outline !== false ? Math.max(s.OutlineThickness, 0) * k : 0, gap = s.Ring !== false ? Math.max(s.RingThickness, 0) * k : 0;
  let full = Math.floor((size / 2 + s.Padding * k + thick + gap) / shape.R / 2 + 0.5) * 2;
  if (bare && thick === 0) full = Math.floor(size / 2 + 0.5) * 2;
  const round = s.Corner === undefined || several ? null : Math.max(s.Corner, 0) * k, moves = still ? [] : String(s.Animate).split(",").map((m) => m.trim());
  const defs = [], body = [], n = (v) => +v.toFixed(3), pace = clamp(s.Speed, 0.05, 10);
  const rects = (big, cut, less, down = 0) => {
    const wide = shape.Inset ? big : Math.max(big - cut / shape.R, 0), x0 = full / 2 - wide / 2, y0 = shape.Y * (full - wide) + down;
    return { wide, x0, y0, list: shape.Parts.map(([x, y, w, t, turn, bend]) => {
      const a = Math.max(w * wide - (shape.Inset ? cut * 2 : 0), 0), b = Math.max(t * wide - (shape.Inset ? cut * 2 : 0), 0), cx = x0 + x * wide, cy = y0 + y * wide, r = round === null ? Math.min(a, b) * bend : Math.min(Math.max(round - less, 0), a / 2, b / 2);
      return { cx, cy, a, b, r, turn };
    }) };
  };
  const rect = (q, more = "", grow = 0) => `<rect x="${n(q.cx - q.a / 2 - grow)}" y="${n(q.cy - q.b / 2 - grow)}" width="${n(q.a + grow * 2)}" height="${n(q.b + grow * 2)}" rx="${n(q.r + (q.r ? grow : 0))}"${q.turn ? ` transform="rotate(${q.turn} ${n(q.cx)} ${n(q.cy)})"` : ""}${more}/>`;
  const paint = (all, angle, box, spin) => {
    if (all.length < 2) return css(all[0][1]);
    const g = id + "g" + defs.length, cx = box.x0 + box.wide / 2, cy = box.y0 + box.wide / 2, dx = (Math.cos((angle * Math.PI) / 180) * box.wide) / 2, dy = (Math.sin((angle * Math.PI) / 180) * box.wide) / 2;
    defs.push(`<linearGradient id="${g}" gradientUnits="userSpaceOnUse" x1="${n(cx - dx)}" y1="${n(cy - dy)}" x2="${n(cx + dx)}" y2="${n(cy + dy)}">${all.map(([t, c]) => `<stop offset="${n(t)}" stop-color="${css(c)}"/>`).join("")}${spin ? `<animateTransform attributeName="gradientTransform" type="rotate" from="0 ${n(cx)} ${n(cy)}" to="360 ${n(cx)} ${n(cy)}" dur="${n(6 / pace)}s" repeatCount="indefinite"/>` : ""}</linearGradient>`);
    return `url(#${g})`;
  };
  const layer = (box, all, angle, fade = 0, spin) => { const c = id + "c" + defs.length; const fill = paint(all, angle, box, spin); defs.push(`<clipPath id="${c}">${box.list.map((q) => rect(q)).join("")}</clipPath>`); body.push(`<rect x="${n(-full)}" y="${n(-full)}" width="${full * 3}" height="${full * 3}" fill="${fill}" clip-path="url(#${c})"${fade ? ` opacity="${n(1 - fade)}"` : ""}/>`); };
  if (s.Glow !== false && !bare) {
    const from = full * shape.R * 1.9, to = from + full * 0.75 * clamp(s.GlowSize, 0.1, 4), power = clamp(s.GlowStrength * 1.5, 0, 0.95);
    defs.push(`<radialGradient id="${id}h">${[0, 0.2, 0.4, 0.6, 0.8, 1].map((u) => `<stop offset="${n((from + (to - from) * u) / to)}" stop-color="${css(s.Glow)}" stop-opacity="${n(power * (1 - u) ** 2)}"/>`).join("")}</radialGradient>`);
    body.push(`<circle cx="${full / 2}" cy="${n(full * shape.Y)}" r="${n(to / 2)}" fill="url(#${id}h)">${moves.includes("Pulse") ? `<animate attributeName="opacity" values="1;.45;1" calcMode="spline" keySplines=".45 0 .55 1;.45 0 .55 1" keyTimes="0;.5;1" dur="${n(2.42 / pace)}s" repeatCount="indefinite"/>` : ""}</circle>`);
  }
  const hollow = bare || clear >= 0.02, dark = clamp(s.Shadow, 0, 1), rim = s.Outline === false ? null : stops(s.Outline), spin = moves.includes("Spin");
  if (dark > 0 && !hollow) {
    const under = (rim || stops(s.Background)).map((x) => x[1]).reduce((a, b) => (b[0] + b[1] + b[2] < a[0] + a[1] + a[2] ? b : a));
    layer(rects(full + 2, 0, 0, Math.max(Math.floor(1.6 * k + 0.5), 1)), [[0, several ? mix(under, BLACK, 0.35 + 0.6 * dark) : BLACK]], 0, several ? 0 : 1 - dark);
  }
  if (thick > 0 && !hollow) layer(rects(full, 0, 0), spin ? loop(rim) : rim, s.OutlineRotation, several ? 0 : clamp(s.OutlineTransparency, 0, 1), spin);
  if (gap > 0 && !hollow) layer(rects(full, thick, thick), stops(s.Ring), s.GradientRotation);
  const inside = rects(full, thick + (hollow ? 0 : gap), thick + gap);
  if (!bare) layer(inside, lit(stops(s.Background), s.Shine), s.GradientRotation, clear);
  if (thick > 0 && hollow && !several) body.push(rect(inside.list[0], ` fill="none" stroke="${paint(spin ? loop(rim) : rim, s.OutlineRotation, inside, spin)}" stroke-width="${n(thick)}" opacity="${n(1 - clamp(s.OutlineTransparency, 0, 1))}"`, thick / 2));
  const room = full - (thick + gap) / shape.R, own2 = emoji(o.Icon || ""), image = !!own2 || /^\d+$/.test(o.Icon || ""), fill = image && s.Fill !== false && !bare;
  if (moves.includes("Shimmer") && !bare) {
    const c = id + "s", wide = full * 0.5;
    defs.push(`<clipPath id="${c}">${inside.list.map((q) => rect(q)).join("")}</clipPath><linearGradient id="${c}g"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".5"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>`);
    body.push(`<g clip-path="url(#${c})"><g transform="rotate(25 ${full / 2} ${full / 2})"><rect x="${n(-wide * 1.6)}" y="${n(-full)}" width="${n(wide)}" height="${full * 3}" fill="url(#${c}g)"><animate attributeName="x" values="${n(-wide * 1.6)};${n(full * 1.4)};${n(full * 1.4)}" keyTimes="0;.265;1" dur="${n(3.4 / pace)}s" repeatCount="indefinite"/></rect></g></g>`);
  }
  let px = Math.floor(size / 2 + 0.5) * 2;
  if (fill) px = Math.floor((shape === SHAPES.Circle ? room : !several && !shape.Parts[0][4] ? room * shape.Parts[0][2] : room * shape.R * 1.5) / 2 + 0.5) * 2;
  const all = stops(s.IconColor), color = all.length > 1 ? `linear-gradient(${all.map(([t, c]) => `${css(c)} ${n(t * 100)}%`).join(",")})` : css(all[0][1]), spot = `left:${n(full / 2 - px / 2)}px;top:${n(full * shape.Y - px / 2)}px`;
  const face = image ? h("span.photo", { style: `${spot};width:${px}px;height:${px}px;border-radius:${fill ? (shape === SHAPES.Circle ? "50%" : "24%") : "0"}` }, own2 ? smiley(own2.id, px) : glyph("image", px * 0.5, "#fff")) : h("span.lay", { style: spot }, s.IconShadow > 0 && h("span.lay", { style: `left:0;top:${Math.max(Math.floor(1.2 * k + 0.5), 1)}px` }, glyph(o.Icon || "star", px, "#000", clamp(s.IconShadow, 0, 1))), h("span.lay", { style: "left:0;top:0" }, glyph(o.Icon || "star", px, color)));
  return h("span.badge" + (moves.includes("Float") ? ".floats" : ""), { style: `width:${full}px;height:${full}px;--rise:${2.5 * k}px;--pace:${n(2.86 / pace)}s`, "aria-hidden": "true" }, h("span.lay", { style: "left:0;top:0", html: `<svg width="${full}" height="${full}" viewBox="0 0 ${full} ${full}" overflow="visible"><defs>${defs.join("")}</defs>${body.join("")}</svg>` }), face);
}

// the key button in the menu's top bar, always 30 pixels tall
export function keyButton(look, theme, still) {
  if (look === "Timer") return h("span.time", {}, pic("trial"), "30 days");
  if (!look || ["Dot", "Check", "Quiet"].includes(look)) return h("span.round.look-" + (look || "Dot").toLowerCase(), {}, pic("key"));
  const s = styleOf({ Look: look }, theme), rim = s.Outline === false ? 0 : s.OutlineThickness, ring = s.Ring === false ? 0 : s.RingThickness;
  return badge({ Icon: "key", Look: look, Size: "14", Padding: String(8 - rim - ring) }, theme, 1, still);
}
