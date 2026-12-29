// Turns the bot's own cards into something to click: its texts, menus, buttons and forms. The pages Messages and Builder both use it.
import { appMark, h, pic, svg } from "./art.js";
import { glyph } from "./badge.js";
import { chooser } from "./chooser.js";

const FLOAT = 0xe000, DISCORD = /^https:\/\/discord\.com\/[\w/?=&+%.-]{8,400}$/;
// emojis that fit a channel or a role, for people who don't know how to type one
const FACES = "1f44b 1f4dc 1f4e3 1f4e2 1f389 1f4ac 1f4a1 1f9e0 1f41b 1f511 1f6d2 1f3ab 1f381 1f4cc 1f4ca 1f4c8 1f514 1f512 1f6e1-fe0f 2699-fe0f 1f527 1f528 1f9ea 1f9f0 1f4c1 1f4f7 1f3ac 1f3ae 1f579-fe0f 1f3b2 1f3b5 1f3a7 1f3a4 1f50a 1f4de 1f48e 1f451 2b50 2728 1f525 26a1 1f680 1f319 2600-fe0f 1f308 2744-fe0f 1f340 1f30a 1f3c6 1f947 1f3af 1f6a8 26a0-fe0f 2705 274c 2753 1f4b0 1f4b3 1f3f7-fe0f 1f4e6 1f4dd 1f4da 1f517 1f310 1f916 1f47e 1f440 1f64c 1f91d 2764-fe0f 1f49c 1f499 1f49a 1f9e1 1f5a4 1f90d 1f634 2615 1f354 1f431".split(" ").map((x) => String.fromCodePoint(...x.split("-").map((n) => parseInt(n, 16))));

// 0: a logo the bot gets when the message is posted, so it comes from the app until then
export const smile = (e) => (e.id === "0" ? h("span.n-smile", {}, appMark(e.name)) : e.id ? h("img.n-smile", { src: `https://cdn.discordapp.com/emojis/${e.id}.${e.animated ? "gif" : "webp"}?size=48`, alt: e.name === "nyx_logo" ? "" : e.name, title: e.name }) : h("i.n-emo", {}, e.name));
// puts pictures where Discord's own marks for emojis are
export function smiles(out, plain = (text) => text) {
  const walk = document.createTreeWalker(out, NodeFilter.SHOW_TEXT), all = [];
  while (walk.nextNode()) all.push(walk.currentNode);
  for (const node of all) node.replaceWith(...node.data.split(/(<a?:\w+:\d+>)/).filter(Boolean).map((part) => {
    const m = /^<(a?):(\w+):(\d+)>$/.exec(part);
    return m ? smile({ id: m[3], name: m[2], animated: !!m[1] }) : plain(part);
  }));
  return out;
}
// names like :potassium: in a text somebody is typing, the same way the server does it. faces: what it sent, none when it's too old for that
export function named(text, faces) {
  if (!faces) return text;
  return text.split(/(```[\s\S]*?```|`[^`\n]+`|https?:\/\/\S+)/).map((part, i) => (i % 2 ? part : part.replace(/<a?:\w{2,32}:\d+>|:([a-z]\w{1,31}):( ?)/gi, (all, name, space) => {
    if (!name) return all;
    if ("*" in faces) return "";
    const id = [name.toLowerCase(), name.toLowerCase().replace(/[^a-z0-9]/g, "")].find((x) => Object.hasOwn(faces, x));
    return id ? faces[id] + space : all;
  }))).join("");
}

export function cards({ what, prefix, ask, post, heads, lists, colors = () => ({}), opens = () => false, faces = false, spoken, written, sheet, shut, toast, doing, line, show, mark = () => 0, where = () => 0, quit = null }) {
  const strip = (id) => (String(id).startsWith(prefix) ? String(id).slice(prefix.length) : String(id));
  const inside = (card) => (card[0] && card[0].type === 17 ? card[0].components : card);
  // Discord's own way to write text: escapes, times, channels, roles and emojis
  function said(text) {
    const blocks = text.split(/```(?:lua)?\n?([^`]*)```/);
    if (blocks.length > 1) return h("div.n-text", {}, blocks.map((part, i) => (i % 2 ? h("pre.n-pre", {}, part.trimEnd()) : part.trim() && said(part.trim()))));
    const { channels, roles } = lists(), called = (list, id, none) => (list.find((x) => x.id === id) || {}).name || none;
    const plain = spoken(text.replace(/\[\*\*([^\]]+)\*\*\]\(/g, "[$1](").replace(/\\([^\w\s])/g, (all, c) => String.fromCharCode(FLOAT + c.charCodeAt(0))).replace(/<@&(\d+)>/g, (all, id) => "@" + called(roles, id, "role"))).replace(/<#(\d+)>/g, (all, id) => "#" + called(channels, id, "channel"));
    const out = smiles(h("div.n-text", {}, written(plain)), (part) => part.replace(/[\ue000-\ue0ff]/g, (c) => String.fromCharCode(c.charCodeAt(0) - FLOAT)));
    // links that lead to Discord can be clicked, all others are only shown
    for (const a of out.querySelectorAll(".n-link")) if (post && DISCORD.test(a.to || "")) a.replaceWith(h("button.link", { type: "button", onclick: () => post("/open", { discord: a.to }) }, ...a.childNodes));
    return out;
  }

  // what a message looks like in Discord. rows: with its buttons and menus, only to look at
  const item = (x) => (x.type === 2 ? h("span.n-gbtn", { "data-style": String(x.style) }, x.emoji && smile(x.emoji), x.label, x.style === 5 && pic("out")) : h("span.n-gmenu", {}, h("span", {}, x.placeholder || "Pick one"), h("i.down")));
  // texts, buttons: put something else in their place, like parts that can be clicked
  function drawn(card, name, { rows = false, picture = null, texts = null, buttons = null } = {}) {
    let n = 0;
    const color = card[0] && card[0].accent_color, framed = card[0] && card[0].type === 17;
    return h("div.n-discord", {}, h("div.who", {}, h("span.face", {}, name.slice(0, 1).toUpperCase()), h("div", {}, h("b", {}, name), h("i", {}, "APP"))),
      h("div" + (framed ? ".n-embed" : ".n-bare"), framed ? { style: color === undefined ? "border-left-color:transparent" : `border-left-color:#${color.toString(16).padStart(6, "0")}` } : {}, picture, inside(card).filter((c) => rows || c.type !== 1 || c.components.every((x) => x.style === 5)).map((c) => (c.type === 14 ? h("hr") : c.type === 1 ? (buttons || ((e) => e))(h("div.n-gbtns", {}, c.components.map(item))) : (c.type === 9 ? c.components : [c]).filter((x) => x.type === 10).map((x) => (texts && texts(x.content, n++)) || said(x.content))))));
  }

  function picker(input) {
    const panel = h("div.n-menu.n-faces", { popover: "auto", "aria-label": "Emojis" }, FACES.map((x) => h("button", { type: "button", "aria-label": x, onclick: () => { input.value = x; input.dispatchEvent(new Event("input", { bubbles: true })); panel.hidePopover(); } }, x)));
    const b = h("button.n-icon", { type: "button", title: "Pick an emoji", "aria-label": "Pick an emoji", onclick: (e) => { e.preventDefault(); panel.showPopover(); const at = b.getBoundingClientRect(); panel.style.left = Math.max(12, Math.min(at.right - panel.offsetWidth, innerWidth - panel.offsetWidth - 12)) + "px"; panel.style.top = Math.max(12, Math.min(at.bottom + 8, innerHeight - panel.offsetHeight - 12)) + "px"; } }, glyph("smile-plus", 19));
    return [b, panel];
  }
  function field(l, small) {
    const c = l.component;
    if (c.type === 3) {
      const pick = h("select", { "aria-label": l.label, onchange: () => tell() }, c.options.map((o) => h("option", { value: o.value }, o.label))), small = h("small"), tell = () => { small.textContent = (c.options.find((o) => o.value === pick.value) || {}).description || ""; };
      pick.value = (c.options.find((o) => o.default) || c.options[0]).value;
      tell();
      return Object.assign(h("div.field.wide", {}, h("span", {}, l.label), pick, small), { key: c.custom_id, input: pick });
    }
    const e = line(l.label, { value: c.value || "", long: c.style === 2, most: c.max_length, hint: c.placeholder || "", about: (l.description || "").replace("The card behind this lists what you can use", "What you can use is below") }), own = faces && { icon: picker, color: (input) => {
      const pot = h("input.n-pot", { type: "color", "aria-label": "Pick a color", oninput: () => { input.value = pot.value; input.dispatchEvent(new Event("input", { bubbles: true })); } }), same = () => { if (/^#?[0-9a-f]{6}$/i.test(input.value.trim())) pot.value = "#" + input.value.trim().replace("#", "").toLowerCase(); };
      input.addEventListener("input", same);
      same();
      return [pot];
    } }[c.custom_id];
    if (own) { const row = h("span.n-beside"); e.input.replaceWith(row); row.append(e.input, ...own(e.input)); }
    if (small && c.style === 1 && c.max_length <= 100) e.classList.remove("wide");
    if (small && c.style === 2 && c.max_length <= 1000) { e.input.rows = 2; e.classList.add("n-low"); }
    return Object.assign(e, { key: c.custom_id });
  }
  async function form(id, at, values, words) {
    const back = await ask(what, { key: id, ...(values ? { values } : {}) });
    if (!back.ok) return back.late || toast(back.message);
    if (at && !at.isConnected) return;
    const fields = back.form.components.map((l) => field(l, at && at.small)), b = h("button.go" + (at && at.small ? ".small.calm" : ""), { type: "button" }, (at && at.words) || words || "Save");
    b.onclick = async () => { if (await act(b, strip(back.form.custom_id), Object.fromEntries(fields.map((f) => [f.key, f.input.value]))) && !at) shut(); };
    if (at) {
      if (at.small) at.addEventListener("input", () => b.classList.remove("calm"), { once: true });
      return void at.replaceChildren(h("div.fields", {}, fields), h("div.row", {}, b, at.more));
    }
    sheet(back.form.title, "", h("div.fields", {}, fields), h("div.row", {}, b));
    fields[0].input.focus();
  }
  // changes go out one after the other, because the server works each one into what it has. Only the last answer
  // is shown: an older one would take back what was clicked since. stale: more was clicked, so it isn't the last
  let before = Promise.resolve(), waiting = 0, held = null, trips = 0;
  async function act(button, key, values, stale) {
    // only looking at another page: the newest click wins, the ones before it are called off
    const trip = /^go:(?!undo)/.test(key) && Object.keys(values || {}).length === 0;
    if (trip && quit) quit();
    const at = mark(), from = where(), turn = before, mine = trip ? ++trips : 0;
    let free, back = null;
    before = new Promise((done) => { free = done; });
    waiting++;
    try {
      back = await doing(button, async () => { await turn; return where() === from && (!trip || mine === trips) ? ask(what, { key, values }) : { ok: false, late: true }; });
    } finally {
      waiting--;
      turn.then(free);
    }
    if (back) held = [back, true, at, from];
    if (held && held[3] !== where()) held = null;
    if (held && waiting === 0 && !(stale && stale())) { const last = held; held = null; show(...last.slice(0, 3)); }
    return !!back;
  }
  // a list with ticks: the first click goes out at once, everything clicked until the answer goes out together after it
  function many(id, all, read = () => all().filter((i) => i.checked).map((i) => i.value)) {
    let going = false;
    return async (button) => {
      if (going) return;
      going = true;
      let list, ok;
      const more = () => read().join() !== list.join();
      do {
        list = read();
        const then = all().map((i) => [i, i.checked]);
        ok = await act(button, id, { list }, more);
        if (ok) for (const [i, was] of then) i.defaultChecked = was;
      } while (ok && more());
      going = false;
      if (!ok) for (const i of all()) i.checked = i.defaultChecked;
    };
  }

  // executors come with their logo, also when the bot doesn't have it yet
  const label = (o, id = "") => [/^(works|broken):/.test(id) ? h("span.n-smile", {}, appMark(o.value)) : faces && o.emoji && smile(o.emoji), o.label];
  function control(c, [head, words] = []) {
    const id = strip(c.custom_id), name = head || heads(id) || c.placeholder, box = (...kids) => h("div.n-ask", { "data-ask": id }, h("h3", {}, name), words && h("p", {}, words), ...kids);
    if (c.type === 8 || c.type === 6) {
      const roles = c.type === 6, { channels, roles: ranks } = lists(), all = roles ? ranks.map((r) => ({ id: r.id, name: "@" + r.name })) : channels.filter((x) => !c.channel_types || x.type === undefined || c.channel_types.includes(x.type)).map((x) => ({ id: x.id, name: "# " + x.name })), now = (c.default_values || []).map((v) => v.id);
      if (roles && c.max_values > 1) return box(ticks(all.map((r) => ({ value: r.id, label: r.name, default: now.includes(r.id) })), id, 0));
      const pick = chooser({ label: name, options: () => [{ id: "", name: c.placeholder }, ...all], get: () => now[0] || "", set: (v) => act(pick, id, { list: v ? [v] : [] }), hint: `Search ${all.length} ${roles ? "roles" : "channels"}` });
      return box(pick);
    }
    const list = c.options;
    if (opens(id)) return box(h("div.n-words", {}, list.map((o) => h("button", { type: "button", onclick: (e) => (id.startsWith("form:") ? form(id, null, { list: [o.value] }) : act(e.currentTarget, id, { list: [o.value] })) }, h("span", {}, label(o)), o.description && h("em.pill" + (o.description === "Yours" ? ".good" : ""), {}, o.description), pic("more")))));
    if (c.max_values > 1) return box(ticks(list, id, c.min_values));
    if (list.length > 8) {
      const now = (list.find((o) => o.default) || {}).value || "", pick = chooser({ label: name, options: () => [...(now ? [] : [{ id: "", name: c.placeholder }]), ...list.map((o) => ({ id: o.value, name: o.label, ...(colors()[o.value] ? { art: () => h("i.n-dot2", { style: `background:${colors()[o.value]}` }) } : {}) }))], get: () => now, set: (v) => v && act(pick, id, { list: [v] }), hint: `Search ${list.length} choices` });
      return box(pick);
    }
    return box(h("div.n-opts", { role: "radiogroup", "aria-label": name }, list.map((o) => h("button", { type: "button", role: "radio", "aria-checked": String(o.default === true), onclick: (e) => act(e.currentTarget, id, { list: [o.value] }) }, h("b", {}, id === "theme" && h("i", { style: `background:${colors()[o.value]}` }), label(o)), o.description && h("small", {}, o.description)))), !list.some((o) => o.default) && id === "quick" && h("small.n-own", {}, "You have your own mix right now."));
  }
  function ticks(list, id, least) {
    const all = () => [...e.querySelectorAll("input")], send = many(id, all), e = h("div.ticks", {}, list.map((o) => {
      const i = h("input", { type: "checkbox", value: o.value, onchange: () => {
        if (all().filter((x) => x.checked).length < least) { i.checked = true; return void toast("One has to stay on."); }
        send(e);
      } });
      i.defaultChecked = o.default === true;
      return h("label.tick", { title: o.description || null }, i, label(o, id));
    }));
    return e;
  }
  return { strip, inside, said, drawn, form, act, many, control, ticks, smile, next: () => h("span", { html: svg("next", 2.4) }) };
}
