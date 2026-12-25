import { SERVICES, GROUPS, blank, chosen, keysOf, needsServer, serves, running, cards, PLACES, keepOf, canManage, linked, fieldsOf, names, wrong, addressWrong, passwordWrong, tokenWrong, toCheck, mark as marked, isChecked, problems, notes, lines, script, find } from "./services.js";
import { LOGO, LOGOS, h, mark, pic, svg } from "./art.js";
import { preview, wear } from "./preview.js";

const $ = (q, at = document) => at.querySelector(q), pass = location.hash.slice(1), asked = new URLSearchParams(location.search);
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches || asked.has("calm"), testing = asked.has("test");
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), shell = window.chrome?.webview;
const tell = (what) => shell?.postMessage(what);
const post = async (path, body = {}) => {
  try {
    return await (await fetch(path, { method: "POST", headers: { "x-pass": pass }, body: JSON.stringify(body) })).json();
  } catch {
    return { ok: false, message: "Nyx Setup isn't running anymore. Close this window and open it again." };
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
const facts = { app: null, guilds: [], roles: [], channels: [] };
const STEPS = [["keys", "Keys", "key"], ["extras", "Extras", "icons"], ["where", "Server", "host"], ["fill", "Details", "list"], ["done", "Finish", "check"]];
let step = "keys", result = null, working = null, been = new Set(["keys"]), kind = "new", unsaved = false;
const show = preview(S, facts);
$("#app").append(show.el);
$("#peek").onclick = () => $("#peek").setAttribute("aria-expanded", String(document.documentElement.classList.toggle("peek")));
document.addEventListener("pointerdown", (e) => { if (document.documentElement.classList.contains("peek") && !e.target.closest(".side, #peek")) $("#peek").click(); });

const paints = [];
const paint = () => {
  for (const p of paints) p();
  rail();
  foot();
  show.draw();
  const now = chosen(S).length > 0 && !result;
  if (now !== unsaved) tell(now ? "unsaved" : "saved");
  unsaved = now;
};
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
  const now = spots[at].e, glide = $("#glide");
  glide.style.width = now.offsetWidth + "px";
  glide.style.transform = `translateX(${now.parentNode.offsetLeft}px)`;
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
  const why = step === "keys" || step === "extras" ? (picks.length > 0 ? (step === "extras" && left.length > 0 ? left[0].text : "") : step === "keys" ? (S.use.trial ? left[0].text : "No keys? Just press Next.") : "Pick at least one thing, here or under Keys.") : left.length > 0 ? `${left.length} still to do here.` : "";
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
function to(id) {
  const place = (x) => STEPS.findIndex(([y]) => y === x), way = Math.sign(place(id) - place(step));
  step = id;
  been.add(id);
  skip[id] = false;
  show.free();
  show.look(id === "where" || id === "done" ? "plan" : id === "fill" && S.use.bot && keysOf(S).length === 0 ? "discord" : "game");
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
  if (f.pick) {
    const e = h("select", { "aria-label": f.label, onchange: () => { set(e.value); if (f.redraw) draw(); else paint(); } }, f.pick.map(([id, name]) => h("option", { value: id }, name)));
    e.value = get();
    return h("div.field" + (wide ? ".wide" : ""), {}, h("span", {}, f.label), e);
  }
  const id = "f" + Math.random().toString(36).slice(2), note = h("small", { id: id + "n" }), input = h("input", { id, type: f.secret ? "password" : "text", placeholder: f.hint, autocomplete: "off", spellcheck: "false", "aria-describedby": id + "n" });
  let left = get() !== "";
  input.value = get();
  const eye = f.secret && h("button.eye", { type: "button", onclick: () => { const hidden = input.type === "password"; input.type = hidden ? "text" : "password"; eye.textContent = hidden ? "Hide" : "Show"; } }, "Show");
  const e = h("div.field" + (wide ? ".wide" : ""), {}, h("span", {}, h("label", { for: id }, f.label), !f.need && h("i", {}, "optional")), h("span.typed" + (f.secret ? ".hide" : ""), {}, input, eye, h("span.fine", { html: CHECK })), note);
  const look = () => {
    const w = check();
    const tell = w && (left || seen.has(part));
    e.classList.toggle("bad", !!tell);
    e.classList.toggle("good", !w && input.value.trim() !== "");
    note.className = tell ? "bad" : "";
    note.textContent = tell ? w : f.about || "";
    note.hidden = !note.textContent;
  };
  input.addEventListener("input", () => { set(input.value); look(); paint(); });
  input.addEventListener("blur", () => { left = left || input.value !== ""; look(); });
  input.addEventListener("keydown", (k) => { if (k.key === "Enter") e.closest(".box")?.querySelector(".ask")?.click(); });
  paints.push(look);
  look();
  return e;
}
const big = (f) => !!f.tick || ["link", "Link", "Url", "T_Link", "T_Url"].includes(f.id);
const own = (x) => (f, i, list) => field(f, { part: x.id, wide: big(f) || (i === list.length - 1 && list.filter((o) => !big(o)).length % 2 === 1), get: () => (S.v[x.id] || {})[f.id] ?? "", set: (v) => { (S.v[x.id] ||= {})[f.id] = v; }, check: () => wrong(S, x, f) });

async function check(id) {
  if (busy.has(id)) return;
  const key = marked(S, id);
  busy.add(id);
  delete said[id];
  paint();
  const [back] = await Promise.all([post("/check", { id, state: S }), sleep(calm ? 0 : 450)]);
  busy.delete(id);
  if (back.ok && key === marked(S, id)) {
    S.checked[id] = key;
    said[id] = { ok: true, says: back.says };
    if (id === "bot") {
      Object.assign(facts, { app: back.app, guilds: back.guilds });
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
  if (back.ok) Object.assign(facts, { roles: back.roles, channels: back.channels });
  else { Object.assign(facts, { roles: [], channels: [] }); said.bot = { ok: false, says: back.message }; }
  const has = (id) => facts.channels.some((c) => c.id === id);
  S.place.roles = S.place.roles.filter((id) => facts.roles.some((r) => r.id === id));
  for (const spot of ["log", "stats", "feed"]) if (!has(S.place[spot])) S.place[spot] = "";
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
    words.textContent = busy.has(id) ? "Asking " + (id === "server" ? "your server" : id === "bot" ? "Discord" : id === "custom" ? "your API" : find(id).name) + "..." : good ? (now && now.says) || "Checked." : now && !now.ok ? now.says : "";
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
    title("Where do your keys come from?"), lead("Pick one, or several to use together. Not sure? Junkie and Panda are quick to start with."),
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
    const address = () => field({ label: "Address of your server", hint: S.where === "cloudflare" ? "https://nyx-server.your-name.workers.dev" : vps ? "http://203.0.113.5:8080" : "http://node1.example.com:25565", need: needed, about: live ? "" : `${needed ? `${names(ads)} ${ads.length > 1 ? "need" : "needs"} it. ` : ""}${vps ? "Its IP address or domain, with the port behind it." : "Your host shows it when you make the server there."}${needed ? "" : " You can also add it later."}` }, { part: "server", wide: true, get: () => S.address, set: (v) => { S.address = v; }, check: () => addressWrong(S) });
    const word = (about) => field({ label: "Admin password", secret: true, need: true, about }, { part: "server", wide: true, get: () => S.password, set: (v) => { S.password = v; }, check: () => passwordWrong(S) });
    const ask = () => checker("server", () => !addressWrong(S) && !passwordWrong(S));
    const need = chosen(S).filter((x) => serves(S, x));
    return [
      title("Where does your server run?"), lead(`${need.length > 3 ? "Most of what you picked" : names(need)} ${need.length > 1 && need.length < 4 ? "need" : "needs"} a small server of your own. One is enough for everything.`),
      h("div.three", { role: "radiogroup", "aria-label": "Where your server runs" }, pick("cloudflare", "Cloudflare", "Free and always on"), pick("host", "A bot host", "Like Wispbyte"), pick("vps", "My own machine", "A VPS or a PC")),
      S.where === "cloudflare" && h("section.box", {}, h("header", {}, mark("cloudflare"), h("h3", {}, "Your Cloudflare server"), link("Help", "server")),
        h("ol.steps", {}, h("li", {}, "Don't have it yet? ", link("Make it with one button", "deploy"), ". It asks for a password, use the one below."), h("li", {}, "Open its address in your browser. The page says ", h("b", {}, "Your server works"), "."), h("li", {}, "Put that address in here and press Check.")),
        h("div.fields", {}, address(), word("Made up for you. Use it when Cloudflare asks for ADMIN_PASSWORD, or put in the one you already have.")), h("div.row", {}, copier()), ask()),
      S.where && S.where !== "cloudflare" && h("section.kind", {}, h("h2", {}, "Is it running already?"), h("div.halves", { role: "radiogroup", "aria-label": "Is it running already?" }, age(true, "No, it's new", "You get one file with everything in it"), age(false, "Yes", "Everything gets sent to it"))),
      S.where && S.where !== "cloudflare" && h("section.box", {}, h("header", {}, mark(S.where), h("h3", {}, S.fresh ? "Your new server" : "Your server"), link("Help", "host")),
        S.fresh && h("p.say", {}, vps ? "What your machine needs:" : "What your host needs to have:"), S.fresh && h("ul.needs", {}, ["Node.js 22.13 or newer", "An address with a port that others can reach", vps ? "It stays on, also at night" : "Files that stay after a restart. Some free hosts delete them"].map((t) => h("li", {}, h("span", { html: CHECK }), t))),
        h("div.fields", {}, address(), word(S.fresh ? "Made up for you. You need it to open your server's page, so save it somewhere safe." : "It's in settings.json on your server.")), S.fresh ? h("div.row", {}, copier()) : ask()),
    ];
  },

  fill: () => {
    const all = cards(S), rest = chosen(S).filter((x) => !all.includes(x) && x.id !== "stats");
    return [
      title("Fill it in"), lead(all.length ? "Paste what each one asks for. Check asks the real service if it's right." : "Nothing to fill in for what you picked."),
      ...all.map((x) => (x.id === "bot" ? discord(x) : service(x))),
      rest.length > 0 && lead(`${names(rest)}: nothing to fill in.`),
    ];
  },

  done: () => (result ? finished() : working ? doing() : [
    title(problems(S).length ? "Almost there" : "Ready"), lead(problems(S).length ? "Fix what's red, then you can finish." : needsServer(S) ? (running(S) ? "Everything goes to your server when you press the button." : "You get one file to upload to your host. The bot, keys and channels are already set up in it.") : "You get your script, ready to paste."),
    h("div.list", {}, [
      needsServer(S) && ["server", { cloudflare: "Cloudflare server", host: "Server on a bot host", vps: "Server on your own machine" }[S.where] || "Your server", "where"], chosen(S).length === 0 && ["", "Nothing picked", "keys"], ...chosen(S).map((x) => [x.id, x.name, problems(S).find((p) => p.id === x.id && p.step !== "fill")?.step || "fill"]), cards(S).some((x) => x.id === "card") && ["card", "Key window", "fill"],
    ].filter(Boolean).map(([id, name, at]) => {
      const left = problems(S).filter((p) => p.id === id);
      return h("div.item" + (left.length ? ".bad" : ""), {}, id ? mark(id === "server" ? S.where || "server" : id, "small") : "", h("div", {}, h("b", {}, name), left.length > 0 && h("small", {}, left.map(told).join(" "))), left.length > 0 ? h("button.go.calm.small", { type: "button", onclick: () => { for (const p of left) seen.add(p.id); to(at); for (const f of document.querySelectorAll("#page .fold")) if ($(".field.bad", f)) unfold(f, true); $(`#page [data-card="${id}"]`)?.scrollIntoView({ block: "start" }); } }, "Fix") : h("span.sign.good", { html: CHECK }));
    })),
    notes(S).length > 0 && h("section.kind", {}, h("h2", {}, "Good to know"), h("ul.hints", {}, notes(S).map((n) => h("li", {}, n)))),
  ]),
};

function choices(group) {
  return h("div.tiles", {}, SERVICES.filter((x) => x.group === group).map((x) => tile(x.id, x.name, x.about, { "aria-pressed": String(!!S.use[x.id]), "data-id": x.id, onclick: () => {
    S.use[x.id] = !S.use[x.id];
    if (S.use[x.id] && x.with) S.use[x.with] = true;
    if (!S.use[x.id]) for (const y of SERVICES) if (y.with === x.id) S.use[y.id] = false;
    for (const t of $("#page").querySelectorAll(".tile")) t.setAttribute("aria-pressed", String(!!S.use[t.dataset.id]));
    show.free();
    show.look(["bot", "stats", "custom"].includes(x.id) && S.use.bot ? "discord" : x.id === "players" ? "plan" : "game");
    paint();
  } })));
}

function service(x) {
  const all = fieldsOf(S, x), of = (part) => all.filter((f) => f.part === part && !f.more).map(own(x)), more = all.filter((f) => f.more), script = of("script"), bot = of("bot"), free = linked(S);
  const about = x.id === "card" ? (free.length > 0 ? `What people see when they need a key. Get key already opens ${free[0].name}, so it needs no link.` : "What people see when they need a key.") : x.say && (!x.fixed || (S.use.bot && canManage(S, x))) ? x.say : "";
  const goal = (S.address.trim().replace(/\/+$/, "") || "your server's address") + x.ad;
  const row = checker(x.id, () => all.every((f) => !wrong(S, x, f)));
  paints.push(() => { row.hidden = !toCheck(S).includes(x.id); });
  return h("section.box", { "data-card": x.id }, h("header", {}, mark(x.id), h("h3", {}, x.name), pill(x), x.docs && link(x.id === "card" ? "All options" : x.group === "more" ? "Help" : "Where do I find this?", x.docs)),
    about && h("p.say", {}, about),
    x.ad && h("p.say", {}, "Your link has to lead to ", h("code", {}, goal), ". ", S.address.trim() && h("button.link", { type: "button", onclick: (e) => copy(e.currentTarget, goal) }, "Copy")),
    of("own").length + script.length + bot.length > 0 && h("div.fields", {}, of("own"), script, bot.length > 0 && x.group !== "more" && h("h4", {}, "So your bot can manage these keys. It never goes in your script"), bot),
    more.length > 0 && fold(more.map(own(x)), () => more.filter((f) => (S.v[x.id] || {})[f.id]).length), row);
}

function discord(x) {
  const f = { id: "token", label: "Bot token", secret: true, need: true }, connected = isChecked(S, "bot"), spots = facts.channels;
  const picker = (name, options, get, set, empty, need) => {
    const e = h("select", { "aria-label": name }, h("option", { value: "" }, empty), options.map((o) => h("option", { value: o.id }, o.name)));
    e.value = get();
    e.addEventListener("change", async () => { await set(e.value); paint(); });
    return h("div.field", {}, h("span", {}, name, !need && h("i", {}, "optional")), e);
  };
  const channel = (spot, name) => picker(name, spots.map((c) => ({ id: c.id, name: "# " + c.name })), () => S.place[spot], (v) => { S.place[spot] = v; }, "No channel");
  const box = (name, get, set) => { const i = h("input", { type: "checkbox", onchange: () => set(i.checked) }); i.checked = get(); return h("label.tick", {}, i, name); };
  return h("section.box", { "data-card": "bot" }, h("header", {}, mark("bot"), h("h3", {}, x.name), pill(x), link("Every step", "bot")),
    !connected && h("ol.steps", {}, h("li", {}, "Open ", link("Discord's page for bots", "discord"), ", press ", h("b", {}, "New Application"), " and give your bot a name."), h("li", {}, "Open ", h("b", {}, "Bot"), " on the left, press ", h("b", {}, "Reset Token"), " and copy it."), h("li", {}, "Paste it here. Never show it to anyone.")),
    h("div.fields", {}, field(f, { part: "bot", wide: true, get: () => (S.v.bot || {}).token ?? "", set: (v) => { const was = isChecked(S, "bot"); (S.v.bot ||= {}).token = v; if (was) draw(); }, check: () => tokenWrong(S) })),
    checker("bot", () => !tokenWrong(S)),
    connected && S.takes && h("label.sure", {}, (() => { const i = h("input", { type: "checkbox", onchange: () => { S.sure = i.checked; paint(); } }); i.checked = S.sure; return i; })(), h("span", {}, "This bot already answers at ", h("code", {}, S.takes), ". It will stop working there. Use it here anyway.")),
    connected && h("div.row", {}, h("button.go.calm.small", { type: "button", onclick: () => post("/open", { invite: facts.app.id }) }, pic("out"), "Add it to your Discord server"), h("p", {}, facts.guilds.length ? "" : "The bot isn't in any server yet. Add it, then press Check again.")),
    connected && facts.guilds.length > 0 && h("div.fields", {},
      picker("Your Discord server", facts.guilds, () => S.place.guild, async (v) => { S.place.guild = v; S.place.roles = []; if (v) await guild(); draw(); }, "Pick one", true),
      S.place.guild && channel("log", "Staff log"), S.place.guild && S.use.stats && channel("stats", "Stats channel"), S.place.guild && S.use.stats && channel("feed", "Activity channel"),
      S.place.guild && facts.roles.length > 0 && h("div.field.wide", {}, h("span", {}, "Who can use it, besides admins", h("i", {}, "optional")), h("div.ticks", {}, facts.roles.map((r) => box(r.name, () => S.place.roles.includes(r.id), (on) => { S.place.roles = on ? [...S.place.roles, r.id] : S.place.roles.filter((y) => y !== r.id); })))),
      h("div.field.wide", {}, h("div.ticks", {}, box("Add the animated Nyx emojis", () => S.emojis, (v) => { S.emojis = v; }), S.use.stats && box("Post a daily report in the stats channel", () => S.place.report, (v) => { S.place.report = v; })))),
    (() => { const e = h("p.say.left"); paints.push(() => { const left = problems(S).find((p) => p.id === "bot"); e.hidden = !left || !seen.has("bot") || !isChecked(S, "bot"); e.textContent = left ? left.text : ""; }); return e; })(),
    connected && S.place.guild && h("p.say", {}, "Use channels only your staff can see. Colors, words and everything else: type /settings in Discord."));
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
  if (line.done) { row.sign.className = "sign good"; row.sign.innerHTML = CHECK; row.done = true; }
  const all = chosen(S).filter((x) => x.ad || (S.use.bot && canManage(S, x) && (S.v[x.id] || {}).token)).length + (S.use.bot ? 2 + (S.emojis ? 1 : 0) : 0) + (running(S) ? 0 : 1);
  $(".meter b").style.transform = `scaleX(${Math.min(1, (rows.filter((r) => r.done).length + 0.3) / Math.max(1, all))})`;
}
async function finish() {
  working = true;
  rows = [];
  draw(true, 1);
  let last = null;
  try {
    for await (const line of stream("/finish", { state: S })) if ("ok" in line) last = line; else progress(line);
  } catch {}
  working = null;
  if (last && last.ok) {
    if (needsServer(S)) $(".meter b").style.transform = "none";
    await sleep(calm || !needsServer(S) ? 0 : 700);
    result = last;
    been.add("done");
    draw(true, 1);
    burst();
    return;
  }
  const row = rows.find((r) => !r.done), message = (last && last.message) || "Nyx Setup stopped. Open it again.";
  if (row) { row.sign.className = "sign bad"; row.sign.textContent = "!"; row.e.classList.add("bad"); row.small.textContent = message; }
  else $("#rows").append(h("div.item.bad", {}, h("span.sign.bad", {}, "!"), h("div", {}, message)));
  $("#page h1").textContent = "That didn't work";
  $("#page .lead").textContent = "Fix it and try again. Doing it twice breaks nothing.";
  $(".meter").hidden = true;
  $("#page").append(h("div.row", {}, h("button.go", { type: "button", onclick: finish }, "Try again"), h("button.go.calm", { type: "button", onclick: () => to("done") }, "Go back")));
  rail();
}
function finished() {
  const { window: inside, icons } = lines(S), fresh = !!result.file, any = inside || icons, tab = (id, name) => h("button", { type: "button", role: "tab", "aria-selected": String(kind === id), onclick: () => { kind = id; draw(); } }, name);
  const name = fresh ? result.file.split(/[\\/]/).pop() : "", folder = fresh ? result.file.split(/[\\/]/).slice(-2, -1)[0] : "";
  return [
    h("div.won", {}, h("span", { html: '<svg class="yes" viewBox="0 0 62 62" fill="none" stroke="url(#g)" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="31" cy="31" r="27"/><path d="m20 32 8 8 15-17"/></svg>' }), h("div", {}, title(fresh ? "Your file is ready" : "All done"), lead(fresh ? "Everything you filled in is inside. Never share this file: your password and keys are in it." : running(S) ? "Your server has everything now." : "Your script is ready to paste."))),
    fresh && h("div.file", {}, h("span.zip", {}, "ZIP"), h("div", {}, h("b", {}, name), h("small", {}, folder ? `In your ${folder} folder` : "")), h("button.go.small", { type: "button", onclick: () => post("/show") }, pic("folder"), "Show the file"), copier()),
    fresh && h("section.box", {}, h("header", {}, mark(S.where), h("h3", {}, S.where === "vps" ? "Start it on your machine" : "Put it on your host"), link("Every step", "host")), S.where === "vps" ? h("ol.steps", {}, h("li", {}, "Copy ", h("b", {}, name), " there and unpack it into its own folder."), h("li", {}, "Open a terminal in that folder and type ", h("code", {}, "node index.js"), ". It says which port it uses."), h("li", {}, "To keep it running after you close the terminal, use these two lines instead:", code("npm install -g pm2\npm2 start index.js --name nyx", false)), S.use.bot && h("li", {}, "Type ", h("b", {}, "/panel"), " in Discord."))
      : h("ol.steps", {}, h("li", {}, "Upload ", h("b", {}, name), " to your new Node.js server and unpack it there."), h("li", {}, "Set the start file to ", h("code", {}, "index.js"), " if it asks, and press ", h("b", {}, "Start"), "."), S.use.bot && h("li", {}, "Type ", h("b", {}, "/panel"), " in Discord."))),
    running(S) && S.use.bot && lead("Type ", h("b", {}, "/panel"), " in Discord to start, and ", h("b", {}, "/settings"), " to change how the bot looks."),
    any && h("div.tabs", { role: "tablist", "aria-label": "Your script" }, tab("new", "A new script"), tab("mine", "I have a script")),
    any && kind === "new" && [lead("A whole script to start with. Paste it into your executor and add your own features."), code(script(S))],
    any && kind === "mine" && [inside && [lead("Put this inside ", h("code", {}, "Nyx:CreateWindow({ ... })"), "."), code(inside)], icons && [lead("And this below the line that loads Nyx."), code(icons)]],
    h("div.row", {}, h("button.go.calm.small", { type: "button", onclick: () => { result = null; to("keys"); } }, "Change something")),
  ];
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
function draw(fresh, way = 0) {
  const page = $("#page"), top = page.scrollTop;
  paints.length = 0;
  page.replaceChildren(...pages[step]().flat(9).filter(Boolean));
  page.classList.remove("new");
  if (fresh) { page.style.setProperty("--way", way); void page.offsetWidth; page.classList.add("new"); page.scrollTop = 0; page.focus({ preventScroll: true }); } else page.scrollTop = top;
  paint();
}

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
  e.classList.remove("on");
  void e.offsetWidth;
  e.classList.add("on");
}

if (shell) {
  document.documentElement.classList.add("own");
  for (const b of document.querySelectorAll("#frame button")) b.addEventListener("click", () => tell(b.dataset.do));
  $("#grip").addEventListener("pointerdown", (e) => { if (e.button === 0) tell("top"); });
  shell.addEventListener("message", async (e) => {
    if (e.data === "closing" && await ask(working ? "Stop now?" : "Close Nyx Setup?", working ? "It's still setting things up. Your server would only have half of it." : "What you filled in isn't saved anywhere.", "Close it", "Stay here")) tell("leave");
    document.documentElement.classList.toggle("big", e.data === "big" || (e.data !== "normal" && document.documentElement.classList.contains("big")));
  });
} else addEventListener("beforeunload", (e) => { if (chosen(S).length > 0 && !result && !testing) e.preventDefault(); });

document.addEventListener("pointermove", (e) => {
  const t = e.target.closest?.(".tile");
  if (!t) return;
  const at = t.getBoundingClientRect();
  t.style.setProperty("--x", e.clientX - at.x + "px");
  t.style.setProperty("--y", e.clientY - at.y + "px");
}, { passive: true });
const awake = () => document.documentElement.classList.toggle("still", !document.hasFocus());
addEventListener("focus", awake);
addEventListener("blur", awake);

const looking = { version: "", part: 0, link: "", over: false, stop: new AbortController() };
looking.end = (async () => {
  try {
    if (!testing) for await (const line of stream("/update", {}, looking.stop.signal)) Object.assign(looking, line);
  } catch {}
  looking.over = true;
})();

const letters = "ABCDEFGHJKLMNPRSTUVXYZ";
async function spell(word) {
  const at = $(".word"), all = [...word].map(() => h("i.busy"));
  at.replaceChildren(...all);
  const from = performance.now();
  await new Promise((done) => {
    const frame = (now) => {
      let left = false;
      all.forEach((e, i) => {
        if (now - from >= 160 + i * 75) {
          if (e.classList.contains("busy")) { e.textContent = word[i]; e.classList.remove("busy"); }
          return;
        }
        left = true;
        if (now - (e.last || 0) > 45) { e.last = now; e.textContent = letters[Math.floor(Math.random() * letters.length)]; }
      });
      if (left) requestAnimationFrame(frame); else done();
    };
    requestAnimationFrame(frame);
  });
}
const under = (words) => { const e = $(".under"); if (e.textContent === words && e.classList.contains("on")) return; e.classList.remove("on"); setTimeout(() => { e.textContent = words; e.classList.add("on"); }, e.textContent ? 220 : 0); };
async function startup(version, updated) {
  const canvas = $("#intro canvas"), pen = canvas.getContext("2d"), k = Math.min(devicePixelRatio || 1, 2), bar = $(".track b"), color = (part) => { const e = h("i", { style: "color:var(--a)" }); $("#intro").append(e); const [r, g, b] = getComputedStyle(e).color.match(/[\d.]+/g); e.remove(); return `rgba(${r},${g},${b},${part})`; };
  $(".ver").textContent = "v" + version;
  canvas.width = canvas.height = 330 * k;
  pen.scale(k, k);
  const dust = Array.from({ length: 26 }, () => ({ x: 30 + Math.random() * 270, y: 30 + Math.random() * 270, r: 0.4 + Math.random() * 0.8, p: Math.random() * 7 })), sparks = [], hue = color(1), half = color(0.55), none = color(0);
  let from = 0, over = false, last = performance.now(), full = 0;
  const LINE = updated ? 700 : 1500, ended = new Promise((done) => {
    const frame = (now) => {
      const gone = (now - last) / 1000, dt = Math.min(0.05, gone);
      last = now;
      pen.clearRect(0, 0, 330, 330);
      for (const d of dust) { pen.globalAlpha = 0.25 + 0.3 * Math.sin(now / 600 + d.p); pen.fillStyle = "#fff"; pen.beginPath(); pen.arc(d.x, d.y + Math.sin(now / 1400 + d.p) * 5, d.r, 0, 7); pen.fill(); }
      if (from) {
        const t = Math.min(1, (now - from) / LINE), ease = t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2, most = looking.over && !looking.link ? 1 : looking.version ? 0.35 + 0.65 * looking.part : 0.35;
        full = Math.max(full, Math.min(ease, full + gone * 1.6, most));
        const x = 44 + 242 * full;
        bar.style.width = full * 100 + "%";
        if (full < 1 && Math.random() < dt * 60) sparks.push({ x, y: 274, u: -30 - Math.random() * 70, v: -20 - Math.random() * 60, l: 1 });
        const glow = pen.createRadialGradient(x, 275, 0, x, 275, 15);
        glow.addColorStop(0, "rgba(255,225,205,.95)"); glow.addColorStop(0.25, half); glow.addColorStop(1, none);
        pen.globalAlpha = 1; pen.fillStyle = glow; pen.fillRect(x - 15, 260, 30, 30);
        if (full >= 1) done();
      }
      for (const s of sparks) { s.l -= dt * 1.7; s.x += s.u * dt; s.y += s.v * dt; s.v += 90 * dt; if (s.l > 0) { pen.globalAlpha = s.l; pen.fillStyle = hue; pen.beginPath(); pen.arc(s.x, s.y, 1.3, 0, 7); pen.fill(); } }
      if (!over) requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  });
  if (!updated) {
    await sleep(450);
    spell("NYX");
    setTimeout(() => under("LIBRARY"), 150);
    await sleep(1000);
  }
  from = performance.now();
  if (updated) under(`Updated to version ${version}`);
  await sleep(updated ? 0 : 450);
  spell("SETUP").then(() => { if (!updated && !looking.version) under("Your keys, your bot, your server"); });
  const words = setInterval(() => { if (looking.version && !looking.link) under(looking.part < 1 ? `Getting version ${looking.version}` : "Starting the new version"); }, 120);
  const late = setTimeout(() => { $("#skip").hidden = looking.over; }, 9000);
  await Promise.race([ended, new Promise((done) => { $("#skip").onclick = () => { looking.stop.abort(); done(); }; })]);
  await looking.end;
  clearInterval(words);
  clearTimeout(late);
  $("#skip").hidden = true;
  if (looking.link) return false;
  await sleep(updated ? 650 : 260);
  over = true;
  return true;
}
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

const pictures = ["isle.webp", ...LOGOS.map((name) => `logos/${name}.webp`)].map((src) => Object.assign(new Image(), { src }));
const pictured = () => Promise.all(pictures.map((i) => i.decode().catch(() => {})));
wear("Ember");
tell("ready");
if (document.hidden) await new Promise((done) => { document.addEventListener("visibilitychange", () => { if (!document.hidden) done(); }); });
await Promise.race([Promise.all([document.fonts.load("800 20px Anybody"), document.fonts.load("400 16px Figtree"), document.fonts.load("500 13px Roboto Mono"), pictured()]), sleep(1500)]);
if (shell) {
  const shown = new Promise((done) => { shell.addEventListener("message", (e) => { if (e.data === "show") done(); }); });
  await new Promise((done) => { requestAnimationFrame(() => requestAnimationFrame(done)); });
  tell("painted");
  await Promise.race([shown, sleep(2000)]);
}
document.documentElement.classList.add("begun");
awake();
const hello = await post("/hello"), updated = asked.has("new");
new EventSource("/alive?pass=" + encodeURIComponent(pass));
S.password = mine = hello.password || "";
$("#version").textContent = hello.version ? "Version " + hello.version : "";
draw();
let go = true;
if (calm) { await looking.end; go = !looking.link; } else go = await startup(hello.version || "", updated);
if (!go) location.replace(looking.link.replace("/#", "/?new#"));
else {
  open();
  draw(true, 1);
  if (calm) document.documentElement.classList.add("landed");
  if (updated) setTimeout(() => toast(`Updated to version ${hello.version}`), calm ? 0 : 900);
  if (!hello.ok) $("#page").prepend(h("div.item.bad", {}, h("span.sign.bad", {}, "!"), h("div", {}, h("b", {}, "This window is from an older start"), h("small", {}, "Close it and open Nyx Setup again."))));
}
if (testing) window.setup = { S, to, draw, facts, show, toast, ask };
