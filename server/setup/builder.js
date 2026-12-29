// The page Builder in the dashboard: puts a whole Discord server together, with a picture of it next to it that can be clicked.
import { h, pic, svg } from "./art.js";
import { glyph } from "./badge.js";
import { cards } from "./cards.js";

const HEADS = {
  see: "Who it's for", in: "Category", use: "Use a channel you already have", front: "Channel names", head: "Category names", theme: "Color", topics: "What people can ask about", quiets: "When nobody writes", keep: "After it's closed", most: "How many one person can have open", extras: "Extras", ping: "Who gets pinged",
  rest: "Your other channels", hide: "Hide them from everyone else", flags: "Safety", spare: "Keep some of them", drop: "Delete these too", "form:topic": "Change a topic", "form:ask": "Questions", "form:note": "Messages the bot writes", "works:0": "Executors your script works with", "works:1": "More that work", "broken:0": "Executors that won't work", "broken:1": "More that won't work", "broken:2": "Old ones that won't work", lists: "How the lists look", checks: "Does your script check the executor?",
};
const ICONS = { home: "layout-template", rooms: "hash", roles: "users", style: "palette", texts: "align-left", pics: "image", desk: "ticket", works: "monitor", mine: "folder-check", more: "settings" };
const KINDS = { 2: "volume-2", 5: "megaphone", 15: "message-square" }, HIDDEN = ["team", "crew", "customer", "tester"];
const PICS = [["moving", "Moving", "Nyx banners that move"], ["still", "Still", "The same ones, as pictures"], ["none", "No pictures", "Only words"]];
const HOW = { moving: "Moving", still: "Still", none: "No picture", yours: "Yours stays", own: "Your own", link: "Your own", off: "Needs boosts" };
const RANKS = { team: ["Your team", "They see the team's channels and answer tickets"], give: ["You give them to people", "Without any rights"], gate: ["For everyone who read the rules", ""], pick: ["People pick them", "With a button, to get pinged for something"] };
const SHAPES = { icon: [1, 512], banner: [16 / 9, 1920], splash: [16 / 9, 1920] }, PART = 280000;
const nap = (ms) => new Promise((r) => setTimeout(r, ms));
const some = (n, one, more = one + "s") => `${n} ${n === 1 ? one : more}`;

export function builder({ where, ask, post, sheet, side, shut, sure, toast, doing, line, spoken, written, calm, old, settings, quit }) {
  let box = null, foot = null, v = null, now = null, bot = "", place = "home", want = "", late = "", open = "", turn = 0, writing = null, steps = [], looked = 0, card = null, back0 = { said: "" }, left = null, right = null, drag = "", fresh = null;
  const own = new Map(), sent = new Map();
  const { strip, inside, said, drawn, form, act, many, control, smile } = cards({ where, quit, what: "server", prefix: "srv|nyx|", ask, post, heads: (id) => HEADS[id] || HEADS[id.split(":")[0]], lists: () => (v ? { channels: v.channels, roles: v.ranked } : { channels: [], roles: [] }), colors: () => (v ? v.tones : {}), opens: (id) => /^(form:|open$|go:pic$|rooms$)/.test(id), faces: true, spoken: (t) => spoken(t.replaceAll("<@0>", "@them")), written, sheet, shut, toast, doing, line, show, mark: () => turn });
  // a file that misses its spot would open in the window instead of the app
  for (const kind of ["dragover", "drop"]) document.addEventListener(kind, (e) => { if ([...e.dataTransfer.types].includes("Files")) e.preventDefault(); });
  const plain = (text) => String(text).replace(/^#+ |<a?:\w+:\d+> ?|\*\*/g, "").replace(/^[^\p{L}\p{N}]+/u, ""), rooms = () => v.groups.flatMap((g) => g.rooms), find = (id) => rooms().find((r) => r.id === id);
  const going = () => !!now && ["going", "waiting"].includes(now.state) && v.going;

  // ---- pictures ----
  const art = (file) => `/art/${file}?color=${v.color.replace("#", "")}`, stilled = (file) => file.replace(/\.gif$/, ".png");
  function photo(p, moves) {
    const none = (icon, words) => h("span.n-none", {}, glyph(icon, 20), words && h("small", {}, words));
    if (!p || p.how === "none") return none("image-off", "");
    if (p.how === "link") return none("link", "From your link");
    if (p.how === "yours") return p.id === "icon" && v.icon ? h("img", { src: v.icon, alt: "" }) : none("check", "");
    if (p.how === "own") {
      const e = h("img", { alt: "" }), key = p.from || p.id;
      if (own.has(key)) e.src = own.get(key);
      else if (!sent.has(key)) {
        sent.set(key, true);
        ask("server", { key: "own:" + key }).then((back) => { sent.delete(key); if (back.ok) { own.set(key, `data:${back.picture.type};base64,${back.picture.data}`); for (const i of document.querySelectorAll(`img[data-own="${key}"]`)) i.src = own.get(key); } });
      }
      e.dataset.own = key;
      return e;
    }
    return h("img", { src: art(moves && !calm ? p.art : stilled(p.art)), alt: "", draggable: "false" });
  }
  // cut to the shape Discord shows, and not bigger than it has to be. What moves stays the way it is
  async function fitted(file, id) {
    if (!/^image\/(png|jpeg|gif|webp)$/.test(file.type)) throw new Error("That isn't a picture Discord takes. Use PNG, JPG, GIF or WebP.");
    const [shape, most] = SHAPES[id] || [0, 1600], bits = file.type === "image/gif" ? null : await createImageBitmap(file).catch(() => null);
    if (file.type === "image/gif") return file;
    if (!bits) throw new Error("This picture can't be opened. Save it again as PNG or JPG.");
    const { width: W, height: H } = bits, w = shape ? Math.min(W, H * shape) : W, t = shape ? w / shape : H, small = Math.min(1, most / w);
    if (file.type !== "image/webp" && small === 1 && Math.abs(w - W) < 2 && Math.abs(t - H) < 2 && file.size < 1.2e6) return file;
    const c = h("canvas", { width: String(Math.round(w * small)), height: String(Math.round(t * small)) }), g = c.getContext("2d");
    g.imageSmoothingQuality = "high";
    g.drawImage(bits, (W - w) / 2, (H - t) / 2, w, t, 0, 0, c.width, c.height);
    const save = (type) => new Promise((done) => c.toBlob(done, type, 0.92)), first = await save(file.type === "image/jpeg" ? "image/jpeg" : "image/png");
    return first.size < 1.2e6 ? first : save("image/jpeg");
  }
  async function upload(id, file, tell) {
    try {
      const body = await fitted(file, id);
      if (body.size > v.most) throw new Error(`Pictures can be up to ${v.most / 1e6} MB here. For a bigger one, use a link.`);
      const text = await new Promise((done, bad) => { const r = new FileReader(); r.onload = () => done(r.result); r.onerror = () => bad(new Error("This file can't be read.")); r.readAsDataURL(body); }), data = text.slice(text.indexOf(",") + 1), all = Math.ceil(data.length / PART);
      for (let i = 0; i < all; i++) {
        tell(`Uploading, ${Math.round((i / all) * 100)}%`);
        const back = await ask("server", { key: "picture:" + id, values: { picture: { type: body.type, data: data.slice(i * PART, (i + 1) * PART), part: i, last: i === all - 1 } } });
        if (back.late) return;
        if (!back.ok) throw new Error(back.message);
        if (i < all - 1) continue;
        own.set(id, text);
        show(back, true);
      }
    } catch (problem) {
      tell("");
      toast(problem.message || "That didn't work.");
    }
  }
  function dropped(e, id, tell) {
    const file = h("input", { type: "file", accept: "image/png,image/jpeg,image/gif,image/webp", hidden: true, onchange: () => { if (file.files[0]) upload(id, file.files[0], tell); file.value = ""; } });
    e.append(file);
    e.addEventListener("dragover", (x) => { if ([...x.dataTransfer.types].includes("Files")) { x.preventDefault(); e.classList.add("n-over"); } });
    e.addEventListener("dragleave", (x) => { if (!e.contains(x.relatedTarget)) e.classList.remove("n-over"); });
    e.addEventListener("drop", (x) => { x.preventDefault(); e.classList.remove("n-over"); if (x.dataTransfer.files[0]) upload(id, x.dataTransfer.files[0], tell); });
    return () => file.click();
  }

  // ---- the server, the way Discord shows it ----
  function preview() {
    const at = open === "#ticket" ? v.ticket : find(open);
    if (open && !at) open = "";
    const e = !open ? list() : open === "#ticket" ? chat({ title: v.asks, type: 0, topic: "Only they and your team see this" }, v.ticket) : chat(at, (v.notes[open] || {}).card, v.pics.find((p) => p.id === open));
    return h("div.n-guild", {}, e);
  }
  function top() {
    const icon = v.pics.find((p) => p.id === "icon"), banner = v.pics.find((p) => p.id === "banner"), up = banner && ["moving", "still", "own", "link"].includes(banner.how);
    return h("div.n-gtop" + (up ? ".n-tall" : ""), {}, up && photo(banner, true), h("span.n-gicon", {}, icon.how === "none" ? (v.icon ? h("img", { src: v.icon, alt: "" }) : v.name.slice(0, 1).toUpperCase()) : photo(icon, true)), h("b", {}, v.name));
  }
  function row(r) {
    const made = now && (now.ids || []).includes(r.id), building = going() && !now.back, e = h("button.n-gch" + (building && !made ? ".n-soon" : "") + (building && made ? ".n-made" : ""), {
      type: "button", draggable: building ? null : "true", "data-room": r.id, title: r.topic || null, onclick: () => step(r.id),
      ondragstart: (x) => { drag = r.id; x.dataTransfer.effectAllowed = "move"; x.dataTransfer.setData("text/plain", r.title); e.classList.add("n-held"); }, ondragend: () => { drag = ""; e.classList.remove("n-held"); for (const y of right.querySelectorAll(".n-above, .n-below, .n-into")) y.classList.remove("n-above", "n-below", "n-into"); },
    }, glyph(KINDS[r.type] || "hash", 17), h("span", {}, r.title), HIDDEN.includes(r.see) && h("span.n-glock", { title: "Not for everyone" }, pic("lock", 2.4)), r.theirs ? h("em", { title: "This channel is yours already. What's in it stays" }, "yours") : v.old && !r.there && !building && h("em.n-gnew", { title: "Not in Discord yet" }, "new"));
    return e;
  }
  function part(g) {
    const e = h("div.n-gpart", { "data-part": g.id }, h("h4", {}, g.title), g.rooms.map(row));
    if (!v.parts.some((p) => p.id === g.id)) return e;
    const spot = (y) => { const all = [...e.querySelectorAll(".n-gch")].filter((x) => x.dataset.room !== drag), i = all.findIndex((x) => { const a = x.getBoundingClientRect(); return y < a.top + a.height / 2; }); return [all, i < 0 ? all.length : i]; };
    const wipe = () => { e.classList.remove("n-into"); for (const x of e.querySelectorAll(".n-above, .n-below")) x.classList.remove("n-above", "n-below"); };
    e.addEventListener("dragover", (x) => {
      if (!drag) return;
      x.preventDefault();
      wipe();
      const [all, i] = spot(x.clientY);
      if (all.length === 0) e.classList.add("n-into"); else all[Math.min(i, all.length - 1)].classList.add(i < all.length ? "n-above" : "n-below");
    });
    e.addEventListener("dragleave", (x) => { if (!e.contains(x.relatedTarget)) wipe(); });
    e.addEventListener("drop", (x) => {
      if (!drag) return;
      x.preventDefault();
      wipe();
      const [all, i] = spot(x.clientY), ids = all.map((y) => y.dataset.room), id = drag, held = right.querySelector(`[data-room="${id}"]`);
      ids.splice(i, 0, id);
      if (held) { if (all[i]) all[i].before(held); else e.append(held); }
      act(held || e, "place:" + id, { list: [g.id, ...ids] });
    });
    return e;
  }
  function list() {
    const rest = v.rest.slice(0, 12);
    return [top(), h("div.n-glist", {}, v.groups.filter((g) => g.rooms.length > 0).map(part), rest.length > 0 && h("div.n-gpart.n-grest", {}, h("h4", {}, v.left === "archive" ? "Goes into the archive" : "Yours, they stay the way they are"), rest.map((c) => h("span.n-gch", {}, glyph(KINDS[c.type] || "hash", 17), h("span", {}, c.name))), v.rest.length > rest.length && h("small", {}, `And ${v.rest.length - rest.length} more`)), v.groups.length === 0 && h("p.nothing", {}, "No channels yet. Turn some on under Channels."))];
  }
  function chat(r, note, p) {
    const voice = r.type === 2, who = r.see, parts = note && v.notes[r.id] && v.notes[r.id].bits ? bits(r, v.notes[r.id], p) : null, live = { stats: "see:stats", feed: "see:feed" }[r.place], body = h("div.n-gchat", {}, voice ? h("div.n-gvoice", {}, h("span.n-round.n-large", {}, glyph("volume-2", 27)), h("p", {}, { talk: "Everyone can talk here.", wait: "People wait here until somebody from your team moves them over. Nobody can talk.", call: "Your team brings people in here.", afk: "People who are away end up here.", crew: "Only your team sees this one." }[who] || "A voice channel."))
      : note ? drawn(note, bot, { rows: true, ...(parts || { picture: p && !["none", "link"].includes(p.how) ? h("div.n-gpic", {}, photo(p, true)) : null }) }) : live ? h("div.n-hold", { style: "height:170px" }) : h("div.n-gvoice", {}, h("span.n-round.n-large", {}, glyph(KINDS[r.type] || "hash", 27)), h("p", {}, r.place === "log" ? "The bot writes down here what your team changes." : "The bot writes no message in here. It's all yours."), undo(r.id)));
    if (parts) body.firstChild.append(parts.tools);
    if (live) ask("settings", { key: live }).then((back) => { if (back.ok && body.isConnected) body.replaceChildren(drawn(back.card, bot)); });
    return [h("header.n-ghead", {}, h("button.n-icon", { type: "button", title: "All channels", "aria-label": "All channels", onclick: () => { open = ""; aside(); if (place.startsWith("room:") || String(want).startsWith("room:")) visit("rooms"); } }, pic("back")), glyph(KINDS[r.type] || "hash", 18), h("div", {}, h("b", {}, r.title), r.topic && h("small", {}, r.topic))), body,
      !voice && h("footer.n-gwrite" + (["read"].includes(who) ? ".n-gno" : ""), {}, who === "read" ? [pic("lock", 2.4), "Only your team can write here"] : `Message #${r.title}`)];
  }

  // ---- a message in parts: click one to change it or to take it out ----
  const LEADS = { faq: ["asked", "the questions"], tickets: ["desk", "what people can ask"], roles: ["roles", "the roles people can pick"], rules: ["more", "this button"] };
  // one of them, with a pencil and a bin that show up when it's pointed at
  function bit(e, name, change, remove) {
    const own = h("div.n-bit", {}, e, h("span.n-bdo", {}, h("button", { type: "button", title: "Change it", "aria-label": `Change ${name}`, onclick: () => change(own) }, glyph("pencil", 15)), remove && h("button", { type: "button", title: "Take it out", "aria-label": `Take out ${name}`, onclick: () => remove(own) }, glyph("trash-2", 15))));
    own.addEventListener("click", (x) => { if (!x.target.closest("button, a, textarea, select") && getSelection().isCollapsed) change(own); });
    return own;
  }
  // what it was before is kept, for Undo. It only goes once the server has taken the change
  async function swap(e, r, key, values) {
    const { was } = v.notes[r.id] || { was: { own: {}, art: "" } }, fold = values.text === "" || key.startsWith("pic:"), flat = fold && !calm && e.animate ? e.animate([{ height: e.offsetHeight + "px", opacity: 1 }, { height: "0px", opacity: 0 }], { duration: 210, easing: "cubic-bezier(.3,0,.2,1)", fill: "forwards" }) : null;
    if (flat) e.style.overflow = "hidden";
    steps.push({ room: r.id, was });
    const done = await act(e, key, values);
    if (done) return true;
    steps.pop();
    if (flat) { flat.cancel(); e.style.overflow = ""; }
    return false;
  }
  function undo(id) {
    const last = steps.filter((s) => s.room === id).at(-1);
    return last && h("button.n-gtool", { type: "button", onclick: async (x) => { if (await act(x.currentTarget, "bits:" + id, last.was)) { steps.splice(steps.indexOf(last), 1); aside(); } } }, glyph("undo-2", 15), "Undo");
  }
  // the words of one part, right where they are
  function editor(at, r, spot, raw, { title = false, list = "" } = {}) {
    if (writing && writing.e.isConnected) {
      if (writing.input.value !== writing.raw) { writing.input.focus(); return toast("Save or cancel the part you're changing first."); }
      writing.stop();
    }
    const input = title ? h("input", { type: "text", value: raw, maxlength: "150", "aria-label": "Title" }) : h("textarea", { rows: "1", maxlength: "3000", "aria-label": "Text" }, raw), save = h("button.go.small", { type: "button" }, "Save"), names = h("small"), grow = () => { if (!title) { input.style.height = "auto"; input.style.height = input.scrollHeight + 2 + "px"; } };
    const known = { server: "your server's name", places: "the list of your channels", executors: "the executors that work", broken: "the ones that don't", needs: "what your script needs", script: "your script's line" }, targets = rooms().filter((x) => x.type !== 2 && !HIDDEN.includes(x.see) && x.id !== r.id);
    const tell = () => { names.textContent = [...new Set([...input.value.matchAll(/\{(\w+)\}/g)].map((m) => m[1]))].map((n) => { const to = rooms().find((x) => x.id === n); return to || known[n] ? `{${n}} is ${to ? "#" + to.title : known[n]}.` : `{${n}} isn't known.`; }).concat(list === "places" && !raw.includes("{places}") ? ["This list doesn't add new channels by itself anymore once you change it."] : []).join(" "); };
    const link = !title && targets.length > 0 && h("select", { "aria-label": "Link a channel", onchange: () => { const word = `{${link.value}}`, a = input.selectionStart; input.setRangeText(word, a, input.selectionEnd, "end"); link.value = ""; tell(); grow(); input.focus(); } }, h("option", { value: "" }, "Link a channel"), targets.map((x) => h("option", { value: x.id }, "#" + x.title)));
    const stop = () => { if (writing && writing.e === e) writing = null; e.replaceWith(at); }, go = async () => {
      const text = input.value.trim();
      if (text === raw.trim()) return stop();
      if (!text && spot === "new") return stop();
      if (await swap(e, r, `bit:${r.id}:${spot}`, { text, ...(spot === "new" || title ? {} : { was: raw }) })) writing = null;
    };
    save.onclick = go;
    const e = h("div.n-gedit", {}, input, names, h("div.n-gmore", {}, link, list === "works" && h("button.link", { type: "button", onclick: () => { stop(); visit(v.pages.some((p) => p.id === "works") ? "works" : "more"); } }, "Pick executors"), list === "script" && h("button.link", { type: "button", onclick: () => { stop(); form("form:script"); } }, "Change your script's line")), h("div.row", {}, save, h("button.go.small.calm", { type: "button", onclick: stop }, "Cancel"), spot !== "new" && h("button.link.n-gout", { type: "button", onclick: () => { input.value = ""; go(); } }, "Take it out")));
    e.addEventListener("keydown", (x) => {
      if (x.key === "Escape") { x.preventDefault(); x.stopPropagation(); stop(); }
      if (x.key === "Enter" && (title || x.ctrlKey || x.metaKey)) { x.preventDefault(); go(); }
    });
    input.addEventListener("input", () => { tell(); grow(); });
    writing = { e, input, raw, stop };
    at.replaceWith(e);
    tell();
    grow();
    input.focus({ preventScroll: true });
    input.setSelectionRange(input.value.length, input.value.length);
    e.scrollIntoView({ block: "nearest" });
  }
  // everything in the message but the line about who made the bot, which stays
  function bits(r, note, p) {
    const has = note.bits.length > 0, titled = note.head.on, picture = p && p.how !== "none" ? bit(h("div.n-gpic", {}, photo(p, true)), "the picture", () => choice(p, pick), (e) => swap(e, r, "pic:" + r.id, { list: ["none"] })) : null, pick = p ? dropped(picture || h("i"), p.id, () => {}) : null;
    const lines = () => h("div.n-bits", {}, note.bits.map((b) => {
      const e = bit(said(b.says), "this part", (at) => editor(at, r, b.id, b.raw, { list: b.list }), (at) => swap(at, r, `bit:${r.id}:${b.id}`, { text: "", was: b.raw }));
      if (b.gap) e.classList.add("n-apart");
      return e;
    })), tool = (icon, name, run) => h("button.n-gtool", { type: "button", onclick: run }, glyph(icon, 15), name), tools = h("div.n-gtools", {}, tool("plus", "Add a line", () => editor(tools, r, "new", "")), !titled && tool("type", note.head.drawn ? "Change the title" : "Add a title", () => editor(tools, r, "title", note.head.drawn ? note.head.raw : "", { title: true })), p && p.how === "none" && tool("image", "Add a picture", () => choice(p, pick)), undo(r.id));
    return {
      picture, texts: (text, i) => (i === 0 && titled ? bit(said(text), "the title", (at) => editor(at, r, "title", note.head.raw, { title: true }), (at) => swap(at, r, `bit:${r.id}:title`, { text: "" })) : i === (titled ? 1 : 0) && has ? lines() : /Created by \[/.test(text) ? h("div.n-gsign", { title: "This line always stays" }, said(text)) : null), tools,
      buttons: (e) => (LEADS[r.id] ? bit(e, LEADS[r.id][1], () => visit(LEADS[r.id][0])) : e),
    };
  }

  // ---- the left side ----
  const block = (name, words, ...rest) => h("section.n-card", {}, h("header", {}, h("div", {}, h("h2", {}, name), words && h("p", {}, words))), ...rest);
  const visit = (key) => { want = late = key; return load0("go:" + key); };
  function step(id) {
    open = id;
    aside();
    if (id !== "#ticket") visit("room:" + id);
  }
  const buttons = (list, calmer) => {
    const main = !calmer && list.find((x) => [1, 3, 5].includes(x.style)), all = list.filter((x) => x.custom_id !== "panel").map((x) => h("button.go.small" + (x === main ? "" : ".calm") + (x.style === 4 ? ".n-red" : ""), { type: "button", disabled: x.disabled === true, onclick: (e) => press(x, e.currentTarget) }, x.label, x.style === 5 && pic("out")));
    return all.length > 0 && h("div.row.n-does", {}, all);
  };
  function press(x, e) {
    if (x.style === 5) return post("/open", { discord: x.url });
    const id = strip(x.custom_id);
    if (id.startsWith("form:")) return form(id);
    if (["run", "going", "undo-run", "undoing"].includes(id)) return begin(id, e);
    if (id === "team") return act(e, id, {}).then((ok) => ok && ask("server", { key: "look" })).then((back) => { if (back && back.ok && card) { card = back.card; paint(); } });
    if (id === "go:home" && side.open) return shut();
    return act(e, id, {});
  }

  const lefts = {
    home() {
      const yours = v.parts.flatMap((p) => p.rooms).filter((r) => r.theirs && r.on), kind = v.kinds.find((k) => k.id === v.kind);
      return [
        yours.length > 0 && !v.old && h("div.item.carry", {}, glyph("folder-check", 20), h("div", {}, h("b", {}, yours.length === 1 ? "One of your channels becomes part of it" : `${yours.length} of your channels become part of it`), h("small", {}, `${yours.slice(0, 4).map((r) => (r.voice ? "" : "#") + r.name).join(", ")}${yours.length > 4 ? ` and ${yours.length - 4} more` : ""}. What's written in them stays, and nothing of yours is deleted.`)), h("button.go.small.calm", { type: "button", onclick: () => visit("mine") }, "Look at it")),
        block("Pick a template", "The bot makes the channels, the roles and the messages in them. You can change all of it, before and after.",
          h("div.n-temps", { role: "radiogroup", "aria-label": "Template" }, v.kinds.map((k) => h("button", { type: "button", role: "radio", "aria-checked": String(k.id === v.kind), onclick: (e) => k.id !== v.kind && act(e.currentTarget, "kind", { list: [k.id] }) }, h("i.n-emo", {}, k.icon), h("span", {}, h("b", {}, k.name), h("small", {}, k.about)))))),
        v.kind !== "own" && block("How big", "", h("div.n-opts", { role: "radiogroup", "aria-label": "How big" }, v.sizes.map((s) => h("button", { type: "button", role: "radio", "aria-checked": String(s.id === v.size), onclick: (e) => s.id !== v.size && act(e.currentTarget, "size", { list: [s.id] }) }, h("b", {}, s.name), h("small", {}, s.about))))),
        h("p.say", {}, `${kind ? kind.name : "This"} has ${some(rooms().length, "channel")} and ${some(v.roles.length, "role")} now. Click a channel on the right to see what's in it and to change it, or drag it somewhere else.`),
      ];
    },
    rooms: () => v.parts.map((p) => {
      const on = p.rooms.filter((r) => r.on), send = many("on:" + p.id, () => [...grid.querySelectorAll("input")]), grid = h("div.n-rooms", {}, p.rooms.map((r) => {
        const i = h("input", { type: "checkbox", value: r.id, "aria-label": r.name, onchange: () => send(grid) });
        i.defaultChecked = r.on;
        return h("div.n-room" + (r.on ? "" : ".n-less"), {}, h("label", { title: r.about }, i, r.icon && h("i.n-emo", {}, r.icon), h("span", {}, h("b", {}, r.name), h("small", {}, r.theirs ? "Your own, it stays" : r.about))), r.on && h("button.n-icon", { type: "button", title: `Change ${r.name}`, "aria-label": `Change ${r.name}`, onclick: () => step(r.id) }, pic("more")));
      }));
      return h("section.n-card.n-part", {}, h("header", {}, h("h2", {}, p.icon && h("i.n-emo", {}, p.icon), p.name, h("em.pill", {}, `${on.length} of ${p.rooms.length}`)), h("span.n-right", {}, h("button.n-icon", { type: "button", title: "Rename it", "aria-label": `Rename ${p.name}`, onclick: () => form("form:part:" + p.id) }, glyph("pencil", 16)), h("button.go.small.calm", { type: "button", onclick: () => form("form:add:" + p.id) }, pic("fresh"), "Add your own"))), grid);
    }),
    room(all) {
      const id = place.slice(5), r = v.parts.flatMap((p) => p.rooms).find((x) => x.id === id) || { name: "", icon: "", on: false }, at = Object.fromEntries(all.filter((c) => c.type === 1).flatMap((c) => c.components).filter((c) => c.custom_id).map((c) => [strip(c.custom_id), c])), p = v.pics.find((x) => x.id === id);
      const about = h("div", {}), quiet = at["quiet:" + id], writes = !!quiet && quiet.label === "No message", words = writes && h("div", {}), text = all.filter((c) => c.type === 10).slice(1).map((c) => c.content).filter((t) => !(back0.said && t.endsWith(back0.said)) && !/Created by/.test(t)).join("\n").split("\n").filter((t) => t && !t.startsWith("**") && !t.startsWith("The bot ")).concat(r.on ? [] : ["Your server doesn't get this channel."]).join("\n"), menus = all.filter((c) => c.type === 1 && c.components[0].type !== 2 && !/^(go$|form:bit:)/.test(strip(c.components[0].custom_id))).map((c) => c.components[0]);
      Object.assign(about, { small: true });
      if (words) Object.assign(words, { small: true, words: "Save the message", more: h("button.link", { type: "button", onclick: (e) => act(e.currentTarget, "quiet:" + id, {}) }, "Take the message out") });
      if (r.on) form("form:room:" + id, about);
      if (words) form("form:note:" + id, words);
      // for a message somebody deleted. One that's still there is only posted again after a question
      const again = at["again:" + id] && h("button.go.small.calm.n-repost", { type: "button", onclick: async (e) => {
        const b = e.currentTarget, back = await doing(b, () => ask("server", { key: "again:" + id }));
        if (!back) return;
        if (!/^again:/.test(back.page)) return show(back, true);
        if (await sure("The message is still there", "Nobody deleted it. You can still post it again: the new one goes to the bottom, and the old one goes away.", "Post it again", "Leave it")) act(b, `again:${id}:new`, {});
      } }, glyph("refresh-cw", 16), writes ? "Post the message again" : "Post the stats again");
      const moves = [at["up:" + id], at["down:" + id], at["flip:" + id], at["plain:" + id], at["drop:" + id]].filter(Boolean);
      return [
        h("button.link.n-back", { type: "button", onclick: () => { open = ""; visit("rooms"); } }, pic("back"), "All channels"),
        h("section.n-card", {}, h("header", {}, h("h2", {}, r.icon && h("i.n-emo", {}, r.icon), r.name), h("div.n-top2", {}, again, h("em.pill" + (r.on ? ".good" : ""), {}, r.on ? "It's in" : "Left out"))), text && h("div.n-lead", {}, said(text)), r.on && [about, menus.map((c) => control(c))], buttons(r.on ? moves : moves.filter((x) => !/^(up|down):/.test(strip(x.custom_id))))),
        r.on && !writes && at["form:note:" + id] && h("section.n-card", {}, h("header", {}, h("div", {}, h("h2", {}, "The bot writes nothing in it"), h("p", {}, r.theirs ? "It's your own channel, so the bot leaves it alone. It can still write a message in it if you want." : "People and your team fill it. The bot can write a first message if you want."))), h("div.row.n-does", {}, h("button.go.small.calm", { type: "button", onclick: (e) => (quiet ? act(e.currentTarget, "quiet:" + id, {}) : form("form:note:" + id)) }, quiet ? "Let the bot write one" : "Write a message"))),
        words && h("section.n-card", {}, h("header", {}, h("div", {}, h("h2", {}, "What the bot writes in it"), h("p", {}, "Click a part of it on the right to change only that, or to take it out. Discord gets it when you update your server, and nothing is posted twice."))), words),
        r.on && at["set|nyx|go:github"] && h("section.n-card.n-hub", {}, h("header", {}, h("div", {}, h("h2", {}, "Post updates from GitHub"), h("p", {}, "Publish a release or upload a change, and the bot posts what you wrote about it in here."))), h("div.row.n-does", {}, h("button.go.small.calm", { type: "button", onclick: () => settings("github") }, glyph("git-branch", 16), "Connect GitHub"))),
        r.on && writes && p && pictures([p], "Picture above the message"),
      ];
    },
    roles() {
      const ticked = new Map(), send = many("ranks", () => [...ticked.values()], () => v.ranks.filter((x) => (ticked.has(x.id) ? ticked.get(x.id).checked : x.on)).map((x) => x.id));
      return [Object.entries(RANKS).map(([kind, [name, words]]) => {
        const all = v.ranks.filter((r) => r.kind === kind);
        if (all.length === 0) return null;
        return block(name, words, h("div.n-rooms", {}, all.map((r) => {
          const i = h("input", { type: "checkbox", "aria-label": r.name, onchange: () => send(i.closest(".n-room")) });
          i.defaultChecked = r.on;
          ticked.set(r.id, i);
          return h("div.n-room" + (r.on ? "" : ".n-less"), {}, h("label", {}, i, h("i.n-dot2", { style: `background:${r.color || "#99a0ab"}` }), h("span", {}, h("b", {}, r.icon && h("i.n-emo", {}, r.icon), r.name), r.about && h("small", {}, r.about))), h("button.n-icon", { type: "button", title: `Change ${r.name}`, "aria-label": `Change ${r.name}`, onclick: () => form("form:rank", null, { list: [r.id] }) }, glyph("pencil", 16)));
        })));
      }), h("div.row", {}, h("button.go.small", { type: "button", onclick: () => form("form:rank:new") }, pic("fresh"), "Add a role"))];
    },
    texts(all) {
      const list = all.filter((c) => c.type === 1).flatMap((c) => c.components), c = list.find((x) => strip(x.custom_id || "") === "form:note");
      return [block("Texts", "The bot writes these, and changes them when you update your server. Click one to put in your own words.", c ? h("div.n-words", {}, c.options.map((o) => h("button", { type: "button", onclick: () => step(o.value) }, h("span", {}, o.emoji && smile(o.emoji), h("span", {}, o.label, h("small", {}, v.notes[o.value] ? v.notes[o.value].title : "No message in it"))), o.description === "Yours" && h("em.pill.good", {}, "Yours"), pic("more")))) : h("p.nothing", {}, "None of your channels has a message."), buttons(list.filter((x) => x.type === 2)))];
    },
    mine(all) {
      const list = rooms().filter((r) => r.theirs), names = { log: "Staff log", feed: "Activity", stats: "Stats" };
      return [
        list.length > 0 && block("These become part of it", "What's written in them stays. They only get a new name and a new place.", h("div.n-words", {}, list.map((r) => h("button", { type: "button", onclick: () => step(r.id) }, h("span", {}, glyph(KINDS[r.type] || "hash", 18), h("span", {}, r.was, h("small", {}, r.was === r.title ? "Keeps its name" : `Gets the name ${r.title}`))), names[r.place] && h("em.pill.good", {}, names[r.place]), pic("more"))))),
        other(all, "mine"),
      ];
    },
    pics: () => [
      everywhere(),
      v.wide && v.wide.length > 1 && pictures(v.wide.slice(1), "A whole category", "One picture for every banner in it. It comes before the one for all."),
      pictures(v.pics.filter((p) => !SHAPES[p.id]), "One channel", "A channel's own picture always comes first."), pictures(v.pics.filter((p) => SHAPES[p.id]), "Your server itself", "Drop a picture on one of them to use your own."),
    ],
  };
  // one choice for every banner: the Nyx ones, none, or a picture of their own
  function everywhere() {
    const all = (v.wide || [])[0], hint = all && (all.set ? (v.all === "own" ? "In use" : "Not in use") : "PNG, JPG, WebP or a GIF that moves"), small = h("small", {}, hint), frame = all && h("button.n-frame", { type: "button", "aria-label": "Your own picture for all banners" }, all.set ? photo({ id: "all", how: all.set === "file" ? "own" : "link" }) : h("span.n-none", {}, glyph("upload", 20), h("small", {}, "Click, or drop a picture here"))), spot = all && h("div.n-shot.n-all", { "data-pic": "all", "data-how": all.how }, frame, h("div", {}, h("b", {}, "Your own for all"), small));
    const pick = spot && dropped(spot, "all", (words) => { small.textContent = words || hint; }), list = all ? [...PICS, ["own", "Your own", "One picture for all of them"]] : PICS;
    if (spot) frame.onclick = () => choice(all, pick);
    return block("All banners", "The Nyx ones show an island at night, in your color. Or use one picture of your own for all of them.",
      h("div.n-opts" + (all ? ".n-two" : ""), { role: "radiogroup", "aria-label": "All banners" }, list.map(([id, name, words]) => h("button", { type: "button", role: "radio", "aria-checked": String(v.all === id), onclick: (e) => (id === "own" && !all.set ? pick() : act(e.currentTarget, "pics", { list: [id] })) }, h("b", {}, name), h("small", {}, words)))),
      spot, v.kept > 0 && h("div.n-kept", {}, h("p", {}, `${some(v.kept, "category or channel has", "categories and channels have")} a choice of ${v.kept === 1 ? "its" : "their"} own, so this doesn't change ${v.kept === 1 ? "it" : "them"}.`), h("button.link", { type: "button", onclick: (e) => act(e.currentTarget, "wide", {}) }, "Use this for all of them")));
  }
  const wordOf = (p) => (!p.from ? HOW[p.how] : p.from === "all" ? "The one for all" : "Its category's");
  function pictures(list, name, about = "Drop a picture on it to use your own.") {
    if (list.length === 0) return null;
    return block(name, about, h("div.n-shots" + (list.some((p) => SHAPES[p.id]) ? ".n-dress" : ""), {}, list.map((p) => {
      const small = h("small", {}, wordOf(p)), frame = h("button.n-frame", { type: "button", "aria-label": `Change the picture: ${p.name}`, "data-shape": SHAPES[p.id] ? p.id : null, onmouseenter: () => swap(true), onmouseleave: () => swap(false) }, photo(p)), e = h("div.n-shot", { "data-pic": p.id, "data-how": p.how }, frame, h("div", {}, h("b", {}, p.icon && h("i.n-emo", {}, p.icon), p.name), small));
      const pick = dropped(e, p.id, (words) => { small.textContent = words || wordOf(p); }), swap = (on) => { if (p.how === "moving" && !calm) frame.replaceChildren(photo(p, on)); };
      frame.onclick = () => choice(p, pick);
      return e;
    })));
  }
  function choice(p, pick) {
    const lively = !SHAPES[p.id] || v.lively.includes(p.id), all = p.id === "all", set = (how) => async (e) => { if (await act(e.currentTarget, all ? "pics" : "pic:" + p.id, { list: [how] })) shut(); }, dressing = !!SHAPES[p.id], mine = (v.wide || [])[0];
    const one = (how, name, words) => h("button", { type: "button", role: "radio", "aria-checked": String((all ? v.all : p.set) === how), onclick: set(how) }, h("b", {}, name), h("small", {}, words));
    sheet(p.name, p.about ? p.about + "." : "", h("div.n-big", { "data-shape": dressing ? p.id : null }, photo(p, true)), p.how === "off" && h("div.item.taken", {}, glyph("alert-triangle", 20), h("div", {}, h("small", {}, "Discord only gives this to servers with enough boosts. The bot puts it in with the next update once yours has them."))),
      h("div.row", {}, h("button.go", { type: "button", onclick: () => { shut(); pick(); } }, glyph("upload", 17), "Use your own"), h("button.go.calm", { type: "button", onclick: () => form("form:art:" + p.id) }, "Use a link")), h("p.say", {}, dressing ? "PNG, JPG or GIF. It gets cut to the right shape by itself." : "PNG, JPG, WebP or a GIF that moves. 1200 x 300 fits best."),
      h("div.n-ask", {}, h("h3", {}, "Or"), h("div.n-opts", { role: "radiogroup", "aria-label": "Picture" }, !all && one("", dressing && p.yours ? "Keep the one I have" : "Like the others", dressing ? "" : `Now that's ${{ moving: "Nyx, moving", still: "Nyx, still", none: "no picture" }[p.like || v.all] || "your own"}`), ["banner", "splash"].includes(p.id) && mine && mine.set && one("all", "The one for all banners", "Your own picture"), lively && one("moving", "Nyx, moving", ""), one("still", "Nyx, still", ""), one("none", dressing ? "Change nothing" : "No picture", ""), all ? p.set && one("own", "Your own", "The one you added") : own.has(p.id) && p.set !== "file" && one("file", "Your own", "The one you added before"))));
  }
  // pages that are drawn from the bot's own card, so new settings there show up here too
  function other(all, spot) {
    const texts = [], asks = h("div.n-asks"), lines = all.filter((c) => c.type !== 14).slice(1);
    let first = true;
    for (const c of lines) {
      if (c.type === 10) { if (first && !/Created by/.test(c.content) && !(back0.said && c.content.endsWith(back0.said))) texts.push(c.content); continue; }
      if (c.type !== 1) continue;
      first = false;
      const menus = c.components.filter((x) => x.type !== 2 && strip(x.custom_id) !== "go");
      asks.append(...menus.map((x) => {
        const e = control(x);
        if (strip(x.custom_id) === "form:note") for (const [i, b] of [...e.querySelectorAll("button")].entries()) b.onclick = (y) => { y.stopImmediatePropagation(); step(x.options[i].value); };
        return e;
      }));
      const some_ = buttons(c.components.filter((x) => x.type === 2));
      if (some_) asks.append(some_);
    }
    const page = v.pages.find((p) => p.id === (spot === "asked" ? "texts" : spot)) || { name: plain(all[0].content), about: "" }, text = spot === "style" ? "" : texts.join("\n\n").replace(spot === "asked" ? /^\u2022.*\n?/gm : /^$/, "").split("\n\n").filter((t) => !/^\*\*(People can ask about:|These become part of it)\*\*/.test(t)).join("\n\n");
    return [spot === "asked" && h("button.link.n-back", { type: "button", onclick: () => visit("texts") }, pic("back"), "All texts"), h("section.n-card.n-talk", {}, h("header", {}, h("div", {}, h("h2", {}, spot === "asked" ? "Quick answers" : page.name), page.about && spot !== "asked" && h("p", {}, page.about))), text && said(text), asks)];
  }

  // ---- building ----
  function work() {
    const done = now.done, all = Math.max(1, now.all, done), waits = now.state === "waiting";
    return h("section.n-card.n-work", { role: "status" }, h("header", {}, h("div", {}, h("h2", {}, waits ? "Discord wants a short break" : now.back ? "Putting everything back" : "Building your server"), h("p", {}, waits ? `It goes on by itself${now.until ? " " + spoken(`<t:${now.until}:R>`) : ""}. You can close the app.` : "You can watch it on the right, and in Discord.")), h("b.n-of", {}, `${Math.min(100, Math.round((done / all) * 100))}%`)), h("div.n-bar2", {}, h("i", { style: `transform:scaleX(${Math.min(1, done / all)})` })), now.problems.length > 0 && h("small", {}, `${some(now.problems.length, "thing")} didn't work so far. You see them at the end.`));
  }
  function result() {
    const all = inside(card), [head, ...rest] = all.filter((c) => c.type !== 14), texts = rest.filter((c) => c.type === 10 && !/Created by|\/server build/.test(c.content)).map((c) => c.content), list = rest.filter((c) => c.type === 1).flatMap((c) => c.components).filter((x) => x.style !== 5 && !/^go:(home|undo)$/.test(strip(x.custom_id || "")));
    return h("section.n-card.n-work.n-done", { role: "status" }, h("header", {}, h("h2", {}, plain(head.content)), h("button.n-icon", { type: "button", title: "Close", "aria-label": "Close", onclick: () => { card = null; paint(); } }, pic("x"))), texts.length > 0 && said(texts.join("\n\n")), h("div.row.n-does", {}, h("button.go.small", { type: "button", onclick: () => post("/open", { discord: "https://discord.com/channels/" + v.id }) }, "Open Discord", pic("out")), buttons(list, true)));
  }
  async function begin(key, e) {
    const back = await doing(e, () => ask("server", { key }));
    if (!back) return;
    shut();
    [card, open] = [null, ""];
    now = { ...back.now, state: "going", back: key.startsWith("undo"), done: key.startsWith("undo-") || key === "run" ? 0 : back.now.done, problems: [], ids: key === "run" && !v.old ? [] : back.now.ids };
    v.going = true;
    paint();
    watch0();
  }
  // asks how far it is. A server that can't work for long at once gets told to go on
  async function watch0() {
    const mine = ++looked, from = Date.now();
    let idle = 0, still = 0;
    for (;;) {
      await nap(now.state === "waiting" ? 4000 : calm ? 250 : 1200);
      if (mine !== looked || !box.isConnected) return;
      const back = await ask("server", { key: "look" });
      if (mine !== looked || !box.isConnected || back.late) return;
      if (!back.ok) { if (++still > 20) { toast(back.message || "Your server doesn't answer."); return; } continue; }
      still = 0;
      const over = !back.busy && ["done", "undone", "stopped"].includes(back.now.state) && (Date.now() - from > 3000 || idle > 0);
      if (over) {
        const last = await ask("server", { key: "go:home", values: { fresh: "1" } });
        if (mine !== looked || !last.ok) return;
        [v, now, card, place, back0] = [last.view, last.now, back.card, "home", last];
        return paint(true);
      }
      idle = back.busy ? 0 : idle + 1;
      if (["going", "waiting"].includes(back.now.state)) { now = back.now; v.going = true; moving(); }
      if (idle >= 2 && back.now.state === "going") { idle = 0; ask("server", { key: now.back ? "undoing" : "going" }); }
    }
  }
  function questions(back) {
    const all = inside(back.card).filter((c) => c.type !== 14), text = all.slice(1).filter((c) => c.type === 10 && !/Created by/.test(c.content)).map((c) => c.content), rows = all.filter((c) => c.type === 1);
    sheet(plain(all[0].content), "", h("div.n-lead", {}, said(text.join("\n\n"))), rows.map((c) => (c.components[0].type === 2 ? buttons(c.components) : control(c.components[0]))));
  }

  // ---- everything together ----
  // at: which page was open when a change was sent. Somebody who went on in the meantime stays where they went
  function show(back, changed, at = turn) {
    if (!box || !box.isConnected) return;
    const had = !!(v && v.notes.works);
    if (back.view) v = back.view;
    if (changed && at !== turn) return void visit(want);
    if (back.now && !going()) now = back.now;
    bot = back.bot || bot;
    if (changed && back.said) toast(plain(back.said).replace(/`/g, "").replace(/\.$/, ""));
    if (["ready", "undo"].includes(back.page)) return questions(back);
    const was = place, name = back.page || place;
    place = /^rooms/.test(name) ? "rooms" : /^pic:/.test(name) ? (place.startsWith("room:") ? place : "pics") : name;
    if (place !== "room:" + open && place.startsWith("room:")) open = place.slice(5);
    if (place === "works" && v.notes.works && (was !== place || !had)) open = "works";
    if (!(back.page && /^pic:/.test(back.page) && place.startsWith("room:"))) back0 = back;
    paint(was !== place);
  }
  function main() {
    if (!v) return [];
    const b = (words, key, more = {}) => h("button.go", { type: "button", onclick: (e) => (["going", "undoing"].includes(key) ? begin(key, e.currentTarget) : act(e.currentTarget, key, {})), ...more }, words, !more.disabled && h("span", { html: svg("next", 2.4) }));
    if (going()) return [h("button.go.calm", { type: "button", disabled: true }, "Working on it")];
    return [v.undo && h("button.link", { type: "button", onclick: (e) => act(e.currentTarget, "go:undo", {}) }, "Undo it all"), v.going ? b("Go on", v.back ? "undoing" : "going") : !v.old ? b("Build it", "check") : v.todo > 0 ? b(`Update my server, ${some(v.todo, "change")}`, "check") : h("button.go.calm", { type: "button", disabled: true }, pic("check", 3), "Your server is up to date")].filter(Boolean);
  }
  function paint(moved) {
    if (!box || !box.isConnected || !v) return;
    const view = box.closest(".n-view"), at = view.scrollTop, spot = place.split(":")[0], things = () => [...left.querySelectorAll("button, input, select, textarea")], held = moved || !left ? -1 : things().indexOf(document.activeElement);
    foot.replaceChildren(...main());
    const rail = h("div.n-pages", { role: "tablist", "aria-label": "Builder" }, v.pages.map((p) => h("button", { type: "button", role: "tab", disabled: going(), title: p.about || null, "aria-selected": String(p.id === (spot === "room" ? "rooms" : spot === "asked" ? "texts" : spot)), onclick: () => { open = p.id === "desk" && find("tickets") ? "tickets" : ""; visit(p.id); } }, glyph(ICONS[p.id] || "settings", 17), h("span", {}, p.name))));
    left = h("div.n-lefts", {}, going() ? work() : [card && result(), (lefts[spot] ? lefts[spot](inside(back0.card).filter((c) => c.type !== 14)) : other(inside(back0.card), spot)).flat(9).filter(Boolean)]);
    aside();
    box.replaceChildren(rail, h("div.n-write.n-make", {}, left, right));
    for (const where of fresh && fresh.spot === place ? fresh.light : []) left.querySelector(where[0] === "." ? where : `[data-ask="${where}"]`)?.classList.add("n-fresh");
    down();
    if (held >= 0) things()[held]?.focus({ preventScroll: true });
    view.scrollTop = moved ? 0 : at;
  }
  // the picture on the right, on its own: what somebody types on the left stays
  let rolled = 0;
  const down = () => { const e = right.querySelector(".n-glist"); if (e) e.scrollTop = rolled; };
  function aside() {
    const was = right, ticket = v.ticket && place === "desk";
    rolled = was?.querySelector(".n-glist")?.scrollTop ?? rolled;
    right = h("div.n-peek", {}, h("h2", {}, open ? "How it looks" : "Your server"), open && (v.notes[open] || {}).bits && h("p.n-ghint", {}, "Click a part to change it or to take it out."), preview(), ticket && h("div.n-chips.n-under", {}, h("button", { type: "button", "aria-pressed": String(open !== "#ticket"), onclick: () => { open = find("tickets") ? "tickets" : ""; aside(); } }, "Where people ask"), h("button", { type: "button", "aria-pressed": String(open === "#ticket"), onclick: () => step("#ticket") }, "An open ticket")));
    if (was && was.isConnected) was.replaceWith(right);
    down();
  }
  // while it builds: only the numbers, and which channels are there
  function moving() {
    left.querySelector(".n-work")?.replaceWith(work());
    for (const e of right.querySelectorAll("[data-room]")) { const made = now.ids.includes(e.dataset.room); e.classList.toggle("n-made", made && !now.back); e.classList.toggle("n-soon", !made && !now.back); }
  }
  async function load0(key) {
    quit();
    const mine = ++turn, back = await ask("server", { key });
    if (mine !== turn || back.late || !box.isConnected) return;
    late = "";
    if (!back.ok) return void toast(back.message);
    show(back);
  }
  async function load(into, more) {
    [box, foot, card, left, right] = [into, more, null, null, null];
    looked++;
    const mine = ++turn, back = await ask("server", { key: "go:" + (late || place) });
    if (mine !== turn || back.late || !box.isConnected) return;
    late = "";
    if (!back.ok) return void box.replaceChildren(back.old ? old() : h("p.nothing", {}, back.message));
    now = null;
    show(back);
    if (going()) watch0();
  }
  // light: what's new there, after an update
  load.open = (spot, light) => { [place, late, open, fresh] = [spot, "", "", { spot, light }]; };
  load.plain = () => { fresh = null; };
  load.leave = () => { looked++; own.clear(); [v, now, place, late, open, fresh] = [null, null, "home", "", "", null]; [writing, steps] = [null, []]; };
  return load;
}
