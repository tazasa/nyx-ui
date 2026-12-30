// The page Messages in the dashboard: everything /settings has in Discord, with a picture of how it looks next to it.
import { h } from "./art.js";
import { glyph } from "./badge.js";
import { cards } from "./cards.js";

const HEADS = {
  theme: "Color", style: "Card", title: "Titles", emojis: "Emojis", extras: "Extras", logos: "How they're shown", parts: "What it shows", top: "Lists", reports: "Which ones", hour: "When", zone: "Time zone", quick: "Quick pick", tells: "What gets posted", every: "How often",
  most: "How many lines", length: "How long", facts: "What they say about people", jobs: "Where the JobId shows", time: "Time", logs: "What gets written down", main: "Where keys go", write: "Messages",
  older: "What happens to old copies", bare: "Copies without a version", counts: "What counts", shape: "How it looks", value: "Numbers", names: "Names", many: "How many", skip: "Leave out", same: "An event with the same name", entry: "What each entry says", masked: "How keys look",
  "git:what": "What gets posted", "git:which": "Which commits", "git:show": "What it says", "git:channel": "Channel", "git:ping": "Who gets pinged", "git:role": "Which role", "git:extra": "Extras",
};
const ICONS = { keys: "key", look: "palette", logos: "smile", stats: "bar-chart-3", used: "star", report: "calendar", feed: "activity", lines: "align-left", words: "pencil", release: "history", log: "list", panel: "layout-grid", say: "megaphone", github: "git-branch", places: "hash", errors: "bug", club: "user-check", menu: "gamepad-2", share: "share-2", renew: "refresh-cw" };
const LOOKS = { look: "see:lines", feed: "see:feed", lines: "see:lines", logos: "see:lines", stats: "see:stats", used: "see:used", report: "see:report", github: "see:github" };

export function talk({ where, ask, room, written, spoken, sheet, shut, toast, sure, doing, line, other, old, quit }) {
  let box = null, place = "feed", lists = null, turn = 0, colors = {}, fresh = null, last = null;
  const { strip, inside, said, drawn, form, act, control } = cards({ where, what: "settings", prefix: "set|nyx|", ask, heads: (id) => HEADS[id], lists: () => lists || { channels: [], roles: [] }, colors: () => colors, opens: (id) => id === "write", spoken, written, sheet, shut, toast, doing, line, show, quit });

  // everything back to how it was, and still on the same page
  async function again(e, was) {
    const done = await doing(e, () => ask("settings", { key: "normal", values: {} })), back = done && await ask("settings", { key: "go:" + (was === "word" ? "words" : was) });
    if (!back || back.late) return;
    if (back.ok) show(back);
    toast("Everything looks normal again");
  }
  async function press(b, e) {
    const id = strip(b.custom_id);
    if (/^(post|mn|sw)\|/.test(id)) return other(id.split("|")[0]);
    if (id.startsWith("form:")) return form(id);
    if (id === "ask") return (await sure("Back to normal?", "Colors, words and choices go back to how they were at the start. Channels and staff stay.", "Back to normal", "Keep mine")) && again(e, place.split(":")[0]);
    return act(e, id, {});
  }

  async function peek(at, key) {
    const mine = turn, back = await ask("settings", { key });
    if (mine !== turn || back.late || !at.isConnected) return;
    if (back.ok) at.replaceChildren(h("h2", {}, "How it looks"), drawn(back.card, back.bot));
  }
  function show(back, changed) {
    if (!box.isConnected) return;
    colors = back.colors || {};
    if (last && lists) last = { ...last, back };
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
    const rail = h("div.n-pages", { role: "tablist", "aria-label": "Messages" }, pages.map((o) => h("button", { type: "button", role: "tab", title: o.description || null, "aria-selected": String(o.value === home.value), onclick: (e) => { for (const x of rail.children) x.setAttribute("aria-selected", String(x === e.currentTarget)); act(e.currentTarget, "go:" + o.value, {}); } }, glyph(ICONS[o.value] || "settings", 17), h("span", {}, o.label))));
    const looks = spot === "word" ? "" : LOOKS[spot];
    box.replaceChildren(rail, h("div" + (looks || spot === "word" ? ".n-write" : ""), {}, h("div.n-card.n-talk", {}, h("header", {}, h("div", {}, h("h2", {}, spot === "word" ? inside(back.card)[0].content.replace(/^#+ |<a?:\w+:\d+> ?|\*\*/g, "").replace(/^\P{L}+/u, "") : home.label || "Messages"), home.description && h("p", {}, spot === "word" ? "What it says, and its emoji" : home.description)), h("button.link", { type: "button", onclick: (e) => press({ custom_id: spot === "word" ? "set|nyx|go:words" : "set|nyx|ask" }, e.currentTarget) }, spot === "word" ? "All messages" : "Back to normal")), shown && said(shown), body, can && h("div.n-can", {}, said(can))), (looks || spot === "word") && side));
    if (spot === "word") form("form:" + sub, body);
    if (spot === "word") side.append(h("h2", {}, "How it looks"), h("div.n-discord", {}, h("div.n-bare", {}, said(text))));
    else if (looks) { side.append(h("h2", {}, "How it looks"), h("div.n-hold", { style: "height:190px", "aria-hidden": "true" })); peek(side, looks); }
    // led here by what's new: those choices stay lit until another page opens
    if (fresh && fresh.spot !== spot) fresh = null;
    const found = fresh ? fresh.light.map((id) => box.querySelector(id[0] === "." ? id : `[data-ask="${id}"]`)).filter(Boolean) : [];
    for (const e of found) { e.classList.add("n-fresh"); e.querySelector("h3")?.append(h("em.pill.n-new3", {}, "New")); }
    if (found.length > 0 && !changed) found[0].scrollIntoView({ block: "center" });
    return mine;
  }

  async function load(into) {
    box = into;
    const key = "go:" + (place.startsWith("word:") ? "words" : place), was = box.isConnected && last && last.id === where() && !fresh && last.back.page === key.slice(3) ? last : null, same = was && JSON.stringify([was.back, was.lists]);
    // the page from before shows right away; a new answer only takes its place if something is different and nobody is changing something
    if (was) { lists = was.lists; show(was.back); }
    const mine = was ? turn : ++turn, [back, bot] = await Promise.all([ask("settings", { key }), room()]);
    if (mine !== turn || back.late || !box.isConnected) return;
    const next = { channels: bot.channels || [], roles: bot.roles || [] };
    if (was && back.ok && !bot.warn && JSON.stringify([back, next]) === same) return;
    if (was && back.ok && (box.querySelector(".busy") || box.contains(document.activeElement) && document.activeElement.matches("input, textarea, select"))) return;
    if (!back.ok) return void box.replaceChildren(back.old ? old() : h("p.nothing", {}, back.message));
    lists = next;
    last = { id: where(), lists, back };
    show(back);
    if (bot.warn) box.prepend(h("div.item.taken", {}, glyph("alert-triangle", 20), h("div", {}, h("small", {}, bot.warn))));
  }
  load.open = (spot, light) => { [place, fresh] = [spot, { spot, light }]; };
  load.leave = () => { fresh = null; };
  return load;
}
