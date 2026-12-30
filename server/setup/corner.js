// The pages Script, Giveaways and Customers in the dashboard. They draw the bot's own cards, so a new button there shows up here by itself.
import { h, pic } from "./art.js";
import { glyph } from "./badge.js";
import { cards } from "./cards.js";
import { chooser } from "./chooser.js";

const HEADS = {
  "sw:take": "Switch a feature off", "sw:take:part": "Switch a whole section off", "mn:kind": "What it's about", "mn:how": "How it shows up", "mn:time": "How long",
  "gift:channel": "Channel", "gift:role": "Which role", "gift:age": "Which accounts", "gift:at": "Where the keys come from", "gift:ping": "Who gets pinged", "gift:again": "Draw somebody else",
};
// what a page shows while it's empty: a picture, and what a list is called on its way back
const PLACES = {
  err: { art: "shield-check", all: "All errors", none: "Nothing broke", settings: "errors", done: "It works again" }, sw: { art: "toggle-right", all: "All features", none: "Everything works", settings: "" },
  mn: { art: "message-circle", all: "All announcements", none: "No announcements yet", settings: "menu" }, gift: { art: "gift", all: "All giveaways", none: "No giveaways yet", settings: "" }, cust: { art: "user-check", all: "All customers", none: "No customers yet", settings: "club" },
};
const ASKS = {
  "mn:gone": ["Delete this announcement?", "It's gone for good.", "Delete it", "Keep it"], "cust:end": ["Take the role away?", "Their key still works in the script, and they can redeem one again.", "Take it away", "Keep it"],
  "err:off": ["Switch this feature off for everyone?", "It's locked in everyone's menu, usually within seconds. You can switch it on again at any time.", "Switch it off", "Not now"],
};
const KINDS = { good: "check", warn: "alert-triangle", bad: "x-circle" };

export function corner({ where, ask, room, spoken, written, sheet, shut, toast, doing, line, sure, settings, loaded, bot }) {
  let box = null, name = "err", lists = null, turn = 0, spot = "", last = {};
  const spelled = (id) => { const [who, , ...rest] = String(id).split("|"), [what, arg] = rest.join("|").split(":"); return { who, what, arg, head: HEADS[`${who}:${what}:${arg}`] || HEADS[`${who}:${what}`] }; };
  const { inside, said, drawn, form, act, control } = cards({ where, what: "card", prefix: "", ask, heads: (id) => spelled(id).head, lists: () => lists || { channels: [], roles: [] }, spoken, written, sheet, shut, toast, doing, line, show });

  async function press(b, e) {
    const { who, what } = spelled(b.custom_id), words = ASKS[`${who}:${what}`];
    if (who === "set") return settings(b.custom_id.slice(11));
    if (what === "form") return form(b.custom_id, null, null, { mn: "Next", gift: "Next", sw: "Switch it off" }[who]);
    if (words && !(await sure(...words))) return;
    act(e, b.custom_id, {});
  }
  // a feature is only locked after a look at what people will see
  const take = (c) => {
    const { head } = spelled(c.custom_id), pick = chooser({ label: head, options: () => [{ id: "", name: "Pick one" }, ...c.options.map((o) => ({ id: o.value, name: o.label, more: o.description }))], get: () => "", set: (v) => v && form("sw|nyx|form:" + v, null, null, "Switch it off"), hint: `Search ${c.options.length} names` });
    return h("div.n-ask", { "data-ask": c.custom_id }, h("h3", {}, head), pick);
  };
  const find = () => {
    const i = h("input", { type: "text", placeholder: "Look somebody up by their Discord ID", "aria-label": "Look somebody up by their Discord ID", autocomplete: "off", inputmode: "numeric" }), e = h("label.find.n-seek", {}, h("span", {}, glyph("search", 20)), i);
    i.onkeydown = (x) => { if (x.key !== "Enter") return; const id = i.value.trim(); if (/^\d{5,25}$/.test(id)) act(i, "cust|nyx|who", { list: [id] }); else toast("A Discord ID is a long number. In Discord, right-click somebody and press Copy User ID."); };
    return h("div.n-tools", {}, e);
  };
  // how a message looks in the script's own menu
  const inMenu = (note) => h("div.n-ingame", {}, h("div.n-inlay" + (note.how === "card" ? ".n-inmid" : ""), {}, h("span.n-round", {}, glyph(KINDS[note.kind] || "bell", 16)), h("div", {}, note.title && h("b", {}, note.title), note.text && h("small", {}, note.text))));

  function show(back, changed) {
    if (!box.isConnected) return;
    if (changed) last = {};
    // Discord shows a name for an ID, here it comes with the answer
    if (back.names) for (const part of ["card", "peek"]) back[part] = JSON.parse(JSON.stringify(back[part]).replace(/<@(\d+)>/g, (all, id) => (back.names[id] ? JSON.stringify("@" + back.names[id].replace(/([*_~`|])/g, "\\$1")).slice(1, -1) : all)));
    const mine = ++turn, at = PLACES[name], all = inside(back.card), texts = all.filter((c) => c.type === 10).slice(0, -1).map((c) => c.content), rows = all.filter((c) => c.type === 1), { list } = back;
    const title = (texts.shift() || "").replace(/^#+ /, "").replace(/^(<a?:\w+:\d+>|\p{Extended_Pictographic}\ufe0f?)\s*/u, "").replace(/\*\*/g, "").replace(/\\([^\w\s])/g, "$1");
    const seen = rows.flatMap((r) => r.components), buttons = seen.filter((b) => b.type === 2 && b.custom_id && b.custom_id !== "panel" && !b.custom_id.startsWith("cust|nyx|key:") && (spelled(b.custom_id).who === name || b.custom_id.startsWith("set|"))), picks = seen.filter((c) => c.type !== 2 && !(list && c.custom_id === list.key));
    const states = buttons.filter((b) => name === "err" && b.custom_id.startsWith("err|nyx|list:")), up = !list && buttons.find((b) => spelled(b.custom_id).what === "list"), does = buttons.filter((b) => !states.includes(b) && b !== up);
    const made = (b, main) => h("button.go.small" + (b.style === 3 || b.style === 1 || main ? "" : ".calm") + (b.style === 4 ? ".calm.n-red" : ""), { type: "button", disabled: b.disabled === true, onclick: (e) => press(b, e.currentTarget) }, b.label);
    const asks = picks.map((c) => (c.type === 5 ? find() : c.custom_id.startsWith("sw|nyx|take") ? take(c) : control(c)));
    if (list) {
      const tools = h("div.row.n-steer", {}, states.length > 0 && h("div.n-chips", { role: "radiogroup", "aria-label": "Which ones" }, states.map((b) => h("button", { type: "button", role: "radio", "aria-checked": String(b.style === 1), onclick: (e) => act(e.currentTarget, b.custom_id, {}) }, b.label))), h("span.n-push"), at.settings && bot() && h("button.go.small.calm", { type: "button", onclick: () => settings(at.settings) }, "Settings"), does.map((b) => made(asks.length > 0 && b.style === 1 ? { ...b, style: 2 } : b)));
      const open = list.rows.map((r) => h("button.n-row.n-thing2" + (r.live ? ".n-on" : ""), { type: "button", onclick: (e) => act(e.currentTarget, list.key, { list: [r.id] }) }, h("i.n-lamp" + (r.bad || name === "err" ? ".n-bad" : ""), { "aria-hidden": "true" }), h("span", {}, h("b", {}, spoken(r.name), r.back && h("em.pill.bad", {}, "It's back")), h("small", {}, r.text ? spoken(r.text) : "\u00a0")), h("span.n-far", {}, spoken(r.n || "")), h("span.n-far", {}, spoken(r.side || "")), pic("more")));
      const small = texts.filter((t) => t.startsWith("-# ")), none = (texts.find((t) => !t.startsWith("-# ")) || "").replace(/^(Nothing broke|Everything works)\. /, "");
      box.replaceChildren(...[tools, name === "cust" && asks, open.length > 0 ? h("div.n-list", {}, open) : h("div.n-empty.n-small2", {}, h("span.n-round.n-large", {}, glyph(at.art, 26)), h("h2", {}, states.length > 0 && states[0].style !== 1 ? "None" : at.none), states.length > 0 && states[0].style !== 1 ? null : said(none)), name !== "cust" && asks.length > 0 && h("div.n-card.n-talk.n-gap", {}, asks), small.map((t) => h("p.say.n-gap", {}, said(t.slice(3))))].flat(3).filter(Boolean));
      spot = "";
    } else {
      const main = h("div.n-card.n-talk", {}, h("header", {}, h("h2", {}, title)), texts.map((t) => said(t)), asks, does.length > 0 && h("div.row.n-does", {}, does.map((b) => made(b))));
      const look = back.note ? [h("h2", {}, "How it looks in your menu"), inMenu(back.note)] : back.peek ? [h("h2", {}, "How it looks"), drawn(back.peek, back.bot, { rows: true })] : null;
      box.replaceChildren(h("button.link.n-back", { type: "button", onclick: (e) => act(e.currentTarget, `${name}|nyx|list`, {}) }, pic("more"), at.all), look ? h("div.n-write", {}, main, h("div.n-peek", {}, look)) : main);
      spot = "one";
    }
    if (changed) box.closest(".n-view")?.scrollTo({ top: 0 });
    if (mine === turn) loaded(name, back);
  }

  async function load(into, which) {
    [box, name] = [into, which];
    const old = box.isConnected && last[where() + which];
    if (old) { lists = old.lists; show(old.back); }
    const mine = old ? turn : ++turn, [back, there] = await Promise.all([ask("card", { key: which + "|nyx|list" }), bot() ? room() : {}]);
    if (mine !== turn || back.late || !box.isConnected) return;
    const next = { channels: there.channels || [], roles: there.roles || [] };
    if (old && back.ok && (JSON.stringify([back, next]) === old.same || box.querySelector(".busy") || box.contains(document.activeElement) && document.activeElement.matches("input, textarea, select"))) return;
    lists = next;
    if (back.ok) last[where() + which] = { lists, back, same: JSON.stringify([back, next]) };
    if (!back.ok) return void box.replaceChildren(h("p.nothing", {}, back.message));
    show(back);
  }
  // somebody reading one of them isn't thrown back to the list
  load.idle = () => spot === "" && !!box && box.isConnected;
  return load;
}
