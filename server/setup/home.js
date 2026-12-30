// The dashboard: numbers, keys, players, bans and announcements of every server and key service that's connected.
import { PACES, PICKS } from "./pace.js";
import { appMark, glideTo, h, mark, pic, svg } from "./art.js";
import { glyph } from "./badge.js";
import { chart, date, number, table } from "./chart.js";
import { builder } from "./builder.js";
import { named, smiles } from "./cards.js";
import { chooser } from "./chooser.js";
import { corner } from "./corner.js";
import { ingame } from "./ingame.js";
import { loader } from "./loader.js";
import { NEWS, newsOf, older } from "./news.js";
import { SERVICES as KNOWN, addressWrong, safely, tidy } from "./services.js";
import { talk } from "./talk.js";
import { themes } from "./themes.js";
import { MODES, NORMAL, THINGS, TIMES, compare, listNews, numbers, pageNews, prints } from "./watch.js";

const TABS = [["start", "Overview", "stats"], ["keys", "Keys", "key"], ["players", "Players", "players"], ["bans", "Blocked", "shield"], ["script", "Script", "code"], ["posts", "Announce", "bell"], ["talk", "Messages", "talk"], ["server", "Builder", "hammer"]];
const KINDS = [["all", "All keys"], ["used", "Used"], ["fresh", "Never used"], ["over", "Expired"], ["off", "Turned off"]];
const FIELDS = [["people", "Players"], ["runs", "Starts"], ["fresh", "New players"], ["keyed", "Keys used for the first time"], ["trials", "Free trials"], ["refused", "Wrong keys"]];
const KEYS = [["1d", "1 day"], ["7d", "7 days"], ["30d", "30 days"], ["lifetime", "Lifetime"]], BANS = [["1d", "1 day"], ["7d", "7 days"], ["30d", "30 days"], ["", "Permanent"]];
const some = (n, one, more = one + "s") => `${number(n)} ${n === 1 ? one : more}`;
const about = (id) => KNOWN.find((x) => x.id === id) || {};
const called = (list) => list.join(", ").replace(/, ([^,]*)$/, " and $1");

export function ago(t) {
  const n = Math.floor(Date.now() / 1000) - t, far = Math.abs(n), [size, name] = [[86400, "day"], [3600, "hour"], [60, "minute"]].find(([x]) => far >= x) || [1, ""];
  if (!name) return n >= 0 ? "just now" : "in a moment";
  const words = some(n >= 0 ? Math.floor(far / size) : Math.round(far / size), name);
  return n >= 0 ? `${words} ago` : `in ${words}`;
}
const clock = (t) => new Date(t * 1000).toLocaleString("en", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", hour12: false });
// services answer with Discord's way to write times and people
const spoken = (v) => String(v).replace(/<t:(\d+):([a-zA-Z])>/g, (all, t, how) => (how === "R" ? ago(Number(t)) : how === "t" ? new Date(t * 1000).toLocaleTimeString("en", { hour: "2-digit", minute: "2-digit", hourCycle: "h23" }) : how === "f" ? clock(t) : new Date(t * 1000).toLocaleDateString("en", { day: "numeric", month: "long", year: "numeric" }))).replace(/<@(\d+)>/g, "Discord $1");
const person = (k) => (k.who ? [k.who].flat().map(spoken).join(", ") : "");
const nobody = (k) => (k.used || k.tied ? "Used, name not known" : "Nobody yet");

// is one version older than another? The same as on the server
function lower(a, b) {
  const [x, y] = [a, b].map((v) => (v.match(/\d+/g) || []).slice(0, 6).map(Number));
  for (let i = 0; i < 6; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) < (y[i] || 0);
  return false;
}
function lines(text) {
  const out = [];
  let at = 0;
  for (const m of text.matchAll(/\*\*([^*\n]+)\*\*|__([^_\n]+)__|~~([^~\n]+)~~|\*([^*\n]+)\*|`([^`\n]+)`|\[([^\]\n]+)\]\((https?:\/\/[^\s)]+)\)|(https?:\/\/[^\s<>]+)/g)) {
    out.push(text.slice(at, m.index), m[1] ? h("b", {}, ...lines(m[1])) : m[2] ? h("u", {}, ...lines(m[2])) : m[3] ? h("s", {}, ...lines(m[3])) : m[4] ? h("em", {}, ...lines(m[4])) : m[5] ? h("code", {}, m[5]) : Object.assign(h("span.n-link", {}, m[6] || m[8]), { to: m[7] || m[8] }));
    at = m.index + m[0].length;
  }
  return [...out, text.slice(at)].filter(Boolean);
}
const written = (text) => text.split("\n").map((l) => {
  const head = /^(#{1,3}) (.+)/.exec(l), dot = /^\s*[-*] (.+)/.exec(l), small = /^-# (.+)/.exec(l), said = /^> (.+)/.exec(l);
  return h("div" + (head ? ".n-head" + head[1].length : dot ? ".n-dot" : small ? ".n-small" : said ? ".n-quote" : ""), {}, ...lines((head && head[2]) || (dot || small || said || [])[1] || l), l === "" && h("br"));
});

export function home({ speed, post, toast, sure, wear, calm, setup, copy, past, renew, ahead, ran }) {
  let all = { list: [], last: "", past: [] }, now = null, info = null, wrong = null, tab = "start", timer = 0, asked = 0, on = false, adding = false;
  const keys = { service: "all", kind: "all", find: "", from: 0, lists: null }, folk = { show: "all", find: "" }, stats = { days: 30, field: "people", table: false, way: "", back: null };
  let draft = null, fetched = 0, room0 = "", part0 = "err", posts0 = "";
  let watch = { ...NORMAL }, seen = null, base = null, peeked = null, listed = 0, last = 0, mine0 = false, late0 = "", pressed = false;
  let tour = null, reread = false;

  const guide = h("div.n-guide", { hidden: true, role: "status" }), view = h("div.n-view", { tabindex: "-1" }), who = h("button.n-who", { type: "button", "aria-haspopup": "menu" }), state = h("span.n-state", { role: "status" }), ver = h("small.n-ver", { title: "The version your server runs" });
  const words0 = "Refresh", number0 = h("b.n-new2", { hidden: true }), again = h("button.n-icon.n-again", { type: "button", title: words0, "aria-label": words0, onclick: () => renewed() }, glyph("refresh-cw", 17), number0);
  const more0 = h("button.n-icon.n-how", { type: "button", title: "How it keeps up", "aria-label": "How it keeps up", "aria-haspopup": "menu", onclick: () => { fillHow(); how.showPopover(); const at = again.getBoundingClientRect(); how.style.top = at.bottom + 8 + "px"; how.style.left = Math.max(14, more0.getBoundingClientRect().right - how.offsetWidth) + "px"; } }, h("i.down")), how = h("div.n-menu.n-keep", { popover: "auto", "aria-label": "How it keeps up" });
  const menu = h("div.n-menu", { popover: "auto", role: "menu" }), bar = h("div.n-bar", {}, who, ver, state, h("span.n-pair", {}, again, more0)), el = h("section", { id: "home", "aria-label": "Dashboard" }, bar, guide, view, menu, how);
  el.classList.toggle("n-calm", !!calm);
  who.onclick = () => { fillMenu(); menu.showPopover(); const at = who.getBoundingClientRect(); menu.style.left = at.left + "px"; menu.style.top = at.bottom + 8 + "px"; };
  const spin = () => { if (!calm) again.firstChild.animate([{ transform: "none" }, { transform: "rotate(1turn)" }], { duration: 700, easing: "cubic-bezier(.3,0,.2,1)" }); };

  const tabs = h("ol", { id: "tabs" }, h("i.n-glide", { "aria-hidden": "true" })), spots = TABS.map(([id, name, icon]) => {
    const e = h("button", { type: "button", onclick: () => go(id) }, { bell: glyph("megaphone", 17), talk: glyph("message-square", 17), hammer: glyph("hammer", 17), code: glyph("code", 17) }[icon] || pic(icon, 2.3), h("span", {}, name), h("i.n-spot", { "aria-hidden": "true" }));
    tabs.append(h("li", {}, e));
    return { id, e };
  });
  function rail() {
    for (const s of spots) {
      s.e.disabled = !now || adding;
      if (s.id === tab && now && !adding) s.e.setAttribute("aria-current", "page"); else s.e.removeAttribute("aria-current");
    }
    const at = spots.find((s) => s.id === tab).e, glide = tabs.firstChild;
    glideTo(glide, at.parentNode.offsetLeft, now && !adding ? at.offsetWidth : 0, calm);
    if (tabs.scrollWidth > tabs.clientWidth + 1) tabs.scrollTo({ left: at.parentNode.offsetLeft - (tabs.clientWidth - at.offsetWidth) / 2, behavior: calm ? "auto" : "smooth" });
  }
  addEventListener("resize", () => on && rail());

  // what the lists showed last. A page opens with that right away, or a slow server would make every click feel slow. A change of one's own empties it
  const kept = new Map(), spotOf = (id, what, more) => JSON.stringify([id, what, more]);
  function keep(id, what, more, back) {
    if (!back.ok) return;
    kept.delete(spotOf(id, what, more));
    kept.set(spotOf(id, what, more), back);
    if (kept.size > 24) kept.delete(kept.keys().next().value);
  }
  async function swift(box, what, ask, load) {
    const old = kept.get(spotOf(now.id, what, ask));
    if (!old) return load();
    load(old);
    const mine = turn, had = young.get(JSON.stringify([now.id, what === "trials" ? { do: "trials", ...ask } : { do: "desk", what, ...ask }])), rest = had ? had.at + 10000 - Date.now() : 0;
    // seen just now: it looks again a moment later, if somebody is still here
    if (rest > 0) await new Promise((done) => setTimeout(done, rest));
    if (mine !== turn || !box.isConnected || !on || !now || (rest > 0 && (watch.mode === "off" || busyNow()))) return;
    const back = await answer({ kind: what, ask }, rest > 0);
    if (mine !== turn || back.late || !box.isConnected || JSON.stringify(back) === JSON.stringify(old)) return;
    const at = view.scrollTop;
    load(back);
    view.scrollTop = at;
  }
  // what a page asks for when it opens. A window only gets six questions at once and a server only takes so many a minute, so leaving a page calls its questions off,
  // somebody clicking around fast only asks for the page they stop at, and an answer from a moment ago is good enough. Everything that changes something always goes out
  const young = new Map(), LATE = { ok: false, late: true }, bare = (b) => !b.values || Object.keys(b.values).length === 0;
  const opens = (b) => b.do === "bot" || b.do === "trials" || (b.do === "desk" && (["stats", "keys", "players", "online", "bans", "posts", "notes", "runs"].includes(b.what) || (b.what === "version" && !b.set) || (["settings", "server"].includes(b.what) && /^go:(?!undo)/.test(b.key) && bare(b)) || (b.what === "card" && /\|list$/.test(b.key) && bare(b))));
  const looks = (b) => b.do === "desk" && (["home", "key", "player"].includes(b.what) || (b.what === "renew" && !b.go) || (b.what === "settings" && /^see:/.test(b.key)) || (b.what === "server" && /^own:/.test(b.key)));
  let page0 = new AbortController(), went = -1000, hasty = 0, era = 0, drew = 0;
  const forget = () => { era++; young.clear(); };
  function part(sure) {
    const at = performance.now();
    // a page that was just drawn starts by asking, that's not somebody leaving it
    if (sure !== true && at - drew < 8) return;
    page0.abort();
    [page0, hasty, went] = [new AbortController(), at - went < 450 ? hasty + 1 : 0, at];
  }
  async function read(body, anew) {
    const { id } = now, spot = JSON.stringify([id, body]), had = young.get(spot), { signal } = page0;
    if (!opens(body)) {
      const plain = looks(body);
      if (!plain) forget();
      const back = await post("/desk", { do: "ask", id, body });
      if (!plain) forget();
      return back;
    }
    if (had && !anew && Date.now() - had.at < (body.what === "online" ? 3000 : 10000)) return structuredClone(had.back);
    if (hasty > 0 && !anew) await new Promise((done) => setTimeout(done, Math.min(400, hasty * 130)));
    if (signal.aborted) return LATE;
    const from = era, slow = setTimeout(() => state.replaceChildren(h("i.n-wait2"), "Waiting for your server"), 4000);
    const back = await post("/desk", { do: "ask", id, body, leave: true }, signal);
    clearTimeout(slow);
    if (state.textContent === "Waiting for your server" && now) status(!!wrong);
    if (signal.aborted) return LATE;
    if (back.ok && from === era) {
      young.delete(spot);
      young.set(spot, { at: Date.now(), back: structuredClone(back) });
      if (young.size > 40) young.delete(young.keys().next().value);
    }
    return back;
  }
  const theirs = () => read({ do: "bot" });
  // asking the server that's picked; an answer for one that was left in the meantime is dropped
  async function get(what, more = {}, anew) {
    const { id } = now, from = era, back = await read({ do: "desk", what, ...more }, anew);
    if (["keys", "players", "bans"].includes(what) && !more.from && from === era) keep(id, what, more, back);
    return now && now.id === id ? back : { ok: false, late: true };
  }
  async function doing(button, work) {
    if (button.disabled) return null;
    button.disabled = true;
    button.classList.add("busy");
    const back = await work();
    button.disabled = false;
    button.classList.remove("busy");
    if (back.ok) { mine0 = true; kept.clear(); }
    else if (!back.late) toast(back.message || "That didn't work.");
    return back.ok ? back : null;
  }
  // the numbers on the two buttons of the page Script
  const parts = () => [["err", info.broken > 0 ? `Errors (${number(info.broken)})` : "Errors"], ["sw", info.offs > 0 ? `Features (${number(info.offs)} off)` : "Features"], ["run", "Script links"]];
  const recount = () => { const l = view.querySelectorAll(".n-chips")[0]?.children; if (l && has54()) parts().forEach(([, name], i) => { if (l[i] && l[i].textContent !== name) l[i].textContent = name; }); };
  async function refresh(quiet) {
    clearTimeout(timer);
    if (!now) return;
    const mine = ++asked, was = JSON.stringify(info), back = await get("home");
    if (mine !== asked || back.late) return;
    last = Date.now();
    if (back.ok) [info, wrong] = [back, null];
    else if (!quiet || !info) [info, wrong] = [null, back];
    if (back.ok && now.address && back.version === past.version) ran(now.address);
    status(!back.ok);
    if (back.ok && (!seen || mine0 || !quiet)) [seen, mine0] = [numbers(back), false];
    else if (back.ok && late0) seen = { ...seen, ...mineOf(late0) };
    if (back.ok) late0 = "";
    if (on && !adding && (wrong || was === "null" || (tab === "start" && JSON.stringify(info) !== was))) draw();
    if (on && !adding && info && tab === "script" && now.address) recount();
    if (on && !adding && info && quiet && tab === "start" && Date.now() - fetched > 120000) loadStats();
    if (on && !adding && info && quiet && tab === "players" && folk.show === "online") loadFolk(view.querySelector(".n-list"), true);
    if (on && !adding && back.ok && quiet && tab === "script" && watch.mode === "auto" && part0 !== "run" && loadCorner.idle() && !busyNow() && seen && pageNews("script", seen, numbers(back)).length > 0) { forget(); loadCorner(view.lastElementChild, part0); }
    if (on && !adding && back.ok && quiet && watch.mode !== "off") await peek();
    if (mine !== asked) return;
    news();
    next();
  }
  // a window nobody looks at asks less often
  const pause = () => (document.hidden ? Math.max(120, watch.every) : watch.every) * 1000;
  function next() {
    clearTimeout(timer);
    if (on && now && watch.mode !== "off") timer = setTimeout(() => refresh(true), Math.max(200, last + pause() - Date.now()));
  }
  document.addEventListener("visibilitychange", () => { if (on && now && last > 0) next(); });

  // what the open list showed last, so a new answer can be compared with it
  const LISTS = { keys: () => ["keys", { service: keys.service, kind: keys.kind, find: keys.find, from: 0 }], players: () => (folk.show === "online" || folk.show === "customers" ? null : [folk.show === "trials" ? "trials" : "players", { find: folk.find }]), bans: () => ["bans", {}], posts: () => (info && info.bot && info.bot.ready && posts0 === "news" ? ["posts", {}] : null) };
  const listNow = () => { const x = LISTS[tab] && LISTS[tab](); return x && { kind: x[0], ask: x[1], spot: JSON.stringify([now.id, ...x]) }; };
  const trials = async (ask, anew) => { const { id } = now, from = era, back = await read({ do: "trials", ...ask }, anew); if (from === era) keep(id, "trials", ask, back); return now && now.id === id ? back : { ok: false, late: true }; };
  const answer = ({ kind, ask }, anew) => (kind === "trials" ? trials(ask, anew) : get(kind, ask, anew));
  // lights up the rows that are new or different since the last time
  function shown(kind, back, box) {
    const l = now && listNow();
    if (!l || l.kind !== kind) return;
    const list = prints(kind, back), diff = base && base.spot === l.spot ? compare(base.prints, list) : null, fresh = new Set(diff ? [...diff.added, ...diff.changed] : []);
    [...box.querySelectorAll(".n-row")].slice(0, list.length).forEach((row, i) => { if (list[i] && fresh.has(list[i][0])) row.classList.add("n-lately"); });
    if (pressed) toNews(box);
    pressed = false;
    base = { spot: l.spot, prints: list };
    [peeked, listed] = [null, Date.now()];
    if (info) seen = { ...(seen || numbers(info)), ...mineOf(tab) };
    late0 = tab;
    news();
  }
  // new rows can be further down, because every key service has its own part of the list
  function toNews(box) {
    const rows = [...box.querySelectorAll(".n-lately")], { top: a, bottom: z } = view.getBoundingClientRect();
    if (rows.length > 0 && !rows.some((r) => { const at = r.getBoundingClientRect(); return at.top >= a && at.bottom <= z; })) rows[0].scrollIntoView({ block: "center", behavior: calm ? "auto" : "smooth" });
  }
  const mineOf = (page) => { const all = numbers(info), take = { players: ["starts", "fresh", "trials"], keys: ["keys", "used"], bans: ["blocked"], script: ["broken"] }[page] || []; return Object.fromEntries(take.map((k) => [k, all[k]])); };
  const busyNow = () => side.open || !!document.querySelector(":popover-open:not(#toast)") || (tab === "posts" && view.contains(document.activeElement) && document.activeElement !== view) || (tab === "keys" && keys.from > 0);
  async function peek() {
    const l = listNow();
    if (!l || !base || base.spot !== l.spot || Date.now() - listed < 25000) return;
    const mine = turn, back = await answer(l, true);
    if (!back.ok || !on || mine !== turn || !base || (listNow() || {}).spot !== base.spot || base.spot !== l.spot) return;
    listed = Date.now();
    const diff = compare(base.prints, prints(l.kind, back)), found = listNews(l.kind, diff);
    if (found.length > 0 && watch.mode === "auto" && !busyNow()) return void put(l.kind, back);
    peeked = { spot: l.spot, found };
  }
  function put(kind, back) {
    const box = view.querySelector(".n-list"), at = view.scrollTop;
    if (kind === "posts") return void loadPosts(view.querySelector(".n-spot"));
    if (!box) return;
    if (kind === "keys") loadKeys(box, false, back); else if (kind === "bans") loadBans(box, back); else loadFolk(box, true, back);
    view.scrollTop = at;
  }
  function changes() {
    if (!info || !seen || adding || watch.mode === "off") return [];
    const is = numbers(info), open = listNow();
    return THINGS.filter(([id]) => watch.things.includes(id)).map(([page, name]) => {
      const here = tab === page, found = here && page !== "script" ? (open && peeked && peeked.spot === open.spot ? peeked.found : []) : pageNews(page, seen, is);
      return { page, name: TABS.find(([id]) => id === page)[1], here, found, n: found.reduce((sum, [n]) => sum + n, 0) };
    }).filter((x) => x.n > 0);
  }
  function news() {
    // by itself: only what couldn't be put on the screen yet is counted
    const list = changes().filter((x) => watch.mode === "count" || x.here), n = list.reduce((sum, x) => sum + x.n, 0), words = list.map((x) => x.found.map(([, w]) => w).join(", ")).join(", ");
    const more = n > 0 && number0.textContent !== (n > 99 ? "99+" : String(n));
    number0.hidden = n === 0;
    number0.textContent = n === 0 ? "" : n > 99 ? "99+" : String(n);
    again.classList.toggle("n-has", n > 0);
    again.title = n > 0 ? `${words}. Press to refresh.` : words0;
    again.setAttribute("aria-label", n > 0 ? `Refresh, ${some(n, "change")}: ${words}` : words0);
    if (more && !calm) number0.animate([{ transform: "scale(.6)" }, { transform: "scale(1.16)", offset: 0.55 }, { transform: "none" }], { duration: 420, easing: "cubic-bezier(.2,.8,.2,1)" });
    for (const s of spots) s.e.classList.toggle("n-dotted", list.some((x) => x.page === s.id && s.id !== tab));
    document.title = `${n > 0 && on ? `(${n > 99 ? "99+" : n}) ` : ""}${plainTitle}`;
    if (how.matches(":popover-open") && !how.contains(document.activeElement)) fillHow();
  }
  const plainTitle = document.title.replace(/^\(\d+\+?\) /, "");
  function renewed() {
    spin();
    kept.clear();
    part();
    forget();
    [fetched, mine0, pressed] = [0, true, tab !== "start"];
    if (tab !== "start" && info && !adding) draw();
    refresh(true);
  }
  // one after the other, or an older choice could arrive last and win
  let keeping = Promise.resolve();
  async function keepUp(more) {
    watch = { ...watch, ...more };
    news();
    status(!!wrong);
    fillHow();
    if (more.mode && more.mode !== "off") refresh(true); else next();
    const back = await (keeping = keeping.then(() => post("/desk", { do: "watch", watch })).catch(() => ({ ok: false })));
    if (!back.ok) toast(back.message || "That couldn't be saved.");
  }
  function fillHow() {
    const list = changes(), held = [...how.querySelectorAll("button, select, input")].indexOf(document.activeElement);
    const often = h("select", { "aria-label": "How often it looks", onchange: () => keepUp({ every: Number(often.value) }) }, TIMES.map(([n, name]) => h("option", { value: String(n) }, name)));
    often.value = String(watch.every);
    how.replaceChildren(...[list.length > 0 && h("div.n-since", {}, h("h3", {}, "Since you last looked"), list.map((x) => h("button.n-pick", { type: "button", onclick: () => { how.hidePopover(); if (x.here) renewed(); else go(x.page); } }, h("span.n-many", {}, x.n > 99 ? "99+" : String(x.n)), h("span", {}, h("b", {}, x.name), h("small", {}, x.found.map(([, w]) => w).join(", ")))))), list.length > 0 && h("hr"),
      h("h3", {}, "When something changes"), h("div", { role: "radiogroup", "aria-label": "When something changes" }, MODES.map(([id, name, words]) => h("button.n-pick.n-mode", { type: "button", role: "radio", "aria-checked": String(watch.mode === id), onclick: () => keepUp({ mode: id }) }, h("i.n-ring"), h("span", {}, h("b", {}, name), h("small", {}, words))))),
      watch.mode !== "off" && h("label.n-often", {}, h("span", {}, "Looks every"), often),
      watch.mode === "count" && [h("hr"), h("h3", {}, "What counts"), h("div.n-counts", {}, THINGS.map(([id, name]) => { const i = h("input", { type: "checkbox", onchange: () => keepUp({ things: THINGS.map(([x]) => x).filter((x) => (x === id ? i.checked : watch.things.includes(x))) }) }); i.checked = watch.things.includes(id); return h("label.tick", {}, i, name); }))]].flat(9).filter(Boolean));
    if (held >= 0) how.querySelectorAll("button, select, input")[held]?.focus({ preventScroll: true });
  }
  const runs = () => (info && info.version && now && now.address ? "v" + info.version : "");
  function status(lost) {
    const off = !lost && watch.mode === "off", at = new Date(last || Date.now()).toLocaleTimeString("en", { hour: "2-digit", minute: "2-digit", second: off ? undefined : "2-digit", hour12: false });
    state.replaceChildren(h("i" + (lost ? ".n-off" : off ? ".n-still" : ""), {}), lost ? "Not connected" : off ? `From ${at}` : "Live");
    ver.textContent = lost ? "" : runs();
    state.title = lost ? "" : off ? "It only asks when you press refresh." : `Asked ${at}. It asks again by itself.`;
  }

  const face = (x, size) => (x.service ? mark(x.service, size) : mark("nyx", size)), under = (x) => (x.address ? x.address.replace(/^https?:\/\//, "") : "Straight from this computer");
  function fillMenu() {
    const close = (work) => () => { menu.hidePopover(); work(); };
    menu.replaceChildren(...[...all.list.map((x) => h("button.n-pick", { type: "button", role: "menuitem", "aria-current": now && x.id === now.id ? "true" : null, onclick: close(() => pick(x.id)) }, face(x, "small"), h("span", {}, h("b", {}, x.name), h("small", {}, under(x))), now && x.id === now.id && pic("check", 3))), all.list.length > 0 && h("hr"),
      h("button.n-pick", { type: "button", role: "menuitem", onclick: close(() => { adding = true; draw(1); }) }, h("span.n-round", {}, pic("fresh", 2.6)), h("span", {}, h("b", {}, "Connect something else"))),
      now && h("button.n-pick", { type: "button", role: "menuitem", onclick: close(like) }, h("span.n-round", {}, glyph("palette", 17)), h("span", {}, h("b", {}, "Name and theme"))),
      speed() && h("button.n-pick", { type: "button", role: "menuitem", onclick: close(quick) }, h("span.n-round", {}, glyph("gauge", 17)), h("span", {}, h("b", {}, "Performance"))),
      now && now.address && now.where !== "cloudflare" && !/\.workers\.dev$/i.test(now.address) && info && !older(info.version || "0", "2.60.0") && h("button.n-pick", { type: "button", role: "menuitem", onclick: close(password) }, h("span.n-round", {}, glyph("key", 17)), h("span", {}, h("b", {}, "Change password"))),
      now && /^http:/i.test(now.address) && info && !older(info.version || "0", "2.61.0") && h("button.n-pick", { type: "button", role: "menuitem", onclick: close(secure) }, h("span.n-round", {}, glyph("shield-check", 17)), h("span", {}, h("b", {}, "Get a safe address"), h("small", {}, "With https, in two steps"))),
      now && now.address && info && h("button.n-pick", { type: "button", role: "menuitem", onclick: close(renewal) }, h("span.n-round", {}, glyph("refresh-cw", 17)), h("span", {}, h("b", {}, "Updates"))),
      now && info && h("button.n-pick", { type: "button", role: "menuitem", onclick: close(() => { [reread, tour] = [true, null]; if (tab === "start") draw(1); else go("start"); led(); }) }, h("span.n-round", {}, glyph("sparkles", 17)), h("span", {}, h("b", {}, "What's new"))),
      now && h("button.n-pick", { type: "button", role: "menuitem", onclick: close(leave) }, h("span.n-round", {}, glyph("log-out", 17)), h("span", {}, h("b", {}, "Disconnect")))].filter(Boolean));
  }
  async function leave() {
    if (!(await sure(`Disconnect ${now.name}?`, now.address ? "Only this app forgets it. Your server and everything on it stays." : "This app forgets the API key. Your keys at the service stay.", "Disconnect", "Keep it"))) return;
    take(await post("/desk", { do: "drop", id: now.id }));
    pick(all.last);
  }
  // how much the moving background may cost. By itself it goes by the computer
  function quick() {
    const pace = speed(), says = h("p.say", { role: "status" }), pick0 = h("select", { "aria-label": "Moving background", onchange: () => { pace.set(pick0.value); post("/desk", { do: "pace", pace: pick0.value }); tell(); } }, PICKS.map(([id, words]) => h("option", { value: id }, words)));
    const tell = () => { says.textContent = pace.now === "still" ? "The background doesn't move." : `It draws ${PACES[pace.now]} pictures a second now${pace.kind ? "" : pace.battery ? ", a bit less because you're on battery" : ", picked for your computer"}. When another window is in front, it stops.`; };
    pick0.value = pace.kind;
    tell();
    sheet("Performance", "Everything looks the same with each one. Only the background moves with fewer pictures.", h("div.fields", {}, h("div.field.wide", {}, h("span", {}, "Moving background"), pick0)), says);
  }
  // a name with https from the host. People make it there and paste it, everything else happens by itself
  function secure() {
    const id = now.id, from = now.address, name = "Safe https address";
    if (!/^http:/i.test(from)) return void sheet(name, "Your server has one already, so there's nothing to do.", mono(from));
    const box = line("Paste the name here", { hint: "my-hub.wisp.uno", need: true, about: "It doesn't matter if there's a port at the end." }), says = h("div", { role: "status" });
    const tell = (head, words, waits) => says.replaceChildren(h("div.item.carry.n-door" + (waits ? ".waits" : ""), {}, waits ? h("i.n-wait2") : glyph("alert-triangle", 20), h("div", {}, h("b", {}, head), h("small", {}, words))));
    const go = h("button.go", { type: "button", onclick: async () => {
      if (!safely(box.input.value)) return void tell("That isn't a name yet", "It looks like my-hub.wisp.uno. Your old address with only numbers can't have https.");
      const typed = box.input.value;
      box.input.value = safely(typed).replace("https://", "");
      go.disabled = box.input.disabled = true;
      tell("Looking for your server there", "This takes a few seconds.", true);
      for (let i = 0; i < 100; i++) {
        const back = await post("/desk", { do: "address", id, to: typed });
        if (!says.isConnected || !side.open) return back.state === "done" ? void done(back) : undefined;
        if (back.state === "done") return void done(back);
        if (!back.ok) { tell("That didn't work", back.message || "Try again."); break; }
        tell("Your new name isn't ready yet", "That's normal, it takes a few minutes. Nyx keeps looking, so leave this open.", true);
        if (i === 99) { tell("Still nothing there", "Look in your host's panel if the name says Active and belongs to this server. Then try again."); break; }
        await new Promise((r) => setTimeout(r, 5000));
      }
      go.disabled = box.input.disabled = false;
    } }, "Set it up");
    function done(back) {
      take(back);
      now = all.list.find((x) => x.id === now.id) || now;
      top();
      refresh();
      if (!side.open || now.id !== id) return void toast("Your server has a safe address now");
      sheet("Your server has a safe address", "Nobody on a player's network can read what your script sends there. Your server, your bot and this app use it already.", h("h3.n-gap", {}, "One thing is left: your script"), h("p", {}, "Put the new address everywhere the old one is, then give out the new version."), facts(fact("Old", from), fact("New", back.to)), mono(back.to), h("p.say", {}, "No hurry: older copies of your script keep working with the old address."), h("div.row", {}, h("button.go.small", { type: "button", onclick: () => side.close() }, "Done")));
    }
    sheet(name, "Right now, somebody on a player's Wi-Fi could read what your script sends. A name with https stops that, and it's free on hosts like Wispbyte.", h("ol.steps", {}, h("li", {}, "Open your server on Wispbyte and press ", h("b", {}, "Add a free subdomain"), ". Pick a name that ends in ", h("b", {}, ".wisp.uno"), ". ", h("button.link", { type: "button", onclick: () => post("/open", { what: "wispbyte" }) }, "Open Wispbyte")), h("li", {}, "Paste the name here. Nyx does the rest.")), h("div.n-gap", {}, box), h("div.row", {}, go), says, h("p.say", {}, "On another host, look for a domain or a proxy with https in its panel."));
  }
  // a new password for the server. It's made here, so nobody has to think of a good one
  function password() {
    const id = now.id, letters = "abcdefghjkmnpqrstuvwxyzABCDEFGHJKMNPQRSTUVWXYZ23456789", fresh = () => { let out = ""; while (out.length < 24) for (const b of crypto.getRandomValues(new Uint8Array(40))) if (b < 216 && out.length < 24) out += letters[b % 54]; return out; };
    const box = line("New password", { value: fresh(), need: true, most: 200, about: "At least 12 characters. Copy it if you also open your server's page in a browser. This app remembers it by itself." });
    const copy = h("button.go.small.calm", { type: "button", onclick: async () => { await navigator.clipboard.writeText(box.input.value); toast("Copied"); } }, "Copy it");
    const go = h("button.go", { type: "button", onclick: async () => {
      if (box.input.value.trim().length < 12) return void toast("Use at least 12 characters");
      const back = await doing(go, () => post("/desk", { do: "password", id, next: box.input.value.trim() }));
      if (!back) return;
      take(back);
      now = all.list.find((x) => x.id === id) || now;
      side.close();
      toast("Your server has a new password");
      refresh();
    } }, "Change it");
    sheet("Change password", "The old one stops working right away. Your bot, key services and scripts keep working.", box, h("div.row", {}, go, copy));
  }
  function like() {
    const name = h("input", { type: "text", value: now.name, maxlength: "60", "aria-label": "Name" }), dots = h("div.n-dots", { role: "radiogroup", "aria-label": "Theme" }), id = now.id;
    name.value = now.name;
    for (const [n, t] of Object.entries(themes)) dots.append(h("button", { type: "button", role: "radio", title: n, "aria-label": n, "aria-checked": String((now.theme || "Ember") === n), style: `--ta:#${t.a};--tm:#${t.m};--tb:#${t.b}`, onclick: async (e) => {
      for (const b of dots.children) b.setAttribute("aria-checked", String(b === e.currentTarget));
      wear(n);
      take(await post("/desk", { do: "change", id, theme: n }));
      now = all.list.find((x) => x.id === id) || now;
    } }));
    const keep = async () => { take(await post("/desk", { do: "change", id, name: name.value })); now = all.list.find((x) => x.id === id) || now; top(); };
    name.onchange = keep;
    sheet("Name and theme", "Only in this app. Nobody else sees it.", h("div.fields", {}, h("div.field.wide", {}, h("span", {}, "Name"), name), h("div.field.wide", {}, h("span", {}, "Theme"), dots)));
  }
  const take = (back) => { if (back.ok) { all = { list: back.list, last: back.last, past: back.past }; if (back.watch) watch = back.watch; } };
  function top() {
    bar.hidden = !now || adding;
    if (now) who.replaceChildren(face(now, "small"), h("b", {}, now.name), h("i.down"));
    ver.textContent = runs();
  }
  function pick(id, name = tab) {
    now = all.list.find((x) => x.id === id) || null;
    [info, wrong, adding, tab] = [null, null, false, name];
    Object.assign(keys, { service: "all", kind: "all", find: "", from: 0, lists: null });
    Object.assign(folk, { show: "all", find: "" });
    stats.back = null;
    loadServer.leave();
    [draft, room0] = [null, ""];
    [seen, base, peeked, listed, mine0, late0] = [null, null, null, 0, false, ""];
    [tour, reread] = [null, false];
    led();
    news();
    wear((now && now.theme) || "Ember");
    state.replaceChildren(h("i.n-wait2"), "Asking");
    draw(1);
    refresh();
  }
  function go(id) {
    const place = (x) => TABS.findIndex(([y]) => y === x), way = Math.sign(place(id) - place(tab)) || 1;
    if (id === tab && !adding) return;
    part(true);
    [tab, adding] = [id, false];
    if (tour && tour.at && tour.at.page !== id) tour.at = null;
    led();
    draw(way);
    news();
  }

  // what an update brought: a list on the overview, and a line on top that leads through it
  const fresh0 = () => (!info ? [] : reread ? newsOf("0.0.0", info.version, info) : newsOf(info.seen || info.version, info.version, info));
  const gone = () => (tour ? tour.done : new Set());
  function lead(x) {
    side.close();
    tour = { done: gone(), at: x };
    tour.done.add(x.id);
    if (x.part) { if (x.page === "script") part0 = x.part; }
    if (x.page === "posts") posts0 = x.part || "news";
    if (x.spot) (x.page === "server" ? loadServer : loadTalk).open(x.spot, x.light);
    if (x.page && tab !== x.page) go(x.page); else if (x.page) draw(1); else if (tab !== "start") { tab = "start"; draw(-1); } else draw();
    led();
    if (x.page && !x.spot) lit(x.light);
    if (x.menu) setTimeout(() => more0.click(), calm ? 0 : 260);
    if (x.code) line0(x);
    if (x.open === "renewal") renewal();
    if (x.open === "address") secure();
  }
  function line0(x) {
    sheet(x.name, "This one is in your script, not on your server.", h("p", {}, "Put this line inside ", h("code", {}, x.put), ":"), h("div.n-mono", {}, h("code", {}, x.code), h("button.go.small", { type: "button", onclick: (e) => copy(e.currentTarget, x.code) }, pic("copy"), "Copy")), h("p", {}, x.about), h("div.row", {}, h("button.go.small.calm", { type: "button", onclick: () => { const list = fresh0(), next = list[list.indexOf(x) + 1]; if (next) lead(next); else over(); } }, fresh0().at(-1) === x ? "Done" : "Next new thing")));
  }
  async function lit(list) {
    const mine = turn0;
    for (let i = 0; i < 60 && view.querySelector(".n-hold"); i++) await new Promise((r) => setTimeout(r, 50));
    if (mine !== turn0 || !tour || !tour.at) return;
    for (const where of list) view.querySelector(where)?.classList.add("n-fresh");
  }
  function led() {
    const list = fresh0(), x = tour && tour.at, i = list.indexOf(x);
    guide.hidden = !x || adding;
    if (!x) return;
    const next = list[i + 1];
    guide.replaceChildren(h("em.pill.n-new3", {}, "New"), h("div", {}, h("b", {}, x.name), h("small", {}, x.words)), h("span.n-of", {}, `${i + 1} of ${list.length}`), h("button.go.small", { type: "button", onclick: () => (next ? lead(next) : over()) }, next ? "Next" : "Done"), h("button.n-icon", { type: "button", title: "Close", "aria-label": "Close what's new", onclick: () => { tour.at = null; loadTalk.leave(); loadServer.plain(); led(); draw(); } }, pic("x")));
  }
  async function over() {
    const { id } = now, { version } = info;
    [tour, reread, info] = [null, false, { ...info, seen: version }];
    side.close();
    loadTalk.leave();
    loadServer.plain();
    led();
    if (tab === "start") draw(); else go("start");
    const back = await post("/desk", { do: "seen", id, version });
    if (!back.ok) toast(back.message || "That couldn't be saved.");
  }
  const brought = () => {
    const list = fresh0(), does = (x) => (x.code ? "Get the line" : "Show me");
    return list.length > 0 && h("section.n-card.n-brought", {}, h("header", {}, h("div", {}, h("h2", {}, reread ? "What's new" : "Your server is up to date"), h("p", {}, reread ? "The latest first." : `${some(list.length, "new thing")} since version ${info.seen}. Your keys, players and settings are still there.`)), h("div.row.n-flat", {}, h("button.link", { type: "button", onclick: over }, "Hide"), h("button.go.small", { type: "button", onclick: () => lead(list[0]) }, "Show me all", h("span", { html: svg("next", 2.4) })))),
      h("div.n-list", {}, list.map((x) => h("div.n-row.n-thing" + (gone().has(x.id) ? ".n-was" : ""), {}, h("span.n-round", {}, gone().has(x.id) ? pic("check", 3) : glyph(x.icon, 17)), h("span", {}, h("b", {}, x.name), h("small", {}, x.words)), h("button.go.small.calm", { type: "button", "aria-label": `${does(x)}: ${x.name}`, onclick: () => lead(x) }, does(x))))));
  };

  const title = (words, ...more) => h("header.n-title", {}, h("h1", {}, words), ...more), say = (...words) => h("p.lead", {}, ...words);
  const wait = (...tall) => tall.map((x) => h("div.n-hold", { style: `height:${x}px`, "aria-hidden": "true" }));
  const lost = (list) => list && list.length > 0 && h("div.item.taken", {}, glyph("alert-triangle", 20), h("div", {}, ...list.map((m) => h("small", {}, `${nameOf(m.at)}: ${m.say}`))));
  const nameOf = (id) => (info && info.services.find((s) => s.id === id) || {}).name || id;
  const can = (id, what) => !!info && info.services.some((s) => (id === "all" || s.id === id) && s.can.includes(what));
  const chips = (list, get, set, label) => h("div.n-chips", { role: "radiogroup", "aria-label": label }, list.map(([id, name, art]) => h("button", { type: "button", role: "radio", "aria-checked": String(get() === id), onclick: (e) => { for (const b of e.currentTarget.parentNode.children) b.setAttribute("aria-checked", String(b === e.currentTarget)); set(id); } }, art, name)));
  const seek = (hint, value, set) => {
    const i = h("input", { type: "text", placeholder: hint, "aria-label": hint, autocomplete: "off", spellcheck: "false" });
    let turn = 0;
    i.value = value;
    i.oninput = () => { clearTimeout(turn); turn = setTimeout(() => set(i.value.trim()), 380); };
    i.onkeydown = (e) => { if (e.key === "Enter") { clearTimeout(turn); set(i.value.trim()); } };
    return h("label.find.n-seek", {}, h("span", {}, glyph("search", 20)), i);
  };
  const line = (label, { hint = "", value = "", long, secret, about: words, most = 200, need } = {}) => {
    const i = long ? h("textarea", { rows: "5", maxlength: String(most), placeholder: hint }) : h("input", { type: secret ? "password" : "text", maxlength: String(most), placeholder: hint, autocomplete: "off", spellcheck: "false" });
    i.value = value;
    const e = h("label.field.wide", {}, h("span", {}, label, need === false && h("i", {}, "optional")), i, words && h("small", {}, words));
    return Object.assign(e, { input: i });
  };
  const span = (label, list, start) => {
    const own = h("input", { type: "text", placeholder: "Or type one, like 12h", "aria-label": label + ", typed", autocomplete: "off" });
    let value = start;
    const row = chips(list, () => value, (v) => { value = v; own.value = ""; }, label), e = h("div.field.wide", {}, h("span", {}, label), row, own);
    own.oninput = () => { for (const b of row.children) b.setAttribute("aria-checked", String(!own.value.trim() && list[[...row.children].indexOf(b)][0] === value)); };
    return Object.assign(e, { get: () => own.value.trim() || value });
  };

  // the sheet on the right
  const side = h("dialog.n-side", { "aria-label": "Details" });
  document.body.append(side);
  side.addEventListener("click", (e) => { if (e.target === side) side.close(); });
  function sheet(name, words, ...rest) {
    const body = h("div.n-in", { tabindex: "-1", autofocus: true }, h("header", {}, h("h2", {}, name), h("button.wipes", { type: "button", "aria-label": "Close", onclick: () => side.close() }, pic("x"))), words && h("p", {}, words), ...rest.flat(9).filter(Boolean));
    side.replaceChildren(body);
    if (!side.open) side.showModal();
    else body.focus({ preventScroll: true });
    side.scrollTop = 0;
    return body;
  }
  const fact = (name, value) => value !== "" && value !== null && value !== undefined && value !== false && [h("dt", {}, name), h("dd", {}, value)];
  const facts = (...list) => h("dl.n-facts", {}, list.flat(3).filter(Boolean));
  const mono = (text, words = "Copy") => h("div.n-mono", {}, h("code", {}, text), h("button.n-icon", { type: "button", title: words, "aria-label": words, onclick: (e) => { copy(h("i"), text); const b = e.currentTarget; b.replaceChildren(pic("check", 3)); setTimeout(() => b.replaceChildren(pic("copy")), 1400); } }, pic("copy")));
  const devices = (name, list, same) => list && list.length > 0 && h("div.n-ids", {}, h("h3", {}, `${name} ${list.length === 1 ? "HWID" : "HWIDs"}`), list.slice(0, 10).map((d, i) => [mono(d), same && same[i] && h("small", {}, "The same device as the Nyx ID ", h("b", {}, same[i]))]), list.length > 10 && h("small", {}, `And ${list.length - 10} more.`));

  const pages = {
    start() {
      const { now: n, services, log } = info, main = services.filter((s) => s.id !== "nyx" || s.sum.keys > 0 || services.length === 1);
      const tile = (icon, value, name, small, to) => h("button.n-stat", { type: "button", onclick: to }, h("span", {}, icon, name), h("b", {}, value === null ? "?" : number(value)), h("small", {}, small || "\u00a0"));
      const first = [
        h("button.n-live" + (n.online > 0 ? ".n-lit" : ""), { type: "button", onclick: () => { folk.show = "online"; go("players"); } }, h("span", {}, h("i"), "Online now"), h("b", {}, number(n.online)), h("small", {}, n.online > 0 ? "See who's playing" : "Nobody right now")),
        log ? tile(pic("players", 2.2), n.today, "Players today", `${number(n.players)} this month`, () => { folk.show = "all"; go("players"); }) : tile(glyph("trending-up", 16), n.starts, "Starts in all", "Counted by your key service", null),
        log ? tile(glyph("play", 16), n.begun, "Starts today", n.starts > n.begun ? `${number(n.starts)} in all` : "", null) : null,
        tile(pic("key", 2.2), n.used === null ? n.keys : n.used, n.used === null ? "Keys" : "Keys in use", n.used === null ? "" : `${number(n.keys)} in all`, () => go("keys")),
        tile(pic("shield", 2.2), n.blocked, "Blocked", n.trials > 0 ? some(n.trials, "free trial") : "", () => go("bans")),
      ];
      const newer = info.version && past.version && info.version !== past.version && older(info.version, past.version);
      return [
        going && going.id === now.id ? waiting() : newer && h("div.item.carry", {}, glyph("refresh-cw", 20), h("div", {}, h("b", {}, "There's an update for this server"), h("small", {}, `${[...newsOf(info.version, past.version, info).slice(0, 3).map((x) => x.name), "and it keeps your keys, players and settings"].join(", ").replace(/^and it/, "It")}.`)), updates()),
        brought(),
        info.broken > 0 && h("div.item.n-alert", {}, glyph("bug", 20), h("div", {}, h("b", {}, info.broken === 1 ? "One error in your script" : `${number(info.broken)} errors in your script`), h("small", {}, "See what broke, for how many people, and switch that feature off until it's fixed.")), h("button.go.small.calm", { type: "button", onclick: () => { part0 = "err"; go("script"); } }, "Look")),
        info.offs > 0 && h("div.item.n-alert", {}, glyph("toggle-left", 20), h("div", {}, h("b", {}, `${some(info.offs, "feature is", "features are")} switched off for everyone`), h("small", {}, "Switch them on again when they work.")), h("button.go.small.calm", { type: "button", onclick: () => { part0 = "sw"; go("script"); } }, "Look")),
        info.bot && info.bot.problem && h("div.item.taken", {}, glyph("alert-triangle", 20), h("div", {}, h("b", {}, "The bot has a problem"), h("small", {}, info.bot.problem))),
        h("div.n-now", {}, first), graph(), h("section.n-card", {}, h("header", {}, h("h2", {}, main.length > 1 || now.address ? "Where your keys are" : "Your key service"), info.more.length > 0 && h("button.go.calm.small", { type: "button", onclick: plugs }, pic("fresh"), "Connect another")), h("div.n-services", {}, main.map(service))), most(),
      ];
    },
    keys() {
      const box = h("div.n-list"), make = can("all", "make") && h("button.go.small", { type: "button", onclick: newKey }, pic("fresh"), "New key"), list = info.services.filter((s) => s.can.includes("list") || s.can.includes("find"));
      const filters = h("div.n-tools"), ask = () => { part(); keys.from = 0; return swift(box, ...LISTS.keys(), (old) => loadKeys(box, false, old)); };
      const which = h("select", { "aria-label": "Which keys", onchange: () => { keys.kind = which.value; ask(); } }, KINDS.map(([id, name]) => h("option", { value: id }, name)));
      which.value = keys.kind;
      const kinds = () => { which.hidden = !info.services.some((s) => (keys.service === "all" || s.id === keys.service) && s.filters); };
      filters.append(seek("Search a key, a note, a player or a HWID", keys.find, (v) => { keys.find = v; ask(); }), which);
      kinds();
      queueMicrotask(ask);
      return [title("Keys", make), list.length > 1 && chips([["all", "All"], ...list.map((s) => [s.id, s.name, mark(s.id, "tiny")])], () => keys.service, (v) => { keys.service = v; kinds(); ask(); }, "Key service"), filters, box];
    },
    players() {
      const box = h("div.n-list"), tools = h("div.n-tools"), show = () => { part(); tools.hidden = folk.show === "online" || folk.show === "customers"; if (folk.show === "customers") loadCorner(box, "cust"); else if (folk.show === "online") loadFolk(box); else swift(box, ...LISTS.players(), (old) => loadFolk(box, false, old)); };
      tools.append(seek("Search a name, a user ID, a Nyx ID or a HWID", folk.find, (v) => { folk.find = v; show(); }));
      queueMicrotask(show);
      return [title("Players", h("button.go.small.calm", { type: "button", onclick: () => ban() }, pic("shield"), "Block someone")), chips([["all", "Everyone"], ["online", "Online now"], ...(now.address && info.now.trials > 0 ? [["trials", "Free trials"]] : []), ...(info.bot && info.bot.ready && has54() ? [["customers", "Customers"]] : [])], () => folk.show, (v) => { folk.show = v; show(); }, "Which players"), tools, box];
    },
    bans() {
      const box = h("div.n-list", {}, wait(58, 58, 58)), gate = h("div", {}, now.address && wait(58));
      swift(box, "bans", {}, (old) => loadBans(box, old));
      if (now.address) loadGate(gate);
      return [title("Blocked", h("button.go.small", { type: "button", onclick: () => ban() }, pic("fresh"), "Block someone")), say("They can't use your script. If a key service can ban devices too, it happens there as well."), gate, box];
    },
    posts() {
      const ready = !!info.bot && info.bot.ready, outer = h("div"), needs = (art, head, words, name) => h("div.n-empty", {}, art, h("h2", {}, head), h("p", {}, words), h("button.go", { type: "button", onclick: setup }, name));
      const WAYS = [["news", mark("discord"), "In Discord", "A message in your channels"], ["game", glyph("gamepad-2", 23), "In the game", "A pop-up on people's screens"], ["gift", glyph("gift", 22), "Giveaways", "Keys for the winners"]].filter(([id]) => id !== "gift" || has54());
      if (posts0 === "" || !WAYS.some(([id]) => id === posts0)) posts0 = ready || !now.address ? "news" : "game";
      // every one gets a place of its own, so an answer that's late can't end up in another one
      let box = null;
      const show = () => {
        part();
        if (posts0 === "game" && !now.address) box.replaceChildren(needs(h("span.n-round.n-large", {}, glyph("gamepad-2", 26)), "This needs your own Nyx server", "You're connected straight to a key service. With your own server you can send a pop-up to everyone who's playing.", "Set one up"));
        else if (posts0 === "game" && older(info.version, "2.58.0")) { if (has54()) loadCorner(box, "mn"); else box.replaceChildren(behind()); }
        else if (posts0 === "game") loadGame(box, now.id);
        else if (!ready) box.replaceChildren(needs(mark("bot", "big"), "This needs your Discord bot", (now.address ? "Your server has no bot yet. " : "You're connected straight to a key service. ") + (posts0 === "gift" ? "Set one up, and it draws the winners and gives them their keys." : "Set one up, then write updates and warnings here and post them in any channel."), "Set up a bot"));
        else if (posts0 === "news") loadPosts(box); else loadCorner(box, "gift");
      };
      const ways = h("div.n-lanes", { role: "radiogroup", "aria-label": "Where it goes" }, WAYS.map(([id, art, name, words]) => h("button", { type: "button", role: "radio", "data-way": id, "aria-checked": String(posts0 === id), onclick: (e) => { if (posts0 === id) return; posts0 = id; for (const b of e.currentTarget.parentNode.children) b.setAttribute("aria-checked", String(b === e.currentTarget)); place(); show(); } }, h("span.n-sign", {}, art), h("div", {}, h("b", {}, name), h("small", {}, words)))));
      const place = () => outer.replaceChildren(box = h("div.n-spot", {}, wait(320)));
      place();
      queueMicrotask(show);
      return [title("Announce"), ways, outer];
    },
    script() {
      if (!now.address) return [title("Script"), h("div.n-empty", {}, h("span.n-round.n-large", {}, glyph("code", 26)), h("h2", {}, "This needs your own Nyx server"), h("p", {}, "You're connected straight to a key service. With your own server you see here what breaks in your script, and switch features off."), h("button.go", { type: "button", onclick: setup }, "Set one up"))];
      if (!has54()) return [title("Script"), behind()];
      // every one gets a place of its own, so an answer that's late can't end up in another one
      let box = h("div.n-spot", {}, wait(58, 58, 58));
      const show = () => { if (part0 !== "run") loadCorner(box, part0); else if (older(info.version, "2.60.0")) box.replaceChildren(behind()); else loadRuns(box, now.id); };
      queueMicrotask(show);
      return [title("Script"), chips(parts(), () => part0, (v) => { part0 = v; part(); loadRuns.home(); const next = h("div.n-spot", {}, wait(58, 58, 58)); box.replaceWith(next); box = next; show(); }, "What to look at"), box];
    },
    talk() {
      if (!info.bot || !info.bot.ready) return [title("Messages"), h("div.n-empty", {}, mark("bot", "big"), h("h2", {}, "This needs your Discord bot"), h("p", {}, "Set up a bot, and you can pick here what it posts, how long its messages are, and which words, colors and emojis they have."), h("button.go", { type: "button", onclick: setup }, "Set up a bot"))];
      const box = h("div", {}, wait(320));
      queueMicrotask(() => loadTalk(box));
      return [title("Messages"), box];
    },
    server() {
      if (!info.bot || !info.bot.ready) return [title("Server builder"), h("div.n-empty", {}, mark("bot", "big"), h("h2", {}, "This needs your Discord bot"), h("p", {}, "Set up a bot, pick a template, and it builds your whole Discord server: channels, roles, tickets, messages and banners. What you have already stays."), h("button.go", { type: "button", onclick: setup }, "Set up a bot"))];
      const box = h("div", {}, wait(420)), more = h("div.row.n-flat.n-main");
      loadServer(box, more);
      return [title("Server builder", more), box];
    },
  };

  const has54 = () => !!info && info.broken !== undefined;
  const home0 = () => ({ id: now.id, version: (info && info.version) || "2.40.0" });
  // the server gets the new version itself. Hosts only: this page waits until it's back, or says what went wrong
  let going = null;
  async function direct(button) {
    const id = now.id, was = info.version, to = info.renew.newest || past.version, before = info.renew.last ? info.renew.last.at : 0;
    if (!(await sure("Update your server now?", "It gets the new version by itself and is gone for about a minute. Your keys, players and settings stay. If the new version doesn't start there, the old one comes back.", "Update now", "Not now"))) return;
    const back = await doing(button, () => get("renew", { go: true }));
    if (!back) return;
    side.close();
    going = { id, was, to: back.to || to, says: "Getting the new version" };
    if (tab === "start") draw(); else go("start");
    clearTimeout(timer);
    for (const end = Date.now() + 240000; Date.now() < end;) {
      await new Promise((r) => setTimeout(r, 2500));
      if (!now || now.id !== id) return void (going = null);
      const home1 = await get("home");
      if (home1.late) return void (going = null);
      if (!home1.ok) { if (going.says !== "Starting it again") { going.says = "Starting it again"; if (tab === "start") draw(); } continue; }
      const last = (home1.renew && home1.renew.last) || {};
      if (home1.version === was && !(["undone", "stopped"].includes(last.state) && last.at !== before)) continue;
      going = null;
      [info, wrong] = [home1, null];
      if (home1.version === past.version) ran(now.address);
      toast(home1.version === was ? `The new version ${last.why || "didn't start there"}, so version ${was} is back. Nothing is lost.` : `Your server runs version ${home1.version} now`);
      draw();
      return next();
    }
    going = null;
    refresh();
  }
  // somebody pressed Update outside the dashboard, and this server can do it without a file
  async function straight(id, back) {
    for (const end = Date.now() + 25000; now && now.id === id && !info && !wrong && Date.now() < end;) await new Promise((r) => setTimeout(r, 60));
    if (!now || now.id !== id || !info) return;
    info.renew = { ...info.renew, ...back };
    if (back.fresh && !back.node && !back.bad && !back.why) return direct(h("button"));
    if (back.fresh || back.why || older(back.here, past.version)) return renewal();
    toast(`Your server runs the newest version already, ${back.here}`);
  }
  const waiting = () => h("div.item.carry.n-door.waits", { role: "status" }, h("i.n-wait2"), h("div", {}, h("b", {}, `Updating to version ${going.to}`), h("small", {}, `${going.says}. This takes about a minute, and you can leave this open.`)));
  // everything about updates of one server: which version it has, and if it gets new ones by itself
  async function renewal() {
    const box = h("div", {}, h("div.n-hold", { style: "height:120px", "aria-hidden": "true" }));
    sheet("Updates", "New versions of your own server.", box);
    const fill = async (more) => {
      const back = await get("renew", more);
      if (!box.isConnected || back.late) return;
      if (!back.ok) return void box.replaceChildren(h("p", {}, older(info.version, "2.54.0") ? "Your server is older than this feature. Update it once with the file, and from then on one click is enough." : back.message), h("div.row", {}, updates()));
      const { last } = back, auto = h("input", { type: "checkbox", onchange: () => fill({ auto: auto.checked }) }), now1 = h("button.go.small", { type: "button", onclick: () => direct(now1) }, "Update now");
      auto.checked = back.auto === true;
      info.renew = { ...info.renew, ...back };
      box.replaceChildren(...[facts(fact("It runs", back.here), fact("Newest", back.newest), last && fact("Last update", { done: `From ${last.from}, ${ago(last.at)}`, new: `From ${last.from}, ${ago(last.at)}`, undone: `To ${last.to}, ${ago(last.at)}. It ${last.why || "didn't start there"}, so ${last.from} is back`, stopped: `To ${last.to}, ${ago(last.at)}. It ${last.why || "didn't get in place"}` }[last.state])),
        !back.can ? h("p", {}, now.where === "cloudflare" ? "On Cloudflare a server can't change itself, so this takes three steps." : "Your server can't update itself on this host, so you get a file for it.") : back.why ? h("p", {}, back.why) : !back.fresh && older(back.here, past.version) ? h("p", {}, `Version ${past.version} just came out. It takes GitHub a few minutes until your server can get it, so try again then.`) : back.node ? h("p", {}, `The new version needs Node ${back.node}. Pick a newer one in your host's panel first.`) : null,
        back.can && h("label.tick", {}, auto, "Get new versions without asking"), back.can && h("p.say", {}, "It looks every few hours. If a new version doesn't start there, the old one comes back by itself."),
        h("div.row", {}, back.can && back.fresh && !back.node ? now1 : !back.can && older(back.here, past.version) && updates(), back.can && (back.fresh || older(back.here, past.version)) && h("button.go.small.calm", { type: "button", onclick: () => { side.close(); renew("", false, home0(), true); } }, "Make a file instead"))].filter(Boolean));
    };
    fill();
  }
  const updates = () => (info && info.renew && info.renew.can ? h("span.row.n-flat", {}, h("button.go.small", { type: "button", onclick: (e) => direct(e.currentTarget) }, "Update now"), h("button.go.small.calm", { type: "button", title: "A file to put on your host yourself", onclick: () => renew("", false, home0(), true) }, "Make a file")) : h("span.row.n-flat", {}, now.where === "cloudflare" ? h("button.go.small", { type: "button", onclick: () => renew("", true, home0()) }, "Update") : now.where ? h("button.go.small", { type: "button", onclick: () => renew("", false, home0(), true) }, "Update") : [h("button.go.small", { type: "button", onclick: () => renew("", false, home0(), true) }, "It's on a bot host"), h("button.go.small.calm", { type: "button", onclick: () => renew("", true, home0()) }, "It's on Cloudflare")]));
  // the app got a new version in between: the file somebody asked for is still to be made
  let owed = "";
  // an update never changes the password: the server started without its settings.json, or somebody changed it
  function locked() {
    if (now.where === "cloudflare") return h("div.n-empty", {}, h("span.n-round.n-large", {}, glyph("lock", 26)), h("h2", {}, "Your server has another password now"), h("p", {}, "On Cloudflare it's the variable ADMIN_PASSWORD, in your Worker's settings. Put the old one back there, or type the new one here."), h("div.row", {}, h("button.go", { type: "button", onclick: () => server({ address: now.address, name: now.name }) }, "Type the new one")));
    const id = now.id, done = h("p.say", { role: "status", hidden: true });
    const back = h("button.go.small", { type: "button", onclick: async () => {
      if (await ahead({ do: "rescue", id })) return;
      const made = await doing(back, () => post("/desk", { do: "rescue", id }));
      if (!made) return;
      done.hidden = false;
      done.replaceChildren(h("b", {}, made.file.split(/[\\/]/).pop()), " is in your Downloads. Stop the server, unpack it into the bot's folder on your host, and start it again. Your old password and what's missing come back, and this page connects by itself.");
      post("/show");
    } }, "Get my old settings");
    if (owed === id) queueMicrotask(() => back.click());
    owed = "";
    const card = (icon, name, words, ...more) => h("section.n-card.n-way", {}, h("header", {}, h("span.n-round", {}, glyph(icon, 17)), h("h2", {}, name)), h("p", {}, words), ...more);
    return h("div.n-lock", {}, h("div.n-empty", {}, h("span.n-round.n-large", {}, glyph("lock", 26)), h("h2", {}, "Your server has another password now"), h("p", {}, "Updates never change it. If you didn't either, your server started without its old settings.json. That happens when the old files were deleted, or the new ones went into another folder. Don't delete anything on your host now.")),
      h("div.n-two", {}, card("refresh-cw", "Go back to the old one", "This app still knows it. You get a file with your old password, and the bot you made here.", h("div.row", {}, back), done),
        card("key", "Use the new one", "Open settings.json in the bot's folder on your host. The password is in there.", h("div.row", {}, h("button.go.small.calm", { type: "button", onclick: () => server({ address: now.address, name: now.name }) }, "Type the new one")))),
      h("p.say", {}, h("b", {}, "Are your keys and players gone too? "), "They're in the folder called data. Look on your host for the old one, and put it next to index.js."));
  }
  const broken = () => {
    if (wrong.locked && now.address) return locked();
    const [name, words, ...rest] = wrong.old ? ["Your server needs an update", "It works like always, but it's older than this app and can't show a dashboard yet. The update keeps your keys, players and settings.", updates()]
        : [now.address ? "Your server doesn't answer" : "That didn't work", wrong.message || "", h("button.go", { type: "button", onclick: () => { [wrong, info] = [null, null]; draw(); refresh(); } }, "Try again")];
    return h("div.n-empty", {}, h("span.n-round.n-large", {}, glyph(wrong.old ? "refresh-cw" : "link-2-off", 26)), h("h2", {}, name), h("p", {}, words), h("div.row", {}, rest));
  };

  let turn0 = 0;
  function draw(way = 0) {
    if (!on) return;
    turn0++;
    top();
    rail();
    const keep = view.scrollTop, held = way ? -1 : [...view.querySelectorAll("button, input, select")].indexOf(document.activeElement), list = !now || adding ? connect() : wrong ? [broken()] : !info ? wait(118, 330, 160) : pages[tab]();
    view.replaceChildren(...list.flat(9).filter(Boolean));
    if (held >= 0) view.querySelectorAll("button, input, select")[held]?.focus({ preventScroll: true });
    view.classList.remove("n-new");
    if (way) { view.style.setProperty("--way", way); void view.offsetWidth; view.classList.add("n-new"); view.scrollTop = 0; } else view.scrollTop = keep;
    drew = performance.now();
    if (now && !adding && tab === "start" && info && !stats.back) loadStats();
  }

  // the chart
  async function loadStats() {
    fetched = Date.now();
    const { days } = stats, back = await get("stats", { days });
    if (back.late || days !== stats.days) return;
    stats.back = back.ok ? back : { bad: back.message };
    if (tab === "start" && on && info && !adding) { const old = view.querySelector(".n-graph"), tops = view.querySelector(".n-most"); old?.replaceWith(graph()); tops?.replaceWith(most()); }
  }
  function graph() {
    const back = stats.back, others = back && back.days && back.days.some((d) => d.others !== null), list = [...(info.log ? FIELDS.slice(0, 3) : []), ...(others ? [["others", "Starts, by your key service"]] : [])];
    if (!info.log && !(back && others)) {
      if (!back) return h("section.n-card.n-graph", {}, wait(40));
      return h("section.n-card.n-graph.n-hint", {}, h("div", {}, h("h2", {}, "See your players, day by day"), h("p", {}, now.address ? ["Your script doesn't tell this server who plays yet. Put these lines inside ", h("code", {}, "Nyx:CreateWindow({ ... })"), "."] : "A key service only knows its keys. With your own Nyx server you also see players, starts, playtime and the features they use. It's free, and your key service stays.")), now.address ? h("div.code", {}, h("pre", {}, h("code", {}, `PlayerLog = {\n\tServer = "${now.address}",\n\tAnalytics = true,\n},`)), h("button.go.calm.small", { type: "button", onclick: (e) => copy(e.currentTarget, `PlayerLog = {\n\tServer = "${now.address}",\n\tAnalytics = true,\n},`) }, pic("copy"), h("span", {}, "Copy"))) : h("button.go.calm", { type: "button", onclick: setup }, "Set up a server"));
    }
    if (!list.some(([f]) => f === stats.field)) stats.field = list[0][0];
    const redraw = () => view.querySelector(".n-graph").replaceWith(graph()), parts = [...(info.log ? FIELDS : []), ...(others ? [["others", "Starts, by your key service"]] : [])], used = back && back.days ? parts.filter(([f], i) => i < 3 || back.days.some((d) => d[f] > 0)) : parts;
    const range = chips([[7, "7 days"], [30, "30 days"], [90, "90 days"]], () => stats.days, (v) => { stats.days = v; stats.back = null; redraw(); loadStats(); }, "How far back");
    const flip = h("button.n-icon", { type: "button", title: stats.table ? "Show the chart" : "Show the numbers", "aria-label": stats.table ? "Show the chart" : "Show the numbers", "aria-pressed": String(stats.table), onclick: () => { stats.table = !stats.table; redraw(); } }, stats.table ? pic("stats") : glyph("table", 17));
    const body = !back ? wait(236) : back.bad ? h("p.nothing", {}, back.bad) : stats.table ? table({ days: back.days, parts: used }) : chart({ days: back.days, field: stats.field, name: list.find(([f]) => f === stats.field)[1], parts: used, calm: calm || graph.drawn === stats.days + stats.field });
    if (back && !back.bad) graph.drawn = stats.days + stats.field;
    return h("section.n-card.n-graph", {}, h("header", {}, stats.table ? h("h2", {}, "Day by day") : list.length > 1 ? chips(list, () => stats.field, (v) => { stats.field = v; redraw(); }, "What the chart shows") : h("h2", {}, list[0][1]), h("span.n-right", {}, range, flip)), body, info.log && back && !back.bad && sums(back));
  }
  function sums({ sum, before }) {
    const diff = (a, b) => { if (!b || a === b) return null; const by = Math.round((a / b - 1) * 100); return by === 0 ? null : h("em" + (by > 0 ? ".n-up" : ""), { title: `Compared with the ${stats.days} days before` }, `${by > 0 ? "\u25b2" : "\u25bc"} ${Math.abs(by)}%`); };
    const each = sum.people > 0 ? Math.round(sum.minutes / sum.people) : 0, was = before.people > 0 ? Math.round(before.minutes / before.people) : 0;
    const list = [["Different players", sum.folk], ["Starts", sum.runs, before.runs], ["New players", sum.fresh, before.fresh], each > 0 && ["Minutes a day each", each, was], sum.keyed > 0 && ["New keys used", sum.keyed, before.keyed], sum.trials > 0 && ["Free trials", sum.trials, before.trials], sum.refused > 0 && ["Wrong keys", sum.refused], sum.blocked > 0 && ["Blocked tries", sum.blocked]].filter(Boolean);
    return h("dl.n-sums", {}, list.map(([name, n, b]) => h("div", {}, h("dt", {}, name), h("dd", {}, number(n), diff(n, b)))));
  }
  function most() {
    const top2 = stats.back && stats.back.top, ways = top2 && top2.ways, picks = ways ? [["both", "All"], ["hand", "By hand"], ["on", "Already on"]] : [], way = stats.way || (top2 && top2.way);
    const list = top2 ? [["Most used features", ways ? ways[way] : top2.features], ["Your events", top2.events], ["Executors", top2.executors, "%"], ["Devices", top2.devices, "%"], ["Games", top2.games, "%"]].filter(([, x], i) => x.length > 0 || (i === 0 && ways && ways.both.length > 0)) : [], choose = ways && ways.hand.length > 0 && ways.on.length > 0;
    return h("div.n-most", {}, list.map(([name, rows, end = ""]) => { const tall = Math.max(1, ...rows.map((r) => r[1])); return h("section.n-card", {}, h("h2", {}, name), name === "Most used features" && choose && chips(picks, () => way, (v) => { stats.way = v; view.querySelector(".n-most").replaceWith(most()); }, "What counts"), h("ul", {}, rows.slice(0, 6).map(([what, n]) => h("li", {}, h("span" + (name === "Executors" ? ".n-with2" : ""), {}, name === "Executors" && appMark(what), what), h("b", {}, number(n) + end), h("i", { style: `--n:${n / tall}` }))))); }));
  }
  function service(x) {
    const s = x.sum || {}, rows = x.problem ? [] : [s.used !== null && s.used !== undefined ? [number(s.used), `in use of ${number(s.keys)}`] : s.keys !== null && s.keys !== undefined ? [number(s.keys), s.keys === 1 ? "key" : "keys"] : null, s.online !== null && s.online !== undefined && x.can.includes("online") ? [number(s.online), "online"] : null, x.begun !== null && x.begun !== undefined ? [number(x.begun), "starts today"] : s.starts > 0 ? [number(s.starts), "starts"] : null].filter(Boolean);
    return h("button.n-service" + (x.problem ? ".n-bad" : ""), { type: "button", onclick: () => plug(x) }, mark(x.id), h("span", {}, h("b", {}, x.id === "nyx" ? "Nyx, on your server" : x.name), x.problem ? h("small", {}, x.problem) : h("small", {}, rows.length > 0 ? rows.map(([n, words], i) => [i > 0 && ", ", h("strong", {}, n), " " + words]) : "Connected")), pic("more"));
  }
  function plug(x) {
    const s = x.sum || {}, list = (name, rows) => rows && rows.length > 0 && h("div.n-ids", {}, h("h3", {}, name), rows.slice(0, 30).map((r) => h("div.n-two", {}, h("span" + (r.icon ? ".n-with2" : ""), {}, r.icon, r.name), h("small", {}, [r.starts !== undefined && some(r.starts, "start"), r.about].filter(Boolean).join(", ")))));
    sheet(x.id === "nyx" ? "Nyx, on your server" : x.name, x.problem || "", !x.problem && facts(fact("Keys", s.keys !== null && s.keys !== undefined && number(s.keys)), fact("In use", s.used !== null && s.used !== undefined && number(s.used)), fact("Online now", s.online !== null && s.online !== undefined && x.can.includes("online") && number(s.online)), fact("Starts today", x.begun !== null && x.begun !== undefined && number(x.begun)), fact("Starts in all", s.starts > 0 && number(s.starts)), fact("Banned", s.blocked > 0 && some(s.blocked, x.id === "nyx" ? "entry" : "device", x.id === "nyx" ? "entries" : "devices"))),
      list("Services", s.services), list("Providers", s.providers), list("Executors right now", (s.apps || []).map(([name, n]) => ({ name, icon: appMark(name), about: number(n) }))),
      h("div.row", {}, x.can.includes("list") && h("button.go.small", { type: "button", onclick: () => { side.close(); keys.service = x.id; if (tab === "keys") draw(1); else go("keys"); } }, pic("key"), "Its keys"), x.can.includes("make") && h("button.go.small.calm", { type: "button", onclick: () => newKey(x.id) }, pic("fresh"), "New key"),
        x.id !== "nyx" && x.id !== now.service && h("button.go.small.calm", { type: "button", onclick: async (e) => { const b = e.currentTarget; if (!(await sure(`Disconnect ${x.name}?`, "The bot and this app can't see its keys anymore. The keys themselves stay.", "Disconnect", "Keep it"))) return; if (await doing(b, () => get("unplug", { id: x.id }))) { side.close(); toast(`${x.name} is disconnected`); refresh(); } } }, "Disconnect")));
  }

  // connecting
  const names = (id) => (about(id).name ? about(id).name : id);
  function connecting(x, send) {
    const list = x.fields.map((f) => { const more = ((about(x.id).bot || []).find((b) => b.id === f.id) || {}); return { id: f.id, e: line(f.label.replace(/, optional$/, ""), { secret: f.secret, value: f.start || "", about: more.about, hint: more.hint, need: /optional$/.test(f.label) || (!f.secret && f.id !== "link") ? false : undefined, most: 500 }) }; });
    const note = h("p.say", { role: "status" }), b = h("button.go", { type: "button" }, "Connect");
    b.onclick = async () => {
      note.className = "say";
      note.textContent = `Asking ${x.name}...`;
      b.disabled = true;
      const back = await send(Object.fromEntries(list.map((f) => [f.id, f.e.input.value.trim()])));
      b.disabled = false;
      note.textContent = back.ok ? "" : back.message;
      note.className = back.ok ? "say" : "say left";
    };
    for (const f of list) f.e.input.addEventListener("keydown", (k) => { if (k.key === "Enter") b.click(); });
    return [x.id === "luarmor" && h("p", {}, `Luarmor only answers IP addresses you allowed. Add ${now && now.address && !adding ? "your server's" : "this computer's"} in your Luarmor profile first.`), h("div.fields", {}, list.map((f) => f.e)), h("div.row", {}, b, h("button.link", { type: "button", onclick: () => post("/open", { what: "manage" }) }, "Where do I find this?")), note];
  }
  const shelf = (list, work) => h("div.n-shelf", {}, list.map((x) => h("button.tile", { type: "button", onclick: () => work(x) }, mark(x.id), h("span.words", {}, h("b", {}, x.name)))));
  function plugs() {
    sheet("Connect a key service", "Its keys, players and bans show up here next to the others.", shelf(info.more, (x) => sheet("Connect " + x.name, "", connecting(x, async (values) => { const back = await get("plug", { id: x.id, values }); if (back.ok) { side.close(); toast(`${x.name} is connected`); refresh(); } return back; }))));
  }
  async function kinds() {
    const at = sheet("Pick your key service", "This app asks it straight from your computer. Nothing to host, and nobody else gets your API key.", wait(240)), back = await post("/desk", { do: "kinds" });
    if (!back.ok) return toast(back.message);
    at.lastChild.replaceWith(shelf(back.kinds, (x) => sheet("Connect " + x.name, "", connecting(x, async (values) => { const done = await post("/desk", { do: "start", service: x.id, values }); if (done.ok) { side.close(); take(done); pick(done.id, "start"); toast(`${x.name} is connected`); } return done; }))));
  }
  function server({ address = "", name = "" } = {}) {
    const at = line("Its address", { value: address, hint: "https://my-server.workers.dev", most: 300 }), pass = line("Its password", { secret: true, about: "The one you type on your server's own page.", most: 200 }), note = h("p.say", { role: "status" }), b = h("button.go", { type: "button" }, "Connect");
    b.onclick = async () => {
      const typed = tidy(at.input.value), bad = typed ? addressWrong({ address: typed }) : "Paste your server's address.";
      at.input.value = typed;
      note.className = "say left";
      if (bad) { note.textContent = bad; return; }
      note.className = "say";
      note.textContent = "Asking your server...";
      b.disabled = true;
      const back = await post("/desk", { do: "add", address: typed, password: pass.input.value, name });
      b.disabled = false;
      note.className = "say left";
      note.textContent = back.ok ? "" : back.message;
      if (back.ok) { side.close(); take(back); pick(back.id, "start"); }
    };
    for (const x of [at, pass]) x.input.addEventListener("keydown", (k) => { if (k.key === "Enter") b.click(); });
    sheet("Connect your server", "The one your Nyx bot, keys or icons already run on.", h("div.fields", {}, at, pass), h("div.row", {}, b), note);
  }
  function connect() {
    const big = (id, name, words, work) => h("button.tile.tall", { type: "button", onclick: work }, typeof id === "string" ? mark(id, "big") : id, h("span.words", {}, h("b", {}, name), h("small", {}, words)));
    const found = all.past.map((x) => h("div.item", {}, mark("nyx", "small"), h("div", {}, h("b", {}, x.name || x.address.replace(/^https?:\/\//, "")), h("small", {}, `You set it up in this app, ${x.address.replace(/^https?:\/\//, "")}`)), h("button.go.small", { type: "button", onclick: async (e) => { const back = await doing(e.currentTarget, () => post("/desk", { do: "from", id: x.id })); if (back) { take(back); pick(back.id, "start"); } } }, "Connect")));
    return [
      adding && now && h("button.link.n-back", { type: "button", onclick: () => { adding = false; draw(-1); } }, `Back to ${now.name}`),
      title(all.list.length > 0 ? "Connect something else" : "Everything about your script, in one place"), say(all.list.length > 0 ? "You can switch between all of them at the top." : "See who's playing, make and manage keys, block people and post news. Use what you already have, or start new."), past.carry(),
      h("div.three.n-ways", {}, big(h("span.n-stack", {}, ["junkie", "keyauth", "luarmor"].map((id) => mark(id, "small"))), "Connect a key service", "Junkie, KeyAuth, Luarmor, Keygen, Polar, your own API and more. You only need its API key.", kinds),
        big("nyx", "Connect my Nyx server", "You already have one running. Type its address and password.", () => server()), big("bot", "Set up a Discord bot", "Keys, players, bans and stats right in Discord, with your own free server.", setup)),
      found.length > 0 && [h("h2.n-gap", {}, "Found on this computer"), h("div.list.n-close", {}, found)],
    ];
  }

  // keys
  const left = (k) => (k.off ? ["Turned off", "bad"] : /^expired$/i.test(k.left) ? ["Expired", ""] : /first use/i.test(k.left) ? ["Not used yet", ""] : ["Works", "good"]);
  function keyRow(k, id) {
    const [words, tone] = left(k), time = /first use/i.test(k.left) ? k.lasts : /expired|turned off/i.test(k.left) ? "" : /^lifetime$/i.test(k.left) ? "Lifetime" : k.left && `${k.left} left`;
    return h("button.n-row.n-key", { type: "button", onclick: () => openKey(id, k.id) }, mark(id, "tiny"), h("span", {}, h("code", {}, k.title), k.note && h("small", {}, k.note)), h("span", {}, person(k) || h("small", {}, nobody(k))), h("span", {}, time || "\u00a0"), h("em.pill" + (tone ? "." + tone : ""), {}, words));
  }
  let turn = 0;
  async function loadKeys(box, more, ready) {
    const mine = ++turn;
    if (!more && !ready) { keys.from = 0; box.replaceChildren(...wait(58, 58, 58, 58)); }
    const back = ready || await get("keys", { service: keys.service, kind: keys.kind, find: keys.find, from: keys.from });
    if (mine !== turn || back.late) return;
    if (!back.ok) return void box.replaceChildren(h("p.nothing", {}, back.message));
    const rows = back.lists.flatMap((l) => l.keys.map((k) => keyRow(k, l.id))), next = back.lists.some((l) => l.next), full = back.lists.filter((l) => l.total !== null).reduce((sum, l) => sum + l.total, 0);
    const foot = next && h("button.go.calm.small.n-more", { type: "button", onclick: (e) => { keys.from += 10; e.currentTarget.classList.add("busy"); e.currentTarget.disabled = true; loadKeys(box, true); } }, "Show more");
    if (more) box.querySelector(".n-more")?.remove(); else box.replaceChildren(...[lost(back.missing), rows.length > 0 && h("p.n-count", {}, keys.find ? `Found ${some(rows.length, "key")}.` : full > 0 ? some(full, "key") + "." : "")].filter(Boolean));
    if (rows.length === 0 && !more) {
      const quiet = info.services.filter((s) => (keys.service === "all" || s.id === keys.service) && !s.can.includes("list"));
      box.append(h("div.n-empty.n-small2", {}, h("span.n-round.n-large", {}, pic("key")), h("h2", {}, keys.find ? "No key like that" : "No keys here yet"), h("p", {}, keys.find ? "Search the whole key, a part of its note, or the player who uses it." : quiet.length > 0 && !back.lists.length ? `${called(quiet.map((s) => s.name))} ${quiet.length === 1 ? "doesn't" : "don't"} give out a list. Search for one key instead.` : keys.kind !== "all" ? "Try another filter." : can("all", "make") ? "Press New key to make the first one." : "They show up here when someone gets one.")));
    }
    box.append(...[...rows, foot].filter(Boolean));
    if (!more) shown("keys", back, box);
  }
  async function openKey(id, key) {
    const at = sheet("Key", "", wait(60, 180)), back = await get("key", { service: id, id: key });
    if (!side.open || side.firstChild !== at || back.late) return;
    if (!back.ok || !back.key) return void sheet("Key", back.message || "This key is gone.");
    showKey(id, back.key);
  }
  const again2 = () => { const box = view.querySelector(".n-list"); if (tab === "keys" && box) loadKeys(box, false); refresh(true); };
  function showKey(id, k) {
    const may = (what) => can(id, what), svc = info.services.find((s) => s.id === id) || {}, [words, tone] = left(k), place = h("div.n-form");
    const change = async (b, act, values, done) => { const back = await doing(b, () => get("change", { service: id, id: k.id, act: typeof act === "function" ? act() : act, values })); if (!back) return; toast(typeof done === "function" ? done() : done); again2(); if (back.gone) side.close(); else if (back.key) showKey(id, back.key); else openKey(id, k.id); };
    const act = (name, icon, what, done, calm2 = true) => h("button.go.small" + (calm2 ? ".calm" : ""), { type: "button", onclick: (e) => change(e.currentTarget, what, {}, done) }, icon, name);
    const form = (name, fields, what, get2, done) => { const b = h("button.go.small", { type: "button", onclick: () => change(b, what, get2(), done) }, name); place.replaceChildren(h("div.fields", {}, fields), h("div.row", {}, b, h("button.go.small.calm", { type: "button", onclick: () => place.replaceChildren() }, "Cancel"))); place.scrollIntoView({ block: "nearest", behavior: calm ? "auto" : "smooth" }); place.querySelector("input")?.focus(); };
    sheet(h("span.n-with", {}, mark(id, "small"), svc.name ? `${svc.name} key` : "Key"), "", mono(k.title, "Copy the key"), h("p.n-pills", {}, h("em.pill" + (tone ? "." + tone : ""), {}, words), k.premium && h("em.pill", {}, "Premium")),
      facts(fact("Used by", person(k) || nobody(k)), fact("Time left", k.off ? "" : k.left), fact("Lasts", k.lasts), fact("Note", k.note), (k.extra || []).map(([name, v]) => fact(name, v && spoken(v)))), devices(svc.name, k.devices, k.same),
      id === "nyx" && h("small.n-tiny", {}, "Your server only keeps a scrambled version, so the whole key can't be shown again."),
      h("div.n-acts", {}, k.off ? may("on") && act("Turn on", glyph("power", 16), "on", "The key works again", false) : may("off") && act("Turn off", glyph("power", 16), "off", "The key is off"),
        may("more") && h("button.go.small.calm", { type: "button", onclick: () => { let act = "more"; const f = span("How much", [["1d", "1 day"], ["7d", "7 days"], ["30d", "30 days"]], "7d"), ways = h("div.field.wide", {}, h("span", {}, "What to do"), chips([["more", "Add time"], ["less", "Take time away"]], () => act, (v) => { act = v; }, "What to do")); form("Save", [ways, f], () => act, () => ({ time: f.get() }), () => (act === "less" ? "Time taken away" : "Time added")); } }, glyph("clock", 16), "Change time"),
        k.tied && may("free") && act("Let someone else use it", glyph("rotate-ccw", 16), "free", "Someone else can use it now"),
        may("edit") && h("button.go.small.calm", { type: "button", onclick: () => { const [a, b, c, d] = [line("Note", { value: k.note, most: 100 }), line("Devices", { hint: "How many can use it" }), line("At the same time", { hint: "0 is no limit" }), line("Discord ID", { hint: "Of the person it belongs to" })]; form("Save", [a, b, c, d], "edit", () => ({ note: a.input.value, devices: b.input.value, sessions: c.input.value, discord: d.input.value }), "Saved"); } }, glyph("pencil", 16), "Change"),
        may("premium") && act(k.premium ? "Make it standard" : "Make it premium", glyph("star", 16), k.premium ? "standard" : "premium", k.premium ? "It's a standard key now" : "It's a premium key now"),
        k.tied && may("ban") && h("button.go.small.calm.n-red", { type: "button", onclick: () => { const [a, f] = [line("Reason", { hint: "They see it", need: false }), span("How long", BANS, "")]; form("Ban", [a, f], "ban", () => ({ reason: a.input.value, time: f.get() }), svc.hwid ? "The device is banned" : "The key is banned"); } }, pic("shield"), svc.hwid ? "Ban its device" : "Ban this key"),
        may("remove") && h("button.go.small.calm.n-red", { type: "button", onclick: async (e) => { const b = e.currentTarget; if (await sure("Delete this key?", "This can't be undone. Turn it off instead if you're not sure.", "Delete it", "Keep it")) change(b, "remove", {}, "The key is deleted"); } }, glyph("trash-2", 16), "Delete")), place);
  }
  function newKey(from) {
    const makers = info.services.filter((s) => s.can.includes("make")), start = typeof from === "string" ? from : keys.service !== "all" && makers.some((s) => s.id === keys.service) ? keys.service : makers.some((s) => s.id === info.main) ? info.main : makers[0].id;
    let id = start, place = "";
    const count = line("How many", { value: "1", most: 2 }), time = span("How long they last", KEYS, "30d"), note = line("Note", { hint: "Who or what they're for", need: false, most: 60 }), spot = h("div.field.wide"), b = h("button.go", { type: "button" }, "Make it"), out = h("div");
    const look = () => { const s = makers.find((x) => x.id === id); place = ""; spot.hidden = s.places.length < 2; note.hidden = !s.notes; if (s.places.length > 1) { const e = h("select", { "aria-label": "Provider", onchange: () => { place = e.value; } }, s.places.map((p) => h("option", { value: p.id }, p.about ? `${p.name}, ${p.about}` : p.name))); spot.replaceChildren(h("span", {}, "Provider"), e); } };
    count.input.oninput = () => { b.textContent = Number(count.input.value) > 1 ? `Make ${count.input.value} keys` : "Make it"; };
    b.onclick = async () => {
      const back = await doing(b, () => get("make", { service: id, place, count: count.input.value.trim() || "1", time: time.get(), note: note.hidden ? "" : note.input.value }));
      if (!back) return;
      const many = back.made.length > 1;
      sheet(many ? `${back.made.length} new keys` : "Your new key", id === "nyx" ? "Copy it now. Your server only keeps a scrambled version." : `Lasts: ${back.lasts}`, back.made.map((k) => mono(k)), h("div.row", {}, many && h("button.go", { type: "button", onclick: (e) => copy(e.currentTarget, back.made.join("\n")) }, pic("copy"), h("span", {}, "Copy all")), h("button.go.calm", { type: "button", onclick: () => newKey(id) }, "Make another")));
      again2();
    };
    look();
    sheet("New key", "", h("div.fields", {}, makers.length > 1 && h("div.field.wide", {}, h("span", {}, "Where"), chips(makers.map((s) => [s.id, s.name, mark(s.id, "tiny")]), () => id, (v) => { id = v; look(); }, "Key service")), spot, count, time, note), h("div.row", {}, b), out);
  }

  // players
  async function loadFolk(box, quiet, ready) {
    const mine = ++turn, { show, find } = folk;
    if (!quiet && !ready) box.replaceChildren(...wait(58, 58, 58));
    const back = ready || await (show === "trials" ? trials({ find }) : get(show === "online" ? "online" : "players", { find }));
    if (mine !== turn || back.late) return;
    if (!back.ok) return void box.replaceChildren(h("p.nothing", {}, back.message));
    const none = (name, words) => h("div.n-empty.n-small2", {}, h("span.n-round.n-large", {}, pic("players")), h("h2", {}, name), h("p", {}, words));
    const row = (first, second, third, end, open) => h("button.n-row.n-one", { type: "button", onclick: open }, h("span.n-face", {}, (first[0] || "?").slice(0, 1).toUpperCase()), h("span", {}, h("b", {}, first[0]), h("small", {}, first[1] || "\u00a0")), h("span", {}, second || "\u00a0"), h("span", {}, third || "\u00a0"), end || h("em"));
    let rows = [], count = "";
    if (show === "online") {
      rows = back.names.map((n) => row([n.name, n.at === "nyx" ? n.user : `Key on ${nameOf(n.at)}`], n.job ? h("span.n-job", { title: "JobId " + n.job }, h("small", {}, "JobId"), h("code", {}, n.job)) : n.about, "", h("em.pill.good", {}, "Playing"), () => openOne(n.user ? { user: n.user, name: n.name } : { name: n.name })));
      if (back.total > back.names.length && back.names.length > 0) count = `${some(back.total, "player")}. The first ${back.names.length} are here.`;
      if (rows.length === 0) rows = [none("Nobody is playing right now", info.log || info.services.some((s) => s.id !== "nyx" && s.can.includes("online")) ? "They show up here a few seconds after they start your script." : "Your script needs Analytics = true in PlayerLog for this list.")];
    } else if (show === "trials") {
      rows = back.trials.map((t) => h("div.n-row.n-one", {}, h("span.n-face", {}, pic("trial")), h("span", {}, h("b", {}, t.names || "Unknown"), h("small", {}, `Nyx ID ${t.id || "?"}`)), h("span", {}, t.began > 0 ? `Started ${ago(t.began)}` : "Only used a key"), h("span", {}, t.played && `Played ${t.played}`), h("button.go.small.calm", { type: "button", onclick: async (e) => { const b = e.currentTarget; if (!(await sure("Give them a new free trial?", "It starts again from zero the next time they open your script.", "Give it", "Leave it"))) return; if (await doing(b, () => post("/desk", { do: "ask", id: now.id, body: { do: "again", id: t.device } }))) { toast("They can start again"); loadFolk(box); } } }, "New trial")));
      count = `${some(back.total, "free trial")}, ${number(back.week)} this week.`;
      if (rows.length === 0) rows = [none("No trial like that", "Search a name or a Nyx ID.")];
    } else {
      rows = [...back.players.map((p) => row([p.name || p.user, `Nyx ID ${p.id}`], p.app || p.game ? h("span.n-with2", {}, appMark(p.app), [p.app, p.game].filter(Boolean).join(", ")) : "", ago(p.last), p.userOff || p.deviceOff ? h("em.pill.bad", {}, "Blocked") : null, () => openOne({ user: p.user, name: p.name }))), ...back.others.map((p) => row([p.name, `Key on ${nameOf(p.at)}`], p.left, "", null, () => openOne({ name: p.name })))];
      count = find ? `Found ${some(rows.length, "player")}.` : `${some(back.total, "player")}, ${number(back.count.today)} today, ${number(back.count.fresh)} new this week.${back.total > rows.length ? ` The latest ${rows.length} are here.` : ""}`;
      if (rows.length === 0) { count = ""; rows = [none(find ? "Nobody like that" : "Nobody yet", find ? "Search a name, a user ID, a Nyx ID or a HWID." : now.address ? "They show up here once your script has the player log." : "Your key service doesn't tell who uses its keys yet.")]; }
    }
    box.replaceChildren(...[lost(back.missing), count && h("p.n-count", {}, count), ...rows].filter(Boolean));
    if (show !== "online") shown(show === "trials" ? "trials" : "players", back, box);
  }
  async function openOne({ user = "", name = "" }) {
    const at = sheet(name || user, "", wait(200)), back = await get("player", { user, name });
    if (!side.open || side.firstChild !== at || back.late) return;
    if (!back.ok) return void sheet(name || user, back.message);
    const { player: p, there } = back, id = p ? p.user : (there.find((t) => t.user) || {}).user, live = there.find((t) => t.on);
    const free = (what, words) => h("button.go.small", { type: "button", onclick: async (e) => { if (await doing(e.currentTarget, () => get("unban", { id: "nyx:" + what }))) { toast("Unblocked"); openOne({ user, name }); redo(); } } }, words);
    sheet((p && p.name) || name || user, "", h("p.n-pills", {}, live && h("em.pill.good", {}, "Playing now"), p && (p.userOff || p.deviceOff) && h("em.pill.bad", {}, p.userOff ? "Account blocked" : "Device blocked")),
      facts(fact("Roblox ID", id), fact("Nyx ID", p && p.id), fact("Last start", p && `${ago(p.last)}, ${clock(p.last)}`), fact("First start", p && clock(p.first)), fact("Starts", p && number(p.runs)), fact("Wrong keys", p && p.refused > 0 && number(p.refused)), fact("Executor", ((p && p.app) || (live && live.app)) && h("span.n-with2", {}, appMark((p && p.app) || live.app), (p && p.app) || live.app)), fact("Has", p && p.has), fact("Plays on", p && p.kind && (p.kind === 2 ? "Phone or tablet" : "PC")), fact("Game", p && p.game), fact("Key", p && p.key && `${p.key}...`)),
      p && p.job && h("div.n-ids", {}, h("h3", {}, p.now ? "JobId" : "Last JobId"), h("small", {}, p.now ? `The ${p.game ? p.game + " " : ""}server they're in` : "The server they were in last"), mono(p.job, "Copy the JobId")),
      there.map((t) => [t.key && h("div.n-ids", {}, h("h3", {}, `${nameOf(t.at)} key`), h("button.n-row.n-key.n-inside", { type: "button", onclick: () => openKey(t.at, t.key.id) }, mark(t.at, "tiny"), h("span", {}, h("code", {}, t.key.title), h("small", {}, t.key.off ? "Turned off" : t.key.left)), pic("more"))), devices(nameOf(t.at), t.devices, t.same)]), lost(back.missing),
      h("div.n-acts", {}, p && p.userOff ? free("u" + p.user, "Unblock the account") : (id || name) && h("button.go.small.calm.n-red", { type: "button", onclick: () => ban(id || name, name) }, pic("shield"), "Block"), p && !p.deviceOff && h("button.go.small.calm.n-red", { type: "button", onclick: () => ban(p.id, `the device of ${p.name || p.user}`) }, pic("shield"), "Block the device"), /^\d+$/.test(id || "") && h("button.go.small.calm", { type: "button", onclick: () => post("/open", { player: id }) }, pic("out"), "Roblox profile")));
  }

  // bans
  const redo = () => { const box = view.querySelector(".n-list"); if (box && tab === "bans") loadBans(box); if (box && tab === "players") loadFolk(box); refresh(true); };
  function ban(who2 = "", name = "") {
    const a = line("Who", { value: who2, hint: "A name, user ID, Nyx ID or HWID", most: 130 }), b = line("Reason", { hint: "They see it on their screen", need: false }), f = span("How long", BANS, ""), go2 = h("button.go", { type: "button" }, "Block them");
    if (who2) a.hidden = true;
    go2.onclick = async () => {
      const back = await doing(go2, () => get("ban", { who: a.input.value.trim(), reason: b.input.value, time: f.get() }));
      if (!back) return;
      redo();
      const words = [back.same && `This HWID is the same device as the Nyx ID ${back.same}, so both are blocked.`, ...back.also.map((x) => (x.keys ? `${some(x.n, "key")} on ${x.name} banned.` : `Also banned on ${x.name}${x.sure ? "" : ". No key there has used this HWID yet"}.`)), ...back.unknown.map((x) => `${x} doesn't know a HWID of theirs yet. Once they used a key, open it and ban its device.`), ...back.missing.map((m) => m.say)].filter(Boolean);
      sheet(h("span.n-with", {}, pic("shield"), "Blocked"), "", h("p.n-pills", {}, h("b", {}, back.name)), words.length > 0 && h("ul.hints", {}, words.map((w) => h("li", {}, w))), h("p", {}, info.log || now.address ? "They see it the next time they start your script. With Analytics on, also while they play." : ""), h("div.row", {}, h("button.go.calm", { type: "button", onclick: () => side.close() }, "Done")));
    };
    sheet(name ? `Block ${name}` : "Block someone", now.address ? "They get a screen with the reason, and nothing of your script." : "", h("div.fields", {}, a, b, f), h("div.row", {}, go2));
    if (!who2) a.input.focus();
  }
  // old versions of the script
  async function loadGate(at) {
    const back = await get("version");
    if (back.late || !at.isConnected) return;
    if (!back.ok) return at.replaceChildren();
    const { rule, seen } = back, out = seen.filter((v) => v.off).reduce((sum, v) => sum + v.n, 0);
    at.replaceChildren(h("button.n-row.n-gate", { type: "button", onclick: () => openGate(back, at) }, h("span.n-face", {}, glyph("history", 19)),
      h("span", {}, h("b", {}, "Old versions"), h("small", {}, rule.oldest ? `Copies older than ${rule.oldest} ${rule.tell ? "get told to update" : "don't open"}${out > 0 ? `. ${some(out, "player")} from this week still ${out === 1 ? "has" : "have"} one` : ""}` : "Every copy of your script works. Stop the old ones here")),
      h("em.pill" + (rule.oldest ? ".good" : ""), {}, rule.oldest ? "On" : "Off"), pic("more")));
  }
  function openGate(back, at) {
    const { rule, seen } = back; let how = rule.tell ? "tell" : "stop", none = rule.none ? "old" : "fine";
    const a = line("Oldest version that still works", { value: rule.oldest, hint: "1.5", most: 24, about: "Leave it empty to let every copy work." }), b = line("What they see", { value: rule.say, hint: "Get the newest one to go on.", need: false }), c = line("Where the newest one is", { value: rule.link, hint: "https://discord.gg/yourserver", need: false, about: "They can copy it." });
    const ways = h("div.field.wide", {}, h("span", {}, "What happens to old copies"), chips([["stop", "They don't open"], ["tell", "They get told"]], () => how, (v) => { how = v; }, "What happens to old copies"));
    const bare = h("div.field.wide", {}, h("span", {}, "Copies without a version"), chips([["old", "Count as old"], ["fine", "Still work"]], () => none, (v) => { none = v; }, "Copies without a version"), h("small", {}, "Those are from before your script had a Version line."));
    const save = h("button.go", { type: "button" }, "Save");
    save.onclick = async () => {
      const typed = a.input.value.trim(), known = seen.some((v) => v.version && !lower(v.version, typed));
      if (typed && !known && how === "stop" && !(await sure("Is your newest script out already?", `Nobody has started version ${typed} or a newer one in the last 7 days. If your newest script doesn't say Version = "${typed}" yet, it stops for everyone.`, "Turn it on", "Not yet"))) return;
      const next = await doing(save, () => get("version", { set: { oldest: typed, tell: how === "tell", none: none === "old", say: b.input.value, link: c.input.value } }));
      if (!next) return;
      side.close();
      toast(next.rule.oldest ? "Saved" : "Every copy works again");
      if (at.isConnected) loadGate(at);
    };
    sheet("Old versions", "Stop old copies of your script, and tell people where the newest one is.", h("div.fields", {}, a, ways, bare, b, c), h("div.row", {}, save),
      h("div.n-ids", {}, h("h3", {}, "Started in the last 7 days"), seen.length === 0 ? h("small", {}, "Nobody yet. Your script needs the player log for this list.") : seen.map((v) => h("p.n-two", {}, h("span", {}, v.version || "No version"), h("span", {}, `${some(v.n, "player")}${v.off ? (rule.tell ? ", gets told" : ", stopped") : ""}`)))),
      h("div.n-ids", {}, h("h3", {}, "In your script"), h("small", {}, "Put this inside CreateWindow, and raise it with every update."), mono('Version = "1.5",')));
  }
  async function loadBans(box, ready) {
    const mine = ++turn, back = ready || await get("bans");
    if (mine !== turn || back.late) return;
    if (!back.ok) return void box.replaceChildren(h("p.nothing", {}, back.message));
    const rows = back.bans.map((b) => { const e = h("div.n-row.n-ban", {}, h("span.n-face.n-redish", {}, pic("shield")), h("span", {}, h("b", { title: b.hwid || "" }, b.name), h("small", {}, b.reason || "No reason given.")), h("span", {}, b.left === "Permanent" ? "Permanent" : `${b.left} left`), h("span", {}, b.at || (b.made ? ago(b.made) : "\u00a0")), h("button.go.small.calm", { type: "button", onclick: async (x) => { if (await doing(x.currentTarget, () => get("unban", { id: b.id }))) { toast("Unblocked"); redo(); } } }, "Unblock")); e.words = `${b.name} ${b.reason} ${b.hwid || ""}`.toLowerCase(); return e; });
    const list = h("div.n-list"), show = (v) => list.replaceChildren(...rows.filter((r) => r.words.includes(v.toLowerCase())));
    list.append(...rows);
    box.replaceChildren(...[lost(back.missing), rows.length > 8 && seek(`Search ${rows.length} entries`, "", show), rows.length === 0 && h("div.n-empty.n-small2", {}, h("span.n-round.n-large", {}, pic("shield")), h("h2", {}, "Nobody is blocked"), h("p", {}, "Block by name, user ID, Nyx ID or HWID, for a time or forever.")), list].filter(Boolean));
    shown("bans", back, list);
  }

  // what the bot writes
  // the overview counts by the same rule, so it asks again after a change
  const counted = async (what, more) => {
    const back = await get(what, more);
    if (more && more.values && /^(counts|skip|leave|normal)$/.test(more.key)) [stats.back, stats.way] = [null, ""];
    return back;
  };
  const behind = () => h("div.n-empty", {}, h("span.n-round.n-large", {}, glyph("refresh-cw", 26)), h("h2", {}, "Your server needs an update"), h("p", {}, "The bot works like always, but it's older than this app. The update keeps your keys, players and settings."), updates());
  const where = () => now && now.id;
  const loadTalk = talk({
    where, ask: counted, room: theirs, written, spoken, sheet, shut: () => side.close(), toast, sure, doing, line, other: (name) => { if (name === "sw") { part0 = "sw"; go("script"); } else { posts0 = name === "mn" ? "game" : "news"; go("posts"); } },
    old: behind, quit: part,
  });

  const loadCorner = corner({
    where, ask: get, room: theirs, written, spoken, sheet, shut: () => side.close(), toast, sure, doing, line, bot: () => !!info && !!info.bot && info.bot.ready,
    settings: (spot) => { loadTalk.open(spot, []); go("talk"); },
    loaded: (name) => { if (name === "err" && info) { seen = { ...(seen || numbers(info)), ...mineOf("script") }; news(); } if (mine0) refresh(true); },
  });
  const loadGame = ingame({
    get, chips, line, doing, sure, toast, ago, number, calm, name: () => now.name || "Your script", bot: () => !!info && !!info.bot && info.bot.ready,
    settings: () => { loadTalk.open("menu", []); go("talk"); }, top: () => view.scrollTo({ top: 0, behavior: calm ? "auto" : "smooth" }),
  });
  const loadRuns = loader({ get, doing, sure, toast, line, mono, ago, number, top: () => view.scrollTo({ top: 0, behavior: calm ? "auto" : "smooth" }) });
  // announcements
  const loadServer = builder({ where, ask: get, post, sheet, side, shut: () => side.close(), sure, toast, doing, line, spoken, written, calm, old: behind, quit: part, settings: (spot) => { loadTalk.open(spot, []); go("talk"); } });
  async function loadPosts(box) {
    const [back, room] = await Promise.all([get("posts"), theirs()]);
    if (back.late || !box.isConnected) return;
    if (!back.ok) return void box.replaceChildren(h("p.nothing", {}, back.message));
    const channels = room.channels || [], roles = room.roles || [], fresh = () => ({ id: "", state: "", title: "", text: "", picture: "", link: "", words: "", kind: back.say.kind, ping: back.say.ping === "role" ? "" : back.say.ping, share: true, channel: channels.some((c) => c.id === room0) ? room0 : back.say.channel, time: "" });
    draft ||= fresh();
    const d = draft, sent = d.state === "sent";
    const card = h("div.n-discord"), look = () => {
      const k = back.kinds.find((x) => x.id === d.kind) || back.kinds[0], role = roles.find((r) => r.id === d.ping), ping = role ? "@" + role.name : d.ping === "here" || d.ping === "everyone" ? "@" + d.ping : "", icon = k.art ? h("img", { src: `https://cdn.discordapp.com/emojis/${k.art}.${k.moves ? "gif" : "webp"}?size=48`, alt: "", width: "22", height: "22" }) : k.face;
      card.replaceChildren(h("div.who", {}, h("span.face", {}, info.bot.name.slice(0, 1).toUpperCase()), h("div", {}, h("b", {}, info.bot.name), h("i", {}, "APP"), h("small", {}, d.time ? "goes out later" : "right now"))), ...[ping && h("p.n-ping", {}, h("span", {}, ping))].filter(Boolean),
        h("div.n-embed", { style: `border-left-color:${k.color}` }, (d.title || !d.text) && h("h4", {}, icon && h("span", {}, icon), smiles(h("span", {}, d.title ? named(d.title, back.faces) : "Your title"))), d.text ? smiles(h("div.n-text", {}, written(named(d.text, back.faces)))) : !d.title && h("div.n-text", {}, "Your text"), /^https?:\/\/\S+\.\S+/.test(d.picture) && h("div.n-photo", {}, pic("eye"), "Your picture shows here"), /^https?:\/\/\S+\.\S+/.test(d.link) && h("span.n-button", {}, d.words || "Open", pic("out")), h("div.n-foot", {}, "Created by Nyx")));
    };
    const text = (label, field, more) => { const e = line(label, { value: d[field], ...more }); e.input.addEventListener("input", () => { d[field] = e.input.value; look(); }); return e; };
    const where = chooser({ label: "Channel", options: () => channels.map((c) => ({ id: c.id, name: "# " + c.name })), get: () => d.channel, set: (v) => { d.channel = v; follow(); } });
    const share = h("label.tick", {}, h("input", { type: "checkbox" }), "Servers that follow it get it too"), follow = () => { share.hidden = !(channels.find((c) => c.id === d.channel) || {}).news; };
    share.firstChild.checked = d.share;
    share.firstChild.onchange = () => { d.share = share.firstChild.checked; };
    follow();
    const pings = h("select", { "aria-label": "Who gets pinged", onchange: () => { d.ping = pings.value; look(); } }, [["", "Nobody"], ["here", "@here, everyone who's online"], ["everyone", "@everyone"], ...roles.map((r) => [r.id, "@" + r.name])].map(([id, name]) => h("option", { value: id }, name)));
    pings.value = d.ping;
    const time = line("When", { value: d.time, hint: "Right away, or in 2h, 1d...", about: "Leave it empty to post it now." });
    const b = h("button.go", { type: "button" }), name = () => { b.replaceChildren(sent ? "Save the change" : d.time ? "Post it later" : "Post it", h("span", { html: svg("next", 2.4) })); };
    time.input.addEventListener("input", () => { d.time = time.input.value.trim(); name(); look(); });
    b.onclick = async () => {
      const said = roles.find((r) => r.id === d.ping);
      if (!sent && (d.ping === "everyone" || d.ping === "here") && !(await sure(`Ping @${d.ping}?`, d.ping === "everyone" ? "Everyone in your Discord server gets a notification." : "Everyone who's online gets a notification.", d.time ? "Yes, later" : "Yes, post it", "Not yet"))) return;
      const { title: head, text: body, picture, link, words, kind, ping, share: also, channel, time: wait2, id } = d, done = await doing(b, () => get("post", { id, post: { title: head, text: body, picture, link, words, kind, ping, share: also }, channel, time: wait2 }));
      if (!done) return;
      toast(sent ? "Changed in Discord" : done.post.state === "waiting" ? `It goes out ${ago(done.post.at)}` : "It's posted");
      if (done.quiet) sheet("Posted, but without a notification", `The bot isn't allowed to ping ${said ? "@" + said.name : "@" + ping} there. In Discord, open Server Settings, Roles, the bot's role, and turn on Mention @everyone, @here and All Roles.`);
      [draft, room0] = [null, channel];
      loadPosts(box);
    };
    name();
    look();
    const status2 = (p) => (p.state === "sent" ? h("em.pill.good", {}, "Posted") : p.state === "waiting" ? h("em.pill", {}, "Waiting") : p.check ? h("em.pill", {}, "For you to check") : h("em.pill.bad", {}, "Didn't work")), edit = (p) => { draft = { ...fresh(), ...p, time: p.state === "waiting" ? "" : "" }; loadPosts(box); view.scrollTo({ top: 0, behavior: calm ? "auto" : "smooth" }); };
    const rows = back.posts.map((p) => h("div.n-row.n-post", {}, h("button", { type: "button", onclick: () => edit(p) }, h("span", {}, h("b", {}, p.title || p.text), h("small", {}, `${channels.find((c) => c.id === p.channel) ? "# " + channels.find((c) => c.id === p.channel).name + ", " : ""}${p.state === "failed" ? p.why || "it wasn't posted" : ago(p.at)}`)), status2(p)), p.url && h("button.n-icon", { type: "button", title: "Open it in Discord", "aria-label": "Open it in Discord", onclick: () => post("/open", { message: p.url }) }, pic("out")), h("button.n-icon", { type: "button", title: "Delete", "aria-label": "Delete", onclick: async (e) => { const x = e.currentTarget; if (!(await sure("Delete this announcement?", p.state === "sent" ? "It goes away in Discord too." : "It won't be posted.", "Delete it", "Keep it"))) return; if (await doing(x, () => get("unpost", { id: p.id }))) { if (draft && draft.id === p.id) draft = null; toast("It's gone"); loadPosts(box); } } }, glyph("trash-2", 17))));
    box.replaceChildren(...[room.warn && h("div.item.taken", {}, glyph("alert-triangle", 20), h("div", {}, h("small", {}, room.warn))),
      h("div.n-write", {}, h("div", {}, d.id && h("div.item.n-editing", {}, glyph("pencil", 18), h("div", {}, h("b", {}, sent ? "Changing one that's posted" : "Changing one that isn't posted yet")), h("button.go.small.calm", { type: "button", onclick: () => { draft = null; loadPosts(box); } }, "Write a new one")),
        !sent && chips(back.kinds.map((k) => [k.id, k.name, k.face && h("i", {}, k.face)]), () => d.kind, (v) => { d.kind = v; look(); }, "What it's about"),
        h("div.fields", {}, text("Title", "title", { most: 150, hint: "Version 2 is out" }), text("Text", "text", { long: true, most: 3000, hint: "What's new? **Bold**, lists with - links and :rocket: work like in Discord." }),
          h("details.n-extra", { open: !!(d.picture || d.link) }, h("summary", {}, "Picture and button"), h("div.fields", {}, text("Picture", "picture", { hint: "https://", about: "Its link.", most: 500, need: false }), text("Button", "link", { hint: "https://", about: "Where it leads.", most: 500, need: false }), text("Words on the button", "words", { hint: "Open", most: 60, need: false }))),
          !sent && [h("div.field.wide", {}, h("span", {}, "Channel"), where, share), h("div.field", {}, h("span", {}, "Ping"), pings), Object.assign(time, { className: "field" })]),
        h("div.row", {}, b)), h("div.n-peek", {}, h("h2", {}, "How it looks in Discord"), card)),
      back.github !== undefined && h("div.item.n-hub", {}, glyph("git-branch", 20), h("div", {}, h("b", {}, back.github > 0 ? "GitHub is connected" : "Post updates from GitHub by themselves"), h("small", {}, back.github > 0 ? "New releases and changes show up here too." : "The bot posts what you write in a release or a change.")), h("button.go.small.calm", { type: "button", onclick: () => { loadTalk.open("github", []); go("talk"); } }, back.github > 0 ? "Open" : "Connect")),
      h("h2.n-gap", {}, "Your Discord announcements"), rows.length > 0 ? h("div.n-list", {}, rows) : h("p.say", {}, "Nothing posted yet. Staff can also use /announce discord in Discord.")].filter(Boolean));
    shown("posts", back, box);
  }

  return {
    el, tabs, rail,
    take, get list() { return all.list; }, get tab() { return tab; }, get now() { return now; }, get info() { return info; }, get keys() { return keys; }, get folk() { return folk; }, get watch() { return watch; }, look() { listed = 0; return refresh(true); }, get news() { return NEWS; }, go, pick, refresh, side,
    show(id) {
      on = true;
      if (id || !now) pick(id || all.last, id ? "start" : tab);
      else { wear(now.theme || "Ember"); draw(1); refresh(true); }
    },
    owe(id) { owed = id; },
    straight,
    hide() { on = false; clearTimeout(timer); news(); if (side.open) side.close(); },
  };
}
