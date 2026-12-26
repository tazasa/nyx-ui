// The page Messages in the dashboard: everything /settings has in Discord, with a picture of how it looks next to it.
import { h, pic } from "./art.js";
import { glyph } from "./badge.js";
import { chooser } from "./chooser.js";

const HEADS = {
  theme: "Color", style: "Card", title: "Titles", emojis: "Emojis", extras: "Extras", logos: "How they're shown", parts: "What it shows", top: "Lists", reports: "Which ones", hour: "When", quick: "Quick pick", tells: "What gets posted", every: "How often",
  most: "How many lines", length: "How long", facts: "What they say about people", jobs: "Where the JobId shows", time: "Time", logs: "What gets written down", main: "Where keys go", write: "Messages",
  older: "What happens to old copies", bare: "Copies without a version", counts: "What counts", shape: "How it looks", value: "Numbers", names: "Names", many: "How many", skip: "Leave out",
};
const ICONS = { keys: "key", look: "palette", logos: "smile", stats: "bar-chart-3", used: "star", report: "calendar", feed: "activity", lines: "align-left", words: "pencil", release: "history", log: "list", panel: "layout-grid", say: "megaphone", places: "hash" };
const LOOKS = { look: "see:lines", feed: "see:feed", lines: "see:lines", logos: "see:lines", stats: "see:stats", used: "see:used", report: "see:report" };
const FLOAT = 0xe000;

export function talk({ ask, room, written, spoken, sheet, shut, toast, sure, doing, line, news, old }) {
  let box = null, place = "feed", lists = null, turn = 0, colors = {}, fresh = null;
  const strip = (id) => String(id).replace(/^set\|nyx\|/, "");

  // Discord's own way to write text: escapes, times, channels and emojis
  function said(text) {
    const blocks = text.split(/```\n?([^`]*)```/);
    if (blocks.length > 1) return h("div.n-text", {}, blocks.map((part, i) => (i % 2 ? h("pre.n-pre", {}, part.trimEnd()) : part.trim() && said(part.trim()))));
    const plain = spoken(text.replace(/\[\*\*([^\]]+)\*\*\]\(/g, "[$1](").replace(/\\([^\w\s])/g, (all, c) => String.fromCharCode(FLOAT + c.charCodeAt(0)))).replace(/<#(\d+)>/g, (all, id) => "#" + ((lists.channels.find((c) => c.id === id) || {}).name || "channel"));
    const out = h("div.n-text", {}, written(plain)), walk = document.createTreeWalker(out, NodeFilter.SHOW_TEXT), all = [];
    while (walk.nextNode()) all.push(walk.currentNode);
    for (const node of all) {
      const parts = node.data.split(/(<a?:\w+:\d+>)/).filter(Boolean).map((part) => {
        const m = /^<(a?):(\w+):(\d+)>$/.exec(part);
        return m ? h("img.n-smile", { src: `https://cdn.discordapp.com/emojis/${m[3]}.${m[1] ? "gif" : "webp"}?size=48`, alt: m[2] === "nyx_logo" ? "" : m[2], title: m[2] }) : part.replace(/[\ue000-\ue0ff]/g, (c) => String.fromCharCode(c.charCodeAt(0) - FLOAT));
      });
      node.replaceWith(...parts);
    }
    return out;
  }
  const inside = (card) => (card[0] && card[0].type === 17 ? card[0].components : card);
  function drawn(card, name) {
    const color = card[0] && card[0].accent_color, framed = card[0] && card[0].type === 17;
    return h("div.n-discord", {}, h("div.who", {}, h("span.face", {}, name.slice(0, 1).toUpperCase()), h("div", {}, h("b", {}, name), h("i", {}, "APP"))),
      h("div" + (framed ? ".n-embed" : ".n-bare"), framed ? { style: color === undefined ? "border-left-color:transparent" : `border-left-color:#${color.toString(16).padStart(6, "0")}` } : {}, inside(card).filter((c) => c.type !== 1).map((c) => (c.type === 14 ? h("hr") : (c.type === 9 ? c.components : [c]).filter((x) => x.type === 10).map((x) => said(x.content))))));
  }

  async function form(id, at) {
    const back = await ask("settings", { key: id });
    if (!back.ok) return back.late || toast(back.message);
    if (at && !at.isConnected) return;
    const fields = back.form.components.map((l) => Object.assign(line(l.label, { value: l.component.value || "", long: l.component.style === 2, most: l.component.max_length, hint: l.component.placeholder || "", about: (l.description || "").replace("The card behind this lists what you can use", "What you can use is below") }), { key: l.component.custom_id }));
    const b = h("button.go", { type: "button" }, "Save");
    b.onclick = async () => { if (await act(b, strip(back.form.custom_id), Object.fromEntries(fields.map((f) => [f.key, f.input.value]))) && !at) shut(); };
    if (at) return void at.replaceChildren(h("div.fields", {}, fields), h("div.row", {}, b, at.more));
    sheet(back.form.title, "", h("div.fields", {}, fields), h("div.row", {}, b));
    fields[0].input.focus();
  }
  async function act(button, key, values) {
    const back = await doing(button, () => ask("settings", { key, values }));
    if (back) show(back, true);
    return !!back;
  }
  // everything back to how it was, and still on the same page
  async function again(e, was) {
    const done = await doing(e, () => ask("settings", { key: "normal", values: {} })), back = done && await ask("settings", { key: "go:" + (was === "word" ? "words" : was) });
    if (!back || back.late) return;
    if (back.ok) show(back);
    toast("Everything looks normal again");
  }
  async function press(b, e) {
    const id = strip(b.custom_id);
    if (id.startsWith("post|")) return news();
    if (id.startsWith("form:")) return form(id);
    if (id === "ask") return (await sure("Back to normal?", "Colors, words and choices go back to how they were at the start. Channels and staff stay.", "Back to normal", "Keep mine")) && again(e, place.split(":")[0]);
    return act(e, id, {});
  }

  function control(c, [head, words]) {
    const id = strip(c.custom_id), name = head || HEADS[id] || c.placeholder, field = (...kids) => h("div.n-ask", { "data-ask": id }, h("h3", {}, name), words && h("p", {}, words), ...kids);
    if (c.type === 8 || c.type === 6) {
      const roles = c.type === 6, all = roles ? lists.roles.map((r) => ({ id: r.id, name: "@" + r.name })) : lists.channels.map((x) => ({ id: x.id, name: "# " + x.name })), now = (c.default_values || []).map((v) => v.id);
      if (roles && c.max_values > 1) return field(ticks(all.map((r) => ({ value: r.id, label: r.name, default: now.includes(r.id) })), id, 0));
      const pick = chooser({ label: name, options: () => [{ id: "", name: c.placeholder }, ...all], get: () => now[0] || "", set: (v) => act(pick, id, { list: v ? [v] : [] }), hint: `Search ${all.length} ${roles ? "roles" : "channels"}` });
      return field(pick);
    }
    const list = c.options;
    if (id === "write") return field(h("div.n-words", {}, list.map((o) => h("button", { type: "button", onclick: (e) => act(e.currentTarget, id, { list: [o.value] }) }, h("span", {}, o.label), o.description && h("em.pill" + (o.description === "Yours" ? ".good" : ""), {}, o.description), pic("more")))));
    if (c.max_values > 1) return field(ticks(list, id, c.min_values));
    if (list.length > 8) {
      const now = (list.find((o) => o.default) || {}).value || "", pick = chooser({ label: name, options: () => [...(now ? [] : [{ id: "", name: c.placeholder }]), ...list.map((o) => ({ id: o.value, name: o.label }))], get: () => now, set: (v) => v && act(pick, id, { list: [v] }), hint: `Search ${list.length} choices` });
      return field(pick);
    }
    return field(h("div.n-opts", { role: "radiogroup", "aria-label": name }, list.map((o) => h("button", { type: "button", role: "radio", "aria-checked": String(o.default === true), onclick: (e) => act(e.currentTarget, id, { list: [o.value] }) }, h("b", {}, id === "theme" && h("i", { style: `background:${colors[o.value]}` }), o.label), o.description && h("small", {}, o.description)))), !list.some((o) => o.default) && id === "quick" && h("small.n-own", {}, "You have your own mix right now."));
  }
  function ticks(list, id, least) {
    const e = h("div.ticks", {}, list.map((o) => {
      const i = h("input", { type: "checkbox", value: o.value, onchange: () => {
        const on = [...e.querySelectorAll("input:checked")].map((x) => x.value);
        if (on.length < least) { i.checked = true; return void toast("One has to stay on."); }
        act(e, id, { list: on });
      } });
      i.checked = o.default === true;
      return h("label.tick", { title: o.description || null }, i, o.label);
    }));
    return e;
  }

  async function peek(at, key) {
    const mine = turn, back = await ask("settings", { key });
    if (mine !== turn || back.late || !at.isConnected) return;
    if (back.ok) at.replaceChildren(h("h2", {}, "How it looks"), drawn(back.card, back.bot));
  }
  function show(back, changed) {
    if (!box.isConnected) return;
    colors = back.colors || {};
    const mine = ++turn, all = inside(back.card), at = all.findIndex((c) => c.type === 1), titled = (c) => c.type === 10 && /^\*\*[^*\n]+\*\*(:? .+)?$/.test(c.content), first = at > 1 && titled(all[at - 1]) ? at - 1 : at, top = all.slice(0, first), rest = all.slice(first, -1).filter((c) => c.type !== 14), rows = rest.filter((c) => c.type === 1), nav = rows.map((r) => r.components[0]).find((c) => strip(c.custom_id) === "go");
    const here = back.page || place, [spot, sub] = here.split(":"), words = top.slice(1).map((c) => c.content).filter((t) => !back.said || !t.endsWith(back.said)), pages = nav ? nav.options : [], home = pages.find((o) => o.value === (spot === "word" ? "words" : spot)) || {};
    if (changed && back.said) toast(back.said.replace(/\*\*|`/g, "").replace(/\.$/, ""));
    place = here;
    const body = h("div.n-asks"), side = h("div.n-peek");
    let head = [];
    for (const c of rest) {
      if (c.type === 10) { const [, name, about = ""] = /^\*\*([^*]+)\*\*:? ?([^]*)$/.exec(c.content) || ["", c.content]; head = [name.replace(/:$/, ""), about && about[0].toUpperCase() + about.slice(1)]; continue; }
      const controls = c.components.filter((x) => x.type !== 2 && x !== nav), buttons = c.components.filter((x) => x.type === 2 && !strip(x.custom_id).startsWith("see:") && x.custom_id !== "panel" && !["go:lines", "go:words", "go:used"].includes(strip(x.custom_id)) && !(spot === "word" && strip(x.custom_id).startsWith("form:")));
      body.append(...controls.map((x) => control(x, head)));
      const made = buttons.map((x) => h("button.go.small" + (x.style === 1 ? "" : ".calm"), { type: "button", disabled: x.disabled === true, onclick: (e) => press(x, e.currentTarget) }, x.label));
      if (spot === "word") body.more = [...(body.more || []), ...made];
      else if (made.length > 0) body.append(h("div.row.n-does", {}, made));
      head = [];
    }
    const [text, can = ""] = spot === "word" ? words.join("\n\n").split(/\n\n(?=\*\*You can use)/) : [words.join("\n\n")], sample = ["feed", "lines", "word", "look"].includes(spot), shown = !sample && (spot === "used" ? text.split("\n\n")[0] : text);
    const rail = h("div.n-pages", { role: "tablist", "aria-label": "Messages" }, pages.map((o) => h("button", { type: "button", role: "tab", title: o.description || null, "aria-selected": String(o.value === home.value), onclick: (e) => act(e.currentTarget, "go:" + o.value, {}) }, glyph(ICONS[o.value] || "settings", 17), h("span", {}, o.label))));
    const looks = spot === "word" ? "" : LOOKS[spot];
    box.replaceChildren(rail, h("div" + (looks || spot === "word" ? ".n-write" : ""), {}, h("div.n-card.n-talk", {}, h("header", {}, h("div", {}, h("h2", {}, spot === "word" ? inside(back.card)[0].content.replace(/^#+ |<a?:\w+:\d+> ?|\*\*/g, "").replace(/^\P{L}+/u, "") : home.label || "Messages"), home.description && h("p", {}, spot === "word" ? "What it says, and its emoji" : home.description)), h("button.link", { type: "button", onclick: (e) => press({ custom_id: spot === "word" ? "set|nyx|go:words" : "set|nyx|ask" }, e.currentTarget) }, spot === "word" ? "All messages" : "Back to normal")), shown && said(shown), body, can && h("div.n-can", {}, said(can))), (looks || spot === "word") && side));
    if (spot === "word") form("form:" + sub, body);
    if (spot === "word") side.append(h("h2", {}, "How it looks"), h("div.n-discord", {}, h("div.n-bare", {}, said(text))));
    else if (looks) { side.append(h("h2", {}, "How it looks"), h("div.n-hold", { style: "height:190px", "aria-hidden": "true" })); peek(side, looks); }
    // led here by what's new: those choices stay lit until another page opens
    if (fresh && fresh.spot !== spot) fresh = null;
    const found = fresh ? fresh.light.map((id) => box.querySelector(`[data-ask="${id}"]`)).filter(Boolean) : [];
    for (const e of found) { e.classList.add("n-fresh"); e.querySelector("h3")?.append(h("em.pill.n-new3", {}, "New")); }
    if (found.length > 0 && !changed) found[0].scrollIntoView({ block: "center" });
    return mine;
  }

  async function load(into) {
    box = into;
    const mine = ++turn, [back, bot] = await Promise.all([ask("settings", { key: "go:" + (place.startsWith("word:") ? "words" : place) }), room()]);
    if (mine !== turn || back.late || !box.isConnected) return;
    if (!back.ok) return void box.replaceChildren(back.old ? old() : h("p.nothing", {}, back.message));
    lists = { channels: bot.channels || [], roles: bot.roles || [] };
    show(back);
    if (bot.warn) box.prepend(h("div.item.taken", {}, glyph("alert-triangle", 20), h("div", {}, h("small", {}, bot.warn))));
  }
  load.open = (spot, light) => { [place, fresh] = [spot, { spot, light }]; };
  load.leave = () => { fresh = null; };
  return load;
}
