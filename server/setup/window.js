import { POSTS, SERVICES, STARTS, GROUPS, blank, chosen, keysOf, needsServer, serves, running, cards, PLACES, ICONS, TONES, keepOf, canManage, lister, offered, value, linked, fieldsOf, names, wrong, tidy, asksAddress, addressWrong, passwordWrong, tokenWrong, toCheck, mark as marked, isChecked, problems, notes, lines, script, find as serviceOf } from "./services.js";
import { LOGO, LOGOS, glideTo, h, mark, pic, svg } from "./art.js";
import { SHAPES, badge, keyButton, smiley, glyph, styleOf } from "./badge.js";
import { chooser } from "./chooser.js";
import { also, emoji, names as GLYPHS } from "./icons.js";
import { themes } from "./themes.js";
import { iconsLike } from "./words.js";
import { home } from "./home.js";
import { newsOf, older } from "./news.js";
import { pacer } from "./pace.js";
import { preview, wear } from "./preview.js";
import { plain, startup } from "./startup.js";

const $ = (q, at = document) => at.querySelector(q), pass = location.hash.slice(1), asked = new URLSearchParams(location.search);
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches || asked.has("calm"), testing = asked.has("test");
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), shell = window.chrome?.webview;
const tell = (what) => shell?.postMessage(what);
const post = async (path, body = {}, signal) => {
  try {
    return await (await fetch(path, { method: "POST", headers: { "x-pass": pass }, body: JSON.stringify(body), signal })).json();
  } catch {
    if (signal && signal.aborted) return { ok: false, late: true };
    return { ok: false, message: "The Nyx app isn't running anymore. Close this window and open it again." };
  }
};
async function* stream(path, body = {}, signal) {
  const back = await fetch(path, { method: "POST", headers: { "x-pass": pass }, body: JSON.stringify(body), signal });
  const reader = back.body.pipeThrough(new TextDecoderStream()).getReader();
  let text = "";
  for (;;) {
    const { done, value: part } = await reader.read();
    if (done) return;
    text += part;
    const all = text.split("\n");
    text = all.pop();
    for (const line of all.filter(Boolean)) yield JSON.parse(line);
  }
}
const CHECK = svg("check", 3.4), ARROW = svg("next", 2.4);
const link = (words, what) => h("button.link", { type: "button", onclick: () => post("/open", { what }) }, words);

const S = blank(), seen = new Set(), said = {}, busy = new Set();
const facts = { there: "", asked: "", known: "", app: null, guilds: [], roles: [], channels: [], faces: [], theirs: [] };
const STEPS = [["keys", "Keys", "key"], ["extras", "Extras", "icons"], ["where", "Server", "host"], ["fill", "Details", "list"], ["done", "Finish", "check"]];
let step = "keys", result = null, working = null, been = new Set(["keys"]), kind = "new", unsaved = false;
const show = preview(S, facts, () => paint());
$("#app").append(show.el);
$("#peek").onclick = () => $("#peek").setAttribute("aria-expanded", String(document.documentElement.classList.toggle("peek")));
document.addEventListener("pointerdown", (e) => { if (document.documentElement.classList.contains("peek") && !e.target.closest(".side, #peek")) $("#peek").click(); });

const paints = [];
const paint = () => {
  for (const p of paints) p();
  rail();
  foot();
  show.draw();
  later();
  settle();
};
let past = null, entry = "", saving = 0, savedAs = "";
const fresh = () => { entry = Array.from(crypto.getRandomValues(new Uint8Array(10)), (n) => n.toString(16).padStart(2, "0")).join(""); };
const worth = () => !!past?.on && !result && !working && chosen(S).length > 0 && (S.name.trim() !== "" || Object.values(S.v).some((all) => Object.values(all).some((v) => v !== "")));
const dirty = () => worth() && JSON.stringify(S) !== savedAs;
// tells the program if closing would lose something, so it asks first
function settle() {
  const now = chosen(S).length > 0 && !result && (!!working || !past?.on || dirty());
  if (now !== unsaved) tell(now ? "unsaved" : "saved");
  unsaved = now;
}
async function store() {
  clearTimeout(saving);
  saving = 0;
  if (dirty()) {
    const all = JSON.stringify(S), back = await post("/past", { do: "save", id: entry, state: S });
    if (back.ok) savedAs = all;
  }
  settle();
}
function later() {
  if (!dirty()) return;
  clearTimeout(saving);
  saving = setTimeout(store, 500);
}
const bad = (id) => problems(S).filter((p) => p.step === id);
const refused = (id) => !!said[id] && !said[id].ok;
const told = (p) => (p.text.startsWith("Not checked") && refused(p.id) ? said[p.id].says : p.text);
const off = (id) => id === "where" && !needsServer(S);

const spots = STEPS.map(([id, name, icon], i) => {
  const sign = h("span.num"), words = h("span.said", {}, name), e = h("button", { type: "button", onclick: () => to(id) }, sign, words);
  $("#steps").append(h("li", {}, e));
  return { id, name, icon, i, sign, words, e };
});
function rail() {
  const at = STEPS.findIndex(([id]) => id === step);
  for (const s of spots) {
    const fine = been.has(s.id) && !off(s.id) && (step !== s.id || !["keys", "extras"].includes(s.id) || chosen(S).some((x) => (x.group === "more") === (s.id === "extras"))) && (s.id === "done" ? !!result : bad(s.id).length === 0);
    const state = fine ? "good" : off(s.id) ? "off" : "";
    if (s.state !== state) { s.sign.className = "num " + state; s.sign.innerHTML = fine ? CHECK : String(s.i + 1); s.state = state; }
    s.e.title = off(s.id) ? "What you picked needs no server" : "";
    s.e.disabled = off(s.id) || !!working || (!!result && s.id !== "done");
    if (step === s.id) s.e.setAttribute("aria-current", "step"); else s.e.removeAttribute("aria-current");
    s.e.parentNode.classList.toggle("past", s.i <= at);
  }
  const now = spots[at].e;
  glideTo($("#glide"), now.parentNode.offsetLeft, now.offsetWidth, calm);
}
addEventListener("resize", () => rail());

function foot() {
  const at = $("#foot"), list = STEPS.map(([id]) => id).filter((id) => !off(id)), i = list.indexOf(step), left = bad(step);
  at.hidden = !!(result || working);
  if (at.hidden) return;
  const back = i > 0 && h("button.go.calm", { type: "button", onclick: () => to(list[i - 1]) }, "Back");
  if (step === "done") {
    const all = problems(S);
    at.replaceChildren(h("p.why", {}, all.length ? `${all.length} ${all.length === 1 ? "thing is" : "things are"} still missing.` : "Everything is filled in."), back,
      h("button.go", { type: "button", disabled: all.length > 0, onclick: finish }, !needsServer(S) ? "Show my script" : running(S) ? "Send it to my server" : "Make my file", h("span", { html: ARROW })));
    return;
  }
  const picks = chosen(S), some = picks.slice(0, 7);
  const why = step === "keys" || step === "extras" ? (picks.length > 0 ? (step === "extras" && left.length > 0 ? left[0].text : "") : step === "keys" ? (S.use.trial ? left[0].text : "No keys? Just press Next.") : "Nothing you need? Press Next for just the menu.") : left.length > 0 ? `${left.length} still to do here.` : "";
  const bag = !why && (step === "keys" || step === "extras") && h("div.bag", { role: "img", "aria-label": "Picked: " + names(picks), title: names(picks) }, some.map((x) => mark(x.id, "tiny")), picks.length > 7 && h("span.mark.tiny.plus", {}, "+" + (picks.length - 7)), h("span", {}, `${picks.length} picked`));
  const same = at.dataset.bag === names(picks) && bag;
  at.dataset.bag = names(picks);
  at.replaceChildren(...[bag || h("p.why", {}, why), back, h("button.go", { type: "button", disabled: step === "extras" && left.length > 0, onclick: () => next(list[i + 1], left) }, "Next", h("span", { html: ARROW }))].filter(Boolean));
  if (bag && !same) bag.classList.add("new");
}
const skip = {};
function next(id, left) {
  if (left.length > 0) {
    for (const p of left) seen.add(p.id);
    paint();
    for (const f of document.querySelectorAll("#page .fold")) if ($(".field.bad", f)) unfold(f, true);
    $("#page .field.bad input, #page .field.bad select, #page .pill.bad")?.scrollIntoView({ block: "center", behavior: calm ? "auto" : "smooth" });
    $("#page .field.bad input, #page .field.bad select")?.focus({ preventScroll: true });
    if (step === "where" && !S.where) return;
    if (!skip[step]) { skip[step] = true; return; }
  }
  to(id);
}

let mine = "";
const made = () => {
  const own = running(S) && S.where !== "cloudflare";
  if (own && S.password === mine) S.password = "";
  if (!own && !S.password) S.password = mine;
};
const copier = () => h("button.go.calm.small", { type: "button", onclick: (e) => copy(e.currentTarget, S.password) }, pic("copy"), h("span", {}, "Copy the password"));
let peek = false, spied = 0;
function secret(field) {
  if (peek || passwordWrong(S)) return [h("div.fields", {}, field()), h("div.row", {}, copier())];
  return h("div.item.pass", {}, glyph("lock", 20), h("div", {}, h("b", {}, "Your password is taken care of"), h("small", {}, `It's already in your file, so there's nothing to copy.${past?.on ? " Your history keeps it too." : ""}`)), h("button.go.calm.small", { type: "button", onclick: () => { peek = true; draw(); } }, "Show it"));
}
const doorway = () => {
  const about = h("small");
  paints.push(() => { about.textContent = `You don't have to use it. ${S.address.trim() && !addressWrong(S) ? `It's at ${S.address.trim()} and` : "It opens at your server's address and"} asks for your password.`; });
  return h("div.item.pass", {}, glyph("globe", 20), h("div", {}, h("b", {}, "Your server also has its own page"), about), copier());
};
const near = () => needsServer(S) && S.where !== "cloudflare" && S.fresh && facts.there !== "" && facts.there === S.address.trim();
function spy() {
  clearTimeout(spied);
  const at = S.address.trim();
  if (!at || !S.fresh || S.where === "cloudflare" || !needsServer(S) || addressWrong(S) || facts.asked === at) return;
  spied = setTimeout(async () => {
    facts.asked = at;
    const back = await post("/check", { id: "there", state: S });
    if (at !== S.address.trim()) return;
    if (!back.ok) facts.asked = "";
    Object.assign(facts, { there: back.there ? at : "", known: back.password || "" });
    paint();
  }, 700);
}
function taken() {
  const e = h("div.item.taken", {}, glyph("alert-triangle", 20), h("div", {}, h("b", {}, "Your server is already running there"), h("small", {}, "A new file would change its password and settings. Keep it instead.")), h("span.row", {},
    h("button.go.small", { type: "button", onclick: async () => { S.fresh = false; made(); if (facts.known) S.password = facts.known; to("where"); if (facts.known) await check("server"); } }, "Keep it"),
    h("button.go.calm.small", { type: "button", onclick: () => renew("", false, { address: S.address, password: S.password }) }, "Only update it")));
  paints.push(() => { e.hidden = !near(); spy(); });
  e.hidden = !near();
  return e;
}
let place = "home";
function goto(where, id) {
  const root = document.documentElement, moved = place !== where;
  place = where;
  root.classList.toggle("at-home", where === "home");
  root.classList.remove("peek");
  $("#other").replaceChildren(...(where === "home" ? [glyph("bot", 17), h("span", {}, "Set up a bot")] : [pic("stats", 2.3), h("span", {}, "Dashboard")]));
  $("#other").title = where === "home" ? "Set up a bot" : "Dashboard";
  if (where === "home") board.show(id);
  else {
    board.hide();
    if (moved) { wear(S.theme || "Ember"); draw(true, 1); }
  }
}
$("#other").onclick = () => goto(place === "home" ? "setup" : "home");
function to(id) {
  if (place === "home") goto("setup");
  const place2 = (x) => STEPS.findIndex(([y]) => y === x), way = Math.sign(place2(id) - place2(step));
  step = id;
  been.add(id);
  skip[id] = false;
  show.free();
  show.look(id === "where" || id === "done" ? "plan" : id === "fill" && keysOf(S).length === 0 && S.use.icons ? "icons" : id === "fill" && S.use.bot && keysOf(S).length === 0 ? "discord" : "game");
  draw(true, way);
}

function unfold(e, on) {
  e.classList.toggle("open", on);
  $("button", e).setAttribute("aria-expanded", String(on));
}
function fold(list, count) {
  const words = h("span"), e = h("div.fold", {}, h("button", { type: "button", "aria-expanded": "false", onclick: () => unfold(e, !e.classList.contains("open")) }, pic("more"), words), h("div.in", {}, h("div", {}, h("div.fields", {}, list))));
  paints.push(() => { const n = count(); words.textContent = "More options" + (n > 0 ? `, ${n} set` : ""); });
  if (count() > 0) unfold(e, true);
  return e;
}
function field(f, { get, set, check, wide, part }) {
  if (f.tick) {
    const i = h("input", { type: "checkbox", onchange: () => { set(i.checked ? "1" : ""); paint(); } });
    i.checked = get() !== "";
    return h("div.field.wide", {}, h("label.tick", {}, i, f.label));
  }
  if (f.icon) return iconField(f, get, set, wide, check, part);
  if (f.tone) return toneField(f, get, set);
  if (f.slide) return slideField(f, get, set);
  if (f.chips) return chipField(f, get, set);
  if (f.pick && (f.pick.length > 7 || f.art)) return needed(f, check, part, pickField(f, get, set, wide));
  if (f.pick) {
    const e = h("select", { "aria-label": f.label, onchange: () => { set(e.value); if (f.redraw) draw(); else paint(); } }, f.pick.map(([id, name]) => h("option", { value: id }, name)));
    e.value = get();
    return needed(f, check, part, h("div.field" + (wide ? ".wide" : ""), {}, h("span", {}, f.label), e));
  }
  const id = "f" + Math.random().toString(36).slice(2), note = h("small", { id: id + "n" }), input = h("input", { id, type: f.secret ? "password" : "text", placeholder: f.hint, autocomplete: "off", spellcheck: "false", "aria-describedby": id + "n" });
  let left = get() !== "";
  input.value = get();
  const eye = f.secret && h("button.eye", { type: "button", onclick: () => { const hidden = input.type === "password"; input.type = hidden ? "text" : "password"; eye.textContent = hidden ? "Hide" : "Show"; } }, "Show");
  const e = h("div.field" + (wide ? ".wide" : ""), {}, h("span", {}, h("label", { for: id }, f.label), !f.need && h("i", {}, f.part === "bot" && f.secret ? "for the bot" : "optional")), h("span.typed" + (f.secret ? ".hide" : ""), {}, input, eye, h("span.fine", { html: CHECK })), note);
  const look = () => {
    const w = check();
    const tell = w && (left || seen.has(part));
    e.classList.toggle("bad", !!tell);
    e.classList.toggle("good", !w && input.value.trim() !== "");
    note.className = tell ? "bad" : "";
    note.textContent = tell ? w : f.about || "";
    note.hidden = !note.textContent;
  };
  const fix = () => { const v = f.fix ? f.fix(input.value) : input.value; if (v !== input.value) { input.value = v; set(v); paint(); } };
  input.addEventListener("input", () => { set(input.value); look(); paint(); });
  input.addEventListener("blur", () => { left = left || input.value !== ""; fix(); look(); });
  input.addEventListener("keydown", (k) => { if (k.key === "Enter") fix(); if (k.key === "Enter") e.closest(".box")?.querySelector(".ask")?.click(); });
  paints.push(look);
  look();
  return e;
}
function needed(f, check, part, box) {
  if (!f.need && !f.about) return box;
  const note = h("small");
  box.append(note);
  paints.push(() => { const bad = f.need && !!check() && seen.has(part) && f.pick.length > 1; note.className = bad ? "bad" : ""; note.textContent = bad ? "Pick one." : f.about || ""; note.hidden = !note.textContent; box.classList.toggle("bad", bad); });
  return box;
}
const mineNow = () => S.v.icons || {}, worn = () => themes[S.theme] || themes.Ember;
const small = (more) => () => badge({ Icon: "star", ...mineNow(), Glow: "none", Shadow: "", Size: 13, Padding: 5, Corner: "", ...more }, worn(), 1, true);
const labelled = (f, wide, ...kids) => h("div.field" + (wide ? ".wide" : ""), {}, h("span", {}, f.label), ...kids);
const image = (text) => (/^\d{5,16}$/.test(text) ? { id: text, name: `Roblox image ${text}`, art: () => glyph("image", 20) } : null);
function pickField(f, get, set, wide) {
  const own = { Look: (id) => small({ Look: id, Outline: "", Background: "", Ring: "", IconColor: "" }), Shape: (id) => small({ Shape: id }), Key: (id) => () => keyButton(id, worn(), true) }[f.art];
  const list = f.pick.map(([id, name]) => ({ id, name, art: own?.(id) }));
  const e = chooser({ label: f.label, options: () => list, get, set: (v) => { set(v); if (f.redraw) draw(); else paint(); }, tiles: !!f.art, wide: f.art ? 420 : 0, extra: f.image ? image : null, show: () => (f.image ? image(get()) : null), hint: f.image ? "Search shapes, or paste an image ID" : `Search ${list.length} ${f.art ? "looks" : "choices"}` });
  if (f.art) paints.push(e.look);
  return labelled(f, wide, e);
}
const smile = (text) => { const e = emoji(text); return e && { id: `${e.name}:${e.id}`, name: `:${e.name}:`, art: () => smiley(e.id, 24) }; };
const smiles = () => [...facts.faces, ...facts.theirs].map((e) => smile(`${e.name}:${e.id}`)).filter((e, i, all) => all.findIndex((x) => x.id === e.id) === i);
const allIcons = [...GLYPHS, ...Object.keys(also)].sort().map((id) => ({ id, name: id, art: () => glyph(id, 24) }));
function iconField(f, get, set, wide, check, part) {
  const now = () => get().split(",").filter(Boolean), one = (id) => image(id) || smile(id) || { id, name: id, art: () => glyph(id, 20) }, note = h("small.bad");
  const picks = h("div.picks"), put = (v) => { set(v.join(",")); if (f.many) show2(); paint(); };
  const e = chooser({ label: f.label, options: () => [...smiles(), ...allIcons], tiles: true, wide: 470, many: f.many, seek: (text) => [...smiles().filter((x) => x.name.toLowerCase().includes(text) || "emoji".startsWith(text)).map((x) => x.id), ...Object.keys(also).filter((x) => x.startsWith(text)), ...(iconsLike(text) || [])], extra: (text) => image(text) || (smile(text) && (smiles().find((x) => x.id.endsWith(":" + emoji(text).id)) || smile(text))), hint: `Search ${GLYPHS.length} icons, paste an image ID or emoji`,
    get: () => (f.many ? now() : get() || "star"), set: (v) => put(f.many ? v : [v === "star" ? "" : v]), show: () => (f.many ? { name: now().length ? `${now().length} icons` : "Pick some" } : one(get() || "star")) });
  const show2 = () => { picks.hidden = now().length === 0; picks.replaceChildren(...now().map((id) => h("button.gone", { type: "button", title: `Take ${id} out`, "aria-label": `Take ${id} out`, onclick: () => { put(now().filter((x) => x !== id)); e.look(); } }, one(id).art(), h("span", {}, one(id).name), pic("x")))); };
  const box = labelled(f, wide || f.many, e, f.many && picks, note);
  paints.push(() => { const w = check(); note.textContent = w && seen.has(part) ? w : ""; note.hidden = !note.textContent; box.classList.toggle("bad", !note.hidden); });
  if (f.many) { if (now().length === 0) set(ICONS.join(",")); show2(); e.look(); }
  return box;
}
function toneField(f, get, set) {
  const kinds = [["", f.id === "Color" ? "The theme's color" : "From the look"], ...(f.none ? [["none", "None"]] : []), ...(f.on ? [["on", "The icon's own color"]] : []), ...TONES.filter(([id]) => !(f.id === "Color" && id === "Accent") && !(f.single && id.includes(","))), ["one", "A color of my own"], ...(f.single ? [] : [["mix", "My own color fade"]])];
  const kindOf = (v) => (v.includes("#") ? (v.includes(",") ? "mix" : "one") : v), spots = h("span.spots"), hexes = () => get().split(",").filter((c) => c[0] === "#"), start = () => ["#" + worn().a, "#" + worn().b];
  const e = h("select", { "aria-label": f.label, onchange: () => { set(e.value === "one" ? start()[0] : e.value === "mix" ? start().join(",") : e.value); dots(); paint(); } }, kinds.map(([id, name]) => h("option", { value: id }, name)));
  const dots = () => {
    const all = hexes(), put = (v) => { set(v.join(",")); paint(); };
    spots.hidden = all.length === 0;
    spots.replaceChildren(...all.map((c, i) => h("span.hue", {}, h("input", { type: "color", value: c, "aria-label": `${f.label}, color ${i + 1}`, oninput: (x) => { const v = hexes(); v[i] = x.target.value; put(v); } }), all.length > 2 && h("button", { type: "button", title: "Take this color out", "aria-label": `Take color ${i + 1} out`, onclick: () => { put(hexes().filter((_, k) => k !== i)); dots(); } }, pic("x")))), ...(all.length > 1 && all.length < 6 ? [h("button.addhue", { type: "button", title: "One more color", "aria-label": `One more color for ${f.label}`, onclick: () => { put([...hexes(), all[0]]); dots(); } }, pic("fresh"))] : []));
  };
  e.value = kindOf(get());
  dots();
  return labelled(f, false, h("span.toned", {}, e, spots));
}
function slideField(f, get, set) {
  const [low, high, step] = f.slide, now = h("b"), back = h("button.link", { type: "button", onclick: () => { set(""); paint(); } }, "Reset"), base = () => { const v = f.start ?? styleOf(mineNow(), worn())[f.id]; return typeof v === "number" ? v : null; };
  const input = h("input", { type: "range", min: low, max: high, step, "aria-label": f.label, oninput: () => { set(String(+input.value)); paint(); } });
  paints.push(() => {
    const mine = get() !== "", v = mine ? Number(get()) : base();
    if (document.activeElement !== input || !mine) input.value = v ?? high;
    input.style.setProperty("--at", `${((Number(input.value) - low) / (high - low)) * 100}%`);
    const not = f.plain && !!mineNow().Shape && SHAPES[mineNow().Shape]?.Parts.length !== 1;
    input.disabled = not;
    now.textContent = not ? "Not for this shape" : v === null || (v === 0 && f.off === "Never") ? f.off || "" : `${+v.toFixed(2)}${v === 1 ? (f.unit || "").replace("studs", "stud") : f.unit || ""}`;
    back.hidden = !mine;
  });
  return h("div.field.slide", {}, h("span", {}, f.label, h("span.now", {}, back, now)), input);
}
function chipField(f, get, set) {
  const now = () => get().split(",").filter(Boolean), chips = f.chips.map((n) => h("button.chip", { type: "button", onclick: () => { const v = now(); set((v.includes(n) ? v.filter((x) => x !== n) : n === "None" ? ["None"] : [...v.filter((x) => x !== "None"), n]).join(",")); paint(); } }, n));
  paints.push(() => { const v = now(); f.chips.forEach((n, i) => chips[i].setAttribute("aria-pressed", String(v.includes(n)))); });
  return labelled(f, true, h("div.chips", {}, chips));
}
const big = (f) => !!f.tick || !!f.chips || !!f.many || ["link", "Link", "Url", "T_Link", "T_Url"].includes(f.id);
const lists = {}, waits = {}, asking = {};
const listsFor = (x, f) => lists[f.of ? f.of[0] : x.id];
function askLists(x, again) {
  const token = value(S, x.id, "token"), old = lists[x.id];
  if (!lister(S, x) || (old?.of === token && !again)) return;
  clearTimeout(waits[x.id]?.timer);
  delete waits[x.id];
  delete lists[x.id];
  if (token.length < 6) return;
  const go = async () => {
    const mark = (lists[x.id] = { of: token, says: `Asking ${x.name}...`, all: old?.of === token ? old.all : undefined });
    paint();
    const back = await post("/check", { id: "lists:" + x.id, state: S });
    if (lists[x.id] !== mark) return;
    lists[x.id] = { of: token, ok: back.ok, says: back.ok ? back.says : back.message, all: back.ok ? back.lists : mark.all };
    if (back.ok) {
      (facts.sums ||= {})[x.id] = back.sums;
      if (back.sums) show.look("discord");
    }
    if (back.ok) for (const one of [x, serviceOf("trial")]) {
      if (one !== x && !S.use.trial) continue;
      const mine = fieldsOf(S, one).filter((f) => (one === x ? f.part === "script" : f.of?.[0] === x.id)), chosen = mine.some((f) => /ServiceId$/.test(f.id) && value(S, one.id, f.id) !== "");
      for (const f of mine) fit(one, f, chosen);
    }
    draw();
  };
  const start = () => { delete waits[x.id]; asking[x.id] = go(); };
  if (again) start();
  else waits[x.id] = { timer: setTimeout(start, 600), start };
}
async function listed(x) {
  if (lists[x.id]?.ok === false) askLists(x, true);
  else if (waits[x.id]) {
    clearTimeout(waits[x.id].timer);
    waits[x.id].start();
  }
  await asking[x.id];
}
function fit(x, f, keep) {
  const { pick } = offered(S, x, f, listsFor(x, f)), all = listsFor(x, f)?.all?.[f.of ? f.of[1] : f.id], now = value(S, x.id, f.id);
  if (!pick || !all || (keep && now === "" && !f.need)) return;
  const names = pick.map(([id]) => id).filter(Boolean), same = now && all.find((o) => String(o.id) === now || o.name.toLowerCase() === now.toLowerCase());
  (S.v[x.id] ||= {})[f.id] = same && names.includes(same.name) ? same.name : names.length === 1 || (names.length > 0 && !f.need) ? names[0] : "";
}
const refit = (x) => { for (const f of fieldsOf(S, x)) if (listsFor(x, f)?.all) fit(x, f, true); };
const own = (x) => (raw, i, list) => ((f) => field(f, { part: x.id, wide: big(f) || (i === list.length - 1 && list.filter((o) => !big(o)).length % 2 === 1), get: () => (S.v[x.id] || {})[f.id] ?? "", set: (v) => { (S.v[x.id] ||= {})[f.id] = v; if (x.id === "icons" && f.id !== "Id") show.look("icons"); if (x.id === "card" && ["Button", "ShowTime"].includes(f.id)) show.look("menu"); if (x.id === "card" && ["Link", "Note"].includes(f.id)) show.look("card"); const next = f.pick && /ServiceId$/.test(f.id) && fieldsOf(S, x).find((o) => o.id === f.id.replace("ServiceId", "Provider")); if (next) fit(x, next); }, check: () => wrong(S, x, f) }))(offered(S, x, raw, listsFor(x, raw)));

async function check(id) {
  if (busy.has(id)) return;
  busy.add(id);
  delete said[id];
  paint();
  if (serviceOf(id) && lister(S, serviceOf(id))) await listed(serviceOf(id));
  if (lists[id]?.ok === false && value(S, id, "token") !== "") {
    busy.delete(id);
    said[id] = { ok: false, says: "Fix the API key above first." };
    return paint();
  }
  const key = marked(S, id);
  const [back] = await Promise.all([post("/check", { id, state: S }), sleep(calm ? 0 : 450)]);
  busy.delete(id);
  if (back.ok && key === marked(S, id)) {
    S.checked[id] = key;
    said[id] = { ok: true, says: back.says };
    if (id === "bot") {
      Object.assign(facts, { app: back.app, guilds: back.guilds, faces: back.faces || [] });
      delete said.fetch;
      S.bot = back.app.name;
      S.takes = back.takes;
      S.sure = false;
      if (!back.guilds.some((g) => g.id === S.place.guild)) S.place.guild = back.guilds.length === 1 ? back.guilds[0].id : "";
      if (S.place.guild) await guild();
      show.look("discord");
      draw();
      return;
    }
  } else if (!back.ok) said[id] = { ok: false, says: back.message };
  paint();
}
async function guild() {
  const back = await post("/check", { id: "guild", state: S });
  if (!back.ok) { said.fetch = { ok: false, says: back.message }; return; }
  Object.assign(facts, { roles: back.roles, channels: back.channels, theirs: back.faces || [] });
  const has = (id) => facts.channels.some((c) => c.id === id);
  S.place.roles = S.place.roles.filter((id) => facts.roles.some((r) => r.id === id));
  for (const spot of ["log", "stats", "feed"]) if (!has(S.place[spot])) S.place[spot] = "";
}
const closed = (spot) => facts.channels.find((c) => c.shut && c.id === S.place[spot]);
const known = () => JSON.stringify([facts.guilds, facts.channels, facts.roles, facts.faces, facts.theirs]);
let looked = 0;
addEventListener("focus", () => {
  if (step !== "fill" || result || working || !S.use.bot || !isChecked(S, "bot") || Date.now() - looked < 3000) return;
  looked = Date.now();
  fetchAgain(true);
});
async function fetchAgain(quiet) {
  if (busy.has("fetch")) return;
  busy.add("fetch");
  const old = known();
  if (quiet !== true) {
    delete said.fetch;
    paint();
  }
  const was = new Set([...facts.guilds, ...facts.channels, ...facts.roles].map((x) => x.id)), smiles = facts.faces.length + facts.theirs.length, before = S.place.guild;
  const [back] = await Promise.all([post("/check", { id: "bot", state: S }), sleep(calm || quiet === true ? 0 : 600)]);
  if (quiet === true && !back.ok) {
    busy.delete("fetch");
    return paint();
  }
  if (back.ok) {
    if (quiet === true) delete said.fetch;
    Object.assign(facts, { app: back.app, guilds: back.guilds, faces: back.faces || [] });
    if (!back.guilds.some((g) => g.id === S.place.guild)) S.place.guild = back.guilds.length === 1 ? back.guilds[0].id : "";
    if (S.place.guild) await guild();
    const news = [...facts.guilds.filter((g) => !was.has(g.id)).map((g) => g.name), ...(before === S.place.guild ? facts.channels.filter((c) => !was.has(c.id)).map((c) => "#" + c.name) : [])], more = facts.faces.length + facts.theirs.length - smiles;
    said.fetch ||= { ok: true, says: news.length ? `New: ${news.slice(0, 4).join(", ")}${news.length > 4 ? ` and ${news.length - 4} more` : ""}.` : more > 0 ? `${more} new ${more === 1 ? "emoji" : "emojis"}.` : facts.guilds.length ? "Up to date. Nothing new on Discord." : "The bot still isn't in any server." };
  } else said.fetch = { ok: false, says: back.message };
  busy.delete("fetch");
  if (quiet === true && known() === old) {
    delete said.fetch;
    return paint();
  }
  if (step === "fill" || quiet !== true) draw();
}
function fetcher() {
  const words = h("span", {}, "Refresh"), button = h("button.go.calm.small.fetch", { type: "button", onclick: fetchAgain }, glyph("refresh-cw", 16), words), note = h("p", { role: "status" });
  paints.push(() => {
    const on = busy.has("fetch"), now = said.fetch;
    button.disabled = on;
    button.classList.toggle("turning", on);
    words.textContent = on ? "Refreshing" : facts.guilds.length ? "Refresh channels" : "Refresh";
    note.className = !on && now ? (now.ok ? "good" : "bad") : "";
    note.textContent = on ? "Asking Discord..." : now ? now.says : facts.guilds.length ? "Added a channel in Discord? Refresh to see it here." : "The bot isn't in any server yet. Add it, then press Refresh.";
  });
  return [button, note];
}
function checker(id, can) {
  const button = h("button.go.small.ask", { type: "button", onclick: () => { seen.add(id); paint(); if (can()) check(id); } }), words = h("p", { role: "status" });
  paints.push(() => {
    const good = isChecked(S, id), now = said[id];
    button.textContent = busy.has(id) ? "Checking" : good ? "Check again" : "Check";
    button.disabled = busy.has(id);
    button.classList.toggle("calm", good);
    button.classList.toggle("busy", busy.has(id));
    words.className = busy.has(id) ? "" : good ? "good" : now && !now.ok ? "bad" : "";
    words.textContent = busy.has(id) ? "Asking " + (id === "server" ? "your server" : id === "bot" ? "Discord" : id === "custom" ? "your API" : serviceOf(id).name) + "..." : good ? (now && now.says) || "Checked." : now && !now.ok ? now.says : "";
    button.closest(".box")?.classList.toggle("checked", good);
  });
  return h("div.row", {}, button, words);
}
function pill(x) {
  const e = h("span.pill");
  paints.push(() => {
    const left = problems(S).filter((p) => p.id === x.id), live = toCheck(S).includes(x.id);
    if (x.id === "card" && left.length === 0) { e.className = "pill"; e.textContent = "Optional"; return; }
    e.className = "pill " + (left.length === 0 ? "good" : refused(x.id) || seen.has(x.id) ? "bad" : "");
    e.textContent = left.length === 0 ? (live ? "Checked" : fieldsOf(S, x).some((f) => f.need) || x.id === "bot" ? "Filled in" : "Ready") : left[0].text.startsWith("Not checked") ? (refused(x.id) ? "Not accepted" : "Not checked yet") : `${left.length} to do`;
  });
  return e;
}
const title = (words) => h("h1", {}, words), lead = (...words) => h("p.lead", {}, ...words);
const tile = (id, name, about, more, tall) => h("button.tile" + (tall ? ".tall" : ""), { type: "button", ...more }, mark(id, tall ? "big" : ""), h("span.words", {}, h("b", {}, name), about && h("small", {}, about)), h("span.picked", { html: CHECK }));

const pages = {
  keys: () => [
    title("Where do your keys come from?"), lead("New to this? Take a quick start. Or pick where your keys come from below, one or several together."), carryOn(), starts(),
    ...GROUPS.filter((g) => g.step === "keys").map((g) => h("section.kind", {}, h("h2", {}, g.name, h("span", {}, g.about)), choices(g.id))),
    h("p.owners", {}, "The logos belong to these companies. Nyx isn't connected to any of them."),
  ],

  extras: () => {
    const spots = PLACES.map((p) => tile(p.mark, p.name, p.about, { role: "radio", "data-keep": p.id, onclick: () => { (S.v.trial ||= {}).Keep = p.id; paint(); } }));
    const where = h("section.kind", { id: "keep" }, h("h2", {}, "Where is the free trial kept?", h("span", {}, "It decides how hard it is to get a second one")), h("div.three", { role: "radiogroup", "aria-label": "Where the free trial is kept" }, spots));
    paints.push(() => { where.hidden = !S.use.trial; for (const t of spots) t.setAttribute("aria-checked", String(t.dataset.keep === keepOf(S))); });
    return [title("What else do you want?"), lead("All of it is optional and runs on a small server of your own. A free trial also works without one."), h("section.kind", {}, choices("more")), where];
  },

  where: () => {
    const pick = (id, name, about) => tile(id, name, about, { role: "radio", "aria-checked": String(S.where === id), onclick: () => { S.where = id; made(); draw(); } }, true);
    const age = (fresh, name, about) => tile(fresh ? "fresh" : "live", name, about, { role: "radio", "aria-checked": String(S.fresh === fresh), onclick: () => { S.fresh = fresh; made(); draw(); } });
    const live = running(S), ads = chosen(S).filter((x) => x.ad), needed = live || ads.length > 0, vps = S.where === "vps";
    const address = () => field({ label: "Address of your server", fix: tidy, hint: S.where === "cloudflare" ? "https://nyx-server.your-name.workers.dev" : vps ? "http://203.0.113.5:8080" : "http://node1.example.com:25565", need: needed, about: live ? "" : `${needed ? `${names(ads)} ${ads.length > 1 ? "need" : "needs"} it. ` : ""}${vps ? "Its IP address or domain, with the port behind it." : "Your host shows it when you make the server there."}${needed ? "" : " You can also add it later."}` }, { part: "server", wide: true, get: () => S.address, set: (v) => { S.address = v; }, check: () => addressWrong(S) });
    const word = (about) => field({ label: "Admin password", secret: true, need: true, about }, { part: "server", wide: true, get: () => S.password, set: (v) => { S.password = v; }, check: () => passwordWrong(S) });
    const ask = () => checker("server", () => !addressWrong(S) && !passwordWrong(S));
    const need = chosen(S).filter((x) => serves(S, x));
    return [
      title("Where does your server run?"), lead(`${need.length > 3 ? "Most of what you picked" : names(need)} ${need.length > 1 && need.length < 4 ? "need" : "needs"} a small server of your own. One is enough for everything.`),
      h("div.three", { role: "radiogroup", "aria-label": "Where your server runs" }, pick("cloudflare", "Cloudflare", S.use.bot ? "Free and always on. The bot looks offline, but answers" : "Free and always on"), pick("host", "A bot host", S.use.bot ? "Like Wispbyte. The bot shows as online" : "Like Wispbyte"), pick("vps", "My own machine", "A VPS, or a PC that stays on")),
      S.where === "cloudflare" && h("section.box", {}, h("header", {}, mark("cloudflare"), h("h3", {}, "Your Cloudflare server"), link("Help", "server")),
        h("ol.steps", {}, h("li", {}, "Don't have it yet? ", link("Make it with one button", "deploy"), ". It asks for a password, use the one below."), h("li", {}, "Copy its address. It ends in ", h("b", {}, ".workers.dev"), "."), h("li", {}, "Put it in here and press Check.")),
        h("div.fields", {}, address(), word("Made up for you. Use it when Cloudflare asks for ADMIN_PASSWORD, or put in the one you already have.")), h("div.row", {}, copier()), ask()),
      S.where && S.where !== "cloudflare" && h("section.kind", {}, h("h2", {}, "Is it running already?"), h("div.halves", { role: "radiogroup", "aria-label": "Is it running already?" }, age(true, "No, it's new", "You get one file with everything in it"), age(false, "Yes", "Everything gets sent to it"))),
      S.where && S.where !== "cloudflare" && h("section.box", {}, h("header", {}, mark(S.where), h("h3", {}, S.fresh ? "Your new server" : "Your server"), link("Help", "host")),
        S.fresh && h("p.say", {}, vps ? "What your machine needs:" : "What your host needs to have:"), S.fresh && h("ul.needs", {}, ["Node.js 22.13 or newer", "An address with a port that others can reach", vps ? "It stays on, also at night" : "Files that stay after a restart. Some free hosts delete them"].map((t) => h("li", {}, h("span", { html: CHECK }), t))),
        h("div.fields", {}, address(), !S.fresh && word("It's in settings.json on your server.")), S.fresh ? [taken(), secret(() => word("Made up for you. You can put in one of your own."))] : ask()),
    ];
  },

  fill: () => {
    const all = cards(S), rest = chosen(S).filter((x) => !all.includes(x) && x.id !== "stats");
    return [
      title("Fill it in"), lead(all.length ? "Paste what each one asks for. Check asks the real service if it's right." : rest.length ? "Nothing to fill in for what you picked." : "Nothing to fill in. Your menu's name, theme and language are next to this."),
      ...all.map((x) => (x.id === "bot" ? discord(x) : service(x))),
      rest.length > 0 && lead(`${names(rest)}: nothing to fill in.`),
    ];
  },

  done: () => (result ? finished() : working ? doing() : [
    title(problems(S).length ? "Almost there" : "Ready"), lead(problems(S).length ? "Fix what's red, then you can finish." : needsServer(S) ? (running(S) ? "Everything goes to your server when you press the button." : "You get one file to upload to your host. The bot, keys and channels are already set up in it.") : "You get your script, ready to paste."),
    taken(),
    h("div.list", {}, [
      needsServer(S) && ["server", { cloudflare: "Cloudflare server", host: "Server on a bot host", vps: "Server on your own machine" }[S.where] || "Your server", "where"], chosen(S).length === 0 && ["home", "Only the menu, without keys or a server", "keys"], ...chosen(S).map((x) => [x.id, x.name, problems(S).find((p) => p.id === x.id && p.step !== "fill")?.step || "fill"]), cards(S).some((x) => x.id === "card") && ["card", "Key window", "fill"],
    ].filter(Boolean).map(([id, name, at]) => {
      const left = problems(S).filter((p) => p.id === id);
      return h("div.item" + (left.length ? ".bad" : ""), {}, id ? mark(id === "server" ? S.where || "server" : id, "small") : "", h("div", {}, h("b", {}, name), left.length > 0 && h("small", {}, left.map(told).join(" "))), left.length > 0 ? h("button.go.calm.small", { type: "button", onclick: () => { for (const p of left) seen.add(p.id); to(at); for (const f of document.querySelectorAll("#page .fold")) if ($(".field.bad", f)) unfold(f, true); $(`#page [data-card="${id}"]`)?.scrollIntoView({ block: "start" }); } }, "Fix") : h("span.sign.good", { html: CHECK }));
    })),
    (() => {
      const shut = S.use.bot ? [...new Set(["log", ...(S.use.stats ? ["stats", "feed"] : [])].map(closed).filter(Boolean))].map((c) => `The bot can't write in #${c.name} yet. In Discord, open that channel's settings, then Permissions, and add ${facts.app?.name || "your bot"}.`) : [], all = [...shut, ...notes(S)];
      return all.length > 0 && h("section.kind", {}, h("h2", {}, "Good to know"), h("ul.hints", {}, all.map((n) => h("li", {}, n))));
    })(),
  ]),
};

// the picks of a quick start replace what's picked; what was typed in stays
function starts() {
  const all = STARTS.map((q) => tile(q.mark, q.name, q.about, { "aria-pressed": "false", "data-start": q.id, onclick: () => {
    S.use = Object.fromEntries(q.use.map((id) => [id, true]));
    show.free();
    if (q.use.length === 0) return to("done");
    show.look(S.use.bot ? "discord" : "game");
    for (const t of $("#page").querySelectorAll(".tile[data-id]")) t.setAttribute("aria-pressed", String(!!S.use[t.dataset.id]));
    paint();
  } }));
  paints.push(() => { const now = chosen(S).map((x) => x.id).sort().join(); STARTS.forEach((q, i) => all[i].setAttribute("aria-pressed", String(q.use.length > 0 && now === [...q.use].sort().join()))); });
  return h("section.kind", {}, h("h2", {}, "Quick start", h("span", {}, "You can change all of it afterwards")), h("div.tiles", {}, all));
}

function choices(group) {
  return h("div.tiles", {}, SERVICES.filter((x) => x.group === group && (!x.old || S.use[x.id])).map((x) => tile(x.id, x.name, x.about, { "aria-pressed": String(!!S.use[x.id]), "data-id": x.id, onclick: () => {
    S.use[x.id] = !S.use[x.id];
    if (S.use[x.id] && x.with) S.use[x.with] = true;
    if (!S.use[x.id]) for (const y of SERVICES) if (y.with === x.id) S.use[y.id] = false;
    for (const t of $("#page").querySelectorAll(".tile")) t.setAttribute("aria-pressed", String(!!S.use[t.dataset.id]));
    show.free();
    show.look(["bot", "stats", "custom"].includes(x.id) && S.use.bot ? "discord" : x.id === "players" ? "plan" : "game");
    paint();
  } })));
}

const groups = (list) => list.reduce((all, f) => { if (f.head || all.length === 0) all.push([]); all[all.length - 1].push(f); return all; }, []);
function service(x) {
  refit(x);
  const all = fieldsOf(S, x), of = (part) => all.filter((f) => f.part === part && !f.more).map(own(x)), more = all.filter((f) => f.more), script = of("script"), bot = of("bot"), free = linked(S);
  const about = x.id === "card" ? (free.length > 0 ? `What people see when they need a key. Get key already opens ${free[0].name}, so it needs no link.` : "What people see when they need a key.") : x.id === "icons" ? (facts.app ? "" : S.use.bot ? "Connect your bot above and its emojis are in the icon list too." : "Any Discord emoji works too: type \\ before it in Discord, send it, and paste what you get into the icon list.") : x.say && (!x.fixed || (S.use.bot && canManage(S, x))) ? x.say : "";
  const goal = (S.address.trim().replace(/\/+$/, "") || "your server's address") + x.ad;
  const row = checker(x.id, () => all.every((f) => !wrong(S, x, f))), first = lister(S, x), heard = h("p", { role: "status" }), found = first && h("div.listed", {}, heard, h("button.link", { type: "button", onclick: () => askLists(x, true) }, "Refresh"));
  if (first) paints.push(() => { askLists(x); const now = lists[x.id]; found.hidden = !now; heard.className = now?.ok ? "good" : now?.ok === false ? "bad" : ""; heard.textContent = now ? now.says + (now.ok ? " Pick yours below." : "") : ""; $("button", found).hidden = !now || now.ok === undefined; });
  paints.push(() => { row.hidden = !toCheck(S).includes(x.id); });
  return h("section.box", { "data-card": x.id }, h("header", {}, mark(x.id), h("h3", {}, x.name), pill(x), x.docs && link(x.id === "card" ? "All options" : x.group === "more" ? "Help" : "Where do I find this?", x.docs)),
    about && h("p.say", {}, about),
    x.ad && h("p.say", {}, "Your link has to lead to ", h("code", {}, goal), ". ", S.address.trim() && h("button.link", { type: "button", onclick: (e) => copy(e.currentTarget, goal) }, "Copy")),
    of("own").length + script.length + bot.length > 0 && h("div.fields", {}, of("own"), first ? [h("h4", {}, `Paste your API key, and Nyx gets the rest from ${x.name}. It only goes to your bot, never in your script`), bot, found, h("h4", {}, "For your script"), script] : [script, bot.length > 0 && x.group !== "more" && h("h4", {}, "So your bot can manage these keys. It never goes in your script"), bot]),
    more.length > 0 && fold(groups(more).flatMap((g) => [g[0].head && h("h4", {}, g[0].head), ...g.map(own(x))]).filter(Boolean), () => more.filter((f) => (S.v[x.id] || {})[f.id]).length), row);
}

function discord(x) {
  const f = { id: "token", label: "Bot token", secret: true, need: true }, connected = isChecked(S, "bot"), spots = facts.channels;
  const picker = (name, options, get, set, empty, need) => {
    if (options.length > 7) return h("div.field", {}, h("span", {}, name, !need && h("i", {}, "optional")), chooser({ label: name, options: () => [{ id: "", name: empty }, ...options], get, set: async (v) => { await set(v); paint(); }, hint: `Search ${options.length} ${/server/i.test(name) ? "servers" : "channels"}` }));
    const e = h("select", { "aria-label": name }, h("option", { value: "" }, empty), options.map((o) => h("option", { value: o.id }, o.name)));
    e.value = get();
    e.addEventListener("change", async () => { await set(e.value); paint(); });
    return h("div.field", {}, h("span", {}, name, !need && h("i", {}, "optional")), e);
  };
  const channel = (spot, name) => {
    const e = picker(name, spots.map((c) => ({ id: c.id, name: "# " + c.name })), () => S.place[spot], (v) => { S.place[spot] = v; if (spot === "feed") draw(); }, "No channel"), note = h("small.bad");
    paints.push(() => { const c = closed(spot); note.hidden = !c; note.textContent = c ? `The bot can't write here yet. In Discord, open this channel's settings, then Permissions, and add ${facts.app?.name || "your bot"}.` : ""; });
    e.append(note);
    return e;
  };
  const box = (name, get, set) => { const i = h("input", { type: "checkbox", onchange: () => set(i.checked) }); i.checked = get(); return h("label.tick", {}, i, name); };
  return h("section.box", { "data-card": "bot" }, h("header", {}, mark("bot"), h("h3", {}, x.name), pill(x), link("Every step", "bot")),
    !connected && h("ol.steps", {}, h("li", {}, "Open ", link("Discord's page for bots", "discord"), ", press ", h("b", {}, "New Application"), " and give your bot a name."), h("li", {}, "Open ", h("b", {}, "Bot"), " on the left, press ", h("b", {}, "Reset Token"), " and copy it."), h("li", {}, "Paste it here. Never show it to anyone.")),
    h("div.fields", {}, field(f, { part: "bot", wide: true, get: () => (S.v.bot || {}).token ?? "", set: (v) => { const was = isChecked(S, "bot"); (S.v.bot ||= {}).token = v; if (was) draw(); }, check: () => tokenWrong(S) })),
    checker("bot", () => !tokenWrong(S)),
    connected && S.takes && h("label.sure", {}, (() => { const i = h("input", { type: "checkbox", onchange: () => { S.sure = i.checked; paint(); } }); i.checked = S.sure; return i; })(), h("span", {}, "This bot already answers at ", h("code", {}, S.takes), ". It will stop working there. Use it here anyway.")),
    connected && h("div.row", {}, h("button.go.calm.small", { type: "button", onclick: () => post("/open", { invite: facts.app.id }) }, pic("out"), "Add it to your Discord server"), fetcher()),
    connected && facts.guilds.length > 0 && h("div.fields", {},
      picker("Your Discord server", facts.guilds, () => S.place.guild, async (v) => { S.place.guild = v; S.place.roles = []; if (v) await guild(); draw(); }, "Pick one", true),
      S.place.guild && channel("log", "Staff log"), S.place.guild && S.use.stats && channel("stats", "Stats channel"), S.place.guild && S.use.stats && channel("feed", "Activity channel"), S.place.guild && S.use.stats && S.place.feed && (() => { const e = h("select", { "aria-label": "What it posts there", onchange: () => { S.place.posts = e.value; paint(); } }, POSTS.map((p) => h("option", { value: p.id }, p.name))); e.value = S.place.posts || "normal"; return h("div.field.wide", {}, h("span", {}, "What it posts there"), e, h("small", {}, "One line per person. Shorter lines, other words and logos: later, under Messages in the dashboard.")); })(),
      S.place.guild && facts.roles.length > 0 && h("div.field.wide", {}, h("span", {}, "Staff who can use it, besides admins", h("i", {}, "optional")), h("div.ticks", {}, facts.roles.map((r) => box(r.name, () => S.place.roles.includes(r.id), (on) => { S.place.roles = on ? [...S.place.roles, r.id] : S.place.roles.filter((y) => y !== r.id); }))), h("small", {}, "They can make and delete keys and block people. Don't tick a role your customers have.")),
      h("div.field.wide", {}, h("div.ticks", {}, box("Add the animated Nyx emojis", () => S.emojis, (v) => { S.emojis = v; }), S.use.stats && box("Post a daily report in the stats channel", () => S.place.report, (v) => { S.place.report = v; })))),
    (() => { const e = h("p.say.left"); paints.push(() => { const left = problems(S).find((p) => p.id === "bot"); e.hidden = !left || !seen.has("bot") || !isChecked(S, "bot"); e.textContent = left ? left.text : ""; }); return e; })(),
    connected && S.place.guild && h("p.say", {}, "Use channels only your staff can see. Which service new keys come from, colors, words and more: later under Messages in the dashboard, or type /settings in Discord."));
}

const copy = async (button, text) => {
  const words = $("span:last-child", button) || button, was = button.dataset.was ||= words.textContent;
  await navigator.clipboard.writeText(text);
  words.textContent = "Copied";
  button.classList.add("copied");
  clearTimeout(button.wait);
  button.wait = setTimeout(() => { words.textContent = was; button.classList.remove("copied"); }, 1600);
};
const LUA = /("(?:[^"\\\n]|\\.)*")|\b(local|function|end|true|false|nil|if|then|return|not|and|or)\b|\b(\d+(?:\.\d+)?)\b|([A-Za-z_]\w*)(?=\s*[({"])|([A-Za-z_]\w*)(?=\s*=)/g;
function lit(text) {
  const out = [];
  let at = 0;
  for (const m of text.matchAll(LUA)) {
    const i = [1, 2, 3, 4, 5].find((n) => m[n] !== undefined);
    out.push(text.slice(at, m.index), h("i." + ["", "ls", "lk", "ln", "lf", "lp"][i], {}, m[0]));
    at = m.index + m[0].length;
  }
  return [...out, text.slice(at)].filter(Boolean);
}
const code = (text, lua = true) => { const b = h("button.go.calm.small", { type: "button", onclick: () => copy(b, text) }, pic("copy"), h("span", {}, "Copy")); return h("div.code", {}, h("pre", {}, h("code", {}, lua ? lit(text) : text)), b); };

let rows = [];
const doing = () => [title("Setting it up"), lead("This takes a moment. Don't close the window."), h("div.meter", {}, h("b")), h("div.list", { id: "rows" })];
function progress(line) {
  let row = rows.find((r) => r.name === line.name);
  if (!row) {
    row = { name: line.name, sign: h("span.sign.busy"), small: h("small") };
    row.e = h("div.item.new", {}, row.sign, h("div", {}, h("b", {}, line.name), row.small));
    rows.push(row);
    $("#rows").append(row.e);
    row.e.scrollIntoView({ block: "nearest", behavior: calm ? "auto" : "smooth" });
  }
  row.small.textContent = line.says || (line.done ? "" : line.part) || "";
  if (line.done) row.says = line.says || "";
  if (line.done) { row.sign.className = "sign good"; row.sign.innerHTML = CHECK; row.done = true; }
  const all = chosen(S).filter((x) => x.ad || (S.use.bot && canManage(S, x) && (S.v[x.id] || {}).token)).length + (S.use.bot ? 2 + (S.emojis ? 1 : 0) : 0) + (running(S) ? 0 : 1) + (looksFirst() ? 1 : 0);
  $(".meter b").style.transform = `scaleX(${Math.min(1, (rows.filter((r) => r.done).length + 0.3) / Math.max(1, all))})`;
}
// newer versions of this app. It looks while it's open too, and always before it makes a file, so no file ever has an old version in it
const release = { version: "", small: false, away: false, stuck: false, at: 0, told: "" };
let gone = false;
async function newer(quiet) {
  if (!hello.looks) return release;
  release.at = Date.now();
  const had = ready(), back = await post("/newer"), e = $("#newer");
  if (back.ok) Object.assign(release, { version: back.version || "", small: !!back.small, away: !!back.away, stuck: !!back.stuck });
  e.hidden = !release.version || release.stuck;
  e.replaceChildren("Update", h("span", {}, release.small ? " the app" : ` to ${release.version}`));
  if (!e.hidden && !quiet && release.told !== release.version) toast(`${release.small ? "There's an update for this app" : `Version ${release.version} of this app is out`}. Press the button at the top left to get it.`);
  if (!e.hidden) release.told = release.version;
  if (had !== ready() && place === "setup" && step === "done" && result && !result.making && !working) draw();
  return release;
}
// the version this app could get right now
const ready = () => (release.stuck || release.small ? "" : release.version);
// a file that was just made, and then something newer came out
const overtaken = () => ready() && h("div.item.taken", {}, glyph("refresh-cw", 20), h("div", {}, h("b", {}, `Version ${ready()} is out`), h("small", {}, `This file has version ${server.version}.`)), h("button.go.small", { type: "button", onclick: () => (result.renewed || !past?.on ? upgrade() : rebuild(entry)) }, "Make it again"));
// what a file has to say when the newest version couldn't be used for it
const behind = () => (release.version && !release.small ? `Version ${release.version} is out, but this app couldn't load it. Close the app, open it again and make the file once more. This one has version ${server.version}.` : release.away ? `GitHub didn't answer, so this app couldn't look for a newer version. This file has version ${server.version}.` : "");
// gets the new version, opens it in this window and goes on there with the same thing
async function upgrade(act, from = { result, step, place }) {
  const pressed = !act;
  if ((working || result?.making) && !act) return toast("Wait until this is done.");
  // on the page of an update that's ready, that update is made again. Anywhere else it's only forgotten
  if (!act && from.result?.renewed) {
    const { rebuilt, id, cloud, about: at, was } = from.result;
    if (from.place !== "home") act = { do: rebuilt ? "rebuild" : "renew", id, cloud: !!cloud, from: at, file: true };
    from = { result: was[0], step: was[1], place: act ? was[2] : "home" };
  }
  const at = $("#moving"), bar = h("b"), stop = new AbortController();
  at.replaceChildren(...[h("h2", {}, release.small ? "Getting the update" : `Getting version ${release.version}`), h("p", {}, `${act ? "Your file gets the newest version, so this app needs it first." : "It opens again by itself."} Nothing you typed gets lost.`), h("div.meter", {}, bar), !act && h("div.row", {}, h("button.go.calm.small", { type: "button", onclick: () => stop.abort() }, "Not now"))].filter(Boolean));
  if (!at.open) at.showModal();
  await store();
  let to = "";
  try {
    for await (const line of stream("/update", { carry: { state: S, entry, desk: board.now?.id || "", tab: board.tab, act: act || null, ...from } }, stop.signal)) {
      if (line.part) bar.style.transform = `scaleX(${line.part * 0.9})`;
      if (line.link) to = line.link;
    }
  } catch {}
  if (!to) {
    at.close();
    if (stop.signal.aborted) return true;
    release.stuck = true;
    $("#newer").hidden = true;
    if (pressed) toast("It couldn't load the new version. Try again later, or close the app and open it again.");
    return false;
  }
  bar.style.transform = "none";
  gone = true;
  document.documentElement.classList.add("dusk");
  await sleep(calm ? 0 : 400);
  location.replace(to.replace("/#", `/?new${document.documentElement.classList.contains("big") ? "&big" : ""}${testing ? "&test" : ""}${asked.has("calm") ? "&calm" : ""}#`));
  return true;
}
$("#newer").onclick = () => upgrade();
$("#moving").addEventListener("cancel", (e) => e.preventDefault());
// before a file is made. true: this window is on its way to the new version, which goes on with it
async function ahead(act, from) {
  await newer(true);
  return ready() !== "" && upgrade(act, from);
}
// what somebody was doing in the version before this one
async function resume({ state, entry: id, step: at, place: where, desk, tab, result: had, act }) {
  if (state) load(state, id);
  if (!past?.list.some((x) => x.id === id)) savedAs = "";
  if (had && !had.renewed && past?.list.some((x) => x.id === id && x.done)) {
    await reopen(id);
    if (result && had.left) result.left = had.left;
  } else {
    result = had ? { ...had, when: had.when || Date.now(), stale: needsServer(S) } : null;
    step = STEPS.some(([name]) => name === at) ? at : "keys";
    been = new Set(STEPS.map(([name]) => name));
  }
  if (act?.do === "rescue") board.owe(act.id);
  if (where === "home") {
    goto("home", board.list.some((x) => x.id === desk) ? desk : undefined);
    if (tab && board.now) board.go(tab);
  } else {
    goto("setup");
    draw(true, 1);
  }
  if (act?.do === "finish") finish();
  else if (act?.do === "renew") renew(act.id, act.cloud, act.from, act.file);
  else if (act?.do === "rebuild") rebuild(act.id);
  else if (where !== "home" && !result && step === "fill" && S.use.bot && !tokenWrong(S)) { delete S.checked.bot; check("bot"); }
}
const looksFirst = () => needsServer(S) && !running(S) && !!hello.looks, LOOKING = "Looking for the newest version";
async function finish() {
  working = true;
  rows = [];
  draw(true, 1);
  if (looksFirst()) {
    progress({ name: LOOKING });
    if (await ahead({ do: "finish" }, { result: null, step: "done", place: "setup" })) return;
    progress({ name: LOOKING, done: true, says: behind() });
  }
  let last = null;
  try {
    for await (const line of stream("/finish", { state: S, id: entry })) if ("ok" in line) last = line; else progress(line);
  } catch {}
  working = null;
  if (last && last.ok) {
    if (needsServer(S)) $(".meter b").style.transform = "none";
    await sleep(calm || !needsServer(S) ? 0 : 700);
    result = { ...last, left: rows.map((r) => r.says).filter(Boolean) };
    savedAs = JSON.stringify(S);
    been.add("done");
    draw(true, 1);
    burst();
    return;
  }
  const row = rows.find((r) => !r.done), message = (last && last.message) || "The Nyx app stopped. Open it again.";
  if (row) { row.sign.className = "sign bad"; row.sign.textContent = "!"; row.e.classList.add("bad"); row.small.textContent = message; }
  else $("#rows").append(h("div.item.bad", {}, h("span.sign.bad", {}, "!"), h("div", {}, message)));
  $("#page h1").textContent = "That didn't work";
  $("#page .lead").textContent = "Fix it and try again. Doing it twice breaks nothing.";
  $(".meter").hidden = true;
  later();
  settle();
  $("#page").append(h("div.row", {}, h("button.go", { type: "button", onclick: finish }, "Try again"), h("button.go.calm", { type: "button", onclick: () => to("done") }, "Go back")));
  rail();
}
// a server on a host gets new versions itself. It only needs a file when it's too old for that, can't change its own files or doesn't answer
async function alone({ id = "", past: from = "", address = "", password = "" }) {
  if (!id && (from || (address && password))) {
    const added = await post("/desk", from ? { do: "from", id: from } : { do: "add", address, password });
    if (added.ok) { board.take(added); ({ id } = added); }
  }
  if (!id) return { why: "" };
  const back = await post("/desk", { do: "ask", id, body: { do: "desk", what: "renew" } });
  return back.ok && back.can ? { id, back } : { why: back.ok ? "host" : back.old ? "old" : "" };
}
async function renew(id, cloud, from, file = false) {
  if (id && (entry !== id || !result)) await reopen(id);
  if (id && entry !== id) return;
  $("#past").close();
  const one = id && past?.list.find((x) => x.id === id), plain = (v) => String(v || "").trim().replace(/\/+$/, "").toLowerCase();
  const about = from || (one ? { id: board.list.find((x) => x.address && plain(x.address) === plain(one.address))?.id || "", past: one.address ? id : "", version: one.before || one.version } : {});
  const was = [result, step, place], waits = { ok: true, renewed: true, making: true, asks: !file, was };
  let why = from && older(from.version || server.version, "2.54.0") ? "old" : "";
  if (!cloud) {
    result = waits;
    step = "done";
    goto("setup");
    draw(true, 1);
  }
  if (!cloud && !file) {
    const own = await alone(about);
    if (result !== waits) return;
    if (own.id) {
      [result, step] = was;
      goto("home", own.id);
      return board.straight(own.id, own.back);
    }
    why = own.why || why;
    waits.asks = false;
    draw();
  }
  if (await ahead({ do: "renew", id, cloud, from: about, file: !cloud }, { result: was[0], step: was[1], place: was[2] })) return;
  if (!cloud && result !== waits) return;
  const back = await post("/past", { do: "renew", id: cloud ? "" : id, from: about.past || "", desk: about.id || "", address: about.address || "", password: about.password || "", file: !cloud });
  if (!cloud && result !== waits) return;
  if (!back.ok) {
    if (!cloud) {
      [result, step] = was;
      if (was[2] === "home") goto("home");
      else draw(true, -1);
    }
    return toast(back.message);
  }
  past = { ...past, on: back.on, list: back.list };
  counted();
  if (was[0]) was[0].stale = cloud && was[0].stale;
  result = { ok: true, file: back.file, box: back.box, renewed: true, cloud, id, about, was, why, late: behind() };
  step = "done";
  goto("setup");
  draw(true, 1);
}
// makes the whole file once more, with everything that was typed in and the newest version
async function rebuild(id) {
  if (entry !== id || !result) await reopen(id);
  if (entry !== id || !result) return;
  $("#past").close();
  const one = past?.list.find((x) => x.id === id), was = [result, step, "setup"], waits = { ok: true, renewed: true, making: true, rebuilt: true, was };
  result = waits;
  step = "done";
  goto("setup");
  draw(true, 1);
  if (await ahead({ do: "rebuild", id }, { result: was[0], step: was[1], place: was[2] }) || result !== waits) return;
  const back = await post("/past", { do: "rebuild", id });
  if (back.ok) {
    past = { ...past, on: back.on, list: back.list };
    counted();
    if (entry === id) { S.password = mine = back.password; savedAs = JSON.stringify(S); }
    Object.assign(was[0], { file: back.file, gone: false, stale: false });
  }
  if (result !== waits) return;
  if (!back.ok) {
    [result, step] = was;
    draw(true, -1);
    return toast(back.message);
  }
  result = { ok: true, file: back.file, box: back.box, renewed: true, rebuilt: true, id, about: { id: "", past: "", version: one?.before || one?.version }, was, late: behind() };
  draw(true, 1);
}
// the bot's token isn't anywhere in this app: pasted once, it's remembered for the next time
function missing(box) {
  const input = h("input", { type: "password", autocomplete: "off", spellcheck: "false", "aria-label": "Bot token", placeholder: "Bot token" }), why = { none: "This app never saw it, and a server doesn't give it out.", refused: "Discord doesn't accept the one this app knows anymore.", other: "The one you typed in belongs to another bot." }[box.why] || "";
  const add = h("button.go.small", { type: "button", onclick: async () => {
    const { id, about, was, rebuilt } = result;
    if (!input.value.trim()) return input.focus();
    add.disabled = true;
    const back = await post("/past", { do: "token", id: id || about.past || "", desk: about.id || "", token: input.value.trim() });
    add.disabled = false;
    if (!back.ok) return toast(back.message);
    [result, step] = was;
    if (rebuilt) rebuild(id);
    else renew(id, false, about, true);
  } }, "Put it in");
  return h("div.lost", {}, h("p.say", {}, h("b", {}, "The bot's token isn't in it. "), why, " A server that has your bot keeps it. On an empty one the bot can't start without it. You find it on Discord's page for your bot."), h("div.field", {}, input), add);
}
// what's in the update besides the program, and what isn't
function boxed(box) {
  const redo = (text) => h("button.go.small.calm", { type: "button", onclick: () => { const { id, about, was } = result; [result, step] = was; renew(id, false, about, true); } }, text);
  if (!box) return h("div.item.taken", {}, glyph("shield-alert", 20), h("div", {}, h("b", {}, "There's no backup in this file"), h("small", {}, "This app doesn't know your server yet. The update still works, just don't delete anything on your host. To get a backup with it, connect your server first and press Update there.")), h("button.go.small", { type: "button", onclick: () => goto("home") }, "Connect it"));
  const { has, lacks } = box, many = (n, one, more) => n > 0 && `${n.toLocaleString("en-US")} ${n === 1 ? one : more}`, names = { keys: "some keys", blocks: "some blocked people", trials: "some free trials", posts: "some announcements", days: "some statistics", devices: "some devices", players: "some players", uses: "some statistics", passes: "some open ad links", holders: "who uses some of the keys", tickets: "some tickets", club: "some customers", gifts: "some giveaways", entries: "who joined some giveaways", errors: "some errors", hurt: "some errors", shared: "some shared configs", pictures: "some pictures for your Discord server", look: "how your messages look" };
  const inside = ["Password and settings", has.bot && `The bot ${has.bot}`, many(has.keys, "key", "keys"), many(has.players, "player", "players"), many(has.blocks, "blocked person", "blocked people")].filter(Boolean), gone = [...new Set(lacks.filter((x) => x !== "bot").map((x) => names[x] || x))], paste = lacks.includes("bot") && missing(box);
  if (result.rebuilt) return h("section.box.inside", {}, h("header", {}, mark("backup"), h("h3", {}, "What's inside")), h("ul.packed", {}, inside.map((x) => h("li", {}, glyph("check", 16), x))),
    !has.live && h("p.say", {}, h("b", {}, "Keys and players aren't in it, "), S.address.trim() ? "because your server didn't answer. On a host that has them, they stay." : "because this app doesn't know your server's address. On a host that has them, they stay."),
    gone.length > 0 && h("p.say", {}, h("b", {}, "Not in it: "), gone.join(", "), "."), paste, h("p.say", {}, "Your password and keys are in this file, so don't give it to anyone."));
  return h("section.box.inside", {}, h("header", {}, mark("backup"), h("h3", {}, "A backup is in it too")), h("ul.packed", {}, inside.map((x) => h("li", {}, glyph("check", 16), x))),
    h("p.say", {}, "If a file is missing on your host, your server takes it from here. If everything is there, the backup isn't used. Your password is in this file, so don't give it to anyone."),
    !has.live && h("div.row.warned", {}, h("p.say", {}, h("b", {}, "Keys and players aren't in it. "), box.locked ? "Your server has another password now. Open its dashboard to fix that, then press Update again." : box.silent ? "Your server didn't answer. If it's only stopped, start it and try again." : "Your server is too old to hand them over. They stay in its data folder."), !box.locked && redo("Try again")),
    gone.length > 0 && h("p.say", {}, h("b", {}, "Not in the backup: "), gone.join(", "), ". That only matters if the data folder on your host gets lost."), paste);
}
function renewed() {
  if (result.asks) return [title("Updating your server"), lead("Looking if it can get the new version by itself, so you don't need a file."), h("div.item.n-door.waits", { role: "status" }, h("i.n-wait2"), h("div", {}, h("b", {}, "Asking your server"), h("small", {}, "This only takes a moment.")))];
  if (result.making) return [title(result.rebuilt ? "Rebuilding your file" : "Making your update"), lead(result.rebuilt ? "Putting everything you typed in into a new file, with the newest version." : "Saving a backup of your settings, keys, players and bot first, so nothing can get lost."), h("div.item.n-door.waits", { role: "status" }, h("i.n-wait2"), h("div", {}, h("b", {}, "Asking your server"), h("small", {}, "With many players this takes up to a minute.")))];
  const name = result.file.split(/[\\/]/).pop(), folder = result.file.split(/[\\/]/).slice(-2, -1)[0], leave = h("button.go.calm.small", { type: "button", onclick: () => { const [was, at, from] = result.was; [result, step] = [was, at]; draw(true, -1); if (from === "home") goto("home"); } }, "Done");
  const list = newsOf(result.about.version || server.version, server.version), more = [backAgain(), list.length > 0 && h("section.box", {}, h("header", {}, mark("live"), h("h3", {}, "What you get")), h("ul.gets", {}, list.map((x) => h("li", {}, glyph(x.icon, 17), h("span", {}, h("b", {}, x.name), h("small", {}, x.words))))), h("p.say", {}, "Once it runs, this app takes you to each one, so you can pick what you want."))];
  const late = overtaken() || result.late && h("div.item.taken", {}, glyph("alert-triangle", 20), h("div", {}, h("b", {}, "This may not be the newest version"), h("small", {}, result.late)));
  const stays = h("p.say", {}, "Your keys, players, bans and settings stay exactly as they are", result.cloud ? "." : ": the update never replaces settings.json or the data folder.");
  if (result.rebuilt) return [title("Your file is rebuilt"), lead(`Version ${server.version}, made again from everything you put in.`), late,
    h("div.file", {}, h("span.zip", {}, "ZIP"), h("div", {}, h("b", {}, name), h("small", {}, folder ? `In your ${folder} folder` : "")), h("button.go.small", { type: "button", onclick: () => post("/show") }, pic("folder"), "Show the file")),
    h("section.box", {}, h("header", {}, mark(S.where === "vps" ? "vps" : "host"), h("h3", {}, "Put it on your host"), link("Help", "host")), h("ol.steps", {}, h("li", {}, "Stop the bot, if it's running there."), h("li", {}, "Upload ", h("b", {}, name), " to its folder, unpack it there and let it replace the old files. An empty host works too."), h("li", {}, "Start it.")),
      h("p.say", {}, "Keys, players and bans on your host stay. The bot, its channels and its key services change to what you put in here.")), boxed(result.box), h("div.row", {}, leave)];
  if (result.cloud) return [title("Update your Cloudflare server"), lead("It gets everything new and keeps what it has."), late, h("section.box", {}, h("header", {}, mark("cloudflare"), h("h3", {}, "Three steps"), link("Help", "server")), h("ol.steps", {},
    h("li", {}, h("button.link", { type: "button", onclick: async (e) => { const at = e.currentTarget, back = await post("/past", { do: "code" }); if (!back.ok) return toast(back.message); await copy(at, back.code); if (result.id) { past = { ...past, ...await post("/past", { do: "renew", id: result.id }) }; if (result.was[0]) result.was[0].stale = false; counted(); } } }, "Copy the new server.js"), "."),
    h("li", {}, "Open your Worker on Cloudflare and press ", h("b", {}, "Edit code"), ". Made it with the button? Then open ", h("b", {}, "server.js"), " in the copy on your GitHub."), h("li", {}, "Replace everything in ", h("b", {}, "server.js"), " with what you copied, and press ", h("b", {}, "Deploy"), " or ", h("b", {}, "Commit"), ".")), stays), more, h("div.row", {}, leave)];
  return [title("Your update is ready"), lead(`Version ${server.version}. The same bot and server you have, with everything new in it.`), late,
    result.why && h("div.item.carry", {}, glyph("refresh-cw", 20), h("div", {}, h("b", {}, result.why === "old" ? "This is the last file you need" : "This one needs a file"), h("small", {}, result.why === "old" ? "Your server is too old to update itself. Once this version runs, you only press Update." : "Your server can't change its own files on this host."))),
    h("div.file", {}, h("span.zip", {}, "ZIP"), h("div", {}, h("b", {}, name), h("small", {}, folder ? `In your ${folder} folder` : "")), h("button.go.small", { type: "button", onclick: () => post("/show") }, pic("folder"), "Show the file")),
    h("section.box", {}, h("header", {}, mark("host"), h("h3", {}, "Put it on your host"), link("Help", "host")), h("ol.steps", {}, h("li", {}, "Stop the bot on your host."), h("li", {}, "Upload ", h("b", {}, name), " to the folder where the bot is, unpack it there and let it replace the old files. Don't delete anything."), h("li", {}, "Start it again.")), stays), boxed(result.box), more, h("div.row", {}, leave)];
}
// waits for the server to come back with the new version, and opens what's new in the dashboard then
function backAgain() {
  const { about } = result, own = result, words = h("small", { role: "status" }), e = h("div.item.n-door.waits", {}, h("i.n-wait2"), h("div", {}, h("b", {}, "Waiting for your server"), words));
  if (!hello.desk || (!about.id && !about.past)) return null;
  const button = h("button.go.small.calm", { type: "button", onclick: () => ask1(true) }, "Check now"), tell = (text) => { words.textContent = text; };
  let turn = 0, id = about.id;
  e.append(button);
  tell("Do the three steps. This notices by itself when it's back.");
  async function ask1(pressed) {
    const mine = ++turn;
    if (pressed) button.classList.add("busy");
    let back = null;
    if (!id && pressed) { const added = await post("/desk", { do: "from", id: about.past }); if (added.ok) { board.take(added); ({ id } = added); } else back = added; }
    if (id) back = await post("/desk", { do: "ask", id, body: { do: "desk", what: "home" } });
    button.classList.remove("busy");
    if (mine !== turn || !e.isConnected || result !== own) return;
    if (back && back.ok && !older(back.version, server.version)) {
      e.classList.add("pass");
      e.replaceChildren(glyph("check", 20), h("div", {}, h("b", {}, "Your server is up to date"), h("small", {}, `It runs version ${back.version} now.`)), h("button.go.small", { type: "button", onclick: open }, "Show me what's new"));
      if (!document.hidden) setTimeout(() => { if (e.isConnected && result === own && place === "setup") open(); }, calm ? 200 : 1600);
      return;
    }
    if (back && back.locked) {
      e.classList.add("taken");
      e.replaceChildren(glyph("lock", 20), h("div", {}, h("b", {}, "Your server has another password now"), h("small", {}, "The update didn't change it. This app can help you get back in.")), h("button.go.small", { type: "button", onclick: open }, "Fix it"));
      return;
    }
    if (!pressed && back && back.ok) tell(`It still runs version ${back.version}. This notices by itself when the new one is there.`);
    else if (pressed) tell(!back || !back.ok ? (back && back.message) || "It doesn't answer yet." : `It answers, but still with version ${back.version}. Did the new files replace the old ones, and did you start it again?`);
    if (id) setTimeout(() => { if (mine === turn && e.isConnected) ask1(false); }, 4000);
  }
  function open() {
    [result, step] = own.was;
    goto("home", id);
  }
  setTimeout(() => { if (e.isConnected && id) ask1(false); }, 1500);
  return e;
}
// a server that got the new version by itself isn't out of date in the history anymore
async function ran(address) {
  const plain = (v) => String(v || "").trim().replace(/\/+$/, "").toLowerCase();
  if (!past?.list.some((x) => x.stale && plain(x.address) === plain(address))) return;
  past = { ...past, ...await post("/past", { do: "ran", address }) };
  if (result?.when && past.list.some((x) => x.id === entry && !x.stale)) result.stale = false;
  counted();
}
const counted = () => { const n = past ? past.list.filter((x) => x.stale).length : 0, e = $("#before i"); e.hidden = !n; e.textContent = n; $("#before").title = n ? `${n} ${n === 1 ? "server has" : "servers have"} an update` : ""; };
function located() {
  const vps = S.where === "vps", words = h("p", { role: "status" });
  let state = "";
  const look = async () => {
    if (!S.address.trim() || addressWrong(S) || state === "busy") { seen.add("place"); return paint(); }
    const asked = S.address.trim();
    state = "busy";
    paint();
    const [back] = await Promise.all([post("/check", { id: "there", state: S }), sleep(calm ? 0 : 500)]);
    state = asked !== S.address.trim() ? "" : back.there ? "good" : "bad";
    if (state === "good" && /^https:/i.test(asked) && S.password.trim()) post("/check", { id: "mine", state: S });
    paint();
  };
  const button = h("button.go.small.ask", { type: "button", onclick: look }, "Check");
  paints.push(() => {
    const there = S.address.trim() !== "" && !addressWrong(S);
    button.textContent = state === "busy" ? "Checking" : state === "good" ? "Check again" : "Check";
    button.disabled = state === "busy";
    button.classList.toggle("busy", state === "busy");
    button.classList.toggle("calm", state === "good");
    words.className = state === "good" || state === "bad" ? state : "";
    words.textContent = state === "busy" ? "Asking your server..." : state === "good" ? "Your server answers, and its address is in your script." : state === "bad" ? "No Nyx server answers there. Is it started? The port at the end belongs to the address." : there ? "It's in your script now. Once your server runs, press Check." : "Without it, your script can't find your server.";
  });
  return h("section.box", { "data-card": "place" }, h("header", {}, mark("live"), h("h3", {}, "Your server's address"), link("Help", "host")),
    h("div.fields", {}, field({ label: "Copy it from " + (vps ? "your machine" : "your host"), need: true, fix: tidy, hint: vps ? "http://203.0.113.5:8080" : "my-hub.wisp.uno", about: vps ? "Its IP address or domain, with the port behind it." : "On Wispbyte, press Add a free subdomain and paste that name: it has https. On other hosts, take the address with the port, like node1.example.com:25565." }, { part: "place", wide: true, get: () => S.address, set: (v) => { S.address = v; state = ""; }, check: () => (S.address.trim() === "" ? "Fill this in." : addressWrong(S)) })),
    h("div.row", {}, button, words));
}
// the version is in the name of every file. One from before that counts as old too
const madeWith = (file) => (/-(\d+\.\d+\.\d+)(?: \(\d+\))?\.zip$/.exec(file || "") || [])[1] || "";
const isWorn = (file) => !!file && madeWith(file) !== server.version;
// a file from an older version is never offered again: there are only two ways to a new one
function anew() {
  const file = result.file || "", name = file.split(/[\\/]/).pop(), folder = file.split(/[\\/]/).slice(-2, -1)[0], version = madeWith(file);
  const way = (icon, title, words, button) => h("section.box", {}, h("header", {}, glyph(icon, 20), h("h3", {}, title)), h("p.say", {}, words), h("div.row", {}, button));
  return [h("div.halves.ways", {},
    way("server", "It's running already", "An update for your server. Keys, players, bans and settings stay.", h("button.go.small", { type: "button", onclick: () => (past?.on ? renew(entry, false) : renew("", false, { address: S.address, password: S.password })) }, "Update")),
    way("package", "It goes on a new host", "The whole file once more, from everything you put in.", h("button.go.small.calm", { type: "button", onclick: () => { if (past?.on) return rebuild(entry); result = null; finish(); } }, "Rebuild the file"))),
  file && !result.gone && (result.stale || ready() || isWorn(file)) && h("p.say.oldfile", {}, "Don't upload the old ", h("b", {}, name), folder ? ` in your ${folder} folder` : "", version && version !== (ready() || server.version) ? `, it still has version ${version}.` : ", it has an old version.")];
}
function finished() {
  if (result.renewed) return renewed();
  const again = !!result.when && needsServer(S) && S.where !== "cloudflare" && (result.stale || result.gone || ready() || isWorn(result.file)), was0 = madeWith(result.file) || result.version;
  const { window: inside, icons } = lines(S), fresh = !!result.file && !again, any = inside || icons || chosen(S).length === 0, tab = (id, name) => h("button", { type: "button", role: "tab", "aria-selected": String(kind === id), onclick: () => { kind = id; draw(); } }, name);
  const name = fresh ? result.file.split(/[\\/]/).pop() : "", folder = fresh ? result.file.split(/[\\/]/).slice(-2, -1)[0] : "";
  const ask = S.where !== "cloudflare" && S.fresh && needsServer(S) && asksAddress(S) && (fresh || result.when);
  const parts = () => {
    const { window: inside, icons, picker } = lines(S);
    return h("div.codes", {}, any && (kind === "new" || !inside && !icons) && [lead("A whole script to start with. Paste it into your executor and add your own features."), code(script(S))],
      any && kind === "mine" && [inside && [lead("Put this inside ", h("code", {}, "Nyx:CreateWindow({ ... })"), "."), code(inside)], icons && [lead("And this below the line that loads Nyx."), code(icons)], picker && [lead("And this in one of your sections, so people can pick their icon."), code(`Section:${picker}`)]]);
  };
  // the name, the theme and the address can still change here: the script and the history follow
  const like = () => JSON.stringify([S.name, S.theme, S.lang, S.address.trim()]);
  let codes = parts(), was = like();
  paints.push(() => {
    if (like() === was || (S.address.trim() && addressWrong(S))) return;
    was = like();
    const next = parts();
    codes.replaceWith(next);
    codes = next;
    if (past?.on) post("/past", { do: "touch", id: entry, state: S });
  });
  return [
    result.when && h("p.dated", {}, glyph("history", 16), `From your history, ${when(result.when)}`),
    h("div.won", {}, h("span", { html: '<svg class="yes" viewBox="0 0 62 62" fill="none" stroke="url(#g)" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="31" cy="31" r="27"/><path d="m20 32 8 8 15-17"/></svg>' }), h("div", {}, title(fresh ? "Your file is ready" : again && (result.stale || ready()) ? "There's a newer version" : result.when ? S.name.trim() || "All done" : "All done"), lead(again && (result.stale || ready()) ? `${was0 && was0 !== (ready() || server.version) ? `You made this with version ${was0}` : "You made this with an older version"}, and the newest is ${ready() || server.version}. Get a new file before you upload anything.` : again && !result.gone ? `You made the update to version ${server.version} already. Need it again?` : result.gone ? "The file it made was moved or deleted." : fresh ? "Everything you filled in is inside. Never share this file: your password and keys are in it." : running(S) ? "Your server has everything now." : "Your script is ready to paste."))),
    again && anew(),
    result.when && needsServer(S) && !again && result.stale && h("div.item.carry", {}, glyph("refresh-cw", 20), h("div", {}, h("b", {}, "There's an update for this server"), h("small", {}, "The update has everything new and keeps your keys, players and settings.")), h("button.go.small", { type: "button", onclick: () => renew(entry, S.where === "cloudflare") }, "Update")),
    fresh && h("div.file", {}, h("span.zip", {}, "ZIP"), h("div", {}, h("b", {}, name), h("small", {}, folder ? `In your ${folder} folder` : "")), h("button.go.small", { type: "button", onclick: () => post("/show") }, pic("folder"), "Show the file")),
    fresh && !result.when && overtaken(),
    result.left?.length > 0 && h("div.item.taken", {}, glyph("alert-triangle", 20), h("div", {}, h("b", {}, "Before you go on"), ...result.left.map((t) => h("small", {}, t)))),
    fresh && h("section.box", {}, h("header", {}, mark(S.where), h("h3", {}, S.where === "vps" ? "Start it on your machine" : "Put it on your host"), link("Every step", "host")), S.where === "vps" ? h("ol.steps", {}, h("li", {}, "Copy ", h("b", {}, name), " there and unpack it into its own folder."), h("li", {}, "Open a terminal in that folder and type ", h("code", {}, "node index.js"), ". It says which port it uses."), h("li", {}, "To keep it running after you close the terminal, use these two lines instead:", code("npm install -g pm2\npm2 start index.js --name nyx", false)), S.use.bot && h("li", {}, "Type ", h("b", {}, "/panel"), " in Discord."))
      : h("ol.steps", {}, h("li", {}, "Upload ", h("b", {}, name), " to your new Node.js server and unpack it there."), h("li", {}, "Set the start file to ", h("code", {}, "index.js"), " if it asks, and press ", h("b", {}, "Start"), "."), S.use.bot && h("li", {}, "Type ", h("b", {}, "/panel"), " in Discord."))),
    result.when && needsServer(S) && S.where !== "cloudflare" && !again && h("div.row.again0", {}, h("button.go.calm.small", { type: "button", onclick: () => rebuild(entry) }, glyph("refresh-cw", 16), "Rebuild the file"), h("p", {}, "The whole file once more, from everything you put in, with the newest version.")),
    ask && located(),
    dashboard(),
    needsServer(S) && (fresh || result.when) && doorway(),
    running(S) && S.use.bot && lead("Type ", h("b", {}, "/panel"), " in Discord to start, and ", h("b", {}, "/settings"), " to choose where new keys come from and how the bot looks."),
    (inside || icons) && h("div.tabs", { role: "tablist", "aria-label": "Your script" }, tab("new", "A new script"), tab("mine", "I have a script")),
    codes,
    h("div.row", {}, h("button.go.calm.small", { type: "button", onclick: () => change("keys") }, "Change something")),
  ];
}
function dashboard() {
  if (!needsServer(S) || !hello.desk) return null;
  const b = h("button.go.small", { type: "button", onclick: async () => {
    b.disabled = true;
    b.classList.add("busy");
    const back = await post("/desk", { do: "add", ...S, name: S.name.trim() });
    b.disabled = false;
    b.classList.remove("busy");
    if (!back.ok) return toast(back.message);
    board.take(back);
    goto("home", back.id);
  } }, "Open it"), e = h("div.item.n-door", {}, glyph("layout-dashboard", 20), h("div", {}, h("b", {}, "See it all in the dashboard"), h("small", {}, "Players, keys, bans and announcements, right in this app. Your server has to be running.")), b);
  paints.push(() => { e.hidden = !S.address.trim() || !!addressWrong(S); });
  return e;
}
async function change(where) {
  result = null;
  fresh();
  to(where);
  if (S.use.bot && !facts.app && !tokenWrong(S)) { delete S.checked.bot; await check("bot"); }
}

const when = (time) => {
  const t = new Date(time), now = new Date(), days = Math.round((new Date(now).setHours(0, 0, 0, 0) - new Date(t).setHours(0, 0, 0, 0)) / 86400000);
  return `${days === 0 ? "today" : days === 1 ? "yesterday" : t.toLocaleDateString("en", { day: "numeric", month: "long", ...(t.getFullYear() === now.getFullYear() ? {} : { year: "numeric" }) })}, ${t.toLocaleTimeString("en", { hour: "2-digit", minute: "2-digit", hour12: false })}`;
};
async function reopen(id) {
  await store();
  const back = await post("/past", { do: "open", id });
  if (!back.ok) return toast(back.message);
  $("#past").close();
  load(back.state, id);
  result = back.done ? { ok: true, file: back.file, gone: back.gone, when: back.at, stale: back.stale, version: back.version } : null;
  been = new Set(STEPS.map(([name]) => name));
  step = back.done ? "done" : "fill";
  goto("setup");
  draw(true, 1);
  if (back.done && Date.now() - release.at > 60000) newer(true);
  if (!back.done && S.use.bot && !tokenWrong(S)) { delete S.checked.bot; await check("bot"); }
}
function load(state, id) {
  for (const key of Object.keys(S)) delete S[key];
  Object.assign(S, blank(), state);
  Object.assign(facts, { app: null, guilds: [], roles: [], channels: [], faces: [], theirs: [] });
  for (const key of Object.keys(said)) delete said[key];
  for (const key of Object.keys(skip)) delete skip[key];
  seen.clear();
  mine = S.password;
  savedAs = JSON.stringify(S);
  entry = id;
  wear(S.theme || "Ember");
  $("#hub").value = S.name;
  $("#tongue").value = S.lang || "";
}
function pastList() {
  counted();
  const at = $("#past"), all = past.list, find = h("input", { type: "text", placeholder: `Search ${all.length} entries`, "aria-label": "Search your history", autocomplete: "off", spellcheck: "false" }), list = h("div.entries"), none = h("p.nothing");
  const row = (x) => {
    const sure = h("button.wipes", { type: "button", "aria-label": `Delete ${x.name || "this one"}`, title: "Delete" }, glyph("trash-2", 17));
    sure.onclick = async () => {
      if (!sure.classList.contains("sure2")) { sure.classList.add("sure2"); sure.replaceChildren("Delete?"); setTimeout(() => { if (sure.isConnected) { sure.classList.remove("sure2"); sure.replaceChildren(glyph("trash-2", 17)); } }, 3000); return; }
      past = { ...past, ...await post("/past", { do: "drop", id: x.id }) };
      if (x.id === entry && !x.done) { savedAs = JSON.stringify(S); fresh(); }
      pastList();
    };
    return h("div.kept", {}, h("button.goes", { type: "button", onclick: () => reopen(x.id) }, h("span.bag", {}, x.picks.slice(0, 3).map((id) => mark(id, "tiny")), x.picks.length > 3 && h("span.mark.tiny.plus", {}, "+" + (x.picks.length - 3))), h("span.words", {}, h("b", {}, x.name || x.bot || find0(x)), h("small", {}, h("i", { class: x.stale ? "worn" : x.done ? "good" : "" }, x.stale ? "Out of date" : x.done ? "Finished" : "Not finished"), h("span", {}, when(x.at)), x.file && (x.gone || !isWorn(x.file)) && h("span", {}, x.gone ? "file is gone" : x.file.split(/[\\/]/).pop()))), glyph("chevron-right", 18)), x.stale && h("button.go.small.newer", { type: "button", title: `Made with version ${x.version}`, onclick: () => renew(x.id, x.where === "cloudflare") }, "Update"), x.whole && h("button.go.small.calm.redo", { type: "button", title: "Make the whole file again, from everything you put in", onclick: () => rebuild(x.id) }, "Rebuild"), sure);
  };
  const find0 = (x) => names(x.picks.map(serviceOf).filter(Boolean));
  const fill = () => {
    const low = find.value.trim().toLowerCase(), left = all.filter((x) => low.split(/\s+/).every((w) => `${x.name} ${x.bot} ${find0(x)} ${when(x.at)} ${x.version} ${x.stale ? "out of date update" : x.done ? "finished" : "not finished"}`.toLowerCase().includes(w)));
    const kinds = [...new Set(left.map((x) => x.version || ""))].sort((a, b) => (older(a, b) ? 1 : -1));
    list.replaceChildren(...kinds.flatMap((v) => [h("h3.of", {}, v ? `Version ${v}` : "Before 2.39.0", v === server.version && h("em", {}, "Newest")), ...left.filter((x) => (x.version || "") === v).map(row)]));
    none.hidden = left.length > 0;
    none.textContent = all.length ? `Nothing called "${find.value.trim()}".` : past.on ? "Nothing here yet. It fills up by itself when you set something up." : "Nothing is kept while this is off.";
  };
  find.addEventListener("input", fill);
  const tick = h("input", { type: "checkbox", onchange: async () => { past = { ...past, ...await post("/past", { do: "keep", on: tick.checked }) }; savedAs = ""; paint(); pastList(); } });
  tick.checked = past.on;
  const clear = h("button.link", { type: "button", onclick: async () => { if (clear.dataset.sure) { past = { ...past, ...await post("/past", { do: "clear" }) }; savedAs = JSON.stringify(S); fresh(); pastList(); } else { clear.dataset.sure = "1"; clear.textContent = "Really delete all of it?"; } } }, "Delete all");
  at.replaceChildren(...[h("header", {}, h("h2", {}, "History"), h("button.wipes", { type: "button", "aria-label": "Close", onclick: () => at.close() }, pic("x"))), h("p", {}, "Everything you made or started here, with its password and keys. It's only on this computer."), all.length > 5 && h("label.find", {}, h("span", {}, glyph("search", 20)), find), list, none, h("p.older", {}, "Made your bot before there was a history? ", h("button.link", { type: "button", onclick: () => renew("", false) }, "Get the update file")), h("footer", {}, h("label.tick", {}, tick, "Keep a history"), all.length > 0 && clear)].filter(Boolean));
  fill();
}
async function openPast() {
  await store();
  past = { ...past, ...await post("/past", { do: "list" }) };
  pastList();
  $("#past").showModal();
}
function carryOn() {
  const x = past?.list.find((one) => !one.done);
  if (!x || chosen(S).length > 0 || Date.now() - x.at > 14 * 86400000) return null;
  return h("div.item.carry", {}, glyph("history", 20), h("div", {}, h("b", {}, `Carry on with ${x.name || x.bot || names(x.picks.map(serviceOf).filter(Boolean))}?`), h("small", {}, `You started it ${when(x.at)}.`)), h("button.go.calm.small", { type: "button", onclick: () => reopen(x.id) }, "Open it"));
}

function burst() {
  const from = $(".won svg");
  if (calm || !from) return;
  const at = from.getBoundingClientRect(), x = at.x + at.width / 2, y = at.y + at.height / 2;
  for (let i = 0; i < 34; i++) {
    const turn = Math.random() * 7, far = 60 + Math.random() * 190, e = h("i.spark", { style: `left:${x}px;top:${y}px;--w:${3 + Math.random() * 6}px;background:var(--${"amb"[i % 3]})`, "aria-hidden": "true" });
    document.body.append(e);
    e.animate([{ transform: "translate(-50%,-50%) scale(0)", opacity: 1 }, { transform: `translate(calc(-50% + ${Math.cos(turn) * far}px), calc(-50% + ${Math.sin(turn) * far * 0.8 - 20}px)) rotate(${turn * 90}deg) scale(1)`, opacity: 1, offset: 0.6, easing: "ease-in" }, { transform: `translate(calc(-50% + ${Math.cos(turn) * far * 1.1}px), calc(-50% + ${Math.sin(turn) * far * 0.8 + 60}px)) rotate(${turn * 160}deg) scale(.4)`, opacity: 0 }], { duration: 1100 + Math.random() * 700, delay: 380, easing: "cubic-bezier(.1,.8,.3,1)", fill: "both" }).onfinish = () => e.remove();
  }
}
const calledIn = (e) => [e.closest("[data-card]")?.dataset.card || "", $("span", e)?.textContent || ""].join("|");
function draw(fresh, way = 0) {
  const page = $("#page"), top = page.scrollTop, at = document.activeElement, held = !fresh && at?.closest("#page .field"), name = held && calledIn(held), caret = held && at.selectionStart;
  paints.length = 0;
  page.replaceChildren(...pages[step]().flat(9).filter(Boolean));
  if (held) {
    const again = $("input, select, button", [...document.querySelectorAll("#page .field")].find((e) => calledIn(e) === name) || document.createElement("i"));
    again?.focus({ preventScroll: true });
    if (again?.tagName === "INPUT" && typeof caret === "number") again.setSelectionRange(caret, caret);
  }
  page.classList.remove("new");
  if (fresh) { page.style.setProperty("--way", way); void page.offsetWidth; page.classList.add("new"); page.scrollTop = 0; page.focus({ preventScroll: true }); } else page.scrollTop = top;
  paint();
}

const server = { get version() { return $("#version").textContent.replace("Version ", ""); }, carry: carryOn };
const board = home({ speed: () => pace, post, toast, wear, calm, copy, renew, ahead, past: server, ran, sure: (...words) => ask(...words), setup: () => goto("setup") });
$("#app").append(board.el);
$("nav").append(board.tabs);

let answer = null;
function ask(words, about, yes, no) {
  const at = $("#ask");
  if (at.open) return Promise.resolve(false);
  at.replaceChildren(h("h2", {}, words), h("p", {}, about), h("div.row", {}, h("button.go.calm", { type: "button", value: "no", onclick: () => at.close("no") }, no), h("button.go", { type: "button", onclick: () => at.close("yes") }, yes)));
  at.returnValue = "no";
  at.showModal();
  return new Promise((done) => { answer = done; });
}
$("#ask").addEventListener("close", () => { answer?.($("#ask").returnValue === "yes"); });
$("#ask").addEventListener("cancel", () => { $("#ask").returnValue = "no"; });
function toast(words) {
  const e = $("#toast");
  e.textContent = words;
  e.popover = "manual";
  if (e.matches(":popover-open")) e.hidePopover();
  e.showPopover();
  e.classList.remove("on");
  void e.offsetWidth;
  e.classList.add("on");
}

if (shell) {
  document.documentElement.classList.add("own");
  for (const b of document.querySelectorAll("#frame button")) b.addEventListener("click", () => tell(b.dataset.do));
  $("#grip").addEventListener("pointerdown", (e) => { if (e.button === 0) tell("top"); });
  shell.addEventListener("message", async (e) => {
    if (e.data === "closing" && !working && past?.on) { await store(); if (!unsaved) return tell("leave"); }
    if (e.data === "closing" && await ask(working ? "Stop now?" : "Close the Nyx app?", working ? "It's still setting things up. Your server would only have half of it." : "What you filled in isn't saved anywhere.", "Close it", "Stay here")) tell("leave");
    document.documentElement.classList.toggle("big", e.data === "big" || (e.data !== "normal" && document.documentElement.classList.contains("big")));
  });
} else addEventListener("beforeunload", (e) => { if (unsaved && !testing && !gone) e.preventDefault(); });

document.addEventListener("pointermove", (e) => {
  const t = e.target.closest?.(".tile");
  if (!t) return;
  const at = t.getBoundingClientRect();
  t.style.setProperty("--x", e.clientX - at.x + "px");
  t.style.setProperty("--y", e.clientY - at.y + "px");
}, { passive: true });
const pace = calm ? null : pacer(), awake = () => { document.documentElement.classList.toggle("still", !document.hasFocus()); pace?.still(); };
addEventListener("focus", awake);
addEventListener("blur", awake);

const looking = { version: "", part: 0, link: "", over: false, stop: new AbortController() };
looking.end = (async () => {
  try {
    if (!testing) for await (const line of stream("/update", {}, looking.stop.signal)) Object.assign(looking, line);
  } catch {}
  looking.over = true;
})();

function open() {
  const intro = $("#intro"), root = document.documentElement;
  if (calm) { intro.remove(); root.classList.add("ready"); return; }
  const from = $(".sign0", intro).getBoundingClientRect(), goal = $("#brand svg").getBoundingClientRect(), k = goal.width / from.width;
  intro.classList.add("leave");
  root.classList.add("ready");
  const fly = h("div.fly", { html: LOGO, "aria-hidden": "true", style: `left:${from.x}px;top:${from.y}px;width:${from.width}px;height:${from.height}px` });
  document.body.append(fly);
  fly.animate([{ transform: "none", opacity: 0 }, { transform: "scale(1.08)", opacity: 1, offset: 0.18, easing: "cubic-bezier(.65,0,.15,1)" }, { transform: `translate(${goal.x - from.x}px,${goal.y - from.y}px) scale(${k})`, opacity: 1 }], { duration: 900, fill: "both" }).onfinish = () => { root.classList.add("landed"); fly.remove(); intro.remove(); };
}

const updated = asked.has("new"), again = updated || performance.getEntriesByType("navigation")[0]?.type === "reload";
const pictures = ["isle.webp", ...LOGOS.map((name) => `logos/${name}.webp`)].map((src) => Object.assign(new Image(), { src }));
const pictured = Promise.all(pictures.map((i) => i.decode().catch(() => {})));
if (asked.has("big")) document.documentElement.classList.add("big");
wear("Ember");
// the graphics card takes up to half a second for an effect it has never drawn. That happens here, before anybody sees the window
async function steady() {
  const until = performance.now() + (calm ? 300 : 1200);
  let last = performance.now(), good = 0;
  while (good < 3 && last < until) { const now = await new Promise((done) => { requestAnimationFrame(() => done(performance.now())); setTimeout(() => done(performance.now()), 400); }); good = now - last < 40 ? good + 1 : 0; last = now; }
}
// the empty one: a strip of the window can cut a button in half, and a half without words is drawn in another way
const unseen = h("div", { id: "unseen", "aria-hidden": "true" }, [tile("bot", "Nyx", "Nyx", { "aria-pressed": "true" }), h("button.go", {}, "Next", h("span", { html: ARROW })), h("button.go", { disabled: true }, "Next", h("span", { html: ARROW })), h("button.go", { disabled: true })].map((e) => h("span", {}, e)), show.all());
document.body.append(unseen);
tell("ready");
if (document.hidden) await new Promise((done) => { document.addEventListener("visibilitychange", () => { if (!document.hidden) done(); }); });
await Promise.race([Promise.all([document.fonts.load("800 20px Anybody"), document.fonts.load("400 16px Figtree"), document.fonts.load("500 13px Roboto Mono"), !updated && pictured]), sleep(updated ? 600 : 1500)]);
if (shell && !again) {
  const shown = new Promise((done) => { shell.addEventListener("message", (e) => { if (e.data === "show") done(); }); });
  await steady();
  tell("painted");
  await Promise.race([shown, sleep(2000)]);
}
await steady();
unseen.remove();
document.documentElement.classList.add("begun");
awake();
const hello = await post("/hello");
new EventSource("/alive?pass=" + encodeURIComponent(pass));
S.password = mine = hello.password || "";
past = hello.past || null;
fresh();
$("#before").hidden = !past;
$("#before").onclick = openPast;
$("#before").prepend(glyph("history", 17));
if (past) counted();
if (hello.desk) board.take({ ok: true, ...hello.desk });
$("#version").textContent = hello.version ? "Version " + hello.version : "";
draw();
let go = true;
if (!calm) go = await startup({ version: hello.version || "", updated, looking });
else if (!updated && !testing) go = await plain({ version: hello.version || "", looking });
if (go && updated) await Promise.race([pictured, sleep(1500)]);
if (!go) location.replace(looking.link.replace("/#", document.documentElement.classList.contains("big") ? "/?new&big#" : "/?new#"));
else {
  open();
  const carried = hello.carry && await resume(hello.carry).then(() => true, (problem) => console.error(problem));
  if (!carried) goto(!hello.desk || asked.has("setup") ? "setup" : "home");
  pace?.set(hello.desk?.pace);
  pace?.start({ cores: hello.cores, memory: hello.memory });
  if (!carried) draw(true, 1);
  if (calm) document.documentElement.classList.add("landed");
  if (updated) setTimeout(() => toast(`Updated to version ${hello.version}`), calm ? 0 : 900);
  if (hello.looks && !testing) {
    setTimeout(() => newer(), 3000);
    setInterval(() => newer(), 600000);
    addEventListener("focus", () => { if (Date.now() - release.at > 120000) newer(); });
  }
  if (!hello.ok) $("#page").prepend(h("div.item.bad", {}, h("span.sign.bad", {}, "!"), h("div", {}, h("b", {}, "This window is from an older start"), h("small", {}, "Close it and open the Nyx app again."))));
}
if (testing) window.setup = { newer, release, store, goto, board, reopen, openPast, fetchAgain, get past() { return past; }, S, to, draw, facts, show, toast, ask };
