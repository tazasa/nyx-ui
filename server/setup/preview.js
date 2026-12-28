import { h, mark, pic, LOGO } from "./art.js";
import { TONGUES, keepOf, keysOf, linkOf, linked, manages, names, needsServer, noteOf, trialButton, trialFrom, value } from "./services.js";
import { badge, keyButton } from "./badge.js";
import { themes } from "./themes.js";

const light = (hex) => [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);
const words = (t) => { const l = [t.a, t.m, t.b].map(light); return 1.05 / (Math.max(...l) + 0.05) > (Math.min(...l) + 0.05) / 0.054 ? "fff" : "14090f"; };
export function wear(name) {
  const t = themes[name] || themes.Ember, root = document.documentElement.style;
  for (const key of ["a", "m", "b", "bg", "surface", "raised", "element", "hover", "stroke", "muted", "sub", "text"]) root.setProperty("--" + key, "#" + t[key]);
  root.setProperty("--glow1", "#" + (t.glow || [t.a])[0]);
  root.setProperty("--glow2", "#" + ((t.glow || [t.a, t.b])[1] || t.b));
  root.setProperty("--deep", "#" + (t.back ? t.back[t.back.length - 1] : t.bg));
  root.setProperty("--on", "#" + words(t));
  document.querySelector("meta[name=theme-color]").content = "#" + t.bg;
  window.chrome?.webview?.postMessage(`tint ${t.stroke} ${t.bg}`);
}

const SIZES = { mo: 2592000, y: 31536000, w: 604800, d: 86400, h: 3600, m: 60 };
export function long(text) {
  if (/^(lifetime|permanent)$/i.test(text)) return "forever";
  let sum = 0;
  for (const [, n, unit] of text.toLowerCase().matchAll(/(\d+(?:\.\d+)?)\s*(mo|[ywdhm])/g)) sum += n * SIZES[unit];
  const parts = [["day", 86400], ["hour", 3600], ["minute", 60]].map(([name, size]) => { const n = Math.floor(sum / size); sum -= n * size; return n > 0 && `${n} ${name}${n === 1 ? "" : "s"}`; }).filter(Boolean);
  return parts.join(" ");
}

export function preview(S, facts, changed) {
  let view = "game", open = false, on = true, held = false;
  const hub = () => S.name.trim() || S.bot || "My Script";
  const tabs = h("div.tabs.views", { role: "tablist", "aria-label": "Preview" }), stage = h("div.stage");
  const box = h("input", { id: "hub", type: "text", maxlength: "40", placeholder: "My Script", autocomplete: "off", spellcheck: "false" });
  const tones = h("div.tones", { role: "radiogroup", "aria-label": "Theme" }), called = h("span.called");
  for (const [name, t] of Object.entries(themes)) tones.append(h("button", { type: "button", role: "radio", "data-name": name, title: name, "aria-label": name, style: `--ta:#${t.a};--tm:#${t.m};--tb:#${t.b}`, onclick: () => { S.theme = name; wear(name); if (view !== "game") view = "game"; held = true; changed(); } }));
  const tongue = h("select", { id: "tongue", onchange: () => { S.lang = tongue.value; changed(); } }, TONGUES.map(([id, name]) => h("option", { value: id }, name)));
  box.addEventListener("input", () => { S.name = box.value; changed(); });
  const el = h("aside.side", { "aria-label": "Preview" }, h("div.yours", {}, h("div.line", {}, h("label", { for: "hub" }, "Script name"), box), h("div.line", {}, h("span", {}, "Theme"), called), tones, h("div.line.spoken", {}, h("label", { for: "tongue", title: "Buttons, key window and notifications of the menu itself. Your own texts stay as you write them." }, "Menu language"), tongue)), tabs, stage);

  function card() {
    const s = S, trial = trialButton(s), time = long(value(s, "trial", "Time")), link = linked(s).length > 0 || linkOf(s);
    return h("div.key", {}, h("div.head", {}, h("i.dot"), h("b", {}, hub()), pic("x")), h("div.rule"), h("div.lock", {}, pic("key", 1.8)), h("h4", {}, "Key required"), h("p", {}, noteOf(s)), h("div.type", {}, "Paste your key here"),
      h("div.pair", {}, link && h("span.b", {}, "Get key"), h("button.b.on", { type: "button", onclick: () => { open = true; draw(); } }, "Unlock")), trial && h("button.b.wide", { type: "button", onclick: () => { open = true; draw(); } }, time ? `Try it free for ${time}` : "Try it free"));
  }
  function menu() {
    const s = S, look = value(s, "card", "Button"), keys = keysOf(s).length > 0 || s.use.trial, timer = s.use.trial && long(value(s, "trial", "Time")), last = value(s, "card", "ShowTime");
    const flip = h("button.flip", { type: "button", role: "switch", "aria-checked": String(on), "aria-label": "Example toggle", onclick: () => { on = !on; flip.setAttribute("aria-checked", String(on)); } }, h("i"));
    return h("div.menu", {}, h("div.head", {}, h("span.logo", { html: LOGO }), h("b", {}, hub()), (timer || last) && h("span.time", {}, pic("trial"), timer && !last ? "Trial" : "30 days"), h("span.gap"), keys && h("button.keyed", { type: "button", "aria-label": "Back to the key window", title: "Back to the key window", onclick: () => { open = false; draw(); } }, keyButton(look, themes[S.theme] || themes.Ember, calm)), h("span.round", {}, pic("x"))),
      h("div.body", {}, h("div.nav", {}, h("span.at", {}, pic("home"), "Main"), h("span", {}, pic("gear"), "Settings")), h("div.part", {}, h("h4", {}, "Main"), h("div.rule"), h("div.sect", {}, h("small", {}, "Player"), h("div.opt", {}, "Example toggle", flip)))));
  }
  const face = (name) => h("img", { src: `/emoji/${name}.gif`, alt: "", width: "20", height: "20" });
  function discord() {
    const s = S, name = facts.app?.name || hub(), row = (icon, ...kids) => h("p", {}, face(icon), h("span", {}, ...kids)), b = (n) => h("b", {}, typeof n === "number" ? n.toLocaleString("en-US") : n);
    const from = keysOf(s).filter((x) => manages(s, x)), real = from.map((x) => facts.sums?.[x.id]).filter(Boolean), sum = (what) => real.reduce((n, one) => n + one[what], 0), log = s.use.players || s.use.stats;
    return h("div.chat", {}, h("div.who", {}, h("span.face", {}, name.slice(0, 1).toUpperCase()), h("div", {}, h("b", {}, name), h("i", {}, "APP"), h("small", {}, "used /panel"))),
      h("div.embed", {}, h("h4", {}, face("nyx"), name), row("key", b(sum("used")), " keys in use, ", b(sum("keys")), " in all"), (log || real.length > 0) && row("online", b(sum("online")), " online now"), log && row("player", b(0), " players today"), row("ban", b(0), " blocked"), s.use.trial && keepOf(s) === "" && row("trial", b(0), " free trials"), from.length > 0 && row("server", "Connected to ", b(names(from))),
        h("div.buttons", {}, h("span.go2", {}, face("new"), "New key"), h("span", {}, face("search"), "Find a key"), (log || from.length > 0) && h("span", {}, face("online"), "Online"), log && h("span", {}, face("player"), "Players"), s.use.stats && h("span", {}, face("stats"), "Stats"), h("span", {}, face("ban"), "Ban")), h("div.by", {}, h("span", { html: LOGO.replace("#g)", "#gn)") }), "Created by ", b("Nyx"))));
  }
  function plan() {
    const keys = keysOf(S).filter((x) => !x.server), mine = needsServer(S), own = keysOf(S).filter((x) => x.server), some = keys.slice(0, 3), lines = [];
    const spot = (at, id, name, about) => h("div.spot", { "data-at": at }, mark(id), h("b", {}, name), about && h("small", {}, about));
    if (keys.length > 0) lines.push(`Your script asks ${keys.length > 3 ? "each service" : names(keys)} if a key is right.`);
    if (mine) lines.push(`Your server ${[own.length > 0 && "checks its own keys", (S.use.players || S.use.stats) && "remembers who plays", S.use.trial && keepOf(S) === "" && "times the free trials", S.use.icons && "shares the icons"].filter(Boolean).join(", ").replace(/, ([^,]*)$/, " and $1") || "is where the bot lives"}.`);
    if (S.use.bot) lines.push("The bot shows it all in Discord and makes keys there.");
    if (lines.length === 0) lines.push("Just your script: it needs nothing else. Pick keys or a bot, and this shows how it all fits together.");
    const wide = keys.length > 0 && mine;
    return h("div.plan", {}, h("div.map" + (wide ? ".wide" : ""), {}, spot("top", "nyx", hub(), "Your script"),
      keys.length > 0 && h("div.wire.w1"), keys.length > 0 && h("div.spot.many", { "data-at": "keys" }, h("div.marks", {}, some.map((x) => mark(x.id)), keys.length > 3 && h("span.mark.plus", {}, "+" + (keys.length - 3))), h("b", {}, keys.length === 1 ? keys[0].name : "Key services"), h("small", {}, "Checks keys")),
      mine && h("div.wire.w2"), mine && spot("server", S.where === "cloudflare" ? "cloudflare" : "server", "Your server", { cloudflare: "On Cloudflare", host: "On a bot host", vps: "On your machine" }[S.where] || "One for everything"),
      S.use.bot && h("div.wire.w3"), S.use.bot && spot("bot", "bot", facts.app?.name || "Your bot", "In Discord")), h("p", {}, lines.map((l) => h("span", {}, l))));
  }

  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches || new URLSearchParams(location.search).has("calm");
  const wears = (k) => badge(S.v.icons || {}, themes[S.theme] || themes.Ember, k, calm);
  const person = (k, words) => h("div.person" + (k > 1 ? ".near" : ""), { "data-side": value(S, "icons", "Side") || "Top" }, h("div.body2", {}, h("i.hd"), h("i.bd")), h("div.over", { style: `--gap:${(Number(value(S, "icons", "Offset") || 1) - 1) * 9}px` }, wears(k)), h("small", {}, words));
  function icons() {
    const who = value(S, "icons", "Who"), hidden = value(S, "icons", "Show");
    const real = parseFloat(wears(1).style.width) || 40, beside = ["Left", "Right"].includes(value(S, "icons", "Side")), near = Math.min(2.6, ((beside ? 170 : 280) - real) / real);
    return h("div.heads", {}, h("div.pair2", {}, near > 1.2 && person(near, "Up close"), person(1, "Real size"), h("p", {}, hidden ? "Nothing shows over heads. Only your own cards use the icons." : who ? "Everyone starts with this one and can pick another in your menu." : "Everyone who uses your script wears this.")));
  }

  let was = "";
  function draw() {
    const views = [["game", "In game"], S.use.icons && ["icons", "Over heads"], S.use.bot && ["discord", "In Discord"], ["plan", "How it fits"]].filter(Boolean);
    if (!views.some(([id]) => id === view)) view = "game";
    called.textContent = S.theme || "Ember";
    for (const b of tones.children) b.setAttribute("aria-checked", String(b.dataset.name === (S.theme || "Ember")));
    tabs.replaceChildren(...views.map(([id, name]) => h("button", { type: "button", role: "tab", "aria-selected": String(id === view), onclick: () => { view = id; held = true; draw(); } }, name)));
    const locked = keysOf(S).length > 0 || S.use.trial, now = view === "game" ? (locked && !open ? "card" : "menu") : view;
    const next = h("div.show", {}, { card, menu, discord, plan, icons }[now](), view === "game" && S.use.icons && h("div.someone", {}, h("span.medal", {}, wears(1)), h("i.hd"), h("i.bd")));
    const same = now === was;
    const plain = (e) => e?.innerHTML.replace(/\bb\d+(?=[ghcs])/g, "b");
    if (same && plain(stage.firstChild) === plain(next)) return;
    stage.replaceChildren(next);
    if (!same) next.classList.add("in");
    was = now;
  }
  return {
    el, draw,
    // every picture once, for the graphics card
    all: () => [icons(), discord(), card(), menu()].map((e) => h("div.show", {}, e)),
    look(id) {
      if (id === "menu" || id === "card") { view = "game"; open = id === "menu"; } else if (!held || id === "discord" || (id === "icons" && S.use.icons)) view = id;
      draw();
    },
    free() { held = false; },
  };
}
