const ONLY_THESE_IDS = [];
const FORGET_AFTER = 180;
const TRIES_PER_MINUTE = 20;
const ICONS_PER_MINUTE = 60;
let ICONS_PER_DAY = 75000;
const KEEP_DAYS = 30;
const BLOCKED = "You can't use this script.";
const NO_REASON = "No reason given.";
const KEY_START = "NYX";
const LETTERS = "ABCDEFGHJKMNPQRSTVWXYZ23456789";
const DAY = 86400;
const LONGEST = 3650 * DAY;
const UNITS = [
  { name: "year", size: 365 * DAY, short: ["y", "yr", "yrs"] },
  { name: "month", size: 30 * DAY, short: ["mo", "mon", "mos"] },
  { name: "week", size: 7 * DAY, short: ["w", "wk", "wks"] },
  { name: "day", size: DAY, short: ["d"] },
  { name: "hour", size: 3600, short: ["h", "hr", "hrs"] },
  { name: "minute", size: 60, short: ["m", "min", "mins"] },
];
const FOREVER = ["lifetime", "life", "permanent", "perm", "forever"];
const TIME_HELP = "Type a time like 20m, 3h, 10d, 2w, 20mo or 1y, or lifetime. The longest is 10 years.";
const LENGTH = "COALESCE(lasts, days * 86400)";
const ADS = { linkvertise: { name: "Linkvertise", id: 1 }, lootlabs: { name: "LootLabs", id: 2 } };
const AD_DAYS = 7;
const AD_HOURS = 6;
const ONLINE_EVERY = 300;
let ONLINE_PER_DAY = 20000;
let CHECKS_PER_DAY = 20000;
let LIVE_PER_DAY = 20000;
const LIVE_WINDOW = 300;
const LOOKS_PER_MINUTE = 30;
const LOOK_KEPT = 45;
const MOST_KEYS = 25;
const SHAPE = 44;
const ALONE = "Nobody has started this version or a newer one in the last 7 days. Put it in your newest script first, like Version = \"1.5\", or your script stops for everyone.";
const VERSION = "2.61.0";
const MOVES = {
  keys: ["hash", "hint", "note", "days", "made", "account", "until", "off", "lasts", "ad"],
  devices: ["hash", "id"],
  players: ["user", "name", "device", "id", "key", "first", "last", "runs", "refused", "app", "kind", "game", "pass", "seen", "job", "ver"],
  blocks: ["what", "name", "reason", "made", "until", "hit"],
  trials: ["device", "began", "used", "paid", "keyed"],
  days: ["day", "runs", "people", "fresh", "refused", "keyed", "trials", "blocked", "peak", "minutes"],
  halves: ["half", "runs", "fresh", "refused", "keyed", "trials", "blocked", "peak", "minutes", "gaps"],
  uses: ["day", "what", "n"],
  posts: ["id", "made", "who", "state", "at", "channel", "message", "body"],
  passes: ["hash", "made"],
  holders: ["hash", "name", "user", "device", "at", "ref", "first", "last"],
  tickets: ["id", "user", "name", "kind", "state", "made", "closed", "channel", "call", "staff", "body"],
  pictures: ["name", "type", "data"],
  errors: ["id", "place", "what", "text", "more", "first", "last", "hits", "state", "vers", "apps", "games", "channel", "message", "shown", "told", "posted", "again", "fixed", "closed"],
  hurt: ["id", "user", "at"],
  club: ["user", "name", "service", "hash", "key", "role", "until", "made", "seen", "state", "tries", "tried"],
  gifts: ["id", "made", "who", "state", "at", "ends", "channel", "message", "body"],
  entries: ["gift", "user", "name", "at", "won", "key"],
  shared: ["code", "name", "script", "data", "mark", "user", "made", "last", "uses"],
  scripts: ["id", "made", "changed", "mark", "size", "loads", "views", "last", "body"],
  code: ["mark", "part", "data", "at"],
};
const CARRY = ["look", "place", "bans", "base", "tick", "emojis", "logo", "shelf", "about", "release", "build", "built", "tickets", "faces", "git", "gitseen", "errors", "club", "menu", "share", "renew", "zone"];
const STATS_EVERY = 900;
const STATS_DAYS = 400;
const HALF = 1800;
const HALVES_DAYS = 41;
let BUSY_DAY = 2000;
const NEWS_WAIT = 12;
const COUNTS = ["runs", "people", "fresh", "refused", "keyed", "trials", "blocked", "peak", "minutes"];
const NEWS = { new: "New players", start: "Every start", open: "Opened it, but no key yet", key: "Keys used for the first time", given: "Keys from ad links", wrong: "Lots of wrong keys", blocked: "Blocked people who try", trial: "Free trials", event: "Your own events" };
const QUICK = {
  normal: ["New people, keys and trials", "Quiet. Starting it again isn't posted", ["new", "key", "given", "wrong", "blocked", "trial", "event"]],
  starts: ["Every start", "Everyone, each time, with the trial or key they have", ["new", "start", "wrong", "blocked", "event"]],
  all: ["Every start, keys and trials", "Both, still one line per person", ["new", "start", "key", "given", "wrong", "blocked", "trial", "event"]],
  keys: ["Only keys and trials", "Nothing about starts", ["key", "given", "trial"]],
  trouble: ["Only trouble", "Wrong keys and blocked people", ["wrong", "blocked"]],
};
const OPEN_WAIT = 25;
const DISCORD = "https://discord.com/api/v10";
const SITE = "https://tazasa.github.io/nyx-ui/";
const CREDIT = `Created by [**Nyx**](${SITE})`;
const CHANGED = "The Nyx credit was changed in this copy of the server, so the bot is off. Keys and icons still work. Get the real one at github.com/tazasa/nyx-ui.";

const code = /^[0-9a-f]{32}$/;
const bytes = new TextEncoder();
let gate = null;
let ready = false;
let tidied = 0;
let minute = 0;
let tries = new Map();
let rules = null;
let rulesAt = 0;
let fresh = false;
let waiter = 0;
let pulseAt = 0;
let startsNow = 0;
let shareAt = 0;
let missing = false;

function answer(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  });
}

function readTime(value) {
  const words = typeof value === "string" ? value.trim().toLowerCase() : "";
  if (FOREVER.includes(words)) return 0;
  if (!/^(\d{1,6}(\.\d{1,3})?\s*[a-z]+[\s,]*)+$/.test(words)) return null;
  let total = 0;
  for (const [, count, unit] of words.matchAll(/(\d+(?:\.\d+)?)\s*([a-z]+)/g)) {
    const found = UNITS.find((u) => u.name === unit || u.name + "s" === unit || u.short.includes(unit));
    if (!found) return null;
    total += Number(count) * found.size;
  }
  total = Math.round(total);
  return total >= 60 && total <= LONGEST ? total : null;
}

function sayTime(seconds) {
  const count = (n, name) => (n > 0 ? [n + " " + name + (n === 1 ? "" : "s")] : []);
  if (seconds >= 60 * DAY) {
    const days = Math.ceil(seconds / DAY);
    const years = days >= 730 || days % 365 === 0 ? Math.floor(days / 365) : 0;
    const rest = days - years * 365;
    return [...count(years, "year"), ...count(Math.floor(rest / 30), "month"), ...count(years > 0 ? 0 : rest % 30, "day")].join(" ");
  }
  const step = seconds > DAY ? 3600 : 60;
  const minutes = Math.max(1, Math.ceil(seconds / step) * (step / 60));
  return [...count(Math.floor(minutes / 1440), "day"), ...count(Math.floor(minutes / 60) % 24, "hour"), ...count(minutes % 60, "minute")].join(" ");
}

const LOOKS = "https://tazasa.github.io/nyx-ui/server/";
const nyx = (id) => `<svg class="logo" viewBox="0 0 100 100" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#ff7a52"/><stop offset=".5" stop-color="#ff606f"/><stop offset="1" stop-color="#ff468c"/></linearGradient></defs><rect width="100" height="100" rx="30" fill="url(#${id})"/><path d="M33.5 66.8V33.2M66.5 66.8V33.2M33.5 33.2l33 33.6" stroke="#fff" stroke-width="12.5" stroke-linecap="round" fill="none"/><path d="M83 8q1.2 9.3 10 10.5q-8.8 1.2-10 10.5q-1.2-9.3-10-10.5q8.8-1.2 10-10.5z" fill="#fff"/></svg>`;
const DOC = "https://github.com/tazasa/nyx-ui/blob/main/DOCS.md#";

const PICTURES = {
  start: `<path d="m3 10 9-7 9 7v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 21v-8h6v8"/>`,
  keys: `<circle cx="7.5" cy="15.5" r="5.5"/><path d="m21 2-9.6 9.6M15.5 7.5l3 3L22 7l-3-3"/>`,
  players: `<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>`,
  bot: `<path d="M12 8V4H8"/><rect x="4" y="8" width="16" height="12" rx="3"/><path d="M2 14h2M20 14h2M15 13v2M9 13v2"/>`,
  trials: `<path d="M10 2h4M12 14l3-3"/><circle cx="12" cy="14" r="8"/>`,
  ads: `<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>`,
  icons: `<path d="m12 2 3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01z"/>`,
  backup: `<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14a9 3 0 0 0 18 0V5M3 12a9 3 0 0 0 18 0"/>`,
  lock: `<rect x="3" y="11" width="18" height="11" rx="3"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>`,
  next: `<path d="m9 18 6-6-6-6"/>`,
};
const draw = (name) => `<svg viewBox="0 0 24 24" aria-hidden="true">${PICTURES[name]}</svg>`;

function page(title, body, status = 200, more = "", { head = "", images = "", color = "" } = {}) {
  const nonce = crypto.randomUUID();
  const html = `<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<meta name="theme-color" content="${color || "#100b0e"}">
<title>${title}</title>${head && "\n" + head}
<link rel="icon" type="image/png" href="data:image/png;base64,${LOGO}">
<style>
  @font-face { font-family: Anybody; src: url(${LOOKS}Anybody.woff2) format("woff2"); font-weight: 400 900; font-stretch: 50% 150%; font-display: swap; }
  @font-face { font-family: Figtree; src: url(${LOOKS}Figtree.woff2) format("woff2"); font-weight: 300 900; font-display: swap; }
  :root { color-scheme: dark; --a: #ff7a52; --m: #ff606f; --b: #ff468c; --bg: #100b0e; --card: #181217e0; --field: #281f27; --text: #f0f0f8; --soft: #cbc2cd; --quiet: #a193a3; --line: #ffffff17; --good: #58dc9c; --bad: #ff8b93; --grad: linear-gradient(100deg, var(--a), var(--m) 50%, var(--b)); --out: cubic-bezier(.2, .8, .2, 1); }
  *, *::before, *::after { box-sizing: border-box; }
  [hidden] { display: none !important; }
  html { scrollbar-color: #543f4a transparent; }
  body { margin: 0; min-height: 100vh; background: var(--bg); color: var(--text); font: 400 16px/1.55 Figtree, "Segoe UI", system-ui, sans-serif; -webkit-font-smoothing: antialiased; }
  .sky { position: fixed; inset: 0; z-index: -1; overflow: hidden; background: linear-gradient(180deg, #0d090c, #26121c 55%, #1c1012 76%, #0d090c); }
  .sky::before { content: ""; position: absolute; inset: 0; background: radial-gradient(1.2px 1.2px at 24px 38px, #fff, transparent), radial-gradient(1px 1px at 118px 92px, #fffc, transparent), radial-gradient(1.6px 1.6px at 202px 28px, #fffd, transparent), radial-gradient(1px 1px at 268px 146px, #fff9, transparent), radial-gradient(1.3px 1.3px at 66px 186px, #fffb, transparent); background-size: 300px 220px; opacity: .45; -webkit-mask: linear-gradient(#000, transparent 60%); mask: linear-gradient(#000, transparent 60%); }
  .sky::after { content: ""; position: absolute; right: -60px; bottom: -34px; width: 720px; height: 540px; max-width: 130vw; background: linear-gradient(110deg, #c93a70, #e06a4c 60%, #ff9f85), url(${LOOKS}isle.webp) center / 100% 100%; background-blend-mode: color; opacity: .75; -webkit-mask: linear-gradient(90deg, transparent, #000 40%) intersect, linear-gradient(transparent, #000 40%); mask: linear-gradient(90deg, transparent, #000 40%) intersect, linear-gradient(transparent, #000 40%); }
  h1, h2, h3, p, ul, ol, pre, fieldset { margin: 0; padding: 0; }
  h1 { font: 800 30px/1.15 Anybody, Figtree, system-ui, sans-serif; font-stretch: 116%; text-wrap: balance; }
  h2 { font-size: 18px; line-height: 1.3; font-weight: 700; }
  p, li { color: var(--soft); }
  b { color: var(--text); font-weight: 650; }
  a { color: var(--text); text-decoration-color: var(--m); text-underline-offset: 3px; }
  a:hover { color: #ffb3a0; }
  :focus-visible { outline: 2px solid var(--a); outline-offset: 2px; }
  svg { flex: none; width: 20px; height: 20px; fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }
  .logo { width: 38px; height: 38px; stroke: none; filter: drop-shadow(0 4px 12px #ff606f66); }
  button, .go { display: inline-flex; align-items: center; justify-content: center; gap: 9px; min-height: 44px; padding: 0 20px; border: 0; border-radius: 13px; background: var(--grad); color: #14090f; font: 700 16px/1.2 Figtree, system-ui, sans-serif; text-decoration: none; cursor: pointer; transition: filter .2s, transform .25s var(--out), background .2s, box-shadow .2s; box-shadow: 0 8px 24px -14px var(--m); }
  button:hover, .go:hover { filter: brightness(1.1); color: #14090f; }
  button:active, .go:active { transform: scale(.97); }
  button:disabled { opacity: .5; cursor: default; }
  .calm, td button, .times button { background: #ffffff12; color: var(--text); box-shadow: inset 0 0 0 1px var(--line); }
  .calm:hover, td button:hover, .times button:hover { background: #ffffff20; color: var(--text); filter: none; }
  td button { min-height: 34px; margin: 2px 6px 2px 0; white-space: nowrap; padding: 0 12px; border-radius: 10px; font-size: 14px; font-weight: 600; }
  .risky { color: var(--bad); }
  .risky:hover { background: #ff8b9326; color: var(--bad); }
  label { display: grid; gap: 7px; align-content: start; color: var(--soft); font-size: 15px; font-weight: 600; }
  input, select { width: 100%; height: 44px; padding: 0 14px; border: 0; border-radius: 13px; background: var(--field); color: var(--text); font: 500 16px Figtree, system-ui, sans-serif; box-shadow: inset 0 0 0 1px var(--line); transition: box-shadow .2s, background .2s; }
  input:hover, select:hover { background: #30252e; }
  input:focus, select:focus { outline: 0; box-shadow: inset 0 0 0 1.5px var(--a), 0 0 0 4px #ff7a5226; }
  input::placeholder { color: #8d7f8e; }
  select { appearance: none; padding-right: 40px; background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23cbc2cd' stroke-width='2.4' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E"); background-repeat: no-repeat; background-position: right 13px center; background-size: 18px; text-overflow: ellipsis; }
  option { background: #1f181e; color: var(--text); }
  input[type="checkbox"] { appearance: none; flex: none; width: 22px; height: 22px; padding: 0; border-radius: 7px; display: grid; place-items: center; cursor: pointer; }
  input[type="checkbox"]:checked { background: var(--grad); }
  input[type="checkbox"]:checked::after { content: ""; width: 6px; height: 11px; margin-top: -3px; border: solid #14090f; border-width: 0 2.5px 2.5px 0; transform: rotate(45deg); }
  input[type="file"] { height: auto; padding: 8px; color: var(--soft); }
  input::file-selector-button { min-height: 32px; margin-right: 12px; padding: 0 13px; border: 0; border-radius: 9px; background: #ffffff1c; color: var(--text); font: 600 14px Figtree, system-ui, sans-serif; cursor: pointer; }
  form { display: flex; flex-wrap: wrap; gap: 16px; align-items: end; }
  form > label, #plug-fields > label { flex: 1 1 190px; min-width: 0; }
  form > .all { flex: 1 0 100%; }
  fieldset { min-width: 0; border: 0; }
  legend { margin-bottom: 9px; padding: 0; color: var(--soft); font-size: 15px; font-weight: 600; }
  fieldset div { display: flex; flex-wrap: wrap; gap: 8px; color: var(--quiet); }
  fieldset label { display: flex; align-items: center; gap: 9px; padding: 8px 13px 8px 9px; border-radius: 12px; background: #ffffff0c; color: var(--text); font-weight: 500; cursor: pointer; }
  .times { display: flex; flex-wrap: wrap; gap: 7px; }
  .times button { min-height: 34px; padding: 0 13px; border-radius: 10px; font-size: 14.5px; font-weight: 600; }
  .times button.on { color: #ffb09c; background: #ff7a5226; box-shadow: inset 0 0 0 1px #ff7a5288; }
  .row { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; }
  .code { position: relative; }
  pre { padding: 17px 19px; overflow-x: auto; border-radius: 15px; background: #0c080ab8; box-shadow: inset 0 0 0 1px var(--line); color: #ffc0a6; font: 14.5px/1.65 "Cascadia Code", ui-monospace, Consolas, monospace; tab-size: 4; }
  .code button { position: absolute; top: 9px; right: 9px; min-height: 36px; padding: 0 13px; border-radius: 10px; background: #2b2129; font-size: 14px; }
  .code button:hover { background: #3a2d37; }
  .code pre { padding-right: 104px; }
  ol { display: grid; gap: 13px; list-style: none; counter-reset: n; }
  ol li { position: relative; padding-left: 40px; counter-increment: n; }
  ol li::before { content: counter(n); position: absolute; left: 0; top: 0; width: 26px; height: 26px; border-radius: 9px; background: #ff7a5229; color: #ff9f80; font: 700 14px/26px Figtree, system-ui, sans-serif; text-align: center; }
  .alone { width: min(100%, 540px); min-height: 100vh; margin: 0 auto; padding: 32px 18px; display: grid; align-content: center; gap: 20px; }
  .alone.more { width: min(100%, 700px); }
  .paper { padding: 34px; border-radius: 26px; background: var(--card); box-shadow: inset 0 0 0 1px var(--line), 0 30px 80px -30px #000; -webkit-backdrop-filter: blur(16px); backdrop-filter: blur(16px); display: grid; gap: 18px; animation: rise .6s var(--out) both; }
  .paper > .logo { width: 58px; height: 58px; }
  .paper > .go { width: 100%; }
  .paper h2 { margin-top: 10px; }
  .paper #key { padding: 24px 14px; overflow-wrap: anywhere; white-space: pre-wrap; text-align: center; font-size: 20px; font-weight: 700; color: var(--text); background: linear-gradient(100deg, #ff7a5226, #ff468c26); box-shadow: inset 0 0 0 1.5px #ff606f88; user-select: all; }
  .by { justify-self: center; padding: 7px 16px; border-radius: 99px; background: #140d11b8; font-size: 15px; }
  .by a { font-weight: 600; }
  .hint { font-size: 15px; }
  @keyframes rise { from { opacity: 0; transform: translateY(18px); } }
  @media (max-width: 520px) { .paper { padding: 26px 20px; border-radius: 22px; } h1 { font-size: 26px; } .paper #key { font-size: 17px; } }
  @media (prefers-reduced-motion: reduce) { *, *::before, *::after { animation: none !important; transition: none !important; } }${more}
</style>
<div class="sky" aria-hidden="true"></div>
${body.replaceAll("<script>", `<script nonce="${nonce}">`)}
</html>`;
  return new Response(html, {
    status,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store",
      "Referrer-Policy": "no-referrer",
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": `default-src 'none'; style-src 'unsafe-inline'; img-src data: ${LOOKS}${images && " " + images}; font-src ${LOOKS}; script-src 'nonce-${nonce}'; connect-src 'self' https://raw.githubusercontent.com; base-uri 'none'; form-action 'none'; frame-ancestors 'none'`,
    },
  });
}

function card(title, body, status, more = "") {
  return page(title, `<main class="alone${more}"><section class="paper">${nyx("mark")}${body}</section><p class="by">Made with <a href="https://tazasa.github.io/nyx-ui/" target="_blank" rel="noopener">Nyx</a></p></main>`, status);
}

function snippets(request) {
  const address = new URL(request.url).origin.replace(/[^\w:/.\-[\]]/g, "");
  const id = ONLY_THESE_IDS.length > 0 ? String(ONLY_THESE_IDS[0]).replace(/[^\w .-]/g, "") : "my-script";
  const code = (name, text) => `<div class="code"><pre id="code-${name}">${text}</pre><button type="button" class="calm" data-copy="code-${name}">Copy</button></div>`;
  return {
    address,
    id,
    where: code("where", address),
    linkvertise: code("linkvertise", address + "/done/linkvertise"),
    lootlabs: code("lootlabs", address + "/get"),
    keys: code("keys", `KeySystem = {
	Service = { Name = "Nyx", Server = "${address}" },
	Note = "Get a key in our Discord.",
	Link = "https://discord.gg/yourserver",
	Recheck = true,
},`),
    ads: code("ads", `Service = { Name = "Linkvertise", Server = "${address}" },`),
    trials: code("trials", `Trial = { Time = "1h", Server = "${address}" },`),
    players: code("players", `PlayerLog = {
	Server = "${address}",
	Appeal = { Discord = "https://discord.gg/yourserver" },
},`),
    icons: code("icons", `local Icons = Nyx:AddUserIcons({
	Id = "${id}",
	Server = "${address}",
	Icon = "star",
})`),
    picker: code("picker", `Section:AddIconPicker({ Name = "Your icon", For = Icons, Flag = "MyIcon" })`),
  };
}

const copying = `
async function copyText(text) {
  if (navigator.clipboard) return navigator.clipboard.writeText(text);
  const box = Object.assign(document.createElement("textarea"), { value: text });
  document.body.append(box);
  box.select();
  document.execCommand("copy");
  box.remove();
}
for (const b of document.querySelectorAll("[data-copy]")) {
  b.onclick = async () => {
    await copyText(document.getElementById(b.dataset.copy).textContent);
    b.textContent = "Copied";
    setTimeout(() => { b.textContent = "Copy"; }, 2000);
  };
}`;

function noDatabase() {
  return card("Nyx server", `
<h1>Almost done</h1>
<p>The server runs, but it has no database yet.</p>
<ol>
<li>In Cloudflare, open the <b>D1 SQL database</b> page and choose <b>Create Database</b>. Any name is fine.</li>
<li>Go back to this Worker and open its <b>Bindings</b> tab.</li>
<li>Choose <b>Add binding</b>, then <b>D1 database</b>.</li>
<li>Type <b>DB</b> as the variable name, in capitals, and pick your database.</li>
<li>Save, wait a few seconds and reload this page.</li>
</ol>`, 500, " more");
}

function noPassword(request) {
  const show = snippets(request);
  return card("Nyx server", `
<h1>One step left</h1>
<p>The server needs a password, so only you can make keys. Use at least 12 characters, and not a password you use anywhere else.</p>
<ol>
<li>In Cloudflare, open this Worker and go to <b>Settings</b>, then <b>Variables and Secrets</b>.</li>
<li>Add one with the type <b>Secret</b>, and <b>ADMIN_PASSWORD</b> as its name, in capitals.</li>
<li>Type your password as the value and choose <b>Deploy</b>.</li>
<li>Wait a few seconds and reload this page.</li>
</ol>
<h2>Only want icons?</h2>
<p>They already work, without a password. Paste this below the line that loads Nyx, and change <b>${show.id}</b> to your script's name:</p>
${show.icons}
<script>${copying}</script>`, 500, " more");
}

function open(request) {
  if (request.headers.get("Nyx-Old") === "1") return true;
  const { protocol, hostname } = new URL(request.url);
  return protocol === "http:" && !/^(localhost|127\.|\[::1\])/.test(hostname);
}

const HOME_STYLE = `
  #app { display: grid; grid-template-columns: 250px minmax(0, 1fr); max-width: 1320px; margin: 0 auto; animation: rise .6s var(--out) both; }
  #side { position: sticky; top: 0; height: 100vh; padding: 26px 14px 20px 20px; display: flex; flex-direction: column; gap: 26px; overflow-y: auto; }
  #brand { display: flex; align-items: center; gap: 12px; padding-left: 6px; font: 800 18px/1.15 Anybody, Figtree, system-ui, sans-serif; font-stretch: 112%; }
  #brand small { display: block; margin-top: 3px; font: 500 14px/1.2 Figtree, system-ui, sans-serif; color: var(--good); }
  #nav { display: grid; gap: 4px; }
  #nav a, #leave { display: flex; align-items: center; gap: 12px; min-height: 44px; padding: 0 14px; border-radius: 13px; background: none; box-shadow: none; color: var(--soft); font: 600 16px/1.2 Figtree, system-ui, sans-serif; text-decoration: none; white-space: nowrap; transition: background .2s, color .2s, box-shadow .2s; }
  #nav a:hover, #leave:hover { background: #ffffff0d; color: var(--text); }
  #nav a[aria-current] { color: var(--text); background: linear-gradient(100deg, #ff7a5238, #ff468c2b); box-shadow: inset 0 0 0 1px #ff606f70; }
  #nav a[aria-current] svg { color: #ff9f80; }
  #leave { margin-top: auto; justify-content: flex-start; }
  #views { min-width: 0; padding: 34px 24px 90px 14px; }
  .view { display: grid; grid-template-columns: minmax(0, 1fr); gap: 18px; animation: rise .45s var(--out) both; }
  .view > header { display: grid; gap: 8px; margin-bottom: 4px; }
  .view > header p { max-width: 68ch; }
  .box { padding: 24px; border-radius: 22px; background: var(--card); box-shadow: inset 0 0 0 1px var(--line); -webkit-backdrop-filter: blur(14px); backdrop-filter: blur(14px); display: grid; grid-template-columns: minmax(0, 1fr); gap: 17px; }
  .box > .head { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: 6px 16px; }
  .count { color: var(--quiet); font-size: 15px; }
  .tiles { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 170px), 1fr)); gap: 14px; }
  .tiles a { padding: 20px 22px; border-radius: 20px; background: var(--card); box-shadow: inset 0 0 0 1px var(--line); -webkit-backdrop-filter: blur(14px); backdrop-filter: blur(14px); color: var(--soft); font-size: 15px; text-decoration: none; transition: transform .3s var(--out), box-shadow .2s; }
  .tiles a:hover { transform: translateY(-3px); box-shadow: inset 0 0 0 1px #ff606f70; color: var(--text); }
  .tiles strong { display: block; margin-bottom: 3px; font: 800 32px/1.1 Anybody, Figtree, system-ui, sans-serif; color: var(--text); }
  .parts { display: grid; gap: 4px; margin: 0 -10px -8px; }
  .parts a { display: flex; align-items: center; gap: 15px; padding: 12px 10px; border-radius: 15px; color: var(--text); text-decoration: none; transition: background .2s; }
  .parts a:hover { background: #ffffff0c; color: var(--text); }
  .parts span { flex: 1; min-width: 0; font-weight: 650; }
  .parts small { display: block; font-size: 15px; font-weight: 400; color: var(--quiet); overflow-wrap: anywhere; }
  .parts small.good { color: var(--good); }
  .parts i { width: 42px; height: 42px; border-radius: 13px; display: grid; place-items: center; background: linear-gradient(135deg, #ff7a5233, #ff468c33); color: #ff9f80; }
  .parts a > svg { width: 18px; color: var(--quiet); }
  .parts small.bad { color: var(--bad); }
  #others { display: contents; }
  table { width: 100%; border-collapse: collapse; font-size: 15px; }
  .wide { container-type: inline-size; overflow-x: auto; margin: 0 -24px -10px; padding: 0 24px 4px; }
  th, td { padding: 11px 16px 11px 0; border-bottom: 1px solid var(--line); text-align: left; vertical-align: middle; }
  tr:last-child td { border-bottom: 0; }
  th { color: var(--quiet); font-size: 14px; font-weight: 600; white-space: nowrap; }
  td { color: var(--soft); max-width: 260px; overflow-wrap: anywhere; }
  td small { display: block; margin-top: 1px; font-size: 14px; font-weight: 400; color: var(--quiet); }
  td:first-child { color: var(--text); font-weight: 650; }
  td:last-child { padding-right: 0; max-width: none; white-space: nowrap; text-align: right; }
  td.none { white-space: normal; }
  td.none { padding: 26px 0; text-align: center; color: var(--quiet); font-weight: 400; max-width: none; }
  .off { color: var(--bad); font-weight: 600; margin-right: 8px; }
  #fresh { padding: 18px; border-radius: 18px; background: #58dc9c14; box-shadow: inset 0 0 0 1px #58dc9c55; display: grid; gap: 13px; animation: rise .4s var(--out) both; }
  #fresh pre { max-height: 260px; color: var(--text); }
  #bot-says { padding: 13px 16px; border-radius: 14px; background: #ffffff0c; }
  #bot-in, #bot-out { display: grid; grid-template-columns: minmax(0, 1fr); gap: 17px; }
  #plug-fields { display: contents; }
  #bot-roles { max-height: 230px; overflow-y: auto; }
  #note { position: fixed; left: 50%; bottom: 26px; z-index: 20; width: max-content; max-width: min(620px, calc(100vw - 36px)); padding: 14px 20px; border-radius: 16px; background: #2b2129; color: var(--text); box-shadow: inset 0 0 0 1px #58dc9c77, 0 18px 50px -14px #000; transform: translate(-50%, 0); transition: opacity .3s, transform .45s var(--out); overflow-wrap: anywhere; }
  #note.bad { box-shadow: inset 0 0 0 1px #ff8b93aa, 0 18px 50px -14px #000; }
  #note.gone { opacity: 0; transform: translate(-50%, 26px); pointer-events: none; }
  dialog { width: min(440px, calc(100vw - 32px)); padding: 26px; border: 0; border-radius: 22px; background: #1f181e; color: var(--text); box-shadow: inset 0 0 0 1px var(--line), 0 40px 100px -20px #000; }
  dialog[open] { display: grid; gap: 20px; animation: rise .3s var(--out) both; }
  dialog::backdrop { background: #0a0608b0; }
  dialog p { font-size: 17px; color: var(--text); overflow-wrap: anywhere; }
  dialog .row { justify-content: flex-end; }
  @media (max-width: 900px) {
    #app { grid-template-columns: minmax(0, 1fr); }
    #side { position: sticky; z-index: 10; height: auto; padding: 12px 0 10px; gap: 10px; overflow: visible; background: #150e12f2; box-shadow: 0 1px 0 var(--line); }
    #brand { padding: 0 16px; } #brand .logo { width: 32px; height: 32px; }
    #nav { display: flex; overflow-x: auto; padding: 2px 16px 4px; scrollbar-width: none; }
    #leave { position: absolute; top: 9px; right: 12px; margin: 0; }
    #views { padding: 24px 16px 90px; }
  }
  @media (max-width: 760px) { .box { padding: 20px 17px; } .wide { margin: 0; padding: 0; } }
  @container (max-width: 760px) {
    table, tbody { display: block; }
    thead { display: none; }
    tr { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 270px), 1fr)); gap: 6px 26px; padding: 15px 0; border-bottom: 1px solid var(--line); }
    tr:last-child { border-bottom: 0; padding-bottom: 0; }
    td, td:last-child { min-width: 0; max-width: none; padding: 0; border: 0; white-space: normal; text-align: left; }
    td.none { text-align: center; padding: 14px 0; }
    td:last-child { grid-column: 1 / -1; }
    td:empty { display: none; }
    td[data-name]:not(:empty) { display: grid; grid-template-columns: 96px minmax(0, 1fr); gap: 12px; align-items: start; }
    td[data-name]::before { content: attr(data-name); color: var(--quiet); font-weight: 500; }
    td:last-child:not(.none) { padding-top: 5px; }
  }`;

const VIEWS = { start: "Overview", keys: "Keys", players: "Players", bot: "Discord bot", trials: "Free trials", ads: "Ad links", icons: "Icons", backup: "Backup" };

const times = (id, list) => `<div class="times all" data-for="${id}">${list.map((x) => `<button type="button">${x}</button>`).join("")}</div>`;
const help = (at, words) => `<a href="${DOC}${at}" target="_blank" rel="noopener">${words}</a>`;
const part = (id, name) => `<a href="#${id}"><i>${draw(id)}</i><span>${name}<small id="is-${id}"></small></span>${draw("next")}</a>`;

// An address without https can be read on the way, so this page locks what it sends with a key made from the password, like the Nyx app does.
// Browsers only hand out their own encryption on https pages, so SHA-256 and ChaCha20 are written out here. The other side is in index.js
const VEIL = String.raw`
const send = (() => {
const words = (text) => Int32Array.from(text.match(/.{8}/g), (x) => parseInt(x, 16));
const K = words("428a2f9871374491b5c0fbcfe9b5dba53956c25b59f111f1923f82a4ab1c5ed5d807aa9812835b01243185be550c7dc372be5d7480deb1fe9bdc06a7c19bf174e49b69c1efbe47860fc19dc6240ca1cc2de92c6f4a7484aa5cb0a9dc76f988da983e5152a831c66db00327c8bf597fc7c6e00bf3d5a7914706ca63511429296727b70a852e1b21384d2c6dfc53380d13650a7354766a0abb81c2c92e92722c85a2bfe8a1a81a664bc24b8b70c76c51a3d192e819d6990624f40e3585106aa07019a4c1161e376c082748774c34b0bcb5391c0cb34ed8aa4a5b9cca4f682e6ff3748f82ee78a5636f84c878148cc7020890befffaa4506cebbef9a3f7c67178f2"), FIRST = words("6a09e667bb67ae853c6ef372a54ff53a510e527f9b05688c1f83d9ab5be0cd19"), W = new Int32Array(64);
function press(h, m, at, out) {
  for (let i = 0; i < 16; i++) W[i] = m[at + i];
  for (let i = 16; i < 64; i++) {
    const a = W[i - 15], b = W[i - 2];
    W[i] = (W[i - 16] + ((a >>> 7 | a << 25) ^ (a >>> 18 | a << 14) ^ a >>> 3) + W[i - 7] + ((b >>> 17 | b << 15) ^ (b >>> 19 | b << 13) ^ b >>> 10)) | 0;
  }
  let a = h[0], b = h[1], c = h[2], d = h[3], e = h[4], f = h[5], g = h[6], j = h[7];
  for (let i = 0; i < 64; i++) {
    const x = (j + ((e >>> 6 | e << 26) ^ (e >>> 11 | e << 21) ^ (e >>> 25 | e << 7)) + (e & f ^ ~e & g) + K[i] + W[i]) | 0, y = (((a >>> 2 | a << 30) ^ (a >>> 13 | a << 19) ^ (a >>> 22 | a << 10)) + (a & b ^ a & c ^ b & c)) | 0;
    j = g; g = f; f = e; e = (d + x) | 0; d = c; c = b; b = a; a = (x + y) | 0;
  }
  out[0] = h[0] + a; out[1] = h[1] + b; out[2] = h[2] + c; out[3] = h[3] + d; out[4] = h[4] + e; out[5] = h[5] + f; out[6] = h[6] + g; out[7] = h[7] + j;
}
// the bytes as numbers with the ending SHA-256 wants. before is how many bytes were pressed already
function padded(bytes, before) {
  const size = Math.ceil((bytes.length + 9) / 64) * 16, out = new Int32Array(size), bits = (bytes.length + before) * 8;
  for (let i = 0; i < bytes.length; i++) out[i >> 2] |= bytes[i] << 24 - (i & 3) * 8;
  out[bytes.length >> 2] |= 128 << 24 - (bytes.length & 3) * 8;
  out[size - 2] = Math.floor(bits / 4294967296);
  out[size - 1] = bits | 0;
  return out;
}
function run(state, bytes, before) {
  const m = padded(bytes, before), h = Int32Array.from(state);
  for (let i = 0; i < m.length; i += 16) press(h, m, i, h);
  return h;
}
const bytesOf = (h) => { const out = new Uint8Array(h.length * 4), v = new DataView(out.buffer); h.forEach((x, i) => v.setInt32(i * 4, x)); return out; };
const utf = (text) => new TextEncoder().encode(text), hex = (bytes) => [...bytes].map((b) => b.toString(16).padStart(2, "0")).join(""), unhex = (text) => Uint8Array.from(text.match(/../g), (x) => parseInt(x, 16));
function signer(key) {
  if (key.length > 64) key = bytesOf(run(FIRST, key, 0));
  const side = (x) => { const b = new Uint8Array(64).fill(x), h = new Int32Array(8); key.forEach((k, i) => { b[i] ^= k; }); press(FIRST, padded(b, 0), 0, h); return h; };
  return { inner: side(54), outer: side(92) };
}
const signed = (key, bytes) => { const s = key.inner ? key : signer(key); return bytesOf(run(s.outer, bytesOf(run(s.inner, bytes, 64)), 64)); };
function stretch(password, salt, rounds) {
  const s = signer(utf(password)), first = new Uint8Array(salt.length + 4), m = new Int32Array(16), out = new Int32Array(8), h = new Int32Array(8);
  first.set(salt);
  first[salt.length + 3] = 1;
  const start = signed(s, first), v = new DataView(start.buffer);
  for (let i = 0; i < 8; i++) out[i] = h[i] = v.getInt32(i * 4);
  m[8] = 1 << 31;
  m[15] = 768;
  for (let n = 1; n < rounds; n++) {
    m.set(h);
    press(s.inner, m, 0, h);
    m.set(h);
    press(s.outer, m, 0, h);
    for (let i = 0; i < 8; i++) out[i] ^= h[i];
  }
  return bytesOf(out);
}
function scramble(key, id, bytes) {
  const k = new DataView(key.buffer, key.byteOffset, 32), n = new DataView(id.buffer, id.byteOffset, 12), start = new Int32Array(16), out = new Uint8Array(bytes.length), x = new Int32Array(16);
  start.set([1634760805, 857760878, 2036477234, 1797285236]);
  for (let i = 0; i < 8; i++) start[4 + i] = k.getInt32(i * 4, true);
  for (let i = 0; i < 3; i++) start[13 + i] = n.getInt32(i * 4, true);
  const turn = (a, b, c, d) => {
    let t;
    x[a] += x[b]; t = x[d] ^ x[a]; x[d] = t << 16 | t >>> 16;
    x[c] += x[d]; t = x[b] ^ x[c]; x[b] = t << 12 | t >>> 20;
    x[a] += x[b]; t = x[d] ^ x[a]; x[d] = t << 8 | t >>> 24;
    x[c] += x[d]; t = x[b] ^ x[c]; x[b] = t << 7 | t >>> 25;
  };
  for (let at = 0; at < bytes.length; at += 64, start[12]++) {
    x.set(start);
    for (let i = 0; i < 10; i++) {
      turn(0, 4, 8, 12); turn(1, 5, 9, 13); turn(2, 6, 10, 14); turn(3, 7, 11, 15);
      turn(0, 5, 10, 15); turn(1, 6, 11, 12); turn(2, 7, 8, 13); turn(3, 4, 9, 14);
    }
    for (let i = 0; i < 64 && at + i < bytes.length; i++) out[at + i] = bytes[at + i] ^ (x[i >> 2] + start[i >> 2]) >>> (i & 3) * 8;
  }
  return out;
}
const pack = (bytes) => { let out = ""; for (let i = 0; i < bytes.length; i += 8192) out += String.fromCharCode(...bytes.subarray(i, i + 8192)); return btoa(out); }, unpack = (text) => Uint8Array.from(atob(text), (c) => c.charCodeAt(0));
let met = null, lock = null;
return async (body) => {
  const post = (data) => fetch("/admin", { method: "POST", body: JSON.stringify(data) });
  for (let turn = 0; turn < 3; turn++) {
    if (!met) {
      const back = await post({ hello: true }), said = await back.json();
      if (back.status === 429) return { status: 429, json: async () => said };
      if (said.sealed !== 1) throw new Error("not encrypted");
      met = { salt: said.salt, ahead: said.time - Date.now() / 1000 };
    }
    if (!lock || lock.for !== met.salt + password) {
      const main = stretch(password, unhex(met.salt), 100000), key = (name) => signed(main, utf(name));
      lock = { for: met.salt + password, ask: key("ask lock"), asks: key("ask sign"), answer: key("answer lock"), answers: key("answer sign") };
    }
    const raw = crypto.getRandomValues(new Uint8Array(12)), id = hex(raw), at = Math.floor(Date.now() / 1000 + met.ahead), text = pack(scramble(lock.ask, raw, utf(JSON.stringify(body))));
    const back = await post({ sealed: { salt: met.salt, id, at, body: text, sign: hex(signed(lock.asks, utf(id + "|" + at + "|" + text))) } }), said = await back.json();
    if (said.stale) { met = null; continue; }
    if (!said.sealed) {
      if (said.ok) throw new Error("not from the server");
      return { status: back.status, json: async () => said };
    }
    if (hex(signed(lock.answers, utf(id + "|" + said.sealed.id + "|" + back.status + "|" + said.sealed.body))) !== said.sealed.sign) throw new Error("changed on the way");
    const plain = JSON.parse(new TextDecoder().decode(scramble(lock.answer, unhex(said.sealed.id), unpack(said.sealed.body))));
    return { status: back.status, json: async () => plain };
  }
  throw new Error("no answer");
};
})();`;

function home(request) {
  const veiled = !!gate && !!gate.password;
  const show = snippets(request);
  return page("Nyx server", `
<main id="door" class="alone">
<section class="paper">
${nyx("mark")}
<h1>Your server works</h1>
<p>Type your admin password to see your keys, players and bot.</p>
<form id="enter"><label class="all">Password<input id="password" type="password" autocomplete="current-password" required autofocus></label><button class="all">Open</button></form>
<p class="hint">Lost it? On your own host it's in <b>settings.json</b>. On Cloudflare you can set a new one under <b>Variables and Secrets</b>.</p>
${open(request) ? `<p class="hint">${veiled ? "<b>This address has no https.</b> Your password is encrypted before it's sent, but somebody on the way could still change this page. The Nyx app is safer." : "<b>This address isn't encrypted.</b> Someone on the same network could read your password."} Use an address that starts with https:// if your host has one. ${help("a-safe-address", "How")}</p>` : ""}
</section>
<p class="by">Made with <a href="https://tazasa.github.io/nyx-ui/" target="_blank" rel="noopener">Nyx</a></p>
</main>
<div id="app" hidden>
<aside id="side">
<div id="brand">${nyx("small")}<div>Nyx server<small>Running</small></div></div>
<nav id="nav" aria-label="Parts of your server">${Object.entries(VIEWS).map(([id, name]) => `<a href="#${id}">${draw(id)}${name}</a>`).join("")}</nav>
<button id="leave" type="button">${draw("lock")}Lock</button>
</aside>
<main id="views">

<section class="view" data-view="start">
<header><h1>Overview</h1><p>Everything your scripts use, in one place.</p></header>
<div class="tiles">
<a href="#keys"><strong id="n-keys">0</strong><span id="t-keys">keys you made</span></a>
<a href="#players"><strong id="n-today">0</strong>players today</a>
<a href="#players"><strong id="n-week">0</strong>players in 7 days</a>
<a href="#trials"><strong id="n-trials">0</strong>free trials</a>
</div>
<div class="box"><h2>What's in use</h2><div class="parts">${part("bot", "Discord bot")}${part("players", "Player log")}${part("ads", "Ad links")}${part("trials", "Free trials")}${part("icons", "Icons over heads")}<div id="others"></div></div></div>
<div class="box"><h2>Your server's address</h2><p>Your script and the Nyx app ask for this.</p>${show.where}</div>
</section>

<section class="view" data-view="keys" hidden>
<header><h1>Keys</h1><p>Make keys, give them to people and see who uses them.</p></header>
<div class="box"><h2>Make keys</h2>
<form id="make">
<label>How many<input id="count" type="number" min="1" max="100" value="1" required></label>
<label>How long they last<input id="lasts" maxlength="40" value="30d" required></label>
<label>Note, only for you<input id="about" maxlength="60" placeholder="Who it's for"></label>
${times("lasts", ["3h", "1d", "7d", "30d", "3mo", "1y", "lifetime"])}
<button>Make keys</button>
</form>
<p class="hint">You can type any time, like <b>20m</b> (minutes), <b>20mo</b> (months) or <b>1d 12h</b>. It starts when someone first uses the key.</p>
<div id="fresh" hidden>
<p><b>Copy these now.</b> The server only keeps a scrambled version, so it can't show them again.</p>
<div class="code"><pre id="new"></pre><button id="copy" type="button" class="calm" data-copy="new">Copy</button></div>
</div>
</div>
<div class="box"><div class="head"><h2>Your keys</h2><span class="count" id="total"></span></div>
<form id="search"><label>Find<input id="find" maxlength="80" placeholder="Key, note or user ID"></label><label>Show<select id="kind">
<option value="mine">Keys you made</option><option value="ads">Keys from ad links</option><option value="all">All keys</option>
</select></label><label>Sort by<select id="order">
<option value="new">Newest first</option><option value="old">Oldest first</option><option value="least">Least time left</option><option value="most">Most time left</option><option value="short">Shortest length</option><option value="long">Longest length</option>
</select></label><button class="calm">Find</button></form>
<div class="wide"><table><thead><tr><th>Starts with</th><th>Note</th><th>Account</th><th>Lasts</th><th>Time left</th><th></th></tr></thead><tbody id="rows"></tbody></table></div>
</div>
<div class="box"><h2>Use them in your script</h2>
<p>Put this inside <b>Nyx:CreateWindow</b>. Change the note and the link to yours:</p>
${show.keys}
<p class="hint">Already use Luarmor, Junkie or another key service? Keep it for your keys and bans. ${help("key-services", "List both")}, and this server is only asked when the other one doesn't say yes.</p>
</div>
</section>

<section class="view" data-view="players" hidden>
<header><h1>Players</h1><p>See who runs your script, and block people who abuse it.</p></header>
<div class="box"><div class="head"><h2>Who runs your script</h2><span class="count" id="many"></span></div>
<p id="sums"></p>
<form id="seek"><label>Find<input id="whom" maxlength="80" placeholder="Name, user ID, Nyx ID or key"></label><button class="calm">Find</button></form>
<div class="wide"><table><thead><tr><th>Player</th><th>Nyx ID</th><th>Last run</th><th>Runs</th><th></th></tr></thead><tbody id="folk"></tbody></table></div>
</div>
<div class="box"><h2>Block someone</h2>
<form id="stop">
<label>Name, user ID, Nyx ID or HWID<input id="target" maxlength="128" placeholder="K7QM-3XWD" required></label>
<label>Reason, they see this<input id="reason" maxlength="200" placeholder="${NO_REASON}"></label>
<label>How long<input id="term" maxlength="40" value="permanent" required></label>
${times("term", ["1h", "1d", "7d", "30d", "permanent"])}
<button>Block</button>
</form>
<p class="hint">The reason and the time also count for the buttons in the list above. Blocking someone again changes both.</p>
<p class="hint"><b>Nyx ID or HWID?</b> A Nyx ID looks like K7QM-3XWD. This server makes it, one for each device. A HWID is what Junkie, Luarmor or another key service calls the same device, and it's a lot longer. You can put in either one. A HWID is banned at the service it belongs to, if that service is connected under <b>Discord bot</b>. If it's the same device as a Nyx ID, both are blocked.</p>
</div>
<div class="box" id="stopped"><div class="head"><h2>Blocked</h2></div>
<form><label>Sort by<select id="rank">
<option value="new">Newest first</option><option value="old">Oldest first</option><option value="least">Least time left</option><option value="most">Most time left</option>
</select></label></form>
<div class="wide"><table><thead><tr><th>Blocked</th><th>Reason</th><th>Time left</th><th>Since</th><th></th></tr></thead><tbody id="stops"></tbody></table></div>
</div>
<div class="box"><div class="head"><h2>Old versions</h2><span class="count" id="gate-now"></span></div>
<p>Stop old copies of your script. Everyone who runs one gets told to update. ${help("stop-old-versions", "How it works")}.</p>
<form id="gate">
<label>Oldest version that still works<input id="gate-old" maxlength="24" placeholder="1.5"></label>
<label>What happens<select id="gate-how"><option value="stop">The old one doesn't open</option><option value="tell">It opens, with a notification</option></select></label>
<label>Copies without a version<select id="gate-none"><option value="yes">Count as old</option><option value="no">Still work</option></select></label>
<label>What they see<input id="gate-say" maxlength="200" placeholder="Get the newest one to go on."></label>
<label>Where the newest one is<input id="gate-link" maxlength="200" placeholder="https://discord.gg/yourserver"></label>
<button>Save</button>
</form>
<p class="hint" id="gate-warn" hidden></p>
<div class="wide"><table><thead><tr><th>Version</th><th>Players in 7 days</th><th></th></tr></thead><tbody id="gate-list"></tbody></table></div>
<p class="hint">Leave the version empty to let every copy work again.</p>
</div>
<div class="box"><h2>Turn it on in your script</h2>
<p>Put this inside <b>Nyx:CreateWindow</b>. It works with or without keys. Players see a short line about what is saved, and you can ${help("telling-players", "turn that off")}.</p>
${show.players}
</div>
</section>

<section class="view" data-view="bot" hidden>
<header><h1>Discord bot</h1><p>Your own bot for making keys, blocking people and seeing who's online. It runs on this server, so there's nothing else to host. ${help("discord-bot", "Every step, explained")}</p></header>
<div class="box">
<div id="bot-out">
<h2>Connect your bot</h2>
<ol>
<li>Open the <a href="https://discord.com/developers/applications" target="_blank" rel="noopener">Discord Developer Portal</a>, press <b>New Application</b> and give your bot a name.</li>
<li>Open <b>Bot</b> on the left, press <b>Reset Token</b> and copy it.</li>
<li>Paste it here. This server sets up the rest.</li>
</ol>
<form id="bot-on"><label class="all">Bot token<input id="bot-token" type="password" maxlength="200" autocomplete="off" required></label><button>Connect</button></form>
<p class="hint">Make a new bot for this. A bot that already runs somewhere else would stop answering there.</p>
</div>
<div id="bot-in" hidden>
<h2>Connected as <span id="bot-name"></span></h2>
<p id="bot-says"></p>
<div class="row"><a class="go" id="bot-add" target="_blank" rel="noopener">Add it to your Discord server</a><button id="bot-again" type="button" class="calm">Refresh channels</button><button id="bot-off" type="button" class="calm risky">Disconnect</button></div>
<form id="bot-set">
<label>Discord server<select id="bot-guild"></select></label>
<label>Staff log<select id="bot-log"></select></label>
<fieldset class="all"><legend>Staff who can use it, besides admins</legend><div id="bot-roles"></div></fieldset>
<p class="all hint">They can make and delete keys and block people. Don't tick a role your customers have.</p>
<p class="all"><b>Stats</b> is one message that keeps itself up to date. <b>Activity</b> tells you what happens, a few seconds later. Use a channel only your staff can see, and a different one for each.</p>
<label>Stats channel<select id="bot-stats"></select></label>
<label>Activity channel<select id="bot-feed"></select></label>
<fieldset class="all"><legend>Post these in the activity channel</legend><div id="bot-tells"></div></fieldset>
<p class="all hint"><b>Every start</b> shows who runs your script, each time, with the trial or key they have. Shorter messages, other words and how often they come: type <b>/settings</b> in Discord.</p>
<fieldset class="all"><legend>Every day</legend><div><label><input id="bot-report" type="checkbox"> Post a daily report in the stats channel</label></div></fieldset>
<p class="all hint">Turn it on in your script with <b>PlayerLog</b> from the <a href="#players">Players</a> page, and add <b>Analytics = true</b> to it. ${help("analytics", "What it shows")}</p>
<button>Save</button>
</form>
</div>
</div>
<div class="box" id="bot-art" hidden><h2>Animated emojis</h2>
<p id="bot-emojis"></p>
<div class="row"><button id="bot-pack" type="button">Add the Nyx emojis</button></div>
<form id="bot-zip"><label>Or your own, a zip with GIF, WebP or PNG files<input id="bot-file" type="file" accept=".zip,application/zip" required></label><button class="calm">Add them</button></form>
</div>
<div class="box"><h2>Key services for the bot</h2>
<p>Your Nyx keys always work. Add others here and the bot can manage those too. Tokens are stored encrypted, and this page never shows them again.</p>
<form id="plug"><label>Service<select id="plug-id"></select></label><div id="plug-fields"></div><button>Connect</button></form>
<div class="wide"><table><thead><tr><th>Connected</th><th>Status</th><th></th></tr></thead><tbody id="plugs"></tbody></table></div>
</div>
</section>

<section class="view" data-view="trials" hidden>
<header><h1>Free trials</h1><p>Let people use your script for a while before they need a key. Everyone gets one trial per device, and none after using a real key.</p></header>
<div class="box"><div class="head"><h2>Who started one</h2></div>
<p id="tried"></p>
<form id="hunt"><label>Find<input id="which" maxlength="80" placeholder="Nyx ID or name"></label><button class="calm">Find</button></form>
<div class="wide"><table><thead><tr><th>Nyx ID</th><th>Name</th><th>Started</th><th>Time played</th><th>Had a key</th><th></th></tr></thead><tbody id="trying"></tbody></table></div>
<p class="hint"><b>Give a new trial</b> lets a device start again from zero. Names need the <a href="#players">player log</a>, and the time played needs <b>Count = "Playing"</b>.</p>
</div>
<div class="box"><h2>Turn it on in your script</h2>
<p>Put this inside your <b>KeySystem</b>, next to any key service, and change the time to what you like. ${help("free-trial", "How it works")}</p>
${show.trials}
</div>
</section>

<section class="view" data-view="ads" hidden>
<header><h1>Ad links</h1><p>People finish your Linkvertise or LootLabs link and get a key by themselves. <b>Junkie, Panda, Platoboost, Luarmor and Work.ink do this too, with less to set up.</b> ${help("linkvertise-and-lootlabs", "Every step, explained")}</p></header>
<div class="box"><h2>1. Make your link</h2>
<p><b>Linkvertise:</b> make a link with this as its target. Then turn on <b>Anti-Bypassing</b> in your Linkvertise settings and copy the token from there. It counts for all your Linkvertise links.</p>
${show.linkvertise}
<p><b>LootLabs:</b> make a link with this as its destination, and copy your API key from the panel.</p>
${show.lootlabs}
</div>
<div class="box"><div class="head"><h2>2. Connect it</h2><span class="count" id="given"></span></div>
<form id="ad">
<label>Service<select id="which-ad"><option value="linkvertise">Linkvertise</option><option value="lootlabs">LootLabs</option></select></label>
<label>Your link<input id="ad-link" type="url" maxlength="300" placeholder="https://" required></label>
<label>Token<input id="ad-token" type="password" maxlength="200" autocomplete="off"></label>
<label>How long a key lasts<input id="ad-lasts" maxlength="40" value="1d" required></label>
${times("ad-lasts", ["6h", "12h", "1d", "3d", "7d"])}
<button>Save</button>
</form>
<p class="hint">The token stays on this server. This page never shows it again, and it doesn't belong in your script.</p>
<div class="wide"><table><thead><tr><th>Service</th><th>Your link</th><th>A key lasts</th><th></th></tr></thead><tbody id="ad-rows"></tbody></table></div>
</div>
<div class="box"><h2>3. Add it to your script</h2>
<p>Put this inside your <b>KeySystem</b>, with <b>Linkvertise</b> or <b>LootLabs</b> as the name. The <b>Get key</b> button is made for you:</p>
${show.ads}
</div>
</section>

<section class="view" data-view="icons" hidden>
<header><h1>Icons over heads</h1><p>Everyone who uses your script sees each other's icons. ${help("user-icons", "Looks, shapes and colors")}</p></header>
<div class="box"><h2>Turn it on in your script</h2>
<p>Paste this below the line that loads Nyx, and change <b>${show.id}</b> to your script's name:</p>
${show.icons}
</div>
<div class="box"><h2>Let people pick their own</h2>
<p>Add this to any section of your menu:</p>
${show.picker}
</div>
</section>

<section class="view" data-view="backup" hidden>
<header><h1>Backup</h1><p>Keep a copy of your keys, or take everything to another server.</p></header>
<div class="box"><h2>Backup list</h2>
<p>So your keys still work when this server can't be reached. Copy it into a text file online, like a GitHub gist, and copy it again now and then. ${help("a-backup-for-your-keys", "How to use it")}</p>
<div class="row"><button id="backup" type="button">Copy backup list</button></div>
</div>
<div class="box"><h2>Move to another server</h2>
<p>Save everything here in one file, then open the other server's page and load it there. That's your keys, players, blocks, trials and stats. Your bot and ad links have to be connected again. Keep the file to yourself.</p>
<div class="row"><button id="save" type="button">Save to a file</button></div>
<form id="load"><label>A file from another Nyx server<input id="load-file" type="file" accept=".json,application/json" required></label><button class="calm">Load it</button></form>
</div>
${gate && gate.renew && !gate.renew.can ? `<div class="box" id="renewal"><h2>Updates</h2>
<p id="renew-says">This server runs version ${VERSION}.</p>
<fieldset class="all"><legend>By itself</legend><div><label><input id="renew-auto" type="checkbox"> Get new versions without asking</label></div></fieldset>
<div class="row"><button id="renew-look" type="button" class="calm">Look for an update</button><button id="renew-go" type="button" hidden>Update now</button></div>
</div>` : ""}
</section>
</main>
</div>
<p id="note" class="gone" role="status"></p>
<dialog id="sure" aria-labelledby="sure-text"><p id="sure-text"></p><div class="row"><button id="sure-no" type="button" class="calm">Cancel</button><button id="sure-yes" type="button">Yes</button></div></dialog>
<script>
const $ = (id) => document.getElementById(id);
let password = "", doubt = "", hush = 0;
${veiled ? VEIL : 'const send = (body) => fetch("/admin", { method: "POST", body: JSON.stringify({ password, ...body }) });'}
function say(text, bad) {
  $("note").textContent = text;
  $("note").className = bad ? "bad" : "";
  clearTimeout(hush);
  hush = setTimeout(() => $("note").classList.add("gone"), bad ? 9000 : 5000);
}
function certain(text, yes) {
  $("sure-text").textContent = text;
  $("sure-yes").textContent = yes;
  $("sure").showModal();
  return new Promise((done) => {
    const end = (yes) => { $("sure").onclose = null; $("sure").close(); done(yes); };
    $("sure-yes").onclick = () => end(true);
    $("sure-no").onclick = () => end(false);
    $("sure").onclose = () => end(false);
  });
}
function fill(id, rows, none) {
  const names = [...$(id).closest("table").querySelectorAll("th")].map((x) => x.textContent);
  $(id).closest("table").tHead.hidden = rows.length === 0;
  if (rows.length === 0) {
    const tr = document.createElement("tr");
    tr.append(Object.assign(document.createElement("td"), { className: "none", colSpan: names.length, textContent: none }));
    rows = [tr];
  } else for (const tr of rows) [...tr.children].forEach((td, i) => { if (names[i]) td.dataset.name = names[i]; });
  $(id).replaceChildren(...rows);
}
function state(id, text, good) {
  $("is-" + id).textContent = text;
  $("is-" + id).className = good ? "good" : "";
}
function turn() {
  const all = [...document.querySelectorAll("[data-view]")], id = all.some((v) => v.dataset.view === location.hash.slice(1)) ? location.hash.slice(1) : "start";
  for (const v of all) v.hidden = v.dataset.view !== id;
  for (const a of $("nav").children) {
    if (a.hash !== "#" + id) { a.removeAttribute("aria-current"); continue; }
    a.setAttribute("aria-current", "page");
    $("nav").scrollTo({ left: a.offsetLeft - 40, behavior: "smooth" });
  }
  scrollTo(0, 0);
}
const pause = () => new Promise((done) => setTimeout(done, 1100));
async function ask(body) {
  doubt = "";
  $("note").classList.add("gone");
  try {
    const res = await send({ zone: Intl.DateTimeFormat().resolvedOptions().timeZone, ...body });
    const back = await res.json();
    if (back.ok) return back;
    say(back.message, true);
    doubt = back.sure || "";
  } catch {
    say("The server didn't answer. Try again.", true);
  }
  return null;
}
function button(text, body, sure, after) {
  const b = document.createElement("button");
  b.type = "button";
  if (/^(Delete|Block|Remove|Forget)/.test(text)) b.className = "risky";
  b.textContent = text;
  b.onclick = async () => {
    if (sure && !(await certain(sure, text))) return;
    if (await ask(typeof body === "function" ? body() : body)) after();
  };
  return b;
}
const off = (text) => Object.assign(document.createElement("span"), { className: "off", textContent: text });
function two(big, small) {
  const box = document.createElement("div");
  box.append(String(big));
  if (small) box.append(Object.assign(document.createElement("small"), { textContent: small }));
  return box;
}
function line(cells, buttons) {
  const tr = document.createElement("tr");
  for (const cell of cells) {
    const td = document.createElement("td");
    td.append(cell);
    tr.append(td);
  }
  const last = document.createElement("td");
  last.append(...buttons);
  tr.append(last);
  return tr;
}
function when(t) {
  return new Date(t * 1000).toLocaleString([], { dateStyle: "medium", timeStyle: "short" });
}
function stop(who) {
  return { do: "block", who, reason: $("reason").value, lasts: $("term").value };
}
async function meet() {
  ask({ do: "version" }).then(gated);
  const back = await ask({ do: "players", find: $("whom").value, sort: $("rank").value });
  if (!back) return;
  const n = back.sums;
  $("sums").textContent = n.everyone === 0 ? "Nobody yet. Add the lines at the bottom of this page to your script and people show up here." : "Today: " + n.today + ". Last 7 days: " + n.week + ", " + n.fresh + " of them new. Last ${KEEP_DAYS} days: " + n.everyone + ".";
  $("n-today").textContent = n.today;
  $("n-week").textContent = n.week;
  state("players", n.everyone > 0 ? "On, " + n.fresh + " new this week" : "No players yet", n.everyone > 0);
  $("many").textContent = back.players.length < back.total ? "Showing " + back.players.length + " of " + back.total : back.total + (back.total === 1 ? " player" : " players");
  fill("folk", back.players.map((p) => line(
    [two(p.name || "?", p.user), two(p.id, p.key ? p.key + "..." : ""), two(when(p.last), "First " + when(p.first)), two(p.runs, p.refused ? p.refused + (p.refused === 1 ? " refused key" : " refused keys") : "")],
    [
      p.userOff ? off("Account blocked") : button("Block account", () => stop(p.user), "Block the account " + (p.name || p.user) + "?", meet),
      p.deviceOff ? off("Device blocked") : button("Block device", () => stop(p.id), "Block the Nyx ID " + p.id + "? That stops every account on this device.", meet),
      button("Forget", { do: "forget", id: p.user }, "Delete what is saved about " + (p.name || p.user) + "?", meet),
    ],
  )), $("whom").value ? "Nobody found." : "No players yet.");
  $("stopped").hidden = back.blocks.length === 0;
  fill("stops", back.blocks.map((k) => line(
    [(k.what[0] === "u" ? "Account " : "Nyx ID ") + k.name, k.reason || "${NO_REASON}", k.left, when(k.made)],
    [button("Unblock", { do: "unblock", id: k.what }, "", meet)],
  )), "Nobody is blocked.");
}
async function tested() {
  const back = await ask({ do: "trials", find: $("which").value });
  if (!back) return;
  if (!$("which").value) {
    $("n-trials").textContent = back.total;
    state("trials", back.total > 0 ? "On, " + back.week + " in the last 7 days" : "No trials yet", back.total > 0);
  }
  $("tried").textContent = back.total + (back.total === 1 ? " device" : " devices") + " started a trial, " + back.week + " in the last 7 days." + (back.trials.length === 200 ? " Showing the newest 200." : "");
  fill("trying", back.trials.map((t) => line(
    [t.id || "?", t.names || "", t.began ? when(t.began) : "Never", t.played, t.keyed ? "Yes" : ""],
    [button("Give a new trial", { do: "again", id: t.device }, "Let " + (t.names || t.id || "this device") + " start a new trial?", tested)],
  )), $("which").value ? "No device found." : "Nobody started a trial yet.");
}
async function earn() {
  const back = await ask({ do: "ads" });
  if (!back) return;
  $("given").textContent = back.today + " keys in 24 hours, " + back.week + " in 7 days";
  state("ads", back.ads.length ? back.ads.map((a) => a.name).join(" and ") + ", " + back.week + " keys this week" : "Not in use", back.ads.length > 0);
  fill("ad-rows", back.ads.map((a) => line([a.name, a.link, a.lasts], [
    button("Remove", { do: "noad", id: a.id }, "Stop giving out keys for " + a.name + "? Keys people already have keep working.", earn),
  ])), "No link connected yet.");
}
async function show() {
  const back = await ask({ do: "list", find: $("find").value, kind: $("kind").value, sort: $("order").value });
  if (!back) return false;
  $("total").textContent = back.keys.length < back.total ? "Showing " + back.keys.length + " of " + back.total : back.total + (back.total === 1 ? " key" : " keys");
  if (!$("find").value && $("kind").value === "mine") {
    ours = back.total;
    $("n-keys").textContent = ours + theirs;
  }
  fill("rows", back.keys.map((k) => {
    const act = (text, action, sure) => button(text, { do: action, id: k.hash }, sure, show);
    const buttons = [k.off ? act("Turn on", "on") : act("Turn off", "off")];
    if (k.account) buttons.push(act("Free from account", "free", "Let another Roblox account use this key?"));
    buttons.push(act("Delete", "delete", "Delete this key for good?"));
    return line([k.hint + "...", k.note, k.account ? (k.name ? k.name + ", " : "") + k.account : "Not used yet", k.lasts, k.off ? off(k.left) : k.left], buttons);
  }), $("find").value ? "No key found." : "No keys here yet.");
  return true;
}
let services = [], spots = [], ours = 0, theirs = 0;
async function add(on) {
  const back = on ? await ask({ do: "sums" }) : { sums: [] };
  if (!back) return;
  theirs = back.sums.reduce((sum, s) => sum + (s.keys || 0), 0);
  $("n-keys").textContent = ours + theirs;
  $("t-keys").textContent = back.sums.some((s) => s.keys !== null) ? "keys in all" : "keys you made";
  $("others").replaceChildren(...back.sums.map((s) => {
    const row = $("is-bot").closest("a").cloneNode(true), small = row.querySelector("small");
    small.removeAttribute("id");
    small.textContent = s.says;
    small.className = s.bad ? "bad" : "good";
    row.querySelector("span").firstChild.textContent = s.name;
    row.querySelector("i").replaceChildren($("nav").querySelector('[href="#keys"] svg').cloneNode(true));
    return row;
  }));
}
function options(select, list, none, now) {
  select.replaceChildren(...(none ? [new Option(none, "")] : []), ...list.map((x) => new Option(x.name, x.id)));
  select.value = now && list.some((x) => x.id === now) ? now : none ? "" : (list[0] || {}).id || "";
}
function fields() {
  const s = services.find((x) => x.id === $("plug-id").value);
  $("plug-fields").replaceChildren(...(s ? s.fields : []).map((f) => {
    const label = document.createElement("label");
    const input = Object.assign(document.createElement("input"), { name: f.id, type: f.secret ? "password" : "text", maxLength: 500, autocomplete: "off", value: f.start || "" });
    label.append(f.label, input);
    return label;
  }));
}
async function robot(guild) {
  const back = await ask({ do: "bot", guild });
  if (!back) return;
  services = back.services;
  spots = back.spots;
  const on = !!back.app;
  $("bot-out").hidden = on;
  $("bot-in").hidden = !on;
  options($("plug-id"), services, "", $("plug-id").value);
  fields();
  state("bot", on ? "Connected as " + back.app.name : "Not connected", on);
  $("bot-art").hidden = !on;
  fill("plugs", services.filter((s) => s.on).map((s) => line([s.name, s.says], [button("Remove", { do: "unplug", id: s.id }, "Disconnect " + s.name + " from the bot? Its keys stay as they are.", () => robot())])), "Only your Nyx keys for now.");
  if (!guild) add(services.some((s) => s.on));
  if (!on) return;
  const place = back.place || { roles: [] };
  $("bot-name").textContent = back.app.name;
  $("bot-add").href = "https://discord.com/oauth2/authorize?client_id=" + back.app.id + "&scope=bot+applications.commands&permissions=150528";
  options($("bot-guild"), back.guilds, back.guilds.length ? "" : "Add the bot first", guild || place.guild);
  const channels = back.channels.map((c) => ({ id: c.id, name: "# " + c.name }));
  options($("bot-log"), channels, "No log", place.log);
  options($("bot-stats"), channels, "No stats", place.stats);
  options($("bot-feed"), channels, "No activity", place.feed);
  $("bot-report").checked = back.place ? place.report === true : true;
  $("bot-tells").replaceChildren(...Object.entries(back.news).map(([id, name]) => {
    const label = document.createElement("label");
    label.append(Object.assign(document.createElement("input"), { type: "checkbox", value: id, checked: place.feed ? place.tells.includes(id) : id !== "start" && id !== "open" }), " " + name);
    return label;
  }));
  $("bot-roles").replaceChildren(...(back.roles.length ? back.roles.map((r) => {
    const label = document.createElement("label");
    label.append(Object.assign(document.createElement("input"), { type: "checkbox", value: r.id, checked: place.roles.includes(r.id) }), " " + r.name);
    return label;
  }) : ["Only admins"]));
  $("bot-says").textContent = back.warn || (back.place ? "Ready. Type /panel in your Discord server, or /settings to change how it looks." : back.guilds.length ? "Pick your Discord server and press Save." : "Add the bot to your Discord server, then press Refresh.");
  $("bot-emojis").textContent = back.emojis === 0 ? "The bot uses normal emojis now." : back.emojis + " of " + spots.length + " emojis are animated.";
  if (!guild && !back.place && back.guilds.length) robot(back.guilds[0].id);
}
async function unzip(file) {
  const all = new Uint8Array(await file.arrayBuffer()), view = new DataView(all.buffer);
  let end = all.length - 22;
  while (end >= 0 && view.getUint32(end, true) !== 0x06054b50) end--;
  if (end < 0) throw new Error("That isn't a zip file.");
  const out = [];
  let at = view.getUint32(end + 16, true);
  for (let i = view.getUint16(end + 10, true); i > 0; i--) {
    if (view.getUint32(at, true) !== 0x02014b50) throw new Error("This zip can't be read.");
    const kind = view.getUint16(at + 10, true), size = view.getUint32(at + 20, true), full = view.getUint32(at + 24, true);
    const long = view.getUint16(at + 28, true), start = view.getUint32(at + 42, true);
    const name = new TextDecoder().decode(all.subarray(at + 46, at + 46 + long)).replaceAll("\\\\", "/");
    at += 46 + long + view.getUint16(at + 30, true) + view.getUint16(at + 32, true);
    const type = { gif: "gif", png: "png", webp: "webp", jpg: "jpeg", jpeg: "jpeg" }[name.split(".").pop().toLowerCase()];
    if (!type || name.includes("__MACOSX") || name.split("/").pop()[0] === ".") continue;
    const from = start + 30 + view.getUint16(start + 26, true) + view.getUint16(start + 28, true), part = all.subarray(from, from + size);
    out.push({ name: name.split("/").pop(), type, big: full > 262144, read: async () => {
      if (kind === 0) return part;
      if (kind !== 8) throw new Error(name + " is packed in a way this page can't read.");
      return new Uint8Array(await new Response(new Blob([part]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).arrayBuffer());
    } });
  }
  return out;
}
async function dress(zip) {
  const both = [$("bot-pack"), $("bot-zip").querySelector("button")];
  for (const b of both) b.disabled = true;
  let done = 0;
  const wrong = [], unused = [];
  try {
    const files = await unzip(await zip());
    const exact = (f) => spots.includes(f.name.split(".")[0].toLowerCase());
    files.sort((a, b) => exact(a) - exact(b));
    if (files.length === 0) throw new Error("There are no pictures in this zip.");
    for (const [i, f] of files.entries()) {
      $("bot-emojis").textContent = "Adding " + (i + 1) + " of " + files.length + "...";
      if (f.big) { wrong.push(f.name + " is bigger than 256 KB"); continue; }
      let text = "";
      for (const b of await f.read()) text += String.fromCharCode(b);
      const body = { do: "emoji", name: f.name, image: "data:image/" + f.type + ";base64," + btoa(text) };
      let back = null;
      for (let turn = 0; turn < 4 && !back; turn++) {
        const res = await send(body);
        if (res.status === 429) await new Promise((r) => setTimeout(r, 20000));
        else back = await res.json();
      }
      if (!back || !back.ok) wrong.push(back ? back.message : f.name + " has to wait, try again later");
      else if (back.unused) unused.push(f.name);
      else done++;
    }
    await robot($("bot-guild").value);
    say("Added " + done + "." + (unused.length ? " The bot has no place for: " + unused.join(", ") + "." : "") + (wrong.length ? " Didn't work: " + wrong.join("; ") + "." : ""));
  } catch (problem) {
    await robot($("bot-guild").value);
    say(problem.message);
  }
  for (const b of both) b.disabled = false;
}
$("bot-zip").onsubmit = (e) => { e.preventDefault(); dress(() => $("bot-file").files[0]); };
$("bot-pack").onclick = () => dress(async () => {
  const near = await fetch("/emojis.zip").catch(() => null);
  const res = near && near.ok ? near : await fetch("https://raw.githubusercontent.com/tazasa/nyx-ui/main/server/emojis.zip").catch(() => null);
  if (!res || !res.ok) throw new Error("GitHub didn't send the emojis. Try again in a moment.");
  return res.blob();
});
$("bot-on").onsubmit = async (e) => {
  e.preventDefault();
  const body = { do: "bot-on", token: $("bot-token").value };
  let back = await ask(body);
  if (!back && doubt && (await certain(doubt, "Connect it anyway"))) back = await ask({ ...body, sure: true });
  if (!back) return;
  $("bot-token").value = "";
  robot();
};
$("bot-set").onsubmit = async (e) => {
  e.preventDefault();
  const back = await ask({ do: "bot-set", guild: $("bot-guild").value, log: $("bot-log").value, stats: $("bot-stats").value, feed: $("bot-feed").value, report: $("bot-report").checked, tells: [...$("bot-tells").querySelectorAll("input:checked")].map((x) => x.value), roles: [...$("bot-roles").querySelectorAll("input:checked")].map((x) => x.value) });
  if (!back) return;
  await robot();
  say(back.warn || "Saved. Type /panel in your Discord server, or /settings to change how it looks.");
};
$("plug").onsubmit = async (e) => {
  e.preventDefault();
  const body = { do: "plug", id: $("plug-id").value };
  for (const x of $("plug-fields").querySelectorAll("input")) body[x.name] = x.value;
  if (!(await ask(body))) return;
  await robot();
  say("Connected.");
};
$("plug-id").onchange = fields;
$("bot-guild").onchange = () => robot($("bot-guild").value);
$("bot-again").onclick = () => robot();
$("bot-off").onclick = async () => {
  if ((await certain("Disconnect the bot? Its commands disappear from Discord. Your keys stay.", "Disconnect")) && await ask({ do: "bot-off" })) robot();
};
$("enter").onsubmit = async (e) => {
  e.preventDefault();
  password = $("password").value;
  const go = e.target.querySelector("button");
  go.disabled = true;
  const good = await show();
  go.disabled = false;
  if (!good) return $("password").select();
  $("door").hidden = true;
  $("app").hidden = false;
  turn();
  meet();
  tested();
  earn();
  robot();
};
$("make").onsubmit = async (e) => {
  e.preventDefault();
  const back = await ask({ do: "make", count: Number($("count").value), lasts: $("lasts").value, note: $("about").value });
  if (!back) return;
  $("new").textContent = back.made.join("\\n");
  $("fresh").hidden = false;
  show();
};
$("ad").onsubmit = async (e) => {
  e.preventDefault();
  const back = await ask({ do: "ad", id: $("which-ad").value, link: $("ad-link").value, token: $("ad-token").value, lasts: $("ad-lasts").value });
  if (!back) return;
  $("ad-link").value = $("ad-token").value = "";
  await earn();
  say("Saved.");
};
const moves = ${JSON.stringify(Object.keys(MOVES))};
$("save").onclick = async () => {
  $("save").disabled = true;
  const out = { nyx: "server", tables: {} };
  let fine = true, n = 0;
  for (const table of moves) {
    out.tables[table] = [];
    for (let more = true; more && fine;) {
      const back = await ask({ do: "save", table, from: out.tables[table].length });
      fine = !!back;
      if (!back) break;
      out.tables[table].push(...back.rows);
      n += back.rows.length;
      more = back.more ?? back.rows.length === 500;
      say("Saving, " + n + " so far.");
      await pause();
    }
  }
  $("save").disabled = false;
  if (!fine) return;
  const link = Object.assign(document.createElement("a"), { href: URL.createObjectURL(new Blob([JSON.stringify(out)], { type: "application/json" })), download: "nyx-data-${VERSION}.json" });
  link.click();
  say("Saved " + n + " rows.");
};
$("load").onsubmit = async (e) => {
  e.preventDefault();
  const go = e.target.querySelector("button");
  let file = null, n = 0;
  try {
    file = JSON.parse(await $("load-file").files[0].text());
  } catch {}
  if (!file || file.nyx !== "server" || !file.tables) { say("This file isn't from a Nyx server."); return; }
  go.disabled = true;
  for (const table of moves) {
    const rows = Array.isArray(file.tables[table]) ? file.tables[table] : [], big = table === "pictures", asks = [];
    if (big) for (const [name, type, data] of rows) for (let at = 0; at < data.length; at += 300000) asks.push({ do: "load", table, rows: [[name, type, data.slice(at, at + 300000)]], part: at / 300000, last: at + 300000 >= data.length });
    else for (let i = 0; i < rows.length;) {
      let most = 0, size = 0;
      while (i + most < rows.length && most < 400 && (most === 0 || size + JSON.stringify(rows[i + most]).length < 300000)) size += JSON.stringify(rows[i + most++]).length;
      asks.push({ do: "load", table, rows: rows.slice(i, i + most) });
      i += most;
    }
    let there = false;
    for (const one of asks) {
      if (big && one.part > 0 && there) continue;
      const back = await ask(one);
      if (big && one.part === 0 && back) there = back.added === 0;
      if (!back) { go.disabled = false; return; }
      n += back.added;
      say("Loading, " + n + " so far.");
      await pause();
    }
  }
  go.disabled = false;
  await show();
  say("Loaded " + n + " rows. What was already here stayed as it was.");
};
function renewed(back) {
  $("renew-auto").checked = back.auto;
  $("renew-go").hidden = !back.fresh || !!back.node;
  $("renew-says").textContent = "This server runs version " + back.here + ". " + (back.why || (back.node ? "Version " + back.newest + " is out, but it needs Node " + back.node + ". Pick a newer one in your host's panel first." : back.fresh ? "Version " + back.newest + " is out." : "That's the newest one.")).replace(/\\*\\*/g, "");
}
if ($("renewal")) {
  $("renew-look").onclick = async () => {
    const back = await ask({ do: "desk", what: "renew" });
    if (back) renewed(back);
  };
  $("renew-auto").onchange = async () => {
    const back = await ask({ do: "desk", what: "renew", auto: $("renew-auto").checked });
    if (back) renewed(back);
  };
  $("renew-go").onclick = async () => {
    if (!(await certain("Update this server now? It's gone for about a minute. Your keys, players and settings stay.", "Update"))) return;
    $("renew-go").disabled = true;
    $("renew-says").textContent = "Getting the new version. This page opens again by itself.";
    const back = await ask({ do: "desk", what: "renew", go: true });
    if (!back) { $("renew-go").disabled = false; return $("renew-look").click(); }
    for (let i = 0; i < 60; i++) {
      await new Promise((done) => setTimeout(done, 3000));
      const there = await fetch("/", { cache: "no-store" }).then((b) => b.ok, () => false);
      if (i > 0 && there) return location.reload();
    }
  };
}
$("backup").onclick = async () => {
  const back = await ask({ do: "backup" });
  if (!back) return;
  await copyText(["# Nyx backup list, " + new Date().toISOString().slice(0, 10), ...back.lines].join("\\n"));
  $("backup").textContent = "Copied " + back.lines.length + (back.lines.length === 1 ? " key" : " keys");
};
$("seek").onsubmit = (e) => { e.preventDefault(); meet(); };
$("hunt").onsubmit = (e) => { e.preventDefault(); tested(); };
function gated(back) {
  if (!back.ok) return say(back.message);
  const { rule } = back;
  [$("gate-old").value, $("gate-how").value, $("gate-none").value, $("gate-say").value, $("gate-link").value] = [rule.oldest, rule.tell ? "tell" : "stop", rule.none ? "yes" : "no", rule.say, rule.link];
  $("gate-now").textContent = rule.oldest ? "On from " + rule.oldest : "Off";
  $("gate-warn").textContent = back.alone ? ${JSON.stringify(ALONE)} : "";
  $("gate-warn").hidden = !back.alone;
  $("gate-list").replaceChildren(...back.seen.map((v) => {
    const row = document.createElement("tr");
    for (const text of [v.version || "No version", String(v.n), v.off ? (rule.tell ? "Gets told" : "Stopped") : "Works"]) row.append(Object.assign(document.createElement("td"), { textContent: text }));
    return row;
  }));
}
$("gate").onsubmit = async (e) => {
  e.preventDefault();
  const back = await ask({ do: "version", set: { oldest: $("gate-old").value, tell: $("gate-how").value === "tell", none: $("gate-none").value === "yes", say: $("gate-say").value, link: $("gate-link").value } });
  gated(back);
  if (back.ok) say(back.rule.oldest ? "Saved. Copies older than " + back.rule.oldest + (back.rule.tell ? " get told." : " don't open anymore.") : "Saved. Every copy works.");
};
$("stop").onsubmit = async (e) => {
  e.preventDefault();
  const back = await ask(stop($("target").value));
  if (!back) return;
  if (back.also.length + back.missing.length > 0) say([back.also.length > 0 && "Blocked, also on " + back.also.join(" and ") + ".", ...back.missing].filter(Boolean).join(" "), back.missing.length > 0);
  $("target").value = "";
  meet();
};
$("order").onchange = $("kind").onchange = show;
$("rank").onchange = meet;
$("search").onsubmit = (e) => { e.preventDefault(); show(); };
state("icons", "Ready, no setup needed", true);
addEventListener("hashchange", turn);
$("leave").onclick = () => location.reload();
for (const row of document.querySelectorAll("[data-for]")) {
  const input = $(row.dataset.for), mark = () => { for (const b of row.children) b.classList.toggle("on", b.textContent === input.value.trim()); };
  for (const b of row.children) b.onclick = () => { input.value = b.textContent; mark(); };
  input.addEventListener("input", mark);
  mark();
}
${copying}
</script>`, 200, HOME_STYLE);
}

async function hash(text) {
  const out = new Uint8Array(await crypto.subtle.digest("SHA-256", bytes.encode(text)));
  return Array.from(out, (b) => b.toString(16).padStart(2, "0")).join("");
}

async function same(a, b) {
  const [x, y] = await Promise.all([hash(a), hash(b)]);
  let off = 0;
  for (let i = 0; i < x.length; i++) off |= x.charCodeAt(i) ^ y.charCodeAt(i);
  return off === 0;
}

function parse(text, other) {
  try {
    return JSON.parse(text) ?? other;
  } catch {
    return other;
  }
}

async function quietly(work, other) {
  try {
    return await work();
  } catch (problem) {
    console.error(problem.say || problem);
    return other;
  }
}

function tidy(key) {
  return typeof key === "string" ? key.replace(/\s/g, "").toUpperCase() : "";
}

function newKey() {
  const most = 256 - (256 % LETTERS.length);
  let out = "";
  while (out.length < 20) {
    for (const b of crypto.getRandomValues(new Uint8Array(32))) {
      if (b < most && out.length < 20) out += LETTERS[b % LETTERS.length];
    }
  }
  return KEY_START + "-" + out.match(/.{5}/g).join("-");
}

const addressOf = (request) => {
  const who = request.headers.get("CF-Connecting-IP") || "unknown";
  return who.includes(":") ? who.split(":").slice(0, 4).join(":") : who;
};
// some hosts pass visitors on, and then the address is only what the request says about itself
const isLoose = (request) => ["unknown", "shared"].includes(addressOf(request)) || request.headers.get("Nyx-Loose") === "1";

async function tooFast(request, limit, most, what) {
  const who = what + " " + addressOf(request);
  if (limit) {
    const back = await quietly(() => limit.limit({ key: who }), null);
    if (back) return !back.success;
  }

  const now = Math.floor(Date.now() / 60000);
  if (now !== minute || tries.size > 10000) {
    minute = now;
    tries = new Map();
  }
  tries.set(who, (tries.get(who) || 0) + 1);
  return tries.get(who) > most;
}

// wrong passwords: the first few are free, after that an address has to wait, longer each time.
// Addresses that can be made up share one count, except the ones that signed in before
const GUESSES = 8, LOOSE_GUESSES = 100, LONGEST_WAIT = 900, guesses = new Map(), doors = new Set();
let warned = 0;

function guessers(request) {
  const who = addressOf(request), nobody = ["unknown", "shared"].includes(who);
  return [...(nobody ? [] : [who]), ...(isLoose(request) && (nobody || !doors.has(who)) ? ["loose"] : [])];
}

function hasToWait(request) {
  const now = Date.now() / 1000;
  return Math.max(0, ...guessers(request).map((who) => Math.ceil((guesses.get(who)?.until || 0) - now)));
}

async function guessed(request, password) {
  const now = Date.now() / 1000, sum = password ? await hash(password) : "";
  if (guesses.size > 5000) for (const [who, all] of guesses) if (now - all.last > 3600) guesses.delete(who);
  let first = false;
  for (const who of guessers(request)) {
    let all = guesses.get(who);
    if (!all || now - all.last > 3600) guesses.set(who, (all = { n: 0, last: now, until: 0, tried: new Set() }));
    // a program that keeps sending the same old password isn't guessing
    if (sum && all.tried.has(sum)) continue;
    if (sum && all.tried.size < 200) all.tried.add(sum);
    all.last = now;
    const over = ++all.n - (who === "loose" ? LOOSE_GUESSES : GUESSES);
    if (over < 0) continue;
    all.until = now + (who === "loose" ? 10 : Math.min(LONGEST_WAIT, 60 * 2 ** Math.min(over, 10)));
    first ||= over === 0;
  }
  if (!first || now - warned < 3600) return false;
  warned = now;
  return true;
}

const roughly = (who) => (who.includes(":") ? who.split(":").slice(0, 2).join(":") + ":..." : /^\d+\.\d+\./.test(who) ? who.split(".").slice(0, 2).join(".") + ".x.x" : "an unknown address");

async function tellGuesses(request, db, secret) {
  await prepare(db);
  const bot = await loadBot(db);
  if (bot.app) await alarm(bot, secret, "Somebody types wrong passwords", `Wrong passwords for your server keep coming from ${roughly(addressOf(request))}, so that address has to wait now. Nobody got in. If it wasn't you, a new password is a good idea: Change password in the Nyx app's menu.`);
}

// tells the staff log when the right password comes from somewhere new
async function signedIn(request, db, secret) {
  const who = addressOf(request);
  if (["unknown", "shared"].includes(who) || doors.has(who)) return;
  if (doors.size > 1000) doors.clear();
  doors.add(who);
  guesses.delete(who);
  const row = await db.prepare("SELECT value FROM bot WHERE name = 'doors'").first(), known = parse(row && row.value, {}), mark = (await hash("nyx-door " + who)).slice(0, 24), today = Math.floor(Date.now() / 86400000), fresh = !Object.hasOwn(known, mark);
  if (!fresh && known[mark] === today) return;
  const all = Object.entries({ ...known, [mark]: today }).filter(([, day]) => today - day < 60).sort((a, b) => b[1] - a[1]).slice(0, 30);
  await saveBot(db, "doors", Object.fromEntries(all));
  if (!fresh || !row) return;
  const bot = await loadBot(db);
  await logged(bot, secret, "doors", "Somebody", { spot: "key", did: "signed in to your server from a new address", lines: [`It starts with ${roughly(who)}. If that wasn't you or your staff, change the password in the Nyx app.`] });
}

// one address can't fill the list of players: past this many new ones an hour, they can play but aren't written down
const NEWCOMERS = 60, newcomers = new Map();
function hasRoom(request) {
  if (isLoose(request)) return true;
  const who = addressOf(request), hour = Math.floor(Date.now() / 3600000), all = newcomers.get(who);
  if (newcomers.size > 20000) newcomers.clear();
  newcomers.set(who, all && all.hour === hour ? { hour, n: all.n + 1 } : { hour, n: 1 });
  return newcomers.get(who).n <= NEWCOMERS;
}

async function prepare(db) {
  if (ready) return;
  try {
    const row = await db.prepare("SELECT wait FROM pace WHERE id = 9").first();
    if (row && row.wait === SHAPE) {
      ready = true;
      return;
    }
  } catch {}
  await db.batch([
    db.prepare("CREATE TABLE IF NOT EXISTS keys (hash TEXT PRIMARY KEY, hint TEXT NOT NULL, note TEXT NOT NULL, days INTEGER NOT NULL, made INTEGER NOT NULL, account TEXT, until INTEGER, off INTEGER NOT NULL DEFAULT 0, lasts INTEGER) WITHOUT ROWID"),
    db.prepare("CREATE TABLE IF NOT EXISTS icons (room TEXT NOT NULL, me TEXT NOT NULL, secret TEXT NOT NULL, icon TEXT NOT NULL, seen INTEGER NOT NULL, PRIMARY KEY (room, me)) WITHOUT ROWID"),
    db.prepare("CREATE TABLE IF NOT EXISTS pace (id INTEGER PRIMARY KEY, wait INTEGER NOT NULL)"),
    db.prepare("CREATE TABLE IF NOT EXISTS players (user TEXT PRIMARY KEY, name TEXT NOT NULL, device TEXT NOT NULL, id TEXT NOT NULL, key TEXT, first INTEGER NOT NULL, last INTEGER NOT NULL, runs INTEGER NOT NULL, refused INTEGER NOT NULL) WITHOUT ROWID"),
    db.prepare("CREATE TABLE IF NOT EXISTS devices (hash TEXT PRIMARY KEY, id TEXT NOT NULL UNIQUE) WITHOUT ROWID"),
    db.prepare("CREATE TABLE IF NOT EXISTS blocks (what TEXT PRIMARY KEY, name TEXT NOT NULL, reason TEXT NOT NULL, made INTEGER NOT NULL, until INTEGER) WITHOUT ROWID"),
    db.prepare("CREATE TABLE IF NOT EXISTS trials (device TEXT PRIMARY KEY, began INTEGER NOT NULL, used INTEGER NOT NULL, paid INTEGER NOT NULL, keyed INTEGER) WITHOUT ROWID"),
    db.prepare("CREATE TABLE IF NOT EXISTS ads (id TEXT PRIMARY KEY, link TEXT NOT NULL, token TEXT NOT NULL, lasts INTEGER NOT NULL) WITHOUT ROWID"),
    db.prepare("CREATE TABLE IF NOT EXISTS passes (hash TEXT PRIMARY KEY, made INTEGER NOT NULL) WITHOUT ROWID"),
    db.prepare("CREATE TABLE IF NOT EXISTS holders (hash TEXT NOT NULL, name TEXT NOT NULL COLLATE NOCASE, user TEXT NOT NULL, device TEXT NOT NULL, at TEXT NOT NULL, ref TEXT NOT NULL, first INTEGER NOT NULL, last INTEGER NOT NULL, PRIMARY KEY (hash, name)) WITHOUT ROWID"),
    db.prepare("CREATE TABLE IF NOT EXISTS bot (name TEXT PRIMARY KEY, value TEXT NOT NULL) WITHOUT ROWID"),
    db.prepare("CREATE TABLE IF NOT EXISTS days (day INTEGER PRIMARY KEY, " + COUNTS.map((c) => c + " INTEGER NOT NULL DEFAULT 0").join(", ") + ")"),
    db.prepare("CREATE TABLE IF NOT EXISTS halves (half INTEGER PRIMARY KEY, " + COUNTS.filter((c) => c !== "people").map((c) => c + " INTEGER NOT NULL DEFAULT 0").join(", ") + ", gaps TEXT NOT NULL DEFAULT '{}')"),
    db.prepare("CREATE TABLE IF NOT EXISTS uses (day INTEGER NOT NULL, what TEXT NOT NULL, n INTEGER NOT NULL, PRIMARY KEY (day, what)) WITHOUT ROWID"),
    db.prepare("CREATE TABLE IF NOT EXISTS news (id INTEGER PRIMARY KEY AUTOINCREMENT, at INTEGER NOT NULL, kind TEXT NOT NULL, user TEXT NOT NULL, text TEXT NOT NULL)"),
    db.prepare("CREATE TABLE IF NOT EXISTS tickets (id INTEGER PRIMARY KEY, user TEXT NOT NULL, name TEXT NOT NULL, kind TEXT NOT NULL, state INTEGER NOT NULL, made INTEGER NOT NULL, closed INTEGER NOT NULL, channel TEXT NOT NULL, call TEXT NOT NULL, staff TEXT NOT NULL, body TEXT NOT NULL)"),
    db.prepare("CREATE TABLE IF NOT EXISTS pictures (name TEXT PRIMARY KEY, type TEXT NOT NULL, data TEXT NOT NULL)"),
    db.prepare("CREATE TABLE IF NOT EXISTS posts (id TEXT PRIMARY KEY, made INTEGER NOT NULL, who TEXT NOT NULL, state INTEGER NOT NULL, at INTEGER NOT NULL, channel TEXT NOT NULL, message TEXT NOT NULL, body TEXT NOT NULL) WITHOUT ROWID"),
    db.prepare("CREATE TABLE IF NOT EXISTS errors (id TEXT PRIMARY KEY, place TEXT NOT NULL, what TEXT NOT NULL, text TEXT NOT NULL, more TEXT NOT NULL, first INTEGER NOT NULL, last INTEGER NOT NULL, hits INTEGER NOT NULL, state INTEGER NOT NULL, vers TEXT NOT NULL, apps TEXT NOT NULL, games TEXT NOT NULL, channel TEXT NOT NULL, message TEXT NOT NULL, shown INTEGER NOT NULL, told INTEGER NOT NULL, posted INTEGER NOT NULL, again INTEGER NOT NULL, fixed TEXT NOT NULL, closed INTEGER NOT NULL) WITHOUT ROWID"),
    db.prepare("CREATE TABLE IF NOT EXISTS hurt (id TEXT NOT NULL, user TEXT NOT NULL, at INTEGER NOT NULL, PRIMARY KEY (id, user)) WITHOUT ROWID"),
    db.prepare("CREATE TABLE IF NOT EXISTS club (user TEXT PRIMARY KEY, name TEXT NOT NULL, service TEXT NOT NULL, hash TEXT NOT NULL, key TEXT NOT NULL, role TEXT NOT NULL, until INTEGER NOT NULL, made INTEGER NOT NULL, seen INTEGER NOT NULL, state INTEGER NOT NULL, tries INTEGER NOT NULL, tried INTEGER NOT NULL) WITHOUT ROWID"),
    db.prepare("CREATE TABLE IF NOT EXISTS gifts (id TEXT PRIMARY KEY, made INTEGER NOT NULL, who TEXT NOT NULL, state INTEGER NOT NULL, at INTEGER NOT NULL, ends INTEGER NOT NULL, channel TEXT NOT NULL, message TEXT NOT NULL, body TEXT NOT NULL) WITHOUT ROWID"),
    db.prepare("CREATE TABLE IF NOT EXISTS entries (gift TEXT NOT NULL, user TEXT NOT NULL, name TEXT NOT NULL, at INTEGER NOT NULL, won INTEGER NOT NULL, key TEXT NOT NULL, PRIMARY KEY (gift, user)) WITHOUT ROWID"),
    db.prepare("CREATE TABLE IF NOT EXISTS shared (code TEXT PRIMARY KEY, name TEXT NOT NULL, script TEXT NOT NULL, data TEXT NOT NULL, mark TEXT NOT NULL, user TEXT NOT NULL, made INTEGER NOT NULL, last INTEGER NOT NULL, uses INTEGER NOT NULL) WITHOUT ROWID"),
    db.prepare("CREATE TABLE IF NOT EXISTS scripts (id TEXT PRIMARY KEY, made INTEGER NOT NULL, changed INTEGER NOT NULL, mark TEXT NOT NULL, size INTEGER NOT NULL, loads INTEGER NOT NULL, views INTEGER NOT NULL, last INTEGER NOT NULL, body TEXT NOT NULL) WITHOUT ROWID"),
    db.prepare("CREATE TABLE IF NOT EXISTS code (mark TEXT NOT NULL, part INTEGER NOT NULL, data TEXT NOT NULL, at INTEGER NOT NULL, PRIMARY KEY (mark, part))"),
    db.prepare("CREATE INDEX IF NOT EXISTS shared_user ON shared (user, mark)"),
    db.prepare("CREATE INDEX IF NOT EXISTS club_hash ON club (hash)"),
    db.prepare("CREATE INDEX IF NOT EXISTS players_last ON players (last)"),
  ]);
  await addColumn(db, "keys", "lasts");
  await addColumn(db, "keys", "ad");
  await addColumn(db, "players", "seen");
  await addColumn(db, "players", "app", "TEXT");
  await addColumn(db, "players", "kind");
  await addColumn(db, "players", "game", "TEXT");
  await addColumn(db, "players", "pass", "TEXT");
  await addColumn(db, "players", "job", "TEXT");
  await addColumn(db, "players", "ver", "TEXT");
  await addColumn(db, "blocks", "until");
  await addColumn(db, "blocks", "hit");
  await addColumn(db, "trials", "keyed");
  await db.prepare("INSERT OR REPLACE INTO pace (id, wait) VALUES (9, ?)").bind(SHAPE).run();
  ready = true;
}

// Cloudflare's free database may read 5 million rows a day, and counting reads every single one. So what a big server counted is kept,
// longer the bigger it is, and "most" is how many rows a day one of these may read. A host of your own has no such limit and always counts
const counted = new WeakMap();
async function countOnce(db, name, most, make, inside = false) {
  if (gate) return (await make()).value;
  const now = Math.floor(Date.now() / 1000), here = counted.get(db) || new Map();
  counted.set(db, here);
  const old = inside ? here.get(name) : parse(((await quietly(() => db.prepare("SELECT value FROM bot WHERE name = ?").bind("count:" + name).first(), null)) || {}).value, null);
  if (old && old.until > now && old.until - now <= DAY) return old.value;
  const { value, rows } = await make(), until = now + (rows < 500 ? 0 : Math.min(DAY, Math.round((rows * DAY) / most)));
  for (const [k, v] of here) if (v.until <= now) here.delete(k);
  if (until > now) await (inside ? here.set(name, { until, value }) : quietly(() => saveBot(db, "count:" + name, { until, value })));
  return value;
}
const recount = (db, name) => (gate ? null : quietly(() => db.prepare("DELETE FROM bot WHERE name = ?").bind("count:" + name).run()));

// everybody of the last 30 days, and how many of them came this week
const everyone = async (db) => {
  const { at, ...all } = await countOnce(db, "players", 400000, async () => {
    const at = Math.floor(Date.now() / 1000), value = await db.prepare("SELECT COUNT(*) AS everyone, COALESCE(SUM(last >= ?1), 0) AS week, COALESCE(SUM(first >= ?1), 0) AS fresh FROM players WHERE first < ?2").bind(at - 7 * DAY, at).first();
    return { value: { ...value, at }, rows: value.everyone };
  }), n = await newSince(db, at);
  return { everyone: all.everyone + n, week: all.week + n, fresh: all.fresh + n };
};
// who came for the first time since the last count, so new people show up right away
const newSince = async (db, at) => (await db.prepare("SELECT COUNT(*) AS n FROM players WHERE last >= ?1 AND first >= ?1").bind(at).first()).n;
// who is playing right now and who was here today. Nobody plays longer than three days without starting again, so older rows aren't read
const PLAYS = 3 * DAY;
const around = async (db, zone = "") => {
  const { at, late, ...all } = await nearby(db), place = zone || (await homeZone(db)), start = startOf(place, dayIn(place, Math.floor(Date.now() / 1000)));
  return { ...all, today: late.reduce((sum, r) => sum + (r.half >= halfOf(start) ? r.n : 0), 0) + (await newSince(db, Math.max(at, start))) };
};
const nearby = (db) => countOnce(db, "around", 1500000, async () => {
  const now = Math.floor(Date.now() / 1000), since = await liveSince(db), [sum, late, some] = await db.batch([
    db.prepare("SELECT COUNT(*) AS near, COALESCE(SUM(COALESCE(seen, 0) >= ?1), 0) AS live FROM players WHERE last >= ?2").bind(since, now - PLAYS),
    db.prepare("SELECT last / 1800 AS half, COUNT(*) AS n FROM players WHERE last >= ? AND first < ? GROUP BY 1").bind(now - DAY - 3600, now),
    db.prepare("SELECT user, name, job FROM players WHERE last >= ?1 AND seen >= ?2 ORDER BY name LIMIT 50").bind(now - PLAYS, since),
  ]), { near, live } = sum.results[0];
  return { value: { late: late.results, live, some: some.results, at: now }, rows: near * 3 };
});
const keysNow = (db) => countOnce(db, "keys", 400000, async () => {
  const value = await db.prepare("SELECT COUNT(*) AS n, COALESCE(SUM(off = 0 AND account IS NOT NULL AND (until IS NULL OR until > ?)), 0) AS live FROM keys").bind(Math.floor(Date.now() / 1000)).first();
  return { value, rows: value.n };
});
const trialsNow = (db) => countOnce(db, "trials", 400000, async () => {
  const { n, rows } = await db.prepare("SELECT COUNT(*) AS rows, COALESCE(SUM(began > 0), 0) AS n FROM trials").first();
  return { value: { n }, rows };
});

async function addColumn(db, table, column, type = "INTEGER") {
  try {
    await db.prepare(`SELECT ${column} FROM ${table} LIMIT 1`).first();
    return;
  } catch {}
  try {
    await db.prepare(`ALTER TABLE ${table} ADD COLUMN ${column} ${type}`).run();
  } catch (problem) {
    if (!/duplicate column/i.test(String(problem))) throw problem;
  }
}

function shortId(device, turn) {
  let out = "";
  for (let i = 0; i < 8; i++) out += LETTERS[parseInt(device.substr((turn * 8 + i) * 2, 2), 16) % LETTERS.length];
  return out.slice(0, 4) + "-" + out.slice(4);
}

async function deviceId(db, device) {
  const find = () => db.prepare("SELECT id FROM devices WHERE hash = ?").bind(device).first();
  let row = await find();
  for (let turn = 0; !row && turn < 40; turn++) {
    const from = turn < 4 ? device : await hash(device + turn);
    await db.prepare("INSERT OR IGNORE INTO devices (hash, id) VALUES (?, ?)").bind(device, shortId(from, turn % 4)).run();
    row = await find();
  }
  return row ? row.id : shortId(device, 0);
}

function visitor(ask) {
  const user = String(ask.user);
  if (!/^[1-9]\d{0,15}$/.test(user)) return null;
  const known = typeof ask.device === "string" && /^[0-9a-f]{64}$/.test(ask.device);
  const name = typeof ask.name === "string" && /^\w{1,30}$/.test(ask.name) ? ask.name : "";
  return { user, name, device: known ? ask.device : null };
}

async function blocked(db, who) {
  const now = Math.floor(Date.now() / 1000);
  const row = await db.prepare("SELECT what, reason, until FROM blocks WHERE what IN (?, ?) AND (until IS NULL OR until > ?) ORDER BY until IS NULL DESC, until DESC LIMIT 1").bind("u" + who.user, "d" + who.device, now).first();
  if (!row) return null;
  await quietly(async () => {
    const hit = await db.prepare("UPDATE blocks SET hit = ? WHERE what = ? AND (hit IS NULL OR hit < ?)").bind(now, row.what, now - 3600).run();
    if (hit.meta.changes === 0) return;
    await count(db, { blocked: 1 }).run();
    await note(db, "blocked", who.user, who.name);
  });
  return { ok: false, blocked: true, message: row.reason || BLOCKED, reason: row.reason || NO_REASON, left: row.until === null ? 0 : row.until - now, id: who.device ? await quietly(() => deviceId(db, who.device), shortId(who.device, 0)) : undefined };
}

// which versions of the script still work
const readVersion = (v) => {
  const text = label(typeof v === "number" ? String(v) : v, 24);
  return /\d/.test(text) ? text : "";
};
function older(a, b) {
  const [x, y] = [a, b].map((v) => (v.match(/\d+/g) || []).slice(0, 6).map(Number));
  for (let i = 0; i < 6; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) < (y[i] || 0);
  return false;
}
const RELEASE = { oldest: "", tell: false, none: true, say: "", link: "" }, OUTDATED = "This version of the script doesn't work anymore. Get the newest one to go on.";
const readRelease = (text) => ({ ...RELEASE, ...parse(text, {}) });

async function outdated(db, version) {
  const row = await db.prepare("SELECT value FROM bot WHERE name = 'release'").first(), rule = readRelease(row && row.value), mine = readVersion(version);
  if (!rule.oldest || (mine ? !older(mine, rule.oldest) : !rule.none)) return null;
  return { tell: rule.tell, oldest: rule.oldest, message: rule.say || OUTDATED, plain: !rule.say, link: rule.link };
}

const turnedAway = ({ oldest, message, plain, link }) => ({ ok: false, blocked: true, old: true, oldest, message, reason: message, plain, link });

async function setRelease(db, ask) {
  const text = (v, most) => (typeof v === "string" ? v.trim().slice(0, most) : ""), oldest = readVersion(ask.oldest), typed = text(String(ask.oldest ?? ""), 40), link = text(ask.link, 200);
  if (typed && !oldest) throw trouble("A version needs a number in it, like 1.5.");
  if (link && !/^https?:\/\/[^\s"<>]+$/.test(link)) throw trouble("The link has to start with https://.");
  const rule = { oldest, tell: ask.tell === true, none: ask.none !== false, say: text(ask.say, 200), link };
  await saveBot(db, "release", rule);
  return rule;
}

async function versions(db) {
  const now = Math.floor(Date.now() / 1000), [rows, row] = await db.batch([
    db.prepare("SELECT COALESCE(ver, '') AS version, COUNT(*) AS n, MAX(last) AS last FROM players WHERE last > ? AND runs > 0 GROUP BY ver ORDER BY n DESC LIMIT 40").bind(now - 7 * DAY),
    db.prepare("SELECT value FROM bot WHERE name = 'release'"),
  ]), rule = readRelease(row.results[0] && row.results[0].value), off = (v) => !!rule.oldest && (v ? older(v, rule.oldest) : rule.none);
  const seen = rows.results.map((v) => ({ ...v, off: off(v.version) })).sort((a, b) => (!a.version - !b.version) || (older(a.version, b.version) ? 1 : older(b.version, a.version) ? -1 : 0));
  return { rule, seen, alone: !!rule.oldest && !seen.some((v) => v.version && !v.off) };
}

function remember(db, who, came, key, pass, room) {
  return who.device ? quietly(() => record(db, who, came, key, pass, room), shortId(who.device, 0)) : undefined;
}

// the game's own ID of the server somebody is in
const readJob = (job) => (typeof job === "string" && /^[\w-]{8,60}$/.test(job) ? job : "");

function readPass(from) {
  if (!from || typeof from !== "object" || !["trial", "key", "free", "none"].includes(from.kind)) return null;
  const left = Number(from.left), until = from.life === true ? 0 : left > 0 && left < LONGEST * 2 ? Math.floor(Date.now() / 1000 + left) : null;
  return JSON.stringify({ k: from.kind, until, plan: label(from.plan, 40), at: label(from.service, 30) });
}

async function record(db, who, came, key, pass = null, room = () => true) {
  const now = Math.floor(Date.now() / 1000);
  const old = await db.prepare("SELECT last, runs, refused FROM players WHERE user = ?").bind(who.user).first();
  if (!old && !room()) return shortId(who.device, 0);
  const id = await deviceId(db, who.device);
  // how many half hours ago somebody was here before says for every time zone if they are new on that day
  const here = came && (!old || old.runs === 0), gap = !came ? 0 : here ? FAR : Math.min(FAR, Math.max(0, Math.floor(now / HALF) - Math.floor(old.last / HALF)));
  await db.batch([db.prepare(
    `INSERT INTO players (user, name, device, id, key, first, last, runs, refused, job, ver, pass) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?6, ?7, ?8, NULLIF(?10, ''), ?11, CASE WHEN ?7 = 0 THEN NULL WHEN ?9 IS NOT NULL THEN ?9 WHEN EXISTS (SELECT 1 FROM trials WHERE device = ?3 AND began > 0 AND COALESCE(keyed, 0) = 0) THEN '{"k":"trial"}' END) ON CONFLICT (user) DO UPDATE SET name = excluded.name, device = excluded.device, id = excluded.id, key = COALESCE(excluded.key, players.key), last = excluded.last, runs = players.runs + excluded.runs, refused = players.refused + excluded.refused, job = CASE WHEN ?10 IS NULL THEN players.job ELSE excluded.job END, ver = COALESCE(excluded.ver, CASE WHEN ?10 IS NULL THEN players.ver END), pass = CASE WHEN excluded.runs > 0 THEN excluded.pass ELSE players.pass END`
  ).bind(who.user, who.name, who.device, id, key, now, came ? 1 : 0, came ? 0 : 1, pass, who.job ?? null, who.ver || null), count(db, came ? { runs: 1, fresh: here ? 1 : 0 } : { refused: 1 }, gap)]);
  if (came) await note(db, here && (await feed(db)).tells?.includes("new") ? "new" : "start", who.user);
  else if (((old ? old.refused : 0) + 1) % 5 === 0) await note(db, "wrong", who.user, String(old.refused + 1));
  await tidyDaily(db, now);
  return id;
}

// it reads whole lists, so once a day is enough
async function tidyDaily(db, now) {
  const today = Math.floor(now / DAY);
  if (tidied === today) return;
  tidied = today;
  const turn = await db.prepare("INSERT INTO pace (id, wait) VALUES (2, ?) ON CONFLICT (id) DO UPDATE SET wait = excluded.wait WHERE wait < excluded.wait").bind(today).run();
  if (turn.meta.changes > 0) {
    await db.batch(tidyUp(db, now));
    await quietly(() => fold(db, now));
  }
}

function tidyUp(db, now) {
  return [
    db.prepare("DELETE FROM players WHERE last < ?").bind(now - KEEP_DAYS * DAY),
    db.prepare("DELETE FROM blocks WHERE until <= ?").bind(now),
    db.prepare("DELETE FROM holders WHERE last < ?").bind(now - KEEP_DAYS * DAY),
    db.prepare("DELETE FROM days WHERE day < ?").bind(Math.floor(now / DAY) - STATS_DAYS),
    db.prepare("DELETE FROM uses WHERE day < ?").bind(Math.floor(now / DAY) - 60),
    db.prepare("DELETE FROM news WHERE at < ?").bind(now - DAY),
    db.prepare("DELETE FROM errors WHERE last < ?").bind(now - KEEP_DAYS * DAY),
    db.prepare("DELETE FROM hurt WHERE id NOT IN (SELECT id FROM errors)"),
    db.prepare("DELETE FROM club WHERE (state = 0 AND tried < ?1 - 86400) OR (state = 2 AND seen < ?1 - 7776000)").bind(now),
    db.prepare("DELETE FROM gifts WHERE (state = 0 AND made < ?1 - 86400) OR (state = 2 AND ends < ?1 - 5184000)").bind(now),
    db.prepare("DELETE FROM entries WHERE gift NOT IN (SELECT id FROM gifts)"),
    db.prepare("DELETE FROM shared WHERE EXISTS (SELECT 1 FROM (SELECT COALESCE((SELECT json_extract(value, '$.days') FROM bot WHERE name = 'share'), ?2) AS days) WHERE days > 0 AND shared.last < ?1 - days * 86400)").bind(now, SHARE.days),
    db.prepare("DELETE FROM code WHERE at < ? AND mark NOT IN (SELECT mark FROM scripts)").bind(now - DAY),
    db.prepare("DELETE FROM shared WHERE code IN (SELECT code FROM shared ORDER BY last DESC LIMIT -1 OFFSET ?)").bind(SHARE_ALL),
    db.prepare("DELETE FROM devices WHERE hash NOT IN (SELECT device FROM players) AND 'd' || hash NOT IN (SELECT what FROM blocks) AND hash NOT IN (SELECT device FROM trials)"),
  ];
}

async function visit(db, ask, room) {
  const who = visitor(ask);
  if (!who || !who.device) return answer({ ok: false, message: "Bad request." }, 400);
  if (ask.still === true) return still(db, who, ask);
  const stop = await blocked(db, who);
  if (stop) return answer(stop);
  const old = await quietly(() => outdated(db, ask.version), null);
  if (old && !old.tell) return answer(turnedAway(old));
  const news = old ? { outdated: old } : {};
  if (ask.look === true) {
    await quietly(() => note(db, "open", who.user, who.name));
    return answer({ ok: true, look: true, ...news });
  }
  who.ver = readVersion(ask.version);
  who.job = readJob(ask.job);
  return answer({ ok: true, id: await remember(db, who, true, null, readPass(ask.access), room), ...news, ...(await quietly(() => menuFor(db, ask), {})) });
}

async function trial(db, ask) {
  const who = visitor(ask);
  if (!who || !who.device) return answer({ ok: false, message: "Bad request." }, 400);
  const stop = await blocked(db, who);
  if (stop) return answer(stop);
  const now = Math.floor(Date.now() / 1000);
  const find = () => db.prepare("SELECT began, used, paid, keyed FROM trials WHERE device = ?").bind(who.device).first();
  let row = await find();
  if (ask.keyed === true && !row?.keyed) {
    await db.prepare("INSERT INTO trials (device, began, used, paid, keyed) VALUES (?, 0, 0, 0, 1) ON CONFLICT (device) DO UPDATE SET keyed = 1").bind(who.device).run();
    if (!row) await deviceId(db, who.device);
    row = await find();
  }
  if (!row?.began && ask.start === true && (!row?.keyed || ask.after === true)) {
    await db.prepare("INSERT INTO trials (device, began, used, paid) VALUES (?, ?, 0, ?) ON CONFLICT (device) DO UPDATE SET began = excluded.began, paid = excluded.paid WHERE began = 0").bind(who.device, now, now).run();
    await quietly(async () => {
      await count(db, { trials: 1 }).run();
      await note(db, "trial", who.user, who.name);
      if (!row) await deviceId(db, who.device);
    });
    row = await find();
  }
  const keyed = Boolean(row?.keyed);
  if (!row?.began) return answer({ ok: true, started: false, keyed });
  const rest = Number.isInteger(ask.total) ? ask.total - row.used : 0;
  const slice = Number.isInteger(ask.slice) ? Math.min(ask.slice, rest, 3600) : 0;
  if (slice > 0 && row.paid <= now) {
    await db.prepare("UPDATE trials SET used = used + ?, paid = ? WHERE device = ? AND paid <= ?").bind(slice, now + slice, who.device, now).run();
    row = await find();
  }
  return answer({ ok: true, started: true, keyed, age: Math.max(0, now - row.began), used: row.used, paid: Math.max(0, row.paid - now) });
}

async function check(db, ask, room) {
  const who = visitor(ask);
  if (!who) return answer({ ok: false, message: "Your Roblox account is missing." }, 400);
  const stop = await blocked(db, who);
  if (stop) return answer(stop);
  const key = tidy(ask.key);
  if (ask.still === true) {
    const { first, ...back } = await judge(db, key, who.user, false);
    return answer({ ...back, look: true, wait: await quietly(() => checkPace(db, ask.every), ONLINE_EVERY) });
  }
  const old = await quietly(() => outdated(db, ask.version), null);
  if (old && !old.tell) return answer(turnedAway(old));
  who.ver = readVersion(ask.version);
  const { first, ...back } = await judge(db, key, who.user);
  if (first) {
    await quietly(async () => {
      await count(db, { keyed: 1 }).run();
      await note(db, "key", who.user, key.slice(0, KEY_START.length + 6));
    });
  }
  return answer({ ...back, id: await remember(db, who, back.ok, back.ok ? key.slice(0, KEY_START.length + 6) : null, back.ok ? JSON.stringify({ k: "key", until: back.until ?? 0, plan: "", at: back.from || "Nyx" }) : null, room) });
}

// scripts that keep checking a key ask less often when there are many of them; every tenth question is counted, as a part of a person
async function checkPace(db, every) {
  const now = Math.floor(Date.now() / 1000), row = Object.fromEntries((await db.prepare("SELECT id, wait FROM pace WHERE id IN (11, 13)").all()).results.map((r) => [r.id, r.wait]));
  if (Math.random() < 0.1) {
    const part = Math.round(Math.min(1800, Math.max(60, Number(every) || ONLINE_EVERY)) / 1.8);
    await db.prepare("INSERT INTO pace (id, wait) VALUES (11, ?1) ON CONFLICT (id) DO UPDATE SET wait = wait + ?1").bind(part).run();
    if (await claim(db, 12, now, 1800)) {
      const people = (row[11] || 0) / 100;
      await db.batch([db.prepare("INSERT OR REPLACE INTO pace (id, wait) VALUES (15, ?)").bind(Math.round(people)), db.prepare("INSERT OR REPLACE INTO pace (id, wait) VALUES (13, ?)").bind(Math.round(Math.min(1800, Math.max(60, people * DAY / CHECKS_PER_DAY)))), db.prepare("INSERT OR REPLACE INTO pace (id, wait) VALUES (11, 0)")]);
    }
  }
  return row[13] || 60;
}

// a key's real time, also for keys of the connected services: scripts ask at the start and every few minutes, so time that was added shows up
const clocks = new Map();
const OURS = ["nyx", "linkvertise", "lootlabs"];
async function clock(request, db, ask, secret) {
  const who = visitor(ask), key = typeof ask.key === "string" ? ask.key.trim() : "";
  if (!who || key.length < 4 || key.length > 200) return answer({ ok: false, message: "Bad request." }, 400);
  const pace = await quietly(() => checkPace(db, ask.every), 60), now = Math.floor(Date.now() / 1000);
  const say = (found, wait = pace) => answer({ ok: true, found: !!found, ...(found || {}), wait });
  const name = typeof ask.service === "string" ? ask.service.toLowerCase().replace(/[^a-z]/g, "") : "", known = Object.hasOwn(SERVICES, name);
  if (OURS.includes(name) || !known) {
    const row = await db.prepare(`SELECT account, until, ${LENGTH} AS lasts FROM keys WHERE hash = ?`).bind(await hash(tidy(key))).first();
    if (row && row.account !== null && row.account !== who.user) return say(null);
    if (row) return say(ourTime(row));
    if (OURS.includes(name)) return say(null);
  }
  const bot = await loadBot(db), among = plugged(bot).filter((id) => id !== "nyx" && (!known || id === name));
  if (among.length === 0) return answer({ ok: true, found: false, off: true, wait: 1800 });
  const row = await db.prepare("SELECT wait FROM pace WHERE id = 15").first(), wait = Math.max(pace, Math.min(3600, Math.ceil(((row && row.wait) || 0) * 150 / LOOKS_PER_MINUTE)));
  for (const id of among) {
    const { k, busy } = await lookUp(request, db, secret, id, key, LOOK_KEPT, bot);
    if (busy) return answer({ ok: true, found: false, busy: true, wait: busy });
    if (!k) continue;
    if (ask.who !== false) await quietly(() => learn(db, id, [{ key, name: who.name, user: who.user, device: who.device, ref: k.id }]));
    const found = theirTime(id, k);
    return say(found, found.until === null && !found.forever ? 60 : wait);
  }
  return say(null, wait);
}

const ourTime = (row) => ({ until: row.until, since: row.until !== null && row.lasts > 0 ? row.until - row.lasts : null, forever: row.until === null && !(row.lasts > 0), service: "Nyx" });
function theirTime(id, k) {
  const until = Number.isFinite(k.until) && k.until > 0 ? k.until : null;
  return { until, since: until !== null && k.since && k.since < until ? k.since : null, forever: until === null && k.left === "Lifetime", service: SERVICES[id].name };
}

// what a connected service says about a key, kept for a moment, because many scripts ask about the same few. A change made here counts at once
async function lookUp(request, db, secret, id, key, kept, bot) {
  const spot = id + "|" + key, old = clocks.get(spot), now = Date.now();
  if (old && now >= old.at && now - old.at < kept * 1000 && !(old.k && old.k.until && old.k.until * 1000 <= now)) {
    const touch = old.k ? await touched(db, id, old.k.id) : 0;
    if (touch < old.at) return { k: old.k, touch };
  }
  if (!(await myTurn(db))) return { busy: 60 + Math.floor(Math.random() * 90) };
  try {
    const api = await opened(db, request, bot || (await loadBot(db)), secret, id, true), back = await (api.exact || api.get)(key), k = back && back.title === key ? back : null;
    if (clocks.size > 2000) clocks.clear();
    clocks.set(spot, { at: now, k });
    return { k, touch: k ? await touched(db, id, k.id) : 0 };
  } catch (problem) {
    if (!problem.say) console.error(problem);
    return { busy: 300 };
  }
}

// when a key of a connected service was changed from here. The row's number comes from the key's id, so the id itself isn't written down
const touchRow = async (id, key) => 1000 + parseInt((await holder(id, String(key))).slice(0, 12), 16);
async function touched(db, id, key) {
  const row = await db.prepare("SELECT wait FROM pace WHERE id = ?").bind(await touchRow(id, key)).first();
  return row ? row.wait : 0;
}
const CHANGES = ["off", "on", "more", "edit", "ban", "premium", "free", "remove"];
function noticed(db, id, api) {
  const out = { ...api };
  for (const what of CHANGES.filter((x) => typeof api[x] === "function")) out[what] = async (key, ...rest) => {
    const back = await api[what](key, ...rest);
    await quietly(async () => db.batch([
      db.prepare("INSERT INTO pace (id, wait) VALUES (?1, ?2) ON CONFLICT (id) DO UPDATE SET wait = excluded.wait").bind(await touchRow(id, key), Date.now()),
      db.prepare("DELETE FROM pace WHERE id >= 1000 AND wait < ?").bind(Date.now() - DAY * 1000),
    ]));
    return back;
  };
  return out;
}

// how long it takes until everyone who plays has it, going by how often scripts may ask right now
async function howSoon(db) {
  const row = await quietly(() => db.prepare("SELECT wait FROM pace WHERE id = 26").first(), null), wait = row ? row.wait : 60;
  return wait <= 40 ? "within a few seconds" : wait <= 90 ? "within about a minute" : `within about ${Math.ceil(wait / 60)} minutes`;
}

// did anything change? Running scripts ask this every few seconds. It only looks, and answers with a short mark for each thing: a new mark means something is different (POST /live)
const mark = async (...facts) => (await hash("live|" + JSON.stringify(facts))).slice(0, 12);
async function live(request, db, ask, secret) {
  const who = visitor(ask);
  if (!who) return answer({ ok: false, message: "Bad request." }, 400);
  const { wait, people } = await quietly(() => livePace(db, ask.every), { wait: 60, people: 100 });
  if (ask.stops === true) {
    const stop = await blocked(db, who);
    if (stop) return answer({ ...stop, wait });
  }
  const [key, trial, menu] = await Promise.all([
    typeof ask.key === "string" ? quietly(() => liveKey(request, db, who, ask, secret, people), null) : null,
    ask.trial === true && who.device ? quietly(async () => {
      const row = await db.prepare("SELECT began, keyed FROM trials WHERE device = ?").bind(who.device).first();
      return mark(row ? [row.began, row.keyed ? 1 : 0] : null);
    }, null) : null,
    ask.menu === true ? quietly(async () => {
      const all = await menuNow(db), now = Math.floor(Date.now() / 1000), version = readVersion(ask.version);
      return mark(all.notes.filter((n) => noteOn(n, now) && (!n.below || (!!version && older(version, n.below)))).map((n) => n.id), Object.entries(all.offs).filter(([, off]) => offNow(off, now, version)).map(([name, off]) => [name, off.why]));
    }, null) : null,
  ]);
  const idle = !key && !trial && !menu && ask.stops !== true;
  return answer({ ok: true, ...(key || {}), ...(trial ? { trial } : {}), ...(menu ? { menu } : {}), wait: idle ? 1800 : wait });
}

async function liveKey(request, db, who, ask, secret, people) {
  const key = ask.key.trim(), name = typeof ask.service === "string" ? ask.service.toLowerCase().replace(/[^a-z]/g, "") : "", known = Object.hasOwn(SERVICES, name);
  if (key.length < 4 || key.length > 200) return null;
  if (OURS.includes(name) || !known) {
    const row = await db.prepare(`SELECT account, until, off, ad, ${LENGTH} AS lasts FROM keys WHERE hash = ?`).bind(await hash(tidy(key))).first();
    if (row) return { key: await mark("nyx", row.account, row.until, row.off, row.ad, row.lasts), ...(row.account === null || row.account === who.user ? ourTime(row) : {}) };
    if (OURS.includes(name)) return { key: await mark("gone") };
  }
  const near = known && clocks.has(name + "|" + key), bot = near ? null : await loadBot(db), among = near ? [name] : plugged(bot).filter((id) => id !== "nyx" && (!known || id === name));
  if (among.length === 0) return null;
  // every lookup is one question to the service, so with more people they're kept longer
  const kept = Math.max(LOOK_KEPT, Math.ceil((people * 75) / LOOKS_PER_MINUTE));
  for (const id of among) {
    const { k, busy, touch } = await lookUp(request, db, secret, id, key, kept, bot);
    if (busy) return null;
    if (!k) continue;
    const found = theirTime(id, k);
    return { key: await mark(id, found.until, found.forever, !!k.off, !!k.premium, touch), ...found };
  }
  return { key: await mark("gone") };
}

// how often scripts may ask: some of the questions are counted, each for as many seconds as that script waits, and that makes the number of people
async function livePace(db, every) {
  const now = Math.floor(Date.now() / 1000), oneIn = gate ? 20 : 5, least = gate ? 5 : 15;
  const waitFor = (people) => Math.min(1800, Math.max(least, Math.ceil((people * DAY) / LIVE_PER_DAY)));
  const row = Object.fromEntries((await db.prepare("SELECT id, wait FROM pace WHERE id IN (3, 24, 25, 26)").all()).results.map((r) => [r.id, r.wait]));
  const set = (people, wait, sum) => db.batch([[25, Math.round(people)], [26, wait], ...(sum === undefined ? [] : [[23, sum]])].map((x) => db.prepare("INSERT OR REPLACE INTO pace (id, wait) VALUES (?, ?)").bind(...x)));
  if (row[24] === undefined || now - row[24] > DAY) {
    // nothing known yet, and a big script can bring everybody at once
    const people = ((row[3] || 0) * ONLINE_PER_DAY) / DAY, wait = Math.max(gate ? 15 : 60, waitFor(people));
    if (await claim(db, 24, now, LIVE_WINDOW)) await set(people, wait, 0);
    return { people, wait };
  }
  let people = row[25] || 0, wait = row[26] || 60;
  if (Math.random() * oneIn < 1) {
    const part = Math.round(Math.min(1800, Math.max(5, Number(every) || 15))) * oneIn;
    const { wait: sum } = await db.prepare("INSERT INTO pace (id, wait) VALUES (23, ?1) ON CONFLICT (id) DO UPDATE SET wait = wait + ?1 RETURNING wait").bind(part).first();
    const sure = sum / LIVE_WINDOW;
    if (now >= row[24] && (await claim(db, 24, now, LIVE_WINDOW))) {
      people = sum / Math.max(LIVE_WINDOW, now - row[24] + LIVE_WINDOW);
      wait = waitFor(people);
      await set(people, wait, 0);
    } else if (waitFor(sure) > wait) {
      people = sure;
      wait = waitFor(sure);
      await set(people, wait);
    }
  }
  return { people, wait };
}

// why somebody is banned, for scripts whose key service only says that they are (POST /reason)
const OFF_WORDS = "Turned off on Discord";
async function whyBanned(request, db, ask, secret) {
  const who = visitor(ask), key = typeof ask.key === "string" && ask.key.trim().length >= 4 && ask.key.length <= 200 ? ask.key.trim() : "";
  if (!who) return answer({ ok: false, message: "Bad request." }, 400);
  const now = Math.floor(Date.now() / 1000), say = (reason, until) => answer({ ok: true, found: true, reason: [NO_REASON, OFF_WORDS].includes(reason) ? "" : String(reason || "").trim().slice(0, 200), left: until === null ? 0 : Math.max(1, until - now) });
  const row = await db.prepare("SELECT reason, until FROM blocks WHERE what IN (?, ?) AND (until IS NULL OR until > ?) ORDER BY reason = '', until IS NULL DESC, until DESC LIMIT 1").bind("u" + who.user, "d" + who.device, now).first();
  if (row && row.reason) return say(row.reason, row.until);
  const name = typeof ask.service === "string" ? ask.service.toLowerCase().replace(/[^a-z]/g, "") : "", bot = await loadBot(db);
  for (const id of plugged(bot).filter((x) => x !== "nyx" && (!Object.hasOwn(SERVICES, name) || x === name))) {
    try {
      const api = await opened(db, request, bot, secret, id, true);
      if (!api.why) continue;
      if (!(await myTurn(db))) return answer({ ok: true, found: false, busy: true });
      const back = await api.why({ key, ...who });
      if (back) return say(back.reason, back.until);
    } catch (problem) {
      if (!problem.say) console.error(problem);
      return answer({ ok: true, found: false, busy: true });
    }
  }
  return row ? say("", row.until) : answer({ ok: true, found: false });
}

// Junkie allows 60 questions a minute, and the bot needs some of them too
async function myTurn(db) {
  const minute = Math.floor(Date.now() / 60000) * 1000;
  const row = await db.prepare("INSERT INTO pace (id, wait) VALUES (14, ?1 + 1) ON CONFLICT (id) DO UPDATE SET wait = CASE WHEN wait >= ?1 AND wait < ?1 + 1000 THEN MIN(wait + 1, ?1 + 999) ELSE ?1 + 1 END RETURNING wait").bind(minute).first();
  return !row || row.wait - minute <= LOOKS_PER_MINUTE;
}

// who uses a key of another service. The key itself is only kept scrambled
const holder = (id, key) => hash(id + "|" + key);
const spots = (list) => list.map(() => "?").join(", ");
async function learn(db, id, folk) {
  const now = Math.floor(Date.now() / 1000), some = new Map();
  for (const f of folk) if (f.key && /^\w{1,30}$/.test(f.name || "") && some.size < 60) some.set(f.key + "|" + f.name.toLowerCase(), { ...f, hash: await holder(id, f.key) });
  const list = [...some.values()];
  if (list.length === 0) return;
  const hashes = [...new Set(list.map((f) => f.hash))], { results } = await db.prepare(`SELECT hash, name, user, last FROM holders WHERE hash IN (${spots(hashes)})`).bind(...hashes).all();
  const fresh = list.filter((f) => !results.some((r) => r.hash === f.hash && r.name.toLowerCase() === f.name.toLowerCase() && r.last > now - 6 * 3600 && (!f.user || r.user === f.user)));
  if (fresh.length > 0) await db.batch(fresh.map((f) => db.prepare("INSERT INTO holders (hash, name, user, device, at, ref, first, last) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?7) ON CONFLICT (hash, name) DO UPDATE SET user = COALESCE(NULLIF(excluded.user, ''), user), device = COALESCE(NULLIF(excluded.device, ''), device), ref = COALESCE(NULLIF(excluded.ref, ''), ref), last = excluded.last").bind(f.hash, f.name, f.user || "", f.device || "", id, f.ref && f.ref !== f.key ? f.ref : "", now)));
}

async function named(db, id, api, keys) {
  const some = keys.filter(Boolean).slice(0, 60);
  if (some.length === 0) return keys;
  return quietly(async () => {
    if (id === "nyx") {
      const users = [...new Set(some.map((k) => k.account).filter(Boolean))];
      if (users.length === 0) return keys;
      const { results } = await db.prepare(`SELECT user, name FROM players WHERE name <> '' AND user IN (${spots(users)})`).bind(...users).all();
      return keys.map((k) => { const p = k && results.find((r) => r.user === k.account); return p ? { ...k, who: `${p.name}, ${k.who}` } : k; });
    }
    if (api.playing) await quietly(async () => learn(db, id, (await api.playing()).filter((s) => some.some((k) => k.title === s.key))));
    const hashes = new Map(await Promise.all(some.map(async (k) => [k, await holder(id, k.title)])));
    const devices = new Map(await Promise.all(some.flatMap((k) => (k.devices || []).slice(0, 3)).slice(0, 80).map(async (d) => [d, await hash("nyx-device|" + d)])));
    const [held, seen] = await db.batch([
      db.prepare(`SELECT hash, name FROM holders WHERE hash IN (${spots(some)}) ORDER BY last DESC`).bind(...hashes.values()),
      db.prepare(`SELECT device, name FROM players WHERE name <> '' AND device IN (${[...devices].map(() => "?").join(", ") || "''"}) ORDER BY last DESC`).bind(...devices.values()),
    ]);
    return keys.map((k) => {
      if (!hashes.has(k)) return k;
      const mine = held.results.filter((r) => r.hash === hashes.get(k)).map((r) => r.name), theirs = (k.devices || []).flatMap((d) => seen.results.filter((r) => r.device === devices.get(d)).map((r) => r.name));
      const before = [k.who].flat().filter((w) => w && !/^(one|\d+) devices?$/i.test(w)), all = [...before];
      for (const n of mine.length > 0 ? mine : theirs) if (!all.some((w) => String(w).toLowerCase() === n.toLowerCase())) all.push(n);
      return all.length === before.length ? k : { ...k, used: true, who: all.slice(0, 5) };
    });
  }, keys);
}

// every service answers with the names this server knows, and can be searched by them
function withNames(db, id, api) {
  const { find, get, list, free, remove, person } = api, all = (keys) => named(db, id, api, keys), out = { ...api };
  const forget = (work) => async (x) => {
    const k = await quietly(() => get(x), null), back = await work(x);
    if (k) await quietly(async () => db.prepare("DELETE FROM holders WHERE hash = ?").bind(await holder(id, k.title)).run());
    return back;
  };
  const theirs = async (name) => {
    if (!/^@?\w{3,30}$/.test(name)) return [];
    const { results } = await db.prepare("SELECT ref FROM holders WHERE at = ? AND name = ? AND ref <> '' ORDER BY last DESC LIMIT 5").bind(id, name.replace("@", "")).all();
    return (await Promise.all(results.map((r) => quietly(() => get(r.ref), null)))).filter(Boolean);
  };
  if (get) out.get = async (x) => (await all([await get(x)]))[0];
  if (list) out.list = async (...a) => {
    if (api.playing) api.playing().catch(() => {});
    const back = await list(...a);
    return { ...back, keys: await all(back.keys) };
  };
  if (id !== "nyx" && find) out.find = async (text) => {
    const [keys, more] = await Promise.all([find(text), quietly(() => theirs(text), [])]);
    return all([...keys, ...more.filter((k) => !keys.some((x) => x.id === k.id))]);
  };
  else if (find) out.find = async (text) => all(await find(text));
  if (id !== "nyx" && free) out.free = forget(free);
  if (id !== "nyx" && remove) out.remove = forget(remove);
  if (id !== "nyx" && person) out.person = async (name) => {
    const one = await person(name);
    if (one && one.key) return one;
    const [key] = await quietly(() => theirs(name), []);
    if (!key) return one;
    return one ? { ...one, key, devices: [...new Set([...one.devices, ...(key.devices || [])])] } : { name, user: "", key, devices: key.devices || [], on: false, since: null, app: "", place: "" };
  };
  return out;
}

// claim: false only looks, so a key that was just freed isn't taken again by whoever still plays with it
async function judge(db, key, user, claim = true) {
  if (!/^[A-Z0-9-]{8,64}$/.test(key)) return { ok: false, message: "That key isn't valid." };

  const id = await hash(key);
  const now = Math.floor(Date.now() / 1000);
  const find = () => db.prepare(`SELECT account, until, off, ad, ${LENGTH} AS lasts FROM keys WHERE hash = ?`).bind(id).first();
  let row = await find(), first = false;
  if (claim && row && !row.off && row.account === null) {
    const took = await quietly(() => db.prepare(
      `UPDATE keys SET account = ?, until = CASE WHEN until IS NULL AND ${LENGTH} > 0 THEN ? + ${LENGTH} ELSE until END WHERE hash = ? AND account IS NULL AND off = 0`
    ).bind(user, now, id).run(), null);
    first = !!took && took.meta.changes > 0;
    row = took ? await find() : { ...row, account: user, until: row.until === null && row.lasts > 0 ? now + row.lasts : row.until };
  }

  if (!row) return { ok: false, message: "That key isn't valid." };
  if (row.off) return { ok: false, message: "This key was turned off." };
  if (row.until !== null && row.until <= now) return { ok: false, message: "This key has expired." };
  if (row.account !== user && (claim || row.account !== null)) return { ok: false, message: "This key belongs to another Roblox account." };
  const from = Object.values(ADS).find((a) => a.id === row.ad)?.name;
  if (row.until === null) return { ok: true, message: "Key accepted. Welcome in!", from, first };
  return { ok: true, message: `Key accepted. ${sayTime(row.until - now)} left.`, until: row.until, lasts: row.lasts, from, first };
}

async function askLinkvertise(token, proof) {
  const back = await fetch(`https://publisher.linkvertise.com/api/v1/anti_bypassing?token=${encodeURIComponent(token)}&hash=${encodeURIComponent(proof)}`, { method: "POST", signal: AbortSignal.timeout(8000) });
  let said = (await back.text()).trim();
  try {
    const read = JSON.parse(said);
    said = read !== null && typeof read === "object" ? read.status : read;
  } catch {}
  said = String(said).toLowerCase();
  if (said.startsWith("invalid token")) return "token";
  if (said === "true") return "yes";
  if (said === "false") return "no";
  throw new Error("Linkvertise answered " + back.status);
}

async function askLootLabs(token, address) {
  const back = await fetch("https://creators.lootlabs.gg/api/public/url_encryptor", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: "Bearer " + token },
    body: JSON.stringify({ destination_url: address, api_token: token }),
    signal: AbortSignal.timeout(8000),
  });
  if (back.status === 401 || back.status === 403) return null;
  const read = await back.json();
  if (read.type === "error" || typeof read.message !== "string" || read.message === "") throw new Error("LootLabs answered " + back.status + " " + read.message);
  return /%[0-9a-f]{2}/i.test(read.message) ? read.message : encodeURIComponent(read.message);
}

function move(address) {
  return new Response(null, { status: 303, headers: { Location: address, "Cache-Control": "no-store", "Referrer-Policy": "no-referrer" } });
}

function again(title, words, id, status) {
  return card(title, `<h1>${title}</h1><p>${words}</p>${id ? `<a class="go" href="/get/${id}">Start again</a>` : ""}`, status);
}

function keyPage(key, lasts) {
  const time = lasts === undefined ? "" : lasts > 0 ? `<p class="hint">It works for <b>${sayTime(lasts)}</b>, starting when you first use it. Use it within ${AD_DAYS} days.</p>` : `<p class="hint">Use it within ${AD_DAYS} days.</p>`;
  return card("Your key", `
<h1>Your key</h1>
<pre id="key">${key}</pre>
<button class="go" data-copy="key">Copy</button>
<ol>
<li>Go back to the game.</li>
<li>Paste the key into the menu and press <b>Unlock</b>.</li>
</ol>
<p class="hint">It only works for the first Roblox account that uses it.</p>
${time}
<script>${copying}
history.replaceState(null, "", "/key");</script>`);
}

async function give(db, id, lasts) {
  const key = newKey(), now = Math.floor(Date.now() / 1000);
  const { name, id: ad } = ADS[id];
  const work = [db.prepare("INSERT INTO keys (hash, hint, note, days, made, lasts, ad) VALUES (?, ?, ?, ?, ?, ?, ?)").bind(await hash(key), key.slice(0, KEY_START.length + 6), name, Math.ceil(lasts / DAY), now, lasts, ad)];
  if (Math.random() < 0.02) {
    const old = now - AD_DAYS * DAY;
    work.push(db.prepare("DELETE FROM keys WHERE ad IS NOT NULL AND off = 0 AND (until < ?1 OR account IS NULL AND made < ?1)").bind(old));
    work.push(db.prepare("DELETE FROM passes WHERE made < ?").bind(now - AD_HOURS * 3600));
  }
  await db.batch(work);
  await quietly(() => note(db, "given", "", name));
  const back = keyPage(key, lasts);
  back.headers.set("Set-Cookie", `nyx_key=${key}; Path=/key; Max-Age=${DAY}; HttpOnly; Secure; SameSite=Lax`);
  return back;
}

async function earn(request, db, url) {
  if (url.pathname === "/key") {
    const key = (request.headers.get("Cookie") || "").match(/(?:^|;\s*)nyx_key=([A-Z0-9-]{8,64})(?:;|$)/);
    return key ? keyPage(key[1]) : again("No key here", "This page only shows a key you just got, in the same browser.", "", 404);
  }
  const [, step, id] = url.pathname.split("/");
  const { results } = await db.prepare("SELECT id, link, token, lasts FROM ads ORDER BY id").all();
  if (step === "get" && !id) {
    if (results.length === 0) return again("No keys here yet", "The owner of this script hasn't set up a link. Ask them where to get a key.", "", 404);
    if (results.length === 1) return move("/get/" + results[0].id);
    return card("Get a key", `<h1>Get a key</h1><p>Pick one. Finish its steps and you get your key.</p>${results.map((a) => `<a class="go" href="/get/${a.id}">${ADS[a.id].name}</a>`).join("")}`);
  }
  const ad = results.find((a) => a.id === id);
  if (!ad) return again("Nothing here", "The owner of this script doesn't use this link. Ask them where to get a key.", "", 404);
  const now = Math.floor(Date.now() / 1000);
  const wrong = "The owner of this script has to put in their " + ADS[id].name + " token again. Please tell them.";

  if (step === "get") {
    if (id === "linkvertise") return move(ad.link);
    const pass = Array.from(crypto.getRandomValues(new Uint8Array(24)), (b) => b.toString(16).padStart(2, "0")).join("");
    const data = await askLootLabs(ad.token, url.origin + "/done/lootlabs?pass=" + pass);
    if (data === null) return again("This link doesn't work right now", wrong, "", 502);
    await db.prepare("INSERT INTO passes (hash, made) VALUES (?, ?)").bind(await hash(pass), now).run();
    return move(ad.link + (ad.link.includes("?") ? "&" : "?") + "data=" + data);
  }

  if (id === "linkvertise") {
    const proof = url.searchParams.get("hash") || "";
    if (!/^[\w-]{16,128}$/.test(proof)) return again("Something is missing", "Finish the steps on Linkvertise to get a key. Did you do that? Then the owner of this script still has to turn on Anti-Bypassing on Linkvertise.", id, 400);
    const said = await askLinkvertise(ad.token, proof);
    if (said === "token") return again("This link doesn't work right now", wrong, "", 502);
    if (said === "no") return again("That took too long", "Linkvertise only confirms a visit for 10 seconds, and only once. Please start again.", id, 403);
    return give(db, id, ad.lasts);
  }
  const pass = url.searchParams.get("pass") || "";
  const used = /^[0-9a-f]{48}$/.test(pass) ? await db.prepare("DELETE FROM passes WHERE hash = ? AND made >= ?").bind(await hash(pass), now - AD_HOURS * 3600).run() : null;
  if (!used || used.meta.changes < 1) return again("This page was already used", "Every visit gives one key. Please start again to get another one.", id, 403);
  return give(db, id, ad.lasts);
}

async function ads(request, db, ask) {
  if (ask.do === "ads") {
    const now = Math.floor(Date.now() / 1000);
    const [rows, sums] = await db.batch([
      db.prepare("SELECT id, link, lasts FROM ads ORDER BY id"),
      db.prepare("SELECT COALESCE(SUM(made >= ?1), 0) AS today, COUNT(*) AS week FROM keys WHERE ad IS NOT NULL AND made >= ?2").bind(now - DAY, now - 7 * DAY),
    ]);
    return answer({ ok: true, ...sums.results[0], ads: rows.results.map((a) => ({ id: a.id, name: ADS[a.id].name, link: a.link, lasts: a.lasts > 0 ? sayTime(a.lasts) : "Lifetime" })) });
  }
  if (typeof ask.id !== "string" || !Object.hasOwn(ADS, ask.id)) return answer({ ok: false, message: "Unknown request." }, 400);
  if (ask.do === "noad") {
    await db.prepare("DELETE FROM ads WHERE id = ?").bind(ask.id).run();
    return answer({ ok: true });
  }

  const { name } = ADS[ask.id];
  const link = typeof ask.link === "string" ? ask.link.trim() : "";
  const lasts = readTime(ask.lasts);
  const typed = typeof ask.token === "string" ? ask.token.trim() : "";
  if (!/^https:\/\/[\w-]+(\.[\w-]+)+\/[^\s"'<>#]+$/.test(link) || link.length > 300) return answer({ ok: false, message: `Your link has to be the whole ${name} link, starting with https://` }, 400);
  if (new URL(link).host === new URL(request.url).host) return answer({ ok: false, message: `That's this server's address. Put in the link you made on ${name}.` }, 400);
  if (lasts === null) return answer({ ok: false, message: TIME_HELP }, 400);
  const row = await db.prepare("SELECT token FROM ads WHERE id = ?").bind(ask.id).first();
  const token = typed || (row ? row.token : "");
  if (!/^[\w.-]{16,200}$/.test(token)) return answer({ ok: false, message: `Put in your ${name} token too.` }, 400);
  let good;
  try {
    good = ask.id === "linkvertise" ? (await askLinkvertise(token, "0".repeat(64))) !== "token" : (await askLootLabs(token, new URL(request.url).origin + "/get")) !== null;
  } catch (problem) {
    console.error(problem);
    return answer({ ok: false, message: `${name} didn't answer the way it should. Wait a moment and try again.` }, 502);
  }
  if (!good) return answer({ ok: false, message: `${name} says this token isn't right. Copy it again.` }, 400);
  await db.prepare("INSERT OR REPLACE INTO ads (id, link, token, lasts) VALUES (?, ?, ?, ?)").bind(ask.id, link, token, lasts).run();
  return answer({ ok: true });
}

function sorted(sort, left, length) {
  const orders = {
    new: "made DESC",
    old: "made",
    least: `COALESCE(${left} <= 0, 0), ${left} IS NULL, ${left}`,
    most: `${left} IS NOT NULL, ${left} DESC`,
    short: `${length} = 0, ${length}`,
    long: `${length} = 0 DESC, ${length} DESC`,
  };
  return Object.hasOwn(orders, sort) ? orders[sort] : orders.new;
}

async function people(db, ask) {
  const now = Math.floor(Date.now() / 1000);
  if (ask.do === "players") {
    const find = typeof ask.find === "string" ? ask.find.trim().slice(0, 80) : "";
    // a Roblox ID that's on the list is found right away, everything else means reading all of it
    const exact = /^\d{5,}$/.test(find) && (await db.prepare("SELECT 1 AS n FROM players WHERE user = ?").bind(find).first());
    const where = find === "" ? "" : exact ? " WHERE user = ?1" : " WHERE user = ?1 OR instr(lower(name), lower(?1)) > 0 OR id = upper(?1) OR key = upper(?1) OR job = lower(?1)";
    const args = find === "" ? [] : [find];
    await tidyDaily(db, now);
    await db.prepare("DELETE FROM blocks WHERE until <= ?").bind(now).run();
    const [rows, stops] = await db.batch([
      db.prepare("SELECT user, name, id, key, first, last, runs, refused, app, kind, game, pass, job, seen, EXISTS (SELECT 1 FROM blocks WHERE what = 'u' || user) AS userOff, EXISTS (SELECT 1 FROM blocks WHERE what = 'd' || device) AS deviceOff FROM players" + where + " ORDER BY last DESC, user LIMIT 200").bind(...args),
      db.prepare(`SELECT what, name, reason, made, until FROM blocks ORDER BY ${sorted(ask.sort === "short" || ask.sort === "long" ? "new" : ask.sort, `(until - ${now})`, "0")}, what LIMIT 500`),
    ]);
    const sums = { ...(await everyone(db)), today: (await around(db, readZone(ask.zone))).today };
    const total = rows.results.length < 200 ? rows.results.length : find === "" ? sums.everyone : (await db.prepare("SELECT COUNT(*) AS n FROM players" + where).bind(...args).first()).n;
    return answer({ ok: true, players: rows.results, total, sums, blocks: stops.results.map((k) => ({ ...k, left: k.until === null ? "Permanent" : sayTime(k.until - now) })) });
  }

  if (ask.do === "block") {
    const value = typeof ask.who === "string" ? ask.who.trim() : "";
    const reason = typeof ask.reason === "string" ? ask.reason.trim().slice(0, 200) : "";
    const lasts = ask.lasts === undefined ? 0 : readTime(ask.lasts);
    if (lasts === null) return answer({ ok: false, message: TIME_HELP.replace("lifetime", "permanent") }, 400);
    let what = null, name = value.toUpperCase();
    if (/^[1-9]\d{0,15}$/.test(value)) {
      const row = await db.prepare("SELECT name FROM players WHERE user = ?").bind(value).first();
      const called = (row && row.name) || (/^(?!\d+$)\w{3,30}$/.test(String(ask.name || "")) ? ask.name : "");
      what = "u" + value;
      name = (called ? called + ", " : "") + value;
    } else if (/^\w{4}-\w{4}$/.test(value)) {
      const row = await db.prepare("SELECT hash FROM devices WHERE id = ?").bind(name).first();
      if (!row) return answer({ ok: false, message: "No device with that Nyx ID is on the list." }, 400);
      what = "d" + row.hash;
    }
    if (!what) return answer({ ok: false, message: "Type a Roblox user ID, or a Nyx ID like K7QM-3XWD." }, 400);
    await db.prepare("INSERT OR REPLACE INTO blocks (what, name, reason, made, until) VALUES (?, ?, ?, ?, ?)").bind(what, name, reason, now, lasts === 0 ? null : now + lasts).run();
    return answer({ ok: true });
  }

  if (typeof ask.id !== "string") return answer({ ok: false, message: "Unknown request." }, 400);
  if (ask.do === "unblock") await db.prepare("DELETE FROM blocks WHERE what = ?").bind(ask.id).run();
  else await db.batch(["players", "holders"].map((table) => db.prepare(`DELETE FROM ${table} WHERE user = ?`).bind(ask.id)));
  return answer({ ok: true });
}

async function trials(db, ask) {
  if (ask.do === "again") {
    if (typeof ask.id !== "string") return answer({ ok: false, message: "Unknown request." }, 400);
    await db.prepare("DELETE FROM trials WHERE device = ?").bind(ask.id).run();
    await recount(db, "trials");
    return answer({ ok: true });
  }
  const find = typeof ask.find === "string" ? ask.find.trim().slice(0, 80) : "";
  const names = "(SELECT group_concat(name, ', ') FROM players WHERE players.device = trials.device AND name <> '')";
  const where = find === "" ? "" : ` WHERE devices.id = upper(?1) OR instr(lower(${names}), lower(?1)) > 0`;
  const [rows, sums] = await db.batch([
    db.prepare(`SELECT trials.device, began, used, keyed, devices.id, ${names} AS names FROM trials LEFT JOIN devices ON devices.hash = trials.device${where} ORDER BY began DESC, trials.device LIMIT 200`).bind(...(find === "" ? [] : [find])),
    db.prepare("SELECT COUNT(*) AS total, COALESCE(SUM(began >= ?), 0) AS week FROM trials WHERE began > 0").bind(Math.floor(Date.now() / 1000) - 7 * DAY),
  ]);
  return answer({ ok: true, ...sums.results[0], trials: rows.results.map(({ used, ...t }) => ({ ...t, played: used > 0 ? sayTime(used) : "" })) });
}

// every saved token is locked with the password, so a new one means locking them again. What can be read already stays as it is
async function rekey(db, old, next) {
  await prepare(db);
  const turn = async (text) => {
    if (!text || (await unseal(text, next).then(() => true, () => false))) return null;
    const plain = await unseal(text, old).catch(() => null);
    return plain === null ? null : seal(plain, next);
  };
  const work = [], bot = (await db.prepare("SELECT name, value FROM bot WHERE name IN ('token', 'gittoken', 'plugs')").all()).results;
  for (const { name, value } of bot) {
    if (name !== "plugs") {
      const fresh = await turn(value);
      if (fresh) work.push(db.prepare("UPDATE bot SET value = ? WHERE name = ?").bind(fresh, name));
      continue;
    }
    const all = parse(value, {});
    let any = false;
    for (const plug of Object.values(all)) {
      const fresh = await turn(plug.sealed);
      if (fresh) [plug.sealed, any] = [fresh, true];
    }
    if (any) work.push(db.prepare("UPDATE bot SET value = ? WHERE name = ?").bind(JSON.stringify(all), name));
  }
  for (const { user, key } of (await db.prepare("SELECT user, key FROM club WHERE key <> ''").all()).results) {
    const fresh = await turn(key);
    if (fresh) work.push(db.prepare("UPDATE club SET key = ? WHERE user = ?").bind(fresh, user));
  }
  for (const { gift, user, key } of (await db.prepare("SELECT gift, user, key FROM entries WHERE key <> ''").all()).results) {
    const fresh = await turn(key);
    if (fresh) work.push(db.prepare("UPDATE entries SET key = ? WHERE gift = ? AND user = ?").bind(fresh, gift, user));
  }
  if (work.length > 0) await db.batch(work);
  return work.length;
}

async function newPassword(db, next, secret, later) {
  if (typeof next !== "string" || next.trim() !== next || next.length < 12 || next.length > 200) throw trouble("A password needs at least 12 characters, and no space at its start or end.");
  if (next === secret) throw trouble("That's the password you have already.");
  if (!gate || !gate.password) throw trouble("On Cloudflare the password is changed on its page: open your Worker, then Settings, Variables and Secrets.");
  await gate.password(next);
  later(async () => logged(await loadBot(db), next, "doors", "Somebody", { spot: "key", did: "changed the server's password", lines: ["If that wasn't you, put a new one into **settings.json** on your host and restart the server."] }));
  return answer({ ok: true });
}

// a safe address from the host. The server sees itself that it's reached through one, so nobody has to change its settings by hand
async function newAddress(request, db, secret, picked) {
  if (!gate || !gate.address) throw trouble("A server on Cloudflare has a safe https:// address already.");
  const door = request.headers.get("Nyx-Door") || "";
  if (!door) throw trouble("Your server wasn't reached over https://. Look in your host's panel if the new name belongs to this server.");
  if (await gate.address(door, picked)) await quietly(async () => logged(await loadBot(db), secret, "doors", "Somebody", { spot: "key", did: `set your server's address to **${gate.kept.address}**`, lines: ["The old one goes on working."] }));
  return answer({ ok: true, address: gate.kept.address });
}

async function manage(request, db, ask, secret, later) {
  if (ask.do === "address") return newAddress(request, db, secret, true);
  if (ask.do === "password") return newPassword(db, ask.next, secret, later || quietly);
  if (ask.zone) await quietly(() => learnZone(db, ask.zone));
  if (ask.do === "desk") return desk({ db, request, secret, later: later || quietly }, ask);
  if (["bot", "bot-on", "bot-set", "bot-off", "plug", "unplug", "emoji", "sums"].includes(ask.do)) return botAdmin(request, db, ask, secret);
  if (["ads", "ad", "noad"].includes(ask.do)) return ads(request, db, ask);
  if (ask.do === "trials" || ask.do === "again") return trials(db, ask);
  if (secret && (ask.do === "block" || ask.do === "unblock")) {
    const ctx = { db, request, bot: await loadBot(db), secret };
    if (ask.do === "unblock") {
      const back = await people(db, ask);
      await quietly(() => lift(ctx, String(ask.id)));
      return back;
    }
    const lasts = ask.lasts === undefined ? 0 : readTime(ask.lasts);
    if (lasts === null) return answer({ ok: false, message: TIME_HELP.replace("lifetime", "permanent") }, 400);
    const { at, missing } = await shut(ctx, typeof ask.who === "string" ? ask.who : "", { reason: typeof ask.reason === "string" ? ask.reason.trim().slice(0, 200) : "", lasts });
    return answer({ ok: true, also: at.map((g) => SERVICES[g.id].name), missing: missing.map((m) => m.say) });
  }
  if (["players", "block", "unblock", "forget"].includes(ask.do)) return people(db, ask);
  if (ask.do === "version") {
    if (ask.set && typeof ask.set === "object") await setRelease(db, ask.set);
    return answer({ ok: true, ...(await versions(db)) });
  }
  if (ask.do === "make") {
    const { count, days } = ask;
    const lasts = ask.lasts !== undefined ? readTime(ask.lasts) : Number.isInteger(days) && days >= 0 && days <= 3650 ? days * DAY : null;
    const note = typeof ask.note === "string" ? ask.note.trim().slice(0, 60) : "";
    if (!Number.isInteger(count) || count < 1 || count > 100) return answer({ ok: false, message: "Make 1 to 100 keys at a time." }, 400);
    if (lasts === null) return answer({ ok: false, message: TIME_HELP }, 400);
    const now = Math.floor(Date.now() / 1000);
    const made = Array.from({ length: count }, newKey);
    const list = await Promise.all(made.map(async (key) => [await hash(key), key.slice(0, KEY_START.length + 6)]));
    await db.prepare("INSERT INTO keys (hash, hint, note, days, made, lasts) SELECT json_extract(value, '$[0]'), json_extract(value, '$[1]'), ?2, ?3, ?4, ?5 FROM json_each(?1)").bind(JSON.stringify(list), note, Math.ceil(lasts / DAY), now, lasts).run();
    await recount(db, "keys");
    return answer({ ok: true, made });
  }

  if (ask.do === "list") {
    const now = Math.floor(Date.now() / 1000);
    const left = `CASE WHEN until IS NOT NULL THEN until - ${now} WHEN ${LENGTH} > 0 THEN ${LENGTH} END`;
    const find = typeof ask.find === "string" ? ask.find.trim().slice(0, 80) : "";
    const kinds = { mine: " WHERE ad IS NULL", ads: " WHERE ad IS NOT NULL" };
    const where = find === "" ? (Object.hasOwn(kinds, ask.kind) ? kinds[ask.kind] : "") : " WHERE hash = ?1 OR hash = ?2 OR account = ?2 OR instr(lower(note), lower(?2)) > 0 OR hint = upper(?2)";
    const args = find === "" ? [] : [await hash(tidy(find)), find];
    const [rows, all] = await db.batch([
      db.prepare(`SELECT hash, hint, note, ${LENGTH} AS lasts, account, (SELECT name FROM players WHERE user = keys.account) AS name, until, off FROM keys${where} ORDER BY ${sorted(ask.sort, `(${left})`, LENGTH)}, hash LIMIT 200`).bind(...args),
      db.prepare("SELECT COUNT(*) AS n FROM keys" + where).bind(...args),
    ]);
    const keys = rows.results.map((k) => ({
      ...k,
      lasts: k.lasts > 0 ? sayTime(k.lasts) : "Lifetime",
      left: k.off ? "Turned off" : k.until !== null ? (k.until > now ? sayTime(k.until - now) : "Expired") : k.lasts > 0 ? "Starts at first use" : "Lifetime",
    }));
    return answer({ ok: true, keys, total: all.results[0].n });
  }

  if (ask.do === "save" && ask.table === "bot") {
    const { results } = await db.prepare("SELECT name, value FROM bot").all();
    return answer({ ok: true, rows: results.filter((row) => CARRY.includes(row.name)).map((row) => [row.name, row.value]), settings: (gate && gate.kept) || null });
  }

  if (ask.do === "save" || ask.do === "load") {
    const cols = Object.hasOwn(MOVES, String(ask.table)) ? MOVES[ask.table] : null;
    if (!cols) return answer({ ok: false, message: "This file isn't from a Nyx server." }, 400);
    if (ask.do === "save") {
      // pictures are big, so they go one by one, and shared configs a few at a time
      const from = Number.isInteger(ask.from) && ask.from > 0 ? ask.from : 0, big_ = { pictures: 1, shared: 60, code: 4 }[ask.table] || 0;
      const { results } = await db.prepare(`SELECT ${cols.join(", ")} FROM ${ask.table} ORDER BY 1, 2 LIMIT ? OFFSET ?`).bind(big_ ? big_ : Number.isInteger(ask.most) && ask.most > 0 ? Math.min(ask.most, 4000) : 500, from).all();
      return answer({ ok: true, rows: results.map((row) => cols.map((c) => row[c])), ...(big_ ? { more: results.length > 0 } : {}) });
    }
    if (ask.table === "pictures") {
      const [[name, type, data] = []] = Array.isArray(ask.rows) ? ask.rows : [], part = Number.isInteger(ask.part) ? ask.part : 0;
      if (!text(name, 40) || !text(type, 40) || !text(data, 400000)) return answer({ ok: false, message: "This file isn't from a Nyx server." }, 400);
      if (part === 0 && (await db.prepare("SELECT 1 AS n FROM pictures WHERE name = ?").bind(name).first())) return answer({ ok: true, added: 0 });
      await keepPicture(db, name, { type, data, part, last: ask.last !== false });
      return answer({ ok: true, added: part === 0 ? 1 : 0 });
    }
    const fine = (v) => v === null || typeof v === "string" || Number.isSafeInteger(v);
    if (!Array.isArray(ask.rows) || ask.rows.length > 500 || !ask.rows.every((row) => Array.isArray(row) && row.length <= cols.length && row.length >= Math.max(2, cols.length - 6) && row.every(fine))) return answer({ ok: false, message: "This file isn't from a Nyx server." }, 400);
    const done = await db.prepare(`INSERT OR IGNORE INTO ${ask.table} (${cols.join(", ")}) SELECT ${cols.map((_, i) => `json_extract(value, '$[${i}]')`).join(", ")} FROM json_each(?)`).bind(JSON.stringify(ask.rows)).run();
    if (ask.table === "players") await recount(db, "around");
    if (["players", "keys", "trials"].includes(ask.table)) await recount(db, ask.table);
    return answer({ ok: true, added: done.meta.changes });
  }

  if (ask.do === "backup") {
    const now = Math.floor(Date.now() / 1000);
    const { results } = await db.prepare(`SELECT hash, account, until FROM keys WHERE account IS NOT NULL AND off = 0 AND ad IS NULL AND (${LENGTH} = 0 OR ${LENGTH} >= ${DAY}) AND (until IS NULL OR until > ?) ORDER BY hash`).bind(now).all();
    const lines = results.map((k) => "sha256:" + k.hash + " | " + k.account + (k.until === null ? "" : " | " + new Date(k.until * 1000).toISOString().slice(0, 10)));
    return answer({ ok: true, lines });
  }

  const change = {
    off: "UPDATE keys SET off = 1 WHERE hash = ?",
    on: "UPDATE keys SET off = 0 WHERE hash = ?",
    free: "UPDATE keys SET account = NULL WHERE hash = ?",
    delete: "DELETE FROM keys WHERE hash = ?",
  };
  if (!Object.hasOwn(change, ask.do) || typeof ask.id !== "string") return answer({ ok: false, message: "Unknown request." }, 400);
  await db.prepare(change[ask.do]).bind(ask.id).run();
  await recount(db, "keys");
  return answer({ ok: true });
}

function text(value, most) {
  return typeof value === "string" && value.length <= most;
}

async function share(db, ask) {
  const fine = text(ask.script, 60) && text(ask.icon, 80) && text(ask.key, 64) && ask.key.length >= 16
    && code.test(ask.room) && code.test(ask.me);
  if (!fine) return answer({ error: "bad request" }, 400);
  if (ONLY_THESE_IDS.length > 0 && !ONLY_THESE_IDS.includes(ask.script)) return answer({ error: "this Id isn't in ONLY_THESE_IDS" }, 403);

  const pace = await db.prepare("SELECT wait FROM pace WHERE id = 1").first();
  const wait = pace ? pace.wait : 0;
  const now = Math.floor(Date.now() / 1000);
  const old = now - Math.max(FORGET_AFTER, Math.ceil(wait * 2.5));
  const room = ask.script + "/" + ask.room;
  const work = [
    db.prepare(
      "INSERT INTO icons (room, me, secret, icon, seen) VALUES (?, ?, ?, ?, ?) ON CONFLICT (room, me) DO UPDATE SET secret = excluded.secret, icon = excluded.icon, seen = excluded.seen WHERE icons.secret = excluded.secret OR icons.icon = '' OR icons.seen < ?"
    ).bind(room, ask.me, ask.key, ask.icon, now, old),
  ];
  if (Math.random() < 0.02) {
    work.push(db.prepare("DELETE FROM icons WHERE seen < ?").bind(old));
    work.push(db.prepare("INSERT OR REPLACE INTO pace (id, wait) SELECT 1, CAST(MIN(900, COUNT(*) * 86400.0 / ?) AS INTEGER) FROM icons").bind(ICONS_PER_DAY));
  }
  work.push(db.prepare("SELECT me, icon FROM icons WHERE room = ? AND seen >= ? AND icon <> '' LIMIT 200").bind(room, old));

  const done = (await quietly(() => db.batch(work), null)) || (await db.batch(work.slice(-1)));
  const users = {};
  for (const row of done[done.length - 1].results) users[row.me] = row.icon;
  return answer({ users, wait });
}

function trouble(message) {
  return Object.assign(new Error(message), { say: message });
}

function base64(list) {
  const all = new Uint8Array(list);
  let out = "";
  for (let i = 0; i < all.length; i += 8192) out += String.fromCharCode(...all.subarray(i, i + 8192));
  return btoa(out);
}

function unbase64(text) {
  const all = atob(text), out = new Uint8Array(all.length);
  for (let i = 0; i < all.length; i++) out[i] = all.charCodeAt(i);
  return out;
}

async function lock(secret) {
  return crypto.subtle.importKey("raw", await crypto.subtle.digest("SHA-256", bytes.encode("nyx-bot " + secret)), "AES-GCM", false, ["encrypt", "decrypt"]);
}

async function seal(text, secret) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  return base64(iv) + "." + base64(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, await lock(secret), bytes.encode(text)));
}

async function unseal(text, secret) {
  try {
    const [iv, body] = text.split(".").map((part) => Uint8Array.from(atob(part), (c) => c.charCodeAt(0)));
    return new TextDecoder().decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv }, await lock(secret), body));
  } catch {
    throw trouble("ADMIN_PASSWORD was changed, so the saved tokens can't be read anymore. Put them in again on the server's page.");
  }
}

async function reach(address, options, name, ms = 10000) {
  let back;
  try {
    back = await fetch(address, { ...options, signal: AbortSignal.timeout(ms) });
  } catch {
    throw trouble(`${name} didn't answer. Try again in a moment.`);
  }
  if (back.status === 429) {
    const said = await back.json().catch(() => null), after = Number(said && said.retry_after) || Number(back.headers.get("Retry-After")) || 0;
    throw Object.assign(trouble(`${name} gets too many requests right now. Try again in a minute.`), { busy: true, after: after * 1000, all: !said || said.global === true, shut: !said });
  }
  if (back.status >= 500) throw trouble(`${name} has a problem right now. Try again later.`);
  let data = null;
  try {
    data = await back.json();
  } catch {}
  return { status: back.status, ok: back.ok, data };
}

function real() {
  let sum = 7;
  for (let i = 0; i < CREDIT.length; i++) sum = (sum * 31 + CREDIT.charCodeAt(i) * (i + 1)) % 2147483;
  return sum === 1568548;
}

function notice(message) {
  return { flags: ((message && message.flags) || 0) | 32768, allowed_mentions: { parse: [] }, components: [{ type: 10, content: CHANGED }] };
}

function signed(message) {
  if (!message || !Array.isArray(message.components) || message.custom_id) return message;
  if (!real()) return notice(message);
  const all = message.components, at = all.findLastIndex((c) => c.type === 17), inside = at < 0 ? all : all[at].components;
  const last = inside.at(-1), text = last && last.type === 10 ? String(last.content) : "";
  if (text.endsWith(CREDIT) && /(^|\n)(<:\w+:\d+> )?$/.test(text.slice(0, -CREDIT.length))) return message;
  const more = [...inside, { type: 14, divider: true, spacing: 1 }, { type: 10, content: CREDIT }];
  return { ...message, components: at < 0 ? more : all.map((c, i) => (i === at ? { ...c, components: more } : c)) };
}

// looks at the finished message, not at what should have been added to it
function leaving(message) {
  if (!message || !Array.isArray(message.components) || message.custom_id) return message;
  let found = false;
  const look = (part) => {
    const line = String(part.content || "").split("\n").at(-1).replace(/^<:\w+:\d+> /, "");
    let sum = 11;
    for (let i = 0; i < line.length; i++) sum = (sum * 37 + line.charCodeAt(i) * (i + 3)) % 2147483;
    if (part.type === 10 && sum === 1104137) found = true;
    if (Array.isArray(part.components)) part.components.forEach(look);
  };
  message.components.forEach(look);
  return found ? message : notice(message);
}

// do the parts that write the credit still write it?
function proper() {
  const one = signed({ components: [{ type: 10, content: "-" }] }), about = introduce("", null);
  return real() && one.components.length > 1 && leaving(one) === one && about.includes("Created by Nyx") && about.includes(SITE);
}

async function stamped(back) {
  const { data } = back;
  if (!data || !data.components || data.custom_id) return back;
  const lines = [...JSON.stringify(data).matchAll(/(?:"|\\n)(?:<:\w+:\d+> )?([^"\\<]{20,90})"/g)].reverse();
  for (const [, line] of lines) {
    const sum = new Uint8Array(await crypto.subtle.digest("SHA-256", bytes.encode(line)));
    if (Array.from(sum.slice(0, 8), (n) => n.toString(16).padStart(2, "0")).join("") === "fb8d2d11777123ce") return back;
  }
  return { ...back, data: notice(data) };
}

function bare(message) {
  const words = (text) => text.replace(/<a?:nyx_(?!logo:)(\w+):\d+>/g, (all, spot) => EMOJIS[spot] || "").replace(/<a?:\w+:\d+> ?/g, "");
  const walk = (x) => {
    if (typeof x === "string") return words(x);
    if (Array.isArray(x)) return x.flatMap((one) => (one && one.type === 9 ? one.components : [one])).map(walk);
    if (!x || typeof x !== "object") return x;
    const { emoji, ...rest } = x, out = Object.fromEntries(Object.entries(rest).map(([k, v]) => [k, walk(v)]));
    const face = emoji && (emoji.id ? EMOJIS[String(emoji.name).replace("nyx_", "")] || EMOJIS.server : emoji.name);
    return face ? { ...out, emoji: { name: face } } : out;
  };
  return walk(message);
}

function sorry(message) {
  return drawing({ look: { ...LOOK, emojis: "normal" }, emojis: {}, logo: {}, app: {} }).bad(message || "Something went wrong. Try again in a moment.");
}

// Discord says how long it wants a break. A short one is waited out, a long one is told, and until it's over nobody asks again
const breaks = new Map();
function tired(until, shut, all = true) {
  const left = Math.max(1, Math.ceil((until - Date.now()) / 1000)), time = left < 90 ? `${left} seconds` : left < 5400 ? `${Math.ceil(left / 60)} minutes` : `${Math.ceil(left / 3600)} hours`;
  return Object.assign(trouble(shut ? `Discord gets too many requests from the internet address of this server, so it's blocked there for about ${time}. On a shared host that's often other people's bots. If it keeps happening, ask your host for another address.` : `Discord gets too many requests right now. It takes them again in about ${time}.`), { until, all });
}

async function patient(spot, work, free) {
  let spent = 0;
  for (let turn = 0; ; turn++) {
    for (const one of ["", spot]) {
      const { until = 0, shut = false } = breaks.get(one) || {};
      // answers to a press don't count towards the bot's own limit
      if (until - Date.now() > 5000 && !(free && one === "" && !shut)) throw tired(until, shut, one === "");
    }
    try {
      return await work();
    } catch (problem) {
      if (!problem.busy) throw problem;
      const wait = problem.after > 0 ? problem.after + 150 : 1000;
      if (wait > 5000) {
        const until = Date.now() + problem.after;
        if (breaks.size > 300) breaks.clear();
        breaks.set(problem.all ? "" : spot, { until, shut: problem.shut });
        throw tired(until, problem.shut, problem.all);
      }
      if (turn > 3 || spent + wait > 5000) throw problem;
      spent += wait;
      await new Promise((done) => setTimeout(done, wait));
    }
  }
}

async function discord(token, method, path, body, files = []) {
  const whole = (what) => {
    if (files.length === 0) return what === undefined ? undefined : JSON.stringify(what);
    const parts = new FormData();
    parts.append("payload_json", JSON.stringify(what));
    files.forEach((f, i) => parts.append(`files[${i}]`, new Blob([f.bytes], { type: f.type }), f.name));
    return parts;
  };
  const send = (what) => patient(`${method} ${path} ${String(token || "").split(".")[0]}`, () => reach(DISCORD + path, {
    method,
    headers: { ...(files.length === 0 ? { "Content-Type": "application/json" } : {}), "User-Agent": "DiscordBot (https://discord.com, 1)", ...(token ? { Authorization: "Bot " + token } : {}) },
    body: whole(what),
  }, "Discord", files.length > 0 ? 45000 : method === "PATCH" && path.startsWith("/guilds/") ? 30000 : 10000), !token);
  if (!body || !path.includes("/messages")) return send(body);
  const message = proper() ? leaving(signed(body)) : notice(body), back = await send(message);
  if (back.status !== 400) return back;
  console.error("Discord didn't take a message: " + JSON.stringify(back.data).slice(0, 300));
  const plain = bare(message);
  if (JSON.stringify(plain) === JSON.stringify(message)) return back;
  missing = true;
  return send(plain);
}

const EXECUTORS = {
  potassium: "Potassium", volt: "Volt", madium: "Madium", delta: "Delta", arceusx: "Arceus X", wave: "Wave", velocity: "Velocity", xeno: "Xeno", solara: "Solara", synapsez: "Synapse Z", real: "Real", lynx: "Lynx", lucid: "Lucid", athena: "Athena",
  isaeva: "Isaeva", volcano: "Volcano", sirhurt: "SirHurt", macsploit: "MacSploit", opiumware: "Opiumware", jjsploit: "JJSploit", matcha: "Matcha", photon: "Photon", severe: "Severe", serotonin: "Serotonin", matrixhub: "Matrix Hub", dx9ware: "DX9WARE", axis: "Axis", lumen: "Lumen",
};
// these stopped, or nobody knows when they were updated last. They have a logo and can be picked for the list of what doesn't work, nothing else offers them
const OLD = {
  krnl: "Krnl", fluxus: "Fluxus", synapsex: "Synapse X", codex: "Codex", scriptware: "Script-Ware", electron: "Electron", hydrogen: "Hydrogen", evon: "Evon", comet: "Comet", trigon: "Trigon", swift: "Swift", seliware: "Seliware",
  cryptic: "Cryptic", nezur: "Nezur", zenith: "Zenith", ronix: "Ronix", bunni: "Bunni", luna: "Luna", visenya: "Visenya", rbxcli: "RbxCli", melatonin: "Melatonin", protosmasher: "ProtoSmasher", sentinel: "Sentinel",
};
const MARKS = ["executor", "pc", "phone", "web", "api", "junkie", "keyauth", "luarmor", "keygen", "keyforge", "polar", "gumroad", "panda", "platoboost", "workink", "linkvertise", "lootlabs", "discord", "cloudflare"];
const ALIAS = { arceus: "arceusx", madius: "madium", matrix: "matrixhub", custom: "api", ownapi: "api", ownwebsite: "web" };
const wanted = new Set(), refusedAt = new Map();
const plain = (text) => String(text).toLowerCase().replace(/[^a-z0-9]/g, "");
const isLogo = (id) => Object.hasOwn(EXECUTORS, id) || Object.hasOwn(OLD, id) || MARKS.includes(id);
const allLogos = () => [...Object.keys(EXECUTORS), ...MARKS, ...Object.keys(OLD)];

function logoOf(shelf, text) {
  const words = String(text || "").toLowerCase().split(/[^a-z0-9]+/).filter(Boolean).slice(0, 3);
  for (let n = words.length; n > 0; n--) {
    const id = words.slice(0, n).join("");
    for (const one of [id, Object.hasOwn(ALIAS, id) ? ALIAS[id] : "", id.replace(/v?\d+$/, "")]) if (one && (Object.hasOwn(shelf, one) || isLogo(one))) return one;
  }
  return "";
}

async function picture(id) {
  const back = await fetch(`${LOOKS}logos/${id}.png`, { signal: AbortSignal.timeout(8000) });
  if (!back.ok) return null;
  const body = await back.arrayBuffer(), [a, b, c, d] = new Uint8Array(body.slice(0, 4));
  return a === 137 && b === 80 && c === 78 && d === 71 && body.byteLength <= 262144 ? "data:image/png;base64," + base64(body) : null;
}

async function stock(db, bot, token, most, tell = false) {
  const now = Date.now(), want = [...wanted].filter((id) => !Object.hasOwn(bot.shelf, id) && now - (refusedAt.get(id) || 0) > 36e5).slice(0, most);
  wanted.clear();
  if (want.length === 0 || !bot.app) return false;
  const path = `/applications/${bot.app.id}/emojis`;
  let got = 0;
  for (const id of want) {
    try {
      const image = await picture(id), made = image && (await discord(token, "POST", path, { name: id, image }));
      if (made && made.ok) {
        bot.shelf[id] = { id: made.data.id, name: made.data.name };
        got++;
        continue;
      }
      refusedAt.set(id, now);
      if (made && made.status === 400) await stillThere(db, bot, token);
      if (made && !Object.hasOwn(bot.shelf, id)) break;
      if (made) got++;
    } catch (problem) {
      if (!problem.say) refusedAt.set(id, now);
      if (tell && problem.say) throw problem;
      console.error(problem.say || problem);
      break;
    }
  }
  if (got > 0) await saveBot(db, "shelf", bot.shelf);
  return got > 0;
}

async function loadBot(db) {
  const { results } = await db.prepare("SELECT name, value FROM bot").all();
  const rows = Object.fromEntries(results.map((row) => [row.name, row.value]));
  const read = (name, other) => parse(rows[name], other);
  const look = Object.entries(read("look", {})).filter(([k, v]) => Object.hasOwn(LOOK, k) && v !== null && typeof v === typeof LOOK[k] && Array.isArray(v) === Array.isArray(LOOK[k]));
  const { used } = Object.fromEntries(look);
  setHome(rows.zone);
  // saved before 2.48, when one below the other was the normal way, so nobody picked it
  if (used && used.same === undefined && used.shape === "list") delete used.shape;
  return { rows, zone: ownZone, errors: shaped(ERRORS, read("errors", {})), club: shaped(CLUB, read("club", {})), share: shaped(SHARE, read("share", {})), menu: readMenu(rows.menu), app: read("app", null), place: read("place", null), emojis: read("emojis", {}), logo: read("logo", {}), shelf: read("shelf", {}), plugs: read("plugs", {}), git: shaped(structuredClone(GIT), read("git", {})), built: shaped(structuredClone(BUILT), read("built", {})), desk: shaped(structuredClone(DESK), read("tickets", {})), look: { ...LOOK, ...Object.fromEntries(look), used: { ...LOOK.used, ...Object.fromEntries(look).used }, game: shaped(LOOK.game, Object.fromEntries(look).game) } };
}

function saveBot(db, name, value) {
  return db.prepare("INSERT OR REPLACE INTO bot (name, value) VALUES (?, ?)").bind(name, typeof value === "string" ? value : JSON.stringify(value)).run();
}

async function addLogo(db, bot, token, again) {
  const now = Math.floor(Date.now() / 1000);
  if (!bot.app || (!again && (bot.logo.id || now - (bot.logo.tried || 0) < DAY))) return;
  const path = `/applications/${bot.app.id}/emojis`, name = "nyx_logo", { data } = await discord(token, "GET", path);
  const there = ((data && data.items) || []).find((e) => e.name === name);
  const made = there ? { ok: true, data: there } : await discord(token, "POST", path, { name, image: "data:image/png;base64," + LOGO });
  bot.logo = made.ok && made.data ? { id: made.data.id, name } : { tried: now };
  await saveBot(db, "logo", bot.logo);
}

// emojis that came later, for a bot that has the Nyx ones already
async function newFaces(db, bot, token) {
  if (!bot.app || Object.keys(bot.emojis).length < 20) return;
  for (const spot of ["post", "game"].filter((x) => !bot.emojis[x])) {
    const back = await fetch(`${LOOKS}faces/${spot}.gif`, { signal: AbortSignal.timeout(8000) }), body = back.ok ? await back.arrayBuffer() : new ArrayBuffer(0);
    if (body.byteLength > 262144 || new TextDecoder().decode(body.slice(0, 3)) !== "GIF") return;
    const made = await discord(token, "POST", `/applications/${bot.app.id}/emojis`, { name: "nyx_" + spot, image: "data:image/gif;base64," + base64(body) });
    if (!made.ok || !made.data) return;
    bot.emojis[spot] = { id: made.data.id, name: made.data.name, animated: true };
    await saveBot(db, "emojis", bot.emojis);
  }
}

const ABOUT = 2;
function introduce(theirs, logo) {
  const own = theirs.replace(/(Powered by Nyx UI|Created by Nyx): https:\/\/tazasa\.github\.io\/nyx-ui\/?/g, "").trim();
  if (own.includes(SITE)) return own;
  const sign = logo && logo.id ? `<:${logo.name}:${logo.id}>` : "\u2728", credit = `${sign} **Created by Nyx**\n${SITE}`;
  const whole = `**Keys, players and bans, right in Discord**\n\n\u{1F511} Make and manage keys\n\u{1F465} See who's online\n\u{1F6E1}\uFE0F Ban, unban and give trials\n\u{1F4CA} Live stats and daily reports\n\n${credit}`;
  if (!own) return whole;
  return own.length + whole.length + 2 <= 400 ? `${own}\n\n${whole}` : `${own.slice(0, 398 - credit.length)}\n\n${credit}`;
}

async function describe(db, token) {
  const { logo } = await loadBot(db), { ok, data } = await discord(token, "GET", "/applications/@me");
  if (!ok || !data) return;
  const was = data.description || "", now = introduce(was, logo);
  if (now !== was && !(await discord(token, "PATCH", "/applications/@me", { description: now })).ok) return;
  await saveBot(db, "about", String(ABOUT));
}

async function stillThere(db, bot, token) {
  const { ok, data } = await discord(token, "GET", `/applications/${bot.app.id}/emojis`);
  if (!ok || !data || !Array.isArray(data.items)) return;
  const there = new Set(data.items.map((e) => e.id)), left = Object.entries(bot.emojis).filter(([, e]) => there.has(e.id));
  if (left.length < Object.keys(bot.emojis).length) await saveBot(db, "emojis", (bot.emojis = Object.fromEntries(left)));
  if (bot.logo.id && !there.has(bot.logo.id)) await saveBot(db, "logo", (bot.logo = {}));
  const own = data.items.filter((e) => !/^nyx_/.test(e.name) && plain(e.name)).slice(0, 400);
  bot.shelf = Object.fromEntries(own.map((e) => [plain(e.name), { id: e.id, name: e.name, ...(e.animated ? { animated: true } : {}) }]));
  await saveBot(db, "shelf", bot.shelf);
}

async function fetchAll(db, bot, token) {
  const left = () => allLogos().filter((id) => !Object.hasOwn(bot.shelf, id));
  for (const id of left()) wanted.add(id);
  await stock(db, bot, token, gate ? 100 : 12);
  if (left().length === 0 || Math.floor(Date.now() / 1000) - Number(bot.rows.wish || 0) > DAY) await db.prepare("DELETE FROM bot WHERE name = 'wish'").run();
}

async function credits(db, secret) {
  const bot = await loadBot(db), today = String(Math.floor(Date.now() / 1000 / DAY));
  if (!bot.app) return;
  if (missing || bot.rows.checked !== today) {
    missing = false;
    await saveBot(db, "checked", today);
    await quietly(async () => stillThere(db, bot, await unseal(bot.rows.token, secret)));
  }
  if (bot.rows.wish) await quietly(async () => fetchAll(db, bot, await unseal(bot.rows.token, secret)));
  const list = JSON.stringify(commands(bot));
  let sum = list.length;
  for (let i = 0; i < list.length; i++) sum = (sum * 31 + list.charCodeAt(i)) % 2147483647;
  const old = !!bot.place && bot.rows.commands !== String(sum);
  if (bot.logo.id && Number(bot.rows.about) === ABOUT && !old) return;
  const token = await unseal(bot.rows.token, secret);
  await addLogo(db, bot, token);
  if (Number(bot.rows.about) !== ABOUT) {
    await quietly(() => newFaces(db, bot, token));
    await describe(db, token);
  }
  if (!old) return;
  await saveBot(db, "commands", String(sum));
  await sendCommands(bot, token);
}

function sayLeft(until, now) {
  return until > now ? sayTime(until - now) : "Expired";
}

function readDate(value) {
  if (value === null || value === undefined || value === "") return null;
  if (typeof value === "number" || /^\d+$/.test(value)) return Number(value) > 1e11 ? Math.floor(value / 1000) : Number(value);
  const at = Date.parse(/(Z|[+-]\d\d:?\d\d)$/.test(value) ? value : String(value).replace(" ", "T") + "Z");
  return Number.isNaN(at) ? null : Math.floor(at / 1000);
}

const soon = (seconds) => new Date(Date.now() + seconds * 1000).toISOString();
function later(key, seconds) {
  if (!key) throw trouble("This key is gone.");
  if (key.until === null) throw endless(seconds);
  return new Date(moved(key.until, seconds) * 1000).toISOString();
}

// a key's new end. Time can only be taken while some is left, a key without any is turned off instead
function moved(until, seconds) {
  const now = Math.floor(Date.now() / 1000), next = Math.max(until, now) + seconds;
  if (seconds < 0 && next < now + 60) throw trouble(until <= now ? "This key has ended already." : `This key only has ${sayTime(until - now)} left. Take less, or turn it off.`);
  return next;
}
const endless = (seconds) => trouble(seconds < 0 ? "This key is lifetime, so there's no time to take. You can turn it off instead." : "This key is lifetime already.");

async function several(count, name, one) {
  if (count > 10) throw trouble(`${name} makes keys one by one, so ask for 10 or less at a time.`);
  const made = [];
  try {
    while (made.length < count) made.push(await one());
  } catch (problem) {
    if (made.length === 0) throw problem;
  }
  return made;
}

function oneOf(list, wanted, name, kind) {
  const all = Array.isArray(list) ? list : [], many = kind === "policy" ? "policies" : kind + "s";
  if (all.length === 0) throw trouble(`Your ${name} account has no ${kind} yet. Make one in its dashboard first.`);
  const one = wanted ? all.find((x) => String(x.id) === wanted) : all.length === 1 ? all[0] : null;
  if (!one) throw trouble(`${wanted ? `There's no ${kind} with this ID.` : `You have ${all.length} ${many}.`} Put in one of these IDs: ${all.slice(0, 12).map((x) => `${x.id} is ${x.name}`).join(", ")}.`);
  return { more: String(one.id), says: String(one.name) };
}

const kept = new Map();
const KINDS = { all: ["All keys", ""], used: ["Used", "used"], fresh: ["Never used", "active"], over: ["Expired", ""], off: ["Turned off", "invalidated"] };

const SERVICES = {
  nyx: {
    name: "Nyx",
    open({ db, request }) {
      const go = async (ask) => {
        const back = await (await manage(request, db, ask)).json();
        if (!back.ok) throw trouble(back.message);
        return back;
      };
      const shape = (k) => ({ id: k.hash, title: k.hint + "...", note: k.note, who: k.account ? "Roblox ID " + k.account : "", account: k.account, lasts: k.lasts, left: k.left, off: k.off === 1, tied: k.account !== null });
      const list = async (find) => {
        const back = await go({ do: "list", kind: "all", find });
        return { keys: back.keys.map(shape), total: back.total };
      };
      return {
        make: async ({ count, lasts, note }) => (await go({ do: "make", count, note, lasts: lasts === 0 ? "lifetime" : Math.max(1, Math.round(lasts / 60)) + "m" })).made,
        find: async (text) => (await list(text)).keys,
        get: async (id) => (await list(id)).keys.find((k) => k.id === id) || null,
        filters: true,
        list: async (from, kind) => {
          const back = await list("");
          if (!KINDS[kind] || kind === "all") return { keys: back.keys.slice(from, from + 10), total: Math.min(back.total, 200) };
          const some = back.keys.filter((k) => (kind === "off" ? k.off : kind === "over" ? k.left === "Expired" : kind === "used" ? k.tied : !k.tied && !k.off && k.left !== "Expired"));
          return { keys: some.slice(from, from + 10), total: some.length };
        },
        off: (id) => go({ do: "off", id }),
        on: (id) => go({ do: "on", id }),
        free: (id) => go({ do: "free", id }),
        remove: (id) => go({ do: "delete", id }),
        more: async (id, seconds) => {
          const now = Math.floor(Date.now() / 1000);
          if (seconds < 0) {
            const row = await db.prepare(`SELECT until, ${LENGTH} AS lasts FROM keys WHERE hash = ?`).bind(id).first();
            if (!row) throw trouble("This key is gone.");
            if (row.until === null && !(row.lasts > 0)) throw endless(seconds);
            const next = moved(row.until ?? now + row.lasts, seconds), lasts = Math.max(60, row.lasts + seconds);
            await db.prepare("UPDATE keys SET lasts = ?1, until = CASE WHEN until IS NULL THEN NULL ELSE ?2 END WHERE hash = ?3").bind(lasts, next, id).run();
            return;
          }
          const done = await db.prepare(`UPDATE keys SET lasts = CASE WHEN until IS NULL OR until > ?2 THEN ${LENGTH} + ?1 ELSE ?1 END, until = CASE WHEN until IS NULL THEN NULL ELSE MAX(until, ?2) + ?1 END WHERE hash = ?3 AND (until IS NOT NULL OR ${LENGTH} > 0)`).bind(seconds, now, id).run();
          if (done.meta.changes < 1) throw endless(seconds);
        },
        online: () => online(db),
      };
    },
  },

  junkie: {
    name: "Junkie",
    fields: [{ id: "token", label: "API key", secret: true }, { id: "more", label: "Provider new keys start with, optional" }],
    open({ plug }) {
      const base = "https://api.jnkie.com/api/v2", mine = plug.token + " ";
      const go = async (method, path, body) => {
        if (method !== "GET") for (const name of [...kept.keys()]) if (name.startsWith(mine) && !name.startsWith(mine + "/services")) kept.delete(name);
        const back = await reach(base + path, { method, headers: { Authorization: "Bearer " + plug.token, "Content-Type": "application/json" }, body: body && JSON.stringify(body) }, "Junkie");
        if (back.status === 401) throw trouble("Junkie doesn't accept this API key. Copy it again from API keys in its dashboard.");
        if (back.status === 404) return null;
        const wrong = back.data && back.data.error;
        if (back.status === 403) throw trouble("Junkie doesn't allow that. " + (typeof wrong === "string" ? wrong : "The API key needs the permission Full API access."));
        if (!back.ok || !back.data) throw trouble("Junkie says: " + ((wrong && (wrong.message || wrong)) || "that didn't work."));
        return back.data;
      };
      const look = (path, seconds) => {
        const old = kept.get(mine + path);
        if (old && Date.now() - old.at < seconds * 1000 && Date.now() >= old.at) return old.data;
        if (kept.size > 300) kept.clear();
        const data = go("GET", path);
        kept.set(mine + path, { at: Date.now(), data });
        data.catch(() => kept.delete(mine + path));
        return data;
      };
      const at = (id) => "/keys/" + encodeURIComponent(id);
      const stampNow = () => new Date().toISOString().slice(0, 16).replace("T", " ") + ":00";
      const yes = (v) => v === true || v === 1;
      const shape = (k) => {
        const now = Math.floor(Date.now() / 1000), until = readDate(k.expires_at), made = readDate(k.created_at), first = readDate(k.used_at), length = k.validity_minutes > 0 ? k.validity_minutes * 60 : 0;
        const lasts = length > 0 ? sayTime(first && until !== null && until - first > length + 60 ? Math.round((until - first) / 60) * 60 : length) : until === null ? "Lifetime" : "";
        const tied = [...new Set([...(Array.isArray(k.keys_hwid) ? k.keys_hwid : []), ...(Array.isArray(k.hwids) ? k.hwids.map((h) => h && h.hwid) : [])].filter((h) => typeof h === "string" && h !== ""))];
        const used = !!k.used_at || tied.length > 0 || (yes(k.expiry_on_first_use) && until !== null);
        return {
          id: String(k.id), title: k.key_value, note: k.key_name || "", who: [k.roblox_username, k.discord_id && `<@${String(k.discord_id).replace(/\D/g, "")}>`].filter(Boolean), lasts,
          left: until !== null ? sayLeft(until, now) : k.validity_minutes > 0 && !used ? "Starts at first use" : "Lifetime",
          off: yes(k.is_invalidated), tied: tied.length > 0, devices: tied, until, since: first, used, minutes: k.validity_minutes || 0, premium: yes(k.is_premium),
          name: k.roblox_username || "", user: k.roblox_user_id ? String(k.roblox_user_id) : "",
          extra: [
            ["Service", k.service_name], ["Provider", k.provider_name], ["Folder", k.folder_name], ["Tier", yes(k.is_premium) ? "Premium" : "Standard"],
            ["Devices", yes(k.no_hwid) ? "No limit" : `${tied.length} of ${k.hwid_limit ?? 1}`], ["At the same time", k.max_sessions > 0 ? String(k.max_sessions) : ""], ["Executor", k.executor_name && k.executor_name !== "Unknown" ? k.executor_name : ""],
            ["Works once", yes(k.one_time_use) ? "Yes" : ""], ["Discord", yes(k.require_discord_redeem) ? (yes(k.discord_redeemed) ? "Redeemed" : "Has to be redeemed first") : ""],
            ["Made", made && `<t:${made}:d>`, true], ["First used", first && `<t:${first}:R>`, true],
          ],
        };
      };
      const get = async (id) => {
        const back = await go("GET", at(id));
        return back && back.key ? shape(back.key) : null;
      };
      const keys = (more, seconds = 15) => look("/keys?" + new URLSearchParams(more), seconds).then((back) => back || { keys: [], pagination: { total: 0 } });
      const known = async () => {
        const first = await keys({ limit: "100", page: "1", status: "used" }, 60);
        const more = Math.min(3, first.pagination.totalPages || 1);
        const rest = await Promise.all(Array.from({ length: more - 1 }, (_, i) => keys({ limit: "100", page: String(i + 2), status: "used" }, 60)));
        return [first, ...rest].flatMap((page) => page.keys).map(shape);
      };
      const places = async () => {
        const [providers, services] = await Promise.all([look("/providers", 300), look("/services?include_execution_count=true", 300)]);
        const names = new Map(((services || {}).services || []).map((s) => [s.id, s.name]));
        return ((providers || {}).providers || []).filter((p) => p.is_active !== false && p.is_active !== 0).slice(0, 24).map((p) => ({ id: String(p.id), name: String(p.name).slice(0, 60), service: p.service_id || null, about: String(names.get(p.service_id) || "").slice(0, 60) }));
      };
      const busy = async () => Object.entries((await look("/live-users", 15)).counts || {}).map(([id, n]) => [id, Number(n) || 0]).filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1]);
      const live = async () => {
        const counts = await busy(), some = counts.slice(0, 4);
        const lists = await Promise.all(some.map(([id]) => look(`/live-users/${encodeURIComponent(id)}?limit=50`, 15)));
        const all = lists.flatMap((l) => (l ? l.sessions : []));
        return { all, total: counts.reduce((sum, [, n]) => sum + n, 0), full: counts.length === some.length && some.every(([, n]) => n <= 50) };
      };
      const same = (a, b) => String(a || "").toLowerCase() === String(b || "").toLowerCase();
      const session = async (name) => {
        const lists = await Promise.all((await busy()).slice(0, 6).map(([id]) => look(`/live-users/${encodeURIComponent(id)}?` + new URLSearchParams({ limit: "50", search: name }), 15)));
        return lists.flatMap((l) => (l ? l.sessions : [])).filter((s) => same(s.robloxUsername, name));
      };
      const bans = async () => {
        const now = Math.floor(Date.now() / 1000);
        return (await look("/hwid-bans?limit=500", 60)).hwid_bans.map((b) => ({ id: String(b.id), name: "Junkie HWID " + cut(b.hwid), hwid: String(b.hwid), reason: b.reason || "", until: readDate(b.expires_at) })).filter((b) => b.until === null || b.until > now).map((b) => ({ ...b, left: b.until === null ? "Permanent" : sayTime(b.until - now) }));
      };
      const banAll = async (devices, { reason, lasts }) => {
        const made = [];
        for (const hwid of [...new Set(devices)].slice(0, 10)) made.push(String((await go("POST", "/hwid-bans", { hwid, ...(reason ? { reason } : {}), ...(lasts > 0 ? { expires_at: new Date(Date.now() + lasts * 1000).toISOString() } : {}) })).hwid_ban.id));
        return made;
      };
      return {
        filters: true,
        test: async () => {
          const all = await places();
          if (all.length === 0) throw trouble("Your Junkie account has no provider yet. Make one in its dashboard first.");
          const one = plug.more ? all.find((p) => p.id === plug.more || same(p.name, plug.more)) : all[0];
          if (!one) throw trouble("Junkie has no provider called that. Yours are: " + all.slice(0, 12).map((p) => p.name).join(", ") + ".");
          return { more: one.id, service: one.service, places: [one, ...all.filter((p) => p !== one)], says: all.length === 1 ? one.name : `${one.name} and ${all.length - 1} more` };
        },
        places,
        make: async ({ count, lasts, note, place, person }) => {
          const one = place ? (await places()).find((p) => p.id === place) : { id: plug.more, service: plug.service };
          if (!one) throw trouble("This provider isn't on Junkie anymore. Open the panel again.");
          return (await go("POST", "/keys/batch", {
            provider_id: Number(one.id), ...(one.service ? { service_id: one.service } : {}), amount: count, key_name: note || "Discord", validity_minutes: Math.ceil(lasts / 60), ...(lasts > 0 ? { expiry_on_first_use: true } : {}), ...(/^\d{17,19}$/.test(person || "") ? { discord_id: person } : {}),
          })).keys;
        },
        find: async (text) => {
          const discordId = (/^(?:<@!?)?(\d{17,20})>?$/.exec(text) || [])[1];
          if (discordId) return (await keys({ limit: "25", discord_id: discordId })).keys.map(shape);
          const one = await get(text);
          if (one) return [one];
          const part = (await keys({ limit: "25", key: text })).keys.map(shape);
          if (part.length > 0) return part;
          const low = text.toLowerCase().replace(/^@/, "");
          const folk = (await known()).filter((k) => k.name.toLowerCase().includes(low) || k.user === low || k.note.toLowerCase().includes(low));
          if (folk.length > 0 || text.length < 8) return folk.slice(0, 25);
          return (await keys({ limit: "25", hwid: text })).keys.map(shape);
        },
        get,
        list: async (from, kind) => {
          const back = await keys({ limit: "10", page: String(Math.floor(from / 10) + 1), ...(kind === "over" ? { expires_before: stampNow() } : KINDS[kind] && KINDS[kind][1] ? { status: KINDS[kind][1] } : {}) });
          return { keys: back.keys.map(shape), total: back.pagination.total };
        },
        off: (id) => go("PUT", at(id), { is_invalidated: true }),
        on: (id) => go("PUT", at(id), { is_invalidated: false }),
        free: (id) => go("POST", at(id) + "/reset-hwid"),
        remove: (id) => go("DELETE", at(id)),
        more: async (id, seconds) => {
          const key = await get(id);
          if (!key) throw trouble("This key is gone.");
          if (key.until !== null) return go("PUT", at(id), { expires_at: new Date(moved(key.until, seconds) * 1000).toISOString() });
          if (key.used || key.minutes === 0) throw endless(seconds);
          const minutes = key.minutes + Math.ceil(seconds / 60);
          if (minutes < 1) throw trouble(`This key only lasts ${sayTime(key.minutes * 60)}. Take less, or turn it off.`);
          return go("PUT", at(id), { validity_minutes: minutes });
        },
        premium: (id, on) => go("PUT", at(id), { is_premium: on }),
        edit: (id, { note, devices, sessions, discordId }) => go("PUT", at(id), { ...(note ? { key_name: note } : {}), ...(devices ? { hwid_limit: devices } : {}), ...(sessions !== null ? { max_sessions: sessions } : {}), ...(discordId ? { discord_id: discordId } : {}) }),
        ban: async (id, more) => {
          const key = await get(id);
          if (!key || key.devices.length === 0) throw trouble("Nobody used this key yet, so there's no device to ban.");
          await banAll(key.devices, more);
        },
        banWho: async ({ name, user }, more) => {
          const [now, folk] = await Promise.all([name ? session(name) : [], known()]);
          return banAll([...now.map((s) => s.hwid), ...folk.filter((k) => (name && same(k.name, name)) || (user && k.user === user)).flatMap((k) => k.devices)].filter(Boolean), more);
        },
        banHwid: (hwid, more) => banAll([hwid], more),
        bans,
        why: async ({ key, device, user, name }) => {
          const all = await bans(), pick = (fits) => all.filter(fits).sort((a, b) => (b.reason !== "") - (a.reason !== ""))[0];
          if (all.length === 0) return null;
          const marks = device ? await Promise.all(all.map((b) => hash("nyx-device|" + b.hwid))) : [], mine = pick((b) => marks[all.indexOf(b)] === device && device);
          if (mine) return mine;
          const one = key ? await get(key) : null, tied = one && one.title === key ? pick((b) => one.devices.some((d) => same(d, b.hwid))) : null;
          if (tied) return tied;
          const theirs = (await known()).filter((k) => (user && k.user === user) || (name && same(k.name, name))).flatMap((k) => k.devices);
          return pick((b) => theirs.some((d) => same(d, b.hwid))) || null;
        },
        unban: (id) => go("DELETE", "/hwid-bans/" + encodeURIComponent(id)),
        online: async () => {
          const { all, total, full } = await live(), folk = new Map();
          for (const s of all) folk.set((s.robloxUsername || "?" + s.sessionId).toLowerCase(), { name: s.robloxUsername || "?", about: s.executorName && s.executorName !== "Unknown" ? s.executorName : "", open: s.robloxUsername || "" });
          return { total: full ? folk.size : Math.max(folk.size, total), names: [...folk.values()], full };
        },
        playing: async () => (await live()).all.map((s) => ({ key: String(s.key || ""), name: String(s.robloxUsername || "") })),
        people: async () => {
          const folk = new Map();
          for (const k of await known()) if (k.name && !folk.has(k.name.toLowerCase())) folk.set(k.name.toLowerCase(), { name: k.name, user: k.user, key: k.id, left: k.off ? "Turned off" : k.left, devices: k.devices });
          return [...folk.values()];
        },
        person: async (name) => {
          const [now, folk] = await Promise.all([session(name), known()]), s = now[0];
          const key = folk.find((k) => same(k.name, name)) || (s && s.key ? await get(s.key) : null);
          if (!s && !key) return null;
          return { name: (s && s.robloxUsername) || key.name || name, user: (key && key.user) || "", key, devices: [...new Set([...now.map((one) => one.hwid), ...(key ? key.devices : [])].filter(Boolean).map(String))], on: !!s, since: s ? Number(s.created) || null : null, app: s && s.executorName !== "Unknown" ? s.executorName : "", place: s && /^\d+$/.test(String(s.placeId || "")) ? String(s.placeId) : "" };
        },
        sum: async () => {
          const one = { limit: "1", page: "1" };
          const [all, used, over, { all: sessions, ...on }, stops, { services = [] }, { providers = [] }] = await Promise.all([keys(one), keys({ ...one, status: "used" }), keys({ ...one, status: "used", expires_before: stampNow() }), live(), bans(), look("/services?include_execution_count=true", 300), look("/providers", 300)]);
          const folk = used.pagination.total <= 300 ? await known() : null, now = Math.floor(Date.now() / 1000);
          const most = (pick) => {
            const n = new Map();
            for (const s of sessions) if (pick(s)) n.set(pick(s), (n.get(pick(s)) || 0) + 1);
            return [...n].sort((a, b) => b[1] - a[1]).slice(0, 5);
          };
          return {
            keys: all.pagination.total, used: folk ? folk.filter((k) => !k.off && (k.until === null || k.until > now)).length : Math.max(0, used.pagination.total - over.pagination.total), online: on.total, blocked: stops.length,
            starts: services.reduce((n, s) => n + (Number(s.execution_count) || 0), 0),
            apps: most((s) => (s.executorName !== "Unknown" ? s.executorName : "")),
            services: services.map((s) => ({ name: s.name, starts: Number(s.execution_count) || 0, about: [yes(s.is_premium) && "Premium only", yes(s.keyless_mode) && "no key needed"].filter(Boolean).join(", ") })),
            providers: providers.map((p) => ({ name: p.name, about: [p.key_valid_minutes > 0 ? sayTime(p.key_valid_minutes * 60) : "", p.hwid_limit > 1 ? `${p.hwid_limit} devices` : "", p.is_active === false || p.is_active === 0 ? "switched off" : ""].filter(Boolean).join(", ") })),
          };
        },
      };
    },
  },

  keyauth: {
    name: "KeyAuth",
    fields: [{ id: "token", label: "Seller key", secret: true }, { id: "more", label: "Level for new keys", start: "1" }],
    open({ plug }) {
      const go = async (type, more = {}) => {
        const { data } = await reach("https://keyauth.win/api/seller/?" + new URLSearchParams({ sellerkey: plug.token, type, format: "json", ...more }), {}, "KeyAuth");
        if (data && data.success === true) return data;
        const said = data && typeof data.message === "string" ? data.message : "";
        if (/no application found|seller key/i.test(said)) throw trouble("KeyAuth doesn't accept this seller key. Copy it again from the seller settings. It needs KeyAuth's seller plan.");
        if (/not found|no .*found|doesn.t exist/i.test(said)) return null;
        throw trouble("KeyAuth says: " + (said || "that didn't work."));
      };
      const shape = (k, id) => {
        const now = Math.floor(Date.now() / 1000), until = readDate(k.expires ?? k.expiry), said = String(k.status || "");
        const user = k.usedby || k.used_by || "";
        return {
          id: String(k.key || id), title: String(k.key || id), note: k.note || "", who: user ? String(user) : "", lasts: "",
          left: until !== null && until > 1e9 ? sayLeft(until, now) : said, off: /ban/i.test(said) || Number(k.banned) > 0, tied: user !== "",
          user, until: until !== null && until > 1e9 ? until : null, extra: [["Status", said], ["Level", k.level], ["Made by", k.createdby || k.genby], ["Made", k.creationdate]],
        };
      };
      const get = async (id) => {
        const back = await go("info", { key: id });
        return back ? shape(back, id) : null;
      };
      return {
        test: async () => {
          if (plug.more && !/^\d{1,9}$/.test(plug.more)) throw trouble("The level has to be a number, like 1.");
          await go("stats");
          return { more: plug.more || "1", says: "Level " + (plug.more || "1") };
        },
        make: async ({ count, lasts, note }) => {
          if (lasts === 0) throw trouble("KeyAuth has no lifetime here. Use a long time instead, like 10y.");
          if (lasts % DAY !== 0) throw trouble("KeyAuth only counts whole days. Use a time like 1d or 30d.");
          const back = await go("add", { expiry: String(lasts / DAY), mask: "******-******-******-******-******-******", level: plug.more, amount: String(count), character: "2", note });
          const keys = [back.keys ?? back.key].flat().filter((k) => typeof k === "string" && k !== "");
          if (keys.length === 0) throw trouble("KeyAuth made the keys but didn't send them. Look in its dashboard.");
          return keys;
        },
        find: async (text) => {
          const one = await get(text);
          return one ? [one] : [];
        },
        get,
        list: async (from) => {
          const keys = ((await go("fetchallkeys")) || {}).keys || [];
          return { keys: keys.slice(from, from + 10).map((k) => shape(typeof k === "string" ? { key: k } : k)), total: keys.length };
        },
        off: (id) => go("ban", { key: id, reason: OFF_WORDS, userToo: "true" }),
        on: (id) => go("unban", { key: id }),
        free: async (id) => {
          const key = await get(id);
          if (!key || !key.user) throw trouble("Nobody used this key yet.");
          return go("resetuser", { user: key.user });
        },
        remove: (id) => go("del", { key: id, userToo: "true" }),
        online: async () => {
          const all = ((await go("fetchallsessions")) || {}).sessions || [];
          return { total: all.length, names: all.slice(0, 50).map((s) => ({ name: String(s.credential || s.username || "Not signed in yet"), about: "" })) };
        },
        sum: async () => {
          const [keys, on] = await Promise.all([go("fetchallkeys"), go("fetchallsessions")]), all = (keys || {}).keys || [];
          return { keys: all.length, used: all.filter((k) => k && /^used/i.test(String(k.status || ""))).length, online: ((on || {}).sessions || []).length, blocked: null, starts: null };
        },
      };
    },
  },

  luarmor: {
    name: "Luarmor",
    lacks: ["online"],
    fields: [{ id: "token", label: "API key", secret: true }, { id: "more", label: "Project ID, if you have more than one" }],
    open({ plug }) {
      const go = async (method, path, body) => {
        const { status, ok, data } = await reach("https://api.luarmor.net/v3" + path, { method, headers: { Authorization: plug.token, "Content-Type": "application/json" }, body: body && JSON.stringify(body) }, "Luarmor");
        if (!data) throw trouble("Luarmor only answers addresses you allowed. Add this server's IP address in your Luarmor profile. That needs a host with a fixed one, so it doesn't work on Cloudflare.");
        const said = typeof data.message === "string" ? data.message : "";
        if (/api key/i.test(said)) throw trouble("Luarmor doesn't accept this API key. Copy it again from your Luarmor profile.");
        if (status === 404 && !/project/i.test(said)) return null;
        if (!ok || data.success !== true) throw trouble("Luarmor says: " + (said || "that didn't work."));
        return data;
      };
      const users = (what) => `/projects/${encodeURIComponent(plug.more)}/users${what || ""}`;
      const shape = (u) => {
        const now = Math.floor(Date.now() / 1000), until = u.auth_expire > 0 ? u.auth_expire : null, device = !!u.identifier, off = Number(u.banned) > 0;
        return {
          id: u.user_key, title: u.user_key, note: u.note || "", who: u.discord_id ? [`<@${String(u.discord_id).replace(/\D/g, "")}>`] : device ? "One device" : "", lasts: "",
          left: until !== null ? sayLeft(until, now) : device ? "Lifetime" : "Not used yet", off, tied: device && u.status !== "reset", devices: device ? [String(u.identifier)] : [], until, used: device, unban: u.unban_token, why: off ? { reason: String(u.ban_reason || ""), until: u.ban_expire > now ? u.ban_expire : null } : null,
          extra: [["Runs", u.total_executions ? String(u.total_executions) : ""], ["Reason", off ? u.ban_reason : ""]],
        };
      };
      const ask = async (what) => ((await go("GET", users("?" + new URLSearchParams(what)))) || { users: [] }).users.filter((u) => u.user_key).map(shape);
      const get = async (id) => (await ask({ user_key: id })).find((k) => k.id === id) || null;
      const ban = (id, reason, lasts) => go("POST", users("/blacklist"), { user_key: id, ban_reason: reason, ban_expire: lasts > 0 ? Math.floor(Date.now() / 1000) + lasts : -1 });
      return {
        test: async () => {
          const { projects = [] } = (await go("GET", `/keys/${encodeURIComponent(plug.token)}/details`)) || {};
          return oneOf(projects, plug.more, "Luarmor", "project");
        },
        make: ({ count, lasts, note }) => {
          if (lasts % DAY !== 0) throw trouble("Luarmor only counts whole days. Use a time like 1d or 30d.");
          return several(count, "Luarmor", async () => (await go("POST", users(), { ...(lasts > 0 ? { key_days: lasts / DAY } : {}), note })).user_key);
        },
        find: async (text) => {
          const one = await get(text);
          return one ? [one] : (await ask({ search: text, from: 0, until: 25 })).slice(0, 25);
        },
        get,
        list: async (from) => {
          const some = await ask({ from, until: from + 11 });
          return { keys: some.slice(0, 10), next: some.length > 10 };
        },
        off: (id) => ban(id, OFF_WORDS, 0),
        on: async (id) => {
          const key = await get(id);
          if (!key || !key.unban) throw trouble("This key isn't banned.");
          return go("GET", users("/unban?" + new URLSearchParams({ unban_token: key.unban })));
        },
        free: (id) => go("POST", users("/resethwid"), { user_key: id, force: true }),
        remove: (id) => go("DELETE", users("?" + new URLSearchParams({ user_key: id }))),
        more: async (id, seconds) => {
          const key = await get(id);
          if (!key) throw trouble("This key is gone.");
          if (key.until === null) throw key.used ? endless(seconds) : trouble("Luarmor starts the time at the first use. Change it after that.");
          return go("PATCH", users(), { user_key: id, auth_expire: moved(key.until, seconds) });
        },
        ban: (id, { reason, lasts }) => ban(id, reason || NO_REASON, lasts),
        why: async ({ key }) => ((key && (await get(key))) || { why: null }).why,
      };
    },
  },

  keygen: {
    name: "Keygen",
    lacks: ["online"],
    fields: [{ id: "token", label: "Admin or product token", secret: true }, { id: "account", label: "Account" }, { id: "more", label: "Policy ID, if you have more than one" }],
    open({ plug }) {
      const go = async (method, path, body) => {
        const { status, ok, data } = await reach(`https://api.keygen.sh/v1/accounts/${encodeURIComponent(plug.account)}${path}`, { method, headers: { Authorization: "Bearer " + plug.token, Accept: "application/vnd.api+json", ...(body ? { "Content-Type": "application/vnd.api+json" } : {}) }, body: body && JSON.stringify(body) }, "Keygen");
        const wrong = data && data.errors && data.errors[0], said = wrong ? String(wrong.detail || wrong.title || "") : "";
        if (status === 401) throw trouble("Keygen doesn't accept this token. Make a new one in its dashboard.");
        if (status === 404 && /account/i.test(said)) throw trouble("Keygen doesn't know this account. Use its ID or the name in your dashboard's address.");
        if (status === 404) return null;
        if (!ok) throw trouble("Keygen says: " + (said || "that didn't work."));
        return data || {};
      };
      const at = (id, what) => `/licenses/${encodeURIComponent(id)}${what || ""}`;
      const shape = (l) => {
        const a = l.attributes, now = Math.floor(Date.now() / 1000), until = readDate(a.expiry), tied = (((l.relationships || {}).machines || {}).meta || {}).count || 0;
        return {
          id: l.id, title: a.key, note: a.name || "", who: null, lasts: "", left: until !== null ? sayLeft(until, now) : "Lifetime", off: a.suspended === true || a.status === "BANNED", tied: tied > 0, until,
          extra: [["Status", a.status ? a.status.toLowerCase() : ""], ["Devices", tied ? String(tied) : ""], ["Uses", a.uses ? String(a.uses) : ""]],
        };
      };
      const get = async (id) => {
        const back = await go("GET", at(id));
        return back ? shape(back.data) : null;
      };
      return {
        test: async () => {
          const { data = [] } = (await go("GET", "/policies?limit=100")) || {};
          return oneOf(data.map((p) => ({ id: p.id, name: p.attributes.name })), plug.more, "Keygen", "policy");
        },
        make: ({ count, lasts, note }) => several(count, "Keygen", async () => (await go("POST", "/licenses", { data: {
          type: "licenses", attributes: { ...(note ? { name: note } : {}), expiry: lasts > 0 ? soon(lasts) : null }, relationships: { policy: { data: { type: "policies", id: plug.more } } },
        } })).data.attributes.key),
        find: async (text) => [await get(text)].filter(Boolean),
        get,
        list: async (from) => {
          const { data } = await go("GET", "/licenses?limit=100");
          return { keys: data.slice(from, from + 10).map(shape), ...(data.length < 100 ? { total: data.length } : { next: from + 10 < 100 }) };
        },
        off: (id) => go("POST", at(id, "/actions/suspend")),
        on: (id) => go("POST", at(id, "/actions/reinstate")),
        free: async (id) => {
          const { data } = await go("GET", at(id, "/machines?limit=20"));
          for (const m of data) await go("DELETE", "/machines/" + encodeURIComponent(m.id));
        },
        remove: (id) => go("DELETE", at(id)),
        more: async (id, seconds) => go("PATCH", at(id), { data: { type: "licenses", attributes: { expiry: later(await get(id), seconds) } } }),
      };
    },
  },

  keyforge: {
    name: "Keyforge",
    lacks: ["list", "online"],
    fields: [{ id: "token", label: "API key", secret: true }, { id: "more", label: "Product ID, if you have more than one" }],
    open({ plug }) {
      const go = async (method, path, key, body) => {
        const { status, ok, data } = await reach("https://keyforge.dev/api/v1" + path, { method, headers: { Authorization: "Bearer " + plug.token, ...(key ? { "License-Key": key } : {}), ...(body ? { "Content-Type": "application/json" } : {}) }, body: body && JSON.stringify(body) }, "Keyforge");
        if (status === 401 || status === 403) throw trouble("Keyforge doesn't accept this API key. Make a new one in its dashboard.");
        if (status === 404) return null;
        const wrong = data && data.error;
        if (!ok) throw trouble("Keyforge says: " + ((wrong && (wrong.message || (typeof wrong === "string" && wrong))) || "that didn't work."));
        return data || {};
      };
      const get = async (id) => {
        if (!/^[\x21-\x7e]{1,100}$/.test(id)) return null;
        const k = await go("GET", "/licenses", id);
        if (!k || !k.key) return null;
        const now = Math.floor(Date.now() / 1000), until = readDate(k.expiresAt), devices = (Array.isArray(k.activeDevices) ? k.activeDevices : []).map((d) => String((d && d.identifier) || d || "")).filter((d) => d && d !== "[object Object]"), on = Array.isArray(k.activeDevices) ? k.activeDevices.length : 0;
        return { id: k.key, title: k.key, note: "", who: on ? (on === 1 ? "One device" : on + " devices") : "", lasts: "", left: until !== null ? sayLeft(until, now) : "Lifetime", off: k.revoked === true, tied: on > 0, devices, until, extra: [["Devices allowed", k.maxDevices ? String(k.maxDevices) : ""]] };
      };
      return {
        noNotes: true,
        test: async () => oneOf(await go("GET", "/products"), plug.more, "Keyforge", "product"),
        make: ({ count, lasts }) => several(count, "Keyforge", async () => (await go("POST", "/licenses", "", { productId: plug.more, type: lasts > 0 ? "timed" : "perpetual", expiresAt: lasts > 0 ? soon(lasts) : null, maxDevices: 1, email: null })).key),
        find: async (text) => [await get(text)].filter(Boolean),
        get,
        off: (id) => go("PATCH", "/licenses", id, { revoked: true }),
        on: (id) => go("PATCH", "/licenses", id, { revoked: false }),
        free: (id) => go("POST", "/licenses/devices/reset", id),
        remove: (id) => go("DELETE", "/licenses", id),
        more: async (id, seconds) => go("PATCH", "/licenses", id, { expiresAt: later(await get(id), seconds) }),
      };
    },
  },

  licensegate: {
    name: "LicenseGate",
    old: true,
    lacks: ["online"],
    fields: [{ id: "token", label: "API key", secret: true }, { id: "link", label: "Its address, if you host it yourself" }],
    open({ plug }) {
      const root = (plug.link || "https://api.licensegate.io").replace(/\/+$/, "");
      const go = async (method, path, body) => {
        const { status, ok, data } = await reach(root + "/admin/licenses" + path, { method, headers: { Authorization: plug.token, "Content-Type": "application/json" }, body: body && JSON.stringify(body) }, "LicenseGate");
        if (status === 401) throw trouble("LicenseGate doesn't accept this API key. Make a new one in its settings.");
        if (status === 404) return null;
        if (!ok || !data) throw trouble("LicenseGate says: " + ((data && (data.details || data.error)) || "that didn't work."));
        return data;
      };
      const shape = (l) => {
        const now = Math.floor(Date.now() / 1000), until = readDate(l.expirationDate);
        return { id: String(l.id), title: l.licenseKey, note: l.notes || l.name || "", who: null, lasts: "", left: until !== null ? sayLeft(until, now) : "Lifetime", off: l.active === false, tied: false, until, extra: [["Scope", l.licenseScope], ["Most connections", l.ipLimit ? String(l.ipLimit) : ""]] };
      };
      const get = async (id) => {
        const one = await go("GET", "/" + encodeURIComponent(id));
        return one ? shape(one) : null;
      };
      return {
        test: async () => {
          if (plug.link && !/^https?:\/\/[^\s"'<>]+$/.test(plug.link)) throw trouble("The address has to start with https://");
          const back = await go("GET", "?take=1");
          if (!back || typeof back.count !== "number") throw trouble("That isn't a LicenseGate server.");
          return { says: `${back.count} ${back.count === 1 ? "key" : "keys"}` };
        },
        make: ({ count, lasts, note }) => several(count, "LicenseGate", async () => (await go("POST", "", { active: true, name: note || "Discord", notes: note, expirationDate: lasts > 0 ? soon(lasts) : null })).licenseKey),
        find: async (text) => {
          const one = await go("GET", "/key/" + encodeURIComponent(text));
          return one ? [shape(one)] : [];
        },
        exact: async (text) => {
          const one = await go("GET", "/key/" + encodeURIComponent(text));
          return one ? shape(one) : null;
        },
        get,
        list: async (from) => {
          const { licenses, count } = await go("GET", `?take=10&skip=${from}`);
          return { keys: licenses.map(shape), total: count };
        },
        off: (id) => go("PATCH", "/" + encodeURIComponent(id), { active: false }),
        on: (id) => go("PATCH", "/" + encodeURIComponent(id), { active: true }),
        remove: (id) => go("DELETE", "/" + encodeURIComponent(id)),
        more: async (id, seconds) => go("PATCH", "/" + encodeURIComponent(id), { expirationDate: later(await get(id), seconds) }),
      };
    },
  },

  lemonsqueezy: {
    name: "Lemon Squeezy",
    old: true,
    lacks: ["make", "online"],
    fields: [{ id: "token", label: "API key", secret: true }, { id: "more", label: "Product ID, to only see its keys" }],
    open({ plug }) {
      const go = async (method, path, body) => {
        const { status, ok, data } = await reach("https://api.lemonsqueezy.com/v1/license-keys" + path, { method, headers: { Authorization: "Bearer " + plug.token, Accept: "application/vnd.api+json", "Content-Type": "application/vnd.api+json" }, body: body && JSON.stringify(body) }, "Lemon Squeezy");
        if (status === 401 || status === 403) throw trouble("Lemon Squeezy doesn't accept this API key. Make a new one under Settings, API.");
        if (status === 404) return null;
        const wrong = data && data.errors && data.errors[0];
        if (!ok || !data) throw trouble("Lemon Squeezy says: " + ((wrong && (wrong.detail || wrong.title)) || "that didn't work."));
        return data;
      };
      const shape = (l) => {
        const a = l.attributes, now = Math.floor(Date.now() / 1000), until = readDate(a.expires_at);
        return { id: String(l.id), title: a.key, note: "", who: a.user_name || "", lasts: "", left: until !== null ? sayLeft(until, now) : "Lifetime", off: a.status === "disabled" || a.disabled === true || a.disabled === 1, tied: false, until, extra: [["Status", a.status_formatted || a.status], ["Order", a.order_id ? String(a.order_id) : ""]] };
      };
      const get = async (id) => {
        const back = await go("GET", "/" + encodeURIComponent(id));
        return back ? shape(back.data) : null;
      };
      const page = (from, size) => go("GET", "?" + new URLSearchParams({ "page[number]": String(Math.floor(from / size) + 1), "page[size]": String(size), ...(plug.more ? { "filter[product_id]": plug.more } : {}) }));
      const change = (id, attributes) => go("PATCH", "/" + encodeURIComponent(id), { data: { type: "license-keys", id, attributes } });
      return {
        test: async () => {
          if (plug.more && !/^\d{1,15}$/.test(plug.more)) throw trouble("The product ID is only a number.");
          const { meta } = (await page(0, 1)) || {};
          const n = (meta && meta.page && meta.page.total) || 0;
          return { says: `${n} ${n === 1 ? "key" : "keys"} sold` };
        },
        exact: async (text) => {
          const { data } = await reach("https://api.lemonsqueezy.com/v1/licenses/validate", { method: "POST", headers: { Accept: "application/json", "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ license_key: text }).toString() }, "Lemon Squeezy");
          return data && data.license_key ? get(String(data.license_key.id)) : null;
        },
        find: async (text) => {
          const { data } = await reach("https://api.lemonsqueezy.com/v1/licenses/validate", { method: "POST", headers: { Accept: "application/json", "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ license_key: text }).toString() }, "Lemon Squeezy");
          return data && data.license_key ? [await get(String(data.license_key.id))].filter(Boolean) : [];
        },
        get,
        list: async (from) => {
          const back = await page(from, 10);
          return { keys: back.data.map(shape), total: back.meta.page.total };
        },
        off: (id) => change(id, { disabled: true }),
        on: (id) => change(id, { disabled: false }),
        more: async (id, seconds) => change(id, { expires_at: later(await get(id), seconds) }),
      };
    },
  },

  polar: {
    name: "Polar",
    lacks: ["make", "online"],
    fields: [{ id: "token", label: "Access token", secret: true }, { id: "more", label: "Organization ID" }],
    open({ plug }) {
      const go = async (method, path, body) => {
        const { status, ok, data } = await reach("https://api.polar.sh/v1" + path, { method, headers: { Authorization: "Bearer " + plug.token, "Content-Type": "application/json" }, body: body && JSON.stringify(body) }, "Polar");
        if (status === 401) throw trouble("Polar doesn't accept this token. Make a new one in your organization's settings.");
        if (status === 403) throw trouble("Polar doesn't allow that. The token needs license_keys:read and license_keys:write.");
        if (status === 404) return null;
        if (!ok || !data) throw trouble(status === 422 ? "Polar says something isn't right. Check the organization ID." : "Polar says: " + ((data && typeof data.detail === "string" && data.detail) || "that didn't work."));
        return data;
      };
      const shape = (k) => {
        const now = Math.floor(Date.now() / 1000), until = readDate(k.expires_at);
        return { id: k.id, title: k.key, note: "", who: (k.customer && k.customer.name) || null, lasts: "", left: until !== null ? sayLeft(until, now) : "Lifetime", off: k.status !== "granted", tied: false, until, usage: k.usage, extra: [["Checked", k.validations ? k.validations + " times" : ""]] };
      };
      const get = async (id) => {
        const one = await go("GET", "/license-keys/" + encodeURIComponent(id));
        return one ? shape(one) : null;
      };
      const page = (from, size) => go("GET", "/license-keys/?" + new URLSearchParams({ organization_id: plug.more, page: String(Math.floor(from / size) + 1), limit: String(size) }));
      const change = async (id, what) => {
        const key = await get(id);
        if (!key) throw trouble("This key is gone.");
        return go("PATCH", "/license-keys/" + encodeURIComponent(id), { usage: key.usage || 0, ...(typeof what === "function" ? what(key) : what) });
      };
      return {
        test: async () => {
          if (!/^[0-9a-f-]{36}$/i.test(plug.more)) throw trouble("Put in your organization ID. It looks like 1a2b3c4d-1a2b-1a2b-1a2b-1a2b3c4d5e6f.");
          const back = await page(0, 1), n = back ? back.pagination.total_count : 0;
          return { says: `${n} ${n === 1 ? "key" : "keys"} sold` };
        },
        exact: async (text) => {
          const one = await go("POST", "/customer-portal/license-keys/validate", { key: text, organization_id: plug.more });
          return one ? get(one.id) : null;
        },
        find: async (text) => {
          const one = await go("POST", "/customer-portal/license-keys/validate", { key: text, organization_id: plug.more });
          if (one) return [await get(one.id)].filter(Boolean);
          return (await page(0, 100)).items.filter((k) => k.key === text).map(shape);
        },
        get,
        list: async (from) => {
          const { items, pagination } = await page(from, 10);
          return { keys: items.map(shape), total: pagination.total_count };
        },
        off: (id) => change(id, { status: "disabled" }),
        on: (id) => change(id, { status: "granted" }),
        more: (id, seconds) => change(id, (key) => ({ expires_at: later(key, seconds) })),
      };
    },
  },

  gumroad: {
    name: "Gumroad",
    lacks: ["make", "list", "online"],
    fields: [{ id: "token", label: "Access token", secret: true }, { id: "more", label: "Product ID" }],
    open({ plug }) {
      const go = async (method, path, values) => {
        const form = new URLSearchParams(values).toString();
        const { status, data } = await reach("https://api.gumroad.com/v2" + path + (method === "GET" ? "?" + form : ""), { method, headers: { Accept: "application/json", ...(method === "GET" ? {} : { "Content-Type": "application/x-www-form-urlencoded" }) }, body: method === "GET" ? undefined : form }, "Gumroad");
        if (status === 401 || status === 403) throw trouble("Gumroad doesn't accept this access token. It needs the scope edit_products.");
        return data || {};
      };
      const get = async (id) => {
        const { success, message, purchase: p = {}, uses } = await go("POST", "/licenses/verify", { product_id: plug.more, license_key: id, increment_uses_count: "false" }), off = /disabled/i.test(message || "");
        if (success !== true && !off) return null;
        const now = Math.floor(Date.now() / 1000), over = [p.subscription_ended_at, p.subscription_cancelled_at, p.subscription_failed_at].map(readDate).find((at) => at !== null && at <= now);
        const back = p.refunded || p.chargebacked;
        return { id, title: id, note: "", who: null, lasts: "", left: back ? "Refunded" : over ? "Membership ended" : p.subscription_id ? "As long as they pay" : "Lifetime", off, tied: false, extra: [["Uses", uses ? String(uses) : ""], ["Bought", readDate(p.sale_timestamp) ? new Date(readDate(p.sale_timestamp) * 1000).toISOString().slice(0, 10) : ""]] };
      };
      const change = async (what, id) => {
        const { success, message } = await go("PUT", "/licenses/" + what, { access_token: plug.token, product_id: plug.more, license_key: id });
        if (success !== true) throw trouble("Gumroad says: " + (message || "that didn't work."));
      };
      return {
        test: async () => {
          if (!plug.more) throw trouble("Put in your product ID. It's in the license key block on the product's Content tab.");
          const { success, product } = await go("GET", "/products/" + encodeURIComponent(plug.more), { access_token: plug.token });
          if (success !== true || !product) throw trouble("Gumroad accepts the token, but you have no product with this ID.");
          return { says: product.name };
        },
        find: async (text) => [await get(text)].filter(Boolean),
        get,
        off: (id) => change("disable", id),
        on: (id) => change("enable", id),
      };
    },
  },

  custom: {
    name: "Own API",
    fields: [{ id: "link", label: "Address, https://" }, { id: "token", label: "Password it expects", secret: true }],
    open({ plug }) {
      const go = async (ask) => {
        const { data } = await reach(plug.link, { method: "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer " + plug.token }, body: JSON.stringify(ask) }, "Your API");
        if (!data || data.ok !== true) throw trouble(data && typeof data.message === "string" ? data.message.slice(0, 300) : "Your API has to answer with { \"ok\": true }.");
        return data;
      };
      const shape = (k) => ({ id: String(k.id), title: String(k.title || k.id), note: String(k.note || ""), who: String(k.who || ""), lasts: String(k.lasts || ""), left: String(k.left || ""), off: k.off === true, tied: k.tied !== false, until: Number(k.until) > 0 ? Math.floor(Number(k.until)) : null, since: Number(k.since) > 0 ? Math.floor(Number(k.since)) : null, devices: (Array.isArray(k.devices) ? k.devices : []).map(String).slice(0, 20) });
      const keys = (back) => (Array.isArray(back.keys) ? back.keys : []);
      return {
        test: async () => {
          if (!/^https:\/\/[^\s"'<>]+$/.test(plug.link)) throw trouble("The address has to start with https://");
          const back = await go({ do: "test" });
          return { says: new URL(plug.link).host, can: Array.isArray(back.can) ? back.can.map(String).slice(0, 20) : undefined };
        },
        make: async ({ count, lasts, note }) => keys(await go({ do: "make", count, lasts, note })).map(String),
        exact: async (find) => keys(await go({ do: "find", find })).map(shape).find((k) => k.title === find) || null,
        find: async (find) => keys(await go({ do: "find", find })).map(shape),
        get: async (id) => keys(await go({ do: "get", id })).map(shape)[0] || null,
        list: async (from) => {
          const back = await go({ do: "list", from, count: 10 });
          return { keys: keys(back).slice(0, 10).map(shape), total: Number(back.total) || keys(back).length };
        },
        off: (id) => go({ do: "off", id }),
        on: (id) => go({ do: "on", id }),
        free: (id) => go({ do: "free", id }),
        remove: (id) => go({ do: "remove", id }),
        more: (id, seconds) => go({ do: "more", id, seconds }),
        ban: (id, { reason, lasts }) => go({ do: "ban", id, reason, lasts }),
        online: async () => {
          const back = await go({ do: "online" });
          const names = (Array.isArray(back.names) ? back.names : []).map((n) => ({ name: String(n), about: "" }));
          return { total: Number(back.total) || names.length, names };
        },
      };
    },
  },
};

const EMOJIS = {
  nyx: "\u{1F319}", ok: "\u2705", no: "\u26D4", key: "\u{1F511}", new: "\u2728", search: "\u{1F50E}", list: "\u{1F4CB}", player: "\u{1F464}", online: "\u{1F7E2}",
  ban: "\u{1F528}", unban: "\u{1F54A}\uFE0F", trial: "\u23F3", time: "\u23F0", off: "\u{1F512}", on: "\u{1F513}", reset: "\u267B\uFE0F", trash: "\u{1F5D1}\uFE0F", refresh: "\u{1F504}", note: "\u{1F4DD}", gift: "\u{1F381}",
  warn: "\u26A0\uFE0F", stats: "\u{1F4CA}", star: "\u2B50", bell: "\u{1F514}", server: "\u{1F5A5}\uFE0F", offline: "\u26AB", rocket: "\u{1F680}", gear: "\u2699\uFE0F", post: "\u{1F4E3}", game: "\u{1F3AE}",
};
const EMOJI_NAMES = {
  nyx: ["logo", "moon", "crown"], ok: ["yes", "check", "checkmark", "tick", "success", "verified", "done"], no: ["x", "cross", "error", "deny", "denied", "wrong", "fail"], key: ["keys", "license"], new: ["add", "plus", "create", "sparkle", "sparkles"],
  search: ["find", "lookup", "magnify"], list: ["menu", "clipboard"], player: ["user", "users", "players", "member", "members", "person"], online: ["live", "green", "active", "status"], ban: ["hammer", "banhammer", "banned", "block"], unban: ["unblock", "dove", "heart"],
  trial: ["hourglass", "timer", "free"], time: ["clock", "alarm", "extend"], off: ["lock", "locked", "disable"], on: ["unlock", "unlocked", "enable"], reset: ["recycle", "free_key"], trash: ["delete", "bin", "remove"], refresh: ["loading", "reload", "spin", "loop"], note: ["pencil", "edit", "write", "memo"], gift: ["present", "giveaway", "dm"],
  warn: ["warning", "alert"], stats: ["chart", "graph", "analytics"], star: ["top", "favorite"], bell: ["log", "logs", "notification"], server: ["servers", "service"], offline: ["away", "inactive"], rocket: ["launch", "ready"], gear: ["settings", "cog", "options"], post: ["megaphone", "announce", "announcement", "loudspeaker"], game: ["gamepad", "controller", "ingame", "joystick"],
};
const LOGO = "iVBORw0KGgoAAAANSUhEUgAAAIAAAACACAYAAADDPmHLAAAZKElEQVR42u2de5hcdZnnP+/vnKrq7pArCFFhI2K4JAJh8AK60tkBh0HnoiOFOwZHCLdFRyAgBJ3ZqdSju4+zs44u4TIIksWVh9n06j4PKwgB3YR1ZIQBNEhDwiCCAUIikFtfqs45v3f/+J3qunR1p7pz6tKhDk8/oU+fOvWe833f9/fef0ITD1WENf0eLLeSz9ux89ecPwsTngDeMlRPAVkM+k6UBSjzEcmglTcCkJqbS50vrD0nVN2ndI9Jz0nN99Y7J/uhrc45BKwWEXkDkZ2IbMOyBcNmSG1mb+pZ+d43hsZukcsZNmLYlI9qnyLJQ5oCfC5nYKOR/KZw7Ny1f74YT87Eyu+j9n1YFpHyDWJAFawFq+5RlamDvV/wk2KIBsCekBYBIyACYhh79iCwiPcb4DFEN2D9h+TbN7w0drv+nM9yqoSoIxlAFWEga+S8gQhAV2UXkE5/ArWfQTmDTCaFKoSR+1EsIoqW3pjEb+cgkvzx9Gr8H2PPLsbgeeD57opiMIzIw8DdjO69R+68cxeAZrMeAwM2SY0gyUl9v1+SeL0mezR++hLUXkA69XasQjEEJQQERRAxU3rhU5a2Jkp+M+hVjYUBMMbDT7m/hcE2kHVYXSe33/hCiRFkwAlZ2xlAcznDmryKoPql7EI8fzWwknR6DoUAIhvFQm1i8Jv/Mmca+OPPKWBBwfgeqTQEwR6UWwj1G7Ju7U63zMKBLguShNQrCKv//ecR89ek/YWMBGBtCOIhsUqfrqp964Ff87sqSoQxPukMBOHLKHm5/b/d5uyDfl82lW2tljCAgrDerfW6KnsimdRaUn4/xRDCKETEc/c+wHX2rQ5+Nb2OETzPx09BGDxAVLxS7viHLQdiG5jpWfgg5w1Eet2nL6LHfwTP62ekEBJZRcTvgp80veIMZBGfMFJGR0O81Nl4PY/phVdc5OwBHcOmaRpAczkj+bzV/n6f0xbeTDp9CYUQrEYI3rgX1QW/efSqRhjjkcpAMbiFo+b+peTztoRR4gxQsjz16j86jPTsfySdOpPhQrzOl4y7LvhNoVfVxUiMqf4eqwoS0dvnUxzdwKjNyl1r90zFS5Apgf+l7EJ8/yFS/lJGigEiqbovqgt+cvRGFg6ZBfPnwYvbIJVyDKFVnwnIZFIE4Waiwtly583bG2UC05DaL4HveT/G95YyXAwRSVVH7brgJ06vCIQhzJ0Ly06EYuDO1X6vkGJ0NMRPnYSX+bGuuPTtMjAQNWITmP0afPm86qrsAjz/IVL+EkaDECN+olG1Lvj1zyEQWjjsUFhyfH3wS58V41MYDfFTS0j3PaArr51Nfo0qkzOBmTSsOzgo5Po9fO/7pP2ljAQh0gW/ZfSKuBzJe94Nxx4D8+ZBEFVFy6toEYmZIHMiUfgDFMgOik6y1E/MHWv63RoytPAWetPLGSkGXclvMb1WIZ2C445xBuB7joZiscwAdZ/B+BQKAT09Z/G5q26WgYGIXM6bEgPo+qwn+U2hXnPehfSmL2akEIyt+V3wW0OvGCgUYPExcPS73Ln3LQMbuUsnS04JKUZHAjJ9/0HPv+JCyedDza73GmIAzeVMHOQ5gZR3E8UoQsWv6zx0wW8evcbAaAHO+BD4nrP8P/B78M53wEjRMcjk9PoExYhUeq1+9upjGTjP1jMKzbgQ7+CgaC5nUP0OntdLZOn6+S2m1/Ng3xCcejL829Nit0+hJwOf+zRE0cTLQPmcYCMw3izErhNQBsfbA9UcsT5rZGAgYnjwUnp7TqcQhN0IXxskv1Bwvv+FK5z0gztvLZy8FD7+UXhzd1w/MBm94hEUQ9J9H9IVqy6TgYGI7HpTNxCkOQzkYO/WBfj6LGLmE9kKJumC3xLJLxTdr6suh2XvdaAbM+aajf186zZ45AmYO8ddozpBNhHrmEd3MWoXs2TOLvIg5G21BliaFcnnLWL/ip7MoUTWdsFvWmKn+juM50Deuxd6e+HLq8aDX1kwZQxcfRl89AynCaLIMU8VvVLW8lFkyfQsICNfkXzekl0qVVeVAj5c/ekjSckzqPRiVbpZvWaAX/P/kcLoKHgGTj0FVpwLhx82HvyaIM2YDfCj/wv3PAg73nAuYyYdxw/i60oUiFGUUYr2eP7n328jlxPJ521s3W80AqF68nkymVkMFUIEvwt+0vRW+Pdh4EDq64XTPgwfOR2WHFf+u5kkgDdmACqc8+/gw++Hnz4Gm/4ZXnrVnfd8x1SlD1gbkenrQ0c+L/Bl3YgHWFFFRFDNrZjDcPgc4r3NWf7dSp7m0KvQ0wsnLYXTPwCLj3ZqH5wqN6Y60re/Y0z9x8dLr8CTT8PDj8Hru5wmcd+rGA8i3QmzFstd+T2Kiu/q9jeF7Is+SW/mcEaKUVzR0wW/KfSKS+oMboHtO+CIw+H098PS48v+vjaYp7W2DP6O1+Fnj8PTzzngd+2pyBrGWiCyEZnewyns+yRwJ7k1ng/LLWwC4QKsarV/2QW/KfRaC7v3wO/ehMHn4P/9HBYdCX9yNpz2vvHr/ETgGwM7fgf/ewM8+gvYtded8333U/tMIqBWUbkAuBOwzgi8/jPvJtQtQEnypQt+C+iVCnU/WoAghI+cBpd+1hl0EzFBCfwnfgU3/w94c4+zJcY0iNRKf7mq0Bn2IWKPle994wVnJQT2D+hJ+yhRZUC5C36T6R3riLKQycDs2bDxZ/C3N8KevbHEan3wNz4Cf/dtGCnAnNnu2siWrf9x3VVjRIRkenysnFUZBzhrxr/MmUpv6XutOoNu/jz45SCsXed+LwV+aiX/pu+66qCU766rajLZX6k5gJwNILoq24vnPYPvL6IY2W7HTpt7CxXwU/DGLljxSfjUxxzwEodldu+B1V+HoWF3XcnKb7zPwOKlDGHwIgujEwwmtQTMkQQVrl8X/PaBT6kMbDZ8/z547oU4DxCnce5Y75gjlZ46+FQkicQcyWuZJQbVU/A9DyrW/y747QN/LIArzijc8LD73TPw7PPw81/ArFnj1X7j9ApKhJ/20OgUA3rK+NxyB71MY8qxcmNAvOpcOB1UwFmi0XgOMGOmB34pRNzbB4//Cl77nTv3T4+7rmpJICIpAiqn+GCORW3nxcrFgFoYGYkfusLA8X3o6Sn71O0E38Su10jBqe5S+kTjv/X0lFO5decaTERvLPW79zrJP+IwF+RJp9xycKDCZS0YjvWBo2LXQaoyVe0Gf3gYMj2w5EQ4ZjG87XD34K9th+e2wq//1VXM9vZWrIVtAH9kxP173HvguMWw8HAH+Gs7YeuvYevzzmCb1eekuiHwa5JGW34Nx78HXt3h1v56QzSmFo4WrIKVo3xgrnMzjEyduGaAL7BvH5z6QfiTT8JRi+pHwp7bCj/4X/DMIBxySJwTbzH4e/fB0hMg+wnHAPWOF7fB938IP3/Crd1Vfn0jHoEP2151rmEQuHiBtQdooxiJ67/memtOP/E/AdVxw3at+WKctPzpp+CzK2HuvOoiiEqf+NDD4EMfht274dlnoaev+uU2G/x9Q3BmP1xxGbzt0InpnDcXTo/Du7982gFYitY1MleolNkrBPDqTscQtUw0dQO19EUpv7GBTC0A3xgnUR89B/703DKXT5QdK/nGF6x0NsKmja6DJorqZ1KSBH9oGD5wKlz8F+Vo3mR0AmT/2H3uvp84jaW2gferDvBde1ycP50ev9xN1ztRBSRjOgJ8xMXCj1oE5/55GdzJcuKVZVIXXwL9y11Fjec3MGRqmvSKcYbevLmwckW1pzIZnaUGjxV/5pI+heJ+ijrrYGA1YdfUfd50RgeMcSnS5We68GaVlqKxwoiLL4H3fxB27a7Oj5MgvUZgeAQ+fBrMiWvxzBToTKXgrDNc0afIBHaA7Kd/VxIcglVVFdzG/Li1zkBacmLj4NdjgksvhWXLYM8exwQq+4mLT9V1Uhd+/b2TxydpGqXz5BNcxW9kGx91Vz+xk0hQyi0B2s4OGHHlUfMXwKGHTp0BKq9Pp+GKK+Dkk102rVYTHNAyhXM7Z892rl7NRLuGaTx0ASyYX6fHrz0RSdMR4VJVSGecdE33KKVOS0xw0sllTVC3vGYamkrjXr10evp0puIgVpXH0r5wtOmMWHlCow8rmeDKLzpNsHdfvBwkyKw6DWJLnykUnTdQmvbRzhQ0UmkESuckSpJkgvcurVkOkjOgpnUEQc2gh3YlovbXHj4Twa9kAmsdE3zhctddu2+ojos4DU11oPSW5gTTGVlI49SvHDzgV/rfVl3Q5dqr4V2LYibw2iP5tSBoZwy2Nh0h+UpzBqKbWBPMmQPXroJF/6asCTqGWds71dx0juRLEzVBzATXrSprAuNN0KvXbPCl0gdu+0h7037Jl+YuBeOY4CqnCYaHq+ME0zCgpq//pWP2MzDtL+Nq0VHJBF+6wgWdRuKmzCm6Ts0Z0N6ezSxMx9TwtZIJ5s+D1Ve5f4dHxweLGt4GpllGYKt2MhlnBLaxgFNbzARvXwjXr3JMUNIE+32Z2gIjsEXgx96f6QzJl9Zqg0om+HIFExjTYAHnDAd/vAZop+S3eBmoywRXuSGMo8WYCSapz0uEUaWNkj/OCOyguv22MsEq6OtzgxjrlXM3lVlbCP64QNBbFfxaJnjHEXDN5a5ooxhWxAmaQO+kQ7ZbBX5tMqgZamkqD6AdwATHHgPXfdHV4RWDiRs7DgLJL71z06xKk8YlXzpDGxjjqnSOOwZW/6XL2xeDak2QqBHYRvCptQHeqpJfe3g1TOCnypog0ZB1OyVf6qSDO6VRM4GtSxNlguu/4DRBGMatagnbAe0Av4YRTeeAL8kVgyTCBJFjgitWuvq9yE69VrHDwa9fFdwRLdrTkPpXt8NjT5RHpRwwE3juPqe8F6662FXyWDtBMUdSS0ELwa82Ame45JfufeO34dHHyxKc1HLwwWVw5UWuX9/aBEiWtkv++Krgdkm+JmjA+T6svc1pgpIEJ7UcfHAZXLXSxQisTXgpaL3kT8EIbOFkjgM1AI3nAjlrb4NHn0hQE3gO9A+dCldeUKdNawaBPy4QpNNUS00fJjENtVqasZvy4Ybb4InNsSZIgAmMcUx20vEw55DpNbB0DPiT1gTORPBrJ2l7bjm48Tuw5V+TWw5EkpH+pAZxHGgfh1YGgmai2p9IumzcVh1F8F9uhC3Plw26JApNk6a31eDX1QDtknxt0su01tkDQegmbybJBDMZ/JpElOmoUWxJ+dWlI7Jupk4tE1j71gV/XCCo7eBL8nZAbet5OtYEX7/JMYFpMxN0CPjjN4Rql8GXOPg1RtaYJgjg726Bl7e3mQk6APxqI7DNEzgTtwMm0gRpN8/vP98Ir7zWfk3QRsmfwAhs0/hVScgG0P24V6Wx7G/sgq+tbT8TtFHyqyuCOmX2brNfLnGiqLcH3twFX2ujJmgX+OM0QCfvrpX0OqsVNkFvL7yxG77aBiZoZBZDS6az1bUBZjj42mBBZGiht7Qc3OT272nXctCuGU061UBQU9ekVlrYFZqgr9eB/7e3usHMrWaCNkn+xFXBbR8a2UzJr3NNZN0g5xe2wddubi0TtFHya8bEJRSoONC9dFttZJX+HkZudl8rmUA7YzML037Jb1LP3VRzEVEFE3y1kgn0oAW/wTFxHaz2G2q9ngK9YeQmlr7wMnz1FtizLx4zo+11B5vYvtcZs4I1oTqAJOiNIpg9C57/LfzXdXFfQELVxrVzBjtgD6MOmBWckCZIp1wjRxITOMPIVf1s3gpfv71irl8CTJDyy7uCdsBcxvbPCh7bLOIAmWBWL/RkyqXbB0pvGLkdOR8fTIYJSs+XSTtax20f81aeFSziRqgG4fQZYLToWrvFJDSBU9xyMG82PP4MfP07yWiCIISRYkcMiu6MWcEal2+9vgtef2PqLV6lNXX7TtgbT/6adEuVKXonQawJ/mXQMUGhyLTa0ErX79wFr+92S4HSnRU8tr3a0BBsHpzeyxVx++kGYc1SktB+BiVN8NjT8Pffo2qPgkaPkifx5FbYN1xngHVbZwVLe2cFl4Y7P7TJFW00+nJLZeC798LDj7osn016CCPlYNG8OfDIZrjh7op9DLXBSuV4J9AfPRLv/KUdMiu43he3Wi2pupfy4stw1w/KNfiTReIqW7Ru+0eX2RvbUatJ9IYW5syCDY84JjBSvTHUREyq6q5ddy+88KozBK12wLhYwcdqEWPSZd+0TWtSFA92/tFPXGw++8dl5ihtnFyp8kuh2m/fDf/8pIvilXYRbSa9kXWaYMPP3czhy8+tYFgdX0Ju4qX1rgfgnp+6GENkOwJ8lKIPvIHIQlQVrfXFWmmQxJJ0SB8M/BBeegU+9XF415Hg1VmitjwPd/8feGqre6mtAL9y65g5h8D9P4NXdsL558AJR9en84VX4O4H4Z+ecs/WEeATqyT7huhll/0Kz1tKGNnqXZnbOMtW4r35ejKuR3/xu+GItzmQt+9we+lu/U25uqdy/2BtEbOCKzEfiieNHrsIlhwN7zjMGbXbX4dnfuN+RoPY97edMiXcYnxDFD7tA7/FeEur9VebBxlrnKK1FjY/A088XT2p00s55khLi8FnfCq5t8edf+YF2Pxc2a5WwDeOzs4CHxR1M5H4rY/lWZA/bDtx9Qo4EbeFutQxGkvGVdtfZnyD3owrM6uM8Jba1DoJ/KqJ5fqsD/JU2ZXpEPAr7zW2xWrMBUqHvcwKI5apAt0uekv3k6cMKr8kDCNEvPFKrp3gS8dus9LwHL6OBB9FxCMMQjzvScPsnkFUt2E8tzZ0JPjSqS9z5tGLKOKD1W3MH33GyDe/OYKVR92OWiV92wX/4AQfUCxeCuAxuTM/auLAyv3lMqou+Acv+JWpd72/nAsoRA9QKIxgjD9uGeiCfzCBryA+xZER4AEAo7mcke/e+jKqP8VPVZiyXfAPOslXtfgZBX4q9/71y5rLGVMxKey7iEi1v90F/6ABv3RPMQLmvwOwESNaqnFZuXI2JrMVkzoCGyk62RTRLvgzEHyL8YQw2EGQOUYevHZIY3ZQ7c/5cscde1FzO6mUlL2BLvgHjeSDxcsIYm6VB68d0v6cL6BOypfHCVcxt1IoDCPGxAZDF/wZD/5Y9s9QHBnG825VEJY7W88ASD5vya43cvvabVh7I+kegxJ1wT8YwBdQIlI9Bo2+JfesfoXseiP5vK26o4KQywk7dsyl6G3BmEPdhE0xXfBnNPgW8UGj14HjeN/obvJrVBCtagwRUAaXitxyy5uovR4/bVBsF/wZDb5b+1NpA1wv9375TQaXSgn8utWgms16MjAQ6YVf+DGZnt+nWIhAvC74MxB81YhUr0cw+hO57ytnana9JwPnRZPPCl6yRJ31Zy8hDIfKSaIu+DNL8lUxvhCF+xC5REFY8nRj4zkrtMCFZPruYLQQIKS64M8YtQ8QkurzKQ5/Ru77yt31pL++BgBkYCDS/pwv625ax+joP9Dbm0IJuuDPEPBVA9KH+BSGbpD7vnK39uf8euBP2parIGSzhvXrLRdduYFU5ixGR0PE+F3wOxr8kPQsn2D0fu5d/TGyA4aB8+xEw3gNk+1rPbBEHT37/owgeIpMr49q2AW/k8Hv8wkLv6TonQvAwNOTbswzIQO4W+ctuTUid9yxl8Lw2YTBIJlMzARd8DtP7ff5hMVBguAcefDaIXJrRMjbKcxUm2A5KBmFn/v8QkzmAfz0SRQqDMMu+B0A/qwUYfFJ7NDH5L789hJm+8PWNMIAMjAQaTbryZ03b6cYfoQg2EBPbwo0rO8idsFvmaunGpGZnSIo/Ii9Q2dMBfyGGWCMCXI5I3et3cOi2edQHL2FdK8fJxSjLvhtCPKIJ6T7PIojN3Dv6o/Lpvw+zeVMo+BPaziP5nKmFEvWz626CPG+iefNplgMAa+6Qb8LfvLgq4JE+D0+NtqNtV+Qe1ffpeQMlGP8TWOAsou43sjAeZGu+OIS0j034aWWExQhikLXY1CqLuqCn1A+X1EijOfjZSAqPkBx9Ep54G+2aHa9N5mrlzgDjNHYn/NlUz4E0L/40uUY+Ru81EKCIlgbonhISSN0wZ+m5DuJR3z8XoiKL2PJy73X3VaLAQc+WXkaTFC5JJx/zeEY7zqES/BTc2JGiOKXWbHrchf8/VbvqrpMrOd7mDRExT2o3kgYfUvu/6udmsuVazlIbLT2ATBCRaxZz7/maDxzCZYLSGXejrUQFHHGooC66sQu+DUt2xo3aRrj4WXimYXBbxHuICquk/v+44u175pkZ6sf6NRTFbIDZowRsqsW0JP+BOhnUM4gnUmhCmHoBi+pWsQoWtmxUGFENi9RMk1gG9lgq4HhDCo65sYhgohBfNf2LgLB6DBiHkblLoKhe+T+/J4S8Axk7VQNvZYxQNWysBFTuTbpBdcuxqb6UfsHWHsqqu/CT5ux7VhL7d6qFV3A0wC6s/vy4rFMpZ/470EQIvIi8C+I2YDVh+SH179UqV1dSDdvm7yvStJzkFXoX+OxHFu5Vun518xCMidgo2Uop4AsRnknsAB0PkimsRH2M0nyBSxFhDdAdiKyDXQLeJvB/wUZeVYGrhmpFSI2rYmSlPja4/8D+W6+aduBLK0AAAAASUVORK5CYII=";
const RED = 0xff4d4d, GREEN = 0x3ddc84, EMBER = 0xff6b4a, BLURPLE = 0x5865f2;

const THEMES = { ember: ["Ember", EMBER], solar: ["Solar", 0xffb938], verdant: ["Verdant", 0x35c98a], ocean: ["Ocean", 0x3b9eff], violet: ["Violet", 0x9b6bff], sakura: ["Sakura", 0xff8fc2], crimson: ["Crimson", 0xe5304f], mono: ["Mono", 0xc9ccd6] };
const STYLES = { bar: ["Card with a color bar", "The normal look"], box: ["Card without the bar", "Calmer"], none: ["No card", "Just text and buttons"] };
const SIZES = { big: "Big titles", medium: "Medium titles", small: "Small titles" };
const FACES = { own: ["Animated emojis", "Yours, if you added them on your server's page"], normal: ["Normal emojis", "The ones Discord has"], none: ["No emojis", "Only words"] };
const TIMES = { ago: ["How long ago", "2 minutes ago"], clock: ["The time", "16:20"], date: ["Date and time", "December 24, 2026 16:20"], none: ["No time", "Leave it out"] };
const FACTS = { access: ["Trial or key", "With the time that's left"], app: "Executor", kind: "Phone or PC", game: "Game", runs: ["Which start it is", "Like their 12th"], id: "Nyx ID" };
const JOBS = { lines: ["Activity lines", "Small, below each person"], online: ["Who's online", "In /online"], player: ["A player's page", "In /players"], app: ["The Nyx app", "On the dashboard"] };
const HEIGHTS = { slim: ["Slim", "Just the lines, and who made the bot"], full: ["With a title", "Activity in big letters, and a divider"] };
const LENGTHS = { rows: ["Neat rows", "Name and time, what they have, then the game"], short: ["One line", "StarryNoob \u00B7 Trial, 3h left \u00B7 Wave \u00B7 PC"], full: ["Whole sentences", "StarryNoob started your script, with Wave, on a PC"], names: ["Only names", "One line with everyone in it"] };
const EVERY = { 0: ["Right away", "A few seconds after it happens"], 5: ["Every 5 minutes", "Fewer posts, with more in each"], 15: ["Every 15 minutes"], 60: ["Once an hour"] };
const MOST = { 10: ["10 lines a post", "The rest is counted: and 40 more"], 25: ["25 lines a post", "The rest is counted: and 25 more"], 0: ["Every single one", "Can be a lot of posts"] };
const LOGO_WAYS = { both: ["Logo and name", "For executors and key services"], only: ["Only the logo", "The name if there's no logo"], none: ["Only the name", "No logos"] };
const EXTRAS = { rule: ["Line at the bottom", "Between the message and the Nyx credit"], hints: ["Small gray hints", "Like when the stats were updated"] };
// what the staff log says about a key or a person
const ENTRY = { key: ["Which key", "Its first and last letters"], note: ["Note, plan and provider", "And what they were before"], who: ["Who it's about", "Roblox name, Discord and Nyx ID"], left: ["How long", "Before and after, if it changed"], device: "HWID", why: ["Reason", "When someone gets blocked"], open: ["Buttons", "Open the key, or the player"] };
const MASKED = { part: ["First and last letters", "Nobody can copy a working key from the log"], whole: ["The whole key", "Everyone who sees the log can use it"] };
const LOGS = { keys: ["Keys", "Made, changed or deleted"], bans: ["Blocking", "Who got blocked or unblocked"], trials: "New free trials", posts: ["Discord announcements", "Posted, changed or deleted"], switch: ["In the game", "In-game announcements, and features switched off"], errors: ["Errors", "Who marked one as fixed, or ignored it"], club: ["Customers", "Who redeemed a key, and whose role ended"], gifts: ["Giveaways", "Started, and who won"], settings: ["Settings", "Channels, staff and key services"], doors: ["Sign-ins", "From a new address, and a new password"] };
const PARTS = { online: "Online now", players: "Players", starts: "Starts", minutes: "Time played", keys: "New keys used", trials: "Free trials", wrong: "Wrong keys", blocked: "Blocked people who try", chart: "Chart of players a day", features: ["Most used features", "Your menu's toggles, buttons and sliders"], events: ["Your own events", "What your script counts with Window:Track"], executors: "Executors", devices: "Phone or PC", access: "Trial or key", games: "Games" };
// the list of features: what counts, and how it looks
const COUNTED = { both: ["Both", "Used by hand, or already on when they start"], hand: ["Only by hand", "Pressed, changed or switched on while playing"], on: ["Only already on", "On by default, or from a saved config"], split: ["Both, as two lists", "By hand first, already on below it"] };
const MANY = { 0: ["As long as the other lists", "Pick that under Stats"], 3: "Top 3", 5: "Top 5", 10: "Top 10", 15: "Top 15", 25: "Top 25" };
const SHAPES = { front: ["Numbers in front", "Lined up below each other"], list: ["Numbers behind", "One below the other"], line: ["All in one line", "Takes the least room"], ranks: ["Numbered", "1, 2, 3"], medals: ["Medals", "For the first three"], bars: ["Bars", "Longer means used more"] };
const VALUES = { times: ["How many starts", "Like 4"], share: ["Percent of all starts", "Like 27%"], both: ["Both", "Like 4, 27%"], none: "No numbers" };
const NAMED = { full: ["Name and section", "Fullbright, in Visuals"], short: ["Only the name", "Fullbright"], group: ["Sorted by section", "Visuals, and its features below"] };
const SAME = { both: ["Show it in both lists", "Most used, and Your events"], once: ["Only in Most used", "Left out of Your events"] };
const NUMBERS = { keys: "Keys", online: "Online now", players: "Players", blocked: "Blocked", trials: "Free trials", runs: "Starts" };
const SAYS = {
  news: ["News", "bell", EMBER, "Something new to tell"],
  update: ["Update", "rocket", GREEN, "A new version is out"],
  down: ["Not working", "warn", RED, "Down, or turned off for now"],
  back: ["Works again", "ok", GREEN, "Everything runs again"],
  event: ["Event", "star", EMBER, "Something is going on"],
  gift: ["Giveaway", "gift", EMBER, "Free keys and other gifts"],
  soon: ["Reminder", "time", EMBER, "Something is coming up"],
  plain: ["Only your words", "", EMBER, "No emoji in front"],
};
const PINGS = { "": ["Nobody", "It just shows up"], here: ["@here", "Everyone who's online"], everyone: ["@everyone", "The whole server"], role: ["A role", "Pick it right below"] };
const BUTTONS = { new: "New key", find: "Find a key", keys: "Keys", online: "Online", stats: "Stats", players: "Players", ban: "Ban", bans: "Blocked", say: "Announce in Discord", menu: "Announce in game", errors: "Errors", gift: "Giveaways", server: "Server builder", refresh: "Refresh" };
const WHO = ["player", "details", "access", "left", "plan", "executor", "device", "game", "job", "runs", "id"];
const WORDS = {
  new: { name: "New player", spot: "new", text: "{player} started your script for the first time, {details}", short: "{player} \u00B7 New \u00B7 {details}", can: WHO },
  start: { name: "Every start", spot: "rocket", text: "{player} started your script, {details}", short: "{player} \u00B7 {details}", can: WHO },
  open: { name: "Opened it, but no key yet", spot: "off", text: "{player} opened your script, but has no key yet", short: "{player} \u00B7 No key yet", can: ["player"] },
  key: { name: "Key used for the first time", spot: "key", text: "{player} used the key {key} for the first time", short: "{player} \u00B7 New key {key}", can: ["key", ...WHO] },
  given: { name: "Key from an ad link", spot: "gift", text: "Someone got a key from {service}", short: "Key from {service}", can: ["service"] },
  wrong: { name: "Lots of wrong keys", spot: "no", text: "{player} typed {count} wrong keys", short: "{player} \u00B7 {count} wrong keys", can: ["count", ...WHO] },
  blocked: { name: "Blocked person who tries", spot: "ban", text: "{player} tried to use your script, but is blocked", short: "{player} \u00B7 Blocked", can: WHO },
  trial: { name: "Free trial", spot: "trial", text: "{player} started a free trial", short: "{player} \u00B7 New free trial", can: WHO },
  event: { name: "Your own events", spot: "bell", text: "{player} **{event}**: {detail}", short: "{player} \u00B7 **{event}**: {detail}", can: ["event", "detail", ...WHO] },
  feed: { name: "Title of the activity posts", spot: "bell", text: "Activity", can: ["bot"] },
  log: { name: "Title of the staff log", spot: "bell", text: "Log", can: ["bot"] },
  live: { name: "Title of the stats message", spot: "stats", text: "{bot} today", can: ["bot"] },
  daily: { name: "Title of the daily report", spot: "stats", text: "Daily report", can: ["bot"] },
  weekly: { name: "Title of the weekly report", spot: "stats", text: "Weekly report", can: ["bot"] },
  used: { name: "Title of Most used", spot: "star", text: "Most used", can: [] },
  already: { name: "Title of Already on", spot: "ok", text: "Already on", can: [] },
  events: { name: "Title of Your events", spot: "bell", text: "Your events", can: [] },
  panel: { name: "Title of the panel", text: "{bot}", can: ["bot"] },
  gift: { name: "Title when you send a key", spot: "gift", text: "You got {keys}", can: ["keys", "time", "bot"] },
  gifted: { name: "Text when you send a key", spot: "time", text: "Works for **{time}**, starting when you first use it.", can: ["keys", "time", "bot"] },
  join: { name: "Button to join a giveaway", spot: "gift", text: "Join", can: [], must: true },
  drawn: { name: "When a giveaway is over", spot: "gift", text: "{winners}, you won **{prize}**. Press **Get my key** to see your key.", can: ["winners", "prize"] },
  won: { name: "Private message to a winner", spot: "gift", text: "**{prize}**\nYour key works {time}.", can: ["prize", "time"] },
  ended: { name: "When a customer's key ends", spot: "time", text: "So your customer role in **{server}** is gone for now. Got a new key? Type **/redeem** there.", can: ["server"] },
};
const PAGES = {
  feed: ["Activity", "What gets posted, like every start, and how often"],
  lines: ["Activity lines", "How long they are, and what they say"],
  words: ["Words", "Write the messages yourself, or leave them out"],
  logos: ["Logos and emojis", "Executors, key services, and your own"],
  look: ["Look", "Colors, cards, titles and emojis"],
  stats: ["Stats", "What the stats show"],
  used: ["Most used", "Which features count, and how the list looks"],
  report: ["Reports", "Every day, every week, and when"],
  keys: ["Keys", "Which service the bot uses for keys"],
  panel: ["Panel", "The numbers and buttons in /panel"],
  say: ["Discord announcements", "Where they go, who gets pinged, who can post"],
  github: ["GitHub", "Posts your releases and changes by itself"],
  release: ["Old versions", "Stop old copies of your script"],
  errors: ["Errors", "Where they get posted, and how many"],
  club: ["Customers", "The role people get with /redeem"],
  menu: ["In-game announcements", "How long they show, and if people can close them"],
  share: ["Shared configs", "The codes people send each other"],
  log: ["Staff log", "What gets written down"],
  places: ["Channels and staff", "Where the bot posts and who can use it"],
  renew: ["Updates", "Get a new version of this server"],
};
const LOOK = { color: EMBER, good: GREEN, bad: RED, style: "bar", title: "big", emojis: "own", line: "", time: "ago", facts: ["access", "app", "kind", "game"], jobs: Object.keys(JOBS), length: "rows", size: "slim", every: 0, most: 25, merge: true, logos: "both", extras: Object.keys(EXTRAS), logs: Object.keys(LOGS), entry: Object.keys(ENTRY), masked: "part", faces: {}, stats: Object.keys(PARTS), top: 5, used: { count: "both", many: 0, shape: "front", value: "times", names: "full", same: "both", skip: [] }, compare: true, hour: 0, weekly: false, numbers: Object.keys(NUMBERS), buttons: Object.keys(BUTTONS), main: "", among: [], spots: {}, filled: { time: "30d", count: "1", note: "" }, say: { channel: "", ping: "", kind: "news", who: "staff" }, game: { show: 15, pin: false, place: "", tint: "", lasts: 600, who: "staff" }, words: {} };

function fill(text, values) {
  return text.replace(/(: |, | \u00B7 | )?\{(\w+)\}/g, (all, lead = "", name) => (!Object.hasOwn(values, name) ? all : values[name] === "" ? "" : lead + values[name])).trim();
}

function wording(bot, id, values) {
  const text = bot.look.words[id] || normal(bot.look, id);
  return text === "-" ? "" : fill(drawing(bot).put(text), { bot: clean(bot.app.name, 60), ...values }).replace(/ {2,}/g, " ");
}

// what can be left out with a -
const drops = (id) => !!WORDS[id].spot && !WORDS[id].must && !Object.hasOwn(NEWS, id);
const normal = (look, id) => (look.length !== "full" && WORDS[id].short) || WORDS[id].text;
const front = (bot, id) => (bot.look.faces[id] ? "=" + bot.look.faces[id] : WORDS[id].spot);

function spotFor(name) {
  const plain = name.toLowerCase().replace(/^(nyx|a|anim|animated)_(?=.)/, "").replace(/_?\d+$/, "");
  return Object.keys(EMOJIS).find((spot) => spot === plain) || Object.keys(EMOJI_NAMES).find((spot) => EMOJI_NAMES[spot].includes(plain)) || null;
}

function clean(text, most = 200) {
  return String(text ?? "").replace(/[\r\n\u200b]+/g, " ").slice(0, most).replace(/[\\*_~`|<>[\]()#@:-]/g, "\\$&");
}

function drawing(bot, whole) {
  const { look } = bot, shelf = bot.shelf || {}, quiet = look.emojis === "none";
  const tag = (e) => `<${e.animated ? "a" : ""}:${e.name}:${e.id}>`;
  const shown = (id) => {
    if (id === "nyx") return bot.logo && bot.logo.id ? bot.logo : null;
    if (Object.hasOwn(shelf, id)) return shelf[id];
    if (isLogo(id)) wanted.add(id);
    return null;
  };
  const own = (spot) => (spot[0] !== "@" ? look.emojis === "own" && bot.emojis[spot] : look.logos === "none" ? null : shown(spot === "@custom" ? "api" : spot.slice(1)));
  const glyph = (spot) => EMOJIS[spot === "@nyx" ? "nyx" : spot[0] === "@" ? "server" : spot];
  const put = (text) => text.replace(/<a?:\w{2,32}:\d{5,25}>|:([a-z]\w{1,31}):/gi, (all, name) => {
    if (quiet) return "";
    if (!name) return all;
    if (Object.hasOwn(EMOJIS, name.toLowerCase())) return face(name.toLowerCase());
    const id = plain(name), e = shown(id);
    return e ? tag(e) : isLogo(id) ? "" : all;
  });
  const face = (spot) => (quiet || !spot ? "" : spot === "=-" ? "" : spot[0] === "=" ? put(spot.slice(1)) : own(spot) ? tag(own(spot)) : glyph(spot));
  const logo = (id) => (quiet || look.logos === "none" || !id || !shown(id) ? "" : tag(shown(id)));
  const named = (text, id = logoOf(shelf, text)) => {
    const name = clean(text, 40), mark = name && logo(id || "executor");
    return !mark ? name : look.logos === "only" && id ? mark : `${mark} ${name}`;
  };
  // the emoji on a button; one that somebody picked starts with a =
  const signOf = (spot) => {
    if (spot[0] !== "=") return own(spot) ? { id: own(spot).id, name: own(spot).name, animated: own(spot).animated } : { name: glyph(spot) };
    const text = put(spot.slice(1)), [, moves, name, id] = text.match(/^<(a?):(\w+):(\d+)>$/) || [];
    return id ? { id, name, animated: !!moves } : /^[-:\w]*$/.test(text) ? null : { name: text };
  };
  const button = (label, spot, id, style = 2) => {
    const emoji = quiet ? null : signOf(spot);
    return { type: 2, style, label, custom_id: id, ...(emoji ? { emoji } : {}) };
  };
  const hints = whole || look.extras.includes("hints");
  const tidy = (text) => {
    const some = hints ? text : text.split("\n").filter((line) => !line.startsWith("-# ") || line.startsWith("-# JobId ")).join("\n").trim();
    return quiet ? some.replace(/^ (?=\S)/gm, "") : some;
  };
  const card = (spot, title, parts, rows = [], color = EMBER, slim = false, small = false) => {
    const head = [face(spot), title].filter(Boolean).join(" ");
    const inside = [
      title && { type: 10, content: look.title === "big" && !slim ? "## " + head : look.title === "medium" && !slim ? "### " + head : `${face(spot)} **${title}**`.trim() },
      ...parts.filter(Boolean).map((content) => (small ? content : tidy(content)).slice(0, 3400)).filter(Boolean).map((content) => ({ type: 10, content })),
    ].filter(Boolean);
    if (spot === "nyx" && bot.logo.id && inside.length > 0) inside.unshift({ type: 9, components: inside.splice(0, 2), accessory: { type: 11, media: { url: `https://cdn.discordapp.com/emojis/${bot.logo.id}.png?size=128` }, description: "Created by Nyx" } });
    inside.push(
      ...rows.map((row) => (typeof row === "string" ? { type: 10, content: row } : Array.isArray(row) ? { type: 1, components: row.filter(Boolean) } : row)).filter((row) => row.type !== 1 || row.components.length > 0),
      ...(look.extras.includes("rule") && !slim ? [{ type: 14, divider: true, spacing: 1 }] : []),
      { type: 10, content: `${look.line ? look.line + "\n" : ""}${bot.logo.id ? `<:${bot.logo.name}:${bot.logo.id}> ` : ""}${CREDIT}` },
    );
    const accent = { [EMBER]: look.color, [GREEN]: look.good, [RED]: look.bad }[color] ?? color;
    return { flags: 32768 | 64, allowed_mentions: { parse: [] }, components: look.style === "none" ? inside : [{ type: 17, ...(look.style === "bar" ? { accent_color: accent } : {}), components: inside }] };
  };
  // what lands in a log channel: only the lines, and a title when somebody wrote their own
  const log = (id, parts, rows = [], color = EMBER) => {
    const slim = look.size === "slim", plain = quiet ? parts.map((text) => text.replace(/^ (?=\S)/gm, "")) : parts;
    return { ...card(front(bot, id), slim && !look.words[id] ? "" : wording(bot, id), plain, rows, color, slim, true), flags: 32768 };
  };
  const headed = (id) => {
    const words = wording(bot, id);
    return words && `${face(front(bot, id))} **${words}**`.trim();
  };
  return { face, put, logo, named, tidy, button, card, log, headed, quiet, bad: (message) => card("no", "That didn't work", [clean(message, 600)], [], RED) };
}

// names like :potassium: or :rocket: in the texts people write themselves. Code and links stay the way they are
const CODED = /(```[\s\S]*?```|`[^`\n]+`|https?:\/\/\S+)/, FACED = /<a?:\w{2,32}:\d+>|:([a-z]\w{1,31}):( ?)/gi;
const uncoded = (text, how) => String(text || "").split(CODED).map((part, i) => (i % 2 ? part : how(part))).join("");
const faceless = (text) => text.replace(/<a?:\w+:\d+> ?/g, "").trim();

// logos in it that the bot doesn't have yet
function unseen(bot, text) {
  const out = new Set();
  if (bot.look.emojis !== "none") uncoded(text, (part) => part.replace(FACED, (all, name) => {
    const id = name ? plain(name) : "";
    if (isLogo(id) && !Object.hasOwn(EMOJIS, name.toLowerCase()) && !Object.hasOwn(bot.shelf, id) && Date.now() - (refusedAt.get(id) || 0) > 36e5) out.add(id);
    return all;
  }));
  return [...out];
}

// app: those are marked with a 0, because the Nyx app has its own
function smiled(bot, text, app) {
  const { put } = drawing(bot), soon = app ? unseen(bot, text) : [];
  return uncoded(text, (part) => part.replace(FACED, (all, name, space) => {
    if (!name) return all;
    const id = plain(name), said = soon.includes(id) && !Object.hasOwn(EMOJIS, name.toLowerCase()) ? `<:${id}:0>` : put(`:${name}:`);
    return said && said + space;
  }));
}

// every name there is and what it becomes, for the app's preview
function allFaces(bot) {
  const { face, quiet } = drawing(bot), tag = (e) => `<${e.animated ? "a" : ""}:${e.name}:${e.id}>`, spots = Object.keys(EMOJIS);
  if (quiet) return { "*": "" };
  return { ...Object.fromEntries(allLogos().map((id) => [id, `<:${id}:0>`])), ...Object.fromEntries(Object.entries(bot.shelf).map(([id, e]) => [id, tag(e)])), ...Object.fromEntries(spots.map((spot) => [spot, face(spot)])) };
}

function form(id, title, fields) {
  return {
    type: 9,
    data: {
      custom_id: id,
      title,
      components: fields.map((f) => ({ type: 18, label: f.label, ...(f.about ? { description: f.about } : {}), component: f.pick ? { type: 3, custom_id: f.id, options: f.pick } : { type: 4, custom_id: f.id, style: f.long ? 2 : 1, required: f.must === true, max_length: f.most || 100, ...(f.start ? { value: f.start } : {}), ...(f.hint ? { placeholder: f.hint } : {}) } })),
    },
  };
}

const TIME_FIELD = { id: "time", label: "How long", about: "20m, 3h, 10d, 2w, 20mo, 1y or lifetime", must: true, most: 40 };

function plugged(bot) {
  return Object.keys(SERVICES).filter((id) => id === "nyx" || bot.plugs[id]);
}

function does(bot, id, what) {
  return !(SERVICES[id].lacks || []).includes(what) && !(bot.plugs[id] && bot.plugs[id].can && !bot.plugs[id].can.includes(what));
}

function makers(bot) {
  return plugged(bot).filter((id) => does(bot, id, "make"));
}

function alwaysOn(bot) {
  const all = plugged(bot);
  return all.length > 1 && all.includes(bot.look.main) ? bot.look.main : "";
}

function asked(bot) {
  const all = makers(bot), some = all.filter((id) => bot.look.among.includes(id));
  return some.length > 0 ? some : all;
}

function spotOf(bot, id) {
  const spot = bot.look.spots[id];
  return spot && ((bot.plugs[id] && bot.plugs[id].places) || []).find((p) => p.id === spot) ? spot : "";
}

function mainOf(bot) {
  return alwaysOn(bot) || (bot.look.main === "ask" ? asked(bot) : makers(bot)).find((id) => id !== "nyx") || "nyx";
}

async function opened(db, request, bot, secret, id, plain) {
  const own = SERVICES[id].open({ db, request, plug: id === "nyx" ? {} : JSON.parse(await unseal(bot.plugs[id].sealed, secret)) }), api = id === "nyx" ? own : noticed(db, id, own);
  return plain ? api : withNames(db, id, api);
}

function allows(bot, api, id, what) {
  return typeof api[what] === "function" && (!bot.plugs[id] || !bot.plugs[id].can || bot.plugs[id].can.includes(what));
}

async function sums(db, request, bot, secret, only) {
  const back = {}, missing = [];
  await Promise.all(plugged(bot).filter((id) => id !== "nyx" && (!only || id === only)).map(async (id) => {
    try {
      const api = await opened(db, request, bot, secret, id), able = (what) => allows(bot, api, id, what);
      if (api.sum) {
        back[id] = await api.sum();
        if (api.playing) await quietly(async () => learn(db, id, await api.playing()));
      }
      else {
        const [keys, on, stops] = await Promise.all([able("list") ? api.list(0) : null, able("online") ? api.online() : null, able("bans") ? api.bans() : null]);
        back[id] = { keys: keys ? keys.total ?? (keys.next ? null : keys.keys.length) : null, used: null, online: on ? on.total : null, blocked: stops ? stops.length : null, starts: null };
      }
      if (api.places) {
        const places = await api.places();
        if (places.length > 0 && JSON.stringify(places) !== JSON.stringify(bot.plugs[id].places)) {
          bot.plugs[id].places = places;
          await saveBot(db, "plugs", bot.plugs);
        }
      }
    } catch (problem) {
      if (!problem.say) console.error(problem);
      missing.push({ id, say: problem.say || `${SERVICES[id].name} didn't work.` });
    }
  }));
  return { back, missing };
}

function together(lists) {
  const folk = [], seen = new Set();
  for (const { id, names } of lists) {
    const fresh = names.filter((n) => n.name === "?" || !seen.has(n.name.toLowerCase()));
    for (const n of names) seen.add(n.name.toLowerCase());
    folk.push(...fresh.map((n) => ({ ...n, id })));
  }
  return { names: folk, total: lists.every((l) => l.total <= l.names.length) ? folk.length : Math.max(folk.length, ...lists.map((l) => l.total)) };
}

const big = (n) => Math.round(n).toLocaleString("en-US");
function startsToday(base, id, starts) {
  const today = dayIn(ownZone, Math.floor(Date.now() / 1000));
  return base && base.day === today && base.whole && base.runs[id] !== undefined && starts !== null ? Math.max(0, starts - base.runs[id]) : null;
}
function elsewhere(bot, { face, named }, back, base, how) {
  const full = how === "full", keys = (s) => (s.used !== null ? `**${big(s.used)}** ${s.used === 1 ? "key" : "keys"} in use, **${big(s.keys)}** in all` : `**${big(s.keys)}** ${s.keys === 1 ? "key" : "keys"}`);
  return Object.entries(back).map(([id, s]) => {
    const begun = startsToday(base, id, s.starts), today = begun !== null && `**${big(begun)}** ${begun === 1 ? "start" : "starts"} today`;
    if (how === "short") {
      const some = [s.keys !== null && keys(s), today || (s.starts > 0 && `**${big(s.starts)}** starts in all`)].filter(Boolean);
      return some.length > 0 && `${face("@" + id)} **${SERVICES[id].name}:** ${some.join(", ")}`;
    }
    return [!full && `${face("@" + id)} **${SERVICES[id].name}**`,
      full && s.online !== null && `${face(s.online > 0 ? "online" : "offline")} **${big(s.online)}** online now`,
      s.keys !== null && `${full ? face("key") + " " : ""}${keys(s)}`,
      s.starts > 0 && `${full ? face("rocket") + " " : ""}${today ? `${today}, **${big(s.starts)}** in all` : `**${big(s.starts)}** starts in all`}`,
      s.blocked > 0 && `${full ? face("ban") + " " : ""}**${big(s.blocked)}** ${s.blocked === 1 ? "device" : "devices"} banned`,
      s.apps && s.apps.length > 0 && `${full ? face("server") + " " : ""}Executors right now: ${s.apps.map(([name, n]) => `${named(name)} **${n}**`).join(", ")}`,
    ].filter(Boolean).join("\n");
  }).filter(Boolean).join(how === "short" ? "\n" : "\n\n");
}
function told(bot, draw, back) {
  const base = parse(bot.rows.base, null), all = Object.entries(back), begun = {};
  for (const [day, runs] of Object.entries((base && base.past) || {})) begun[day] = Object.values(runs).reduce((sum, n) => sum + n, 0);
  const now = all.map(([id, s]) => startsToday(base, id, s.starts)).filter((n) => n !== null);
  if (now.length > 0) begun[base.day] = now.reduce((sum, n) => sum + n, 0);
  return { back, begun, online: Math.max(0, ...all.map(([, s]) => s.online || 0)), text: elsewhere(bot, draw, back, base), short: elsewhere(bot, draw, back, base, "short") };
}
async function outside(db, request, bot, secret, draw) {
  return plugged(bot).length === 1 ? {} : told(bot, draw, (await sums(db, request, bot, secret)).back);
}

function commands(bot) {
  const which = (ids, description, more = {}) => (ids.length > 1 ? [{ type: 3, name: "service", description, choices: ids.map((id) => ({ name: SERVICES[id].name, value: id })), ...more }] : []);
  const service = which(plugged(bot), "Only this key service"), always = alwaysOn(bot), asks = bot.look.main === "ask";
  const where = always ? [] : which(asks ? asked(bot) : makers(bot), "Where to make them", asks ? { required: true } : {});
  const text = (name, description, more = {}) => ({ type: 3, name, description, max_length: 100, ...more });
  const time = "Like 20m, 3h, 10d, 20mo or lifetime";
  const staff = { contexts: [0], integration_types: [0], default_member_permissions: bot.place && bot.place.roles.length > 0 ? null : "8" };
  return [
    { name: "panel", description: "Keys, players and bans with buttons", ...staff },
    {
      name: "key", description: "Make and manage keys", ...staff,
      options: [
        { type: 1, name: "make", description: "Make new keys", options: [text("time", time, { required: true }), ...(asks ? where : []), { type: 4, name: "count", description: "How many, 1 if you leave it out", min_value: 1, max_value: MOST_KEYS }, { type: 6, name: "for", description: "Send them to this person in a DM" }, text("note", "Only staff see it", { max_length: 60 }), ...(asks ? [] : where)] },
        { type: 1, name: "find", description: "Look up a key and change it", options: [text("key", "The key, its note, or who uses it", { required: true, max_length: 200 }), ...(always ? [] : service)] },
        { type: 1, name: "list", description: "The newest keys", options: always ? [] : service },
      ],
    },
    { name: "players", description: "Who ran your script", ...staff, options: [text("find", "A name, user ID, Nyx ID or HWID", { max_length: 128, autocomplete: true })] },
    { name: "stats", description: "How your script is doing", ...staff, options: [{ type: 3, name: "time", description: "Today if you leave it out", choices: [{ name: "Today", value: "1" }, { name: "7 days", value: "7" }, { name: "30 days", value: "30" }] }] },
    { name: "online", description: "Who's using your script right now", ...staff, options: service },
    { name: "ban", description: "Block someone from your script", ...staff, options: [text("who", "Roblox name, user ID, Nyx ID, or a HWID from another service", { required: true, max_length: 128, autocomplete: true }), text("time", time + ". Permanent if you leave it out"), text("reason", "They see this", { max_length: 200 })] },
    { name: "unban", description: "Let someone back in", ...staff, options: [text("who", "Pick from the list, or type who it is", { required: true, max_length: 128, autocomplete: true })] },
    { name: "bans", description: "Everyone who's blocked", ...staff, options: service },
    {
      name: "announce", description: "Tell people something, in Discord or in the game", ...staff,
      options: [
        { type: 1, name: "discord", description: "Post news in one of your channels", options: [{ type: 7, name: "channel", description: "Where it goes. You can still change it", channel_types: [0, 5] }, { type: 3, name: "kind", description: "What it's about", choices: Object.entries(SAYS).map(([value, [name]]) => ({ name, value })) }] },
        { type: 1, name: "game", description: "Pop up on the screen of everyone who's playing", options: [{ type: 3, name: "time", description: "How long it's on screen", choices: Object.entries(NOTE_SHOWS).map(([value, name]) => ({ name, value })) }, { type: 5, name: "pinned", description: "Nobody can close it, it goes away by itself" }] },
        { type: 1, name: "list", description: "The ones from before, in Discord and in the game" },
      ],
    },
    { name: "errors", description: "What broke in your script, and for how many", ...staff },
    {
      name: "switch", description: "Switch features of your script off and on again", ...staff,
      options: [
        { type: 1, name: "off", description: "Nobody can use it until it's on again", options: [text("feature", "Like Visuals: Fullbright, or a whole section like Visuals", { required: true, max_length: 60, autocomplete: true }), text("why", "Players see this", { max_length: 120 }), text("time", "Like 2h or 3d. Until you switch it on if you leave it out"), text("below", "Only in versions older than this, like 1.5", { max_length: 24 })] },
        { type: 1, name: "on", description: "It works again for everyone", options: [text("feature", "Pick from the list", { required: true, max_length: 60, autocomplete: true })] },
        { type: 1, name: "list", description: "What's off right now" },
      ],
    },
    {
      name: "script", description: "Links that show a website instead of your code", ...staff, default_member_permissions: "8",
      options: [
        { type: 1, name: "list", description: "Your script links, and the line for each" },
        { type: 1, name: "upload", description: "Put up a script, or a new version of one", options: [text("name", "Pick one, or type a new name", { required: true, max_length: 60, autocomplete: true }), { type: 11, name: "file", description: "Your .lua or .txt file", required: true }] },
      ],
    },
    { name: "giveaway", description: "Give keys away to people who press a button", ...staff, options: [{ type: 1, name: "new", description: "Set one up, look at it, then start it" }, { type: 1, name: "list", description: "The ones that are running, and the ones before" }] },
    ...(bot.club.on ? [{ name: "redeem", description: "Use your key to get the customer role", contexts: [0], integration_types: [0], default_member_permissions: null, options: [text("key", "The one you use in the script", { max_length: 200 })] }] : []),
    { name: "settings", description: "Change how the bot looks and what it shows", ...staff, default_member_permissions: "8" },
    {
      name: "server", description: "Build this Discord server, or change it", ...staff, default_member_permissions: "8",
      options: [
        { type: 1, name: "build", description: "Channels, roles, tickets and pictures from a template" },
        { type: 1, name: "picture", description: "Use a picture of your own", options: [{ type: 3, name: "where", description: "Where it shows up", required: true, choices: [{ name: "All banners at once", value: "all" }, ...DRESS.map((id) => ({ name: DRESSED[id][0], value: id })), ...Object.entries(SECTIONS).filter(([id]) => !["calls", "voice"].includes(id)).map(([id, [, name]]) => ({ name: "The whole category " + name, value: "#" + id })), ...DRAWN.map((id) => ({ name: "Banner in " + ROOMS[id][2], value: id }))] }, { type: 11, name: "file", description: "PNG, JPG, GIF or WebP. A GIF moves", required: true }] },
      ],
    },
    { name: "trial", description: "Give a device a new free trial", ...staff, options: [text("who", "Name or Nyx ID", { required: true, autocomplete: true })] },
  ];
}

async function liveSince(db) {
  const pace = await db.prepare("SELECT wait FROM pace WHERE id = 3").first();
  return Math.floor(Date.now() / 1000) - Math.ceil(Math.max(ONLINE_EVERY, pace ? pace.wait : 0) * 2.5);
}

// the numbers on the panel and in the app
async function inAll(db, now, zone) {
  const [keys, all, near, stops, tests] = await Promise.all([keysNow(db), everyone(db), around(db, zone), db.prepare("SELECT COUNT(*) AS n FROM blocks WHERE until IS NULL OR until > ?").bind(now).first(), trialsNow(db)]);
  return { keys, folk: { n: all.everyone, today: near.today }, stops, tests };
}

async function online(db) {
  const { live, some } = await around(db);
  return { total: live, names: some.map((p) => ({ name: p.name || p.user, about: p.user, job: p.job || "" })) };
}

function label(text, most) {
  return typeof text === "string" ? text.replace(/[\u0000-\u001f\u007f\u200b-\u200f\u2028-\u202e]+/g, " ").trim().slice(0, most) : "";
}

async function still(db, who, ask) {
  const stop = await blocked(db, who);
  if (stop) return answer(stop);
  if (Array.isArray(ask.errors)) {
    await quietly(() => broke(db, who, ask));
    return answer({ ok: true, look: true, heard: true });
  }
  const now = Math.floor(Date.now() / 1000), day = dayIn(await homeZone(db), now);
  const about = ask.about && typeof ask.about === "object" ? ask.about : {};
  const facts = [label(about.app, 40) || null, about.phone === true ? 2 : about.phone === false ? 1 : null, label(about.game, 60) || null];
  const work = [
    db.prepare("UPDATE players SET seen = ?1, app = COALESCE(?2, app), kind = COALESCE(?3, kind), game = COALESCE(?4, game), pass = COALESCE(?6, pass), job = COALESCE(?7, job) WHERE user = ?5").bind(ask.gone === true ? 0 : now, ...facts, who.user, readPass(ask.access), readJob(ask.job) || null),
    db.prepare("SELECT wait FROM pace WHERE id = 3"),
  ];
  if (Math.random() < 0.05 && (await claim(db, 18, now, 600))) work.push(db.prepare("INSERT OR REPLACE INTO pace (id, wait) SELECT 3, CAST(MIN(1800, COUNT(*) * 86400.0 / ?) AS INTEGER) FROM players WHERE last >= ? AND seen >= ?").bind(ONLINE_PER_DAY, now - PLAYS, now - 4500));
  const done = await db.batch(work);

  const used = new Map(), add = (kind, name, n) => name && used.set(kind + name, (used.get(kind + name) || 0) + n);
  const events = (Array.isArray(ask.events) ? ask.events : []).filter((e) => e && typeof e === "object").slice(0, 20);
  for (const name of (Array.isArray(ask.features) ? ask.features : []).slice(0, 30)) add("f", label(name, 60), 1);
  for (const e of events) add("e", label(e.name, 60), Number.isInteger(e.count) ? Math.min(Math.max(e.count, 1), 100) : 1);
  for (const name of (Array.isArray(ask.on) ? ask.on : []).slice(0, 60)) add("o", label(name, 60), 1);
  for (const name of (Array.isArray(ask.both) ? ask.both : []).slice(0, 30)) add("b", label(name, 60), 1);
  if (used.size > 0 && Date.now() - shareAt > 60000) {
    const row = await db.prepare("SELECT COALESCE(SUM(runs), 0) AS runs FROM halves WHERE half > ?").bind(Math.floor(now / HALF) - DAY / HALF).first();
    startsNow = row.runs;
    shareAt = Date.now();
  }
  // a long list writes more, so it's picked less often and counts for more
  const oneIn = Math.max(1, Math.ceil((startsNow * Math.max(1, used.size / 15)) / BUSY_DAY));
  if (used.size > 0 && (oneIn === 1 || Math.random() < 1 / oneIn)) {
    const list = [...used].map(([what, n]) => [what, n * oneIn]);
    await db.prepare("INSERT INTO uses (day, what, n) SELECT ?1, json_extract(value, '$[0]'), json_extract(value, '$[1]') FROM json_each(?2) WHERE (SELECT COUNT(*) FROM uses WHERE day = ?1) < 600 OR EXISTS (SELECT 1 FROM uses WHERE day = ?1 AND what = json_extract(value, '$[0]')) ON CONFLICT (day, what) DO UPDATE SET n = n + excluded.n").bind(day, JSON.stringify(list)).run();
  }
  for (const e of events.filter((x) => x.tell === true && label(x.name, 60)).slice(0, 5)) await note(db, "event", who.user, JSON.stringify([label(e.name, 60), label(e.detail, 150)]));

  const pace = done[1].results[0], key = typeof ask.key === "string" && ask.gone !== true ? await quietly(async () => {
    const { first, ...back } = await judge(db, tidy(ask.key), who.user, false);
    return back;
  }, undefined) : undefined;
  const menu = ask.gone === true ? {} : await quietly(() => menuFor(db, ask), {}), every = gate ? Math.min(ONLINE_EVERY, (await quietly(() => menuNow(db), MENU)).every) : ONLINE_EVERY;
  return answer({ ok: true, look: true, wait: Math.max(every, pace ? pace.wait : 0), key, ...menu });
}

const added = (names) => names.map((n) => (n === "peak" ? "peak = MAX(peak, excluded.peak)" : `${n} = ${n} + excluded.${n}`)).join(", ");
// gap: how many half hours ago this person was here before
function count(db, more, gap = 0) {
  const names = Object.keys(more), half = Math.floor(Date.now() / 1000 / HALF), spot = "g" + gap;
  return db.prepare(`INSERT INTO halves (half, ${names.join(", ")}, gaps) VALUES (?, ${names.map(() => "?").join(", ")}, '${gap > 0 ? `{"${spot}":1}` : "{}"}') ON CONFLICT (half) DO UPDATE SET ${added(names)}${gap > 0 ? `, gaps = json_set(gaps, '$.${spot}', COALESCE(json_extract(gaps, '$.${spot}'), 0) + 1)` : ""}`).bind(half, ...names.map((n) => more[n]));
}

// A day starts at midnight where somebody lives. So numbers are kept for every half hour, and put together for the time zone of whoever looks.
// "days" has what's older than that, and everything from before 2.59, when a day was one in UTC
const FAR = 50;
const zones = new Map(), midnights = new Map();
let ownZone = "UTC";
let zoneAt = 0;
let zoneSeen = false;
function clockIn(zone) {
  if (!zones.has(zone)) {
    if (zones.size > 100) zones.clear();
    zones.set(zone, new Intl.DateTimeFormat("en-US", { timeZone: zone, hourCycle: "h23", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric", second: "numeric" }));
  }
  return zones.get(zone);
}
function readZone(zone) {
  if (typeof zone !== "string" || !/^[A-Za-z][\w+\-/]{1,60}$/.test(zone)) return "";
  try {
    return clockIn(zone).resolvedOptions().timeZone;
  } catch {
    return "";
  }
}
const setHome = (saved) => {
  const { own, seen } = parse(saved, {}) || {};
  [ownZone, zoneAt, zoneSeen] = [readZone(own) || readZone(seen) || "UTC", Date.now(), !!seen];
};
// the time zone of the one who owns the server, for everything that's the same for everybody, like the bot's messages
async function homeZone(db) {
  if (Math.abs(Date.now() - zoneAt) > 60000) setHome(((await db.prepare("SELECT value FROM bot WHERE name = 'zone'").first()) || {}).value);
  return ownZone;
}
// the first time zone that asks with the password is the owner's, until they pick another one
async function learnZone(db, asked) {
  await homeZone(db);
  const zone = zoneSeen ? "" : readZone(asked), row = zone && (await db.prepare("SELECT value FROM bot WHERE name = 'zone'").first());
  if (!zone) return;
  const saved = JSON.stringify({ own: "", ...parse(row && row.value, {}), seen: zone }), now = Math.floor(Date.now() / 1000), look = await db.prepare("SELECT value FROM bot WHERE name = 'look'").first(), had = parse(look && look.value, {});
  await saveBot(db, "zone", saved);
  setHome(saved);
  // reports had an hour in UTC before, and they keep coming at the same moment
  if (!row && Number.isInteger(had.hour)) await saveBot(db, "look", { ...had, hour: (((had.hour + Math.round(shiftIn(ownZone, now) / 3600)) % 24) + 24) % 24 });
}
function shiftIn(zone, at) {
  if (zone === "UTC") return 0;
  const p = {};
  for (const { type, value } of clockIn(zone).formatToParts(at * 1000)) p[type] = Number(value);
  return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) / 1000 - at;
}
const dayIn = (zone, at) => Math.floor((at + shiftIn(zone, at)) / DAY);
const hourIn = (zone, at) => Math.floor((((at + shiftIn(zone, at)) % DAY) + DAY) % DAY / 3600);
// when a day begins there. The clock can change that very night, so both are tried
function startOf(zone, day) {
  const name = zone + " " + day;
  if (!midnights.has(name)) {
    const spots = [-1, 1].map((d) => day * DAY - shiftIn(zone, (day + d) * DAY)).sort((a, b) => a - b);
    if (midnights.size > 5000) midnights.clear();
    midnights.set(name, spots.find((at) => dayIn(zone, at) >= day && dayIn(zone, at - 1) < day) ?? spots[0]);
  }
  return midnights.get(name);
}
const halfOf = (at) => Math.round(at / HALF);
const LATER = 1e9;

// half hours to days. Somebody counts once a day: the first time, when their time before was before midnight
function grouped(zone, rows, into = new Map()) {
  let day = null, from = 0, to = 0;
  for (const r of [...rows].sort((a, b) => a.half - b.half)) {
    if (day === null) [day, to] = [dayIn(zone, r.half * HALF) - 2, 0];
    while (r.half >= to) [day, from, to] = [day + 1, halfOf(startOf(zone, day + 1)), halfOf(startOf(zone, day + 2))];
    const people = Object.entries(parse(r.gaps, {}) || {}).reduce((sum, [gap, n]) => sum + (Number(gap.slice(1)) > r.half - from ? Number(n) || 0 : 0), 0);
    put(into, day, { ...r, people });
  }
  return into;
}
function put(into, day, row) {
  const one = into.get(day) || { day, ...Object.fromEntries(COUNTS.map((c) => [c, 0])) };
  for (const c of COUNTS) one[c] = c === "peak" ? Math.max(one[c], row[c]) : one[c] + row[c];
  into.set(day, one);
}
async function daysOf(db, zone, from, to) {
  const today = dayIn(zone, Math.floor(Date.now() / 1000)), edge = halfOf(startOf(zone, today));
  const read = async (a, b, x, y) => (await db.batch([db.prepare("SELECT * FROM days WHERE day BETWEEN ? AND ?").bind(a, b), db.prepare("SELECT * FROM halves WHERE half >= ? AND half < ?").bind(x, y)])).map((r) => r.results);
  // a day that's over doesn't change anymore
  const all = new Map((await countOnce(db, `days:${zone}:${from}:${to}:${today}`, 200000, async () => {
    const [old, rows] = await read(from, Math.min(to, today - 1), halfOf(startOf(zone, from)), Math.min(edge, halfOf(startOf(zone, to + 1)))), back = grouped(zone, rows);
    for (const d of old) put(back, d.day, d);
    return { value: [...back.values()], rows: old.length + rows.length };
  }, true)).map((d) => [d.day, { ...d }]));
  if (to >= today) {
    const [old, rows] = await read(today, LATER, edge, LATER);
    grouped(zone, rows, all);
    // in UTC it could be tomorrow already
    for (const d of old) put(all, today, d);
  }
  return [...all.values()].sort((a, b) => a.day - b.day);
}
// every start there ever was. What's over is only added up now and then
async function startsEver(db) {
  const { n, half } = await countOnce(db, "starts", 200000, async () => {
    const half = Math.floor(Date.now() / 1000 / HALF), row = await db.prepare("SELECT (SELECT COALESCE(SUM(runs), 0) FROM days) + (SELECT COALESCE(SUM(runs), 0) FROM halves WHERE half < ?1) AS n, (SELECT COUNT(*) FROM days) + (SELECT COUNT(*) FROM halves) AS rows").bind(half).first();
    return { value: { n: row.n, half }, rows: row.rows * 2 };
  }, true);
  return n + (await db.prepare("SELECT COALESCE(SUM(runs), 0) AS n FROM halves WHERE half >= ?").bind(half).first()).n;
}
// half hours that are older than a month become days
async function fold(db, now) {
  const zone = await homeZone(db), { results } = await db.prepare("SELECT * FROM halves WHERE half < ? ORDER BY half LIMIT 3000").bind(halfOf(startOf(zone, dayIn(zone, now) - HALVES_DAYS))).all();
  if (results.length === 0) return;
  const cols = ["day", ...COUNTS], rows = [...grouped(zone, results).values()].map((d) => cols.map((c) => d[c]));
  await db.batch([
    db.prepare(`INSERT INTO days (${cols.join(", ")}) SELECT ${cols.map((_, i) => `json_extract(value, '$[${i}]')`).join(", ")} FROM json_each(?) WHERE true ON CONFLICT (day) DO UPDATE SET ${added(COUNTS)}`).bind(JSON.stringify(rows)),
    db.prepare("DELETE FROM halves WHERE half <= ?").bind(results.at(-1).half),
  ]);
}

async function feed(db) {
  if (!rules || Date.now() - rulesAt > 60000) {
    const row = await db.prepare("SELECT value FROM bot WHERE name = 'place'").first();
    rules = row ? parse(row.value, {}) : {};
    rulesAt = Date.now();
  }
  return rules;
}

async function note(db, kind, user, text = "") {
  const { feed: channel, tells } = await feed(db);
  if (!channel || !Array.isArray(tells) || !tells.includes(kind)) return;
  const { meta } = await db.prepare("INSERT INTO news (at, kind, user, text) SELECT ?, ?, ?, ? WHERE (SELECT COUNT(*) FROM news) < ?").bind(Math.floor(Date.now() / 1000), kind, user, text, kind === "start" || kind === "open" ? 200 : 300).run();
  if (meta.changes === 0) await db.prepare("INSERT INTO pace (id, wait) VALUES (10, 1) ON CONFLICT (id) DO UPDATE SET wait = wait + 1").run();
  fresh = true;
}

async function claim(db, id, now, wait) {
  const turn = await db.prepare("INSERT INTO pace (id, wait) VALUES (?1, ?2) ON CONFLICT (id) DO UPDATE SET wait = excluded.wait WHERE wait <= ?3").bind(id, now + wait, now).run();
  return turn.meta.changes > 0;
}

function behind(db, ctx, secret) {
  if (!ctx || !ctx.waitUntil || secret.length < 12) return;
  const safe = (work) => ctx.waitUntil(work().catch((problem) => console.error(problem.say || problem)));
  const now = Date.now(), sleep = (seconds) => new Promise((done) => setTimeout(done, seconds * 1000));
  if (fresh && waiter <= now) {
    fresh = false;
    waiter = now + NEWS_WAIT * 1000;
    safe(async () => {
      await sleep(NEWS_WAIT);
      if (await deliver(db, secret)) return;
      await sleep(NEWS_WAIT + 2);
      await deliver(db, secret);
    });
  }
  if (brokeAt > 0 && brokeAt <= now) {
    brokeAt = 0;
    safe(async () => {
      await sleep(6);
      await tellErrors(db, secret);
    });
  }
  if (pulseAt <= now) {
    pulseAt = now + 60000;
    safe(() => pulse(db, secret));
    safe(() => due(db, secret));
    safe(() => endGifts(db, secret));
    if (!gate) safe(() => clubCheck(db, secret));
  }
}

const brief = (left) => (left >= 2 * DAY ? Math.round(left / DAY) + "d" : left >= 5400 ? Math.round(left / 3600) + "h" : Math.max(1, Math.round(left / 60)) + "m");
const nth = (n) => n + (n % 100 > 10 && n % 100 < 14 ? "th" : { 1: "st", 2: "nd", 3: "rd" }[n % 10] || "th");
const capital = (text) => text.replace(/^[a-z]/, (c) => c.toUpperCase());

function holds(pass) {
  const p = parse(pass, null) || {}, left = p.until > Date.now() / 1000 ? `, ${sayLeft(p.until, Math.floor(Date.now() / 1000))} left` : p.until > 0 ? ", over by now" : "";
  if (p.k === "trial") return "Free trial" + left;
  if (p.k === "key") return capital([p.until === 0 && "lifetime", p.plan, "key"].filter(Boolean).join(" ")) + (p.at && p.at !== "Nyx" ? " from " + p.at : "") + left;
  return p.k === "free" ? "No key needed" : p.k === "none" ? "No key" : "";
}

function access(row, { named, logo }, shelf, short) {
  const p = parse(row.pass, null) || {}, got = new Map(row.got || []), now = Math.floor(Date.now() / 1000), kind = got.has("trial") ? "trial" : got.has("key") ? "key" : p.k;
  const left = (kind === p.k || got.size > 0) && p.until > now ? (short ? brief(p.until - now) : sayTime(p.until - now)) : "", rest = left && (short ? `, ${left} left` : ` (${left} left)`);
  if (kind === "trial") return { left, plan: "", access: (short ? (got.has("trial") && row.kind !== "new" ? "New trial" : "Trial") : got.has("trial") ? "with a new free trial" : "on a free trial") + rest };
  if (kind === "free" || kind === "none") return { left: "", plan: "", access: short ? HAS[kind] : kind === "none" ? "without a key" : "with no key needed" };
  if (kind !== "key") return { left: "", plan: "", access: "" };
  const plan = clean(p.plan || "", 40), from = p.at && p.at !== "Nyx" ? p.at : "", code = got.get("key") ? ` \`${got.get("key")}...\`` : "", words = [got.has("key") && !(short && row.kind === "new") && "new", p.until === 0 && "lifetime", p.plan && plan, "key"].filter(Boolean).join(" ");
  if (short) return { left, plan, access: `${from ? `${logo(logoOf(shelf, from)) || clean(from, 30)} ` : ""}${from && !logo(logoOf(shelf, from)) ? words : capital(words)}${code}${rest}` };
  return { left, plan, access: `using a${/^\W*[aeiou]/i.test(words) ? "n" : ""} ${words}${code}${from ? ` from ${named(from)}` : ""}${rest}` };
}

// "[UPD 3] Blox Fruits" is just "Blox Fruits" in a short line
function plainGame(name) {
  const plain = name.replace(/\[[^\]]*\]|\([^)]*\)|\{[^}]*\}|\u3010[^\u3011]*\u3011/g, " ").replace(/[\p{Extended_Pictographic}\uFE0F\u200D]/gu, "").replace(/\s+/g, " ").replace(/^[\s|:!\u2022-]+|[\s|:\u2022-]+$/g, "") || name.trim();
  return plain.length > 32 ? plain.slice(0, 31).trimEnd() + "\u2026" : plain;
}

function called(bot, row) {
  return bot.place.feedOpen ? "**Someone**" : `**${clean(row.name || (["blocked", "trial", "open"].includes(row.kind) ? row.text : "") || row.user, 40)}**`;
}

function happened(bot, draw, row) {
  const { facts, time, length } = bot.look, short = length !== "full", open = bot.place.feedOpen, has = (fact) => facts.includes(fact), rows = length === "rows" && !bot.look.words[row.kind];
  const mine = access(row, draw, bot.shelf || {}, short), executor = row.app ? draw.named(row.app) : "", game = clean(short ? plainGame(row.game || "") : row.game || "", 60), id = !open && row.nyx ? `\`${row.nyx}\`` : "", runs = row.runs > 0 ? nth(row.runs) : "";
  const device = row.phone ? (row.phone === 2 ? "phone" : "PC") : "", mark = device && short && draw.logo(row.phone === 2 ? "phone" : "pc"), kind = mark ? (bot.look.logos === "only" ? mark : `${mark} ${capital(device)}`) : short ? capital(device) : device;
  const details = (short
    ? [has("access") && mine.access, has("app") && executor, has("kind") && kind, has("game") && game, has("runs") && row.kind !== "new" && runs && `${runs} start`, has("id") && id]
    : [has("access") && mine.access, has("app") && executor && "with " + executor, has("kind") && device && "on a " + device, has("game") && game && "in " + game, has("runs") && row.kind !== "new" && runs && `their ${runs} start`, has("id") && id && "Nyx ID " + id]).filter(Boolean).join(short ? " \u00B7 " : ", ");
  const job = !open && row.job && !["wrong", "blocked"].includes(row.kind) ? `\`${row.job}\`` : "", under = job && bot.look.jobs.includes("lines") && !(bot.look.words[row.kind] || "").includes("{job}") ? "JobId " + job : "";
  const [title, detail] = row.kind === "event" ? parse(row.text, []) : [];
  const words = wording(bot, row.kind, { player: called(bot, row), details: rows ? "" : details, access: mine.access, left: mine.left, plan: mine.plan, executor, device: kind, game, job, runs, id, key: `\`${row.text}...\``, service: draw.named(row.text), count: clean(row.text), event: clean(title, 60), detail: clean(detail, 150) });
  const face = draw.face(front(bot, row.kind)), times = row.n > 1 && `**x${row.n}**`, when = time !== "none" && `<t:${row.at}:${{ ago: "R", clock: "t", date: "f" }[time]}>`;
  if (!rows) return words && [face, words, times, when].filter(Boolean).join(" ") + (under && "\n-# " + under);
  // name and time, then what they have, then where they play
  const whole = WORDS[row.kind].short.includes("{details}"), line = (list) => list.filter(Boolean).join(" \u00B7 "), where = line([whole && has("game") && game, whole && has("id") && id && "Nyx ID " + id, under]);
  return words && [`${face} ${line([words, whole && has("runs") && row.kind !== "new" && runs && `${runs} start`, times, when])}`.trim(), whole && line([has("access") && mine.access, has("app") && executor, has("kind") && kind]), where && "-# " + where].filter(Boolean).join("\n");
}

function gathered(rows, merge) {
  const out = [], mine = new Map(), start = (kind) => kind === "new" || kind === "start";
  for (const row of rows) {
    const one = { ...row, n: start(row.kind) ? 1 : 0, got: [] }, had = merge && row.user && mine.get(row.user);
    if (!["new", "start", "open", "trial", "key"].includes(row.kind)) out.push(one);
    else if (!had) {
      out.push(one);
      mine.set(row.user, one);
    } else if (start(row.kind)) {
      if (!start(had.kind) && had.kind !== "open") had.got.push([had.kind, had.text]);
      Object.assign(had, { n: had.n + 1, at: row.at, kind: had.kind === "new" ? "new" : row.kind, text: row.text });
    } else if (row.kind === "open") continue;
    else if (start(had.kind)) had.got.push([row.kind, row.text]);
    else if (had.kind === "open") Object.assign(had, one);
    else out.push(one);
  }
  return out;
}

const CROWD = { new: "New", start: "Started it", open: "No key yet", trial: "New free trials", blocked: "Blocked, but tried" };
const MORE = { new: ["new player"], start: ["start"], open: ["without a key", "without a key"], key: ["new key"], given: ["key from ad links", "keys from ad links"], wrong: ["time wrong keys", "times wrong keys"], blocked: ["blocked person", "blocked people"], trial: ["free trial"], event: ["event"] };

function crowd(bot, draw, all) {
  const out = [], { look } = bot;
  for (const kind of new Set(all.map((e) => e.kind))) {
    const some = all.filter((e) => e.kind === kind);
    if (!CROWD[kind]) {
      out.push(...some.map((e) => happened(bot, draw, e)));
      continue;
    }
    const head = `${draw.face(front(bot, kind))} **${CROWD[kind]}:** `.trimStart(), name = (e) => {
      const mark = look.facts.includes("app") && e.app && draw.logo(logoOf(bot.shelf || {}, e.app) || "executor");
      return `${mark ? mark + " " : ""}${clean(e.name || (kind === "start" || kind === "new" ? "" : e.text) || e.user, 40)}${e.n > 1 ? ` x${e.n}` : ""}`;
    };
    if (bot.place.feedOpen) out.push(head + big(some.reduce((sum, e) => sum + Math.max(1, e.n), 0)));
    else for (let i = 0; i < some.length; i += 25) out.push(head + some.slice(i, i + 25).map(name).join(", "));
  }
  return out;
}

function lettered(bot, draw, rows, lost) {
  const { look } = bot, all = gathered(rows.filter((row) => Object.hasOwn(NEWS, row.kind)), look.merge), room = look.most || all.length, rank = { start: 2, open: 2, new: 1 };
  const shown = new Set(all.map((e, i) => [i, rank[e.kind] || 0]).sort((a, b) => a[1] - b[1] || a[0] - b[0]).slice(0, room).map(([i]) => i)), some = all.filter((_, i) => shown.has(i)), left = {};
  all.forEach((e, i) => { if (!shown.has(i)) left[e.kind] = (left[e.kind] || 0) + Math.max(1, e.n); });
  const safe = (make) => {
    try {
      return make();
    } catch (problem) {
      console.error(problem);
      return "";
    }
  };
  const lines = look.length === "names" ? safe(() => crowd(bot, draw, some)) || [] : some.map((e) => safe(() => happened(bot, draw, e))), more = Object.values(left).reduce((sum, n) => sum + n, 0) + lost;
  if (more > 0) lines.push(`and **${big(more)}** more${lost > 0 ? "" : `: ${Object.entries(left).map(([kind, n]) => `${big(n)} ${n === 1 ? MORE[kind][0] : MORE[kind][1] || MORE[kind][0] + "s"}`).join(", ")}`}`);
  const posts = [];
  for (const line of lines.filter(Boolean).map((l) => l.slice(0, 1500))) {
    const last = posts.at(-1);
    if (last && last.length < 25 && last.join("\n").length + line.length < 3200) last.push(line);
    else posts.push([line]);
  }
  return posts;
}

async function deliver(db, secret, old = 0) {
  const now = Math.floor(Date.now() / 1000), oldest = await db.prepare("SELECT MIN(at) AS at FROM news").first();
  if (oldest.at === null || now - oldest.at < old) return oldest.at === null;
  if (!(await claim(db, 4, now, NEWS_WAIT + 8))) return false;
  const bot = await loadBot(db), place = bot.place || {}, { look } = bot, until = now - OPEN_WAIT, room = look.most ? 400 : 120;
  if (!bot.app || !place.feed) {
    await db.prepare("DELETE FROM news").run();
    return true;
  }
  const [{ results }, over, all] = await db.batch([
    db.prepare("SELECT news.id, news.at, news.kind, news.user, news.text, players.name, players.app, players.kind AS phone, players.game, players.pass, players.runs, players.job, players.id AS nyx FROM news LEFT JOIN players ON players.user = news.user WHERE news.kind <> 'open' OR news.at <= ? ORDER BY news.id LIMIT ?").bind(until, room),
    db.prepare("SELECT wait FROM pace WHERE id = 10"),
    db.prepare("SELECT COUNT(*) AS n FROM news"),
  ]), lost = over.results[0] ? over.results[0].wait : 0, rest = all.results[0].n - results.length, wait = (at) => db.prepare("UPDATE pace SET wait = ? WHERE id = 4").bind(at).run();
  if (results.length === 0) {
    await wait(0);
    return rest === 0;
  }
  const token = await unseal(bot.rows.token, secret);
  let posts = lettered(bot, drawing(bot), results, lost), sent = 0;
  if (await quietly(() => stock(db, bot, token, 6), false)) posts = lettered(bot, drawing(bot), results, lost);
  try {
    for (const lines of posts) {
      const back = await discord(token, "POST", `/channels/${place.feed}/messages`, drawing(bot).log("feed", look.length === "rows" ? lines : [lines.join("\n")]));
      if (!back.ok && ![400, 403, 404].includes(back.status)) throw trouble("Discord didn't take the activity.");
      sent++;
    }
  } catch (problem) {
    if (sent === 0) throw problem;
    console.error(problem.say || problem);
  }
  const left = posts.slice(sent).reduce((sum, lines) => sum + lines.length, 0);
  await db.batch([
    db.prepare("DELETE FROM news WHERE id <= ? AND (kind <> 'open' OR at <= ?)").bind(results.at(-1).id, until),
    db.prepare("INSERT INTO pace (id, wait) VALUES (10, ?1) ON CONFLICT (id) DO UPDATE SET wait = ?1").bind(left),
  ]);
  if (look.every > 0) await wait(now + look.every * 60 - 5);
  return rest === 0 || look.every > 0;
}

// the staff log: who did what, and below it what it was about. say is { spot, did, lines, open, color }, or a function that finds it out
const watched = (bot, kind) => !!bot.app && !!bot.place && !!bot.place.log && bot.look.logs.includes(kind);
async function logged(bot, secret, kind, by, say) {
  if (!watched(bot, kind)) return;
  const { spot = "bell", did, lines = [], open = [], color } = typeof say === "function" ? await say() : say, draw = drawing(bot), rows = bot.look.entry.includes("open") ? open.filter((b) => b && b.custom_id.length <= 100).slice(0, 5) : [];
  await discord(await unseal(bot.rows.token, secret), "POST", `/channels/${bot.place.log}/messages`, draw.log("log", [[`${draw.face(spot)} ${by} ${did}`.trim(), ...lines.filter(Boolean)].join("\n")], rows.length > 0 ? [rows] : [], color));
}

const dots = (list) => list.filter(Boolean).join(" \u00B7 ");
// an emoji says what the line is about, or a word when emojis are turned off
const fact = (bot, draw, what, spot, name, text) => (text && bot.look.entry.includes(what) ? (draw.quiet ? `**${name}:** ${text}` : `${draw.face(spot)} ${text}`) : "");
const leftOf = (k) => (/^\d/.test(k.left || "") ? k.left + " left" : clean(k.left));
const quoted = (text) => "`" + String(text).replace(/[`\r\n]/g, "") + "`";

// enough of a key to know which one it is, and not enough to use it
function masked(bot, key, whole) {
  const text = String(key).replace(/[`\r\n]/g, "");
  if (whole || bot.look.masked === "whole" || text.endsWith("...")) return quoted(text.slice(0, 120));
  const shown = Math.max(3, Math.min(16, text.length - Math.max(4, Math.ceil(text.length / 3)))), back = Math.min(4, Math.floor(shown / 3));
  return quoted(text.slice(0, shown - back) + "..." + text.slice(-back));
}

function keyEntry(bot, service, { spot, did, was, now, gone, freed, added, changed, ban, color }) {
  const draw = drawing(bot), k = now || was, say = (...a) => fact(bot, draw, ...a);
  if (!k) return { spot, did, color, lines: ban ? banLines(bot, draw, ban) : [] };
  const extra = (one) => new Map((one.extra || []).filter(([, v, plain]) => v && !plain).map(([n, v]) => [n, String(v)])), more = extra(k), old = freed || gone || !now ? was || k : k;
  const folk = [old.who].flat().filter(Boolean).slice(0, 4).map((w) => { const [name, ...rest] = String(w).split(", "); return /^<@\d+>$/.test(w) ? w : [`**${clean(name, 60)}**`, ...rest.map((x) => clean(x, 60))].join(", "); });
  const facts = (one) => new Map([["Note", one.note || ""], ["Used by", [one.who].flat().filter(Boolean).join(", ")], ...extra(one)]);
  const news = changed && was && now ? [...new Set([...facts(was).keys(), ...facts(now).keys()])].filter((n) => (facts(was).get(n) || "") !== (facts(now).get(n) || "")).map((n) => `${n}: ${[was, now].map((one) => { const v = facts(one).get(n); return v ? v.split(", ").map((w) => (/^<@\d+>$/.test(w) ? w : clean(w, 80))).join(", ") : "none"; }).join(" \u2192 ")}`) : [];
  const name = k.name || [k.who].flat().find((w) => /^\w{3,20}$/.test(w || "")) || "", player = service === "nyx" ? k.account : name && `${service}:${name}`;
  return {
    spot, did, color,
    lines: [
      say("key", "key", "Key", dots([masked(bot, k.title, gone), bot.look.entry.includes("note") && dots([more.get("Tier") === "Premium" && "Premium", more.get("Level") && "Level " + clean(more.get("Level"), 20), [more.get("Service"), more.get("Provider")].filter(Boolean).map((x) => clean(x, 40)).join(", "), k.note && k.note !== "Discord" && !news.some((n) => n.startsWith("Note: ")) && clean(k.note, 80)])])),
      say("who", "player", "Used by", folk.join(", ") || (old.used ? "Someone, their name isn't known" : "Nobody yet")),
      ...(ban ? banLines(bot, draw, ban) : [say("left", "trial", "Time", added && was && now ? `${leftOf(was)} \u2192 ${leftOf(now)}` : leftOf(spot === "off" && was ? was : old))]),
      ...news.map((text) => say("note", "note", "Changed", text)),
    ],
    open: [now && !gone && String(k.id) !== String(k.title) && draw.button("Open the key", "key", `open|${service}|${k.id}`), player && draw.button("Open the player", "player", `player|nyx|${player}`)],
  };
}

function banLines(bot, draw, { lasts, reason, devices = [], more }) {
  const say = (...a) => fact(bot, draw, ...a);
  return [
    say("device", "server", "HWID", devices.slice(0, 3).map(({ hwid, nyx }) => quoted(cut(hwid)) + (nyx ? `, Nyx ID \`${nyx}\`` : "")).join("\n") + (devices.length > 3 ? ` and ${devices.length - 3} more` : "")), say("device", "server", "Also", more),
    say("left", "trial", "Time", lasts > 0 ? sayTime(lasts) : "Permanent"), say("why", "note", "Reason", reason && clean(reason)),
  ];
}

function madeEntry(bot, service, { made, lasts, note, place, person, on }) {
  const draw = drawing(bot), say = (...a) => fact(bot, draw, ...a), show = (key) => (service === "nyx" && bot.look.masked !== "whole" ? quoted(key.slice(0, KEY_START.length + 6) + "...") : masked(bot, key)), from = place && ((bot.plugs[service] || {}).places || []).find((p) => p.id === place);
  return {
    spot: "new", did: `made ${made.length === 1 ? "a key" : made.length + " keys"}${on}`, color: GREEN,
    lines: [
      say("key", "key", made.length === 1 ? "Key" : "Keys", made.slice(0, 5).map(show).join(", ") + (made.length > 5 ? ` and ${made.length - 5} more` : "")), say("left", "trial", "Time", lasts > 0 ? `${sayTime(lasts)}${made.length > 1 ? " each" : ""}` : "Lifetime"),
      say("who", "gift", "For", /^\d{5,25}$/.test(person || "") && `For <@${person}>`), say("note", "note", "Note", dots([from && clean(from.name, 40), note && clean(note, 80)])),
    ],
  };
}

// who a block or a trial is about. what is "u" and a Roblox ID, or "d" and a device
async function folkOn(db, what) {
  if (!what) return [];
  return (await db.prepare(`SELECT name, user, id FROM players WHERE ${what[0] === "u" ? "user" : "device"} = ? ORDER BY last DESC LIMIT 3`).bind(what.slice(1)).all()).results;
}

const releaseEntry = (rule) => ({ spot: "off", did: rule.oldest.trim() ? `${rule.tell ? "tells" : "stops"} copies of the script older than **${clean(rule.oldest.trim())}**` : "lets every version of the script work" });

function placeEntry(was, now, arg) {
  const roles = arg === "roles", show = (from, id) => (roles ? from.roles.map((r) => `<@&${r}>`).join(", ") || "only admins" : from[id] ? `<#${from[id]}>` : "none");
  const names = { log: "Staff log", stats: "Stats", feed: "Activity", errors: "Errors" }, lines = roles ? [`${show(was)} \u2192 ${show(now)}`] : Object.keys(names).filter((id) => (was[id] || "") !== (now[id] || "")).map((id) => `${names[id]}: ${show(was, id)} \u2192 ${show(now, id)}`);
  return { spot: "gear", did: `changed ${roles ? "who can use the bot" : "the bot's channels"}`, lines };
}

function postEntry(bot, row, did, more = "") {
  const draw = drawing(bot), link = row.message && bot.place.guild ? `[Go to it](https://discord.com/channels/${bot.place.guild}/${row.channel}/${row.message})` : "";
  return { spot: "post", did, lines: [fact(bot, draw, "note", "list", "Where", dots([more, link])), row.state !== 2 || !row.body.ping ? "" : fact(bot, draw, "who", "player", "Pinged", `Pinged ${/^\d+$/.test(row.body.ping) ? `<@&${row.body.ping}>` : "@" + row.body.ping}`)] };
}

async function whoEntry(db, bot, { spot, did, what, color, lines = () => [] }) {
  const draw = drawing(bot), folk = await quietly(() => folkOn(db, what), []), user = what && what[0] === "u" ? what.slice(1) : "", one = folk[0];
  const about = user ? dots(["Roblox ID " + user, one && one.id && `Nyx ID \`${one.id}\``]) : folk.filter((p) => p.name).map((p) => `**${clean(p.name, 40)}**, Roblox ID ${p.user}`).join("\n");
  return { spot, did: typeof did === "function" ? did(one) : did, color, lines: [fact(bot, draw, "who", "player", "Who", about), ...lines(draw)], open: [one && draw.button("Open the player", "player", `player|nyx|${one.user}`)] };
}

function grew(now, before) {
  if (!before || now === before) return "";
  const by = Math.round((now / before - 1) * 100);
  return by === 0 ? "" : ` ${by > 0 ? "\u25B2" : "\u25BC"} ${Math.abs(by)}%`;
}

async function history(db, from, to, zone = "") {
  const place = zone || (await homeZone(db)), begin = startOf(place, from);
  const pace = await db.prepare("SELECT wait FROM pace WHERE id = 3").first();
  const now = Math.floor(Date.now() / 1000), since = now - Math.ceil(Math.max(ONLINE_EVERY, pace ? pace.wait : 0) * 2.5);
  const folk = await countOnce(db, `folk${to - from}:${begin}`, 1000000, async () => {
    const value = (await db.prepare("SELECT app, kind, game, CASE WHEN json_valid(pass) THEN json_extract(pass, '$.k') END AS pass, SUM(last >= ?1) AS n, SUM(COALESCE(seen, 0) >= ?2) AS live FROM players WHERE last >= ?3 AND (last >= ?1 OR seen >= ?2) GROUP BY 1, 2, 3, 4").bind(begin, since, Math.min(begin, now - PLAYS)).all()).results;
    return { value, rows: value.reduce((n, r) => n + r.n, 0) };
  }, true);
  const days = await daysOf(db, place, Math.min(from - (to - from + 1), to - 6), to);
  const used = (await db.prepare("SELECT what, SUM(n) AS n FROM uses WHERE day BETWEEN ? AND ? GROUP BY what ORDER BY n DESC, what LIMIT 1500").bind(from, to >= dayIn(place, now) ? LATER : to).all()).results;
  return [days, folk, used];
}

const HAS = { trial: "Free trial", key: "Key", free: "Needs no key", none: "No key" };
function shares(folk, name, most) {
  const all = new Map();
  for (const r of folk) if (r[name] !== null && r.n > 0) all.set(r[name], (all.get(r[name]) || 0) + r.n);
  const sum = [...all.values()].reduce((a, b) => a + b, 0);
  return [...all].sort((a, b) => b[1] - a[1]).slice(0, most).map(([what, n]) => [name === "kind" ? (what === 2 ? "Phone or tablet" : "PC") : name === "pass" ? HAS[what] || "Something else" : String(what), Math.round((n / sum) * 100)]);
}

const skipped = (name, skip) => skip.some((s) => name.toLowerCase() === s.toLowerCase() || name.toLowerCase().startsWith(s.toLowerCase() + ": "));

// f: used by hand, o: already on, b: both in the same run, so it isn't counted twice
function ranked(used, { count, skip }) {
  const all = new Map();
  for (const { what, n } of used) {
    if (!"fob".includes(what[0])) continue;
    const name = what.slice(1), at = all.get(name) || { f: 0, o: 0, b: 0 };
    at[what[0]] += n;
    all.set(name, at);
  }
  return [...all].map(([name, { f, o, b }]) => [name, count === "hand" ? f : count === "on" ? o : Math.max(f, o, f + o - b)])
    .filter(([name, n]) => n > 0 && !skipped(name, skip)).sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1));
}

// a list of names with numbers, in the shape that was picked. whole: a colon in the name is just a colon
function ranking({ headed, quiet }, own, id, rows, starts, room, whole) {
  const cut = (name) => { const at = whole ? 0 : name.indexOf(": "); return at > 0 ? [name.slice(0, at), name.slice(at + 2)] : ["", name]; };
  const values = (n) => {
    const share = starts > 0 && Math.min(100, Math.round((n / starts) * 100)), part = share === false ? "" : share === 0 ? "<1%" : share + "%";
    return (own.value === "none" ? [] : own.value === "share" ? [part || big(n)] : own.value === "both" ? [big(n), part] : [big(n)]).filter(Boolean);
  };
  const value = (n, bold) => values(n).map((x, i) => (bold && i === 0 ? `**${x}**` : x)).join(" \u00B7 ");
  const list = [...rows], head = headed(id), tall = rows.length > 0 ? rows[0][1] : 1;
  const plain = (text, most) => { const t = [...text.replace(/[\r\n`\u200b]+/g, " ")]; return t.length > most ? t.slice(0, most - 1).join("") + "\u2026" : t.join(""); };
  const draw = () => {
    const twice = new Set(list.map(([name]) => cut(name)[1]).filter((name, i, all) => all.indexOf(name) !== i)), sorted = own.names === "group" && !whole;
    const groups = sorted ? [...new Set(list.map(([name]) => cut(name)[0]))].sort((a, b) => (a === "") - (b === "")) : [null];
    const said = (name, section) => (section !== null || (own.names === "short" && !twice.has(cut(name)[1])) ? cut(name)[1] : name);
    const wide = Math.min(26, Math.max(...list.map(([name]) => [...said(name, groups[0])].length))), box = Math.max(...list.map(([, n]) => (values(n)[0] || "").length));
    const parts = groups.map((section) => {
      const lines = list.map(([name, n], i) => ({ name, n, i })).filter((x) => section === null || cut(x.name)[0] === section).map(({ name, n, i }) => {
        const text = said(name, section);
        if (own.shape === "bars") return `${plain(text, wide).padEnd(wide)} ${"\u2588".repeat(Math.max(1, Math.round((n / tall) * 6))).padEnd(6)} ${value(n)}`.trimEnd();
        if (own.shape === "front") {
          const [first, ...more] = values(n), [from, short] = text === name ? cut(name) : ["", text];
          return [`${first ? `\`${first.padStart(box, "\u00A0")}\` ` : ""}${clean(short, 60)}`, from && clean(from, 40), ...more].filter(Boolean).join(" \u00B7 ");
        }
        const front = own.shape === "ranks" || (own.shape === "medals" && (quiet || i > 2)) ? `${i + 1}\\. ` : own.shape === "medals" ? ["\u{1F947}", "\u{1F948}", "\u{1F949}"][i] + " " : "";
        return `${front}${clean(text, 60)} ${value(n, own.shape !== "line")}`.trim();
      });
      const title = section === null ? "" : section || "Others";
      if (own.shape === "bars") return [title && plain(title, wide), ...lines].filter(Boolean).join("\n");
      if (own.shape === "line") return (title && `**${clean(title, 60)}:** `) + lines.join(", ");
      return [title && `**${clean(title, 60)}**`, ...lines].filter(Boolean).join("\n");
    });
    return own.shape === "bars" ? "```\n" + parts.join("\n\n") + "\n```" : parts.join(own.shape === "line" ? "\n" : sorted ? "\n\n" : "\n");
  };
  let text = list.length > 0 ? draw() : "";
  while (text.length > room) {
    list.pop();
    text = list.length > 0 ? draw() : "";
  }
  return text && [head, text].filter(Boolean).join("\n");
}

function mostUsed(draw, look, used, starts) {
  const own = look.used, lists = own.count === "split" ? [["hand", "used"], ["on", "already"]] : [[own.count, "used"]];
  return lists.map(([count, id]) => ranking(draw, own, id, ranked(used, { ...own, count }).slice(0, own.many || look.top), starts, 1500 / lists.length)).filter(Boolean).join("\n\n");
}

// what the script counts itself. A percent of all starts would say nothing, because an event can happen many times
function ownEvents(draw, look, used) {
  const own = look.used, short = (name) => name.slice(name.indexOf(": ") + 1).trim().toLowerCase(), known = own.same === "once" ? new Set(ranked(used, { count: "both", skip: [] }).flatMap(([name]) => [name.toLowerCase(), short(name)])) : new Set();
  const rows = used.filter((u) => u.what[0] === "e").map((u) => [u.what.slice(1), u.n]).filter(([name]) => !known.has(name.toLowerCase())).slice(0, look.top);
  return ranking(draw, { ...own, value: own.value === "none" ? "none" : "times" }, "events", rows, 0, 900, true);
}

async function board(db, draw, look, from, to, title, extra, more = {}) {
  const { face, card, button, named } = draw, has = (part) => look.stats.includes(part);
  const today = dayIn(await homeZone(db), Math.floor(Date.now() / 1000)), span = to - from + 1;
  const [days, folk, used] = await history(db, from, to);
  const total = (name, a, b) => days.filter((d) => d.day >= a && d.day <= b).reduce((sum, d) => sum + d[name], 0);
  const now_ = Object.fromEntries(COUNTS.map((c) => [c, total(c, from, to)])), before = Object.fromEntries(COUNTS.map((c) => [c, total(c, from - span, from - 1)]));
  const peak = Math.max(0, ...days.filter((d) => d.day >= from && d.day <= to).map((d) => d.peak));
  const live = Math.max(more.online || 0, folk.reduce((sum, r) => sum + r.live, 0)), people = span === 1 ? now_.people : folk.reduce((sum, r) => sum + r.n, 0);
  const s = (n, one, more = one + "s") => `**${big(n)}** ${n === 1 ? one : more}`;
  const bare = folk.length === 0 && used.length === 0 && !days.some((d) => d.people > 0 || d.runs > 0), quiet = !!more.text && bare, begun = more.begun || {};
  const up = (name) => (!look.compare || (to === today && span === 1) ? "" : grew(now_[name], before[name]));
  const top = (name) => shares(folk, name, look.top).map(([what, n]) => [what, n + "%"]);
  const row = (spot, head, rows, say = (name) => clean(name, 60)) => rows.length > 0 && `${face(spot)} **${head}:** ${rows.map(([name, n]) => `${say(name)} ${n}`).join(", ")}`;
  const minutes = now_.people > 0 ? Math.round(now_.minutes / now_.people) : 0;
  const long = Math.max(7, Math.min(span, 30)), shown = Array.from({ length: long }, (_, i) => {
    const day = to - long + 1 + i;
    return quiet ? begun[day] ?? null : (days.find((d) => d.day === day) || { people: 0 }).people;
  }), tall = Math.max(1, ...shown);
  const chart = long === 7
    ? shown.map((n, i) => `${["Thu", "Fri", "Sat", "Sun", "Mon", "Tue", "Wed"][(to - 6 + i) % 7]} ${"\u2588".repeat(Math.round(((n || 0) / tall) * 14)).padEnd(14)} ${n === null ? "-" : big(n)}`).join("\n")
    : shown.map((n) => (!n ? "\u2581" : String.fromCharCode(0x2581 + Math.max(1, Math.round((n / tall) * 7))))).join("") + `\nMost in a day: ${big(tall)}`;
  const wanted = ["features", "events", "executors", "devices", "access", "games"].some(has);
  const about = [has("features") && mostUsed(draw, look, used, now_.runs), has("events") && ownEvents(draw, look, used), [has("executors") && row("server", "Executors", top("app"), (name) => named(name)), has("devices") && row("player", "Devices", top("kind")), has("access") && row("key", "Trial or key", top("pass")), has("games") && row("rocket", "Games", top("game"))].filter(Boolean).join("\n")].filter(Boolean);
  return card(more.front || "stats", title, [
    quiet ? has("online") && to === today && `${face(live > 0 ? "online" : "offline")} **${live}** online now${peak > live ? `, **${peak}** at most` : ""}` : [
      has("online") && to === today && `${face(live > 0 ? "online" : "offline")} **${live}** online now${peak > live ? `, **${peak}** at most` : ""}`,
      has("online") && to !== today && peak > 0 && `${face("online")} **${peak}** online at most`,
      has("players") && `${face("player")} ${s(people, "player")}${up("people")}, **${big(now_.fresh)}** new`,
      has("starts") && `${face("rocket")} ${s(now_.runs, "start")}${up("runs")}`,
      has("minutes") && minutes > 0 && `${face("time")} About ${s(minutes, "minute")} a day each`,
      has("keys") && now_.keyed > 0 && `${face("key")} ${s(now_.keyed, "new key", "new keys")} used`,
      has("trials") && now_.trials > 0 && `${face("trial")} ${s(now_.trials, "free trial")}`,
      has("wrong") && now_.refused > 0 && `${face("no")} ${s(now_.refused, "wrong key")}`,
      has("blocked") && now_.blocked > 0 && `${face("ban")} ${s(now_.blocked, "try", "tries")} from blocked people`,
    ].filter(Boolean).join("\n"),
    quiet ? more.text : more.short,
    has("chart") && (!bare || quiet) && shown.some((n) => n !== null) && `${quiet ? "Starts" : "Players"} a day\n\`\`\`\n${chart}\n\`\`\``,
    about.join("\n\n") || (quiet ? "-# Turn on the player log in your script to also see players, playtime and the most used features here." : bare ? "Nobody has started your script yet. It needs **PlayerLog** with this server's address, and **Analytics = true** for the details." : wanted && "Put **Analytics = true** in **PlayerLog** to also see time played, executors, games and the most used features."),
    extra,
  ], to === today && !extra ? [
    [[1, "Today"], [7, "7 days"], [30, "30 days"]].map(([n, name]) => button(name, "stats", `stats|nyx|${n}`, n === span ? 1 : 2)),
    [button("Panel", "list", "panel")],
  ] : []);
}

async function pulse(db, secret, hurry) {
  const now = Math.floor(Date.now() / 1000);
  if (!hurry && !(await claim(db, 5, now, STATS_EVERY))) return null;
  const bot = await loadBot(db), { zone } = bot, today = dayIn(zone, now), noon = (day) => startOf(zone, day) + DAY / 2, place = bot.place || {}, tick = parse(bot.rows.tick, { at: now, day: today });
  const { everyone: n } = await everyone(db), { live: ours } = await around(db);
  const draw = drawing(bot), base = parse(bot.rows.base, { day: 0, runs: {} });
  let others = plugged(bot).length > 1 && (place.stats || base.day !== today) ? await outside(db, null, bot, secret, draw) : {};
  const counted = Object.entries(others.back || {}).filter(([, s]) => s.starts !== null);
  if (counted.length > 0 && base.day !== today) {
    const whole = now - startOf(zone, today) < 3600, past = Object.fromEntries(Object.entries(base.past || {}).filter(([day]) => day > today - 35));
    if (whole && base.whole && base.day === today - 1) past[base.day] = Object.fromEntries(counted.filter(([id]) => base.runs[id] !== undefined).map(([id, s]) => [id, Math.max(0, s.starts - base.runs[id])]));
    Object.assign(base, { day: today, whole, past, runs: Object.fromEntries(counted.map(([id, s]) => [id, s.starts])) });
    await saveBot(db, "base", base);
    bot.rows.base = JSON.stringify(base);
    others = told(bot, draw, others.back);
  }
  const live = Math.max(ours, others.online || 0);
  if (live > 0) await count(db, { peak: live, minutes: Math.round(ours * Math.min((now - tick.at) / 60, 30)) }).run();
  if (n * 0.2 > STATS_EVERY) await db.prepare("UPDATE pace SET wait = ? WHERE id = 5").bind(now + Math.min(7200, Math.round(n * 0.2))).run();
  tick.at = now;
  let back = null, done = true;
  if (bot.app && place.stats) {
    const token = await unseal(bot.rows.token, secret), path = `/channels/${place.stats}/messages`;
    const { look } = bot, monday = today - ((today + 3) % 7);
    if (tick.day < today && hourIn(zone, now) < look.hour) done = false;
    else if (tick.day < today) {
      const send = (name, from, to, id, words) => quietly(async () => {
        if (tick[name] === to) return;
        const some = { n: (await daysOf(db, zone, from - 1, to)).reduce((sum, d) => sum + d.runs, 0) };
        const runs = {};
        for (const [day, mine] of Object.entries(base.past || {})) if (day >= from && day <= to) for (const [id, n] of Object.entries(mine)) runs[id] = (runs[id] || 0) + n;
        const text = Object.entries(runs).filter(([, n]) => n > 0).map(([id, n]) => `${draw.face("@" + id)} **${SERVICES[id].name}:** **${big(n)}** ${n === 1 ? "start" : "starts"}`).join("\n");
        if (some.n > 0 || text) await discord(token, "POST", path, { ...(await board(db, draw, look, from, to, wording(bot, id), words, { front: front(bot, id), text, short: text, begun: told(bot, draw, {}).begun })), flags: 32768 });
        [tick[name], tick.message] = [to, null];
        await saveBot(db, "tick", tick);
      }, null).then((back) => { if (back === null) done = false; });
      if (look.weekly && tick.day < monday) await send("week", monday - 7, monday - 1, "weekly", `-# <t:${noon(monday - 7)}:D> to <t:${noon(monday - 1)}:D>, compared with the week before`);
      if (place.report) await send("sent", today - 1, today - 1, "daily", `-# <t:${noon(today - 1)}:D>, compared with the day before`);
    }
    const paint = async () => ({ ...(await board(db, drawing(bot), look, today, today, wording(bot, "live"), `-# Updated <t:${now}:R>. Type /stats for more.`, { ...others, online: live, front: front(bot, "live") })), flags: 32768 });
    let body = await paint();
    if (await quietly(() => stock(db, bot, token, 4), false)) body = await paint();
    back = tick.message && tick.channel === place.stats ? await discord(token, "PATCH", `${path}/${tick.message}`, body) : null;
    if (!back || back.status === 404) back = await discord(token, "POST", path, body);
    if (back.ok && back.data && back.data.id) [tick.message, tick.channel] = [back.data.id, place.stats];
  }
  if (done) tick.day = today;
  await saveBot(db, "tick", tick);
  return back;
}

const ZONES = {
  "Pacific/Honolulu": "Hawaii", "America/Los_Angeles": "Los Angeles, US Pacific", "America/Denver": "Denver, US Mountain", "America/Chicago": "Chicago, US Central", "America/New_York": "New York, US Eastern", "America/Sao_Paulo": "Sao Paulo", "America/Argentina/Buenos_Aires": "Buenos Aires",
  UTC: "UTC", "Europe/London": "London", "Europe/Paris": "Paris, Berlin, Madrid", "Europe/Athens": "Athens, Helsinki", "Africa/Cairo": "Cairo", "Europe/Istanbul": "Istanbul", "Europe/Moscow": "Moscow", "Asia/Dubai": "Dubai", "Asia/Kolkata": "India",
  "Asia/Bangkok": "Bangkok, Ho Chi Minh City", "Asia/Jakarta": "Jakarta", "Asia/Manila": "Manila", "Asia/Shanghai": "Singapore, Beijing", "Asia/Tokyo": "Tokyo, Seoul", "Australia/Sydney": "Sydney", "Pacific/Auckland": "Auckland",
};
// "Etc/GMT+5" is what a computer without summer time says, and it means 5 hours behind UTC
const cityOf = (zone) => zone.split("/").at(-1).replaceAll("_", " ").replace(/^GMT([+-])(\d+)$/, (all, way, n) => "UTC" + (way === "+" ? "-" : "+") + n);
const zoneName = (zone) => ZONES[Object.keys(ZONES).find((z) => readZone(z) === readZone(zone))] || cityOf(zone);
const clockNow = (zone, at) => new Date((at + shiftIn(zone, at)) * 1000).toLocaleTimeString("en-US", { timeZone: "UTC", hour: "numeric", minute: "2-digit" }).replace(/\s/g, " ");
function findZone(typed) {
  const name = typed.trim().replace(/\s+/g, "_"), plain_ = name.toLowerCase(), all = typeof Intl.supportedValuesOf === "function" ? Intl.supportedValuesOf("timeZone") : [];
  const near = Object.keys(ZONES).find((z) => ZONES[z].toLowerCase().split(", ").includes(typed.trim().toLowerCase())) || all.find((z) => z.toLowerCase().split("/").at(-1) === plain_);
  return near ? readZone(near) : readZone(name);
}

const ONLY_ADMINS = "Only admins of this Discord server can change the settings.";
const hex = (color) => "#" + color.toString(16).padStart(6, "0");

function settingsForm(bot, what) {
  if (what === "colors") return form("set|nyx|colors", "Your own colors", [["color", "Main color"], ["good", "When something worked"], ["bad", "When something went wrong"]].map(([id, label]) => ({ id, label, about: "Like #ff6b4a. Empty is the normal one", most: 7, start: hex(bot.look[id]) })));
  if (what === "line") return form("set|nyx|line", "Your own line", [{ id: "text", label: "At the bottom of every message", about: "Like a link to your Discord. Empty takes it away", most: 200, start: bot.look.line }]);
  if (what === "filled") return form("set|nyx|filled", "Already filled in", [{ ...TIME_FIELD, about: "20m, 3h, 10d, 20mo or lifetime. Empty is 30d", must: false, start: bot.look.filled.time }, { id: "count", label: "How many", about: `1 to ${MOST_KEYS}`, most: 2, start: bot.look.filled.count }, { id: "note", label: "Note", about: "Only staff see it", most: 60, start: bot.look.filled.note }]);
  if (what === "release") {
    const rule = readRelease(bot.rows.release);
    return form("set|nyx|release", "Old versions", [
      { id: "oldest", label: "Oldest version that still works", about: "Like 1.5. Empty lets every copy work", most: 24, must: false, start: rule.oldest },
      { id: "text", label: "What they see", about: "Empty is the normal text", most: 200, start: rule.say }, { id: "link", label: "Where the newest one is", about: "Like your Discord invite. They can copy it", most: 200, start: rule.link },
    ]);
  }
  if (what === "zone") return form("set|nyx|zone", "Another time zone", [{ id: "text", label: "A big city in your time zone", about: "Like Paris or America/Chicago. Empty is automatic", most: 60, must: false, start: (parse(bot.rows.zone, {}) || {}).own || "" }]);
  if (what.startsWith("git:")) return gitForm(bot, what.slice(4));
  if (what === "club:more") return form("set|nyx|club:more", "After somebody redeemed a key", [{ id: "text", label: "What the bot adds", about: "Like where to find the script. Only they see it", most: 1000, long: true, start: bot.club.more }]);
  if (what === "leave") return form("set|nyx|leave", "Leave things out", [{ id: "text", label: "One in each line", about: "A feature like Visuals: Fullbright, or a whole section like Visuals", most: 2500, long: true, start: bot.look.used.skip.join("\n") }]);
  const id = Object.hasOwn(WORDS, what) ? what : "new", w = WORDS[id], title = !Object.hasOwn(NEWS, id);
  return form("set|nyx|word:" + id, w.name.slice(0, 45), [
    { id: "text", label: "Words", about: title ? `Empty is normal${drops(id) ? ", and - leaves it out" : ""}` : "The card behind this lists what you can use. Empty is normal", most: 300, long: true, start: bot.look.words[id] || normal(bot.look, id) },
    ...(w.spot ? [{ id: "face", label: "Emoji", about: "One emoji, a name like :potassium:, or - for none. Empty is normal", most: 60, start: bot.look.faces[id] || "" }] : []),
  ]);
}

function readFace(bot, typed) {
  const face = typed.trim();
  if (face === "" || face === "-") return face;
  const [, name = ""] = face.match(/^:?([a-z]\w{1,31}):?$/i) || [], id = plain(name);
  if (name && (Object.hasOwn(EMOJIS, name.toLowerCase()) || Object.hasOwn(bot.shelf, id) || isLogo(id))) return `:${name}:`;
  if (name) throw trouble(`Your bot has no emoji called ${name}. Add it on Discord's page for your bot, under Emojis, then press Look for new emojis in Logos and emojis.`);
  if (/^<a?:\w{2,32}:\d{5,25}>$/.test(face) || (/\p{Extended_Pictographic}|\p{Regional_Indicator}|\u20e3/u.test(face) && [...face].length <= 10 && !/[\s\w]{2}/.test(face))) return face;
  throw trouble("That isn't one emoji. Paste one, type a name like :potassium:, or - for none.");
}

const lately = async (db) => {
  const today = dayIn(await homeZone(db), Math.floor(Date.now() / 1000));
  return (await db.prepare("SELECT what, SUM(n) AS n FROM uses WHERE day > ? AND substr(what, 1, 1) IN ('f', 'o', 'b') GROUP BY what ORDER BY n DESC LIMIT 1500").bind(today - 30).all()).results;
};
// what can be left out with a click: what already is, then what's used most
const countedNames = async (db, look) => [...new Set([...look.used.skip, ...ranked(await lately(db), { count: "both", skip: look.used.skip }).map(([name]) => name)])].slice(0, 25);
const EXAMPLE = [["fVisuals: Fullbright", 41], ["oVisuals: Fullbright", 63], ["bVisuals: Fullbright", 12], ["fMovement: Speed", 58], ["oFarm: Auto farm", 77], ["fFarm: Auto farm", 30], ["bFarm: Auto farm", 21], ["fMovement: Jump power", 26], ["oVisuals: Night sky", 19]].map(([what, n]) => ({ what, n }));

// the newest version of this server, and what happened with the last update. Only on a host of your own: Cloudflare doesn't let a server change itself
let failed = "";
async function renewal(db, { ask = false, most = 0 } = {}) {
  const row = await db.prepare("SELECT value FROM bot WHERE name = 'renew'").first(), all = { here: VERSION, can: !!gate && !!gate.renew && !gate.renew.can, auto: parse(row && row.value, {}).auto === true, last: (gate && gate.renew && gate.renew.last()) || null, busy: !!gate && !!gate.renew && gate.renew.busy, failed };
  if (!all.can) return all;
  let late = null;
  const work = gate.renew.look(ask).then((back) => ({ newest: back.version, fresh: back.fresh, bad: back.bad, node: back.node }), (problem) => ({ why: problem.say || "GitHub doesn't answer right now. Try again in a few minutes." }));
  const back = await (most ? Promise.race([work, new Promise((done) => (late = setTimeout(done, most, { why: "Still looking. Press **Look again** in a moment." })))]) : work);
  clearTimeout(late);
  return { ...all, ...back };
}
async function autoRenew(db, on) {
  await saveBot(db, "renew", { auto: on === true });
}

async function settings({ db, request, bot, secret, me, chief, later, tell, zone = "" }, key, values) {
  if (!chief) throw trouble(ONLY_ADMINS);
  const { look } = bot, [what, arg = ""] = key.split(":"), list = values.list || [], text = (values.text || "").trim();
  const some = (from) => Object.keys(from).filter((k) => list.includes(k)), one = (from) => some(from)[0];
  const names = (from, chosen) => (chosen.length === Object.keys(from).length ? "everything" : chosen.map((k) => [from[k]].flat()[0]).join(", ") || "nothing");
  const keep = async (more, live = true) => {
    Object.assign(look, more);
    await saveBot(db, "look", Object.fromEntries(Object.entries(look).filter(([k, v]) => JSON.stringify(v) !== JSON.stringify(LOOK[k]))));
    if (live && bot.place.stats) later(() => pulse(db, secret, true));
  };
  const soon = () => db.prepare("UPDATE pace SET wait = 0 WHERE id = 4").run();
  const move = async (more) => {
    const back = await (await manage(request, db, { do: "bot-set", ...bot.place, ...more, quiet: true }, secret)).json();
    if (!back.ok) throw trouble(back.message);
    bot.place = (await loadBot(db)).place;
    return back.warn;
  };
  const renew = () => later(async () => sendCommands(bot, await unseal(bot.rows.token, secret)));
  let page = "home", said = "Saved.";

  if (what === "go") [page, said] = [Object.hasOwn(PAGES, list[0] || arg) ? list[0] || (arg === "github" ? key.slice(3) : arg) : "home", ""];
  else if (what === "git") {
    [page, said] = await gitChange({ db, bot, secret, tell }, key.slice(4), values, list, text);
    bot.rows.gitseen = ((await db.prepare("SELECT value FROM bot WHERE name = 'gitseen'").first()) || {}).value;
  }
  else if (what === "theme") {
    page = "look";
    if (one(THEMES)) await keep({ color: THEMES[one(THEMES)][1] });
  } else if (what === "style" || what === "title" || what === "emojis") {
    page = "look";
    const pick = one({ style: STYLES, title: SIZES, emojis: FACES }[what]);
    if (pick) await keep({ [what]: pick });
  } else if (what === "extras") {
    page = "look";
    await keep({ extras: some(EXTRAS) });
  } else if (what === "logos") {
    page = "logos";
    if (one(LOGO_WAYS)) await keep({ logos: one(LOGO_WAYS) });
  } else if (what === "fetch") {
    page = "logos";
    if (allLogos().some((id) => !Object.hasOwn(bot.shelf, id))) {
      bot.rows.wish = Math.floor(Date.now() / 1000);
      await saveBot(db, "wish", bot.rows.wish);
      later(async () => fetchAll(db, bot, await unseal(bot.rows.token, secret)));
      said = gate ? "The logos are on their way. Open this again in a minute." : "The logos are on their way. They come a few at a time, so it can take an hour.";
    } else said = "They're all here already.";
  } else if (what === "scan") {
    page = "logos";
    const had = Object.keys(bot.shelf);
    await stillThere(db, bot, await unseal(bot.rows.token, secret));
    const fresh = Object.keys(bot.shelf).filter((id) => !had.includes(id)).map((id) => `:${bot.shelf[id].name}:`);
    said = fresh.length > 0 ? `Found ${fresh.slice(0, 20).map((n) => `\`${n}\``).join(" ")}${fresh.length > 20 ? ` and ${fresh.length - 20} more` : ""}` : "Nothing new there.";
  } else if (what === "release" || what === "older" || what === "bare") {
    page = "release";
    const rule = readRelease(bot.rows.release);
    if (what === "release") Object.assign(rule, { oldest: values.oldest || "", say: text, link: values.link || "" });
    if (what === "older" && list[0]) rule.tell = list[0] === "tell";
    if (what === "bare" && list[0]) rule.none = list[0] === "old";
    bot.rows.release = JSON.stringify(await setRelease(db, rule));
    if (what === "release") tell(releaseEntry(rule), "settings");
  } else if (what === "logs") {
    page = "log";
    await keep({ logs: some(LOGS) }, false);
  } else if (what === "entry") {
    page = "log";
    await keep({ entry: some(ENTRY) }, false);
  } else if (what === "masked") {
    page = "log";
    if (one(MASKED)) await keep({ masked: one(MASKED) }, false);
  } else if (what === "colors") {
    page = "look";
    const next = {};
    for (const id of ["color", "good", "bad"]) {
      const typed = (values[id] || "").trim().replace(/^#/, "");
      if (typed !== "" && !/^[0-9a-f]{6}$/i.test(typed)) throw trouble("A color looks like #ff6b4a: a # and 6 letters or numbers.");
      next[id] = typed === "" ? LOOK[id] : parseInt(typed, 16);
    }
    await keep(next);
  } else if (what === "line") {
    page = "look";
    await keep({ line: text.replace(/\s*\n\s*/g, " ").slice(0, 200) });
  } else if (what === "parts") {
    page = "stats";
    if (list.length > 0) await keep({ stats: some(PARTS) });
  } else if (what === "top") {
    page = "stats";
    if ([3, 5, 10].includes(Number(list[0]))) await keep({ top: Number(list[0]) });
  } else if (["counts", "many", "shape", "value", "names", "same"].includes(what)) {
    page = "used";
    const [name, from] = { counts: ["count", COUNTED], many: ["many", MANY], shape: ["shape", SHAPES], value: ["value", VALUES], names: ["names", NAMED], same: ["same", SAME] }[what], pick = one(from);
    if (pick) await keep({ used: { ...look.used, [name]: what === "many" ? Number(pick) : pick } });
  } else if (what === "skip") {
    page = "used";
    const shown = await countedNames(db, look);
    await keep({ used: { ...look.used, skip: [...look.used.skip.filter((name) => !shown.includes(name)), ...shown.filter((name) => list.includes(name))].slice(0, 40) } });
  } else if (what === "leave") {
    page = "used";
    await keep({ used: { ...look.used, skip: [...new Set(text.split("\n").map((l) => label(l, 60)).filter(Boolean))].slice(0, 40) } });
  } else if (what === "shown") {
    page = "used";
    await keep({ stats: Object.keys(PARTS).filter((k) => k === "features" || look.stats.includes(k)) });
  } else if (what === "compare") {
    page = "stats";
    await keep({ compare: arg === "on" });
  } else if (what === "reports") {
    page = "report";
    await keep({ weekly: list.includes("weekly") }, false);
    said = (await move({ report: list.includes("daily") })) || said;
  } else if (what === "hour") {
    page = "report";
    const hour = Number(list[0]);
    if (Number.isInteger(hour) && hour >= 0 && hour < 24) await keep({ hour }, false);
  } else if (what === "zone") {
    page = "report";
    const typed = values.text === undefined ? list[0] || "" : text, auto = typed === "auto" || typed === "", next = auto ? "" : findZone(typed), { seen = "" } = parse(bot.rows.zone, {}) || {};
    if (!auto && !next) throw trouble("I don't know this place. Type a big city in your time zone, like Paris, or a name like America/Chicago.");
    bot.rows.zone = JSON.stringify({ own: next, seen: (auto && readZone(zone)) || seen });
    await saveBot(db, "zone", bot.rows.zone);
    setHome(bot.rows.zone);
    bot.zone = ownZone;
    if (bot.place.stats) later(() => pulse(db, secret, true));
  } else if (what === "tells") {
    page = "feed";
    if (list.length > 0) said = (await move({ tells: some(NEWS) })) || said;
  } else if (what === "quick") {
    page = "feed";
    if (one(QUICK)) said = (await move({ tells: QUICK[one(QUICK)][2] })) || said;
  } else if (what === "every") {
    page = "feed";
    if (one(EVERY)) await keep({ every: Number(one(EVERY)) }, false);
    await soon();
  } else if (what === "most") {
    page = "feed";
    if (one(MOST)) await keep({ most: Number(one(MOST)) }, false);
  } else if (what === "merge") {
    page = "lines";
    await keep({ merge: arg === "on" }, false);
  } else if (what === "length") {
    page = "lines";
    if (one(LENGTHS)) await keep({ length: one(LENGTHS) }, false);
  } else if (what === "size") {
    page = "lines";
    if (one(HEIGHTS)) await keep({ size: one(HEIGHTS) }, false);
  } else if (what === "jobs") {
    page = "lines";
    await keep({ jobs: some(JOBS) }, false);
  } else if (what === "facts") {
    page = "lines";
    await keep({ facts: some(FACTS) }, false);
  } else if (what === "time") {
    page = "lines";
    if (one(TIMES)) await keep({ time: one(TIMES) }, false);
  } else if (what === "numbers") {
    page = "panel";
    await keep({ numbers: some(NUMBERS) }, false);
  } else if (what === "buttons") {
    page = "panel";
    if (list.length > 0) await keep({ buttons: some(BUTTONS) }, false);
  } else if (what === "main") {
    page = "keys";
    const main = list[0] === "auto" ? "" : list[0];
    if ((main === "" || main === "ask" || plugged(bot).includes(main)) && main !== look.main) {
      await keep({ main }, false);
      renew();
    }
  } else if (what === "among") {
    page = "keys";
    const some = makers(bot).filter((id) => list.includes(id));
    if (some.length > 0) {
      await keep({ among: some.length === makers(bot).length ? [] : some }, false);
      renew();
    }
  } else if (what === "spot") {
    page = "keys";
    const always = alwaysOn(bot), { [always]: _, ...others } = look.spots;
    if (always && list.length > 0) await keep({ spots: list[0] === "ask" ? others : { ...others, [always]: list[0] } }, false);
  } else if (what === "filled") {
    page = "keys";
    const time = (values.time || "").trim() || LOOK.filled.time, count = Number((values.count || "").trim() || 1);
    if (readTime(time) === null) throw trouble(TIME_HELP);
    if (!Number.isInteger(count) || count < 1 || count > MOST_KEYS) throw trouble(`Make 1 to ${MOST_KEYS} keys at a time.`);
    await keep({ filled: { time: time.slice(0, 40), count: String(count), note: (values.note || "").trim().slice(0, 60) } }, false);
  } else if (what === "word" || what === "plain") {
    page = Object.hasOwn(WORDS, arg) ? "word:" + arg : "words";
    if (page !== "words") {
      const words = { ...look.words }, faces = { ...look.faces }, title = !Object.hasOwn(NEWS, arg);
      delete words[arg];
      delete faces[arg];
      const face = what === "word" && WORDS[arg].spot ? readFace(bot, values.face || "") : "";
      if (face) faces[arg] = face;
      if (what === "word" && text !== "" && text !== normal(look, arg) && (text !== "-" || drops(arg))) words[arg] = text.slice(0, 300);
      await keep({ words, faces });
    }
  } else if (what === "drop") {
    page = Object.hasOwn(WORDS, arg) ? "word:" + arg : "words";
    if (page !== "words" && drops(arg)) await keep({ words: { ...look.words, [arg]: "-" } });
  } else if (what === "write") [page, said] = [Object.hasOwn(WORDS, list[0] || arg) ? "word:" + (list[0] || arg) : "words", ""];
  else if (what === "place") {
    page = arg === "errors" ? "errors" : "places";
    const more = arg === "roles" ? { roles: list.filter((id) => id !== bot.place.guild) } : ["log", "stats", "feed", "errors"].includes(arg) ? { [arg]: list[0] || "" } : null;
    if (more) {
      if (arg === "feed" && list[0] && bot.place.tells.length === 0) more.tells = QUICK.normal[2];
      const was = { ...bot.place };
      said = (await move(more)) || said;
      tell(placeEntry(was, bot.place, arg), "settings");
    }
  } else if (what === "say") {
    page = "say";
    const more = arg === "channel" ? { channel: list[0] || "" } : arg === "role" ? { ping: list[0] && list[0] !== bot.place.guild ? list[0] : list[0] ? "everyone" : "" } : arg === "ping" && Object.hasOwn(PINGS, list[0] === "none" ? "" : list[0]) ? { ping: list[0] === "none" ? "" : list[0] } : arg === "kind" && one(SAYS) ? { kind: one(SAYS) } : arg === "who" ? { who: list[0] === "admins" ? "admins" : "staff" } : {};
    await keep({ say: { ...look.say, ...more } }, false);
  } else if (what === "err") {
    page = "errors";
    const pick = list[0], next = arg === "on" || arg === "off" ? { on: arg === "on" } : arg === "least" && Object.hasOwn(LEAST, pick) ? { least: Number(pick) } : arg === "many" && Object.hasOwn(AN_HOUR, pick) ? { many: Number(pick) } : arg === "trace" ? { trace: pick === "yes" } : arg === "ping" ? { ping: pick && pick !== bot.place.guild ? pick : "" } : {};
    await saveBot(db, "errors", Object.assign(bot.errors, next));
  } else if (what === "club") {
    page = "club";
    const pick = list[0], next = arg === "on" || arg === "off" ? { on: arg === "on" } : arg === "role" ? { role: pick && pick !== bot.place.guild ? pick : "" } : arg === "ends" && Object.hasOwn(CLUB_ENDS, pick) ? { ends: pick } : arg === "dm" ? { dm: pick === "yes" } : arg === "among" ? { among: list.length === plugged(bot).length ? [] : list.filter((id) => plugged(bot).includes(id)) } : arg === "more" ? { more: text.slice(0, 1000) } : {};
    await saveBot(db, "club", Object.assign(bot.club, next));
    if (next.on !== undefined) renew();
  } else if (what === "menu") {
    page = "menu";
    if (arg === "every" && Object.hasOwn(MENU_EVERY, list[0])) bot.menu = await changeMenu(db, (m) => {
      m.every = Number(list[0]);
    });
    const pick = list[0], has = (from) => Object.hasOwn(from, pick), next = arg === "show" && has(NOTE_SHOWS) ? { show: Number(pick) } : arg === "pin" && has(NOTE_PINS) ? { pin: pick === "yes" } : arg === "place" && has(NOTE_PLACES) ? { place: pick === "own" ? "" : pick } : arg === "tint" && has(NOTE_TINTS) ? { tint: pick === "theme" ? "" : pick } : arg === "time" && has(NOTE_FOR) ? { lasts: Number(pick) } : arg === "who" ? { who: pick === "admins" ? "admins" : "staff" } : null;
    if (next) await keep({ game: { ...look.game, ...next } }, false);
  } else if (what === "share") {
    page = "share";
    const pick = list[0], next = arg === "on" || arg === "off" ? { on: arg === "on" } : arg === "days" && Object.hasOwn(SHARE_DAYS, pick) ? { days: Number(pick) } : arg === "most" && Object.hasOwn(SHARE_MOST, pick) ? { most: Number(pick) } : {};
    if (arg === "clear") {
      page = "share:clear";
      said = "";
    } else if (arg === "clear-sure") {
      await db.prepare("DELETE FROM shared").run();
      said = "All codes are gone.";
    } else await saveBot(db, "share", Object.assign(bot.share, next));
  } else if (what === "renew") {
    page = arg === "sure" ? "renew:sure" : "renew";
    said = "";
    if (arg === "on" || arg === "off") {
      await autoRenew(db, arg === "on");
      said = arg === "on" ? "New versions come by themselves now." : "It only updates when you press the button.";
    } else if (arg === "go" && gate && gate.renew) {
      const state = await renewal(db, { most: 1800 });
      if (state.can && state.fresh && !state.busy) {
        page = "renew:going";
        failed = "";
        tell({ spot: "rocket", did: `started the update to version **${state.newest}**`, lines: [] }, "settings");
        later(() => gate.renew.go().catch((problem) => {
          failed = problem.say || "That didn't work.";
          if (!problem.say) console.error(problem);
        }));
      }
    }
  } else if (what === "ask") [page, said] = ["ask", ""];
  else if (what === "normal") {
    if (look.main !== "") renew();
    Object.assign(look, LOOK);
    await keep({ words: {}, faces: {} });
    await soon();
    said = "Everything looks normal again. Your channels and staff stayed the same.";
  } else if (what === "see") [page, said] = ["see:" + arg, ""];
  else throw trouble("This button is from an older version. Type /settings again.");

  Object.assign(bot, { said, page });
  const draw = drawing(bot), { card, button } = drawing(bot, true);
  const go = (label, spot, id, style) => button(label, spot, "set|nyx|" + id, style);
  const menu = (id, placeholder, from, chosen, min = 1, max = 1) => [{
    type: 3, custom_id: "set|nyx|" + id, placeholder, min_values: min, max_values: max,
    options: Object.entries(from).map(([value, about]) => ({ value, label: [about].flat()[0], ...(typeof [about].flat()[1] === "string" ? { description: [about].flat()[1] } : {}), default: chosen.includes(value) })),
  }];
  const many = (id, placeholder, from, chosen, min) => menu(id, placeholder, from, chosen, min, Object.keys(from).length);
  const nav = (id) => menu("go", "What do you want to change?", PAGES, [id]);
  const done = said && `${draw.face(said === "Saved." ? "ok" : "bell")} ${said}`;
  const show = (id, title, words, rows) => card("gear", title, [words, done], [...rows, nav(id)]);
  const now = Math.floor(Date.now() / 1000), today = dayIn(bot.zone, now);
  const sample = (kind, more) => ({ kind, at: now - 120, user: "1", name: "StarryNoob", app: "Wave", phone: 1, game: "Blox Fruits", runs: kind === "new" ? 1 : 12, nyx: "K7QM-3XWD", job: "3f6c1b2e-8a4d-4c19-9b07-5d2e71c0a8f4", pass: JSON.stringify({ k: "trial", until: now + 3 * 3600, plan: "", at: "" }), n: 1, got: [], ...more, text: { key: "NYX-7KQ2M", given: "Linkvertise", wrong: "5", event: JSON.stringify(["Beat the boss", "in 3 minutes"]) }[kind] || "" });
  const [here, sub] = page.split(":");
  const samples = () => {
    const second = { user: "2", name: "PixelPia", app: "Delta", phone: 2, game: "Rivals", job: "a27e90d1-46bb-4f0e-8c35-19d84f7b6e02", runs: 1, pass: JSON.stringify({ k: "key", until: now + 30 * DAY, plan: "", at: bot.plugs.junkie ? "Junkie" : "" }) }, third = { user: "3", name: "Mango", app: "Potassium", runs: 40, pass: JSON.stringify({ k: "key", until: 0, plan: "Premium", at: "" }), at: now - 60 };
    const rows = [sample("start"), ...(look.merge ? [sample("start", { id: 2 })] : []), sample("new", second), sample("start", third)];
    return lettered(bot, draw, rows, 0).flat().join(look.length === "rows" ? "\n\n" : "\n");
  };

  if (here === "look") {
    const theme = Object.keys(THEMES).find((t) => THEMES[t][1] === look.color);
    return show("look", "Look", `This card shows what your messages look like.\n**Color:** ${theme ? THEMES[theme][0] : hex(look.color)}`, [
      menu("theme", "Your own color: " + hex(look.color), Object.fromEntries(Object.entries(THEMES).map(([k, [name]]) => [k, name])), theme ? [theme] : []),
      menu("style", "Card", STYLES, [look.style]), menu("title", "Titles", SIZES, [look.title]), menu("emojis", "Emojis", FACES, [look.emojis]), many("extras", "Nothing extra", EXTRAS, look.extras, 0),
      [go("Own colors", "note", "form:colors"), go("Own line at the bottom", "note", "form:line")],
    ]);
  }
  if (here === "logos") {
    const all = allLogos(), have = all.filter((id) => Object.hasOwn(bot.shelf, id)), mine = Object.keys(bot.shelf).filter((id) => !isLogo(id));
    const line = have.slice(0, 40).map((id) => `<:${bot.shelf[id].name}:${bot.shelf[id].id}>`).join(" ");
    return show("logos", "Logos and emojis", [
      `Your bot has **${have.length}** of ${all.length} logos, for ${Object.keys(EXECUTORS).length} executors, ${Object.keys(OLD).length} old ones and the key services. A missing one is added by itself the first time it's needed.`, line,
      `**Your own:** ${mine.length > 0 ? mine.slice(0, 20).map((id) => `\`:${bot.shelf[id].name}:\``).join(" ") + (mine.length > 20 ? ` and ${mine.length - 20} more` : "") : "none yet"}`,
      `Add emojis on [Discord's page for your bot](https://discord.com/developers/applications/${bot.app.id}/emojis), then press **Look for new emojis**. One with an executor's name, like \`delta\`, is used for that executor. In your own words, write \`:codex:\`.`,
    ].filter(Boolean).join("\n\n"), [
      menu("logos", "How they're shown", LOGO_WAYS, [look.logos]),
      [have.length < all.length && go("Add all logos", "new", "fetch", 1), go("Look for new emojis", "search", "scan")],
    ]);
  }
  if (here === "stats") return show("stats", "Stats", `For the stats channel, the reports and **/stats**.\n**Shows:** ${names(PARTS, look.stats)}`, [
    many("parts", "What it shows", PARTS, look.stats, 1), menu("top", "How long the lists are", { 3: "Top 3 in lists", 5: "Top 5 in lists", 10: "Top 10 in lists" }, [String(look.top)]),
    [look.compare ? go("Hide the changes in %", "stats", "compare:off") : go("Show the changes in %", "stats", "compare:on"), go("Most used", "star", "go:used"), go("Preview", "search", "see:stats", 1)],
  ]);
  // the list as it is now, or an example when nothing was counted yet
  const asUsed = async () => {
    const seen = await lately(db), begun = (await daysOf(db, bot.zone, today - 29, today)).reduce((sum, d) => sum + d.runs, 0), real = ranked(seen, { count: "both", skip: [] }).length > 0;
    return (real ? mostUsed(draw, look, seen, begun) + "\n-# The last 30 days." : mostUsed(draw, look, EXAMPLE, 120) + "\n-# An example, nothing was counted yet.").trim();
  };
  if (here === "used") {
    const own = look.used, shown = await countedNames(db, look), on = look.stats.includes("features");
    return show("used", "Most used", [`Each feature counts once every time someone starts your script.${on ? "" : "\n**It isn't shown right now.** Press **Show it in the stats**."}`, sub === "bare" ? "" : await asUsed()].filter(Boolean).join("\n\n"), [
      menu("counts", "What counts", COUNTED, [own.count]), menu("shape", "How it looks", SHAPES, [own.shape]), menu("value", "Numbers", VALUES, [own.value]), menu("names", "Names", NAMED, [own.names]), menu("many", "How many", MANY, [String(own.many)]), menu("same", "An event with the same name", SAME, [own.same]),
      ...(shown.length > 0 ? [many("skip", "Nothing is left out", Object.fromEntries(shown.map((name) => [name, name])), own.skip, 0)] : []),
      [!on && go("Show it in the stats", "new", "shown", 3), go("Type what to leave out", "note", "form:leave"), go("Title and emoji", "star", "write:used"), own.count === "split" && go("Second title", "ok", "write:already"), go("Title of Your events", "bell", "write:events")],
    ]);
  }
  if (here === "report") {
    const on = [bot.place.report && "daily", look.weekly && "weekly"].filter(Boolean), at = `<t:${startOf(bot.zone, today) + look.hour * 3600}:t>`, saved = parse(bot.rows.zone, {}) || {}, mine = readZone(saved.own), known = Object.keys(ZONES).find((z) => readZone(z) === mine) || mine;
    return show("report", "Reports", bot.place.stats ? `${on.length > 0 ? `**On:** ${on.join(" and ")}, around ${at} your time` : "No reports right now."}\nThe weekly one comes on Mondays. A new day starts at midnight in **${zoneName(bot.zone)}**, where it's ${clockNow(bot.zone, now)} right now. The Nyx app shows everybody their own days.` : "Pick a stats channel under **Channels and staff** first. Reports go there.", [
      menu("reports", "No reports", { daily: ["Daily report", "Yesterday, compared with the day before"], weekly: ["Weekly report", "Last week, compared with the week before"] }, on, 0, 2),
      menu("hour", "When", Object.fromEntries(Array.from({ length: 24 }, (_, h) => ["h" + h, `Around ${h % 12 || 12} ${h < 12 ? "AM" : "PM"} (${String(h).padStart(2, "0")}:00)`])), ["h" + look.hour]).map((m) => ({ ...m, options: m.options.map((o) => ({ ...o, value: o.value.slice(1) })) })),
      menu("zone", "Time zone", { auto: ["Automatic", readZone(saved.seen) ? `Yours, from the Nyx app: ${zoneName(saved.seen)}` : "Yours, once you open the Nyx app"], ...(known && !Object.hasOwn(ZONES, known) ? { [known]: zoneName(known) } : {}), ...ZONES }, [known || "auto"]),
      [go("Another time zone", "note", "form:zone"), go("Preview", "search", "see:report", 1)],
    ]);
  }
  if (here === "feed") {
    const quick = Object.keys(QUICK).find((k) => QUICK[k][2].length === bot.place.tells.length && QUICK[k][2].every((t) => bot.place.tells.includes(t)));
    return show("feed", "Activity", bot.place.feed ? `**Posts:** ${names(NEWS, bot.place.tells)}\n**When:** ${EVERY[look.every][0].toLowerCase()}, ${MOST[look.most][0].toLowerCase()}\n\n${samples()}` : "Pick an activity channel under **Channels and staff** first.", [
      ...(bot.place.feed ? [menu("quick", "Your own mix", QUICK, quick ? [quick] : []), many("tells", "What gets posted", NEWS, bot.place.tells, 1)] : []),
      menu("every", "How often", Object.fromEntries(Object.entries(EVERY).map(([k, v]) => [k, v])), [String(look.every)]), menu("most", "How many lines", MOST, [String(look.most)]),
      [go("Shorter or longer lines", "note", "go:lines"), go("Preview", "search", "see:feed", 1)],
    ]);
  }
  if (here === "lines") return show("lines", "Activity lines", samples(), [
    menu("length", "How long", LENGTHS, [look.length]), menu("size", "How big the posts are", HEIGHTS, [look.size]), many("facts", "Nothing extra about people", FACTS, look.facts, 0), many("jobs", "No JobId", JOBS, look.jobs, 0), menu("time", "Time", TIMES, [look.time]),
    [look.merge ? go("A line for everything", "list", "merge:off") : go("One line per person", "list", "merge:on"), go("Change the words", "note", "go:words"), go("Preview", "search", "see:feed", 1)],
  ]);
  if (here === "release") {
    const { rule, seen, alone } = await versions(db);
    return show("release", "Old versions", [
      rule.oldest ? `Copies older than **${clean(rule.oldest)}** ${rule.tell ? "still open, with a notification" : "don't open anymore"}.` : "Every copy of your script works right now.",
      alone && `${draw.face("warn")} ${ALONE}`,
      seen.length > 0 && `**Started in the last 7 days:**\n${seen.slice(0, 15).map((v) => `${v.version ? "`" + v.version.replaceAll("`", "") + "`" : "No version"} ${big(v.n)} ${v.n === 1 ? "player" : "players"}${v.off ? (rule.tell ? ", gets told" : ", stopped") : ""}`).join("\n")}`,
    ].filter(Boolean).join("\n\n"), [
      menu("older", "What happens to old copies", { stop: ["They don't open", "A card says to update"], tell: ["They get told", "They open, with a notification"] }, [rule.tell ? "tell" : "stop"]),
      menu("bare", "Copies without a version", { old: ["Count as old", "Copies from before you added Version"], fine: ["Still work", "Only copies that say an old version stop"] }, [rule.none ? "old" : "fine"]),
      [go(rule.oldest ? "Change it" : "Set the oldest version", "note", "form:release", 1)],
    ]);
  }
  if (here === "log") return show("log", "Staff log", `${bot.place.log ? `Goes to <#${bot.place.log}>.` : "Pick a channel for it under **Channels and staff** first."}\n**Writes down:** ${names(LOGS, look.logs)}\n**Says:** ${names(ENTRY, look.entry)}\nIf the server has a problem, that's always written down.${look.masked === "whole" ? "" : "\nA deleted key is written down whole, because nobody can use it anymore."}`, [many("logs", "Nothing", LOGS, look.logs, 0), many("entry", "Only what happened", ENTRY, look.entry, 0), menu("masked", "How keys look", MASKED, [look.masked])]);
  if (here === "words") return show("words", "Words", "Pick a message, and write it the way you like.", [menu("write", "Pick a message", Object.fromEntries(Object.entries(WORDS).map(([k, w]) => [k, look.words[k] === "-" ? [w.name, "Left out"] : look.words[k] || look.faces[k] ? [w.name, "Yours"] : w.name])), [])]);
  if (here === "word") {
    const w = WORDS[sub], line = Object.hasOwn(NEWS, sub), words = wording(bot, sub, { keys: "a key", time: sub === "won" ? "for **30 days**" : "30 days", winners: "**StarryNoob**, **PixelPia**", prize: "Win a key for 30 days", server: clean(bot.built.name || "your server") });
    const text = line ? happened(bot, draw, sample(sub)) : words && `${w.spot ? draw.face(front(bot, sub)) + " " : ""}${words}`, some = w.can.filter((c) => !["bot"].includes(c) || !line);
    return show("words", w.name, [text || "Left out.", `**You can use:** ${some.length > 0 ? some.map((c) => `\`{${c}}\``).join(" ") + ", and " : ""}emojis like \`:delta:\``, look.length !== "full" && w.short && "This is the short version. For the long one, pick **Whole sentences** under **Activity lines**."].filter(Boolean).join("\n\n"), [
      [go("Change it", "note", "form:" + sub, 1), drops(sub) && look.words[sub] !== "-" && go("Leave it out", "off", "drop:" + sub), (look.words[sub] || look.faces[sub]) && go("Back to normal", "reset", "plain:" + sub), go("Other messages", "list", "go:words")],
    ]);
  }
  if (here === "keys") {
    const all = plugged(bot), always = alwaysOn(bot), asks = look.main === "ask", name = always && SERVICES[always].name, { filled } = look;
    const already = `**Already filled in:** ${[clean(filled.time), `${filled.count} ${filled.count === "1" ? "key" : "keys"}`, filled.note && clean(filled.note)].filter(Boolean).join(", ")}`, ends = [go("Change what's filled in", "note", "form:filled"), button("Open the panel", "list", "panel", 1)];
    if (all.length === 1) return show("keys", "Keys", `Only Nyx is connected, so all keys are on Nyx. Connect Junkie, KeyAuth or another service on your server's page, under **Discord bot**, and you can choose between them here.\n\n${already}`, [ends]);
    const able = makers(bot), places = (always && bot.plugs[always] && bot.plugs[always].places) || [], makes = always && does(bot, always, "make"), lists = always && does(bot, always, "list");
    const words = always ? [
      `**${[makes && "New key", lists && "Keys", "Find a key"].filter(Boolean).join("**, **").replace(/, (?=[^,]*$)/, " and ")}** ${makes || lists ? "use" : "uses"} **${name}**, without asking.`,
      !makes && `${name} ${SERVICES[always].lacks ? "makes a key by itself when someone buys" : "can't make keys"}, so there's no **New key** button.`,
      !lists && `It has no list for bots, so there's no **Keys** button.`,
      "If a key isn't there, **Find a key** looks in the others too.",
    ] : asks ? ["**New key** has a dropdown with the services you pick here, and **/key make** asks for one too."] : ["**New key** only has a dropdown if there's more than one place to pick from. Nyx is in it once you have Nyx keys."];
    return show("keys", "Keys", `${words.filter(Boolean).join("\n")}\n\n${already}\n-# This is only for the bot. Your script takes the same keys as before.`, [
      menu("main", "Pick one", {
        auto: ["Automatic", "Asks only if there's something to pick from"], ask: ["Ask every time", "A dropdown with the services you pick"],
        ...Object.fromEntries(all.map((s) => [s, [`Always ${SERVICES[s].name}`, does(bot, s, "make") ? "No dropdown, every new key is made there" : "For finding keys. It can't make them"]])),
      }, [always || (asks ? "ask" : "auto")]),
      ...(asks && able.length > 1 ? ["**In the dropdown**", many("among", "Pick some", Object.fromEntries(able.map((s) => [s, SERVICES[s].name])), asked(bot), 1)] : []),
      ...(makes && places.length > 1 ? ["**Provider**", menu("spot", "Pick one", { ask: ["Ask every time", "A dropdown with your providers"], ...Object.fromEntries(places.slice(0, 24).map((p) => [p.id, [`Always ${p.name}`.slice(0, 100), p.about]])) }, [spotOf(bot, always) || "ask"])] : []),
      ends,
    ]);
  }
  if (here === "panel") return show("panel", "Panel", "What **/panel** shows.", [
    "**Numbers**", many("numbers", "No numbers", NUMBERS, look.numbers, 0), "**Buttons**", many("buttons", "Buttons", BUTTONS, look.buttons, 1), [button("Open the panel", "list", "panel", 1)],
  ]);
  if (here === "say") {
    const { say: mine } = look, role = /^\d+$/.test(mine.ping);
    return show("say", "Discord announcements", "Messages in your channels. This is what **/announce discord** starts with. Whoever writes one can still change it, and always sees it first.", [
      "**Channel**", [{ type: 8, custom_id: "set|nyx|say:channel", placeholder: "Ask every time", channel_types: [0, 5], min_values: 0, max_values: 1, ...(mine.channel ? { default_values: [{ id: mine.channel, type: "channel" }] } : {}) }],
      "**Who gets pinged**", menu("say:ping", "Nobody", pingList(), [role ? "role" : mine.ping || "none"]),
      ...(role || mine.ping === "role" ? [[{ type: 6, custom_id: "set|nyx|say:role", placeholder: "Which role", min_values: 0, max_values: 1, ...(role ? { default_values: [{ id: mine.ping, type: "role" }] } : {}) }]] : []),
      "**Starts as**", menu("say:kind", "Pick one", Object.fromEntries(Object.entries(SAYS).map(([k, [name, , , about]]) => [k, [name, about]])), [mine.kind]),
      "**Who can post them**", menu("say:who", "Pick one", { staff: ["All your staff", "Everyone who can use the bot"], admins: ["Only admins", "Admins of this Discord server"] }, [mine.who]),
      [button("Write one", "bell", "post|nyx|form:new", 1), go("Post what's new on GitHub", "rocket", "go:github")],
    ]);
  }
  if (here === "github") return gitPage({ bot, draw, show, go, menu, button, now, sub });
  if (here === "errors") {
    const own = bot.errors, { n } = await db.prepare("SELECT COUNT(*) AS n FROM errors WHERE state = 0").first(), to = errorsTo(bot);
    return show("errors", "Errors", [
      own.on ? `When your script breaks for someone, it's posted ${to ? `in <#${to}>` : "nowhere yet, because you have no staff log"}. The same error is one message, and the number in it goes up.` : "Errors aren't collected right now.",
      own.on && "Your script sends them when **PlayerLog** has **Analytics** or **Errors** on. Players' names and links are taken out.", n > 0 && `**${big(n)}** ${n === 1 ? "is" : "are"} open right now.`,
    ].filter(Boolean).join("\n\n"), [
      [{ type: 8, custom_id: "set|nyx|place:errors", placeholder: "In the staff log", channel_types: [0, 5], min_values: 0, max_values: 1, ...(bot.place.errors ? { default_values: [{ id: bot.place.errors, type: "channel" }] } : {}) }],
      menu("err:least", "When it's posted", LEAST, [String(own.least)]), menu("err:many", "How many", AN_HOUR, [String(own.many)]), menu("err:trace", "Where in the script", { yes: ["Shows where in the script", "The lines it went through"], no: ["Only what happened", "Shorter"] }, [own.trace ? "yes" : "no"]),
      [{ type: 6, custom_id: "set|nyx|err:ping", placeholder: "Nobody gets pinged", min_values: 0, max_values: 1, ...(own.ping ? { default_values: [{ id: own.ping, type: "role" }] } : {}) }],
      [own.on ? go("Stop collecting", "off", "err:off") : go("Collect errors", "on", "err:on", 3), button("All errors", "list", "err|nyx|list", 1)],
    ]);
  }
  if (here === "club") {
    const own = bot.club, role = clubRole(bot), all = plugged(bot), { n } = await db.prepare("SELECT COUNT(*) AS n FROM club WHERE state = 1").first();
    return show("club", "Customers", [
      !own.on ? "**/redeem** is turned off." : role ? `People type **/redeem** with their key and get <@&${role}>.${own.ends === "take" ? " When the key ends, the role goes away by itself." : ""} One key works for one Discord account.` : "Pick the role people get. The bot's own role has to be above it in **Server Settings**, **Roles**.",
      n > 0 && `**${big(n)}** ${n === 1 ? "customer" : "customers"} right now.`,
    ].filter(Boolean).join("\n\n"), [
      [{ type: 6, custom_id: "set|nyx|club:role", placeholder: role ? "The role the bot made" : "Which role they get", min_values: 0, max_values: 1, ...(own.role ? { default_values: [{ id: own.role, type: "role" }] } : {}) }],
      menu("club:ends", "When the key ends", CLUB_ENDS, [own.ends]), menu("club:dm", "Message at the end", { yes: ["They get a message when it ends", "In their DMs, with how to go on"], no: ["No message when it ends"] }, [own.dm ? "yes" : "no"]),
      ...(all.length > 1 ? [many("club:among", "Keys from", Object.fromEntries(all.map((s) => [s, `${SERVICES[s].name} keys count`])), clubAt(bot), 1)] : []),
      [own.on ? go("Turn /redeem off", "off", "club:off") : go("Turn /redeem on", "on", "club:on", 3), go("Words after it", "note", "form:club:more"), button("All customers", "list", "cust|nyx|list", 1)],
    ]);
  }
  if (here === "menu") {
    const offs = Object.keys(bot.menu.offs).length, on = bot.menu.notes.filter((n) => noteOn(n, now)).length;
    const { game } = look, pick = (to, placeholder, from, chosen) => menu("menu:" + to, placeholder, from, [String(chosen)]);
    return show("menu", "In-game announcements", [
      "A pop-up on the screen of everyone who's playing. This is what **/announce game** starts with, and whoever writes one can still change it. Your script needs **PlayerLog** with **Online** or **Analytics**.",
      `**${on}** ${on === 1 ? "is" : "are"} going out right now, and **${offs}** ${offs === 1 ? "feature is" : "features are"} switched off.`, `-# Running scripts hear about a change ${await howSoon(db)}. The more people play, the longer it can take.`,
    ].filter(Boolean).join("\n\n"), [
      pick("show", "How long it's on screen", Object.fromEntries(Object.entries({ [game.show]: sayShow(game.show), ...NOTE_SHOWS }).map(([n, name]) => [n, "On screen for " + name])), game.show), pick("pin", "Can people close it?", NOTE_PINS, game.pin ? "yes" : "no"),
      pick("place", "Where it pops up", NOTE_PLACES, game.place || "own"), pick("tint", "Its colors", NOTE_TINTS, game.tint || "theme"),
      pick("time", "Who sees it", NOTE_FOR, game.lasts).map((m) => ({ ...m, options: m.options.sort((a, b) => (Number(a.value) || 1e9) - (Number(b.value) || 1e9)) })),
      pick("who", "Who can send them", { staff: ["All your staff can send them", "Everyone who can use the bot"], admins: ["Only admins can send them", "Admins of this Discord server"] }, game.who),
      ...(gate ? [menu("menu:every", "How often scripts ask", Object.fromEntries(Object.entries(MENU_EVERY).map(([n, [name, about]]) => [n, ["Scripts ask " + name.toLowerCase(), about]])), [String(bot.menu.every)])] : []),
      [button("Write one", "new", "mn|nyx|form:new", 3), button("All in-game ones", "game", "mn|nyx|list", 1), button("Features", "off", "sw|nyx|list")],
    ]);
  }
  if (here === "share") {
    const own = bot.share, { n, uses } = await db.prepare("SELECT COUNT(*) AS n, COALESCE(SUM(uses), 0) AS uses FROM shared").first();
    if (sub === "clear") return card("warn", "Delete all codes?", [`**${big(n)}** ${n === 1 ? "code stops" : "codes stop"} working. Configs people have loaded already stay.`], [[go("Delete them", "trash", "share:clear-sure", 4), go("Keep them", "ok", "go:share")]], RED);
    return show("share", "Shared configs", [own.on ? "In your menu's config list, people press **Share** and get a code. Whoever types it in gets the same settings." : "Nobody can share a config right now.", n > 0 && `**${big(n)}** ${n === 1 ? "code" : "codes"}, loaded **${big(uses)}** ${uses === 1 ? "time" : "times"}.`].filter(Boolean).join("\n\n"), [
      menu("share:days", "How long a code works", SHARE_DAYS, [String(own.days)]).map((m) => ({ ...m, options: m.options.sort((a, b) => (Number(a.value) || 1e6) - (Number(b.value) || 1e6)) })), menu("share:most", "How many", SHARE_MOST, [String(own.most)]),
      [own.on ? go("Turn it off", "off", "share:off") : go("Turn it on", "on", "share:on", 3), n > 0 && go("Delete all codes", "trash", "share:clear", 4)],
    ]);
  }
  if (here === "renew") {
    if (sub === "going") return card("rocket", "Updating", ["It gets the new version and starts again. The bot is gone for about a minute and comes back by itself.", "-# If the new version doesn't start here, the one from before comes back."], [[go("Back to updates", "list", "go:renew")]]);
    const own = await renewal(db, { ask: what === "renew" && arg === "look", most: 1800 });
    if (sub === "sure" && own.can && own.fresh) return card("rocket", `Update to ${own.newest}?`, ["Your keys, players and settings stay. The bot and your keys are gone for about a minute while it starts again.", own.bad && "**This version didn't start here before.** You can try it again."].filter(Boolean), [[go("Update now", "rocket", "renew:go", 3), go("Not now", "ok", "go:renew")]]);
    const last = own.last, was = last && { done: `Updated from ${last.from} <t:${last.at}:R>.`, new: `Updated from ${last.from} <t:${last.at}:R>.`, undone: `The update to ${last.to} ${last.why || "didn't start here"} <t:${last.at}:R>, so ${last.from} came back.`, stopped: `The update to ${last.to} ${last.why || "didn't get in place"} <t:${last.at}:R>, so ${last.from} stayed.` }[last.state];
    return show("renew", "Updates", [
      `This server runs version **${VERSION}**.${own.fresh ? ` Version **${own.newest}** is out.` : own.newest ? " That's the newest one." : ""}`,
      !own.can ? (gate ? "It can't update itself on this host. The Nyx app makes a file for that: open your server there and press **Update**." : "On Cloudflare a server can't change itself. The Nyx app shows how to update it, in three steps.") : own.node ? `The new version needs Node ${own.node}. Pick a newer one in your host's panel first.` : own.why, own.busy ? "It's getting the new version right now." : own.failed && `**The last try didn't work:** ${own.failed}`, was && `-# ${was}`,
    ].filter(Boolean).join("\n\n"), own.can ? [
      [own.fresh && !own.node && !own.busy && go("Update now", "rocket", "renew:sure", 3), go("Look again", "refresh", "renew:look"), own.auto ? go("Stop updating by itself", "off", "renew:off") : go("Update by itself", "on", "renew:on")].filter(Boolean),
    ] : []);
  }
  if (here === "places") {
    const spot = (id, placeholder) => [{ type: 8, custom_id: "set|nyx|place:" + id, placeholder, channel_types: [0, 5], min_values: 0, max_values: 1, ...(bot.place[id] ? { default_values: [{ id: bot.place[id], type: "channel" }] } : {}) }];
    return show("places", "Channels and staff", "", [
      "**Staff log:** what your staff does with the bot", spot("log", "No channel"),
      "**Stats:** one message that stays up to date", spot("stats", "No channel"),
      "**Activity:** who plays and what they do, as it happens", spot("feed", "No channel"),
      "**Errors:** what breaks in your script", spot("errors", "In the staff log"),
      "**Staff:** who can use the bot, besides admins. Not a role your customers have",
      [{ type: 6, custom_id: "set|nyx|place:roles", placeholder: "Only admins", min_values: 0, max_values: 25, ...(bot.place.roles.length > 0 ? { default_values: bot.place.roles.map((id) => ({ id, type: "role" })) } : {}) }],
    ]);
  }
  if (here === "ask") return card("warn", "Back to normal?", ["Your colors, words and choices go back to how they were at the start. Channels and staff stay."], [[go("Back to normal", "reset", "normal", 4), go("Keep mine", "ok", "go:home")]], RED);
  if (here === "see") {
    const back = [go("Back", "list", "go:" + (["stats", "report", "lines", "used", "github"].includes(sub) ? sub : "feed"), 1)];
    const body = sub === "stats" ? await board(db, draw, look, today, today, wording(bot, "live"), "-# A preview, only you see it.", { ...(await outside(db, request, bot, secret, draw)), front: front(bot, "live") })
      : sub === "github" ? gitLook(bot, draw)
      : sub === "report" ? await board(db, draw, look, today - 1, today - 1, wording(bot, "daily"), "-# A preview, only you see it.", { front: front(bot, "daily") })
        : sub === "used" ? draw.card(front(bot, "live"), wording(bot, "live"), [await asUsed()])
        : draw.log("feed", [...(sub === "lines" ? samples().split("\n\n") : lettered(bot, draw, (bot.place.tells.length > 0 ? bot.place.tells : ["new"]).map((kind, i) => sample(kind, { id: i, ...(["new", "start", "open", "trial", "key"].includes(kind) ? { user: "u" + i } : {}), name: ["StarryNoob", "PixelPia", "Mango", "Lunar_K"][i % 4] })), 0).map((lines) => (look.length === "rows" ? lines : [lines.join("\n")])).flat().slice(0, 25)), "-# A preview, only you see it."]);
    const inside = look.style === "none" ? body.components : body.components[0].components;
    inside.splice((inside.at(-2) || {}).type === 14 ? -2 : -1, 0, { type: 1, components: back });
    return body;
  }
  return card("gear", "Settings", ["Pick what you want to change. It's saved right away.", done], [nav(""), [go("Back to normal", "reset", "ask"), button("Panel", "list", "panel")]]);
}

const pingList = () => Object.fromEntries(Object.entries(PINGS).map(([k, v]) => [k || "none", v]));

function written(values, old = {}) {
  const get = (k, most) => (typeof values[k] === "string" ? values[k].trim().slice(0, most) : old[k] || "");
  const out = { ...old, title: label(get("title", 150), 150), text: get("text", 3000), picture: get("picture", 500), link: get("link", 500), words: label(get("words", 60), 60) };
  if (!out.title && !out.text) throw trouble("Write a title or some text first.");
  for (const [k, name] of [["picture", "The picture"], ["link", "The button"]]) if (out[k] && !/^https?:\/\/[^\s"'<>]+\.[^\s"'<>]+$/.test(out[k])) throw trouble(`${name} needs a link that starts with https://`);
  return out;
}

function poster(bot, body) {
  const [, spot, color] = SAYS[body.kind] || SAYS.news, role = /^\d+$/.test(body.ping || "");
  const { components } = drawing(bot).card(spot, smiled(bot, body.title), [smiled(bot, body.text)], [
    ...(body.picture ? [{ type: 12, items: [{ media: { url: body.picture } }] }] : []), ...(body.link ? [[{ type: 2, style: 5, label: body.words || "Open", url: body.link }]] : []),
  ], color);
  const ping = role ? `<@&${body.ping}>` : body.ping === "here" || body.ping === "everyone" ? "@" + body.ping : "";
  return { flags: 32768, allowed_mentions: role ? { parse: [], roles: [body.ping] } : { parse: ping ? ["everyone"] : [] }, components: [...(ping ? [{ type: 10, content: ping }] : []), ...components] };
}

async function mayPing(token, guild, channel, ping) {
  if (!ping || ping === "role") return true;
  const get = (path) => discord(token, "GET", path), [me, roles, channels] = await Promise.all([get("/users/@me"), get(`/guilds/${guild}/roles`), get(`/guilds/${guild}/channels`)]);
  const mine = me.ok && (await get(`/guilds/${guild}/members/${me.data.id}`));
  if (!mine || !mine.ok || !roles.ok || !channels.ok) return true;
  if (roles.data.some((x) => x.id === ping && x.mentionable)) return true;
  const has = [guild, ...mine.data.roles], here = channels.data.find((c) => c.id === channel) || {}, rules = here.permission_overwrites || [];
  let can = roles.data.filter((x) => has.includes(x.id)).reduce((sum, x) => sum | BigInt(x.permissions || "0"), 0n);
  if (can & 8n) return true;
  const all = (list, what) => list.reduce((bits, o) => bits | BigInt(o[what] || "0"), 0n);
  for (const some of [rules.filter((o) => o.id === guild), rules.filter((o) => o.id !== guild && has.includes(o.id)), rules.filter((o) => o.id === me.data.id)]) can = (can & ~all(some, "deny")) | all(some, "allow");
  return (can & 131072n) !== 0n;
}

async function onePost(db, id) {
  const row = await db.prepare("SELECT * FROM posts WHERE id = ?").bind(String(id)).first();
  if (!row) throw trouble("This announcement is gone.");
  return { ...row, body: parse(row.body, {}) };
}

async function keepPost(db, row) {
  const now = Math.floor(Date.now() / 1000);
  await db.batch([
    db.prepare("INSERT OR REPLACE INTO posts (id, made, who, state, at, channel, message, body) VALUES (?, ?, ?, ?, ?, ?, ?, ?)").bind(row.id, row.made, row.who, row.state, row.at, row.channel, row.message, JSON.stringify(row.body)),
    db.prepare("DELETE FROM posts WHERE (state = 0 AND made < ?) OR (state > 1 AND id NOT IN (SELECT id FROM posts WHERE state > 1 ORDER BY at DESC LIMIT 200))").bind(now - DAY),
  ]);
  return row;
}

function newPost(bot, who, body, channel = "") {
  const now = Math.floor(Date.now() / 1000), { say } = bot.look, kind = body.kind || say.kind, path = pathOf(bot, kind);
  return { id: Array.from(crypto.getRandomValues(new Uint8Array(10)), (b) => LETTERS[b % LETTERS.length]).join("").toLowerCase(), made: now, who: String(who), state: 0, at: now, channel: channel || say.channel || path.channel, message: "", body: { kind, ping: say.ping === "role" ? "" : say.ping || path.ping, ...(!channel && !say.channel && path.follow ? { share: true, follow: true } : {}), ...body } };
}

// where news of a kind goes in a server the bot built
const pathOf = (bot, kind) => (bot.place && bot.built.guild === bot.place.guild && bot.built.paths[kind]) || { channel: "", ping: "", follow: false };

const NO_CHANNEL = "The bot can't write in that channel. In Discord, open the channel's settings, then Permissions, and add the bot.";
async function publish(db, bot, secret, row) {
  if (!row.channel) throw trouble("Pick a channel first.");
  const token = await unseal(bot.rows.token, secret), old = row.state === 2 && row.message, path = `/channels/${row.channel}/messages`, logos = unseen(bot, `${row.body.title}\n${row.body.text}`);
  if (logos.length > 0) {
    wanted.clear();
    for (const id of logos) wanted.add(id);
    await quietly(() => stock(db, bot, token, gate ? 100 : 12));
  }
  const back = await discord(token, old ? "PATCH" : "POST", old ? `${path}/${row.message}` : path, poster(bot, row.body));
  if (old && back.status === 404) throw trouble("Someone deleted this message in Discord.");
  if (back.status === 403 || back.status === 404) throw trouble(NO_CHANNEL);
  if (!back.ok) throw trouble(row.body.picture || row.body.link ? "Discord didn't take it. Check the links of the picture and the button." : "Discord didn't take it. Try again in a moment.");
  if (row.body.menu) await quietly(async () => {
    row.body.menuId = (await postInMenu(db, bot, row, row.who)).id;
  });
  if (old) return keepPost(db, row);
  const sent = await keepPost(db, { ...row, state: 2, at: Math.floor(Date.now() / 1000), message: String(back.data.id) });
  if (row.body.share) await quietly(() => discord(token, "POST", `${path}/${sent.message}/crosspost`));
  return sent;
}

async function dropPost(db, bot, secret, row) {
  if (row.state === 2 && row.message) {
    const back = await discord(await unseal(bot.rows.token, secret), "DELETE", `/channels/${row.channel}/messages/${row.message}`);
    if (!back.ok && back.status !== 404) throw trouble(back.status === 403 ? NO_CHANNEL : "Discord didn't delete it. Try again in a moment.");
  }
  if (row.body.menuId) await quietly(() => dropNote(db, row.body.menuId));
  await db.prepare("DELETE FROM posts WHERE id = ?").bind(row.id).run();
}

// what's new on GitHub goes out as announcements: releases, and commits with their description
const GIT = { repos: [], what: "both", which: "all", mark: "[post]", show: "both", channel: "", ping: "auto", together: true, link: true, test: false, first: false, title: "", text: "", words: "" };
const GIT_WHAT = { both: ["Releases and commits", "Everything that's new"], releases: ["Only releases", "What you publish under Releases"], commits: ["Only commits", "Every change you upload or push"], off: ["Nothing right now", "Your repos stay in the list"] };
const GIT_WHICH = { all: ["All of them", "Except ones that only say something like Update script.lua"], about: ["Only with a description", "The bigger box below the title on GitHub"], mark: ["Only with a word you pick", "Everything else stays quiet"] };
const GIT_SHOW = { both: ["Title and description", "Everything you wrote on GitHub"], title: ["Only the title", "Short"], text: ["Only the description", "Without the title"] };
const GIT_MOST = 5, GIT_KNOWN = 60, GIT_HOUR = 40, QUIET_MARK = "[no post]";
// titles GitHub fills in by itself, so they tell nobody anything
const GIT_AUTO = /^(?:add files via upload|initial commit|delete .+ directory|(?:create|update|delete|rename) .+\.[a-z]\w{0,7})$/i;
const GIT_SAMPLE = { kind: "release", title: "Version 1.5", text: "**New**\n- Fly works in every game now\n- The menu opens faster\n\n**Fixed**\n- Full bright stays on after a respawn", version: "v1.5", who: "you", when: 0, url: "https://github.com/you/your-script/releases" };

// takes owner/name, any address on GitHub, or the whole loadstring line
function readRepo(typed) {
  const found = /(github\.com|raw\.githubusercontent\.com)[/:]([^\s"'<>)\]]+)/i.exec(typed), raw = !!found && /^raw/i.test(found[1]);
  const [owner = "", name = "", ...more] = (found ? found[2] : typed.trim()).replace(/[?#].*$/, "").split("/").filter(Boolean).map((part) => { try { return decodeURIComponent(part); } catch { return part; } });
  const repo = name.replace(/\.git$/i, "");
  if (!/^[a-z\d][a-z\d-]{0,38}$/i.test(owner) || !/^[\w.-]{1,100}$/.test(repo) || /^\.+$/.test(repo)) throw trouble("Type it like owner/name, or paste its address on GitHub.");
  const rest = raw ? more : ["tree", "blob", "raw", "commits"].includes(more[0]) ? more.slice(1) : [], at = rest[0] === "refs" && rest[1] === "heads" ? rest.slice(2) : rest;
  return { name: `${owner}/${repo}`, branch: at[0] || "", path: at.slice(1).join("/") };
}

async function github(path, token) {
  let back;
  try {
    back = await fetch("https://api.github.com/repos/" + path, { headers: { Accept: "application/vnd.github+json", "User-Agent": "nyx-server", "X-GitHub-Api-Version": "2022-11-28", ...(token ? { Authorization: "Bearer " + token } : {}) }, signal: AbortSignal.timeout(10000) });
  } catch {
    throw trouble("GitHub didn't answer. The bot tries again by itself.");
  }
  const data = await back.json().catch(() => null), now = Math.floor(Date.now() / 1000);
  if (back.status === 401) throw Object.assign(trouble("GitHub doesn't take your token anymore. Put in a new one."), { lasts: true });
  if (back.status === 429 || (back.status === 403 && (back.headers.get("X-RateLimit-Remaining") === "0" || back.headers.get("Retry-After")))) {
    const until = back.headers.get("Retry-After") ? now + Number(back.headers.get("Retry-After")) : Number(back.headers.get("X-RateLimit-Reset"));
    throw Object.assign(trouble(token ? "GitHub gets too many requests with this token right now. The bot goes on by itself." : "GitHub only allows 60 questions an hour from one address, and they're used up. The bot goes on by itself. With a token it's 5,000."), { until: Math.min(now + 3700, Math.max(now + 60, until || 0)) });
  }
  if (back.status >= 500) throw trouble("GitHub has a problem right now. The bot tries again by itself.");
  return { ok: back.ok && data !== null, status: back.status, data };
}

const gitToken = async (bot, secret) => (bot.rows.gittoken ? unseal(bot.rows.gittoken, secret) : "");
const gitWhen = (text) => Math.floor(Date.parse(text) / 1000) || 0;

// GitHub's writing the way Discord shows it: without pictures, hidden notes, names of helpers and lines cut in the middle
function gitText(text, wrapped) {
  const plain = String(text ?? "").slice(0, 20000).replace(/\r/g, "").replace(/<!--[^]*?-->/g, "").replace(/!\[[^\]\n]*\]\([^)\n]*\)|<img\b[^>]*>/gi, "").replace(/<br\s*\/?>/gi, "\n").replace(/<\/?(?:details|summary|p|div|center|b|i|strong|em|ul|ol|li|h[1-6]|a|sub|sup|kbd)(?: [^>]*)?>/gi, "")
    .replace(/^(?:(?:co-authored-by|signed-off-by|reviewed-by|change-id):.*|\(cherry picked from.*\))$/gim, "").replace(/^#{4,6} +(.+)$/gm, "**$1**").replace(/@(?=everyone|here)/g, "@\u200b");
  return (wrapped ? plain.replace(/([^\n]{56,80})\n(?=[a-z(])/g, "$1 ") : plain).replace(/[ \t]+$/gm, "").replace(/\n{3,}/g, "\n\n").trim();
}

const isHubLink = (url) => (/^https:\/\/github\.com\/[^\s"'<>]+$/.test(url) ? url : "");
function fromCommit(c) {
  const { message = "", author, committer } = c.commit || {}, [title, ...rest] = String(message).trim().split("\n");
  return { kind: "commit", id: String(c.sha), print: `${(author || {}).date || ""}|${label(title, 60)}`, when: gitWhen((committer || author || {}).date), title: label(title, 150), text: gitText(rest.join("\n"), true), who: label((c.author || {}).login || (author || {}).name || "", 40), version: "", url: isHubLink(c.html_url), merge: (c.parents || []).length > 1 };
}
const fromRelease = (r) => ({ kind: "release", id: String(r.id), print: String(r.tag_name), when: gitWhen(r.published_at), title: label(r.name || r.tag_name, 150), text: gitText(r.body), who: label((r.author || {}).login || "", 40), version: label(r.tag_name, 60), url: isHubLink(r.html_url), test: r.prerelease === true });

async function askGit(repo, what, token) {
  const out = {}, gone = (status) => Object.assign(trouble(status === 403 ? `Your token isn't allowed to read ${repo.name}.` : `GitHub shows no repo called ${repo.name}. Was it renamed or made private? A private one needs a token.`), { lasts: true });
  if (what !== "commits") {
    const back = await github(`${repo.name}/releases?per_page=10`, token);
    if (!back.ok || !Array.isArray(back.data)) throw gone(back.status);
    out.release = back.data.filter((r) => r && r.draft !== true && r.published_at).map(fromRelease);
  }
  if (what !== "releases") {
    const back = await github(`${repo.name}/commits?per_page=30${repo.branch ? "&sha=" + encodeURIComponent(repo.branch) : ""}${repo.path ? "&path=" + encodeURIComponent(repo.path) : ""}`, token);
    // 409: a repo without any files yet
    if (back.status !== 409 && (!back.ok || !Array.isArray(back.data))) throw repo.branch && back.status === 404 ? Object.assign(trouble(`${repo.name} has no branch called ${repo.branch}, or GitHub doesn't show it.`), { lasts: true }) : gone(back.status);
    out.commit = back.status === 409 ? [] : back.data.filter((c) => c && c.sha).map(fromCommit);
  }
  return out;
}

// what wasn't there the last time, oldest first. Going back in history or rewriting it isn't news
function gitNews(list, known) {
  if (!known) return [];
  return list.filter((x) => !known.ids.includes(x.id) && !known.prints.includes(x.print) && x.when >= known.floor).reverse();
}
const gitKnown = (list, known, full) => {
  const old = known || { ids: [], prints: [], floor: 0 }, floor = list.length >= full ? Math.min(...list.map((x) => x.when)) : 0;
  return { ids: [...new Set([...list.map((x) => x.id), ...old.ids])].slice(0, GIT_KNOWN), prints: [...new Set([...list.map((x) => x.print), ...old.prints])].slice(0, GIT_KNOWN), floor };
};

function gitWanted(git, x) {
  const all = `${x.title}\n${x.text}`, has = (word) => !!word && all.toLowerCase().includes(word.toLowerCase());
  if (has(QUIET_MARK)) return false;
  if (x.kind === "release") return !x.test || git.test;
  if (x.merge) return false;
  return git.which === "mark" ? has(git.mark) : git.which === "about" ? x.text !== "" : x.text !== "" || !GIT_AUTO.test(x.title);
}

function gitPost(bot, repo, list) {
  const { git } = bot, path = pathOf(bot, "update"), first = list.at(-1), many_ = list.length > 1, out = (text) => (git.which === "mark" && git.mark ? text.split(new RegExp(git.mark.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi")).join("").replace(/ {2,}/g, " ").trim() : text);
  const each = list.map((x) => ({ ...x, title: x.kind === "commit" && GIT_AUTO.test(x.title) ? "" : out(x.title), text: git.show === "title" ? "" : out(x.text) }));
  const joined = each.map((x) => { const title = git.show === "text" && x.text ? "" : x.title; return x.text ? `${title ? `**${title}**\n` : ""}${x.text}` : title && `- ${title}`; }).filter(Boolean);
  const words = {
    title: many_ ? `${list.length} changes` : (git.show !== "text" && each[0].title) || (first.kind === "release" ? `Version ${first.version}` : "What's new"),
    text: many_ ? joined.reduce((all, x) => `${all}${all && !(x.startsWith("- ") && /(^|\n)- [^\n]*$/.test(all)) ? "\n\n" : all ? "\n" : ""}${x}`, "") : each[0].text,
    repo: repo.name.split("/")[1], version: first.version, who: first.who, count: String(list.length), branch: repo.branch || repo.main || "main",
  };
  const fill = (text) => text.replace(/\{(\w+)\}/g, (all, k) => (Object.hasOwn(words, k) ? words[k] : all));
  let text = fill(git.text || "{text}").replace(/\n{3,}/g, "\n\n").trim();
  if (text.length > 2800) text = text.slice(0, 2800).replace(/\n[^\n]*$/, "") + "\n\u2026";
  if ((text.match(/```/g) || []).length % 2 === 1) text += "\n```";
  const url = many_ && list.every((x) => x.kind === "commit") ? isHubLink(`https://github.com/${repo.name}/commits${repo.branch ? "/" + repo.branch.split("/").map(encodeURIComponent).join("/") : ""}`) : first.url;
  const channel = git.channel || path.channel || bot.look.say.channel, link = git.link && !repo.private && url;
  return {
    channel,
    body: { kind: "update", title: label(fill(git.title || "{title}"), 150), text, picture: "", link: link || "", words: link ? git.words || "Look at it on GitHub" : "", ping: git.ping === "auto" ? path.ping : git.ping === "role" ? "" : git.ping, share: !!channel && channel === path.channel && path.follow, follow: !!channel && channel === path.channel && path.follow },
  };
}

const gitLast = (x) => ({ kind: x.kind, id: x.id, title: x.title, text: x.text.slice(0, 3000), version: x.version, who: x.who, when: x.when, url: x.url });
const newestOf = (found) => [...(found.release || []).slice(0, 1), ...(found.commit || []).filter((x) => !x.merge).slice(0, 1)].sort((a, b) => b.when - a.when)[0];

// two looks at the same time never post the same thing: only the one that writes it down first goes on
async function gitSeen(db, id, change) {
  for (let i = 0; i < 5; i++) {
    const row = await db.prepare("SELECT value FROM bot WHERE name = 'gitseen'").first(), all = parse(row && row.value, {}), next = change(all[id] || {});
    if (!next) return null;
    const value = JSON.stringify({ ...all, [id]: next });
    const done = await (row ? db.prepare("UPDATE bot SET value = ? WHERE name = 'gitseen' AND value = ?").bind(value, row.value) : db.prepare("INSERT OR IGNORE INTO bot (name, value) VALUES ('gitseen', ?)").bind(value)).run();
    if (done.meta.changes > 0) return next;
  }
  return null;
}

async function postGit(db, bot, secret, repo, list) {
  const { channel, body } = gitPost(bot, repo, list), row = { ...newPost(bot, "GitHub", body, channel || "0"), channel }, named = `**${clean(body.title || body.text, 80)}** from ${clean(repo.name, 140)}`;
  if (bot.git.first) {
    await keepPost(db, { ...row, state: 4, body: { ...body, why: "From GitHub. Look at it, then post it.", check: true } });
    await quietly(() => logged(bot, secret, "posts", "GitHub", { spot: "bell", did: `has something new: ${named}. Look at it, then post it.`, open: [drawing(bot).button("Look at it", "search", "post|nyx|see:" + row.id, 1)] }));
    return "kept";
  }
  const sent = await tryPost(db, bot, secret, row);
  if (sent) await quietly(() => logged(bot, secret, "posts", "GitHub", postEntry(bot, sent, `posted ${named} in <#${sent.channel}>`)));
  return sent ? "sent" : "failed";
}

async function lookGit(db, secret, hurry) {
  const bot = await loadBot(db), { git } = bot, out = { sent: 0, kept: 0, failed: 0, why: "" }, now = Math.floor(Date.now() / 1000);
  if (!bot.app || !bot.place || git.repos.length === 0 || git.what === "off") return out;
  const calls = git.repos.length * (git.what === "both" ? 2 : 1), pace = bot.rows.gittoken ? 120 : Math.max(300, Math.ceil((calls * 3600) / GIT_HOUR));
  if (!hurry) {
    await db.prepare("INSERT OR IGNORE INTO pace (id, wait) VALUES (20, 0)").run();
    // 20 seconds early is fine: a timer is never exactly on time
    const mine = await db.prepare("UPDATE pace SET wait = ?1 WHERE id = 20 AND wait <= ?2").bind(now + pace, now + 20).run();
    if (mine.meta.changes === 0) return out;
  }
  const seen = parse(bot.rows.gitseen, {}), since = (repo) => (seen[repo.id] || {}).at || 0, turn = [...git.repos].sort((a, b) => since(a) - since(b)).slice(0, gate ? GIT_MOST : 3);
  for (const repo of turn) {
    let news = [];
    try {
      const found = await askGit(repo, git.what, await gitToken(bot, secret)), same = (await loadBot(db)).git;
      // changed on the page while GitHub was thinking
      if (!same.repos.some((r) => JSON.stringify(r) === JSON.stringify(repo)) || same.what !== git.what) continue;
      await gitSeen(db, repo.id, (old) => {
        news = [...(found.release ? gitNews(found.release, old.release) : []), ...(found.commit ? gitNews(found.commit, old.commit) : [])];
        const last = newestOf(found);
        return { at: now, why: "", release: found.release ? gitKnown(found.release, old.release, 10) : old.release, commit: found.commit ? gitKnown(found.commit, old.commit, 30) : old.commit, last: last ? gitLast(last) : old.last, sent: old.sent };
      }) || (news = []);
    } catch (problem) {
      if (!problem.say) console.error(problem);
      const why = problem.say || "Something went wrong. The bot tries again by itself.";
      out.why = why;
      let first = false;
      await gitSeen(db, repo.id, (old) => {
        first = old.why !== why;
        return { ...old, at: now, why };
      });
      if (problem.until) {
        await db.prepare("INSERT INTO pace (id, wait) VALUES (20, ?1) ON CONFLICT (id) DO UPDATE SET wait = ?1").bind(problem.until).run();
        break;
      }
      if (problem.lasts && first && !hurry) await quietly(() => logged(bot, secret, "posts", "GitHub", { spot: "warn", did: `can't be read right now. ${clean(why, 300)}`, color: RED }));
      continue;
    }
    const wanted_ = news.filter((x) => gitWanted(git, x)), commits = wanted_.filter((x) => x.kind === "commit"), groups = [...(git.together && commits.length > 1 ? [commits] : commits.map((x) => [x])), ...wanted_.filter((x) => x.kind === "release").map((x) => [x])];
    for (const list of groups.slice(-10)) {
      out[await postGit(db, bot, secret, repo, list)]++;
      await gitSeen(db, repo.id, (old) => ({ ...old, sent: list.at(-1).id }));
    }
  }
  return out;
}

const gitName = (repo) => `${repo.name}${repo.branch ? `, ${repo.branch}` : ""}${repo.path ? `, only ${repo.path}` : ""}`;

function gitForm(bot, what) {
  const { git } = bot;
  if (what === "words") return form("set|nyx|git:words", "How it's written", [
    { id: "title", label: "Title", about: "{title}, {version}, {repo}, {who}, {branch}, {count}. Empty is {title}", most: 150, start: git.title }, { id: "text", label: "Text", about: "{text} is what you wrote on GitHub. Empty is only that", most: 1500, long: true, start: git.text },
    { id: "button", label: "Words on the button", about: "Empty is Look at it on GitHub", most: 60, start: git.words },
  ]);
  if (what === "mark") return form("set|nyx|git:mark", "The word", [{ id: "text", label: "Only commits with this in them", about: "Anywhere in the title or description. People don't see it", most: 40, must: true, start: git.mark }]);
  if (what === "token") return form("set|nyx|git:token", "GitHub token", [{ id: "text", label: "Token", about: "Only allowed to read. It's kept encrypted. Empty takes it away", most: 300, hint: "github_pat_..." }]);
  const repo = git.repos.find((r) => r.id === what);
  return form("set|nyx|git:repo:" + (repo ? repo.id : "new"), repo ? "Change this repo" : "Connect a repo", [
    { id: "repo", label: "Repo", about: "Its address on GitHub, owner/name, or your whole loadstring", most: 300, must: true, start: repo ? repo.name : "" }, { id: "branch", label: "Branch", about: "Empty is the main one", most: 100, start: repo ? repo.branch : "" },
    { id: "path", label: "Only one file or folder", about: "Like script.lua. Commits that don't touch it stay quiet. Empty is everything", most: 200, start: repo ? repo.path : "" },
  ]);
}

async function gitChange({ db, bot, secret, tell }, key, values, list, text) {
  const { git } = bot, [what, id = "", more = ""] = key.split(":"), keep = (next) => saveBot(db, "git", Object.assign(git, next)), one = list[0];
  // what isn't watched for a while isn't posted all at once later
  const forget = async (kinds, ids = git.repos.map((r) => r.id)) => { for (const repo of ids) await gitSeen(db, repo, (old) => ({ ...old, ...Object.fromEntries(kinds.map((k) => [k, undefined])) })); };
  if (what === "repo") {
    const typed = readRepo(values.repo || ""), old = git.repos.find((r) => r.id === id), branch = label(values.branch || "", 100) || typed.branch, path = label(values.path || "", 200).replace(/^\/+|\/+$/g, "") || typed.path;
    if (!old && git.repos.length >= GIT_MOST) throw trouble(`${GIT_MOST} repos are the most.`);
    const token = await gitToken(bot, secret), back = await github(typed.name, token);
    if (!back.ok) throw trouble(token ? `GitHub shows no repo called ${typed.name}. Check the name, and that your token may read it.` : `GitHub shows no repo called ${typed.name}. Check the name. If it's private, put in a token first.`);
    const repo = { id: old ? old.id : Array.from(crypto.getRandomValues(new Uint8Array(5)), (b) => LETTERS[b % LETTERS.length]).join("").toLowerCase(), name: String(back.data.full_name || typed.name), branch, path, main: String(back.data.default_branch || ""), private: back.data.private === true };
    if (git.repos.some((r) => r.id !== repo.id && gitName(r).toLowerCase() === gitName(repo).toLowerCase())) throw trouble("This one is in the list already.");
    const found = await askGit(repo, "both", token);
    if (path && found.commit.length === 0) throw trouble(`Nothing in ${repo.name} is called ${path}. Capital letters count.`);
    const last = newestOf(found);
    await gitSeen(db, repo.id, () => ({ at: Math.floor(Date.now() / 1000), why: "", ...(["both", "releases"].includes(git.what) ? { release: gitKnown(found.release, null, 10) } : {}), ...(["both", "commits"].includes(git.what) ? { commit: gitKnown(found.commit, null, 30) } : {}), ...(last ? { last: gitLast(last) } : {}) }));
    await keep({ repos: old ? git.repos.map((r) => (r.id === repo.id ? repo : r)) : [...git.repos, repo] });
    tell({ spot: "gear", did: `${old ? "changed" : "connected"} the GitHub repo **${clean(repo.name, 140)}**` }, "settings");
    return ["github", old ? "Saved." : "Connected. What's new from now on gets posted."];
  }
  if (what === "drop") {
    const repo = git.repos.find((r) => r.id === id);
    if (!repo) return ["github", "It's gone already."];
    if (more !== "sure") return [`github:${id}:drop`, ""];
    await keep({ repos: git.repos.filter((r) => r !== repo) });
    const left = parse(((await db.prepare("SELECT value FROM bot WHERE name = 'gitseen'").first()) || {}).value, {});
    delete left[id];
    await saveBot(db, "gitseen", left);
    tell({ spot: "gear", did: `disconnected the GitHub repo **${clean(repo.name, 140)}**` }, "settings");
    return ["github", "Disconnected. What was posted stays."];
  }
  if (what === "post") {
    const repo = git.repos.find((r) => r.id === id), old = parse(bot.rows.gitseen, {})[id] || {};
    if (!repo || !old.last) throw trouble("There's nothing in this repo yet.");
    if (!gitPost(bot, repo, [old.last]).channel) throw trouble("Pick a channel first.");
    if (old.sent === old.last.id && more !== "again") return [`github:${id}:twice`, ""];
    await gitSeen(db, id, (now) => ({ ...now, sent: old.last.id }));
    const back = await postGit(db, bot, secret, repo, [old.last]);
    return ["github:" + id, back === "sent" ? "Posted." : back === "kept" ? "It's in **/announce list** and waits for you." : "It wasn't posted. **/announce list** says why."];
  }
  if (what === "now") {
    if (git.repos.length === 0) throw trouble("Connect a repo first.");
    const { sent, kept, failed, why } = await lookGit(db, secret, true);
    return ["github", why ? clean(why, 400) : sent + kept + failed === 0 ? "Nothing new." : [sent > 0 && `Posted ${sent}.`, kept > 0 && `${kept} ${kept === 1 ? "waits" : "wait"} for you in **/announce list**.`, failed > 0 && `${failed} couldn't be posted. **/announce list** says why.`].filter(Boolean).join(" ")];
  }
  if (what === "token") {
    const token = text.replace(/\s+/g, "");
    if (!token) {
      await db.prepare("DELETE FROM bot WHERE name = 'gittoken'").run();
      delete bot.rows.gittoken;
      return ["github:more", "The token is gone."];
    }
    if (!/^[\w-]{20,255}$/.test(token)) throw trouble("That doesn't look like a GitHub token. It starts with github_pat_ or ghp_.");
    const back = await github(git.repos.length > 0 ? git.repos[0].name : "octocat/Hello-World", token).catch((problem) => { throw problem.lasts ? trouble("GitHub doesn't know this token. Copy it again, all of it.") : problem; });
    if (!back.ok && back.status !== 404) throw trouble("GitHub doesn't let this token read anything.");
    bot.rows.gittoken = await seal(token, secret);
    await saveBot(db, "gittoken", bot.rows.gittoken);
    await db.prepare("UPDATE pace SET wait = 0 WHERE id = 20").run();
    return ["github:more", back.ok || git.repos.length === 0 ? "The token works." : `The token works, but it can't read ${clean(git.repos[0].name, 140)}. Allow that repo on GitHub's page for the token.`];
  }
  if (what === "what" && Object.hasOwn(GIT_WHAT, one)) {
    const off = { both: [], releases: ["commit"], commits: ["release"], off: ["commit", "release"] };
    await keep({ what: one });
    await forget(off[one]);
  } else if (what === "which" && Object.hasOwn(GIT_WHICH, one)) await keep({ which: one });
  else if (what === "show" && Object.hasOwn(GIT_SHOW, one)) await keep({ show: one });
  else if (what === "channel") await keep({ channel: one || "" });
  else if (what === "ping" && (one === "none" || one === "auto" || Object.hasOwn(PINGS, one))) await keep({ ping: one === "none" ? "" : one });
  else if (what === "role") await keep({ ping: one === bot.place.guild ? "everyone" : one || "role" });
  else if (what === "mark") await keep({ mark: label(text, 40) || GIT.mark, which: "mark" });
  else if (what === "extra") return await keep({ together: list.includes("together"), link: list.includes("link"), test: list.includes("test"), first: list.includes("first") }), ["github:more", "Saved."];
  else if (what === "words") return await keep({ title: label(values.title || "", 150), text: text.slice(0, 1500), words: label(values.button || "", 60) }), ["github:more", "Saved."];
  return ["github", "Saved."];
}

const GIT_EXTRA = { together: ["Several commits in one message", "Otherwise each gets its own"], link: ["A button to GitHub", "Never for private repos"], test: ["Also test versions", "Releases marked as pre-release"], first: ["Show me first", "They wait until you post them"] };
function gitPage({ bot, draw, show, go, menu, button, now, sub }) {
  const { git } = bot, { face } = draw, seen = parse(bot.rows.gitseen, {}), path = pathOf(bot, "update"), where = git.channel || path.channel || bot.look.say.channel, state = (bot.page || "").split(":")[2] || "";
  const last = (repo) => { const s = seen[repo.id] || {}; return s.why ? `${face("warn")} ${clean(s.why, 400)}` : s.last ? `Newest: **${clean(s.last.title || "No title", 80)}** <t:${s.last.when || now}:R>` : "Nothing in it yet."; };
  if (sub === "more") return show("github", "GitHub, more choices", bot.rows.gittoken ? "The bot reads GitHub with your token." : "The bot reads GitHub without a token. That's enough for public repos on your own host. On Cloudflare, or for a private repo, it needs one: on GitHub open **Settings**, **Developer settings**, **Fine-grained tokens**, pick your repos, and allow **Contents** to be read. Nothing else.", [
    "**Extras**", menu("git:extra", "None of them", GIT_EXTRA, Object.keys(GIT_EXTRA).filter((k) => git[k]), 0, 4),
    [go("Write it your way", "note", "form:git:words"), go(bot.rows.gittoken ? "Change the token" : "Put in a token", "key", "form:git:token"), go("Back to GitHub", "list", "go:github")],
  ]);
  const repo = git.repos.find((r) => r.id === sub);
  if (repo && state === "drop") return show("github", "Disconnect this repo?", `**${clean(repo.name, 140)}**\nWhat's new there isn't posted anymore. What was posted stays.`, [[go("Disconnect it", "trash", `git:drop:${repo.id}:sure`, 4), go("Keep it", "ok", "go:github:" + repo.id)]]);
  if (repo && state === "twice") return show("github", "It's posted already", `The newest one from **${clean(repo.name, 140)}** went out before. You can post it a second time.`, [[go("Post it again", "refresh", `git:post:${repo.id}:again`, 1), go("Leave it", "ok", "go:github:" + repo.id)]]);
  if (repo) return show("github", "GitHub", [
    `**${clean(repo.name, 140)}**`, last(repo), `**Branch:** ${clean(repo.branch || repo.main || "main")}`, repo.path && `**Only when this changes:** ${clean(repo.path)}`, repo.private && "It's private, so messages get no button to GitHub.", (seen[repo.id] || {}).at && `-# Looked <t:${seen[repo.id].at}:R>`,
  ].filter(Boolean).join("\n"), [[(seen[repo.id] || {}).last && go(git.first ? "Get the newest one" : "Post the newest one now", "rocket", "git:post:" + repo.id, 1), go("Change it", "note", "form:git:" + repo.id), go("Disconnect it", "trash", "git:drop:" + repo.id, 4), go("Back to GitHub", "list", "go:github")].filter(Boolean)]);
  if (git.repos.length === 0) return show("github", "GitHub", "Connect your script's repo. When you publish a release or upload a change, the bot posts what you wrote about it. You can look at it first, and pick what counts.\n\nNothing old gets posted, only what's new from then on.", [[go("Connect a repo", "new", "form:git:new", 1)]]);
  const role = /^\d+$/.test(git.ping), pings = { ...(path.ping ? { auto: ["The updates role", "Only people who picked it"] } : {}), ...pingList() }, ping = role ? "role" : git.ping === "auto" ? (path.ping ? "auto" : "none") : git.ping || "none";
  return show("github", "GitHub", [
    git.repos.map((r) => `**${clean(gitName(r), 200)}**\n${last(r)}`).join("\n\n"),
    git.what === "off" ? "It's paused, so nothing gets posted." : where ? `Goes to <#${where}>${git.first ? ", after you looked at it" : ""}.` : `${face("warn")} **Pick a channel**, or nothing can be posted.`,
    git.first && !bot.place.log && `${face("warn")} There's no staff log, so look into **/announce list** now and then.`,
  ].filter(Boolean).join("\n\n"), [
    git.repos.map((r) => go(r.name.split("/")[1].slice(0, 80), "gear", "go:github:" + r.id)),
    "**What gets posted**", menu("git:what", "Pick one", GIT_WHAT, [git.what]),
    ...(["both", "commits"].includes(git.what) ? ["**Which commits**", menu("git:which", "Pick one", { ...GIT_WHICH, mark: [`Only with ${git.mark} in them`, GIT_WHICH.mark[1]] }, [git.which])] : []),
    "**What it says**", menu("git:show", "Pick one", GIT_SHOW, [git.show]),
    "**Channel**", [{ type: 8, custom_id: "set|nyx|git:channel", placeholder: path.channel ? "Your updates channel" : bot.look.say.channel ? "Where announcements go" : "Pick a channel", channel_types: [0, 5], min_values: 0, max_values: 1, ...(git.channel ? { default_values: [{ id: git.channel, type: "channel" }] } : {}) }],
    "**Who gets pinged**", menu("git:ping", "Nobody", pings, [ping]),
    ...(role || git.ping === "role" ? [[{ type: 6, custom_id: "set|nyx|git:role", placeholder: "Which role", min_values: 0, max_values: 1, ...(role ? { default_values: [{ id: git.ping, type: "role" }] } : {}) }]] : []),
    [git.repos.length < GIT_MOST && go("Connect a repo", "new", "form:git:new"), go("Look now", "refresh", "git:now", 1), button("How it looks", "search", "set|nyx|see:github"), git.which === "mark" && git.what !== "releases" && go("Change the word", "note", "form:git:mark"), go("More choices", "gear", "go:github:more")].filter(Boolean),
  ]);
}

// the newest one the way it would go out, or a made-up one
function gitLook(bot, draw) {
  const seen = parse(bot.rows.gitseen, {}), repo = [...bot.git.repos].filter((r) => (seen[r.id] || {}).last).sort((a, b) => seen[b.id].last.when - seen[a.id].last.when)[0];
  const { body } = gitPost(bot, repo || { name: "you/your-script", branch: "", main: "main", private: false }, [repo ? seen[repo.id].last : GIT_SAMPLE]);
  return { ...poster(bot, { ...body, ping: "" }), flags: 32768 | 64 };
}

// one that can't go out stays in the list with the reason, and the staff log says so
async function tryPost(db, bot, secret, row) {
  try {
    if (!bot.app) throw trouble("No bot is connected.");
    return await publish(db, bot, secret, row);
  } catch (problem) {
    if (!problem.say) console.error(problem);
    const why = problem.say || "Something went wrong.";
    await keepPost(db, { ...row, state: 4, body: { ...row.body, why } });
    if (bot.app && bot.place && bot.place.log) await quietly(async () => discord(await unseal(bot.rows.token, secret), "POST", `/channels/${bot.place.log}/messages`, { ...drawing(bot).card("warn", "An announcement wasn't posted", [`**${clean(row.body.title || row.body.text, 80)}**\n${clean(why)}\nType **/announce list** to try again.`], [], RED), flags: 32768 }));
    return null;
  }
}

async function due(db, secret) {
  const { results } = await db.prepare("SELECT id FROM posts WHERE state = 1 AND at <= ? ORDER BY at LIMIT 5").bind(Math.floor(Date.now() / 1000)).all();
  if (results.length === 0) return;
  const bot = await loadBot(db);
  for (const { id } of results) {
    const mine = await db.prepare("UPDATE posts SET state = 3 WHERE id = ? AND state = 1").bind(id).run();
    if (mine.meta.changes === 0) continue;
    await tryPost(db, bot, secret, await onePost(db, id));
  }
}

function postForm(row, how = "new") {
  const b = row ? row.body : {};
  return form("post|nyx|write:" + (row ? row.id : how), "Discord announcement", [
    { id: "title", label: "Title", most: 150, start: b.title }, { id: "text", label: "Text", about: "**bold**, lists and links work like in a normal message, and :rocket: or :delta: too", most: 3000, long: true, start: b.text },
    { id: "picture", label: "Picture", about: "Its link, if you want one", most: 500, start: b.picture, hint: "https://" }, { id: "link", label: "Button", about: "Where it leads, if you want one", most: 500, start: b.link, hint: "https://" }, { id: "words", label: "Words on the button", most: 60, start: b.words, hint: "Open" },
  ]);
}

async function announce({ db, bot, secret, me, chief, pings, draw, tell }, key, values) {
  const { face, button, card } = draw, [what, id = "", arg = "", spot = ""] = key.split(":"), { say } = bot.look, list = values.list || [];
  if (say.who === "admins" && !chief && what !== "all") throw trouble("Only admins of this Discord server can post announcements.");
  const go = (text, icon, to, style) => button(text, icon, "post|nyx|" + to, style), called = (row) => clean(row.body.title || row.body.text, 80), now = Math.floor(Date.now() / 1000);
  const menu = (to, placeholder, from, chosen) => ({ type: 1, components: [{ type: 3, custom_id: "post|nyx|" + to, placeholder, options: Object.entries(from).map(([value, [name, about]]) => ({ value, label: name, description: about, default: value === chosen })) }] });
  const ends = [go("All in Discord", "list", "list"), button("Panel", "list", "panel")];
  const needPing = () => {
    if (!pings) throw trouble("You can't ping everyone or a role in this server yourself, so the bot won't do it for you.");
  };

  if (what === "list" || what === "all") {
    const { results } = await db.prepare("SELECT * FROM posts WHERE state > 0 ORDER BY state = 1 DESC, at DESC LIMIT 10").all(), rows = results.map((row) => ({ ...row, body: parse(row.body, {}) }));
    const when = (row) => (row.state === 1 ? `goes out <t:${row.at}:R>` : row.state === 2 ? `<t:${row.at}:R>` : row.body.check ? "waits for you to look at it" : "wasn't posted");
    const lines = rows.map((row) => `**${called(row)}** ${row.channel ? `<#${row.channel}> ` : ""}${when(row)}`);
    const open = (words) => (rows.length > 0 ? [{ type: 3, custom_id: "post|nyx|open", placeholder: words, options: rows.map((row) => ({ label: (row.body.title || row.body.text || "?").replace(/\s+/g, " ").slice(0, 100), value: row.id, description: [(SAYS[row.body.kind] || SAYS.news)[0], { 1: "not posted yet", 2: "posted" }[row.state] || "didn't work"].join(", ") })) }] : []);
    if (what === "all") {
      const ones = (await menuNow(db)).notes.filter((n) => n.on).slice(0, 10);
      return card("bell", "Announcements", [
        [`${face("post")} **In Discord**`, "A message in one of your channels.", ...lines.slice(0, 3)].join("\n"),
        [`${face("game")} **In the game**`, "A pop-up on the screen of everyone who's playing.", ...ones.slice(0, 3).map((n) => `**${calledNote(n)}** ${until_(n, now)}`)].join("\n"),
      ], [
        [button("Post in Discord", "post", "post|nyx|form:new", 1), button("Pop up in the game", "game", "mn|nyx|form:new", 3)], open("Open one from Discord"),
        ones.length > 0 ? [{ type: 3, custom_id: "mn|nyx|open", placeholder: "Open one from the game", options: ones.map((n) => ({ label: (n.title || n.text).replace(/\s+/g, " ").slice(0, 100), value: n.id, description: noteOn(n, now) ? "Going out now" : "Over" })) }] : [],
        [button("All in Discord", "list", "post|nyx|list"), button("All in the game", "list", "mn|nyx|list"), button("Panel", "list", "panel")],
      ]);
    }
    return card("post", "Discord announcements", ["Messages in your channels.", lines.join("\n") || "Nothing yet. Write one, look at it, then post it."], [
      open("Open one"), [go("Write one", "new", "form:new", 3), button("In-game ones", "game", "mn|nyx|list"), button("Panel", "list", "panel")],
    ], BLURPLE);
  }

  let row = what === "write" && id === "new" ? null : await onePost(db, what === "open" ? list[0] : id), said = "";
  if (what === "write") {
    if (!row) row = await keepPost(db, newPost(bot, me, written(values, { ...(Object.hasOwn(SAYS, arg) ? { kind: arg } : {}) }), /^\d+$/.test(spot) ? spot : ""));
    else {
      row.body = written(values, row.body);
      if (row.state === 2) {
        await publish(db, bot, secret, row);
        tell(postEntry(bot, row, `changed the Discord announcement **${called(row)}**`), "posts");
        said = "Changed.";
      } else await keepPost(db, row);
    }
    if (row.body.ping && !pings) row = await keepPost(db, { ...row, body: { ...row.body, ping: "" } });
  } else if (what === "kind" && Object.hasOwn(SAYS, list[0])) {
    // it moves to the channel for that kind, as long as nobody picked another one
    const old = pathOf(bot, row.body.kind), next = pathOf(bot, list[0]), moves = next.channel && (!row.channel || row.channel === old.channel);
    await keepPost(db, Object.assign(row, { ...(moves ? { channel: next.channel } : {}), body: { ...row.body, kind: list[0], ...(moves ? { share: next.follow, follow: next.follow, ...((row.body.ping || "") === old.ping ? { ping: pings ? next.ping : "" } : {}) } : {}) } }));
  }
  else if (what === "where") {
    const type = ((values.resolved || {}).channels || {})[list[0]];
    await keepPost(db, Object.assign(row, { channel: list[0] || "", body: { ...row.body, share: !!type && type.type === 5, follow: !!type && type.type === 5 } }));
  } else if (what === "menu" && row.state !== 2) await keepPost(db, Object.assign(row, { body: { ...row.body, menu: arg === "on" } }));
  else if (what === "share") await keepPost(db, Object.assign(row, { body: { ...row.body, share: arg === "on" } }));
  else if (what === "ping" || what === "role") {
    const next = what === "ping" ? (list[0] === "none" ? "" : list[0]) : list[0] === bot.place.guild ? "everyone" : list[0] || "";
    if (next) needPing();
    if (what === "role" ? next === "" || next === "everyone" || /^\d+$/.test(next) : Object.hasOwn(PINGS, next)) await keepPost(db, Object.assign(row, { body: { ...row.body, ping: next } }));
  } else if (what === "send") {
    if (row.state === 2) throw trouble("It's posted already.");
    if (row.body.ping === "role") throw trouble("Pick the role first, or ping nobody.");
    if (row.body.ping) needPing();
    const { why, check, ...body } = row.body;
    row = await publish(db, bot, secret, { ...row, state: 0, body });
    tell(postEntry(bot, row, `posted the Discord announcement **${called(row)}** in <#${row.channel}>`), "posts");
    said = "Posted.";
  } else if (what === "later") {
    const wait = readTime(values.time || "");
    if (!wait) throw trouble("Type how long from now, like 30m, 3h or 2d.");
    if (!row.channel) throw trouble("Pick a channel first.");
    if (row.body.ping === "role") throw trouble("Pick the role first, or ping nobody.");
    if (row.body.ping) needPing();
    await keepPost(db, Object.assign(row, { state: 1, at: now + wait }));
    tell(postEntry(bot, row, `set the Discord announcement **${called(row)}** for <t:${row.at}:f>`, `Goes to <#${row.channel}>`), "posts");
  } else if (what === "stop") {
    if (row.state === 1) await keepPost(db, Object.assign(row, { state: 0, made: now, at: now }));
  } else if (what === "gone") return card("warn", row.state === 2 ? "Delete this announcement?" : "Throw it away?", [`**${called(row)}**\n${row.state === 2 ? "It goes away in Discord too." : "Nobody has seen it yet."}`], [[go(row.state === 2 ? "Delete it" : "Throw it away", "trash", "gone-sure:" + row.id, 4), go("Keep it", "ok", "see:" + row.id)]], RED);
  else if (what === "gone-sure") {
    await dropPost(db, bot, secret, row);
    if (row.state === 2) tell(postEntry(bot, { ...row, message: "", state: 0 }, `deleted the Discord announcement **${called(row)}**`, `Was in <#${row.channel}>`), "posts");
    return card("ok", row.state === 2 ? "Deleted" : "Thrown away", ["It's gone."], [[go("Write one", "new", "form:new", 3), ...ends]], GREEN);
  }

  const body = poster(bot, row.body), about = [`${face("post")} **Discord announcement**`, said && `${face("ok")} ${said}`], sent = row.state === 2;
  if (sent) about.push(`${face("bell")} Posted in <#${row.channel}> <t:${row.at}:R>.`);
  else if (row.state === 1) about.push(`${face("time")} Goes out in <#${row.channel}> <t:${row.at}:R>, at <t:${row.at}:f>.`);
  else about.push(row.state === 4 ? (row.body.check ? `${face("bell")} ${clean(row.body.why)}` : `${face("warn")} It wasn't posted: ${clean(row.body.why || "")}`) : "-# This is how it looks. Only you see it so far.");
  if (!sent && unseen(bot, `${row.body.title}\n${row.body.text}`).length > 0) about.push("-# The bot gets the missing logos when it posts this.");
  if (!sent && row.channel && row.body.ping && !(await quietly(async () => mayPing(await unseal(bot.rows.token, secret), bot.place.guild, row.channel, row.body.ping), true))) about.push(`${face("warn")} The bot isn't allowed to ping there, so nobody would get a notification. In Discord, open **Server Settings**, **Roles**, the bot's role, and turn on **Mention @everyone, @here and All Roles**.`);
  const role = /^\d+$/.test(row.body.ping || ""), rows = [{ type: 10, content: about.filter(Boolean).join("\n") }];
  if (!sent && row.state !== 1) rows.push(
    menu("kind:" + row.id, "What it's about", Object.fromEntries(Object.entries(SAYS).map(([k, [name, , , words]]) => [k, [name, words]])), row.body.kind),
    { type: 1, components: [{ type: 8, custom_id: "post|nyx|where:" + row.id, placeholder: "Pick a channel", channel_types: [0, 5], min_values: 1, max_values: 1, ...(row.channel ? { default_values: [{ id: row.channel, type: "channel" }] } : {}) }] },
    menu("ping:" + row.id, "Who gets pinged", Object.fromEntries(Object.entries(pingList()).map(([k, v]) => [k, k === "none" ? ["Ping nobody", v[1]] : ["Ping " + v[0].replace("A role", "a role"), v[1]]])), role ? "role" : row.body.ping || "none"),
    ...(role || row.body.ping === "role" ? [{ type: 1, components: [{ type: 6, custom_id: "post|nyx|role:" + row.id, placeholder: "Which role", min_values: 0, max_values: 1, ...(role ? { default_values: [{ id: row.body.ping, type: "role" }] } : {}) }] }] : []),
  );
  const buttons = sent ? [go("Change it", "note", "form:" + row.id, 1), go("Delete it", "trash", "gone:" + row.id, 4), { type: 2, style: 5, label: "Look at it", url: `https://discord.com/channels/${bot.place.guild}/${row.channel}/${row.message}` }]
    : row.state === 1 ? [go("Post it now", "rocket", "send:" + row.id, 3), go("Not yet", "off", "stop:" + row.id), go("Change it", "note", "form:" + row.id), go("Throw it away", "trash", "gone:" + row.id, 4)]
      : [{ ...go(row.channel ? "Post it" : "Pick a channel first", "rocket", "send:" + row.id, 3), disabled: !row.channel }, { ...go("Post it later", "time", "when:" + row.id), disabled: !row.channel }, go("Change it", "note", "form:" + row.id), go("Throw it away", "trash", "gone:" + row.id, 4)];
  rows.push({ type: 1, components: buttons }, { type: 1, components: [...(!sent && row.body.follow ? [row.body.share ? go("Servers that follow get it too", "ok", `share:${row.id}:off`) : go("Only this server gets it", "off", `share:${row.id}:on`)] : []), ...(!sent && row.state !== 1 ? [row.body.menu ? go("Pops up in the game too", "ok", `menu:${row.id}:off`) : go("Pop it up in the game too", "game", `menu:${row.id}:on`)] : []), ...ends] });
  return { flags: 32768 | 64, allowed_mentions: { parse: [] }, components: [...body.components, ...rows] };
}

const NYX_ID = /^\w{4}-\w{4}$/, HWID = /^(?!\d+$|\w{4}-\w{4}$)(?=.{21}|\w*[^\w])[\w{}:.+/=-]{8,128}$/;
const either = (list) => list.join(", ").replace(/, (?=[^,]*$)/, " or ");
const cut = (hwid) => (hwid.length > 16 ? hwid.slice(0, 16) + "..." : hwid);

async function nyxOf(db, hwid) {
  const row = await db.prepare("SELECT id FROM devices WHERE hash = ?").bind(await hash("nyx-device|" + hwid)).first();
  return row ? row.id : "";
}

async function whoIs(db, text) {
  const value = text.trim().replace(/^@/, "");
  if (/^[1-9]\d{0,15}$/.test(value) || NYX_ID.test(value)) return value;
  if (!/^\w{3,30}$/.test(value)) throw trouble("Type a Roblox name, a user ID, a Nyx ID like K7QM-3XWD, or a HWID from a connected key service.");
  const row = await db.prepare("SELECT user FROM players WHERE lower(name) = lower(?) ORDER BY last DESC").bind(value).first();
  if (row) return row.user;
  const { data } = await reach("https://users.roblox.com/v1/usernames/users", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ usernames: [value], excludeBannedUsers: false }) }, "Roblox");
  const found = data && Array.isArray(data.data) ? data.data[0] : null;
  if (!found) throw trouble(`Nobody on Roblox is called ${value}.`);
  return String(found.id);
}

async function heldBans(db) {
  const row = await db.prepare("SELECT value FROM bot WHERE name = 'bans'").first();
  return row ? parse(row.value, {}) : {};
}
async function gather({ db, request, bot, secret }, what, run, among = plugged(bot)) {
  const main = mainOf(bot), missing = [];
  const all = await Promise.all([...among].sort((x, y) => (x === main ? -1 : y === main ? 1 : 0)).map(async (id) => {
    try {
      const api = await opened(db, request, bot, secret, id);
      return allows(bot, api, id, what) ? { id, data: await run(api, id) } : null;
    } catch (problem) {
      if (!problem.say) console.error(problem);
      missing.push({ id, say: problem.say || `${SERVICES[id].name} didn't work.` });
      return null;
    }
  }));
  return { got: all.filter(Boolean), missing };
}

async function shut(ctx, text, { reason, lasts }) {
  const { db, bot } = ctx, asked = String(text || "").trim().replace(/^@/, ""), others = plugged(bot).filter((id) => id !== "nyx"), hwid = HWID.test(asked) ? asked : "";
  const nyx = hwid ? await nyxOf(db, hwid) : "", who = hwid ? nyx : await whoIs(db, asked), back = { hwid, nyx, name: asked, what: "", at: [], unknown: [], missing: [] };
  const known = who ? await db.prepare("SELECT name FROM players WHERE user = ?1 OR id = upper(?1) ORDER BY last DESC").bind(who).first() : null;
  if (who) {
    const done = await (await people(db, { do: "block", who, name: asked, reason, lasts: lasts > 0 ? Math.max(1, Math.round(lasts / 60)) + "m" : "permanent" })).json();
    if (!done.ok) throw trouble(done.message);
    const row = await db.prepare("SELECT what, name FROM blocks WHERE what = 'u' || ?1 OR name = upper(?1)").bind(who).first();
    Object.assign(back, row);
  }
  const person = { name: (known && known.name) || (!hwid && /^\w{3,30}$/.test(asked) && !/^\d+$/.test(asked) ? asked : !hwid && back.name !== who ? back.name : ""), user: /^\d+$/.test(who) ? who : "" }, held = {};
  if (hwid) {
    const has = await gather(ctx, "find", async (api) => (await api.find(hwid)).filter((k) => (k.devices || []).some((d) => d.toLowerCase() === hwid.toLowerCase())), others), there = has.got.filter((g) => g.data.length > 0);
    const { got, missing } = await gather(ctx, "ban", async (api, id) => {
      const mine = there.find((g) => g.id === id);
      if (api.banHwid) return mine || (there.length === 0 && !who) ? { ids: (held[id] = await api.banHwid(hwid, { reason, lasts })), sure: !!mine } : null;
      for (const key of mine ? mine.data : []) await api.ban(key.id, { reason, lasts });
      return mine ? { keys: mine.data.length } : null;
    }, others);
    back.missing = [...has.missing, ...missing.filter((m) => !has.missing.some((x) => x.id === m.id))];
    back.at = got.filter((g) => g.data).map((g) => ({ id: g.id, n: g.data.keys || g.data.ids.length, keys: !!g.data.keys, sure: g.data.sure !== false }));
    if (!who && back.at.length === 0) throw trouble(back.missing.length > 0 ? back.missing[0].say : `Nobody knows this HWID. ${others.length > 0 ? "It isn't on a key of " + either(others.map((id) => SERVICES[id].name)) : "No other key service is connected"}, and no Nyx ID belongs to it. A Nyx ID looks like K7QM-3XWD.`);
  } else {
    const { got, missing } = await gather(ctx, "banWho", (api) => api.banWho(person, { reason, lasts }), others);
    for (const g of got) if (g.data.length > 0) held[g.id] = g.data;
    back.missing = missing;
    back.at = got.filter((g) => g.data.length > 0).map((g) => ({ id: g.id, n: g.data.length, sure: true }));
    back.unknown = got.filter((g) => g.data.length === 0).map((g) => g.id);
  }
  if (back.what && Object.keys(held).length > 0) {
    const all = await heldBans(db);
    all[back.what] = held;
    await saveBot(db, "bans", Object.fromEntries(Object.entries(all).slice(-300)));
  }
  return back;
}

async function lift(ctx, what) {
  const all = await heldBans(ctx.db), mine = all[what];
  if (!mine) return;
  for (const [id, ids] of Object.entries(mine)) if (plugged(ctx.bot).includes(id)) {
    const api = await opened(ctx.db, ctx.request, ctx.bot, ctx.secret, id);
    for (const one of ids) await api.unban(one);
  }
  delete all[what];
  await saveBot(ctx.db, "bans", all);
}

async function unshut(ctx, key, service) {
  const { db, bot } = ctx, linked = plugged(bot);
  if (service !== "nyx") {
    const api = await opened(db, ctx.request, bot, ctx.secret, service);
    if (!allows(bot, api, service, "unban")) throw trouble(`${SERVICES[service].name} doesn't let a bot do that. Use its own dashboard.`);
    const old = (watched(bot, "bans") && api.bans && (await quietly(() => api.bans(), [])).find((b) => b.id === key)) || {};
    await api.unban(key);
    return { at: service, hwid: old.hwid || "", reason: old.reason || "" };
  }
  let what = key;
  if (!/^[ud][0-9a-f]+$/.test(what)) {
    const who = HWID.test(key) ? await nyxOf(db, key) : await whoIs(db, key);
    if (!who) {
      const { got } = await gather(ctx, "bans", async (api, which) => {
        const mine = (await api.bans()).filter((b) => b.hwid && b.hwid.toLowerCase() === key.toLowerCase());
        for (const one of mine) await api.unban(one.id);
        return mine.length > 0 ? SERVICES[which].name : "";
      }, linked.filter((x) => x !== "nyx")), there = got.map((g) => g.data).filter(Boolean);
      if (there.length === 0) throw trouble("This HWID isn't blocked anywhere.");
      return { hwid: key, there };
    }
    const device = who.includes("-") ? await db.prepare("SELECT hash FROM devices WHERE id = ?").bind(who.toUpperCase()).first() : null;
    what = who.includes("-") ? "d" + (device ? device.hash : "") : "u" + who;
  }
  const row = await db.prepare("SELECT name, reason, made FROM blocks WHERE what = ?").bind(what).first();
  if (!row) throw trouble("They aren't blocked.");
  await db.prepare("DELETE FROM blocks WHERE what = ?").bind(what).run();
  await lift(ctx, what);
  return { name: (what[0] === "d" ? "Nyx ID " : "") + row.name, what, reason: row.reason, made: row.made };
}

// a person by name, a device by its Nyx ID or HWID
const whom = (what, name, one) => (what && what[0] === "u" ? `**${clean((one && one.name) || name.split(", ")[0], 40)}**` : what ? `the Nyx ID ${quoted(name.replace("Nyx ID ", ""))}` : `the HWID ${quoted(cut(name))}`);
const blockEntry = (db, bot, back, { lasts, reason }) => whoEntry(db, bot, {
  spot: "ban", did: (one) => `blocked ${whom(back.what, back.name, one)}`, what: back.what, color: RED,
  lines: (draw) => banLines(bot, draw, { lasts, reason, devices: back.hwid && back.nyx ? [{ hwid: back.hwid }] : [], more: back.at.length > 0 ? "Also on " + back.at.map((g) => `**${SERVICES[g.id].name}**, ${g.n} ${g.keys ? (g.n === 1 ? "key" : "keys") : g.n === 1 ? "HWID" : "HWIDs"}`).join(" and ") : "" }),
});

const freeEntry = (db, bot, done, service, label) => whoEntry(db, bot, {
  spot: "unban", did: (one) => (done.there ? `unblocked a HWID on ${done.there.join(" and ")}` : done.name ? `unblocked ${whom(done.what, done.name, one)}` : `unbanned a HWID${label || " on " + SERVICES[service].name}`), what: done.what || "", color: GREEN,
  lines: (draw) => [
    fact(bot, draw, "device", "server", "HWID", done.hwid && quoted(cut(done.hwid))),
    fact(bot, draw, "why", "note", "Was blocked for", (done.reason || done.made) && [done.reason ? `Was blocked for: ${clean(done.reason)}` : "Was blocked without a reason", done.made && `since <t:${done.made}:D>`].filter(Boolean).join(", ")),
  ],
});

async function shutOut(ctx, service = "all") {
  const { db, bot } = ctx, others = plugged(bot).filter((x) => x !== "nyx" && (service === "all" || x === service));
  const { got, missing } = await gather(ctx, "bans", (api) => api.bans(), others), held = service === "all" ? await heldBans(db) : {};
  const ours = service === "nyx" || service === "all" ? (await (await people(db, { do: "players" })).json()).blocks : [];
  const twice = heldIds(Object.fromEntries(ours.map((b) => [b.what, held[b.what] || {}])));
  return { missing, all: [
    ...ours.map((b) => ({ id: `nyx:${b.what}`, name: (b.what[0] === "u" ? "Account " : "Nyx ID ") + b.name, reason: b.reason, left: b.left, made: b.made })),
    ...got.flatMap((g) => g.data.map((b) => ({ ...b, id: `${g.id}:${b.id}`, at: service === "all" && !b.hwid ? SERVICES[g.id].name : "" }))).filter((b) => !twice.has(b.id)),
  ] };
}

async function folkOf(ctx, find, zone = "") {
  const { db, bot } = ctx, typed = String(find || "").trim().replace(/^@/, ""), hwid = HWID.test(typed), wanted = typed.toLowerCase();
  const back = await (await people(db, { do: "players", find: hwid ? (await nyxOf(db, typed)) || typed : typed, zone })).json();
  const { got, missing } = await gather(ctx, "people", (api) => api.people(), plugged(bot).filter((x) => x !== "nyx")), have = new Set(back.players.map((p) => (p.name || "").toLowerCase()));
  const extra = got.flatMap((g) => g.data.map((p) => ({ ...p, at: g.id }))).filter((p) => !have.has(p.name.toLowerCase()) && (wanted === "" || p.name.toLowerCase().includes(wanted) || p.user === wanted || (hwid && (p.devices || []).some((d) => d.toLowerCase() === wanted))));
  return { players: back.players, sums: back.sums, extra, total: back.total + extra.length, missing };
}

async function finder(db, text) {
  const nyx = NYX_ID.test(text) ? text.toUpperCase() : HWID.test(text) ? await nyxOf(db, text) : "";
  const folk = nyx ? (await db.prepare("SELECT user, name FROM players WHERE id = ? ORDER BY last DESC LIMIT 3").bind(nyx).all()).results : [];
  return async (api, which) => {
    const keys = await api.find(text);
    for (const p of folk) if (which === "nyx" || (p.name && api.people)) keys.push(...(await api.find(which === "nyx" ? p.user : p.name)));
    return keys.filter((k, i) => keys.findIndex((x) => x.id === k.id) === i);
  };
}

function cannot(what, which) {
  return trouble(what === "make" && (SERVICES[which].lacks || []).includes("make") ? `${SERVICES[which].name} makes a key by itself when someone buys, so the bot can't make one.` : `${SERVICES[which].name} doesn't let a bot do that. Use its own dashboard.`);
}

function seconds(text, empty) {
  const n = text ? readTime(text) : empty;
  if (n === null || n === undefined) throw trouble(TIME_HELP);
  return n;
}

// how much to add, or with a minus how much to take
function shift(values) {
  const text = String(values.time || "").trim(), less = values.way === "less" || /^[-\u2212]/.test(text), n = seconds(text.replace(/^[-+\u2212]\s*/, ""));
  if (n === 0) throw trouble(`Type how much time to ${less ? "take" : "add"}, like 7d.`);
  return less ? -n : n;
}
const shifted = (n) => (n < 0 ? `took ${sayTime(-n)} from a key` : `added ${sayTime(n)} to a key`);

function edited(values) {
  const number = (text, least, most, what) => {
    if (!text || !text.trim()) return null;
    const n = Number(text);
    if (!Number.isInteger(n) || n < least || n > most) throw trouble(`${what} has to be a number from ${least} to ${most}.`);
    return n;
  };
  const typed = (values.discord || "").replace(/\D/g, "");
  if ((values.discord || "").trim() && !/^\d{17,19}$/.test(typed)) throw trouble("A Discord ID is a long number. Right-click the person and choose Copy User ID.");
  const next = { note: (values.note || "").trim().slice(0, 100), devices: number(values.devices, 1, 100, "Devices"), sessions: number(values.sessions, 0, 1000, "At the same time"), discordId: typed };
  if (!next.note && next.devices === null && next.sessions === null && !typed) throw trouble("You left everything empty, so nothing changed.");
  return next;
}

const heldIds = (held) => new Set(Object.values(held).flatMap((mine) => Object.entries(mine).flatMap(([which, ids]) => ids.map((one) => `${which}:${one}`))));

async function suggest({ db, request, bot, secret }, name, typed) {
  const like = typed.trim().slice(0, 40), low = like.toLowerCase();
  if (name.startsWith("sw:")) {
    const offs = Object.keys((await menuNow(db)).offs), { all, parts } = name === "sw:on" ? {} : await featureNames(db);
    const from = name === "sw:on" ? offs.map((n) => [n, n]) : [...parts.map((p) => [`${p.name}, the whole section`, p.name]), ...all.map((f) => [f.name, f.name])].filter(([, n]) => !offs.includes(n));
    return from.filter(([, n]) => n.toLowerCase().includes(low)).sort((a, b) => b[1].toLowerCase().startsWith(low) - a[1].toLowerCase().startsWith(low)).slice(0, 25).map(([n, value]) => ({ name: n.slice(0, 100), value: value.slice(0, 100) }));
  }
  if (name === "run") return (await allRuns(db)).filter((r) => r.body.name.toLowerCase().includes(low)).slice(0, 25).map((r) => ({ name: r.body.name, value: r.body.name }));
  const others = async (what) => {
    const lists = await Promise.all(plugged(bot).filter((id) => id !== "nyx").map(async (id) => {
      try {
        const api = await opened(db, request, bot, secret, id);
        return allows(bot, api, id, what) ? (await api[what]()).map((x) => ({ ...x, at: id })) : [];
      } catch {
        return [];
      }
    }));
    return lists.flat();
  };
  const soonest = (what) => (plugged(bot).length === 1 ? [] : Promise.race([others(what), new Promise((done) => setTimeout(done, 1500, []))]));
  if (name === "unban") {
    const [{ results }, more] = await Promise.all([db.prepare("SELECT what, name, reason FROM blocks WHERE (until IS NULL OR until > ?1) AND (?2 = '' OR instr(lower(name), lower(?2)) > 0) ORDER BY made DESC LIMIT 25").bind(Math.floor(Date.now() / 1000), like).all(), soonest("bans")]), twice = heldIds(await heldBans(db));
    return [
      ...results.map((b) => ({ name: `${b.what[0] === "u" ? "Account" : "Nyx ID"} ${b.name}${b.reason ? ": " + b.reason : ""}`.slice(0, 100), value: b.what })),
      ...more.filter((b) => !twice.has(`${b.at}:${b.id}`) && (b.name + " " + b.reason).toLowerCase().includes(low)).map((b) => ({ name: `${b.name}${b.hwid ? "" : " on " + SERVICES[b.at].name}${b.reason ? ": " + b.reason : ""}`.slice(0, 100), value: `${b.at}:${b.id}` })).filter((b) => b.value.length <= 100),
    ].slice(0, 25);
  }
  if (name === "trial") {
    const { trials: found } = await (await trials(db, { do: "trials", find: like })).json();
    return found.slice(0, 25).map((t) => ({ name: `${t.id || "?"} ${t.names || ""}`.trim().slice(0, 100), value: t.device }));
  }
  const [{ results }, more] = await Promise.all([db.prepare("SELECT user, name, id FROM players WHERE ?1 = '' OR instr(lower(name), lower(?1)) > 0 OR user = ?1 OR id = upper(?1) ORDER BY last DESC LIMIT 25").bind(like).all(), soonest("people")]);
  const have = new Set(results.map((p) => (p.name || "").toLowerCase()));
  return [
    ...results.map((p) => ({ name: `${p.name || "?"} (${p.user}, Nyx ID ${p.id})`.slice(0, 100), value: p.user })),
    ...more.filter((p) => !have.has(p.name.toLowerCase()) && (p.name.toLowerCase().includes(low) || p.user === like)).map((p) => ({ name: `${p.name} (key on ${SERVICES[p.at].name})`.slice(0, 100), value: p.name })),
  ].slice(0, 25);
}

// ---- the server builder ----
// the parts a Discord server can have: [emoji, name, what other people call it]
const SECTIONS = {
  start: ["\u{1F44B}", "Start here", "information info welcome important readme"], news: ["\u{1F4E3}", "News", "news announcements updates"], keys: ["\u{1F511}", "Keys", "keys keysystem script"], shop: ["\u{1F6D2}", "Shop", "shop store buy"],
  chat: ["\u{1F4AC}", "Chat", "textchannels text chat community general main"], help: ["\u{1F3AB}", "Support", "support help tickets"], calls: ["\u{1F4DE}", "Support calls", "supportcalls supportvoice"], events: ["\u{1F389}", "Events", "events giveaways"],
  customers: ["\u{1F48E}", "Customers", "customers customer premium vip"], test: ["\u{1F9EA}", "Testing", "testing testers beta"], voice: ["\u{1F50A}", "Voice", "voicechannels voice voicechats"], team: ["\u{1F6E1}\uFE0F", "Team", "team staff moderation admin mods"],
};

// every channel it knows: [part, emoji, name, who it's for, topic, more]
// read: only the team writes. open: everyone writes. team, customer and tester: nobody else sees it
// voice: talk is for everyone, wait and afk too but nobody can speak there, call is only for the team to join, crew is hidden
const ROOMS = {
  welcome: ["start", "\u{1F44B}", "welcome", "read", "What this server is about, and where to find things.", { like: "start starthere info information" }],
  rules: ["start", "\u{1F4DC}", "rules", "read", "Please read them before you write.", { like: "rule guidelines serverrules", say: "The few rules we have" }],
  roles: ["start", "\u{1F514}", "notifications", "read", "Pick what you want to hear about.", { like: "roles selfroles reactionroles pickyourroles getroles", say: "Pick what you get pinged for" }],
  faq: ["start", "\u2753", "faq", "read", "Quick answers to what people ask most.", { like: "faqs questions", say: "Quick answers" }],
  news: ["news", "\u{1F4E3}", "announcements", "read", "News about everything here.", { news: true, like: "announcement news", say: "News" }],
  updates: ["news", "\u{1F680}", "updates", "read", "What's new in every version.", { news: true, like: "update changelog changelogs updatelog updatelogs", say: "What's new in every version" }],
  status: ["news", "\u{1F7E2}", "status", "read", "If the script works right now.", { like: "scriptstatus", say: "If the script works right now" }],
  peeks: ["news", "\u{1F440}", "sneak-peeks", "read", "A first look at what's coming.", { like: "sneakpeek teasers" }],
  polls: ["news", "\u{1F5F3}\uFE0F", "polls", "read", "Have a say in what comes next.", { like: "poll votes voting" }],
  getkey: ["keys", "\u{1F511}", "get-a-key", "read", "How to get a key, step by step.", { like: "getkey key keys keysystem", say: "How to get a key" }],
  howto: ["keys", "\u{1F4D8}", "how-to-use", "read", "How to start the script.", { like: "howtouse tutorial tutorials guide guides", say: "How to start the script" }],
  works: ["keys", "\u{1F9E9}", "executors", "read", "Which executors work with it.", { like: "executor supportedexecutors", say: "Which executors work" }],
  prices: ["shop", "\u{1F3F7}\uFE0F", "prices", "read", "What it costs.", { like: "price pricing", say: "What it costs" }],
  buy: ["shop", "\u{1F6D2}", "how-to-buy", "read", "How to buy, step by step.", { like: "howtobuy buy purchase", say: "How to buy" }],
  reviews: ["shop", "\u2B50", "reviews", "open", "Bought something? Say how it was.", { slow: 3600, like: "review vouches vouch feedback" }],
  general: ["chat", "\u{1F4AC}", "general", "open", "Talk about anything that fits here.", { like: "chat mainchat generalchat main lounge", say: "Talk with everyone" }],
  offtopic: ["chat", "\u{1F319}", "off-topic", "open", "Everything that has nothing to do with the script.", { like: "offtopicchat random" }],
  media: ["chat", "\u{1F4F8}", "media", "open", "Pictures and clips.", { slow: 10, like: "clips pictures images screenshots photos" }],
  memes: ["chat", "\u{1F602}", "memes", "open", "Only the good ones.", { slow: 10, like: "meme" }],
  show: ["chat", "\u2728", "showcase", "open", "Show what you made.", { slow: 30, like: "showoff creations" }],
  ideas: ["chat", "\u{1F4A1}", "suggestions", "open", "One idea at a time. Vote with a reaction.", { slow: 60, forum: ["Idea", "Planned", "Done"], like: "suggestion ideas idea", say: "Share your ideas" }],
  bot: ["chat", "\u{1F916}", "bot-commands", "open", "For everything with a slash.", { like: "commands cmds botcommands bots botspam" }],
  tickets: ["help", "\u{1F3AB}", "open-a-ticket", "read", "Get help in a channel only you and the team can see.", { like: "openaticket ticket tickets createaticket createticket support", say: "Get help from the team" }],
  help: ["help", "\u{1F64B}", "help", "open", "Ask here. Say which executor you use and what happens.", { slow: 5, forum: ["Question", "Key", "Script", "Solved"], like: "helpchat gethelp supportchat", say: "Ask a question" }],
  bugs: ["help", "\u{1F41B}", "bug-reports", "open", "What happened, what you expected, and your executor.", { slow: 60, forum: ["New", "Known", "Fixed"], like: "bugs bugreport bugreports bug" }],
  wait: ["calls", "\u23F3", "Waiting room", "wait", "", { like: "waitingroom waiting supportwaitingroom" }],
  call1: ["calls", "\u{1F4DE}", "Support 1", "call", "", { like: "support1 supportcall1" }],
  call2: ["calls", "\u{1F4DE}", "Support 2", "call", "", { like: "support2 supportcall2" }],
  call3: ["calls", "\u{1F4DE}", "Support 3", "call", "", { like: "support3 supportcall3" }],
  gifts: ["events", "\u{1F381}", "giveaways", "read", "Free keys and other gifts.", { like: "giveaway", say: "Free keys and other gifts" }],
  events: ["events", "\u{1F4C5}", "events", "read", "What's on, and when.", { like: "event", say: "What's on, and when" }],
  party: ["events", "\u{1F389}", "event-chat", "open", "Talk about what's going on.", { like: "eventchat" }],
  winners: ["events", "\u{1F3C6}", "winners", "read", "Who won.", { like: "winner" }],
  cnews: ["customers", "\u{1F48E}", "customer-news", "customer", "First looks and news for customers.", { quiet: true, like: "customernews premiumnews vipnews" }],
  cchat: ["customers", "\u{1F942}", "customer-chat", "customer", "Only customers and the team are here.", { like: "customerchat premiumchat vipchat premium vip" }],
  builds: ["test", "\u{1F4E6}", "test-builds", "tester", "The newest test versions.", { quiet: true, like: "testbuilds betabuilds beta builds" }],
  tchat: ["test", "\u{1F9EA}", "test-chat", "tester", "Talk about the test versions.", { like: "testchat betachat testerchat" }],
  tbugs: ["test", "\u{1F41E}", "test-bugs", "tester", "What broke, and how to make it happen again.", { like: "testbugs betabugs" }],
  talk: ["voice", "\u{1F50A}", "General", "talk", "", { like: "general generalvoice voice" }],
  talk2: ["voice", "\u{1F50A}", "Hangout", "talk", "", { like: "hangout general2" }],
  duo: ["voice", "\u{1F465}", "Duo", "talk", "", { limit: 2, like: "duo duos" }],
  squad: ["voice", "\u{1F3AE}", "Squad", "talk", "", { limit: 5, like: "squad squads" }],
  music: ["voice", "\u{1F3B5}", "Music", "talk", "", { like: "music" }],
  afk: ["voice", "\u{1F4A4}", "AFK", "afk", "", { like: "afk away" }],
  crew: ["team", "\u{1F6E1}\uFE0F", "team-chat", "team", "Only the team sees this.", { like: "teamchat staffchat modchat adminchat staff" }],
  todo: ["team", "\u{1F4CC}", "to-do", "team", "What has to be done.", { like: "todo tasks" }],
  log: ["team", "\u{1F4CB}", "staff-log", "team", "Who changed what with the bot.", { quiet: true, place: "log", like: "stafflog logs log botlog botlogs modlog modlogs auditlog" }],
  feed: ["team", "\u{1F4C8}", "activity", "team", "Who starts the script, and with what.", { quiet: true, place: "feed", like: "activity activitylog activitylogs executions executionlog executionlogs" }],
  stats: ["team", "\u{1F4CA}", "stats", "team", "How the script is doing.", { quiet: true, place: "stats", like: "stats statistics analytics" }],
  errors: ["team", "\u{1F6A8}", "errors", "team", "What breaks in the script, and for how many.", { quiet: true, place: "errors", like: "errors error errorlog errorlogs crashes" }],
  tlog: ["team", "\u{1F5C2}\uFE0F", "ticket-log", "team", "Closed tickets, and who helped.", { quiet: true, like: "ticketlog ticketlogs transcripts" }],
  base: ["team", "\u{1F512}", "Team", "crew", "", { like: "team staff staffvoice" }],
};
const VOICE = ["talk", "wait", "call", "afk", "crew"], HIDDEN = ["team", "customer", "tester", "crew"];

// [name, emoji, what it's good for, its channels]. Without a mark in every size, + from Normal on, * only in Big
const TEMPLATES = {
  hub: ["Script hub", "\u{1F680}", "News, keys, help and a place to talk. Fits most scripts", "welcome rules roles+ faq news updates status+ peeks* getkey howto general offtopic+ media* ideas+ bot+ tickets help+ bugs+ wait* call1* call2* gifts+ winners* talk+ squad* afk* crew todo* log errors+ feed stats tlog+ base*"],
  active: ["Active community", "\u{1F4AC}", "Lots of places to talk, events and voice channels", "welcome rules roles faq* news updates+ polls* general offtopic media memes+ show+ ideas bot tickets+ help* gifts events+ party* winners* talk talk2+ duo+ squad+ music* afk+ crew todo* log errors+ feed stats+ tlog+ base+"],
  help: ["Support", "\u{1F3AB}", "Tickets, answers and support calls", "welcome rules roles* faq status news+ updates* howto+ tickets help bugs+ wait call1 call2+ call3* general+ ideas* crew todo* log feed+ stats+ tlog base*"],
  news: ["Announcements only", "\u{1F4E3}", "People read, and only your team writes", "welcome rules roles faq+ news updates status+ peeks+ polls* getkey* howto* gifts* crew log feed stats+"],
  shop: ["Key shop", "\u{1F6D2}", "Prices, tickets for buying, and a place for customers", "welcome rules roles+ faq+ news updates+ status+ prices buy reviews getkey+ howto+ general offtopic* ideas* bot* tickets help* bugs* wait* call1* gifts+ winners* cnews+ cchat talk* crew todo* log errors+ feed stats tlog"],
  test: ["Beta testers", "\u{1F9EA}", "Test versions, bug reports and feedback", "welcome rules roles* faq* news updates general ideas+ tickets+ builds tchat tbugs talk+ crew todo* log errors+ feed stats+ tlog+"],
  party: ["Giveaways and events", "\u{1F381}", "Gifts, winners and places to meet", "welcome rules roles news polls* gifts winners events+ party+ general offtopic+ media* memes* bot+ tickets+ talk+ talk2* squad+ music* afk* crew log feed* stats* tlog+"],
  small: ["Small and simple", "\u{1F331}", "A few channels that are easy to look after", "welcome rules news updates+ general tickets+ bugs* talk* crew log feed stats+ tlog+"],
  tickets: ["Only tickets", "\u{1F4E8}", "Adds tickets and support calls to your server, nothing else", "tickets wait+ call1+ call2* tlog"],
  team: ["Only for your team", "\u{1F6E1}\uFE0F", "Adds a hidden place for your team, the logs and the stats", "crew todo+ log errors+ feed stats tlog* base+"],
  own: ["Start empty", "\u270F\uFE0F", "Pick every channel yourself", ""],
};
const HOW_BIG = { small: ["Small", "Only what it needs"], normal: ["Normal", "The best size for most servers"], big: ["Big", "Everything that fits"] };
const FRONTS = { dot: ["\u{1F4AC}\u30FBgeneral", "Emoji and a dot"], bar: ["\u{1F4AC}\u2503general", "Emoji and a thick line"], line: ["\u{1F4AC}\u2502general", "Emoji and a thin line"], dash: ["\u{1F4AC}-general", "Emoji and a dash"], box: ["\u300C\u{1F4AC}\u300Dgeneral", "Emoji in brackets"], none: ["general", "Only the name"] };
const HEADS = { caps: ["START HERE", "Capital letters"], plain: ["Start here", "Normal letters"], face: ["\u{1F44B} Start here", "With its emoji"], lines: ["\u2500\u2500 Start here \u2500\u2500", "Between lines"], stars: ["\u2726 Start here \u2726", "Between stars"], box: ["[ Start here ]", "In brackets"] };

// roles it can make: [name, color, kind, what it's for]. pick: people get it with a button
const RANKS = {
  lead: ["Team", 0xff6b4a, "team", "Everyone who works here"], mod: ["Moderator", 0x3b9eff, "team", "Deletes messages and times people out"], aid: ["Support", 0x35c98a, "team", "Answers tickets"], dev: ["Developer", 0x9b6bff, "team", "Makes the script"],
  customer: ["Customer", 0xffb938, "give", "Sees the customer channels"], tester: ["Tester", 0xff8fc2, "give", "Sees the test channels"], member: ["Member", 0, "gate", "Read the rules"],
  pnews: ["News", 0, "pick", "Pinged for news"], pup: ["Updates", 0, "pick", "Pinged for new versions"], pstat: ["Status", 0, "pick", "Pinged when it stops working or works again"], pgift: ["Giveaways", 0, "pick", "Pinged for giveaways"], pev: ["Events", 0, "pick", "Pinged for events"],
};
const RANK_ICONS = { pnews: "\u{1F4E3}", pup: "\u{1F680}", pstat: "\u{1F7E2}", pgift: "\u{1F381}", pev: "\u{1F4C5}" };
const PATHS = { news: ["news", "pnews"], update: ["updates", "pup"], down: ["status", "pstat"], back: ["status", "pstat"], event: ["events", "pev"], gift: ["gifts", "pgift"], soon: ["news", "pnews"] };

// what the bot writes in the new channels: [title, text]. A line goes away when its channel isn't there
const SAID = {
  welcome: ["Welcome to {server}", "Good to have you here. This is where to find things:\n\n{places}"],
  rules: ["Rules", "**1. Be kind.** No insults, no hate, no threats.\n**2. Keep it clean.** Nothing sexual, violent or illegal.\n**3. Don't spam.** That goes for pings too.\n**4. No ads.** Not here, and not in other people's DMs.\n**5. Stay on topic.** Every channel says what it's for.\n**6. Keep private things private,** yours and everyone else's.\n**7. Don't share keys.** A key is for one person.\n**8. Listen to the team.**\nSomething feels unfair? Open a ticket: {tickets}\n\n-# Discord's [own rules](https://discord.com/guidelines) count here too."],
  roles: ["What do you want to hear about?", "Press a button to get pinged for it. Press it again to stop."],
  faq: ["Quick answers", "Pick your question. Only you see the answer.\nNot in the list? Ask in {help}\nStill stuck? The team helps you in {tickets}"],
  getkey: ["Get a key", "**1.** Start the script and press **Get key**.\n**2.** Do what the page says.\n**3.** Copy the key, put it in the script and press **Unlock**.\n\nIt doesn't work? {tickets}\n-# A key is for one person. The team never sells keys in DMs."],
  howto: ["How to use it", "**1.** Open your executor and join a game.\n**2.** {script}\n**3.** If it asks for a key, get one here: {getkey}\n\nIt doesn't start? {faq} has quick answers.\n{tickets} is for everything else."],
  works: ["Which executors work", "# \u{1F5A5}\uFE0F SUPPORTED EXECUTORS\n{executors}\n\n## \u274C WON'T WORK\n{broken}\n\nFree and outdated executors are often missing functions the script needs.\n\n**Not on either list?**\nMost others run it fine. If the menu opens, you're good.\nIf it doesn't, tell us in {bugs}\n\n-# Needs {needs}"],
  prices: ["Prices", "Ask for the prices in {tickets}\nHow it works is in {buy}"],
  buy: ["How to buy", "**1.** Open a ticket in {tickets}\n**2.** Say what you'd like. The team tells you the price and how to pay.\n**3.** You get your key in the ticket.\n\n-# Only buy here. Nobody from the team sells anything in DMs."],
  crew: ["For the team", "Only you can see this part of the server.\n\n{log} says who changed what with the bot\n{feed} shows who starts the script\n{stats} has the numbers\n{tlog} keeps the closed tickets\n\nType **/panel** for keys and players, and **/announce** to post news."],
  tickets: ["Need help?", "Pick what it's about and write a few words. You get your own channel that only you and the team can see.\n\nThe answer may be in {faq}\nRather talk? Join {wait} and someone from the team comes."],
};
const ASKED = [
  ["How do I get a key?", "{getkey} shows every step."],
  ["My key doesn't work", "Copy all of it, without spaces before or after. A key usually works on one device only.\nStill not? Open a ticket: {tickets}"],
  ["Does the script work right now?", "{status} says it. After a Roblox update it can take a while."],
  ["The script doesn't start", "Close Roblox, open it again and run the newest version.\n{howto} shows how.\nIf that doesn't help, open a ticket and say which executor and which game: {tickets}"],
  ["Which executors work?", "{works} has the list."],
  ["How do I buy something?", "{buy} shows every step."],
  ["How do I get fewer pings?", "Pick what you want to hear about in {roles}"],
  ["Someone asks me for my password", "Don't tell anyone. The team never asks for your password, your account or money in DMs."],
  ["How do I report someone?", "Only you and the team can see a ticket: {tickets}"],
];

const MAY = {
  kick: [1, "Kick Members"], ban: [2, "Ban Members"], channels: [4, "Manage Channels"], server: [5, "Manage Server"], react: [6, "Add Reactions"], video: [9, "Video"], view: [10, "View Channels"], send: [11, "Send Messages"], clean: [13, "Manage Messages"], links: [14, "Embed Links"], files: [15, "Attach Files"], history: [16, "Read Message History"],
  everyone: [17, "Mention Everyone"], faces: [18, "Use External Emojis"], join: [20, "Connect"], talk: [21, "Speak"], mute: [22, "Mute Members"], move: [24, "Move Members"], roles: [28, "Manage Roles"], tend: [34, "Manage Threads"], threads: [35, "Create Public Threads"], own: [36, "Create Private Threads"], inside: [38, "Send Messages in Threads"], time: [40, "Time out Members"],
};
const may = (words) => words.split(" ").filter(Boolean).reduce((sum, name) => sum | (1n << BigInt(MAY[name][0])), 0n);

const DRAFT = {
  kind: "hub", size: "normal", name: "", front: "dot", head: "caps", rooms: {}, edit: {}, more: [], order: [], roles: {}, texts: {}, asked: [], script: "", works: [], broken: [], needs: [], lists: "mix", checks: false, pics: "moving", art: {}, color: -1,
  use: {}, rest: "stay", restyle: true, hide: {}, gate: false, tough: false, calm: true,
};
const BUILT = { guild: "", at: 0, first: false, state: "", why: "", until: 0, tried: "", back: false, by: "", ids: {}, made: { channels: [], roles: [] }, was: { channels: {}, guild: {}, place: {} }, last: {}, posts: {}, drop: {}, dress: {}, bare: false, flow: 0, name: "", asked: [], did: [], all: 0, problems: [], pick: {}, team: [], paths: {}, spare: [] };
// ---- in the game: announcements for everyone who plays, and features that are switched off ----
const MENU = { notes: [], offs: {}, every: 300 };
const NOTE_KINDS = { info: ["News", "bell", "Something to tell"], good: ["Good news", "ok", "It works again, or it got better"], warn: ["Careful", "warn", "An update is coming, or something is slow"], bad: ["Not working", "no", "Something is broken right now"] };
const SHOW_LEAST = 5, SHOW_MOST = 300;
const NOTE_SHOWS = { 5: "5 seconds", 10: "10 seconds", 15: "15 seconds", 20: "20 seconds", 30: "30 seconds", 45: "45 seconds", 60: "1 minute", 120: "2 minutes", 180: "3 minutes", 300: "5 minutes" };
const NOTE_PINS = { no: ["People can close it", "With the X, or by clicking on it"], yes: ["Pinned", "Nobody can close it. It goes away by itself"] };
const NOTE_PLACES = { own: ["Where your script wants it", "At the top, if it doesn't say"], Top: ["At the top"], Bottom: ["At the bottom"], TopLeft: ["Top left"], TopRight: ["Top right"], BottomLeft: ["Bottom left"], BottomRight: ["Bottom right"] };
const NOTE_TINTS = { theme: ["The colors of your menu", "Like the startup"], kind: ["By what it's about", "Green, yellow or red"] };
const NOTE_FOR = { 600: ["Everyone playing right now", "It reaches them within seconds, or a few minutes when it's busy"], 3600: ["Now, and who joins in the next hour"], 10800: ["Now, and who joins in the next 3 hours"], 21600: ["Now, and who joins in the next 6 hours"], 86400: ["Now, and who joins in the next day"], 259200: ["Now, and who joins in the next 3 days"], 604800: ["Now, and who joins in the next week"], 0: ["Everyone who joins", "Until you stop it"] };
const MENU_EVERY = { 300: ["Every 5 minutes", "The normal pace"], 120: ["Every 2 minutes", "More requests to your server"], 60: ["Every minute", "The most requests"] };
const NOTES_MOST = 20, OFFS_MOST = 60;
const readMenu = (text) => {
  const menu = shaped(structuredClone(MENU), parse(text, {}));
  if (!Object.hasOwn(MENU_EVERY, menu.every)) menu.every = MENU.every;
  // before 2.58 they were a notification, or a card in the middle with a button
  menu.notes = menu.notes.filter((n) => n && typeof n === "object").map((n) => ({ show: n.how === "card" ? 60 : 15, pin: false, place: "", tint: "", ...n, how: "toast" }));
  return menu;
};
let menuHeld = null, menuAt = 0;

async function menuNow(db) {
  if (!menuHeld || Math.abs(Date.now() - menuAt) > 15000) {
    const row = await db.prepare("SELECT value FROM bot WHERE name = 'menu'").first();
    menuHeld = readMenu(row && row.value);
    menuAt = Date.now();
  }
  return menuHeld;
}

// two people can change it at the same time, so nothing is written over what somebody else just saved
async function changeMenu(db, change) {
  for (let turn = 0; turn < 8; turn++) {
    const row = await db.prepare("SELECT value FROM bot WHERE name = 'menu'").first(), menu = readMenu(row && row.value), back = change(menu), next = JSON.stringify(menu);
    const { meta } = await (row ? db.prepare("UPDATE bot SET value = ?1 WHERE name = 'menu' AND value = ?2").bind(next, row.value) : db.prepare("INSERT OR IGNORE INTO bot (name, value) VALUES ('menu', ?)").bind(next)).run();
    if (meta.changes > 0) {
      menuHeld = null;
      return back ?? menu;
    }
  }
  throw trouble("Somebody else changed it at the same time. Try again.");
}

const offNow = (off, now, version) => (off.until === 0 || off.until > now) && (!off.below || (!!version && older(version, off.below)));
const noteOn = (note, now) => note.on === true && (note.until === 0 || note.until > now);

// what a running script gets to know. have: the messages it showed already
async function menuFor(db, ask, notes = true) {
  // scripts from before 2.54 don't say what they've shown, so they don't get any
  const menu = await menuNow(db), now = Math.floor(Date.now() / 1000), version = readVersion(ask.version), have = typeof ask.have === "string" ? ask.have.split(",") : null;
  const fresh_ = !notes || !have ? [] : menu.notes.filter((n) => noteOn(n, now) && !have.includes(n.id) && (!n.below || (!!version && older(version, n.below)))).slice(0, 5);
  const day = fresh_.length > 0 ? dayIn(await homeZone(db), now) : 0;
  if (fresh_.length > 0) await quietly(() => db.prepare("INSERT INTO uses (day, what, n) SELECT ?1, 'n' || value, 1 FROM json_each(?2) WHERE true ON CONFLICT (day, what) DO UPDATE SET n = n + 1").bind(day, JSON.stringify(fresh_.map((n) => n.id))).run());
  return {
    offs: Object.entries(menu.offs).filter(([, off]) => offNow(off, now, version)).map(([name, off]) => [name, off.why]),
    ...(fresh_.length > 0 ? { notes: fresh_.map(({ id, title, text, kind, how, show, pin, place, tint }) => ({ id, title, text, kind, how, show, pin, place, tint })) } : {}),
  };
}

async function reached(db) {
  const { results } = await db.prepare("SELECT substr(what, 2) AS id, SUM(n) AS n FROM uses WHERE substr(what, 1, 1) = 'n' GROUP BY what").all();
  return Object.fromEntries(results.map((r) => [r.id, r.n]));
}

// in-game announcements are plain text, so nothing of Discord's way to write stays in there
const unwritten = (text) => String(text || "").replace(/<a?:\w+:\d+>|:[a-z]\w{1,31}:/gi, "").replace(/<[@#][!&]?\d+>/g, "").replace(/<t:(\d+)(:\w)?>/g, (all, at) => new Date(Number(at) * 1000).toISOString().slice(0, 16).replace("T", " ") + " UTC").replace(/\[([^\]\n]+)\]\([^)\s]+\)/g, "$1").replace(/^(#{1,3}|-#|>) /gm, "").replace(/```\w*\n?|\*\*|__|~~|`/g, "").replace(/[ \t]{2,}/g, " ").split("\n").map((line) => line.trim()).join("\n").replace(/\n{3,}/g, "\n\n").trim();

const newId = (most = 6) => Array.from(crypto.getRandomValues(new Uint8Array(most)), (b) => LETTERS[b % LETTERS.length]).join("").toLowerCase();

// "45", "45s", "2m", "1:30" or "1m 30s", never shorter than 5 seconds or longer than 5 minutes
function readShow(value) {
  const said = String(value ?? "").trim().toLowerCase().replace(/,(?=\d)/g, "."), clock = /^(\d{1,3}):(\d{2})$/.exec(said);
  if (!said) return 0;
  let n = clock ? Number(clock[1]) * 60 + Number(clock[2]) : /^\d+(\.\d+)?$/.test(said) ? Number(said) : 0;
  if (!n && /^(\d+(\.\d+)?\s*(s|secs?|seconds?|m|mins?|minutes?)[\s,]*)+$/.test(said)) for (const [, many, unit] of said.matchAll(/(\d+(?:\.\d+)?)\s*([a-z]+)/g)) n += Number(many) * (unit[0] === "m" ? 60 : 1);
  if (!n) throw trouble("It can be on screen from 5 seconds to 5 minutes. Type it like 15, 45s or 2m.");
  return Math.round(Math.min(SHOW_MOST, Math.max(SHOW_LEAST, n)));
}
function sayShow(n) {
  const minutes = Math.floor(n / 60), seconds = n % 60;
  return [minutes > 0 && `${minutes} ${minutes === 1 ? "minute" : "minutes"}`, seconds > 0 && `${seconds} seconds`].filter(Boolean).join(" ");
}

function noteFrom(values, old = {}, start = LOOK.game) {
  const title = label(values.title, 80), text = unwritten(values.text).slice(0, 400), show = readShow(values.show);
  if (!title && !text) throw trouble("Write a title or a text first.");
  const below = readVersion(values.below);
  if ((values.below || "").trim() && !below) throw trouble("A version needs a number in it, like 1.5.");
  return { id: newId(), kind: "info", how: "toast", ...start, who: "", at: 0, until: 0, on: false, post: "", made: Math.floor(Date.now() / 1000), ...old, ...(show > 0 ? { show } : {}), title, text, below };
}

const keepNote = (db, note) => changeMenu(db, (menu) => {
  const now = Math.floor(Date.now() / 1000), rest = menu.notes.filter((n) => n.id !== note.id && (n.on ? n.until === 0 || n.until > now - 7 * DAY : n.made > now - DAY));
  menu.notes = [note, ...rest].sort((a, b) => (b.at || b.made) - (a.at || a.made)).slice(0, NOTES_MOST);
  return note;
});
// how long it's handed out. On a busy server scripts ask less often, so "right now" waits until all of them did
async function noteUntil(db, lasts) {
  const row = lasts > 0 && (await db.prepare("SELECT wait FROM pace WHERE id = 3").first());
  return lasts > 0 ? Math.floor(Date.now() / 1000) + Math.max(lasts, Math.ceil(((row && row.wait) || 0) * 1.5)) : 0;
}
async function startNote(db, note, who) {
  return keepNote(db, { ...note, id: note.on ? newId() : note.id, on: true, at: Math.floor(Date.now() / 1000), until: await noteUntil(db, note.lasts), who: String(who) });
}
const dropNote = (db, id) => changeMenu(db, (menu) => {
  menu.notes = menu.notes.filter((n) => n.id !== id);
});

// an announcement in Discord can pop up in the game too
async function postInMenu(db, bot, row, who) {
  const kind = { down: "bad", back: "good", update: "good", soon: "warn" }[row.body.kind] || "info", old = row.body.menuId && (await menuNow(db)).notes.find((n) => n.id === row.body.menuId);
  const note = noteFrom({ title: unwritten(row.body.title), text: row.body.text }, old || { lasts: 21600, kind, post: row.id }, bot.look.game);
  return old ? keepNote(db, note) : startNote(db, note, who);
}

const calledNote = (note) => clean(note.title || note.text, 80);
const lasting = (note) => `On screen for **${sayShow(note.show)}**${note.pin ? ", pinned" : ", people can close it"}`;
const until_ = (note, now) => (noteOn(note, now) ? (note.until ? `until <t:${note.until}:t>` : "until you take it down") : `ended <t:${note.until}:R>`);
const noteEntry = (did, note) => ({ spot: "game", did, lines: [note.title && note.text && clean(note.text, 200), lasting(note)] });

async function notes({ db, bot, draw, tell, me, chief }, key, values) {
  const { card, button, face } = draw, [what, id = "", arg = ""] = key.split(":"), now = Math.floor(Date.now() / 1000), go = (words, spot, to, style) => button(words, spot, "mn|nyx|" + to, style);
  const menu = await menuNow(db);
  if (bot.look.game.who === "admins" && !chief) throw trouble("Only admins of this Discord server can send in-game announcements.");
  if (what === "list" || what === "") {
    const all = menu.notes.filter((n) => n.on), seen = await reached(db);
    bot.list = { key: "mn|nyx|open", rows: all.slice(0, 25).map((n) => ({ id: n.id, name: n.title || n.text, text: n.title ? n.text : "", side: until_(n, now), n: `${big(seen[n.id] || 0)} saw it`, live: noteOn(n, now) })) };
    return card("game", "In-game announcements", [
      "A pop-up on the screen of everyone who's using your script. It doesn't stop them from playing, and nobody has to press anything.",
      all.slice(0, 10).map((n) => `${noteOn(n, now) ? face("online") : face("offline")} **${calledNote(n)}** ${until_(n, now)}, reached ${big(seen[n.id] || 0)}`).join("\n") || "Nothing yet. Write one, look at it, then send it.",
      `-# Running scripts hear about it ${await howSoon(db)}. They need **PlayerLog** with **Online** or **Analytics**.`,
    ], [
      all.length > 0 ? [{ type: 3, custom_id: "mn|nyx|open", placeholder: "Open one", options: all.slice(0, 25).map((n) => ({ label: (n.title || n.text).replace(/\s+/g, " ").slice(0, 100), value: n.id, description: noteOn(n, now) ? "Going out now" : "Over" })) }] : [],
      [go("Write one", "new", "form:new", 3), button("Discord ones", "post", "post|nyx|list"), button("Features", "off", "sw|nyx|list"), button("Panel", "list", "panel")],
    ]);
  }
  let note = what === "write" && id === "new" ? null : menu.notes.find((n) => n.id === ((what === "open" && (values.list || [])[0]) || id)), said = "";
  if (what === "write") {
    // /announce game can say how long and if it's pinned before the form opens
    const [, , , show, pin] = key.split(":"), first = { ...bot.look.game, ...(Number(show) >= SHOW_LEAST && Number(show) <= SHOW_MOST ? { show: Number(show) } : {}), ...(pin === "yes" || pin === "no" ? { pin: pin === "yes" } : {}) };
    note = await keepNote(db, noteFrom(values, note || {}, first));
    if (note.on) said = "Changed. Who saw it already doesn't see it again.";
  }
  if (!note) throw trouble("This announcement is gone. Write a new one.");
  const live = noteOn(note, now), pick = (values.list || [])[0], side = what === "look" || what === "place" || what === "tint";
  if (what === "kind" && Object.hasOwn(NOTE_KINDS, pick)) note = await keepNote(db, { ...note, kind: pick });
  else if (what === "show" && Object.hasOwn(NOTE_SHOWS, pick)) note = await keepNote(db, { ...note, show: Number(pick) });
  else if (what === "pin" && Object.hasOwn(NOTE_PINS, pick)) note = await keepNote(db, { ...note, pin: pick === "yes" });
  else if (what === "place" && Object.hasOwn(NOTE_PLACES, pick)) note = await keepNote(db, { ...note, place: pick === "own" ? "" : pick });
  else if (what === "tint" && Object.hasOwn(NOTE_TINTS, pick)) note = await keepNote(db, { ...note, tint: pick === "theme" ? "" : pick });
  else if (what === "time" && Object.hasOwn(NOTE_FOR, pick)) note = await keepNote(db, { ...note, lasts: Number(pick), ...(live ? { until: await noteUntil(db, Number(pick)) } : {}) });
  else if (what === "send") {
    note = await startNote(db, note, me);
    said = `It's on its way. Everyone who plays sees it ${await howSoon(db)}.`;
    tell(noteEntry(`sent the in-game announcement **${calledNote(note)}**`, note), "switch");
  } else if (what === "stop") {
    note = await keepNote(db, { ...note, until: now });
    said = "Nobody new sees it anymore.";
    tell({ spot: "game", did: `stopped the in-game announcement **${calledNote(note)}**`, lines: [] }, "switch");
  } else if (what === "gone") {
    await dropNote(db, note.id);
    return card("ok", "Deleted", ["It's gone."], [[go("Write one", "new", "form:new", 3), go("All in-game ones", "list", "list")]], GREEN);
  }
  const on = noteOn(note, now), seen = note.on ? (await reached(db))[note.id] || 0 : 0;
  bot.note = Object.fromEntries(["title", "text", "kind", "show", "pin", "place", "tint"].map((k) => [k, note[k]]));
  const menu_ = (to, placeholder, from, chosen) => [{ type: 3, custom_id: `mn|nyx|${to}:${note.id}`, placeholder, options: Object.entries(from).sort(([a], [b]) => (to === "time" ? (Number(a) || 1e9) - (Number(b) || 1e9) : 0)).map(([value, about]) => ({ value, label: [about].flat()[0], ...(Array.isArray(about) && about[1] ? { description: about[1] } : {}), default: value === String(chosen) })) }];
  const shows = { ...(Object.hasOwn(NOTE_SHOWS, note.show) ? {} : { [note.show]: sayShow(note.show) }), ...NOTE_SHOWS };
  return card("game", "In-game announcement", [
    [`${face(NOTE_KINDS[note.kind][1])} **${clean(note.title, 80) || NOTE_KINDS[note.kind][0]}**`, note.text && clean(note.text, 400)].filter(Boolean).join("\n"),
    [`${face("time")} ${lasting(note)}${note.place ? ", " + NOTE_PLACES[note.place][0].toLowerCase() : ""}`, note.below && `Only in versions older than **${clean(note.below)}**`,
      on ? `${face("online")} Going out now${note.until ? `, until <t:${note.until}:f>` : ", until you take it down"}. **${big(seen)}** ${seen === 1 ? "person has" : "people have"} seen it.` : note.on ? `${face("offline")} It's over. ${big(seen)} ${seen === 1 ? "person" : "people"} saw it.` : "-# This is what it says. Nobody sees it yet.", said && `${face("ok")} ${said}`].filter(Boolean).join("\n"),
  ], side ? [
    menu_("place", "Where it pops up", NOTE_PLACES, note.place || "own"), menu_("tint", "Its colors", NOTE_TINTS, note.tint || "theme"), [go("Back", "ok", "open:" + note.id, 1), go("All in-game ones", "list", "list")],
  ] : [
    menu_("kind", "What it's about", Object.fromEntries(Object.entries(NOTE_KINDS).map(([k, v]) => [k, [v[0], v[2]]])), note.kind),
    menu_("show", "How long it's on screen", Object.fromEntries(Object.entries(shows).map(([n, name]) => [n, "On screen for " + name])), note.show), menu_("pin", "Can people close it?", NOTE_PINS, note.pin ? "yes" : "no"), menu_("time", "Who sees it", NOTE_FOR, note.lasts),
    [on ? go("Stop it", "off", "stop:" + note.id, 4) : go(note.on ? "Send it again" : "Send it", "rocket", "send:" + note.id, 3), go("Change it", "note", "form:" + note.id), go("Place and colors", "star", "look:" + note.id), go(note.on ? "Delete it" : "Throw it away", "trash", "gone:" + note.id), go("All in-game ones", "list", "list")],
  ], { good: GREEN, bad: RED }[note.kind] || EMBER);
}

function noteForm(note, first = "", start = LOOK.game) {
  const n = note || {}, [show] = first.split(":");
  return form("mn|nyx|write:" + (n.id || "new" + (first ? "::" + first : "")), "In-game announcement", [
    { id: "title", label: "Title", most: 80, start: n.title, hint: "Update in 10 minutes" }, { id: "text", label: "Text", about: "Plain words, they pop up on people's screens", most: 400, long: true, start: n.text },
    { id: "show", label: "How long it's on screen", about: "From 5 seconds to 5 minutes, like 15, 45s or 2m", most: 20, start: sayShow(n.show || Number(show) || start.show) },
    { id: "below", label: "Only for versions older than", about: "Like 1.5. Empty is for everyone", most: 24, start: n.below },
  ]);
}

// ---- features that are switched off for everyone ----
async function featureNames(db) {
  const { results } = await db.prepare("SELECT substr(what, 2) AS name, SUM(n) AS n FROM uses WHERE day > ? AND substr(what, 1, 1) IN ('f', 'o') GROUP BY name ORDER BY n DESC LIMIT 600").bind(dayIn(await homeZone(db), Math.floor(Date.now() / 1000)) - 60).all();
  const parts = new Map();
  for (const { name, n } of results) if (name.includes(": ")) parts.set(name.slice(0, name.indexOf(": ")), (parts.get(name.slice(0, name.indexOf(": "))) || 0) + n);
  return { all: results, parts: [...parts].map(([name, n]) => ({ name, n })) };
}

async function switchOff(db, bot, { names, why = "", lasts = 0, below = "", by = "" }) {
  const now = Math.floor(Date.now() / 1000), menu = await changeMenu(db, (m) => {
    for (const [name, off] of Object.entries(m.offs)) if (off.until > 0 && off.until <= now) delete m.offs[name];
    for (const name of names) m.offs[name] = { why: label(why, 120), at: now, until: lasts > 0 ? now + lasts : 0, below, by: String(by) };
    if (Object.keys(m.offs).length > OFFS_MOST) throw trouble(`At most ${OFFS_MOST} features can be off at a time. Switch some on again first.`);
  });
  bot.menu = menu;
  return menu;
}
async function switchOn(db, bot, names) {
  bot.menu = await changeMenu(db, (m) => {
    for (const name of names) delete m.offs[name];
  });
  return bot.menu;
}
const offEntry = (names, off, { why, until, below }) => ({
  spot: off ? "off" : "on", color: off ? RED : GREEN, did: `switched ${names.map((n) => `**${clean(n, 60)}**`).join(", ")} ${off ? "off for everyone" : "on again"}`,
  lines: [why && `They see: ${clean(why)}`, until > 0 && `Until <t:${until}:f>`, below && `Only in versions older than ${clean(below)}`],
});
const readOff = (values) => {
  const below = readVersion(values.below), lasts = (values.time || "").trim() ? seconds(values.time) : 0;
  if ((values.below || "").trim() && !below) throw trouble("A version needs a number in it, like 1.5.");
  return { why: label(values.why, 120), lasts, below };
};

function offForm(menu, name) {
  const off = menu.offs[name] || {}, left = off.until > 0 ? sayTime(Math.max(60, off.until - Math.floor(Date.now() / 1000))) : "";
  return form("sw|nyx|write:" + (name || ""), name ? "Switched off" : "Switch something off", [
    ...(name ? [] : [{ id: "name", label: "Which one", about: "Like Visuals: Fullbright, or a whole section or tab like Visuals", must: true, most: 60 }]),
    { id: "why", label: "What players see", about: "Empty says it's switched off for now", most: 120, start: off.why, hint: "Broken after the game's update" },
    { id: "time", label: "How long", about: "Like 2h or 3d. Empty is until you switch it on", most: 40, start: left && readTime(left) ? left : "" }, { id: "below", label: "Only in versions older than", about: "Like 1.5, so your fixed version isn't locked", most: 24, start: off.below },
  ]);
}

async function switches({ db, bot, draw, tell, me }, key, values) {
  const { card, button, face } = draw, at = key.indexOf(":"), what = at < 0 ? key : key.slice(0, at), arg = at < 0 ? "" : key.slice(at + 1), now = Math.floor(Date.now() / 1000), go = (words, spot, to, style) => button(words, spot, "sw|nyx|" + to, style);
  let menu = await menuNow(db), said = "", name = what === "open" || what === "take" ? (values.list || [])[0] : arg;
  const off = async (which, more) => {
    menu = await switchOff(db, bot, { names: [which], ...more, by: me });
    tell(offEntry([which], true, menu.offs[which]), "switch");
    said = `It's locked for everyone ${await howSoon(db)}.`;
  };
  if (what === "off") {
    name = label(values.feature, 60);
    if (!name) throw trouble("Say which feature.");
    await off(name, readOff(values));
  } else if (what === "write") {
    name = arg || label(values.name, 60);
    if (!name) throw trouble("Say which feature.");
    await off(name, readOff(values));
  } else if (what === "take" && name) await off(name, {});
  else if (what === "on") {
    name = arg || label(values.feature, 60);
    const real = Object.keys(menu.offs).find((n) => n.toLowerCase() === name.toLowerCase());
    if (!real) throw trouble("This one isn't switched off.");
    menu = await switchOn(db, bot, [real]);
    tell(offEntry([real], false, {}), "switch");
    return card("on", "Works again", [`**${clean(real, 60)}** is unlocked for everyone ${await howSoon(db)}.`], [[go("Switched off", "list", "list"), button("Panel", "list", "panel")]], GREEN);
  }
  if (["off", "write", "take", "open"].includes(what)) {
    const mine = menu.offs[name];
    if (!mine) throw trouble("This one isn't switched off.");
    return card("off", clean(name, 60), [
      [`${face("bell")} Players see: ${clean(mine.why) || "It's switched off for now."}`, `${face("time")} ${mine.until > 0 ? `Until <t:${mine.until}:f>` : "Until you switch it on"}`, mine.below && `${face("rocket")} Only in versions older than **${clean(mine.below)}**`, `${face("player")} Since <t:${mine.at}:R>${/^\d+$/.test(mine.by) ? `, by <@${mine.by}>` : ""}`].filter(Boolean).join("\n"),
      said && `${face("ok")} ${said}`,
    ], [[go("Switch it on again", "on", "on:" + name, 3), go("Reason and time", "note", "form:" + name), go("All of them", "list", "list")]], RED);
  }
  const offs = Object.entries(menu.offs).filter(([, o]) => offNow(o, now, "0") || o.below);
  bot.list = { key: "sw|nyx|open", rows: offs.slice(0, 25).map(([name, o]) => ({ id: name, name, text: o.why || "It's switched off for now", side: o.until > 0 ? `until <t:${o.until}:f>` : "until you switch it on", n: o.below ? `before version ${o.below}` : "", live: false })) };
  const { all, parts } = await featureNames(db), left = all.filter((f) => !Object.hasOwn(menu.offs, f.name)).slice(0, 25), whole = parts.filter((p) => !Object.hasOwn(menu.offs, p.name)).slice(0, 25);
  const pickOne = (to, placeholder, from, about) => [{ type: 3, custom_id: "sw|nyx|" + to, placeholder, options: from.map((f) => ({ label: f.name.slice(0, 100), value: f.name, description: about(f) })) }];
  return card("off", "Features", [
    offs.length > 0 ? `**Switched off right now**\n${offs.map(([n, o]) => `${face("off")} **${clean(n, 60)}** ${o.until > 0 ? `until <t:${o.until}:f>` : "until you switch it on"}${o.below ? `, before version ${clean(o.below)}` : ""}${o.why ? `\n-# ${clean(o.why)}` : ""}`).join("\n")}`.slice(0, 3000) : "Everything works. When a game update breaks something, switch it off here, and nobody has to get a new version of your script.",
    all.length === 0 && "-# Once people use your script with **Analytics**, you can pick from a list here. Until then, press **Type a name**.",
  ], [
    ...(offs.length > 0 ? [[{ type: 3, custom_id: "sw|nyx|open", placeholder: "Open one that's off", options: offs.slice(0, 25).map(([n]) => ({ label: n.slice(0, 100), value: n })) }]] : []),
    ...(left.length > 0 ? [pickOne("take", "Switch a feature off", left, (f) => `Used ${big(f.n)} ${f.n === 1 ? "time" : "times"} in 60 days`)] : []),
    ...(whole.length > 0 ? [pickOne("take:part", "Switch a whole section off", whole, () => "Everything in it")] : []),
    [go("Type a name", "note", "form", 1), button("Messages", "bell", "mn|nyx|list"), button("Panel", "list", "panel")],
  ]);
}

// ---- what breaks in the script ----
const ERRORS = { on: true, least: 1, many: 10, trace: true, ping: "" };
const LEAST = { 1: ["From the first person on", "You hear about it right away"], 2: ["From 2 people on"], 3: ["From 3 people on"], 5: ["From 5 people on"], 10: ["From 10 people on"], 25: ["From 25 people on", "Only what hits many"] };
const AN_HOUR = { 3: ["At most 3 an hour"], 5: ["At most 5 an hour"], 10: ["At most 10 an hour"], 25: ["At most 25 an hour"], 100: ["All of them"] };
const ERRORS_KEPT = 300;
let brokeAt = 0;

// names of players and long numbers don't belong in there, and they would make a new one out of the same error
const unnamed = (text) => text.replace(/\[string "[^"\n]*"?\]?/g, "script").replace(/\b(of|in) (\w+) "[^"\n]*"?/g, "$1 $2").replace(/https?:\/\/\S+/g, "(link)").replace(/\d{6,}/g, "#");
const sums_ = (column, at) => `${column} = CASE WHEN length(${column}) < 3000 OR json_extract(${column}, ?${at}) IS NOT NULL THEN json_set(${column}, ?${at}, COALESCE(json_extract(${column}, ?${at}), 0) + ?2) ELSE ${column} END`;
const spotIn = (name) => `$."${name.replace(/["\\]/g, "").slice(0, 40) || "?"}"`;

async function broke(db, who, ask) {
  const now = Math.floor(Date.now() / 1000), version = readVersion(ask.version), about = ask.about && typeof ask.about === "object" ? ask.about : {};
  const own = await db.prepare("SELECT value FROM bot WHERE name = 'errors'").first();
  if (!shaped(ERRORS, parse(own && own.value, {})).on) return;
  for (const e of ask.errors.filter((x) => x && typeof x === "object").slice(0, 4)) {
    const place = unnamed(label(e.at, 80)) || "Somewhere", what = label(e.what, 60), text = unnamed(label(e.text, 240)), more = typeof e.more === "string" ? unnamed(e.more).split("\n").map((line) => label(line, 160)).filter(Boolean).slice(0, 8).join("\n").slice(0, 600) : "";
    if (!text) continue;
    const id = (await hash(`${(what || place).toLowerCase()}|${text.replace(/\d+/g, "#")}`)).slice(0, 16);
    let row = await db.prepare("SELECT state, hits, fixed, closed FROM errors WHERE id = ?").bind(id).first();
    if (row && row.state === 1) continue;
    if (row && row.state === 2) {
      // it was fixed. Only a newer version, or a day later when versions aren't known, says it's back
      if (row.fixed && version ? !older(row.fixed, version) : now - row.closed < DAY) continue;
      await db.batch([db.prepare("DELETE FROM hurt WHERE id = ?").bind(id), db.prepare("UPDATE errors SET state = 0, hits = 0, shown = 0, again = again + 1, message = '', first = ?2, vers = '{}', apps = '{}', games = '{}' WHERE id = ?1").bind(id, now)]);
      row = { state: 0, hits: 0 };
    }
    // a big script doesn't have to count everyone
    const each = row && row.hits >= 500 ? 10 : 1;
    if (each > 1 && Math.random() > 1 / each) continue;
    if (!row) {
      const { meta } = await db.prepare("INSERT INTO errors (id, place, what, text, more, first, last, hits, state, vers, apps, games, channel, message, shown, told, posted, again, fixed, closed) SELECT ?1, ?2, ?3, ?4, ?5, ?6, ?6, 0, 0, '{}', '{}', '{}', '', '', 0, 0, 0, 0, '', 0 WHERE (SELECT COUNT(*) FROM errors) < ?7 ON CONFLICT (id) DO NOTHING").bind(id, place, what, text, more, now, ERRORS_KEPT).run();
      if (meta.changes === 0 && !(await db.prepare("SELECT 1 AS n FROM errors WHERE id = ?").bind(id).first())) continue;
    }
    const first = await db.prepare("INSERT OR IGNORE INTO hurt (id, user, at) VALUES (?, ?, ?)").bind(id, who.user, now).run();
    if (first.meta.changes === 0) continue;
    await db.prepare(`UPDATE errors SET hits = hits + ?2, last = ?3, text = ?4, more = ?5, ${sums_("vers", 6)}, ${sums_("apps", 7)}, ${sums_("games", 8)} WHERE id = ?1`).bind(id, each, now, text, more, spotIn(version || "No version"), spotIn(label(about.app, 40)), spotIn(label(about.game, 40))).run();
    brokeAt = Date.now();
  }
}

const errorsTo = (bot) => (bot.place ? bot.place.errors || bot.place.log : null);
const countsOf = (text, most = 5) => Object.entries(parse(text, {})).filter(([name, n]) => name !== "?" && n > 0).sort((a, b) => b[1] - a[1]).slice(0, most);
const boxed = (text, most) => "```\n" + text.replaceAll("```", "'''").slice(0, most) + "\n```";
const ERROR_STATES = ["open", "ignored", "fixed"];

function errorCard(bot, row, { full = false, said = "" } = {}) {
  const draw = drawing(bot), { card, face, button, named } = draw, go = (words, spot, to, style) => button(words, spot, `err|nyx|${to}:${row.id}`, style), off = row.what && Object.hasOwn(bot.menu.offs, row.what);
  const list = (column, how) => countsOf(row[column]).map(([name, n]) => `${how(name)} (${big(n)})`).join(", ");
  const vers = list("vers", (name) => clean(name)), apps = list("apps", (name) => named(name)), games = full && list("games", (name) => clean(name, 40));
  const title = row.state === 2 ? "Fixed" : row.state === 1 ? "Ignored" : row.again > 0 ? "It's back" : "Something broke";
  return card(row.state === 2 ? "ok" : row.state === 1 ? "off" : "warn", title, [
    `**${clean(row.what || row.place, 80)}**\n${boxed(row.text, 300)}`,
    [
      `${face("player")} **${big(row.hits)}** ${row.hits === 1 ? "person" : "people"}, first <t:${row.first}:R>${row.last - row.first > 120 ? `, last <t:${row.last}:R>` : ""}`,
      vers && `${face("rocket")} **Versions:** ${vers}`, apps && `${face("server")} **Executors:** ${apps}`, games && `${face("star")} **Games:** ${games}`,
      off && `${face("off")} This feature is switched off for everyone.`, row.state === 2 && row.fixed && `${face("ok")} Fixed after version ${clean(row.fixed)}. You hear about it if a newer one has it too.`,
    ].filter(Boolean).join("\n"),
    full && bot.errors.trace && row.more && `**Where in the script**\n${boxed(row.more, 700)}`,
    said && `${face("ok")} ${said}`,
  ], [[
    row.state === 0 ? go("It's fixed", "ok", "fix", 3) : go("Open again", "on", "open"), row.state === 0 && go("Ignore it", "off", "hush"),
    row.what && (off ? go("Switch it on again", "on", "on") : go("Switch it off", "off", "off", 4)), full ? button("All errors", "list", "err|nyx|list") : go("More", "search", "see"),
  ]], row.state === 2 ? GREEN : row.state === 1 ? EMBER : RED);
}

const oneError = async (db, id) => {
  const row = await db.prepare("SELECT * FROM errors WHERE id = ?").bind(id).first();
  if (!row) throw trouble("This error is gone. They're deleted 30 days after they happened last.");
  return row;
};

// changes what's in the channel already
async function sayError(db, bot, token, row) {
  if (!row.message || !row.channel) return;
  const { ok, status } = await discord(token, "PATCH", `/channels/${row.channel}/messages/${row.message}`, { ...errorCard(bot, row), flags: 32768 });
  if (ok || status === 404) await db.prepare("UPDATE errors SET shown = hits, told = ?2, message = CASE WHEN ?3 THEN '-' ELSE message END WHERE id = ?1").bind(row.id, Math.floor(Date.now() / 1000), status === 404 ? 1 : 0).run();
}

// new ones get a message, and the number in the old ones stays right
async function tellErrors(db, secret) {
  const some = await db.prepare("SELECT 1 AS n FROM errors WHERE state = 0 AND shown < hits LIMIT 1").first(), now = Math.floor(Date.now() / 1000);
  if (!some) return;
  const bot = await loadBot(db), own = bot.errors, channel = errorsTo(bot);
  if (!bot.app || !channel || !own.on || !(await claim(db, 18, now, 15))) return;
  const [fresh_, grown, hour] = (await db.batch([
    db.prepare("SELECT * FROM errors WHERE state = 0 AND message = '' AND hits >= ? ORDER BY hits DESC, first LIMIT 6").bind(own.least),
    db.prepare("SELECT * FROM errors WHERE state = 0 AND message NOT IN ('', '-') AND shown < hits AND told < ? ORDER BY told LIMIT 5").bind(now - 300),
    db.prepare("SELECT COUNT(*) AS n FROM errors WHERE posted > ?").bind(now - 3600),
  ])).map((r) => r.results), token = await unseal(bot.rows.token, secret), path = `/channels/${channel}/messages`;
  let room = own.many - hour[0].n;
  for (const row of fresh_) {
    if (room-- <= 0) {
      const { n } = await db.prepare("SELECT COUNT(*) AS n FROM errors WHERE state = 0 AND message = '' AND hits >= ?").bind(own.least).first();
      if (await claim(db, 19, now, 3600)) await discord(token, "POST", path, { ...drawing(bot).card("warn", "More broke than fits here", [`${n === 1 ? "One more error is" : `${n} more errors are`} in the list. Type **/errors** to see ${n === 1 ? "it" : "them"}.`], [[drawing(bot).button("All errors", "list", "err|nyx|list")]], RED), flags: 32768 });
      break;
    }
    const ping = /^\d+$/.test(own.ping) ? own.ping : "", body = errorCard(bot, row), back = await discord(token, "POST", path, { flags: 32768, allowed_mentions: { parse: [], ...(ping ? { roles: [ping] } : {}) }, components: [...(ping ? [{ type: 10, content: `<@&${ping}>` }] : []), ...body.components] });
    if (!back.ok) break;
    await db.prepare("UPDATE errors SET channel = ?2, message = ?3, shown = ?4, told = ?5, posted = ?5 WHERE id = ?1").bind(row.id, channel, String(back.data.id), row.hits, now).run();
  }
  for (const row of grown) await sayError(db, bot, token, row);
}

async function setError(db, id, state) {
  const row = await oneError(db, id), now = Math.floor(Date.now() / 1000), newest = countsOf(row.vers, 50).map(([name]) => readVersion(name)).filter(Boolean).reduce((a, b) => (!a || older(a, b) ? b : a), "");
  await db.prepare("UPDATE errors SET state = ?2, fixed = ?3, closed = ?4 WHERE id = ?1").bind(id, state, state === 2 ? newest : "", now).run();
  return oneError(db, id);
}

const listErrors = async (db, state) => (await db.prepare(`SELECT * FROM errors ${state === undefined ? "" : "WHERE state = ? "}ORDER BY state = 0 DESC, last DESC LIMIT 100`).bind(...(state === undefined ? [] : [state])).all()).results;

async function brokenOnes({ db, bot, secret, draw, later, tell, me }, key, values) {
  const { card, button, face } = draw, [what, arg = ""] = key.split(":"), id = what === "pick" ? (values.list || [])[0] : arg;
  if (what === "list" || !id) {
    const state = Math.max(0, ERROR_STATES.indexOf(arg)), rows = await listErrors(db, state), counts = Object.fromEntries((await db.prepare("SELECT state, COUNT(*) AS n FROM errors GROUP BY state").all()).results.map((r) => [r.state, r.n])), some = rows.slice(0, 12);
    bot.list = { key: "err|nyx|pick", rows: rows.slice(0, 25).map((r) => ({ id: r.id, name: r.what || r.place, text: r.text, side: `<t:${r.last}:R>`, n: `${big(r.hits)} ${r.hits === 1 ? "person" : "people"}`, live: r.state === 0, back: r.state === 0 && r.again > 0 })) };
    const empty = state > 0 ? "None." : bot.errors.on ? "Nothing broke. Errors show up here when **Analytics** or **Errors** is on in your script's **PlayerLog**." : "This is turned off. You can turn it on under **/settings**, **Errors**.";
    return card("warn", "Errors", [some.map((r) => `${r.state === 0 && r.again > 0 ? face("refresh") + " " : ""}**${clean(r.what || r.place, 60)}** ${big(r.hits)} ${r.hits === 1 ? "person" : "people"}, <t:${r.last}:R>\n${clean(r.text, 110)}`).join("\n\n").slice(0, 3000) || empty, rows.length > some.length && `-# And ${rows.length - some.length} more.`], [
      rows.length > 0 ? [{ type: 3, custom_id: "err|nyx|pick", placeholder: "Open one", options: rows.slice(0, 25).map((r) => ({ label: (r.what || r.place).slice(0, 100), value: r.id, description: r.text.slice(0, 100) })) }] : [],
      [...ERROR_STATES.map((name, i) => button(`${["Open", "Ignored", "Fixed"][i]} (${counts[i] || 0})`, ["warn", "off", "ok"][i], "err|nyx|list:" + name, i === state ? 1 : 2)), button("Panel", "list", "panel")],
    ]);
  }
  let row = await oneError(db, id), said = "";
  const again_ = () => later(async () => quietly(async () => sayError(db, await loadBot(db), await unseal(bot.rows.token, secret), await oneError(db, id))));
  if (what === "fix" || what === "hush" || what === "open") {
    row = await setError(db, id, { fix: 2, hush: 1, open: 0 }[what]);
    said = { fix: "You hear about it if it comes back.", hush: "You don't hear about it anymore.", open: "It's open again." }[what];
    tell({ spot: "warn", did: `${{ fix: "marked an error as fixed", hush: "ignored an error", open: "opened an error again" }[what]} in **${clean(row.what || row.place, 60)}**`, lines: [] }, "errors");
    again_();
  } else if ((what === "off" || what === "on") && row.what) {
    if (what === "off") await switchOff(db, bot, { names: [row.what], by: me });
    else await switchOn(db, bot, [row.what]);
    said = what === "off" ? `It's locked for everyone ${await howSoon(db)}, until you switch it on again.` : `It works again for everyone ${await howSoon(db)}.`;
    tell(offEntry([row.what], what === "off", {}), "switch");
    again_();
  }
  return errorCard(bot, row, { full: true, said });
}

// ---- customers: whoever has a key gets a role by themselves ----
const CLUB = { on: true, role: "", ends: "take", dm: true, among: [], more: "" };
const CLUB_ENDS = { take: ["The role goes away", "Once the key ended, is off or was deleted"], keep: ["They keep the role", "Also after the key ended"] };
const CLUB_TRIES = 5;
const REDEEM = [{ id: "key", label: "Your key", about: "The one you use in the script", must: true, most: 200 }];
const redeemForm = () => form("club|nyx|redeem", "Redeem a key", REDEEM);

const clubRole = (bot) => bot.club.role || (bot.place && bot.built.guild === bot.place.guild && bot.built.ids["@customer"]) || "";
const clubAt = (bot) => {
  const all = plugged(bot), some = bot.club.among.filter((id) => all.includes(id));
  return some.length > 0 ? some : all;
};
// a key is only kept scrambled here, to see if another account uses it
const clubSpot = async (service, id, key) => (service === "nyx" ? "nyx|" + id : hash("club|" + key));
const overBy = (k, now) => k.off === true || (Number.isFinite(k.until) && k.until > 0 && k.until <= now) || /^(expired|refunded|over|ended|revoked|banned|membership ended)$/i.test(k.left || "");

// one key by its own text. undefined: the service couldn't be asked
async function keyBy(ctx, id, key) {
  const { db, request, bot, secret } = ctx, now = Math.floor(Date.now() / 1000);
  if (id === "nyx") {
    const row = await db.prepare("SELECT hash, account, until, off FROM keys WHERE hash = ?").bind(await hash(tidy(key))).first();
    if (!row) return null;
    const shut = row.account && (await db.prepare("SELECT 1 AS n FROM blocks WHERE what = ? AND (until IS NULL OR until > ?)").bind("u" + row.account, now).first());
    return { id: row.hash, until: row.until, off: row.off === 1 || !!shut, left: "" };
  }
  if (!(await myTurn(db))) return undefined;
  try {
    const api = await opened(db, request, bot, secret, id, true), back = await (api.exact || api.get)(key);
    return back && back.title === key ? back : null;
  } catch (problem) {
    if (!problem.say) console.error(problem);
    return undefined;
  }
}

const giveRole = async (bot, secret, user, role, take) => discord(await unseal(bot.rows.token, secret), take ? "DELETE" : "PUT", `/guilds/${bot.place.guild}/members/${user}/roles/${role}`);
const NO_ROLE = (status) => (status === 404 ? "The role was deleted. Pick another one under /settings, Customers." : "The bot isn't allowed to give the role. In Discord, open Server Settings, Roles, and drag the bot's role above it.");

async function redeem(ctx, member, typed) {
  const { db, bot, secret, later } = ctx, draw = drawing(bot), { card, button, face } = draw, { user } = member, now = Math.floor(Date.now() / 1000), key = String(typed || "").trim(), role = clubRole(bot);
  const mine = await db.prepare("SELECT * FROM club WHERE user = ?").bind(user.id).first(), has = mine && mine.state === 1;
  const again = (words = "Redeem a key") => [[button(words, "key", "club|nyx|form", has ? 2 : 3)]], lasts = (until) => (until > 0 ? `until <t:${until}:f>` : "for as long as your key works");
  if (!bot.club.on) throw trouble("Redeeming keys is turned off here.");
  if (!key) return has ? card("ok", "You're a customer", [`You have <@&${mine.role}> ${lasts(mine.until)}.`], again("Use another key"), GREEN) : card("key", "Redeem a key", [`Type the key you use in the script${role ? `, and you get <@&${role}> right away` : ""}.`], again());
  if (!role) {
    later(() => alarm(bot, secret, "Somebody wants to redeem a key", "There's no role for customers yet. Pick one under /settings, Customers."));
    throw trouble("This isn't set up yet. The team knows about it now.");
  }
  if (mine && mine.tries >= CLUB_TRIES && now - mine.tried < 600) throw trouble("Too many wrong keys. Wait 10 minutes and try again.");
  const wrong = async (words) => {
    await db.prepare("INSERT INTO club (user, name, service, hash, key, role, until, made, seen, state, tries, tried) VALUES (?1, ?2, '', '', '', '', 0, ?3, ?3, 0, 1, ?3) ON CONFLICT (user) DO UPDATE SET tries = CASE WHEN ?3 - tried > 600 THEN 1 ELSE tries + 1 END, tried = ?3").bind(user.id, label(user.global_name || user.username || "", 40), now).run();
    throw trouble(words);
  };
  let found = null, service = "", away = "";
  for (const id of clubAt(bot)) {
    const k = await keyBy(ctx, id, key);
    if (k === undefined) away = SERVICES[id].name;
    else if (k && (!found || overBy(found, now))) [found, service] = [k, id];
    if (found && !overBy(found, now)) break;
  }
  if (!found && away) throw trouble(`${away} doesn't answer right now. Try again in a few minutes.`);
  if (!found) return wrong("This key doesn't exist. Copy it again, without spaces around it.");
  if (overBy(found, now)) return wrong(found.off ? "This key was turned off. Open a ticket if you think that's a mistake." : "This key has ended. You need a new one.");
  const spot = await clubSpot(service, found.id, key), taken = await db.prepare("SELECT user FROM club WHERE hash = ? AND state = 1 AND user <> ?").bind(spot, user.id).first();
  if (taken) return wrong("Another Discord account uses this key already. If that's yours too, ask the team to free it.");
  const back = await giveRole(bot, secret, user.id, role);
  if (!back.ok) {
    later(() => alarm(bot, secret, "A customer didn't get their role", NO_ROLE(back.status)));
    throw trouble("Your key works, but the bot couldn't give you the role. The team knows about it now.");
  }
  const until = Number.isFinite(found.until) && found.until > 0 ? found.until : 0;
  await db.prepare("INSERT OR REPLACE INTO club (user, name, service, hash, key, role, until, made, seen, state, tries, tried) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1, 0, 0)").bind(user.id, label(user.global_name || user.username || "", 40), service, spot, await seal(key, secret), role, until, has && mine.hash === spot ? mine.made : now, now).run();
  if (!has || mine.hash !== spot) later(() => logged(bot, secret, "club", `<@${user.id}>`, { spot: "gift", color: GREEN, did: "redeemed a key", lines: [fact(bot, draw, "key", "key", "Key", masked(bot, key) + (plugged(bot).length > 1 ? ` on ${SERVICES[service].name}` : "")), fact(bot, draw, "left", "time", "Left", until ? `Until <t:${until}:f>` : clean(found.left || "Lifetime"))] }));
  return card("ok", "You're a customer now", [`${face("gift")} You have <@&${role}> ${lasts(until)}.`, bot.club.more && smiled(bot, bot.club.more)], [], GREEN);
}

// looks at some of them every time, the ones that weren't looked at the longest first
async function clubCheck(db, secret) {
  const now = Math.floor(Date.now() / 1000), first = await db.prepare("SELECT 1 AS n FROM club WHERE state = 1 AND ((until > 0 AND until <= ?1) OR seen < ?2) LIMIT 1").bind(now, now - 3600).first();
  if (!first || !(await claim(db, 21, now, 50))) return;
  const bot = await loadBot(db);
  if (!bot.app || !bot.place || !bot.club.on || bot.club.ends === "keep") return;
  const { results } = await db.prepare("SELECT * FROM club WHERE state = 1 AND ((until > 0 AND until <= ?1) OR seen < ?2) ORDER BY until > 0 AND until <= ?1 DESC, seen LIMIT ?3").bind(now, now - 3600, gate ? 20 : 6).all();
  const seen = (row, at, tries = 0) => db.prepare("UPDATE club SET seen = ?2, tries = ?3 WHERE user = ?1").bind(row.user, at, tries).run();
  for (const row of results) {
    const key = row.key ? await quietly(() => unseal(row.key, secret), "") : "", known = plugged(bot).includes(row.service), k = key && known ? await keyBy({ db, request: null, bot, secret }, row.service, key) : undefined;
    // nobody loses a role because a service is down, or because it can't be asked anymore
    if (k === undefined) {
      await seen(row, now - 3000);
      continue;
    }
    if (k && !overBy(k, now)) {
      const role = clubRole(bot), other = role && role !== row.role && (await giveRole(bot, secret, row.user, role)).ok;
      if (other) await giveRole(bot, secret, row.user, row.role, true);
      await db.prepare("UPDATE club SET seen = ?2, tries = 0, until = ?3, role = ?4 WHERE user = ?1").bind(row.user, now, Number.isFinite(k.until) && k.until > 0 ? k.until : 0, other ? role : row.role).run();
      continue;
    }
    if (!k && row.tries < 2) {
      await seen(row, now - 3000, row.tries + 1);
      continue;
    }
    await endClub(db, bot, secret, row, !k ? "Their key was deleted" : k.off ? "Their key was turned off" : "Their key ended");
  }
}

async function endClub(db, bot, secret, row, why, by = "") {
  const back = await giveRole(bot, secret, row.user, row.role, true);
  if (!back.ok && back.status !== 404) {
    await db.prepare("UPDATE club SET seen = ? WHERE user = ?").bind(Math.floor(Date.now() / 1000), row.user).run();
    if (by) throw trouble(NO_ROLE(back.status));
    return;
  }
  await db.prepare("UPDATE club SET state = 2, seen = ?, tries = 0, key = '' WHERE user = ?").bind(Math.floor(Date.now() / 1000), row.user).run();
  await quietly(() => logged(bot, secret, "club", by, { spot: "off", color: RED, did: by ? `took the customer role from <@${row.user}>` : `<@${row.user}> isn't a customer anymore`, lines: [why && `${why}.`] }));
  const says = wording(bot, "ended", { server: clean(bot.built.name || "our server") });
  if (bot.club.dm && !by && says) await quietly(async () => {
    const token = await unseal(bot.rows.token, secret), box = await discord(token, "POST", "/users/@me/channels", { recipient_id: row.user });
    if (box.ok) await discord(token, "POST", `/channels/${box.data.id}/messages`, { ...drawing(bot).card(front(bot, "ended"), "Your key ended", [says]), flags: 32768 });
  });
}

async function customers({ db, bot, secret, draw, later, tell, me }, key, values) {
  const { card, button, face } = draw, [what, arg = ""] = key.split(":"), now = Math.floor(Date.now() / 1000), go = (words, spot, to, style) => button(words, spot, "cust|nyx|" + to, style), pick = [{ type: 5, custom_id: "cust|nyx|who", placeholder: "Look somebody up", min_values: 1, max_values: 1 }];
  if (what === "list") {
    const from = Math.max(0, Number(arg) || 0), [{ results: rows }, { results: [n] }] = await db.batch([db.prepare("SELECT * FROM club WHERE state = 1 ORDER BY made DESC LIMIT 11 OFFSET ?").bind(from), db.prepare("SELECT COUNT(*) AS n FROM club WHERE state = 1")]);
    bot.list = { key: "cust|nyx|who", rows: rows.slice(0, 10).map((r) => ({ id: r.user, name: r.name || `<@${r.user}>`, text: SERVICES[r.service] ? `Key from ${SERVICES[r.service].name}` : "", side: r.until > 0 ? `until <t:${r.until}:d>` : "without an end", n: `since <t:${r.made}:d>`, live: true })) };
    return card("gift", "Customers", [
      rows.slice(0, 10).map((r) => `<@${r.user}> ${r.until > 0 ? `until <t:${r.until}:d>` : "without an end"}, since <t:${r.made}:d>${plugged(bot).length > 1 ? `, ${SERVICES[r.service] ? SERVICES[r.service].name : ""}` : ""}`).join("\n") || `Nobody has redeemed a key yet. People type **/redeem** in your server${clubRole(bot) ? "" : ". Pick a role for them first, under **/settings**, **Customers**"}.`,
      n.n > 0 && `**${big(n.n)}** ${n.n === 1 ? "customer" : "customers"} in all`,
    ], [pick, [from > 0 && go("Back", "list", "list:" + Math.max(0, from - 10)), rows.length > 10 && go("More", "list", "list:" + (from + 10)), button("Panel", "list", "panel")]]);
  }
  const user = what === "who" ? (values.list || [])[0] : arg, row = /^\d{5,25}$/.test(user || "") ? await db.prepare("SELECT * FROM club WHERE user = ?").bind(user).first() : null;
  if (!row || row.state === 0) return card("search", "Not a customer", [`<@${user}> hasn't redeemed a key.`], [pick, [go("All customers", "list", "list")]]);
  if (what === "end" && row.state === 1) {
    await endClub(db, bot, secret, row, "", `<@${me}>`);
    return card("ok", "Taken away", [`<@${row.user}> isn't a customer anymore. The key still works in the script, and they can redeem one again.`], [[go("All customers", "list", "list")]], GREEN);
  }
  const text = row.state === 1 && row.key ? await quietly(() => unseal(row.key, secret), "") : "";
  return card("player", "Customer", [[`<@${row.user}>`, row.state === 1 ? `${face("ok")} Has <@&${row.role}> ${row.until > 0 ? `until <t:${row.until}:f>` : "without an end"}` : `${face("off")} Not anymore, their key ended <t:${row.seen}:R>`, `${face("time")} Redeemed <t:${row.made}:f>`, text && `${face("key")} ${masked(bot, text)}`].filter(Boolean).join("\n")], [
    [text && button("Open the key", "key", `cust|nyx|key:${row.user}`), row.state === 1 && go("Take the role away", "off", "end:" + row.user, 4), go("All customers", "list", "list")],
  ]);
}

// the key somebody redeemed, for "Their keys" in tickets
async function clubKey(db, secret, user) {
  const row = await db.prepare("SELECT service, key FROM club WHERE user = ? AND state = 1").bind(user).first(), text = row && row.key ? await quietly(() => unseal(row.key, secret), "") : "";
  return text ? { service: row.service, key: text } : null;
}

// ---- giveaways: people press a button, and the bot draws who gets a key ----
const GIFT = { title: "", text: "", many: 1, lasts: 86400, ends: 86400, at: "", role: "", age: 0, ping: "", picture: "", dm: true, shown: 0, why: "" };
const GIFT_AGES = { 0: "Any Discord account", 7: "Accounts older than a week", 30: "Accounts older than a month", 90: "Accounts older than 3 months", 365: "Accounts older than a year" };
const GIFT_ENDS = "Like 30m, 6h, 2d or 1w";
const GIFTS_MOST = 25;
const pastGift = "This giveaway is gone.";

async function oneGift(db, id) {
  const row = await db.prepare("SELECT * FROM gifts WHERE id = ?").bind(String(id)).first();
  if (!row) throw trouble(pastGift);
  return { ...row, body: shaped(GIFT, parse(row.body, {})) };
}
const keepGift = async (db, row) => {
  await db.prepare("INSERT OR REPLACE INTO gifts (id, made, who, state, at, ends, channel, message, body) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)").bind(row.id, row.made, row.who, row.state, row.at, row.ends, row.channel, row.message, JSON.stringify(row.body)).run();
  return row;
};
const joined = async (db, id) => (await db.prepare("SELECT COUNT(*) AS n FROM entries WHERE gift = ?").bind(id).first()).n;
const wonBy = async (db, id) => (await db.prepare("SELECT * FROM entries WHERE gift = ? AND won = 1 ORDER BY at").bind(id).all()).results;
const prizeOf = (body) => (body.lasts > 0 ? `a key for ${sayTime(body.lasts)}` : "a lifetime key");
const giftName = (body) => clean(body.title, 80) || `Win ${prizeOf(body)}`;
// Discord writes the time an account was made into its ID
const bornAt = (user) => Number(BigInt(user) >> 22n) / 1000 + 1420070400;

function giftForm(row) {
  const b = row ? row.body : GIFT;
  return form("gift|nyx|write:" + (row ? row.id : "new"), "Giveaway", [
    { id: "time", label: "How long the key works", about: "20m, 3h, 10d, 20mo or lifetime", must: true, most: 40, start: b.lasts > 0 ? sayTime(b.lasts) : "lifetime" }, { id: "many", label: "How many winners", about: `1 to ${GIFTS_MOST}`, must: true, most: 2, start: String(b.many) },
    { id: "ends", label: "It ends in", about: GIFT_ENDS, must: true, most: 40, start: sayTime(b.ends) }, { id: "title", label: "Title", about: "Empty says what they can win", most: 80, start: b.title }, { id: "text", label: "Text", about: "You can leave it empty", most: 1000, long: true, start: b.text },
  ]);
}

function giftFrom(values, old = GIFT) {
  const lasts = seconds(values.time), ends = readTime(values.ends || ""), many = Number(values.many || 1);
  if (!ends) throw trouble(`Type when it ends. ${GIFT_ENDS}.`);
  if (!Number.isInteger(many) || many < 1 || many > GIFTS_MOST) throw trouble(`Pick 1 to ${GIFTS_MOST} winners.`);
  return { ...old, lasts, ends, many, title: (values.title || "").replace(/\s+/g, " ").trim().slice(0, 80), text: (values.text || "").trim().slice(0, 1000) };
}

// a button takes no emojis inside its words
const joinWords = (bot) => faceless(bot.look.words.join || "").replace(/:\w+:/g, "").replace(/\s+/g, " ").trim().slice(0, 40) || "Join";

// what everyone sees
function giftPost(bot, row, n, winners = []) {
  const { card, face, button } = drawing(bot), { body } = row, over = row.state === 2, ping = !over && body.ping, role = /^\d+$/.test(ping || "");
  const back = card(over ? "ok" : "gift", smiled(bot, body.title) || `Win ${prizeOf(body)}`, [
    body.text && smiled(bot, body.text),
    over ? (winners.length > 0 ? `**${winners.length === 1 ? "Winner" : "Winners"}:** ${winners.map((w) => `<@${w.user}>`).join(", ")}\nPress **Get my key** to see your key.` : "It's over. Nobody joined.") : [
      `${face("time")} Ends <t:${row.ends}:R>`, `${face("star")} **${body.many}** ${body.many === 1 ? "winner gets" : "winners get"} ${prizeOf(body)}`, `${face("player")} **${big(n)}** joined`, body.role && `${face("ok")} Only for <@&${body.role}>`, body.age > 0 && `${face("ok")} ${GIFT_AGES[body.age] || ""}`,
    ].filter(Boolean).join("\n"),
  ], [...(body.picture ? [{ type: 12, items: [{ media: { url: body.picture } }] }] : []), over ? (winners.length > 0 ? [button("Get my key", "key", "gv|nyx|mine:" + row.id, 3)] : []) : [button(joinWords(bot), front(bot, "join"), "gv|nyx|join:" + row.id, 3)]], over ? GREEN : EMBER);
  return { flags: 32768, allowed_mentions: { parse: ping === "here" || ping === "everyone" ? ["everyone"] : [], ...(role ? { roles: [ping] } : {}) }, components: [...(ping ? [{ type: 10, content: role ? `<@&${ping}>` : "@" + ping }] : []), ...back.components] };
}

async function showGift(db, bot, token, row) {
  if (!row.message) return;
  const n = await joined(db, row.id), { status } = await discord(token, "PATCH", `/channels/${row.channel}/messages/${row.message}`, giftPost(bot, row, n, row.state === 2 ? await wonBy(db, row.id) : []));
  if (status === 404 && row.state === 1) return;
  await db.prepare("UPDATE gifts SET body = json_set(body, '$.shown', ?2) WHERE id = ?1").bind(row.id, n).run();
}

// what members press
async function giftGuest({ db, bot, secret, later }, member, what, id) {
  const { card, face, button } = drawing(bot), row = await oneGift(db, id), { user } = member, { body } = row, now = Math.floor(Date.now() / 1000);
  const mine = await db.prepare("SELECT * FROM entries WHERE gift = ? AND user = ?").bind(row.id, user.id).first();
  if (what === "mine") {
    if (row.state !== 2) throw trouble("The winners aren't drawn yet.");
    if (!mine || mine.won !== 1) return card("no", mine ? "Not this time" : "You weren't in this one", [mine ? "You were in it, but others got lucky. Good luck with the next one." : "Join the next one before it ends."]);
    if (!mine.key) throw trouble("Your key isn't ready yet. The team knows about it, try again later.");
    const key = await unseal(mine.key, secret).catch(() => { throw trouble("Your key can't be shown anymore. Open a ticket, and the team helps you."); });
    return card("gift", "You won", [`Your key works ${body.lasts > 0 ? `for **${sayTime(body.lasts)}**` : "**forever**"}. Only you can see it.`, "```\n" + key.replaceAll("`", "") + "\n```"], bot.club.on && clubRole(bot) ? [[button("Redeem it here", "key", "club|nyx|form")]] : [], GREEN);
  }
  if (row.state !== 1 || row.ends <= now) {
    if (row.state === 1) later(() => endGifts(db, secret));
    throw trouble("This giveaway is over.");
  }
  const refresh_ = () => later(async () => {
    if (await claim(db, 22, Math.floor(Date.now() / 1000), 8)) await quietly(async () => showGift(db, bot, await unseal(bot.rows.token, secret), row));
  });
  if (what === "leave") {
    await db.prepare("DELETE FROM entries WHERE gift = ? AND user = ?").bind(row.id, user.id).run();
    refresh_();
    return card("off", "You're out", ["You can join again until it ends."]);
  }
  if (mine) return card("ok", "You're in already", [`The winners are drawn <t:${row.ends}:R>.`], [[button("Leave", "off", "gv|nyx|leave:" + row.id)]], GREEN);
  if (body.role && !(member.roles || []).includes(body.role)) throw trouble("This one is only for people with a certain role.");
  if (body.age > 0 && now - bornAt(user.id) < body.age * DAY) throw trouble("Your Discord account is too new for this one.");
  await db.prepare("INSERT OR IGNORE INTO entries (gift, user, name, at, won, key) VALUES (?, ?, ?, ?, 0, '')").bind(row.id, user.id, label(user.global_name || user.username || "", 40), now).run();
  refresh_();
  return card("ok", "You're in", [`${face("time")} The winners are drawn <t:${row.ends}:R>. Good luck.`], [[button("Leave", "off", "gv|nyx|leave:" + row.id)]], GREEN);
}

const luck = (most) => {
  const top = 0x100000000 - (0x100000000 % most), box = new Uint32Array(1);
  do crypto.getRandomValues(box); while (box[0] >= top);
  return box[0] % most;
};

// picks some who haven't won yet, and are still in the server
async function draw_(db, bot, token, row, many) {
  const { results } = await db.prepare("SELECT user FROM entries WHERE gift = ? AND won = 0").bind(row.id).all(), pot = results.map((r) => r.user), won = [];
  for (let looked = 0; pot.length > 0 && won.length < many && looked < 60; looked++) {
    const [user] = pot.splice(luck(pot.length), 1), there = await discord(token, "GET", `/guilds/${bot.place.guild}/members/${user}`);
    if (there.status === 404 || (row.body.role && there.ok && !there.data.roles.includes(row.body.role))) continue;
    won.push(user);
    await db.prepare("UPDATE entries SET won = 1 WHERE gift = ? AND user = ?").bind(row.id, user).run();
  }
  return won;
}

// makes the keys that are missing, and tells the winners
async function handOut(db, bot, secret, row) {
  const empty = (await wonBy(db, row.id)).filter((w) => !w.key), { body } = row, [service, place = ""] = (body.at || mainOf(bot) + ":").split(":");
  if (empty.length === 0) return [];
  const api = await opened(db, null, bot, secret, service);
  if (!allows(bot, api, service, "make")) throw trouble(`${SERVICES[service].name} can't make keys.`);
  const made = await api.make({ count: empty.length, lasts: body.lasts, note: `Giveaway: ${body.title || row.id}`.slice(0, 60), place: place || spotOf(bot, service) }), token = await unseal(bot.rows.token, secret), given = [];
  for (const [i, w] of empty.entries()) {
    if (!made[i]) break;
    await db.prepare("UPDATE entries SET key = ? WHERE gift = ? AND user = ?").bind(await seal(made[i], secret), row.id, w.user).run();
    given.push(w.user);
    if (body.dm) await quietly(async () => {
      const box = await discord(token, "POST", "/users/@me/channels", { recipient_id: w.user });
      if (box.ok) await discord(token, "POST", `/channels/${box.data.id}/messages`, { ...drawing(bot).card(front(bot, "won"), "You won", [wording(bot, "won", { prize: giftName(body), time: body.lasts > 0 ? `for **${sayTime(body.lasts)}**` : "**forever**" }), "```\n" + made[i].replaceAll("`", "") + "\n```"], [], GREEN), flags: 32768 });
    });
  }
  await quietly(() => logged(bot, secret, "gifts", "", { spot: "gift", color: GREEN, did: `**${giftName(body)}** gave ${given.length === 1 ? "a key" : given.length + " keys"} to ${given.slice(0, 10).map((u) => `<@${u}>`).join(", ")}${given.length > 10 ? ` and ${given.length - 10} more` : ""}`, lines: [] }));
  if (given.length < empty.length) throw trouble(`Only ${given.length} of ${empty.length} keys could be made.`);
  return given;
}

async function endGifts(db, secret, only = "") {
  const now = Math.floor(Date.now() / 1000), { results } = await db.prepare("SELECT id FROM gifts WHERE (state = 1 AND ends <= ?1 AND (?2 = '' OR id = ?2)) OR (state = 3 AND at < ?1 - 300) LIMIT 5").bind(now, only).all();
  for (const { id } of results) {
    // state 3 is taken: nobody else draws it, and it's tried again when this one was cut off
    const mine = await db.prepare("UPDATE gifts SET state = 3, at = ?2 WHERE id = ?1 AND ((state = 1 AND ends <= ?2) OR (state = 3 AND at < ?2 - 300))").bind(id, now).run();
    if (mine.meta.changes === 0) continue;
    const bot = await loadBot(db);
    if (!bot.app || !bot.place) continue;
    const row = await oneGift(db, id), token = await unseal(bot.rows.token, secret), had = await wonBy(db, id);
    await draw_(db, bot, token, row, row.body.many - had.length);
    row.state = 2;
    await db.prepare("UPDATE gifts SET state = 2, body = json_set(body, '$.why', '') WHERE id = ?").bind(id).run();
    await quietly(() => showGift(db, bot, token, row));
    const won = await wonBy(db, id);
    if (won.length > 0) {
      const says = wording(bot, "drawn", { winners: won.map((w) => `<@${w.user}>`).join(", "), prize: giftName(row.body) });
      if (says) await quietly(() => discord(token, "POST", `/channels/${row.channel}/messages`, { flags: 32768, allowed_mentions: { parse: [], users: won.map((w) => w.user).slice(0, 100) }, ...(row.message ? { message_reference: { message_id: row.message, fail_if_not_exists: false } } : {}), components: drawing(bot).card(front(bot, "drawn"), "We have a winner", [says], [[drawing(bot).button("Get my key", "key", "gv|nyx|mine:" + id, 3)]], GREEN).components }));
      try {
        await handOut(db, bot, secret, row);
      } catch (problem) {
        if (!problem.say) console.error(problem);
        const why = problem.say || "The keys couldn't be made.";
        await db.prepare("UPDATE gifts SET body = json_set(body, '$.why', ?2) WHERE id = ?1").bind(id, why).run();
        await quietly(() => alarm(bot, secret, "A giveaway has no keys", `**${giftName(row.body)}** is over, but its keys are missing: ${why} Type /giveaway list, open it, and press Make the keys.`));
      }
    } else await quietly(() => logged(bot, secret, "gifts", "", { spot: "gift", did: `**${giftName(row.body)}** ended without a winner`, lines: [] }));
  }
}

// the number of people who joined, when nobody pressed anything for a while
async function countGifts(db, secret) {
  const { results } = await db.prepare("SELECT id FROM gifts WHERE state = 1 AND (SELECT COUNT(*) FROM entries WHERE gift = gifts.id) <> COALESCE(json_extract(body, '$.shown'), 0) LIMIT 3").all();
  if (results.length === 0) return;
  const bot = await loadBot(db);
  if (!bot.app || !bot.place) return;
  const token = await unseal(bot.rows.token, secret);
  for (const { id } of results) await quietly(async () => showGift(db, bot, token, await oneGift(db, id)));
}

const GIFT_STATES = ["Not started", "Running", "Over", "Being drawn"];
async function giveaways({ db, bot, secret, draw, later, tell, me, pings }, key, values) {
  const { card, button, face } = draw, [what, id = "", arg = ""] = key.split(":"), now = Math.floor(Date.now() / 1000), go = (words, spot, to, style) => button(words, spot, "gift|nyx|" + to, style);
  if (what === "list") {
    const { results } = await db.prepare("SELECT *, (SELECT COUNT(*) FROM entries WHERE gift = gifts.id) AS n FROM gifts WHERE state > 0 ORDER BY state = 1 DESC, ends DESC LIMIT 25").all(), rows = results.map((r) => ({ ...r, body: shaped(GIFT, parse(r.body, {})) }));
    bot.list = { key: "gift|nyx|open", rows: rows.map((r) => ({ id: r.id, name: r.body.title || `Win ${prizeOf(r.body)}`, text: r.body.why || (r.body.title ? `Win ${prizeOf(r.body)}` : ""), side: r.state === 1 ? `ends <t:${r.ends}:R>` : `ended <t:${r.ends}:R>`, n: `${big(r.n)} joined`, live: r.state === 1, bad: !!r.body.why })) };
    return card("gift", "Giveaways", [
      rows.slice(0, 10).map((r) => `${r.state === 1 ? face("online") : face("offline")} **${giftName(r.body)}** ${r.state === 1 ? `ends <t:${r.ends}:R>` : `ended <t:${r.ends}:R>`}, ${big(r.n)} joined${r.body.why ? `\n${face("warn")} ${clean(r.body.why)}` : ""}`).join("\n") || "People press a button to join, and when it ends the bot draws the winners and gives them a key by itself.",
    ], [rows.length > 0 ? [{ type: 3, custom_id: "gift|nyx|open", placeholder: "Open one", options: rows.map((r) => ({ label: (r.body.title || `Win ${prizeOf(r.body)}`).slice(0, 100), value: r.id, description: `${GIFT_STATES[r.state]}, ${big(r.n)} joined` })) }] : [], [go("New giveaway", "gift", "form:new", 3), button("Panel", "list", "panel")]]);
  }
  const pick = (values.list || [])[0];
  let row, said = "";
  if (what === "write") {
    if (id === "new") row = { id: newId(10), made: now, who: String(me), state: 0, at: now, ends: 0, channel: (bot.built.guild === bot.place.guild && bot.built.ids.gifts) || "", message: "", body: giftFrom(values, { ...GIFT, ping: (bot.built.guild === bot.place.guild && bot.built.ids["@pgift"]) || "" }) };
    else {
      row = await oneGift(db, id);
      const next = giftFrom(values, row.body), started = row.state === 1;
      if (row.state > 1) throw trouble("It's over, so it can't be changed anymore.");
      if (started && next.ends !== row.body.ends) row.ends = now + next.ends;
      row.body = next;
      said = started ? "Changed." : "";
    }
    await db.prepare("DELETE FROM gifts WHERE state = 0 AND made < ?").bind(now - DAY).run();
    await keepGift(db, row);
    if (row.state === 1) later(async () => showGift(db, bot, await unseal(bot.rows.token, secret), row));
  } else row = await oneGift(db, (what === "open" && pick) || id);
  const { body } = row, draft = row.state === 0, change_ = async (more) => {
    if (!draft) throw trouble("It's running already.");
    Object.assign(body, more);
    await keepGift(db, row);
  };
  if (what === "channel" && draft) {
    row.channel = pick || "";
    await keepGift(db, row);
  } else if (what === "role") await change_({ role: pick && pick !== bot.place.guild ? pick : "" });
  else if (what === "age" && Object.hasOwn(GIFT_AGES, pick)) await change_({ age: Number(pick) });
  else if (what === "at" && pick) await change_({ at: pick });
  else if (what === "ping") await change_({ ping: pick === "none" ? "" : pick === "gift" ? bot.built.ids["@pgift"] || "" : Object.hasOwn(PINGS, pick) ? pick : "" });
  else if (what === "start") {
    if (!draft) throw trouble("It's running already.");
    if (!row.channel) throw trouble("Pick a channel first.");
    if ((body.ping === "here" || body.ping === "everyone") && !pings) throw trouble("Your role can't ping everyone in this server. Pick another ping.");
    const [service] = (body.at || mainOf(bot) + ":").split(":"), api = await opened(db, null, bot, secret, service);
    if (!allows(bot, api, service, "make")) throw trouble(`${SERVICES[service].name} can't make keys. Pick another place for them.`);
    Object.assign(row, { state: 1, at: now, ends: now + body.ends });
    const back = await discord(await unseal(bot.rows.token, secret), "POST", `/channels/${row.channel}/messages`, giftPost(bot, row, 0));
    if (back.status === 403 || back.status === 404) throw trouble(NO_CHANNEL);
    if (!back.ok) throw trouble("Discord didn't take it. Try again in a moment.");
    row.message = String(back.data.id);
    await keepGift(db, row);
    said = "It's running.";
    tell({ spot: "gift", color: GREEN, did: `started the giveaway **${giftName(body)}** in <#${row.channel}>`, lines: [`${body.many === 1 ? "One winner" : body.many + " winners"}, ends <t:${row.ends}:f>`] }, "gifts");
  } else if (what === "end" && row.state === 1) {
    if (arg !== "sure") return card("warn", "End it now?", ["The winners are drawn right away."], [[go("End it now", "star", `end:${row.id}:sure`, 3), go("Back", "list", "open:" + row.id)]]);
    row.ends = now;
    await keepGift(db, row);
    later(() => endGifts(db, secret, row.id));
    return card("ok", "The winners are being drawn", ["You see them in the channel in a moment."], [[go("Open it again", "refresh", "open:" + row.id)]], GREEN);
  } else if (what === "stop") {
    if (arg !== "sure" && !draft) return card("warn", row.state === 1 ? "Call it off?" : "Delete it?", [row.state === 1 ? "Nobody wins, and its message goes away." : "Its message goes away, and winners who didn't get their key yet can't anymore."], [[go(row.state === 1 ? "Call it off" : "Delete it", "trash", `stop:${row.id}:sure`, 4), go("Keep it", "ok", "open:" + row.id)]], RED);
    if (row.message) await quietly(async () => discord(await unseal(bot.rows.token, secret), "DELETE", `/channels/${row.channel}/messages/${row.message}`));
    await db.batch([db.prepare("DELETE FROM gifts WHERE id = ?").bind(row.id), db.prepare("DELETE FROM entries WHERE gift = ?").bind(row.id)]);
    if (!draft) tell({ spot: "trash", did: `${row.state === 1 ? "called off" : "deleted"} the giveaway **${giftName(body)}**`, lines: [] }, "gifts");
    return card("ok", draft ? "Thrown away" : row.state === 1 ? "Called off" : "Deleted", ["It's gone."], [[go("New giveaway", "gift", "form:new", 3), go("All giveaways", "list", "list")]], GREEN);
  } else if (what === "keys" && row.state === 2) {
    await handOut(db, bot, secret, row);
    body.why = "";
    await keepGift(db, row);
    said = "Every winner has a key now.";
  } else if (what === "again" && row.state === 2 && pick) {
    const old = (await wonBy(db, row.id)).find((w) => w.user === pick), token = await unseal(bot.rows.token, secret);
    if (!old) throw trouble("They aren't a winner anymore.");
    const [service] = (body.at || mainOf(bot) + ":").split(":"), before = old.key ? await quietly(() => unseal(old.key, secret), "") : "";
    const [next] = await draw_(db, bot, token, row, 1);
    if (!next) throw trouble("Nobody else is left to draw.");
    await db.prepare("UPDATE entries SET won = 2, key = '' WHERE gift = ? AND user = ?").bind(row.id, pick).run();
    // the key of the one who lost it doesn't work anymore
    const off_ = before && (await quietly(async () => {
      const api = await opened(db, null, bot, secret, service), k = service === "nyx" ? { id: await hash(tidy(before)) } : await (api.exact || api.get)(before);
      if (!k || !allows(bot, api, service, "off")) return false;
      await api.off(k.id);
      return true;
    }, false));
    await handOut(db, bot, secret, row);
    later(() => quietly(() => showGift(db, bot, token, row)));
    said = `<@${next}> won instead.${before ? (off_ ? " The old key is turned off." : ` The old key still works, because ${SERVICES[service].name} couldn't turn it off.`) : ""}`;
    tell({ spot: "refresh", did: `drew a new winner for **${giftName(body)}**: <@${next}> instead of <@${pick}>`, lines: [] }, "gifts");
  }
  const n = await joined(db, row.id), won = row.state === 2 ? await wonBy(db, row.id) : [];
  bot.names = Object.fromEntries(won.map((w) => [w.user, w.name]));
  bot.peek = giftPost(bot, { ...row, ends: row.ends || now + body.ends }, n, won).components;
  if (row.state > 0) return card("gift", giftName(body), [
    [`${row.state === 1 ? `${face("online")} Running in <#${row.channel}>, ends <t:${row.ends}:R>` : row.state === 3 ? `${face("time")} The winners are being drawn` : `${face("offline")} Ended <t:${row.ends}:R> in <#${row.channel}>`}`, `${face("player")} **${big(n)}** joined`, `${face("star")} ${body.many === 1 ? "One winner gets" : body.many + " winners get"} ${prizeOf(body)}`, won.length > 0 && `${face("gift")} ${won.map((w) => `<@${w.user}>${w.key ? "" : " (no key yet)"}`).join(", ")}`].filter(Boolean).join("\n"),
    body.why && `${face("warn")} ${clean(body.why)}`, said && `${face("ok")} ${said}`,
  ], [
    won.length > 0 ? [{ type: 3, custom_id: "gift|nyx|again:" + row.id, placeholder: "Draw somebody else instead of", options: won.slice(0, 25).map((w) => ({ label: (w.name || w.user).slice(0, 100), value: w.user })) }] : [],
    [row.state === 1 && go("End it now", "star", "end:" + row.id, 3), row.state === 1 && go("Change it", "note", "form:" + row.id), won.some((w) => !w.key) && go("Make the keys", "key", "keys:" + row.id, 3), row.state !== 3 && go(row.state === 1 ? "Call it off" : "Delete it", "trash", "stop:" + row.id, 4), go("All giveaways", "list", "list")],
  ]);

  const [where] = await whereTo(db, bot, "all"), at = body.at || (where && (where.pick.find((o) => o.default) || {}).value) || "", role = bot.built.guild === bot.place.guild && bot.built.ids["@pgift"], ping = body.ping && body.ping === role ? "gift" : body.ping || "none";
  return card("gift", giftName(body), [
    [body.text && smiled(bot, body.text), `${face("star")} ${body.many === 1 ? "One winner gets" : body.many + " winners get"} ${prizeOf(body)}`, `${face("time")} Runs for ${sayTime(body.ends)}`].filter(Boolean).join("\n"), "-# Nobody sees it yet.",
  ], [
    [{ type: 8, custom_id: "gift|nyx|channel:" + row.id, placeholder: "Pick a channel", channel_types: [0, 5], min_values: 0, max_values: 1, ...(row.channel ? { default_values: [{ id: row.channel, type: "channel" }] } : {}) }],
    [{ type: 6, custom_id: "gift|nyx|role:" + row.id, placeholder: "Everyone can join", min_values: 0, max_values: 1, ...(body.role ? { default_values: [{ id: body.role, type: "role" }] } : {}) }],
    [{ type: 3, custom_id: "gift|nyx|age:" + row.id, options: Object.entries(GIFT_AGES).map(([value, name]) => ({ value, label: name, default: value === String(body.age) })).sort((a, b) => a.value - b.value) }],
    ...(where ? [[{ type: 3, custom_id: "gift|nyx|at:" + row.id, options: where.pick.map((o) => ({ label: `Keys from ${o.label}`.slice(0, 100), value: o.value, default: o.value === at })) }]] : []),
    [{ type: 3, custom_id: "gift|nyx|ping:" + row.id, options: [["none", "Nobody gets pinged"], ...(role ? [["gift", "Ping the giveaway role"]] : []), ["here", "Ping @here"], ["everyone", "Ping @everyone"]].map(([value, name]) => ({ value, label: name, default: value === ping })) }],
    [go("Start it", "rocket", "start:" + row.id, 3), go("Change it", "note", "form:" + row.id), go("Throw it away", "trash", "stop:" + row.id)],
  ]);
}

// ---- configs people share with a code ----
const SHARE = { on: true, days: 60, most: 10 };
const SHARE_DAYS = { 7: ["A week", "After nobody used it for that long"], 30: ["30 days", "After nobody used it for that long"], 60: ["60 days", "After nobody used it for that long"], 180: ["Half a year", "After nobody used it for that long"], 0: ["Forever", "Until you delete them"] };
const SHARE_MOST = { 3: "3 codes per player", 10: "10 codes per player", 25: "25 codes per player" };
const SHARE_BIG = 40000, SHARE_ALL = 20000;
const readCode = (text) => {
  const plain_ = typeof text === "string" ? text.toUpperCase().replace(/[^A-Z0-9]/g, "") : "";
  return plain_.length === 7 && [...plain_].every((c) => LETTERS.includes(c)) ? plain_ : "";
};
const sayCode = (code_) => code_.slice(0, 4) + "-" + code_.slice(4);

async function config(db, ask) {
  const who = visitor(ask), now = Math.floor(Date.now() / 1000), no = (message) => answer({ ok: false, message });
  if (!who) return answer({ ok: false, message: "Bad request." }, 400);
  const stop = await blocked(db, { ...who, device: who.device || "-" });
  if (stop) return answer(stop);
  const row = await db.prepare("SELECT value FROM bot WHERE name = 'share'").first(), own = shaped(SHARE, parse(row && row.value, {}));
  if (!own.on) return answer({ ok: false, off: true, message: "Sharing configs is turned off for this script." });
  if (ask.do === "load") {
    const code_ = readCode(ask.code), found = code_ && (await db.prepare("SELECT name, data, script FROM shared WHERE code = ?").bind(code_).first());
    if (!found) return no("There's no config with this code. Check it for typos.");
    await quietly(() => db.prepare("UPDATE shared SET last = ?2, uses = uses + 1 WHERE code = ?1").bind(code_, now).run());
    return answer({ ok: true, name: found.name, data: found.data, script: found.script });
  }
  if (ask.do !== "save") return answer({ ok: false, message: "Bad request." }, 400);
  const data = typeof ask.data === "string" ? ask.data : "", name = label(ask.title, 40) || "Config", script = label(ask.script, 60);
  if (data.length > SHARE_BIG) return no("This config is too big to share.");
  const got = data && parse(data, null);
  if (!got || typeof got !== "object") return no("There's nothing in this config yet.");
  const mark = (await hash(`${script}|${name}|${data}`)).slice(0, 32), same_ = await db.prepare("SELECT code FROM shared WHERE user = ? AND mark = ?").bind(who.user, mark).first();
  if (same_) {
    await db.prepare("UPDATE shared SET last = ? WHERE code = ?").bind(now, same_.code).run();
    return answer({ ok: true, code: sayCode(same_.code), again: true });
  }
  for (let turn = 0; turn < 5; turn++) {
    const code_ = newId(7).toUpperCase();
    const { meta } = await db.prepare("INSERT OR IGNORE INTO shared (code, name, script, data, mark, user, made, last, uses) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0)").bind(code_, name, script, data, mark, who.user, now, now).run();
    if (meta.changes === 0) continue;
    // the oldest ones make room
    await db.prepare("DELETE FROM shared WHERE user = ?1 AND code NOT IN (SELECT code FROM shared WHERE user = ?1 ORDER BY last DESC, made DESC LIMIT ?2)").bind(who.user, own.most).run();
    return answer({ ok: true, code: sayCode(code_), days: own.days });
  }
  return no("That didn't work. Try again.");
}

// ---- script links: an executor gets the script, a browser gets a page ----
const RUN = { name: "", from: "file", repo: "", path: "", branch: "", hidden: false, file: "", etag: "", why: "", site: "", page: "own", title: "", text: "", away: "", line: true, buttons: [], picture: "", color: "", steps: true, tools: false, on: true, said: "" };
const RUN_PAGES = { own: ["A page with your text", "Your name, your buttons, and the line to copy"], away: ["Your own website", "They're sent there right away"], empty: ["Nothing", "It looks like the address doesn't exist"] };
const RUNS_MOST = 20, RUN_PART = 180000, RUN_LASTS = 180, RUN_SPOT = /^\/run\/([a-z0-9-]{1,40})(?:\.lua|\/([a-z0-9]{1,9})\.([a-z0-9]{1,2})\.([\w-]{20,60}))?$/i;
const runMost = () => (gate ? 12e6 : 3e6);
const runCode = new Map(), runRows = new Map(), runTally = new Map();
let runLooked = 0;
const escaped = (text) => String(text).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const webLink = (text) => (/^https?:\/\/[^\s"'<>\\]+\.[^\s"'<>\\]+$/.test(text) && text.length <= 500 ? text : "");
const runOf = (row) => row && { ...row, body: shaped(RUN, typeof row.body === "string" ? parse(row.body, {}) : row.body) };

async function oneRun(db, id) {
  const row = runOf(await db.prepare("SELECT * FROM scripts WHERE id = ?").bind(String(id)).first());
  if (!row) throw trouble("This script link is gone.");
  return row;
}
const allRuns = async (db) => (await db.prepare("SELECT * FROM scripts ORDER BY made, id").all()).results.map(runOf);
const keepRun = async (db, row) => {
  await db.prepare("UPDATE scripts SET body = ? WHERE id = ?").bind(JSON.stringify(row.body), row.id).run();
  runRows.set(row.id, row);
};

// the address people use. A button in Discord doesn't always know it, so the last one that worked is remembered
const isHome = (address) => !address || /^https?:\/\/(localhost|127\.|\[::1\])/i.test(address);
function runSite(request, row) {
  const here = request ? new URL(request.url).origin : "", set = String((gate && gate.kept && gate.kept.address) || "").replace(/\/+$/, "");
  return [set, here, row ? row.body.site : ""].find((a) => !isHome(a)) || set || here;
}
const runLine = (site, id) => `loadstring(game:HttpGet("${site}/run/${id}"))()`;

function runView(row, request) {
  const { etag, site, ...body } = row.body;
  const at = runSite(request, row);
  return { id: row.id, url: `${at}/run/${row.id}`, code: runLine(at, row.id), size: row.size, ready: row.mark !== "", made: row.made, changed: row.changed, loads: row.loads, views: row.views, last: row.last, ...body };
}

async function runName(db, name) {
  const start = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 32).replace(/-+$/, "") || "script", used = new Set((await db.prepare("SELECT id FROM scripts").all()).results.map((r) => r.id));
  for (let n = 1; ; n++) {
    const id = n === 1 ? start : `${start}-${n}`;
    if (!used.has(id)) return id;
  }
}

function runFrom(said, old) {
  const out = { ...old }, get = (k, most) => (typeof said[k] === "string" ? said[k].trim().slice(0, most) : old[k]);
  out.name = label(get("name", 60), 60);
  if (!out.name) throw trouble("Give it a name.");
  out.title = label(get("title", 80), 80);
  out.text = get("text", 600);
  out.said = label(get("said", 200), 200);
  for (const k of ["line", "steps", "tools", "on"]) if (typeof said[k] === "boolean") out[k] = said[k];
  if (Object.hasOwn(RUN_PAGES, String(said.page))) out.page = said.page;
  for (const [k, name] of [["away", "Your website"], ["picture", "The picture"]]) {
    out[k] = get(k, 500);
    if (out[k] && !webLink(out[k])) throw trouble(`${name} needs a link that starts with https://`);
  }
  if (out.picture && !out.picture.startsWith("https://")) throw trouble("The picture needs a link that starts with https://");
  if (out.page === "away" && !out.away) throw trouble("Put in the address of your website.");
  out.color = get("color", 7).toLowerCase();
  if (out.color && !/^#[0-9a-f]{6}$/.test(out.color)) throw trouble("A color looks like #ff6b4a.");
  if (Array.isArray(said.buttons)) {
    out.buttons = said.buttons.slice(0, 3).map((b) => ({ name: label(b && b.name, 30), link: typeof (b && b.link) === "string" ? b.link.trim() : "" })).filter((b) => b.name || b.link);
    for (const b of out.buttons) {
      if (!webLink(b.link)) throw trouble("Every button needs a link that starts with https://");
      b.name ||= /discord\.(gg|com)/i.test(b.link) ? "Join the Discord" : "Open";
    }
  }
  return out;
}

// what comes from a file or from GitHub. Things that would only break the script are said right away, and the old one stays
function runBytes(data) {
  let list = data;
  if (list[0] === 0xef && list[1] === 0xbb && list[2] === 0xbf) list = list.subarray(3);
  if ((list[0] === 0xff && list[1] === 0xfe) || (list[0] === 0xfe && list[1] === 0xff)) throw trouble("This file is saved as UTF-16, and executors can't read that. Save it as UTF-8.");
  const first = new TextDecoder().decode(list.subarray(0, 300)).trim();
  if (!first) throw trouble("There's nothing in this file.");
  if (/^<(!doctype|html|\?xml)/i.test(first)) throw trouble("That's a website, not a script.");
  if (/^(404: Not Found|PK\u0003\u0004|MZ|\u0089PNG)/.test(first)) throw trouble("That isn't a script.");
  if (list.length > runMost()) throw trouble(`A script can be up to ${runMost() / 1e6} MB here.`);
  return list;
}

const runMark = () => Array.from(crypto.getRandomValues(new Uint8Array(12)), (b) => b.toString(16).padStart(2, "0")).join("");
async function storeRun(db, row, data, more = {}) {
  const list = runBytes(data), mark = runMark(), now = Math.floor(Date.now() / 1000);
  for (let i = 0; i * RUN_PART < list.length; i++) await db.prepare("INSERT INTO code (mark, part, data, at) VALUES (?, ?, ?, ?)").bind(mark, i, base64(list.subarray(i * RUN_PART, (i + 1) * RUN_PART)), now).run();
  // the new one counts from here on, all at once. Until then everybody gets the old one
  await db.batch([
    db.prepare("UPDATE scripts SET mark = ?2, size = ?3, changed = ?4, body = ?5 WHERE id = ?1").bind(row.id, mark, list.length, now, JSON.stringify({ ...row.body, ...more, why: "" })),
    db.prepare("DELETE FROM code WHERE at < ?1 AND mark NOT IN (SELECT mark FROM scripts)").bind(now - 900),
  ]);
  const next = await oneRun(db, row.id);
  runRows.set(row.id, next);
  runCode.delete(row.mark);
  runCode.set(mark, list);
  return next;
}
function joinRun(parts) {
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let at = 0;
  for (const p of parts) {
    out.set(p, at);
    at += p.length;
  }
  return out;
}
async function readRun(db, mark, size) {
  const had = runCode.get(mark);
  if (had) return had;
  const parts = [];
  for (let from = 0; ; from += 5) {
    const { results } = await db.prepare("SELECT data FROM code WHERE mark = ? ORDER BY part LIMIT 5 OFFSET ?").bind(mark, from).all();
    parts.push(...results.map((r) => (Uint8Array.fromBase64 ? Uint8Array.fromBase64(r.data) : unbase64(r.data))));
    if (results.length < 5) break;
  }
  const out = joinRun(parts);
  if (size !== undefined && (out.length !== size || size === 0)) return null;
  while (runCode.size > 0 && [...runCode.values()].reduce((n, x) => n + x.length, out.length) > 24e6) runCode.delete(runCode.keys().next().value);
  if (size !== undefined) runCode.set(mark, out);
  return out;
}

// one part of a file from the app. The parts wait until the last one is there
async function putRun(db, row, { mark = "", part = 0, last = false, data = "", file = "" }) {
  const now = Math.floor(Date.now() / 1000), id = part === 0 ? runMark() : String(mark);
  if (!/^[0-9a-f]{24}$/.test(id) || id === row.mark || !Number.isInteger(part) || part < 0 || part > 200 || typeof data !== "string" || data.length > 300000 || !/^[A-Za-z0-9+/]+=*$/.test(data)) throw trouble(data === "" ? "There's nothing in this file." : "This file can't be read.");
  if (part * RUN_PART > runMost()) throw trouble(`A script can be up to ${runMost() / 1e6} MB here.`);
  await db.prepare("INSERT OR REPLACE INTO code (mark, part, data, at) VALUES (?, ?, ?, ?)").bind(id, part, data, now).run();
  if (!last) return { mark: id };
  const all = await readRun(db, id), { n } = await db.prepare("SELECT COUNT(*) AS n FROM code WHERE mark = ?").bind(id).first();
  await db.prepare("DELETE FROM code WHERE mark = ?").bind(id).run();
  if (n !== part + 1) throw trouble("A part of the file got lost on the way. Try it again.");
  return { row: await storeRun(db, row, all, { from: "file", file: label(file, 80), repo: "", path: "", branch: "", etag: "", hidden: false }) };
}

// a script on GitHub is read here, so its real address never shows up anywhere
function hubFile(typed) {
  const at = readRepo(typed);
  if (!at.path) throw trouble("Paste the address of the file itself, like https://github.com/you/your-script/blob/main/script.lua, or your whole loadstring.");
  return at;
}
async function fetchRun({ repo, path, branch, etag }, token) {
  const file = path.split("/").map(encodeURIComponent).join("/"), ref = branch.split("/").map(encodeURIComponent).join("/");
  const url = token ? `https://api.github.com/repos/${repo}/contents/${file}${branch ? "?ref=" + encodeURIComponent(branch) : ""}` : `https://raw.githubusercontent.com/${repo}/${ref || "HEAD"}/${file}`;
  const back = await fetch(url, { headers: { "User-Agent": "nyx-server", ...(token ? { Accept: "application/vnd.github.raw+json", Authorization: "Bearer " + token, "X-GitHub-Api-Version": "2022-11-28" } : {}), ...(etag ? { "If-None-Match": etag } : {}) }, signal: AbortSignal.timeout(20000) }).catch(() => null);
  if (!back || back.status >= 500) throw trouble("GitHub didn't answer. The server tries again by itself.");
  if (back.status === 304) return null;
  if (back.status === 401) throw trouble("GitHub doesn't take your token anymore. Put in a new one.");
  if (back.status === 403 || back.status === 429) throw trouble("GitHub gets too many requests right now. The server tries again by itself.");
  if (!back.ok) throw trouble(token ? `GitHub shows no file ${path} in ${repo}. Check the address, and that your token may read this repo.` : `GitHub shows no file ${path} in ${repo}. Check the address. If the repo is private, put in a token first.`);
  if (Number(back.headers.get("Content-Length")) > runMost()) throw trouble(`A script can be up to ${runMost() / 1e6} MB here.`);
  return { data: new Uint8Array(await back.arrayBuffer()), etag: String(back.headers.get("ETag") || "").slice(0, 200) };
}
async function pullRun(db, row, token, hurry) {
  const found = await fetchRun(hurry ? { ...row.body, etag: "" } : row.body, token);
  if (!found) return null;
  const now = runBytes(found.data), was = row.mark ? await readRun(db, row.mark, row.size) : null;
  if (was && was.length === now.length && was.every((b, i) => b === now[i])) {
    if (row.body.etag !== found.etag || row.body.why) await keepRun(db, { ...row, body: { ...row.body, etag: found.etag, why: "" } });
    return null;
  }
  return storeRun(db, row, found.data, { etag: found.etag });
}
// is the repo private? Without a token GitHub only shows the ones that aren't
const hubHidden = async (repo, token) => {
  const back = await quietly(() => github(repo, token), null);
  return back && back.ok ? back.data.private === true : !!token && !!back;
};

async function lookRuns(db, secret) {
  const now = Math.floor(Date.now() / 1000);
  if (!(await db.prepare("SELECT 1 AS n FROM scripts WHERE json_extract(body, '$.from') = 'github' LIMIT 1").first()) || !(await claim(db, 27, now, gate ? 110 : 280))) return;
  const bot = await loadBot(db), token = await gitToken(bot, secret);
  for (const row of (await allRuns(db)).filter((r) => r.body.from === "github")) {
    try {
      const next = await pullRun(db, row, token);
      if (next) await quietly(() => logged(bot, secret, "settings", "GitHub", { spot: "refresh", did: `has a new version of **${clean(row.body.name)}**. Everyone who starts it now gets that one` }));
    } catch (problem) {
      if (!problem.say) console.error(problem);
      const why = problem.say || "Something went wrong. The server tries again by itself.", again_ = await oneRun(db, row.id).catch(() => null);
      if (!again_ || again_.body.why === why) continue;
      await keepRun(db, { ...again_, body: { ...again_.body, why } });
      await quietly(() => logged(bot, secret, "settings", "GitHub", { spot: "warn", did: `couldn't be read for **${clean(row.body.name)}**. ${clean(why, 300)} People still get the version from before`, color: RED }));
    }
  }
}

// what a browser sends and an executor doesn't
function isBrowser(headers, tools) {
  const who = headers.get("User-Agent") || "", accept = headers.get("Accept") || "", to = headers.get("Sec-Fetch-Dest") || "";
  if (to && to !== "empty") return true;
  if (/roblox/i.test(who)) return false;
  if (to || headers.get("Sec-Fetch-Mode") || headers.get("Upgrade-Insecure-Requests") || (/text\/html/i.test(accept) && /mozilla/i.test(who))) return true;
  if (/bot\b|crawler|spider|slurp|facebookexternalhit|whatsapp|telegram/i.test(who)) return true;
  return tools && /^(curl|wget|python|postman|insomnia|httpie|axios|node|undici|scrapy|aiohttp|libwww)|powershell/i.test(who);
}
const luaText = (text) => `"${String(text).replace(/[^\x20-\x7e]|["\\]/gu, (c) => (c === '"' || c === "\\" ? "\\" + c : c === "\n" ? "\\n" : [...bytes.encode(c)].map((b) => "\\" + String(b).padStart(3, "0")).join("")))}"`;
const luaBack = (body, status = 200) => new Response(body, { status, headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff", "X-Robots-Tag": "noindex" } });
const luaSays = (text) => luaBack(`warn(${luaText(text)})\n`);
async function runStamp(secret, id, until, turn) {
  const key = await crypto.subtle.importKey("raw", bytes.encode("nyx-run|" + secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return base64(await crypto.subtle.sign("HMAC", key, bytes.encode(`${id}|${until}|${turn}`))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "").slice(0, 32);
}

function runPage(row, request) {
  const b = row.body, name = escaped(b.title || b.name), words = b.text || (b.line ? "This address is for your executor, not for a browser. Copy the line below and run it there." : "This address is for an executor. There's nothing to see in a browser.");
  const color = /^#[0-9a-f]{6}$/.test(b.color) ? b.color : "", image = b.picture ? new URL(b.picture).origin : "", dark = color && [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16)).reduce((n, v, i) => n + v * [0.3, 0.59, 0.11][i], 0) < 125;
  const css = `
  .face { width: 76px; height: 76px; border-radius: 22px; object-fit: cover; box-shadow: 0 10px 30px -10px #000; }
  .letter { display: grid; place-items: center; background: var(--grad); color: ${dark ? "#fff" : "#14090f"}; font: 800 34px/1 Anybody, Figtree, sans-serif; }
  .paper h1 { overflow-wrap: anywhere; }
  .paper .say { white-space: pre-line; overflow-wrap: anywhere; }
  .paper .code pre { white-space: pre-wrap; overflow-wrap: anywhere; padding-right: 104px; }
  .links { display: grid; gap: 10px; }
  .links .go { width: 100%; }${color ? `
  :root { --a: ${color}; --m: ${color}; --b: ${color}; }
  .go { color: ${dark ? "#fff" : "#14090f"}; }
  .go:hover { color: ${dark ? "#fff" : "#14090f"}; }
  pre { color: #f3e9ee; }
  a:hover { color: var(--text); }` : ""}`;
  const body = `<main class="alone"><section class="paper">
${b.picture ? `<img class="face" src="${escaped(b.picture)}" alt="" width="76" height="76" referrerpolicy="no-referrer">` : `<span class="face letter" aria-hidden="true">${escaped([...(b.title || b.name)][0].toUpperCase())}</span>`}
<h1>${name}</h1>
<p class="say">${escaped(words)}</p>
${b.line ? `<div class="code"><pre id="line">${escaped(runLine(runSite(request, row), row.id))}</pre><button type="button" class="calm" data-copy="line">Copy</button></div>` : ""}
${b.buttons.length > 0 ? `<div class="links">${b.buttons.map((x, i) => `<a class="go${i > 0 || b.line ? " calm" : ""}" href="${escaped(x.link)}" target="_blank" rel="noopener noreferrer">${escaped(x.name)}</a>`).join("")}</div>` : ""}
</section><p class="by">Made with <a href="${SITE}" target="_blank" rel="noopener">Nyx</a></p></main>${b.line ? `
<script>${copying}</script>` : ""}`;
  return page(name, body, 200, css, { head: `<meta property="og:title" content="${name}">\n<meta property="og:description" content="${escaped(words.replace(/\s+/g, " ").slice(0, 200))}">${b.picture ? `\n<meta property="og:image" content="${escaped(b.picture)}">` : ""}`, images: image, color });
}
const noRun = () => card("Nothing here", "<h1>Nothing here</h1><p>This page doesn't exist. Check the address.</p>", 404);

// a few are counted together, so a busy script doesn't use up what a free database takes
function countRun(db, id, what) {
  const now = Date.now(), one = runTally.get(id) || { loads: 0, views: 0, last: 0, since: now };
  one[what]++;
  if (what === "loads") one.last = Math.floor(now / 1000);
  runTally.set(id, one);
  if (!gate && one.loads + one.views < 20 && one.loads + one.views > 1 && now - one.since < 60000) return null;
  runTally.set(id, { loads: 0, views: 0, last: 0, since: now });
  return db.prepare("UPDATE scripts SET loads = loads + ?2, views = views + ?3, last = MAX(last, ?4) WHERE id = ?1").bind(id, one.loads, one.views, one.last).run();
}

async function serveRun(request, env, ctx, secret, found) {
  const [, typed, until, turn, stamp] = found, id = typed.toLowerCase(), db = env.DB, now = Math.floor(Date.now() / 1000), soon = (work) => ctx && ctx.waitUntil && ctx.waitUntil(quietly(work));
  const plain = () => isBrowser(request.headers, false);
  if (await tooFast(request, null, 300, "/run")) return plain() ? card("Too many tries", "<h1>Too many tries</h1><p>Wait a minute and try again.</p>", 429) : luaSays("Too many starts at once. Wait a minute and try again.");
  let row = null;
  try {
    await prepare(db);
    row = runOf(await db.prepare("SELECT * FROM scripts WHERE id = ?").bind(id).first());
    if (row) runRows.set(id, row);
    else runRows.delete(id);
  } catch (problem) {
    // the database is away for a moment: what was handed out last is still right
    console.error(problem);
    row = runRows.get(id) || null;
    if (!row) return plain() ? card("Try again", "<h1>Try again in a moment</h1><p>The server has a problem right now.</p>", 503) : luaSays("The script can't be loaded right now. Try again in a moment.");
  }
  if (isBrowser(request.headers, !!row && row.body.tools)) {
    if (!row) return noRun();
    soon(() => countRun(db, id, "views"));
    if (row.body.page === "away" && webLink(row.body.away)) return new Response(null, { status: 302, headers: { Location: row.body.away, "Cache-Control": "no-store", "Referrer-Policy": "no-referrer" } });
    return row.body.page === "empty" ? noRun() : runPage(row, request);
  }
  if (!row) return luaSays("There's no script at this address. Get the newest line from where you found it.");
  const { body } = row;
  if (!body.on) return luaSays(`${body.name}: ${body.said || "This script is turned off right now."}`);
  if (!row.mark) return luaSays(`${body.name}: there's no script here yet.`);
  if (body.from === "github" && Date.now() - runLooked > 60000) {
    runLooked = Date.now();
    soon(() => lookRuns(db, secret));
  }
  if (body.steps && secret.length >= 12) {
    const fine = !!stamp && parseInt(until, 36) >= now && (await same(stamp, await runStamp(secret, id, until.toLowerCase(), turn.toLowerCase())));
    if (!fine) {
      const next = stamp ? (parseInt(turn, 36) || 0) + 1 : 0;
      if (next > 2) return luaSays(`${body.name}: the script didn't load in time. Start it again.`);
      const end = (now + RUN_LASTS).toString(36), to = `${runSite(request, row)}/run/${id}/${end}.${next}.${await runStamp(secret, id, end, String(next))}`;
      return luaBack(`local run, problem = loadstring(game:HttpGet("${to}"))\nif not run then\n\twarn(${luaText(body.name + ": ")} .. tostring(problem))\n\treturn\nend\nreturn run(...)\n`);
    }
  }
  const code = await readRun(db, row.mark, row.size).catch((problem) => {
    console.error(problem);
    return null;
  });
  if (!code) return luaSays(`${body.name}: the script can't be loaded right now. Try again in a moment.`);
  soon(() => countRun(db, id, "loads"));
  return luaBack(code);
}

const TO_RUN = "Only admins of this Discord server can change script links.";
async function newRun(db, said, request) {
  if ((await db.prepare("SELECT COUNT(*) AS n FROM scripts").first()).n >= RUNS_MOST) throw trouble(`${RUNS_MOST} script links are the most.`);
  const body = runFrom(said, RUN), id = await runName(db, typeof said.id === "string" && /[a-z0-9]/i.test(said.id) ? said.id : body.name), now = Math.floor(Date.now() / 1000), site = runSite(request, null);
  if (!isHome(site)) body.site = site;
  await db.prepare("INSERT INTO scripts (id, made, changed, mark, size, loads, views, last, body) VALUES (?, ?, ?, '', 0, 0, 0, 0, ?)").bind(id, now, now, JSON.stringify(body)).run();
  return oneRun(db, id);
}
async function hubRun(db, bot, secret, row, typed) {
  const at = hubFile(typed), token = await gitToken(bot, secret), next = { ...row, body: { ...row.body, from: "github", repo: at.name, path: at.path, branch: at.branch, etag: "", file: "", why: "" } };
  const found = await fetchRun(next.body, token);
  return storeRun(db, next, found.data, { etag: found.etag, hidden: await hubHidden(at.name, token) });
}
async function dropRun(db, row) {
  await db.batch([db.prepare("DELETE FROM scripts WHERE id = ?").bind(row.id), db.prepare("DELETE FROM code WHERE mark = ?").bind(row.mark)]);
  runRows.delete(row.id);
  runCode.delete(row.mark);
}
// a link that was only half made doesn't stay behind
async function madeRun(db, row, fresh, work) {
  try {
    return await work();
  } catch (problem) {
    if (fresh) await dropRun(db, row);
    throw problem;
  }
}

const saySize = (n) => (n >= 1e6 ? `${Number((n / 1e6).toFixed(1))} MB` : `${Math.max(1, Math.round(n / 1000))} KB`);
function runForm(row, what) {
  if (what === "hub") return form("run|nyx|hub", "Script from GitHub", [{ id: "name", label: "Name", about: "People see it on the page", most: 60, must: true, hint: "My script" }, { id: "link", label: "The file on GitHub", about: "Its address, or your whole loadstring", most: 300, must: true, hint: "https://github.com/you/script/blob/main/script.lua" }]);
  const b = row.body, [one = {}] = b.buttons;
  return form("run|nyx|page:" + row.id, "What a browser shows", [
    { id: "title", label: "Title", about: "Empty is the name", most: 80, start: b.title }, { id: "text", label: "Text", about: "Empty is a normal text", most: 600, long: true, start: b.text },
    { id: "words", label: "Words on the button", most: 30, start: one.name, hint: "Join the Discord" }, { id: "link", label: "Where the button leads", most: 500, start: one.link, hint: "https://discord.gg/yourserver" },
    { id: "away", label: "Send them to your own website instead", about: "Empty shows the page", most: 500, start: b.page === "away" ? b.away : "", hint: "https://" },
  ]);
}

// the same in Discord, for /script
async function loaders({ db, bot, secret, draw, tell, chief, request }, key, values) {
  if (!chief) throw trouble(TO_RUN);
  const { card, button, face } = draw, [what, arg = "", more = ""] = key.split(":"), go = (words, spot, to, style) => button(words, spot, "run|nyx|" + to, style);
  const did = (words, row, spot = "gear") => tell({ spot, did: `${words} **${clean(row.body.name)}**`, lines: [] }, "settings");
  let id = what === "pick" ? (values.list || [])[0] : arg, said = "";
  if (what === "hub") {
    const row = await newRun(db, { name: values.name || "" }, request);
    await madeRun(db, row, true, () => hubRun(db, bot, secret, row, values.link || ""));
    did("made the script link", row, "rocket");
    [id, said] = [row.id, "It's ready. Put the new line where people get your script."];
  } else if (what === "upload") {
    const name = label(values.name || "", 60), file = values.file || {}, old = (await allRuns(db)).find((r) => r.id === name || r.body.name.toLowerCase() === name.toLowerCase()), row = old || (await newRun(db, { name }, request));
    if (!(file.size <= runMost())) throw trouble(`A script can be up to ${runMost() / 1e6} MB here.`);
    await madeRun(db, row, !old, async () => {
      const back = await fetch(file.url, { signal: AbortSignal.timeout(20000) }).catch(() => null);
      if (!back || !back.ok) throw trouble("Your file didn't load. Try again in a moment.");
      return storeRun(db, row, new Uint8Array(await back.arrayBuffer()), { from: "file", file: label(file.filename, 80), repo: "", path: "", branch: "", etag: "", hidden: false });
    });
    did(old ? "put up a new version of" : "made the script link", row, "rocket");
    [id, said] = [row.id, old ? "Everyone who starts it now gets the new one. The line stays the same." : "It's ready. Put the new line where people get your script."];
  }
  if (id && !["list", "hub", "upload", "pick"].includes(what)) {
    const row = await oneRun(db, id);
    if (what === "page") {
      const away = (values.away || "").trim(), rest = row.body.buttons.slice(1), first = (values.link || "").trim() ? [{ name: values.words || "", link: values.link }] : [];
      const body = runFrom({ title: values.title || "", text: values.text || "", buttons: [...first, ...rest], ...(away ? { page: "away", away } : { page: row.body.page === "away" ? "own" : row.body.page }) }, row.body);
      await keepRun(db, { ...row, body });
      did("changed the page of", row);
      said = "Saved.";
    } else if (what === "pull") {
      const next = await pullRun(db, row, await gitToken(bot, secret), true);
      if (next) did("got the newest version of", row, "refresh");
      said = next ? "Everyone who starts it now gets the new one." : "It's the newest one already.";
    } else if (what === "off" || what === "on") {
      await keepRun(db, { ...row, body: { ...row.body, on: what === "on" } });
      did(what === "on" ? "switched on the script link" : "switched off the script link", row, what);
      said = what === "on" ? "It loads again." : "Nobody can load it until you switch it on again.";
    } else if (what === "drop") {
      if (more !== "sure") return card("warn", "Delete this script link?", [`**${clean(row.body.name)}** stops loading for everyone who has its line. This can't be undone.`], [[go("Delete it", "trash", `drop:${row.id}:sure`, 4), go("Keep it", "server", "one:" + row.id)]], RED);
      await dropRun(db, row);
      did("deleted the script link", row, "trash");
      [id, said] = ["", "Deleted."];
    }
  }
  if (!id) {
    const rows = await allRuns(db);
    return card("server", "Script links", [
      said && `${face("ok")} ${said}`,
      rows.map((r) => `**${clean(r.body.name)}** ${r.mark ? saySize(r.size) : "empty"}${r.body.on ? "" : ", switched off"}, loaded **${big(r.loads)}** ${r.loads === 1 ? "time" : "times"}${r.body.why ? `\n${face("warn")} ${clean(r.body.why, 200)}` : ""}`).join("\n") || "Executors get your script from your own server, and a browser gets a website instead of the code.\nType **/script upload**, or take it from GitHub.",
    ], [rows.length > 0 ? [{ type: 3, custom_id: "run|nyx|pick", placeholder: "Open one", options: rows.map((r) => ({ label: r.body.name, value: r.id, description: "/run/" + r.id })) }] : [], [go("From GitHub", "new", "form:hub", rows.length > 0 ? 2 : 1), button("Panel", "list", "panel")]]);
  }
  const row = await oneRun(db, id), { body } = row, v = runView(row, request), hub = body.from === "github";
  return card(body.on ? "server" : "off", clean(body.name), [
    said && `${face("ok")} ${said}`,
    isHome(v.url) ? "Open it in the Nyx app to see the line for your script." : boxed(v.code, 600),
    [
      hub ? `${face("server")} From **${clean(body.repo, 140)}**, ${clean(body.path, 200)}` : body.file && `${face("note")} From the file **${clean(body.file)}**`, row.mark ? `${face("time")} ${saySize(row.size)}, changed <t:${row.changed}:R>` : `${face("warn")} There's no script in it yet`,
      `${face("rocket")} Loaded **${big(row.loads)}** ${row.loads === 1 ? "time" : "times"}, opened in a browser **${big(row.views)}** ${row.views === 1 ? "time" : "times"}`, !body.on && `${face("off")} Switched off`,
      body.why && `${face("warn")} ${clean(body.why, 300)} People still get the version from before.`, hub && !body.hidden && `${face("warn")} This repo is public, so everybody can still read the code on GitHub. Make it private there.`,
    ].filter(Boolean).join("\n"),
  ], [
    [...(isHome(v.url) ? [] : [{ type: 2, style: 5, label: "Open the page", url: v.url }]), go("Change the page", "note", "form:" + row.id), hub && go("Get the newest", "refresh", "pull:" + row.id)].filter(Boolean),
    [body.on ? go("Switch it off", "off", "off:" + row.id) : go("Switch it on", "on", "on:" + row.id, 3), go("Delete it", "trash", "drop:" + row.id, 4), go("All script links", "list", "list")],
  ], body.on ? undefined : EMBER);
}

// and in the app
async function deskRuns({ db, bot, secret, request, tell }, ask) {
  const { what } = ask, did = (words, row, spot = "gear") => tell({ spot, did: `${words} **${clean(row.body.name)}**`, lines: [] }, "settings"), back = async (row, more = {}) => answer({ ok: true, run: runView(row, request), ...more });
  if (what === "runs") return answer({ ok: true, runs: (await allRuns(db)).map((r) => runView(r, request)), site: runSite(request, null), token: !!bot.rows.gittoken, bytes: runMost(), most: RUNS_MOST, pages: Object.entries(RUN_PAGES).map(([id, [name, about]]) => ({ id, name, about })), quick: !!gate });
  if (what === "run-token") {
    const typed = typeof ask.token === "string" ? ask.token.replace(/\s+/g, "") : "";
    if (typed && !/^[\w-]{20,300}$/.test(typed)) throw trouble("That isn't a GitHub token. It starts with github_pat_ or ghp_.");
    if (typed) {
      const { status } = await fetch("https://api.github.com/rate_limit", { headers: { "User-Agent": "nyx-server", Authorization: "Bearer " + typed }, signal: AbortSignal.timeout(10000) }).catch(() => ({ status: 0 }));
      if (status === 401) throw trouble("GitHub doesn't know this token. Copy it again.");
      if (status === 0) throw trouble("GitHub didn't answer. Try again in a moment.");
      await saveBot(db, "gittoken", await seal(typed, secret));
    } else await db.prepare("DELETE FROM bot WHERE name = 'gittoken'").run();
    return answer({ ok: true });
  }
  if (what === "run-new") {
    const row = await newRun(db, ask.run && typeof ask.run === "object" ? ask.run : {}, request);
    if (typeof ask.link !== "string") return back(row);
    const next = await madeRun(db, row, true, () => hubRun(db, bot, secret, row, ask.link));
    did("made the script link", next, "rocket");
    return back(next);
  }
  const row = await oneRun(db, ask.id);
  if (what === "run-set") {
    const body = runFrom(ask.run && typeof ask.run === "object" ? ask.run : {}, row.body), site = runSite(request, null);
    await keepRun(db, { ...row, body: { ...body, site: isHome(site) ? body.site : site } });
    if (body.on !== row.body.on) did(body.on ? "switched on the script link" : "switched off the script link", row, body.on ? "on" : "off");
    else did("changed the script link", row);
    return back(await oneRun(db, row.id));
  }
  if (what === "run-put") {
    const next = await putRun(db, row, ask);
    if (!next.row) return answer({ ok: true, mark: next.mark });
    did(row.mark ? "put up a new version of" : "made the script link", next.row, "rocket");
    return back(next.row);
  }
  if (what === "run-hub") {
    const next = await hubRun(db, bot, secret, row, String(ask.link || ""));
    did("changed where the script comes from, for", next);
    return back(next);
  }
  if (what === "run-pull") {
    if (row.body.from !== "github") throw trouble("This one is from a file. Put up a new file instead.");
    const next = await pullRun(db, row, await gitToken(bot, secret), true), hidden = await hubHidden(row.body.repo, await gitToken(bot, secret)), now_ = await oneRun(db, row.id);
    if (now_.body.hidden !== hidden) await keepRun(db, { ...now_, body: { ...now_.body, hidden } });
    if (next) did("got the newest version of", row, "refresh");
    return back(await oneRun(db, row.id), { fresh: !!next });
  }
  if (what === "run-drop") {
    await dropRun(db, row);
    did("deleted the script link", row, "trash");
    return answer({ ok: true });
  }
  return answer({ ok: false, message: "Unknown request." }, 400);
}

const DESKS = { err: brokenOnes, sw: switches, mn: notes, gift: giveaways, cust: customers, run: loaders };

// the forms behind their buttons
async function formOf(db, name, id, bot) {
  if (name === "mn") {
    const note = id && id !== "new" ? (await menuNow(db)).notes.find((n) => n.id === id) : null;
    if (id && id !== "new" && !note) throw trouble("This announcement is gone. Write a new one.");
    return noteForm(note, "", bot && bot.look.game);
  }
  if (name === "run") return runForm(id === "hub" ? null : await oneRun(db, id), id);
  return name === "sw" ? offForm(await menuNow(db), id) : giftForm(id && id !== "new" ? await oneGift(db, id) : null);
}

const shaped = (from, saved) => ({ ...from, ...Object.fromEntries(Object.entries(saved && typeof saved === "object" ? saved : {}).filter(([k, v]) => Object.hasOwn(from, k) && v !== null && typeof v === typeof from[k] && Array.isArray(v) === Array.isArray(from[k]))) });

function roomsOf(plan) {
  const list = (TEMPLATES[plan.kind] || TEMPLATES.hub)[3], level = Math.max(0, Object.keys(HOW_BIG).indexOf(plan.size));
  const from = new Map(list.split(" ").filter(Boolean).map((word) => [word.replace(/[+*]$/, ""), word.endsWith("*") ? 2 : word.endsWith("+") ? 1 : 0]));
  const known = Object.entries(ROOMS).map(([id, [part, icon, name, see, topic, more]]) => ({ id, part, icon, name, see, topic, ...more, given: from.has(id) && from.get(id) <= level }));
  const all = [...known, ...plan.more.map((r) => ({ ...r, own: true, given: true }))], spot = (r) => { const at = plan.order.indexOf(r.id); return at < 0 ? 1e6 + all.indexOf(r) : at; };
  return all.map((r) => ({ ...r, was: r.name, ...plan.edit[r.id], on: plan.rooms[r.id] ?? (r.given || (r.id === "works" && plan.works.length + plan.broken.length > 0)), at: spot(r) })).sort((a, b) => a.at - b.at);
}

function ranksOf(plan, rooms) {
  const on = (id) => rooms.some((r) => r.id === id && r.on), some = (see) => rooms.some((r) => r.on && r.see === see), picks = on("roles");
  const needed = {
    lead: some("team") || on("tickets"), mod: some("team") && plan.kind !== "tickets", aid: on("tickets") || on("help") || on("wait"), dev: ["hub", "test"].includes(plan.kind) && plan.size !== "small", customer: some("customer"), tester: some("tester"), member: plan.gate,
    pnews: picks && on("news"), pup: picks && on("updates"), pstat: picks && on("status"), pgift: picks && on("gifts"), pev: picks && on("events"),
  };
  const known = Object.entries(RANKS).map(([id, [name, color, kind, about]]) => {
    const own = plan.roles[id] || {};
    return { id, name: own.name || name, was: name, color: own.color ?? color, icon: own.icon || RANK_ICONS[id] || "", kind, about, on: own.on ?? !!needed[id] };
  });
  return [...known, ...Object.entries(plan.roles).filter(([id, r]) => !Object.hasOwn(RANKS, id) && r && r.name).map(([id, r]) => ({ id, name: r.name, was: r.name, color: r.color || 0, icon: r.icon || "", kind: r.team ? "team" : r.pick === false ? "give" : "pick", about: "", on: r.on !== false, own: true }))];
}

// the name a channel gets in Discord
function styled(plan, room) {
  const voice = VOICE.includes(room.see), name = voice ? room.name.trim() : room.name.trim().toLowerCase().replace(/\s+/g, "-"), icon = room.icon.trim();
  if (!icon || plan.front === "none") return name.slice(0, 100);
  return (plan.front === "box" ? `\u300C${icon}\u300D${name}` : `${icon}${{ dot: "\u30FB", bar: "\u2503", line: "\u2502", dash: voice ? " " : "-" }[plan.front] || "\u30FB"}${name}`).slice(0, 100);
}

function headed(plan, icon, name) {
  return ({ caps: name.toUpperCase(), face: `${icon} ${name}`, lines: `\u2500\u2500 ${name} \u2500\u2500`, stars: `\u2726 ${name} \u2726`, box: `[ ${name} ]` }[plan.head] || name).trim().slice(0, 100);
}

const guilds = new Map();
async function guildNow(token, id, hurry) {
  const kept = guilds.get(id);
  if (hurry && kept && Date.now() - kept.at < 60000) return kept;
  const get = (path) => discord(token, "GET", path), [guild, channels, app] = await Promise.all([get(`/guilds/${id}`), get(`/guilds/${id}/channels`), get("/applications/@me")]);
  const me = app.ok && app.data && app.data.bot && app.data.bot.id ? { ok: true, data: app.data.bot } : await get("/users/@me");
  if (!guild.ok || !channels.ok || !me.ok) throw trouble("The bot isn't in your Discord server anymore. Add it again first.");
  const mine = await get(`/guilds/${id}/members/${me.data.id}`), has = [id, ...((mine.ok && mine.data.roles) || [])], g = guild.data, held = g.roles.filter((r) => has.includes(r.id));
  const sum = held.reduce((all, r) => all | BigInt(r.permissions || "0"), 0n);
  const own = g.roles.find((r) => r.managed && has.includes(r.id) && r.tags && r.tags.bot_id === me.data.id), low = g.roles.filter((r) => !r.managed && r.id !== id && BigInt(r.permissions || "0") & may("view")).sort((a, b) => a.position - b.position)[0];
  const now = {
    at: Date.now(), id, name: g.name, reads: !!(Number(app.data && app.data.flags) & ALLOWED_TEXT), icon: g.icon, banner: g.banner, splash: g.splash, features: g.features || [], afk: g.afk_channel_id, rules: g.rules_channel_id, calm: g.default_message_notifications, me: me.data.id, can: sum & 8n ? (1n << 60n) - 1n : sum, own: own ? BigInt(own.permissions || "0") : 0n,
    // where @everyone sees nothing, people get a role that lets them in
    crowd: [id, ...(low && !(BigInt((g.roles.find((r) => r.id === id) || {}).permissions || "0") & may("view")) ? [low.id] : [])], roles: g.roles, channels: channels.data,
  };
  if (guilds.size > 20) guilds.clear();
  guilds.set(id, now);
  return now;
}

function openTo(guild, channel) {
  let can = guild.roles.filter((r) => guild.crowd.includes(r.id)).reduce((sum, r) => sum | BigInt(r.permissions || "0"), 0n);
  for (const id of guild.crowd) {
    const rule = (channel.permission_overwrites || []).find((o) => o.id === id);
    if (rule) can = (can & ~BigInt(rule.deny || "0")) | BigInt(rule.allow || "0");
  }
  return (can & may("view")) !== 0n;
}

// names count as the same without their emojis and dashes, and in other alphabets when they're written the same
const alike = (a, b) => a.trim().toLowerCase() === b.trim().toLowerCase() || (plain(a) !== "" && plain(a) === plain(b));

// a staff log that everyone could see gets hidden, unless somebody wants it open. The stats and the activity stay the way they are
const hides = (plan, r) => plan.hide[r.id] ?? r.id === "log";

// puts the plan and what's already in the server together. Nothing is changed here
function layout(bot, plan, guild) {
  const built = bot.built.guild === guild.id ? bot.built : BUILT, { ids, made } = built, by = new Map(guild.channels.map((c) => [c.id, c])), taken = new Set(), there = new Map(), place = bot.place && bot.place.guild === guild.id ? bot.place : {};
  const rooms = roomsOf(plan), wanted = rooms.filter((r) => r.on || (r.place && plan.rooms[r.id] !== false && !["tickets", "team", "own"].includes(plan.kind))), fits = (r, c) => (VOICE.includes(r.see) ? c.type === 2 : [0, 5, 15].includes(c.type));
  const use = (r, c) => {
    if (!c || taken.has(c.id) || there.has(r.id) || !fits(r, c)) return;
    there.set(r.id, c);
    taken.add(c.id);
  };
  for (const r of wanted) use(r, by.get(plan.use[r.id]));
  for (const r of wanted) if (plan.use[r.id] !== "new" || made.channels.includes(ids[r.id])) use(r, by.get(ids[r.id]));
  for (const r of wanted) if (r.place && plan.use[r.id] !== "new") use(r, by.get(place[r.place]));
  const known = { rules: guild.rules, afk: guild.afk };
  for (const r of wanted) if (known[r.id] && plan.use[r.id] !== "new") use(r, by.get(known[r.id]));
  for (const r of wanted) {
    if (there.has(r.id) || plan.use[r.id] === "new") continue;
    const names = [r.name, r.was, ...(r.like || "").split(" ")].filter(Boolean), free = guild.channels.filter((c) => !taken.has(c.id) && fits(r, c) && (r.place || openTo(guild, c) !== HIDDEN.includes(r.see)));
    use(r, names.map((name) => free.find((c) => alike(c.name, name))).find(Boolean));
  }
  const now = (id) => by.get(id) || null, mine = (c) => !!c && made.channels.includes(c.id), kept = new Set(), out = [];
  const full = wanted.filter((r) => r.on || there.has(r.id)).map((r) => {
    const c = there.get(r.id) || null, voice = VOICE.includes(r.see), open = !!c && !mine(c) && r.part === "team" && openTo(guild, c) && !hides(plan, r), rename = !c || mine(c) || plan.restyle || !!(plan.edit[r.id] || {}).name;
    const type = c ? c.type : voice ? 2 : r.forum && guild.features.includes("COMMUNITY") ? 15 : r.news && guild.features.includes("NEWS") ? 5 : 0;
    return { ...r, part: open ? "news" : r.part, now: c, mine: mine(c), open, voice, type, title: rename ? styled(plan, r) : c.name, limit: r.limit || 0, slow: voice ? 0 : r.slow || 0 };
  });
  for (const [id, [icon, name, like]] of Object.entries(SECTIONS)) {
    const inside = full.filter((r) => r.part === id);
    if (inside.length === 0) continue;
    const own = plan.edit["#" + id] || {}, said = own.name || name, face = own.icon ?? icon, words = [said, name, ...like.split(" ")], old = now(ids["#" + id]) || guild.channels.find((c) => c.type === 4 && !kept.has(c.id) && !Object.values(ids).includes(c.id) && words.some((w) => alike(c.name, w)) && (id !== "team" || !openTo(guild, c))) || null;
    if (old) kept.add(old.id);
    out.push({ id, icon: face, name: said, now: old, mine: mine(old), title: headed(plan, face, said), rooms: inside });
  }
  const flow = plan.order.filter((id) => id[0] === "#").map((id) => id.slice(1)), spot = (g) => (flow.includes(g.id) ? flow.indexOf(g.id) : 100 + Object.keys(SECTIONS).indexOf(g.id));
  out.sort((a, b) => spot(a) - spot(b));
  const extra = (id, icon, name) => {
    const old = now(ids["#" + id]);
    if (old) kept.add(old.id);
    const said = (plan.edit["#" + id] || {}).name || name;
    return { id, icon, name: said, now: old, mine: mine(old), title: headed(plan, icon, said), rooms: [], hidden: true };
  };
  const desk = full.some((r) => r.id === "tickets") ? extra("desk", "\u{1F4E8}", "Open tickets") : null, rest = guild.channels.filter((c) => c.type !== 4 && !taken.has(c.id) && c.parent_id !== (ids["#desk"] || "-")), leave = rest.filter((c) => !ids["#old"] || c.parent_id !== ids["#old"]);
  const old = plan.rest === "archive" && rest.length > 0 ? { ...extra("old", "\u{1F4E6}", "Archive"), hidden: false } : null;
  if (desk) out.splice(out.findIndex((g) => g.id === "team") >= 0 ? out.findIndex((g) => g.id === "team") : out.length, 0, desk);
  if (old) out.push(old);
  const roles = ranksOf(plan, rooms).filter((r) => r.on).map((r) => {
    const own = guild.roles.find((x) => x.id === ids["@" + r.id]) || guild.roles.find((x) => x.id !== guild.id && !x.managed && alike(x.name, r.name)) || null;
    return { ...r, now: own, mine: !!own && made.roles.includes(own.id) };
  });
  for (const r of full) if (r.id === "roles" && !roles.some((x) => x.kind === "pick")) r.mute = true;
  return { rooms: full, groups: out, roles, rest, leave };
}

// ---- building it ----
const WHY = { 50013: "The bot isn't allowed to do that.", 50001: "The bot can't see that channel. In the channel's settings, give the bot View Channel.", 30013: "Discord allows 500 channels in a server, and this one is full.", 30005: "Discord allows 250 roles in a server, and this one is full.", 60003: "Discord wants whoever owns the bot to have two-factor login for that." };
async function change(work, method, path, body, files) {
  work.asked = (work.asked || 0) + 1;
  const back = await discord(work.token, method, path, body, files);
  if (back.ok) return back.data;
  const { code, message } = back.data || {};
  throw Object.assign(trouble(WHY[code] || `Discord said no${message ? `: ${String(message).slice(0, 150)}` : "."}`), { code, status: back.status });
}

const teamOf = (bot, built) => [...new Set([...Object.keys(built.ids).filter((id) => id[0] === "@" && ((RANKS[id.slice(1)] || [])[2] === "team" || (built.team || []).includes(id.slice(1)))).map((id) => built.ids[id]), ...((bot.place && bot.place.guild === built.guild && bot.place.roles) || [])])];

// who can do what in a channel. The bot can only hand out what it may do itself
function rulesFor({ bot, plan, guild, built }, see, { quiet, start, people = [], voice, shut } = {}) {
  const list = new Map(), set = (id, type, yes, not = "") => {
    const allow = may(yes) & guild.can, deny = may(not) & guild.can & ~allow;
    if (id && (allow | deny) !== 0n) list.set(id, { id, type, allow: String(allow), deny: String(deny) });
  };
  const team = teamOf(bot, built), member = plan.gate && !start && built.ids["@member"], write = "view send history links files inside", watch = "view history", shy = member ? " view" : "", all = (not) => set(guild.id, 0, "", (not + shy).trim()), staff = (yes, not) => team.forEach((id) => set(id, 0, yes, not));
  if (see === "read") {
    all("send threads own inside");
    staff("send inside" + shy);
    set(guild.me, 1, write);
  } else if (see === "open" || see === "talk") {
    if (member) {
      all("");
      staff("view");
      set(guild.me, 1, "view");
    }
  } else if (see === "wait" || see === "afk") {
    all("talk video");
    if (see === "wait") staff("talk move mute" + shy);
    else if (member) staff("view");
    // "Rules first" hides it from everyone without the role, and the bot would be one of them
    if (member) set(guild.me, 1, "view join");
  } else if (see === "call") {
    all("join");
    staff("join talk video move mute" + shy);
    if (member) set(guild.me, 1, "view join");
  } else if (see === "crew") {
    set(guild.id, 0, "", "view join");
    staff("view join talk video move mute");
    set(guild.me, 1, "view join");
  } else {
    set(guild.id, 0, "", see === "ticket" && voice ? "view join" : "view");
    if (see === "customer" || see === "tester") set(built.ids["@" + see], 0, quiet ? watch : write, quiet ? "send" : "");
    if (see !== "desk") staff(quiet && see === "team" ? watch : voice ? "view join talk video move mute" : write, quiet && see === "team" ? "send" : "");
    for (const id of people) set(id, 1, voice ? "view join talk video" : shut ? watch : write, shut ? "send" : "");
    set(guild.me, 1, voice ? "view join" : write);
  }
  if (member && !HIDDEN.includes(see) && !["desk", "ticket"].includes(see)) set(member, 0, "view");
  return [...list.values()];
}
const seeOf = (id) => ({ start: "read", news: "read", keys: "read", customers: "customer", test: "tester", team: "team", desk: "desk" })[id] || "open";

// what the bot has to be allowed for this plan, and what of it is missing
function needs(plan, drawn, guild) {
  const has = (see) => drawn.rooms.some((r) => see.includes(r.see)), on = (id) => drawn.rooms.some((r) => r.id === id);
  const must = ["view", "send", "links", "files", "history", "channels", "roles", ...(has(["read"]) ? ["threads", "own", "inside"] : []), ...(has(["wait", "call", "crew", "afk"]) ? ["join", "talk", "video", "move", "mute"] : []), ...(on("tickets") ? ["inside"] : []), ...(drawn.roles.some((r) => r.id === "mod") ? ["clean", "tend", "time", ...(plan.tough ? ["kick", "ban"] : [])] : [])];
  const nice = Object.values(dressed(plan, drawn, guild)).some((v) => v !== "off") ? ["server"] : [];
  const lacks = (list) => [...new Set(list)].filter((name) => !(may(name) & guild.can));
  return { must: lacks(must), nice: lacks(nice), all: [...new Set([...must, "server", "everyone", "faces"])] };
}
const inviteTo = (bot, guild, names) => `https://discord.com/oauth2/authorize?client_id=${bot.app.id}&scope=bot+applications.commands&permissions=${may(names.join(" ")) | guild.own | 150528n}&guild_id=${guild.id}&disable_guild_select=true`;

// the server's own pictures and settings. One that's there already stays, unless somebody picked another
function dressed(plan, drawn, guild, built = BUILT, color = 0) {
  const out = {}, has = (name) => guild.features.includes(name), moving = ["moving", "own"].includes(plan.pics), pick = (id, there, ok, lively) => {
    const own = plan.art[id] === "all" ? plan.art.all : plan.art[id];
    if (own === "none" || (!own && ((there && !built.dress[id]) || plan.pics === "none"))) return;
    if (ok || own) out[id] = !ok ? "off" : /^(https?|own):/.test(own || "") ? own : lively && (own === "moving" || (!own && moving)) ? "moving" : "still";
  };
  pick("icon", guild.icon, true, has("ANIMATED_ICON"));
  pick("banner", guild.banner, has("BANNER"), has("ANIMATED_BANNER"));
  pick("splash", guild.splash, has("INVITE_SPLASH"), false);
  if (["tickets", "team"].includes(plan.kind)) for (const id of DRESS) if (!plan.art[id]) delete out[id];
  for (const id of DRESS) if (out[id] && guild[id] && built.dress[id] === `${out[id]} ${color}`) delete out[id];
  if (plan.calm && guild.calm === 0 && built.was.guild.calm === undefined && !["tickets", "team"].includes(plan.kind)) out.calm = true;
  if (!guild.afk && drawn.rooms.some((r) => r.id === "afk" && r.on)) out.afk = true;
  return out;
}

// the pictures only use one row of colors, from dark to bright, so a new color is a new row
function rowOf(color, i) {
  const v = (i >> 3) / 31, h = (i & 7) / 7, rgb = [16, 8, 0].map((n) => ((color >> n) & 255) / 255), top = Math.max(...rgb), low = Math.min(...rgb), gray = top - low < 0.08;
  const turned = gray ? rgb : [rgb[0] * 0.72 + rgb[1] * 0.28, rgb[1] * 0.72 + rgb[2] * 0.28, rgb[2] * 0.72 + rgb[0] * 0.28], mid = rgb.map((x, k) => x + (turned[k] - x) * h), night = [0.035, 0.035, 0.07].map((x, k) => x + mid[k] * 0.05);
  return mid.map((x, k) => Math.round(255 * (v < 0.6 ? night[k] + (x - night[k]) * (v / 0.6) ** 1.25 : x + (1 - x) * ((v - 0.6) / 0.4))));
}

function crc(list) {
  let sum = -1;
  for (const b of list) {
    sum ^= b;
    for (let i = 0; i < 8; i++) sum = (sum >>> 1) ^ (0xedb88320 & -(sum & 1));
  }
  return (sum ^ -1) >>> 0;
}

function tinted(list, color) {
  const row = Uint8Array.from({ length: 768 }, (_, i) => rowOf(color, Math.floor(i / 3))[i % 3]);
  if (list[0] === 0x47) {
    if ((list[10] & 0x87) === 0x87) list.set(row, 13);
    return list;
  }
  const view = new DataView(list.buffer, list.byteOffset, list.byteLength);
  for (let at = 8; at + 12 <= list.length; at += 12 + view.getUint32(at)) {
    if (String.fromCharCode(...list.subarray(at + 4, at + 8)) !== "PLTE" || view.getUint32(at) !== 768) continue;
    list.set(row, at + 8);
    view.setUint32(at + 776, crc(list.subarray(at + 4, at + 776)));
    break;
  }
  return list;
}

const DRAWN = ["welcome", "rules", "roles", "faq", "getkey", "howto", "works", "prices", "buy", "tickets", "crew"], DRESS = ["icon", "banner", "splash"], WEARS = ["banner", "splash"];
const colorOf = (bot, plan) => (plan.color >= 0 ? plan.color : bot.look.color);
// a title in somebody's own words gets the picture without words in it
// what the message in a channel says before channels and lists are filled in. bare: somebody took all of the text out
const wrote = (plan, id) => !!(plan.texts[id] || {}).text || !!(plan.texts[id] || {}).bare;
// the bot's own words for a channel. The ones about executors go by what was picked
const firstOf = (plan, id) => {
  const [title, text] = SAID[id] || ["", ""];
  if (id !== "works") return [title, text];
  const some = plan.broken.length > 0 ? text : text.replace("Not on either list?", "Not on the list?");
  return [title, !plan.checks ? some : some.replace("are often missing functions the script needs.", "are missing the functions the script needs. It checks on launch and refuses to load rather than half-run.").replace("you're good.\nIf it doesn't, tell us", "you're good. If it doesn't, the script names the missing function.\nTell us")];
};
const rawOf = (plan, id) => {
  const own = plan.texts[id] || {}, [title, text] = firstOf(plan, id);
  return { title: own.title ?? title, text: own.bare ? "" : own.text || text };
};
const drawnFor = (plan, id) => (!DRESS.includes(id) && (!DRAWN.includes(id) || (plan.texts[id] || {}).title) ? "plain" : id);
const noArt = (say) => Object.assign(trouble(say), { code: "art" });
async function artOf(work, id, how, from = id) {
  const { db, bot, plan } = work;
  work.asked = (work.asked || 0) + 1;
  if (/^https?:/.test(how)) {
    const back = await fetch(how, { signal: AbortSignal.timeout(15000) }).catch(() => null), type = ((back && back.headers.get("Content-Type")) || "").split(";")[0], bytes_ = back && back.ok ? new Uint8Array(await back.arrayBuffer()) : new Uint8Array();
    if (!/^image\/(png|jpeg|gif|webp)$/.test(type) || bytes_.length < 50) throw noArt("One of your pictures didn't load. Check its link.");
    if (bytes_.length > 9e6) throw noArt("One of your pictures is bigger than 9 MB.");
    return { type, name: `${id}.${type.slice(6).replace("jpeg", "jpg")}`, bytes: bytes_ };
  }
  if (how.startsWith("own:")) {
    const row = await db.prepare("SELECT type, data FROM pictures WHERE name = ?").bind(from).first();
    if (!row) throw noArt("Your own picture is gone. Add it again.");
    return { type: row.type, name: `${id}.${row.type.slice(6).replace("jpeg", "jpg")}`, bytes: unbase64(row.data) };
  }
  const end = how === "moving" ? "gif" : "png", back = await fetch(`${LOOKS}art/${drawnFor(plan, id)}.${end}`, { signal: AbortSignal.timeout(15000) }).catch(() => null);
  if (!back || !back.ok) throw noArt("The Nyx pictures didn't load. Press Update my server later to try it again.");
  return { type: "image/" + end, name: `${id}.${end}`, bytes: tinted(new Uint8Array(await back.arrayBuffer()), colorOf(bot, plan)) };
}
// these pictures say the title already, so the message under them doesn't say it again
const TITLED = ["rules", "faq", "getkey", "howto", "works", "prices", "buy", "tickets", "crew"];
const titled = (plan, id) => TITLED.includes(id) && ["moving", "still"].includes(howOf(plan, id)) && drawnFor(plan, id) === id;
const partOf = (plan, id) => (plan.edit[id] || {}).part || (ROOMS[id] || [])[0] || (plan.more.find((r) => r.id === id) || {}).part || "";
// whose picture a channel shows: its own, the one of its category as #name, or the one for all of them. above: what it would be without its own
const fromOf = (plan, id, above = false) => [...(above ? [] : [id]), "#" + partOf(plan, id)].find((key) => plan.art[key]) || (plan.pics === "own" && plan.art.all ? "all" : "");
const nyxOf_ = (plan) => (plan.pics === "own" ? "moving" : plan.pics);
const howOf = (plan, id, above) => plan.art[fromOf(plan, id, above)] || (DRAWN.includes(id) || wrote(plan, id) ? nyxOf_(plan) : "none");
// the bot writes in its own new channels. In one that was there before only when it has to, or when somebody wants it
const posts = (plan, r) => {
  const own = plan.texts[r.id] || {};
  return r.on && !r.voice && r.type !== 15 && !own.off && !r.mute && (r.id !== "works" || plan.works.length + plan.broken.length > 0 || wrote(plan, r.id)) && (wrote(plan, r.id) || Object.hasOwn(SAID, r.id)) && (!r.now || r.mine || own.there === true || r.id === "tickets" || r.id === "roles");
};

// what a full welcome message keeps
const MATTERS = ["rules", "tickets", "news", "getkey", "prices", "buy", "howto", "updates", "status", "faq", "general", "help", "roles", "gifts", "events"];

// the lines {places} stands for
function placesIn({ bot, built, layout: drawn, early }) {
  const spots = drawn.groups.flatMap((g) => g.rooms || []).filter((r) => r.say && !HIDDEN.includes(r.see) && (built.ids[r.id] || early)), weight = (r) => (MATTERS.indexOf(r.id) + 100) % 100, some = [...spots].sort((a, b) => weight(a) - weight(b)).slice(0, 12);
  return spots.filter((r) => some.includes(r)).map((r) => `${bot.look.emojis === "none" || r.title.includes(r.icon) ? "" : r.icon + " "}{${r.id}} ${r.say}`);
}

const executorName = (id) => EXECUTORS[id] || OLD[id] || clean(id, 40);
// headings above a list with nothing in it. They go away together with the list
function lonely(plan, text) {
  const lines = text.split("\n"), out = new Set();
  lines.forEach((line, i) => {
    const list = /^\s*\{(executors|broken)\}\s*$/.exec(line);
    if (!list || plan[list[1] === "broken" ? "broken" : "works"].length > 0 || (lines[i + 1] || "").trim()) return;
    for (let at = i - 1; at >= 0; at--) if (lines[at].trim()) return /^#{1,3} /.test(lines[at]) ? out.add(at) : undefined;
  });
  return out;
}

// fills in channels, the name of the server and lists. A line that needs a channel which isn't there goes away
function saidIn(work, text) {
  const { bot, plan, guild, built, layout: drawn, early, app } = work, isRoom = (n) => Object.hasOwn(ROOMS, n) || plan.more.some((r) => r.id === n);
  const there = (name) => drawn.rooms.find((r) => r.id === name), id = (name) => there(name) && (built.ids[name] || early), draw = drawing(bot), link = (name) => (built.ids[name] ? `<#${built.ids[name]}>` : `**#${there(name).title}**`);
  const places = () => placesIn(work).map((line) => line.replace(/\{(\w+)\}/, (all, n) => link(n))).join("\n");
  // the ones that work are one below the other, a long list and the ones that don't are in rows
  const listOf = (ids, bold) => {
    // some logos aren't there before it's posted. The Nyx app has its own for those, marked with a 0
    const soon_ = app ? lacking(bot, ids) : [], signs = ids.map((x) => (soon_.includes(x) ? `<:${x}:0>` : draw.logo(x))), all = ids.map((x, i) => (signs[i] && bot.look.logos === "only" ? signs[i] : [signs[i], bold ? `**${executorName(x)}**` : executorName(x)].filter(Boolean).join(" ")));
    const wide = plan.lists === "lines" || (plan.lists === "mix" && bold && all.length <= 10) ? 1 : bold ? 3 : 4, gap = signs.every(Boolean) ? " \u2002" : " \u00B7 ";
    return all.flatMap((_, i) => (i % wide === 0 ? [all.slice(i, i + wide).join(gap)] : [])).join("\n");
  };
  const own = {
    server: () => clean(plan.name || guild.name, 80), places, executors: () => listOf(plan.works, true), broken: () => listOf(plan.broken, false), needs: () => plan.needs.map((x) => clean(x, 40)).join(" \u00B7 "),
    script: () => (plan.script ? "Paste this and run it:\n```lua\n" + plan.script.replaceAll("```", "") + "\n```" : "Paste the script and run it."),
  };
  const alone = lonely(plan, text);
  return smiled(bot, text, app).split("\n").flatMap((line, i) => {
    if (alone.has(i)) return [];
    if (draw.quiet) line = line.replace(/^(#{1,3} )(?:\p{Extended_Pictographic}\uFE0F? ?)+/u, "$1");
    const names = [...line.matchAll(/\{(\w+)\}/g)].map((m) => m[1]);
    if (names.some((n) => (isRoom(n) && !id(n)) || (Object.hasOwn(own, n) && !own[n]()))) return [];
    return [line.replace(/\{(\w+)\}/g, (all, n) => (isRoom(n) ? link(n) : Object.hasOwn(own, n) ? own[n]() : all))];
  }).join("\n").replace(/\n{3,}/g, "\n\n").trim();
}
const askedIn = (work) => (work.plan.asked.length > 0 ? work.plan.asked : ASKED).map(([q, a], i) => [i, String(q).slice(0, 100), saidIn(work, String(a))]).filter(([, q, a]) => q && a).slice(0, 25);

const titleFor = (work, r) => saidIn(work, rawOf(work.plan, r.id).title);
// before 2.51.0 the list was called {works}, so texts people wrote may still say that
const listed = (id, text) => (id === "works" ? text.replaceAll("{works}", "{executors}") : text);
function noteFor(work, r, pictured = false) {
  const { bot, plan, built, layout: drawn, early } = work, draw = drawing(bot), rows = [], roleId = (x) => built.ids["@" + x.id] || (early && x.id);
  const face = (icon) => (icon && !draw.quiet ? { emoji: iconOf(icon) } : {});
  if (r.id === "roles") {
    const picks = drawn.roles.filter((x) => x.kind === "pick" && roleId(x)).slice(0, 25);
    for (let i = 0; i < picks.length; i += 5) rows.push(picks.slice(i, i + 5).map((x) => ({ type: 2, style: 2, label: x.name.slice(0, 80), custom_id: `role|nyx|${roleId(x)}`, ...face(x.icon) })));
  }
  if (r.id === "faq") {
    const all = askedIn(work);
    if (all.length > 0) rows.push([{ type: 3, custom_id: "faq|nyx|", placeholder: "Pick your question", options: all.map(([i, q]) => ({ label: q, value: String(i) })) }]);
  }
  if (r.id === "getkey" && bot.club.on && (bot.club.role || built.ids["@customer"] || (early && drawn.roles.some((x) => x.id === "customer")))) rows.push([{ type: 2, style: 3, label: "Redeem a key", custom_id: "club|nyx|form", ...face("\u{1F511}") }]);
  if (r.id === "rules" && plan.gate && (early || built.ids["@member"])) rows.push([{ type: 2, style: 3, label: "I read the rules", custom_id: "gate|nyx|ok", ...face("\u2705") }]);
  if (r.id === "tickets") rows.push(...ticketRows(bot, draw, early && plan));
  return draw.card("=" + r.icon, pictured && titled(plan, r.id) ? "" : titleFor(work, r), [saidIn(work, listed(r.id, rawOf(plan, r.id).text))], rows);
}

// a text in parts: every line is one, and a block of code stays whole. at: its first line, n: how many it has
function partsOf(text) {
  const lines = text.split("\n"), out = [];
  for (let i = 0; i < lines.length; i++) {
    const at = i;
    if (lines[i].split("```").length % 2 === 0) do i++; while (i < lines.length - 1 && !lines[i].includes("```"));
    const raw = lines.slice(at, i + 1).join("\n");
    if (raw.trim()) out.push({ id: String(at), at, n: i + 1 - at, raw, gap: at > 0 && !lines[at - 1].trim() });
  }
  return out;
}
// the same with how it looks, for the app. A list of channels comes in lines too, so one of them can go
function bitsOf(work, r) {
  const { bot, plan } = work, { title, text } = rawOf(plan, r.id), { tidy } = drawing(bot), out = [], alone = lonely(plan, listed(r.id, text));
  for (const one of partsOf(text)) {
    if (alone.has(one.at)) continue;
    const list = one.raw.includes("{places}") ? "places" : /\{(executors|broken|needs)\}/.test(listed(r.id, one.raw)) ? "works" : one.raw.includes("{script}") ? "script" : "";
    const some = one.raw.trim() === "{places}" ? placesIn(work).map((raw, i) => ({ ...one, id: `${one.id}.${i}`, raw, gap: one.gap && i === 0 })) : [one];
    for (const { id, raw, gap } of some) {
      const says = tidy(saidIn(work, listed(r.id, raw)));
      if (says) out.push({ id, raw: listed(r.id, raw), says, gap, list });
    }
  }
  return { bits: out, head: { raw: title, on: !!titleFor(work, r) && !titled(plan, r.id), drawn: titled(plan, r.id) } };
}
// one part gets other words, or goes away without any. Gives back what's kept for this channel
function swapped(work, id, spot, words, was) {
  const { plan } = work, first = firstOf(plan, id), raw = rawOf(plan, id), own = { ...plan.texts[id] };
  let { title, text } = raw;
  if (spot === "title") title = label(words, 150);
  else if (spot === "new") text = text && words ? `${text}\n${words}` : text || words;
  else {
    const [at, inside] = spot.split("."), one = partsOf(text).find((p) => p.id === at), lines = text.split("\n"), some = one && inside !== undefined ? placesIn({ ...work, early: true }) : null, now = some ? some[Number(inside)] : one && listed(id, one.raw);
    if (!now || (was !== undefined && was !== now)) throw trouble("This message changed in the meantime. Try it again.");
    lines.splice(one.at, one.n, ...(some ? some.flatMap((line, i) => (i === Number(inside) ? (words ? [words] : []) : [line])) : words ? [words] : []));
    // the steps and rules below move up one number
    let next = words || some ? 0 : Number((/^(?:\*\*)?(\d{1,3})\./.exec(one.raw) || [])[1]);
    for (let i = one.at; next && i < lines.length; i++) lines[i] = lines[i].replace(/^(\*\*)?(\d{1,3})\./, (all, bold = "", n) => (Number(n) === next + 1 ? `${bold}${next++}.` : all));
    text = lines.join("\n").replace(/\n{3,}/g, "\n\n").trim();
  }
  if (text.length > 3000) throw trouble("That's too long. A message can have 3,000 letters.");
  delete own.off;
  if (title === first[0]) delete own.title; else own.title = title;
  for (const k of ["text", "bare"]) delete own[k];
  if (text !== first[1] && text) own.text = text;
  if (!text && (first[1] || title)) own.bare = true;
  return own;
}

// logos the message in a channel needs
function logosFor({ bot, plan }, r) {
  const { title, text } = rawOf(plan, r.id), said = listed(r.id, text), more = r.id === "faq" ? (plan.asked.length > 0 ? plan.asked : ASKED).map(([, a]) => a) : [];
  return [...new Set([...lacking(bot, [...(said.includes("{executors}") ? plan.works : []), ...(said.includes("{broken}") ? plan.broken : [])]), ...unseen(bot, [title, said, ...more].join("\n"))])];
}

// logos the lists of executors need that the bot doesn't have yet
const lacking = (bot, ids) => (bot.look.emojis === "none" || bot.look.logos === "none" ? [] : ids.filter((id) => isLogo(id) && !Object.hasOwn(bot.shelf, id) && Date.now() - (refusedAt.get(id) || 0) > 36e5));

const iconOf = (icon) => {
  const own = /^<(a?):(\w+):(\d+)>$/.exec(icon);
  return own ? { id: own[3], name: own[2], animated: own[1] === "a" } : { name: icon };
};
const sumOf = (text) => {
  let sum = text.length;
  for (let i = 0; i < text.length; i++) sum = (sum * 31 + text.charCodeAt(i)) % 2147483647;
  return sum;
};

// a channel of theirs is written down before anything about it changes, so it can go back
function noteDown({ built }, c) {
  if (!built.made.channels.includes(c.id) && !built.was.channels[c.id]) built.was.channels[c.id] = { name: c.name, parent: c.parent_id || null, topic: c.topic || "", position: c.position, rules: c.permission_overwrites || [] };
}

const ruled = (work, r) => rulesFor(work, r.see, { quiet: r.quiet, start: r.part === "start" });
const wantOf = (work, r, parent) => ({ name: r.title, parent_id: parent || null, ...(r.voice ? { user_limit: r.limit } : { topic: r.topic || "", rate_limit_per_user: r.slow }), rules: sumOf(JSON.stringify(ruled(work, r))) });
// only what's different from the last time counts, so a name somebody changed by hand in Discord stays
function changesTo(work, r, parent) {
  const { plan, built } = work, c = r.now, last = built.last[r.id] || {}, want = wantOf(work, r, parent), body = {};
  const set = (key, now) => {
    if ((last[key] === undefined ? now : last[key]) !== want[key]) body[key] = want[key];
  };
  set("name", c.name);
  set("parent_id", c.parent_id || null);
  if (!r.voice && (r.mine || (!c.topic && r.topic))) set("topic", c.topic || "");
  if (r.mine) set(...(r.voice ? ["user_limit", c.user_limit || 0] : ["rate_limit_per_user", c.rate_limit_per_user || 0]));
  if (r.mine ? last.rules !== undefined && last.rules !== want.rules : HIDDEN.includes(r.see) && !r.open && openTo(work.guild, c)) body.permission_overwrites = ruled(work, r);
  return body;
}

const gone = (work_) => work_.catch((problem) => {
  if (problem.status !== 404) throw problem;
});
const byPlace = (a, b) => a.position - b.position;
// a picture that doesn't load is no reason to stop. It's said once, and the next update tries it again
const artFor = (work, id, how, from) => artOf(work, id, how, from).catch((problem) => {
  const { problems } = work.built, why = problem.say || "A picture didn't load.";
  if (!problems.includes(why)) problems.push(why);
  return null;
});

// what a channel's message is made of right now, as a number, to see if the posted one is out of date
const markOf = (work, r) => {
  const { bot, plan } = work, how = howOf(plan, r.id), from = fromOf(plan, r.id) || r.id;
  return sumOf(JSON.stringify(noteFor(work, r)) + how + (from === r.id ? "" : from) + colorOf(bot, plan));
};

// posts a channel's message, or changes the one that's there. anew: a new one, even with one there
async function sendNote(work, r, anew = false) {
  const { plan, built } = work, sum = markOf(work, r), how = howOf(plan, r.id), to = built.ids[r.id], old = built.posts[r.id];
  const art = how === "none" ? null : await artFor(work, r.id, how, fromOf(plan, r.id) || r.id), { flags, ...body } = noteFor(work, r, !!art), says = faceless(titleFor(work, r)).slice(0, 1000);
  if (art) (body.components[0].type === 17 ? body.components[0].components : body.components).unshift({ type: 12, items: [{ media: { url: "attachment://" + art.name }, ...(says ? { description: says } : {}) }] });
  const same = !anew && old && old.channel === to, path = `/channels/${to}/messages`, files = art ? [art] : [], send = (id) => change(work, id ? "PATCH" : "POST", id ? `${path}/${id}` : path, { ...body, flags: 32768, attachments: files.map((f, i) => ({ id: i, filename: f.name })) }, files);
  if (r.id === "faq") built.asked = plan.asked;
  const data = await (same ? send(old.message).catch((problem) => (problem.status === 404 || problem.code === 50005 ? send() : Promise.reject(problem))) : send());
  built.posts[r.id] = { channel: to, message: String(data.id), sum: art || how === "none" ? sum : 0 };
}

function worklist(work) {
  const { bot, plan, guild, built, layout: drawn, db } = work, { ids, made } = built, list = [], add = (id, says, run, must = false) => list.push({ id, says, run, must });
  const keep = (key, data, what) => {
    ids[key] = data.id;
    if (what) made[what].push(data.id);
  };
  for (const r of drawn.roles) {
    const key = "@" + r.id, can = r.id === "mod" ? "clean tend time" + (plan.tough ? " kick ban" : "") : "", want = { name: r.name.slice(0, 100), permissions: String(may(can) & guild.can), color: r.id === "lead" && (plan.roles.lead || {}).color === undefined ? colorOf(bot, plan) : r.color };
    if (r.now) {
      ids[key] = r.now.id;
      if (r.mine && built.last[key] && JSON.stringify(built.last[key]) !== JSON.stringify(want)) add(key + "+", `the role ${r.name}`, async () => {
        Object.assign(r.now, await change(work, "PATCH", `/guilds/${guild.id}/roles/${r.now.id}`, want));
        built.last[key] = want;
      });
    } else add(key, `the role ${r.name}`, async () => {
      const data = await change(work, "POST", `/guilds/${guild.id}/roles`, { ...want, hoist: r.kind === "team" || r.id === "customer", mentionable: false });
      keep(key, data, "roles");
      built.last[key] = want;
      guild.roles.push(data);
    }, r.kind !== "pick");
  }
  built.team = drawn.roles.filter((r) => r.kind === "team").map((r) => r.id);
  built.pick = Object.fromEntries(drawn.roles.filter((r) => r.kind === "pick" && ids["@" + r.id]).map((r) => [ids["@" + r.id], r.name]));
  const later = drawn.rooms.filter((r) => posts(plan, r)).length + 2, born = async (body, key) => {
    let data;
    try {
      data = await change(work, "POST", `/guilds/${guild.id}/channels`, body);
    } catch (problem) {
      if (![5, 15].includes(body.type) || problem.status !== 400) throw problem;
      const { available_tags, default_reaction_emoji, ...rest } = body;
      data = await change(work, "POST", `/guilds/${guild.id}/channels`, { ...rest, type: 0 });
    }
    keep(key, data, "channels");
    guild.channels.push({ ...data, parent_id: data.parent_id ?? body.parent_id ?? null, permission_overwrites: data.permission_overwrites || body.permission_overwrites });
  };
  for (const g of drawn.groups) {
    const key = "#" + g.id, last = (built.last[key] || {}).name, named_ = () => { built.last[key] = { name: g.title }; };
    if (g.now) ids[key] = g.now.id;
    else add(key, g.title, () => born({ name: g.title, type: 4, permission_overwrites: rulesFor(work, seeOf(g.id), { start: g.id === "start" }) }, key).then(named_), true);
    if (g.now && (g.mine || plan.restyle) && (last ?? g.now.name) !== g.title) add(key + "+", g.title, async () => {
      noteDown(work, g.now);
      Object.assign(g.now, await change(work, "PATCH", `/channels/${g.now.id}`, { name: g.title }));
      named_();
    });
  }
  for (const g of drawn.groups) for (const r of g.rooms) {
    if (!r.now) {
      add(r.id, r.title, () => born({
        name: r.title, type: r.type, parent_id: ids["#" + g.id], permission_overwrites: ruled(work, r), ...(r.voice ? { user_limit: r.limit } : { topic: r.topic, rate_limit_per_user: r.slow }),
        ...(r.type === 15 ? { available_tags: r.forum.map((name) => ({ name })), default_reaction_emoji: { emoji_id: null, emoji_name: "\u{1F44D}" } } : {}),
      }, r.id).then(() => { built.last[r.id] = wantOf(work, r, ids["#" + g.id]); }), true);
      continue;
    }
    ids[r.id] = r.now.id;
    if (ids["#" + g.id] && Object.keys(changesTo(work, r, ids["#" + g.id])).length > 0) add(r.id + "+", r.title, async () => {
      noteDown(work, r.now);
      Object.assign(r.now, await change(work, "PATCH", `/channels/${r.now.id}`, changesTo(work, r, ids["#" + g.id])));
      built.last[r.id] = wantOf(work, r, ids["#" + g.id]);
    });
  }
  if (plan.rest === "archive" && ids["#old"]) for (const c of drawn.leave) add("rest:" + c.id, c.name, async () => {
    noteDown(work, c);
    Object.assign(c, await change(work, "PATCH", `/channels/${c.id}`, { parent_id: ids["#old"] }));
  });
  // the rest needs the ids of everything above
  if (list.some((s) => !built.did.includes(s.id))) return Object.assign(list, { later });
  const flow_ = () => drawn.groups.map((g) => [ids["#" + g.id], g.rooms.map((r) => ids[r.id])]);
  if (built.flow !== sumOf(JSON.stringify(flow_()))) add("order", "the order", async () => {
    const own = drawn.groups.map((g) => ids["#" + g.id]).filter(Boolean), others = guild.channels.filter((c) => c.type === 4 && !own.includes(c.id)).sort(byPlace), last = ["tickets", "team"].includes(plan.kind), late = drawn.groups.some((g) => g.id === "old") ? [ids["#old"]] : [], first = own.filter((id) => !late.includes(id));
    const inside = drawn.groups.flatMap((g) => {
      const mine_ = g.rooms.map((r) => ids[r.id]);
      return [...mine_, ...guild.channels.filter((c) => c.type !== 4 && c.parent_id && c.parent_id === ids["#" + g.id] && !mine_.includes(c.id)).sort(byPlace).map((c) => c.id)];
    }).filter(Boolean);
    for (const c of guild.channels) if (c.type === 4 || inside.includes(c.id)) noteDown(work, c);
    const flow = last ? [...others.map((c) => c.id), ...first, ...late] : [...first, ...others.map((c) => c.id), ...late], spots = [...flow.map((id, position) => ({ id, position })), ...inside.map((id, position) => ({ id, position }))];
    if (spots.length > 0) await change(work, "PATCH", `/guilds/${guild.id}/channels`, spots).catch((problem) => {
      // some of the others may be hidden from the bot, so at least its own ones get in line
      if (problem.status !== 403 || others.length === 0) throw problem;
      return change(work, "PATCH", `/guilds/${guild.id}/channels`, spots.filter((s) => !others.some((c) => c.id === s.id)));
    });
    built.flow = sumOf(JSON.stringify(flow_()));
  });
  for (const r of drawn.rooms) {
    if (!ids[r.id] || !posts(plan, r)) continue;
    const old = built.posts[r.id];
    if (old && old.sum === markOf(work, r) && old.channel === ids[r.id]) continue;
    for (const id of logosFor(work, r)) if (!list.some((s) => s.id === "logo:" + id)) add("logo:" + id, `the logo of ${EXECUTORS[id] || OLD[id] || (SERVICES[id] || {}).name || id}`, async () => {
      wanted.clear();
      wanted.add(id);
      work.asked += 2;
      await stock(db, bot, work.token, 1, true).catch((problem) => {
        // Discord wants a break, so the others don't try either and the list goes out with the names
        for (const one of logosFor(work, r)) refusedAt.set(one, Date.now());
        throw problem;
      });
    });
    add("post:" + r.id, `the message in ${r.title}`, () => sendNote(work, r));
  }
  // a message that's turned off now, and what the plan doesn't have anymore
  for (const [id, { channel, message }] of Object.entries(built.posts)) if (!drawn.rooms.some((r) => r.id === id && ids[id] === channel && posts(plan, r))) add("unpost:" + id, "an old message", async () => {
    await gone(change(work, "DELETE", `/channels/${channel}/messages/${message}`));
    delete built.posts[id];
  });
  for (const one of spareIn(work)) if (one.off) add("drop:" + one.id, one.name, async () => {
    await gone(change(work, "DELETE", one.role ? `/guilds/${guild.id}/roles/${one.id}` : `/channels/${one.id}`));
    const from = one.role ? guild.roles : guild.channels, list_ = made[one.role ? "roles" : "channels"];
    from.splice(from.findIndex((x) => x.id === one.id), 1);
    list_.splice(list_.indexOf(one.id), 1);
    for (const [key, id] of Object.entries(ids)) if (id === one.id) for (const all of [ids, built.last]) delete all[key];
  });
  for (const c of guild.channels) if (c.type === 4 && made.channels.includes(c.id) && c.id !== ids["#old"] && !drawn.groups.some((g) => ids["#" + g.id] === c.id) && !guild.channels.some((x) => x.parent_id === c.id)) add("drop:" + c.id, c.name, async () => {
    await gone(change(work, "DELETE", `/channels/${c.id}`));
    guild.channels.splice(guild.channels.indexOf(c), 1);
    made.channels.splice(made.channels.indexOf(c.id), 1);
    for (const [key, id] of Object.entries(ids)) if (id === c.id) for (const all of [ids, built.last]) delete all[key];
  });
  const dress = dressed(plan, drawn, guild, built, colorOf(bot, plan)), wants = Object.values(dress).some((v) => v !== "off");
  built.bare = wants && !(guild.can & may("server"));
  if (wants && !built.bare) add("server", "the server's own look", async () => {
    const body = {}, was = built.was.guild, old = {}, dresses = {};
    for (const id of DRESS) if (dress[id] && dress[id] !== "off") {
      const art = await artFor(work, id, dress[id], plan.art[id] === "all" ? "all" : id);
      if (!art) continue;
      if (guild[id] && was[id] === undefined) {
        const end = gate && guild[id].startsWith("a_") ? "gif" : "png", back = await fetch(`https://cdn.discordapp.com/${{ icon: "icons", banner: "banners", splash: "splashes" }[id]}/${guild.id}/${guild[id]}.${end}?size=${gate ? 512 : 256}`, { signal: AbortSignal.timeout(10000) }).catch(() => null);
        work.asked++;
        if (back && back.ok) old[id] = `data:image/${end};base64,${base64(await back.arrayBuffer())}`;
      }
      body[id] = `data:${art.type};base64,${base64(art.bytes)}`;
      if (was[id] === undefined) was[id] = guild[id] ? "old" : null;
      dresses[id] = `${dress[id]} ${colorOf(bot, plan)}`;
    }
    if (dress.calm) [body.default_message_notifications, was.calm] = [1, guild.calm];
    if (dress.afk && ids.afk) [body.afk_channel_id, body.afk_timeout, was.afk] = [ids.afk, 900, guild.afk || null];
    if (Object.keys(body).length === 0) return;
    if (Object.keys(old).length > 0) await saveBot(db, "faces", { ...parse(bot.rows.faces, {}), ...old });
    const data = await change(work, "PATCH", `/guilds/${guild.id}`, body);
    Object.assign(built.dress, dresses);
    for (const id of DRESS) if (body[id]) guild[id] = (data && data[id]) || "new";
    [guild.calm, guild.afk] = [body.default_message_notifications ?? guild.calm, body.afk_channel_id ?? guild.afk];
  });
  if (bot.place) {
    const next = { ...bot.place, tells: [...bot.place.tells] }, spot = (id) => ids[id] && drawn.rooms.some((r) => r.id === id);
    for (const id of ["log", "stats", "feed", "errors"]) {
      if (next[id] && !guild.channels.some((c) => c.id === next[id])) next[id] = null;
      if (!next[id] && spot(id)) next[id] = ids[id];
    }
    if (next.feed && next.tells.length === 0) next.tells = QUICK.normal[2];
    built.paths = Object.fromEntries(Object.entries(PATHS).filter(([, [room]]) => spot(room)).map(([kind, [room, rank]]) => [kind, { channel: ids[room], ping: ids["@" + rank] || "", follow: guild.channels.some((c) => c.id === ids[room] && c.type === 5) }]));
    if (JSON.stringify(next) !== JSON.stringify(bot.place)) add("place", "the bot's own channels", async () => {
      if (!built.was.place.tells) built.was.place = { log: bot.place.log, stats: bot.place.stats, feed: bot.place.feed, errors: bot.place.errors || null, tells: bot.place.tells };
      const feed = guild.channels.find((c) => c.id === next.feed);
      next.feedOpen = !!feed && openTo(guild, feed);
      bot.place = next;
      await saveBot(db, "place", next);
      rules = null;
      if (next.stats && !built.was.place.stats) await quietly(() => pulse(db, work.secret, true));
    });
  }
  return list;
}

// everything the builder made goes away, and what it changed goes back
function backlist(work) {
  const { bot, guild, built, db } = work, { ids, made, was } = built, list = [], add = (id, says, run) => list.push({ id: "back:" + id, says, run, must: false }), there = new Map(guild.channels.map((c) => [c.id, c])), spare = new Set(built.spare);
  if (was.place.tells && bot.place) add("place", "the bot's own channels", async () => {
    const next = { ...bot.place };
    for (const id of ["log", "stats", "feed", "errors"]) if (made.channels.includes(next[id]) && !spare.has(next[id])) next[id] = was.place[id] || null;
    if (!next.feed) next.tells = was.place.tells;
    bot.place = next;
    await saveBot(db, "place", next);
    rules = null;
  });
  for (const [id, { channel, message }] of Object.entries(built.posts)) if (!made.channels.includes(channel) && there.has(channel)) add("post:" + id, "a message", () => gone(change(work, "DELETE", `/channels/${channel}/messages/${message}`)));
  for (const [id, old] of Object.entries(was.channels)) if (there.has(id)) add(id, old.name, async () => {
    const c = there.get(id), body = {};
    if (c.name !== old.name) body.name = old.name;
    if ((c.topic || "") !== old.topic && c.type !== 4 && c.type !== 2) body.topic = old.topic;
    if (c.type !== 4 && (c.parent_id || null) !== old.parent) body.parent_id = old.parent && there.has(old.parent) ? old.parent : null;
    if (JSON.stringify(c.permission_overwrites || []) !== JSON.stringify(old.rules)) body.permission_overwrites = old.rules;
    if (Object.keys(body).length > 0) Object.assign(c, await gone(change(work, "PATCH", `/channels/${id}`, body)));
  });
  const last = made.channels.filter((id) => there.has(id) && !spare.has(id)).sort((a, b) => (there.get(a).type === 4) - (there.get(b).type === 4));
  for (const id of last) if (there.get(id).type !== 4 || !guild.channels.some((c) => c.parent_id === id && (spare.has(c.id) || (!made.channels.includes(c.id) && !was.channels[c.id])))) add(id, there.get(id).name, async () => {
    await gone(change(work, "DELETE", `/channels/${id}`));
    guild.channels.splice(guild.channels.findIndex((c) => c.id === id), 1);
  });
  if (Object.keys(was.channels).length > 0) add("order", "the old order", async () => {
    const spots = Object.entries(was.channels).filter(([id]) => there.has(id)).map(([id, { position }]) => ({ id, position }));
    if (spots.length > 0) await change(work, "PATCH", `/guilds/${guild.id}/channels`, spots);
  });
  if (Object.keys(was.guild).length > 0) add("server", "the server's own look", async () => {
    const faces = parse(bot.rows.faces, {}), body = {};
    for (const id of DRESS) if (was.guild[id] !== undefined) body[id] = was.guild[id] === null ? null : faces[id] || undefined;
    if (was.guild.calm !== undefined) body.default_message_notifications = was.guild.calm;
    if (was.guild.afk !== undefined) body.afk_channel_id = was.guild.afk;
    await change(work, "PATCH", `/guilds/${guild.id}`, body);
    await db.prepare("DELETE FROM bot WHERE name = 'faces'").run();
  });
  for (const id of made.roles) if (guild.roles.some((r) => r.id === id)) add("role:" + id, `the role ${guild.roles.find((r) => r.id === id).name}`, () => gone(change(work, "DELETE", `/guilds/${guild.id}/roles/${id}`)));
  return list;
}

const planOf = (bot) => {
  const plan = shaped(DRAFT, parse(bot.rows.build, {}));
  plan.more = plan.more.filter((r) => r && /^x\w{1,10}$/.test(r.id) && Object.hasOwn(SECTIONS, r.part) && Object.hasOwn(SEES, r.see) && r.name);
  return plan;
};
const wroteIn = (guild, built) => guild.channels.filter((c) => built.made.channels.includes(c.id) && [0, 5, 15].includes(c.type) && c.last_message_id && !Object.values(built.posts).some((p) => p.message === c.last_message_id) && !["log", "feed", "stats", "errors", "tlog"].some((id) => built.ids[id] === c.id));

// what the bot made earlier and the plan doesn't have anymore. It goes away with the next update, but nothing people wrote in, unless somebody picked it
function spareIn({ guild, built, plan, layout: drawn }) {
  const { made, ids, drop } = built, used = new Set([...drawn.rooms, ...drawn.groups, ...drawn.roles].map((x) => x.now && x.now.id).filter(Boolean)), said = Object.values(built.posts).map((p) => p.message), out = [];
  for (const c of guild.channels) if (c.type !== 4 && made.channels.includes(c.id) && !used.has(c.id) && c.parent_id !== (ids["#desk"] || "-")) {
    const wrote = !!c.last_message_id && !said.includes(c.last_message_id);
    out.push({ id: c.id, name: c.name, wrote, off: drop[c.id] ?? !wrote });
  }
  const known = ranksOf(plan, []);
  for (const r of guild.roles) if (made.roles.includes(r.id) && !used.has(r.id)) out.push({ id: r.id, name: r.name, role: true, off: drop[r.id] ?? (known.find((x) => ids["@" + x.id] === r.id) || {}).kind === "pick" });
  return out;
}

async function workFor({ db, bot, secret }, hurry) {
  if (!bot.app || !bot.place) throw trouble("Connect a bot and pick your Discord server first.");
  const token = await unseal(bot.rows.token, secret), guild = await guildNow(token, bot.place.guild, hurry), plan = planOf(bot);
  const built = structuredClone(bot.built.guild === guild.id ? bot.built : { ...BUILT, guild: guild.id });
  return { db, bot, token, secret, plan, guild, built, layout: layout(bot, plan, guild) };
}

// does a part of the work and says how far it is. most: how many requests before it takes a break
// halt: somebody pressed Stop here
let halt = false;
async function buildOn({ db, bot, secret }, { back = false, fresh = false, most = 30, ms = 20000, by = "" } = {}) {
  const now = () => Math.floor(Date.now() / 1000), answer_ = (built, says = "") => ({ state: built.state, back: built.back, done: built.did.length, all: Math.max(built.all, built.did.length), says, problems: built.problems, why: built.why, until: built.until });
  if (!(await claim(db, 16, now(), 60))) return { ...answer_(bot.built), state: "busy" };
  const began = Date.now();
  let says = "", held = began, guild = null;
  try {
    const work = await workFor({ db, bot, secret }), { built, plan } = work, keep = () => saveBot(db, "built", built);
    guild = work.guild;
    bot.built = built;
    if (fresh || !["going", "waiting", "stopped"].includes(built.state) || built.back !== back) Object.assign(built, { first: !back && (built.made.channels.length + built.made.roles.length === 0 || (built.first && built.state !== "done")), did: [], problems: [], all: 0, tried: "", by });
    Object.assign(built, { state: "going", at: now(), back, why: "", until: 0, name: guild.name });
    work.asked = 0;
    for (;;) {
      work.layout = layout(bot, plan, guild);
      const list = back ? backlist(work) : worklist(work), left = list.filter((step) => !built.did.includes(step.id)), [step] = left;
      built.all = Math.max(built.all, built.did.length + left.length + (list.later || 0));
      if (!step) {
        if (back) Object.assign(built, structuredClone(BUILT), { guild: guild.id, state: "undone", back, did: built.did, problems: built.problems, at: now(), made: { channels: built.made.channels.filter((id) => guild.channels.some((c) => c.id === id)), roles: [] } });
        else {
          Object.assign(built, { state: "done", at: now() });
          for (const [key, id] of Object.entries(built.ids)) if (!(key[0] === "@" ? guild.roles : guild.channels).some((x) => x.id === id)) for (const all of [built.ids, built.last]) delete all[key];
        }
        built.all = built.did.length;
        // the live connection has to know if it should tell who joins the waiting room
        if (gate && gate.hears !== undefined && gate.hears !== hears(bot)) gate.restart();
        break;
      }
      if (halt) {
        halt = false;
        Object.assign(built, { state: "stopped", why: "You stopped it." });
        break;
      }
      if (work.asked >= most || Date.now() - began > ms) break;
      if (Date.now() - held > 20000) {
        held = Date.now();
        await db.prepare("UPDATE pace SET wait = ? WHERE id = 16").bind(now() + 60).run();
      }
      says = step.says;
      try {
        await step.run();
        built.did.push(step.id);
      } catch (problem) {
        if (!problem.say) console.error(problem);
        const why = problem.say || "Something went wrong.", long = problem.until && !problem.all && !step.must;
        if ((problem.until || problem.busy) && !long) {
          Object.assign(built, { state: "waiting", until: Math.ceil((problem.until || Date.now() + 60000) / 1000), why });
          break;
        }
        if (step.must || (!problem.code && !long && built.tried !== step.id)) {
          Object.assign(built, { state: "stopped", tried: step.id, why: `${why} It stopped at ${step.says}.` });
          break;
        }
        built.problems.push(`${step.says}: ${why}`.slice(0, 300));
        built.did.push(step.id);
      }
      await keep();
    }
    await keep();
    return answer_(built, says);
  } finally {
    if (guild) guilds.delete(guild.id);
    await db.prepare("UPDATE pace SET wait = 0 WHERE id = 16").run();
  }
}

// ---- /server: the cards for it, in Discord and in the app ----
const SEES = {
  open: ["Everyone writes", "A normal channel"], read: ["Everyone reads", "Only your team writes"], team: ["Only your team", "Nobody else sees it"], customer: ["Customers and your team", "Nobody else sees it"], tester: ["Testers and your team", "Nobody else sees it"],
  talk: ["Everyone talks", "A normal voice channel"], wait: ["Waiting room", "Everyone can join, nobody can talk"], call: ["Your team lets people in", "Only your team can join by itself"], afk: ["Away", "Nobody can talk"], crew: ["Only your team", "Nobody else sees it"],
};
const BUILD_PAGES = {
  rooms: ["Channels", "Which ones, their names, and who can write"],
  roles: ["Roles", "For your team, your customers, and for pings"],
  style: ["Look", "How the names look, and the color"],
  texts: ["Texts", "Welcome, rules, quick answers and more"],
  pics: ["Pictures", "Banners and the server's icon, moving or still"],
  desk: ["Tickets", "What people can ask, and what happens after"],
  works: ["Executors", "Which ones work, which don't, and how the lists look"],
  mine: ["What's already there", "Which of your channels get used, and where the rest goes"],
  more: ["More", "Your script's line and safety"],
};
const LISTS = { mix: ["A line each, then rows", "What works gets a line each, the others sit in rows"], lines: ["A line each", "Both lists, one below the other"], rows: ["In rows", "Both lists. It takes the least room"] };
const CHECKS = { no: ["No, or I don't know", "The message only says what works"], yes: ["Yes, it refuses to load", "For scripts with BlockUnsupported. The message says so"] };
const PICS = { moving: ["Moving", "Nyx banners that move, in your color"], still: ["Still", "The same banners, as pictures"], none: ["No pictures", "Only words"] };
const DRESSED = { icon: ["Server icon", "The round picture on the left. It only moves in a boosted server"], banner: ["Server banner", "On top of the channel list. Discord gives it to boosted servers"], splash: ["Invite background", "Behind the invite. Discord gives it to boosted servers"] };
const FLAGS = { gate: ["Rules first", "People press a button below the rules, then they see the rest"], tough: ["Moderators can kick and ban", "Without it they delete messages and time people out"], calm: ["Fewer notifications", "New people only get one when somebody pings them"] };
const LEFT = { stay: ["They stay where they are", "Below the new ones"], archive: ["They go into an archive", "One category at the bottom. Nothing is deleted"] };
const TO_BUILD = "Only admins of this Discord server can build it.";
const many = (n, one, more = one + "s") => `${n} ${n === 1 ? one : more}`;

const roomName = (r) => (r.now && r.now.name === r.title ? `<#${r.now.id}>` : r.now && !r.mine ? `<#${r.now.id}> \u2192 \`${r.title.replaceAll("`", "")}\`` : `\`${r.title.replaceAll("`", "")}\``);
const sketch = (drawn) => drawn.groups.filter((g) => g.rooms.length > 0).map((g) => `**${clean(g.title, 100)}**\n${g.rooms.map(roomName).join("  ")}`).join("\n");

function countUp(work, steps) {
  const { layout: drawn } = work, rooms = drawn.rooms, spare = spareIn(work).filter((x) => x.off);
  const fresh = rooms.filter((r) => !r.now).length, theirs = rooms.filter((r) => r.now && !r.mine).length, ranks = drawn.roles.filter((r) => !r.now).length;
  return { fresh, theirs, ranks, moved: steps.filter((s) => /\+$/.test(s.id)).length, rest: work.plan.rest === "archive" ? drawn.leave.length : 0, off: spare.filter((x) => !x.role).length, lost: spare.filter((x) => x.role).length, all: steps.length + (steps.later || 0) };
}

const bar = (done, all) => {
  const n = all > 0 ? Math.min(12, Math.round((done / all) * 12)) : 0;
  return "\u25B0".repeat(n) + "\u25B1".repeat(12 - n);
};

function builtCard(bot, back) {
  const draw = drawing(bot), { card, button, face } = draw, go = (label, spot, id, style) => button(label, spot, "srv|nyx|" + id, style), { built } = bot;
  const troubles = back.problems.length > 0 && `**Didn't work:**\n${back.problems.slice(0, 8).map((p) => `${face("warn")} ${clean(p, 250)}`).join("\n")}${back.problems.length > 8 ? `\nand ${back.problems.length - 8} more` : ""}`;
  if (back.state === "undone") return card("ok", "Everything is back", [`What the bot made is gone, and your own channels are the way they were.${built.made.channels.length > 0 ? ` ${many(built.made.channels.length, "channel")} stayed.` : ""}`, troubles], [[go("Start again", "new", "go:home"), button("Panel", "list", "panel")]], GREEN);
  if (back.state === "done") {
    const { ids } = built, at = (id) => ids[id] && `<#${ids[id]}>`, staff = Object.keys(ids).filter((id) => id[0] === "@" && built.team.includes(id.slice(1))).map((id) => ids[id]), open = staff.filter((id) => !bot.place.roles.includes(id));
    const todo = [
      ids["@lead"] && `Give your team its roles: open **Server Settings**, **Members**, and give them <@&${ids["@lead"]}>${["@mod", "@aid", "@dev"].filter((id) => ids[id]).map((id) => `, <@&${ids[id]}>`).join("")}.`,
      open.length > 0 && "Your team can't use **/panel** yet. Press **Let the team use the bot** if they should.",
      at("prices") && `Your prices aren't in ${at("prices")} yet. Write them under **Texts**.`,
      at("howto") && !planOf(bot).script && `Put your script's line into ${at("howto")}, under **More**.`,
      at("tickets") && `Try it out: open a ticket in ${at("tickets")}.`,
    ].filter(Boolean);
    return card("rocket", "Your server is ready", [todo.length > 0 && `**What's left for you**\n${todo.map((t) => `\u2022 ${t}`).join("\n")}`, troubles, "-# You can change everything later. Type **/server build** and press **Update my server**."], [
      [open.length > 0 && go("Let the team use the bot", "on", "team", 3), at("welcome") && { type: 2, style: 5, label: "Look at it", url: `https://discord.com/channels/${bot.place.guild}/${ids.welcome}` }, go("Change something", "note", "go:home"), go("Undo it all", "reset", "go:undo")],
    ], GREEN);
  }
  const wait = back.state === "waiting", stop = back.state === "stopped", percent = back.all > 0 ? Math.floor((back.done / back.all) * 100) : 0;
  return card(stop ? "warn" : wait ? "time" : "gear", back.back ? "Putting it back" : stop ? "It stopped" : "Building your server", [
    `${bar(back.done, back.all)} **${percent}%**${back.state === "busy" ? "\nIt's already being built. Look again in a moment." : back.says && !stop && !wait ? `\n-# ${clean(back.says, 100)}` : ""}`,
    (stop || wait) && back.why && `${clean(back.why, 400)}${wait && back.until ? ` It can go on <t:${back.until}:R>.` : ""}`, troubles,
  ], [[(back.state !== "going" || !gate) && go("Go on", "rocket", back.back ? "undoing" : "going", 3), back.state === "going" && !!gate && go("Stop here", "off", "halt"), back.state !== "going" && go("Back to the plan", "list", "go:home")]], stop ? RED : EMBER);
}

function topicsOf(bot, plan) {
  const { desk } = bot, shop = plan ? roomsOf(plan).some((r) => r.on && ["prices", "buy"].includes(r.id)) : !!(bot.built.ids.prices || bot.built.ids.buy);
  const all = [...Object.entries(TOPICS).map(([id, [icon, name, about, asks]]) => ({ id, icon, name, about, asks })), ...Object.entries(desk.own).filter(([id]) => !Object.hasOwn(TOPICS, id)).map(([id, t]) => ({ id, icon: "", name: "", about: "", asks: [], ...t, own: true }))];
  return all.map((t) => ({ ...t, ...desk.own[t.id], on: desk.on.length > 0 ? desk.on.includes(t.id) : t.id !== "buy" || shop })).sort((a, b) => (b.id === "buy") - (a.id === "buy"));
}

function ticketRows(bot, draw, plan) {
  const topics = topicsOf(bot, plan).filter((t) => t.on).slice(0, 25), face = (t) => (t.icon && !draw.quiet ? { emoji: iconOf(t.icon) } : {});
  if (bot.desk.way === "menu" || topics.length > 10) return [[{ type: 3, custom_id: "tk|nyx|new", placeholder: "What's it about?", options: topics.map((t) => ({ label: t.name.slice(0, 100), value: t.id, ...(t.about ? { description: t.about.slice(0, 100) } : {}), ...face(t) })) }]];
  const rows = [], buttons = topics.map((t, i) => ({ type: 2, style: i === 0 ? 1 : 2, label: t.name.slice(0, 80), custom_id: "tk|nyx|new:" + t.id, ...face(t) }));
  while (buttons.length > 0) rows.push(buttons.splice(0, buttons.length === 4 ? 2 : 3));
  return rows;
}

// the forms behind the buttons
function builderForm(bot, what, picked = "") {
  const plan = planOf(bot), [name, id = ""] = what.split(":"), to = "srv|nyx|", rooms = roomsOf(plan), icon = (start) => ({ id: "icon", label: "Emoji", about: "One normal emoji, or nothing", most: 30, start });
  if (name === "room") {
    const r = rooms.find((x) => x.id === id);
    if (!r) return null;
    const voice = VOICE.includes(r.see);
    return form(`${to}edit:${id}`, "Change this channel", [{ id: "name", label: "Name", must: true, most: 80, start: r.name }, icon(r.icon), ...(voice ? [{ id: "limit", label: "How many people fit in", about: "0 is no limit", most: 2, start: String(r.limit || 0) }] : [
      { id: "topic", label: "Topic", about: "Shows up next to the channel's name", most: 1000, long: true, start: r.topic }, { id: "slow", label: "Slow mode", about: "Seconds between two messages of one person. 0 turns it off", most: 5, start: String(r.slow || 0) },
    ])]);
  }
  if (name === "part") {
    const own = plan.edit["#" + id] || {}, [face, called] = SECTIONS[id] || ["", ""];
    return form(`${to}part:${id}`, "Change this category", [{ id: "name", label: "Name", must: true, most: 80, start: own.name || called }, icon(own.icon ?? face)]);
  }
  if (name === "add") return plan.more.length >= 40 ? null : form(`${to}add:${id}`, "Add a channel", [{ id: "name", label: "Name", must: true, most: 80 }, icon(""), { id: "topic", label: "Topic", about: "Shows up next to the channel's name", most: 1000 }, { id: "see", label: "Who is it for", pick: Object.entries(SEES).map(([value, [label, description]]) => ({ value, label: VOICE.includes(value) ? "Voice: " + label : label, description })) }]);
  if (name === "bit") {
    const { title, text } = rawOf(plan, id), one = partsOf(text).find((p) => p.id === picked), heading = picked === "title";
    if (!one && !heading && picked !== "new") return null;
    return form(`${to}bit:${id}:${picked}`, picked === "new" ? "Add a line" : heading ? "Change the title" : "Change this part", [{ id: "text", label: heading ? "Title" : "Text", about: picked === "new" ? "It goes to the end. {rules} links to a channel, :rocket: is an emoji" : "Empty it to take it out. {rules} links to a channel, :rocket: is an emoji", most: heading ? 150 : 3000, long: !heading, start: heading ? title : one ? listed(id, one.raw) : "" }]);
  }
  if (name === "note") {
    const one = picked || id, { title, text: said } = rawOf(plan, one);
    return form(`${to}note:${one}${picked ? ":texts" : ""}`, "Change the message", [{ id: "title", label: "Title", most: 150, start: title }, { id: "text", label: "Text", about: one === "works" ? "{executors} and {broken} are the lists you picked, {bugs} links to a channel, :delta: is a logo" : "{server} is your server's name, {rules} links to a channel, :rocket: is an emoji", most: 3000, long: true, start: said }]);
  }
  if (name === "rank") {
    const r = ranksOf(plan, rooms).find((x) => x.id === (picked || id)) || null, on = r || { name: "", color: 0, icon: "", kind: "pick" };
    return form(`${to}rank:${r ? r.id : "new"}`, r ? "Change this role" : "Add a role", [
      { id: "name", label: "Name", ...(r ? { about: r.own ? "Empty it to take the role out" : "Empty it to go back to normal" } : { must: true }), most: 80, start: on.name }, { id: "color", label: "Color", about: "Like #ff6b4a. Empty for none", most: 7, start: on.color ? hex(on.color) : "" },
      ...(!r || r.kind === "pick" ? [icon(on.icon)] : []), ...(r ? [] : [{ id: "kind", label: "What it's for", pick: [{ value: "pick", label: "People pick it themselves", description: "With a button, to get pinged for something" }, { value: "give", label: "You give it to people", description: "Without any rights" }, { value: "team", label: "For your team", description: "Sees the team's channels, answers tickets" }] }]),
    ]);
  }
  if (name === "ask") {
    const i = picked || id, [q, a] = (plan.asked.length > 0 ? plan.asked : ASKED)[Number(i)] || ["", ""];
    return form(`${to}ask:${q ? i : "new"}`, q ? "Change this question" : "Add a question", [{ id: "title", label: "Question", about: q ? "Empty it to take the question out" : "The way people would ask it", most: 100, start: q, must: !q }, { id: "text", label: "Answer", about: "{tickets} links to a channel, :rocket: is an emoji", most: 1500, long: true, start: a, must: !q }]);
  }
  if (name === "art") return form(`${to}art:${id}`, "Your own picture", [{ id: "link", label: "Link to the picture", about: "PNG, JPG, GIF or WebP. A GIF moves", must: true, most: 500, hint: "https://", start: /^https?:/.test(plan.art[id] || "") ? plan.art[id] : "" }]);
  if (name === "script") return form(`${to}script`, "Your script's line", [{ id: "text", label: "What people paste", about: "It's shown in how-to-use", most: 1000, long: true, start: plan.script, hint: "loadstring(game:HttpGet(\"https://...\"))()" }]);
  if (name === "needs") return form(`${to}needs`, "What your script needs", [{ id: "text", label: "Functions", about: "With commas between them. It's the small line at the end", most: 600, long: true, start: plan.needs.join(", "), hint: "getconnections, gethui, request, setclipboard" }]);
  if (name === "called") return form(`${to}called`, "Name in the texts", [{ id: "name", label: "Name", about: "Empty takes the name of your Discord server", most: 80, start: plan.name }]);
  if (name === "color") return form(`${to}color`, "Your own color", [{ id: "color", label: "Color", about: "Like #ff6b4a", most: 7, must: true, start: hex(colorOf(bot, plan)) }]);
  if (name === "topic") {
    const t = topicsOf(bot, plan).find((x) => x.id === (picked || id));
    if (!t && Object.keys(bot.desk.own).length > 25) return null;
    return form(`${to}topic:${t ? t.id : "new"}`, t ? "Change this topic" : "Add a topic", [
      { id: "name", label: "Name", ...(t ? { about: t.own ? "Empty it to take the topic out" : "Empty it to go back to normal" } : { about: "On the button", must: true }), most: 80, start: t ? t.name : "" }, icon(t ? t.icon : ""), { id: "about", label: "Small text", about: "Below the name, in a dropdown", most: 100, start: t ? t.about : "" },
      { id: "text", label: "Questions", about: "One per line, 4 at most. A * at the end means it has to be answered", most: 250, long: true, start: t ? t.asks.map(([q, , must]) => q + (must ? " *" : "")).join("\n") : "What's it about? *" },
    ]);
  }
  if (name === "hello") return form(`${to}hello`, "First message in a ticket", [{ id: "text", label: "Text", about: "{user} is who opened it. Empty is the normal one", most: 1000, long: true, start: bot.desk.hello || HELLO }]);
  if (name === "shut") return form(`${to}shut:on`, "Pause tickets", [{ id: "text", label: "What people see", most: 300, long: true, start: bot.desk.shutSay || SHUT }]);
  return null;
}

const oneFace = (text) => {
  const icon = String(text || "").trim();
  if (icon.length > 24 || /[a-z0-9<>:\s]{2,}/i.test(icon)) throw trouble("That isn't one emoji. Channel names only take normal ones, like \u{1F4AC}.");
  return icon;
};
const oneLink = (text) => {
  if (!/^https?:\/\/[^\s"'<>]+\.[^\s"'<>]+$/.test(text)) throw trouble("A picture needs a link that starts with https://");
  return text;
};
const oneNumber = (text, most, what) => {
  const n = Number(String(text || "0").trim() || 0);
  if (!Number.isInteger(n) || n < 0 || n > most) throw trouble(`${what} has to be a number from 0 to ${most}.`);
  return n;
};
const oneColor = (text) => {
  const typed = String(text || "").trim().replace(/^#/, "");
  if (typed && !/^[0-9a-f]{6}$/i.test(typed)) throw trouble("A color looks like #ff6b4a: a # and 6 letters or numbers.");
  return typed ? parseInt(typed, 16) : 0;
};

// a channel with something of the bot's in it that can be posted once more: its message, or the stats
const canAgain = ({ bot, plan, built }, r) => !!r && !!r.now && built.ids[r.id] === r.now.id && (r.place === "stats" ? bot.place.stats === r.now.id : !!built.posts[r.id] && posts(plan, r));

// posts it again after somebody deleted it. sure: even when it's still there, then the old one goes. Gives back "" when it has to ask first
async function postAgain({ db, bot, secret }, work, id, sure) {
  const { built, plan, guild } = work, r = work.layout.rooms.find((x) => x.id === id), GONE = "This channel isn't there anymore. Press **Update my server**, then the bot makes it again, with its message.";
  if (["going", "waiting"].includes(bot.built.state)) throw trouble("Your server is being built right now. Try again when that's done.");
  if (r && !r.now && built.posts[id]) throw trouble(GONE);
  if (!canAgain(work, r)) throw trouble("The bot has no message in this channel yet. Press **Update my server** first.");
  if (r.place === "stats") {
    const now = async () => (await loadBot(db)).rows.tick, was = parse(await now(), {}).message, back = await pulse(db, secret, true);
    if (!back || !back.ok) throw trouble("Discord didn't take the stats. Try again in a moment.");
    return parse(await now(), {}).message === was ? "The stats are still there, now with the newest numbers." : "The stats are back.";
  }
  if (!(await claim(db, 16, Math.floor(Date.now() / 1000), 60))) throw trouble("It's at it already. Give it a moment.");
  try {
    // somebody else may have pressed it a moment ago
    const fresh = await loadBot(db), old = fresh.built.posts[id], token = await unseal(bot.rows.token, secret);
    built.posts = fresh.built.posts;
    const there = old && old.channel === r.now.id && await change(work, "GET", `/channels/${old.channel}/messages/${old.message}`).then(() => true, (problem) => {
      if (problem.code === 10003) throw problem;
      if (problem.status === 404) return false;
      throw problem;
    });
    if (there && !sure) return "";
    const logos = logosFor(work, r);
    if (logos.length > 0) {
      wanted.clear();
      for (const one of logos) wanted.add(one);
      await quietly(() => stock(db, bot, token, gate ? 100 : 12));
    }
    await sendNote(work, r, true);
    bot.built = { ...fresh.built, posts: built.posts, asked: built.asked };
    await saveBot(db, "built", bot.built);
    if (there) await quietly(() => gone(change(work, "DELETE", `/channels/${old.channel}/messages/${old.message}`)));
    return `${there ? "Posted again, and the old one is gone." : "The message is back."}${built.posts[id].sum === 0 ? " Its picture didn't load, so press **Update my server** later to add it." : ""}`;
  } catch (problem) {
    if (problem.code !== 10003) throw problem;
    guilds.delete(guild.id);
    throw trouble(GONE);
  } finally {
    await db.prepare("UPDATE pace SET wait = 0 WHERE id = 16").run();
  }
}

async function builder(ctx, key, values) {
  const { db, bot, secret, chief, later, tell, show } = ctx;
  if (!chief) throw trouble(TO_BUILD);
  const [what, arg = "", more = ""] = key.split(":"), list = values.list || [], text = (values.text || "").trim();
  let work = await workFor({ db, bot, secret }, what !== "check" && key !== "go:undo" && !values.fresh), { plan } = work, page = "home", said = "";
  const redo = () => {
    work.plan = plan = planOf(bot);
    work.layout = layout(bot, plan, work.guild);
  };
  const keep = async (next) => {
    const all = { ...plan, ...next };
    bot.rows.build = JSON.stringify(Object.fromEntries(Object.entries(all).filter(([k, v]) => JSON.stringify(v) !== JSON.stringify(DRAFT[k]))));
    await saveBot(db, "build", bot.rows.build);
    if (["waiting", "stopped"].includes(bot.built.state) && bot.built.did.length > 0) {
      bot.built.did = [];
      await saveBot(db, "built", bot.built);
    }
    redo();
    said = said || "Saved.";
  };
  const edit = (id, next) => {
    if (plan.more.some((r) => r.id === id)) return keep({ more: plan.more.map((r) => (r.id === id ? { ...r, ...next } : r)) });
    const own = Object.fromEntries(Object.entries({ ...plan.edit[id], ...next }).filter(([, v]) => v !== undefined)), { [id]: _, ...others } = plan.edit;
    return keep({ edit: Object.keys(own).length > 0 ? { ...others, [id]: own } : others });
  };
  const keepDesk = async (next) => {
    const all = { ...bot.desk, ...next };
    bot.desk = all;
    await saveBot(db, "tickets", Object.fromEntries(Object.entries(all).filter(([k, v]) => JSON.stringify(v) !== JSON.stringify(DESK[k]))));
    said = "Saved.";
    if (gate && gate.hears !== undefined && gate.hears !== hears(bot)) later(async () => gate.restart());
    if (bot.built.posts.tickets && !["going", "waiting"].includes(bot.built.state)) later(() => refresh({ db, bot, secret }, "tickets"));
  };
  const find = (id) => roomsOf(plan).find((r) => r.id === id);
  const inPart = (part) => roomsOf(plan).filter((r) => r.part === part);

  // building happens after the answer, a part at a time
  const run = (back) => {
    halt = false;
    later(async () => {
      const me = ctx.me ? `<@${ctx.me}>` : "";
      let state = await buildOn({ db, bot, secret }, { back, fresh: what === "run" || what === "undo-run", by: me, ...(gate ? { most: 6 } : {}) });
      for (let n = 0; gate && state.state === "going" && n < 300; n++) {
        await quietly(() => show(builtCard(bot, state)));
        state = await buildOn({ db, bot, secret }, { back, most: 6 });
      }
      if (["done", "undone"].includes(state.state) && state.done > 0) tell(serverEntry(bot, state), "settings");
      await show(builtCard(bot, state));
    });
    return builtCard(bot, { state: "going", back, done: what === "going" || what === "undoing" ? bot.built.did.length : 0, all: bot.built.all || worklist(work).length + 10, says: "", problems: [], why: "", until: 0 });
  };

  if (what === "go") page = list[0] || (more ? `${arg}:${more}` : arg) || "home";
  else if ((what === "kind" && Object.hasOwn(TEMPLATES, list[0])) || (what === "size" && Object.hasOwn(HOW_BIG, list[0]))) {
    if (Object.keys(plan.rooms).length > 0) said = `This ${what === "kind" ? "template" : "size"} starts with its own channels, so what you turned on and off before is gone. Names and texts stayed.`;
    await keep({ [what]: list[0], rooms: {} });
  }
  else if (what === "rooms") page = "rooms:" + (list[0] || arg);
  else if (what === "on") {
    page = "rooms:" + arg;
    await keep({ rooms: { ...plan.rooms, ...Object.fromEntries(inPart(arg).map((r) => [r.id, list.includes(r.id)])) } });
  } else if (what === "open") page = "room:" + list[0];
  else if (what === "flip" && find(arg)) {
    page = "room:" + arg;
    await keep({ rooms: { ...plan.rooms, [arg]: !find(arg).on } });
  } else if (what === "edit" && find(arg)) {
    page = "room:" + arg;
    const r = find(arg), next = { name: label(values.name, 80), icon: oneFace(values.icon), ...(VOICE.includes(r.see) ? { limit: oneNumber(values.limit, 99, "How many people fit in") } : { topic: (values.topic || "").trim().slice(0, 1000), slow: oneNumber(values.slow, 21600, "Slow mode") }) };
    const [, icon, called, , topic, extra = {}] = ROOMS[arg] || [], first = r.own ? {} : { name: called, icon, topic, slow: extra.slow || 0, limit: extra.limit || 0 };
    if (!next.name) throw trouble("A channel needs a name.");
    await edit(arg, Object.fromEntries(Object.entries(next).map(([k, v]) => [k, v === first[k] ? undefined : v])));
  } else if (what === "see" && find(arg) && Object.hasOwn(SEES, list[0]) && VOICE.includes(list[0]) === VOICE.includes(find(arg).see)) {
    page = "room:" + arg;
    await edit(arg, { see: list[0] === (ROOMS[arg] || [])[3] ? undefined : list[0] });
  } else if (what === "in" && find(arg) && Object.hasOwn(SECTIONS, list[0])) {
    page = "room:" + arg;
    await edit(arg, { part: list[0] === (ROOMS[arg] || [])[0] ? undefined : list[0] });
  } else if (what === "use" && find(arg)) {
    page = "room:" + arg;
    const { [arg]: _, ...others } = plan.use;
    await keep({ use: list[0] ? { ...others, [arg]: list[0] } : { ...others, [arg]: "new" } });
    const r = work.layout.rooms.find((x) => x.id === arg);
    if (list[0] && r && (!r.now || r.now.id !== list[0])) {
      await keep({ use: others });
      said = "That channel doesn't fit here. It's another kind, or used for something else already.";
    }
  } else if ((what === "up" || what === "down") && find(arg)) {
    page = "room:" + arg;
    const part = find(arg).part, ids = inPart(part).map((r) => r.id), on = inPart(part).filter((r) => r.on || r.id === arg).map((r) => r.id), at = on.indexOf(arg), other = on[at + (what === "up" ? -1 : 1)];
    if (other) {
      const [a, b] = [ids.indexOf(arg), ids.indexOf(other)];
      ids.splice(a, 1);
      ids.splice(b, 0, arg);
      await keep({ order: [...plan.order.filter((id) => !ids.includes(id)), ...ids] });
    }
  } else if (what === "place" && find(arg) && Object.hasOwn(SECTIONS, list[0])) {
    // dragged in the app: its new category, and everything in there in its new order
    page = "";
    const [part, ...flow] = list, here = inPart(part).map((r) => r.id), all = [...new Set([...flow, ...here])].filter((id) => id === arg || here.includes(id));
    await edit(arg, { part: part === (ROOMS[arg] || [])[0] ? undefined : part });
    await keep({ order: [...plan.order.filter((id) => !all.includes(id)), ...all] });
  } else if (what === "sort") {
    // the app sends whole lists: categories as #name, channels by their id
    const ids = roomsOf(plan).map((r) => r.id), fine = list.filter((id) => ids.includes(id) || Object.hasOwn(SECTIONS, id.slice(1)));
    await keep({ order: [...plan.order.filter((id) => !fine.includes(id)), ...fine] });
  } else if (what === "plain" && find(arg)) {
    page = "room:" + arg;
    const cut_ = (from) => Object.fromEntries(Object.entries(from).filter(([k]) => k !== arg));
    await keep({ edit: cut_(plan.edit), texts: cut_(plan.texts), art: cut_(plan.art), use: cut_(plan.use), order: plan.order.filter((id) => id !== arg) });
  } else if (what === "part" && Object.hasOwn(SECTIONS, arg)) {
    page = "rooms:" + arg;
    const [icon, name] = SECTIONS[arg], next = { name: label(values.name, 80), icon: oneFace(values.icon) };
    await edit("#" + arg, { name: next.name && next.name !== name ? next.name : undefined, icon: next.icon !== icon ? next.icon : undefined });
  } else if (what === "add" && Object.hasOwn(SECTIONS, arg)) {
    const id = "x" + Array.from(crypto.getRandomValues(new Uint8Array(6)), (b) => LETTERS[b % LETTERS.length]).join("").toLowerCase(), name = label(values.name, 80);
    if (!name) throw trouble("A channel needs a name.");
    page = "room:" + id;
    await keep({ more: [...plan.more, { id, part: arg, icon: oneFace(values.icon), name, see: Object.hasOwn(SEES, values.see) ? values.see : "open", topic: (values.topic || "").trim().slice(0, 1000), slow: 0, limit: 0 }].slice(0, 40) });
  } else if (what === "drop" && arg) {
    page = "rooms:" + ((plan.more.find((r) => r.id === arg) || {}).part || "start");
    await keep({ more: plan.more.filter((r) => r.id !== arg) });
  } else if (what === "ranks") {
    page = "roles";
    const all = ranksOf(plan, roomsOf(plan)), roles = { ...plan.roles };
    for (const r of all) if (r.on !== list.includes(r.id)) roles[r.id] = { ...roles[r.id], on: list.includes(r.id) };
    await keep({ roles });
  } else if (what === "rank") {
    page = "roles";
    const old = ranksOf(plan, roomsOf(plan)).find((r) => r.id === arg), name = label(values.name, 80), color = oneColor(values.color), id = old ? old.id : "y" + Array.from(crypto.getRandomValues(new Uint8Array(6)), (b) => LETTERS[b % LETTERS.length]).join("").toLowerCase();
    if (!name && !old) throw trouble("A role needs a name.");
    if (!old && Object.keys(plan.roles).length >= 40) throw trouble("That's enough roles.");
    if (!name) {
      const { [arg]: _, ...roles } = plan.roles;
      await keep({ roles });
    } else await keep({ roles: { ...plan.roles, [id]: { ...plan.roles[id], name, color, ...(values.icon !== undefined ? { icon: oneFace(values.icon) } : {}), ...(old ? {} : { on: true, team: values.kind === "team", pick: values.kind === "pick" }) } } });
  } else if (what === "front" || what === "head") {
    page = "style";
    if (Object.hasOwn(what === "front" ? FRONTS : HEADS, list[0])) await keep({ [what]: list[0] });
  } else if (what === "theme") {
    page = "style";
    await keep({ color: list[0] === "bot" ? -1 : Object.hasOwn(THEMES, list[0]) ? THEMES[list[0]][1] : plan.color });
  } else if (what === "color") {
    page = "style";
    await keep({ color: oneColor(values.color) });
  } else if (what === "note" && find(arg)) {
    page = more === "texts" ? "texts" : "room:" + arg;
    const [title, normal_] = firstOf(plan, arg), own = { ...plan.texts[arg] }, typed = { title: label(values.title, 150), text: (values.text || "").trim().slice(0, 3000) };
    // somebody took the text out before, and left it that way
    if (typed.text) delete own.bare;
    for (const [k, first] of [["title", title], ["text", normal_]]) {
      if (typed[k] === first || (k === "text" && typed[k] === "")) delete own[k];
      else own[k] = typed[k];
    }
    delete own.off;
    await keep({ texts: { ...plan.texts, [arg]: own } });
  } else if (what === "bit" && find(arg)) {
    page = "room:" + arg;
    const own = swapped(work, arg, more, (values.text || "").trim(), values.was), { [arg]: old_, ...rest } = plan.texts, next = { ...plan, texts: Object.keys(own).length > 0 ? { ...rest, [arg]: own } : rest }, { title, text: words } = rawOf(next, arg);
    // nothing left that people would see, so the message goes away as a whole. With one again it starts with the normal words
    const seen = (raw) => saidIn({ ...work, plan: next, early: true }, listed(arg, raw));
    if (!seen(title) && !seen(words) && howOf(next, arg) === "none" && !["roles", "faq", "tickets"].includes(arg)) {
      await keep({ texts: { ...plan.texts, [arg]: { off: true } } });
      said = "That was the last part, so the bot writes no message in there now.";
    } else await keep({ texts: next.texts });
  } else if (what === "bits" && find(arg)) {
    // the app's Undo: the words and the picture this message had before
    page = "room:" + arg;
    const { own = {}, art = "" } = values, texts = { ...plan.texts }, arts = { ...plan.art };
    const back = { ...(typeof own.title === "string" ? { title: label(own.title, 150) } : {}), ...(typeof own.text === "string" && own.text ? { text: own.text.slice(0, 3000) } : {}), ...Object.fromEntries(["bare", "off", "there"].filter((k) => typeof own[k] === "boolean").map((k) => [k, own[k]])) };
    if (Object.keys(back).length > 0) texts[arg] = back; else delete texts[arg];
    if (typeof art === "string" && (/^(moving|still|none|own:\d+)$/.test(art) || /^https?:\/\/[^\s"'<>]{3,500}$/.test(art))) arts[arg] = art; else delete arts[arg];
    await keep({ texts, art: arts });
    said = "It's back.";
  } else if (what === "quiet" && find(arg)) {
    page = "room:" + arg;
    const own = { ...plan.texts[arg] }, r = work.layout.rooms.find((x) => x.id === arg), on = !!r && posts(plan, r);
    if (on) Object.assign(own, { off: true, there: false });
    else {
      delete own.off;
      own.there = true;
    }
    await keep({ texts: { ...plan.texts, [arg]: own } });
  } else if (what === "again" && find(arg)) {
    page = "room:" + arg;
    said = await postAgain(ctx, work, arg, more === "new");
    if (said) tell({ spot: "refresh", did: `posted the ${find(arg).place === "stats" ? "stats" : "message"} in <#${bot.built.ids[arg]}> again`, lines: [] }, "settings");
    else page = "again:" + arg;
  } else if (what === "ask") {
    page = "asked";
    const all = structuredClone(plan.asked.length > 0 ? plan.asked : ASKED), i = Number(arg), q = label(values.title, 100);
    if (arg === "new") all.push([q, text]);
    else if (!q || !text) all.splice(i, 1);
    else all[i] = [q, text];
    if (all.length > 25) throw trouble("Discord shows 25 questions at most.");
    await keep({ asked: all });
  } else if (what === "asked-plain") {
    page = "asked";
    await keep({ asked: [] });
  } else if (what === "pics" && list[0] === "own" && !plan.art.all) {
    page = "pic:all";
    said = "Add your picture first.";
  } else if (what === "pics" && (list[0] === "own" || Object.hasOwn(PICS, list[0]))) {
    page = "pics";
    await keep({ pics: list[0] });
  } else if (what === "wide") {
    page = "pics";
    await keep({ art: Object.fromEntries(Object.entries(plan.art).filter(([id]) => id === "all" || DRESS.includes(id))) });
  } else if (what === "pic") {
    page = "pic:" + arg;
    const { [arg]: _, ...others } = plan.art;
    if (["moving", "still", "none"].includes(list[0]) || (list[0] === "all" && WEARS.includes(arg) && plan.art.all)) await keep({ art: { ...others, [arg]: list[0] } });
    else if (list[0] === "same") await keep({ art: others });
    else if (list[0] === "file") await keep({ art: { ...others, [arg]: "own:" + ((await db.prepare("SELECT length(data) AS n FROM pictures WHERE name = ?").bind(arg).first()) || { n: 0 }).n } });
  } else if (what === "art") {
    page = "pic:" + arg;
    await keep({ art: { ...plan.art, [arg]: oneLink((values.link || "").trim()) }, ...(arg === "all" ? { pics: "own" } : {}) });
  } else if (what === "picture" && (arg === "all" || Object.hasOwn(SECTIONS, arg.replace(/^#/, "")) || DRESS.includes(arg) || Object.hasOwn(ROOMS, arg) || plan.more.some((r) => r.id === arg))) {
    page = "pic:" + arg;
    const n = await keepPicture(db, arg, values.picture && values.picture.url ? await loaded(values.picture) : values.picture);
    if (n > 0) await keep({ art: { ...plan.art, [arg]: "own:" + n }, ...(arg === "all" ? { pics: "own" } : {}) });
    if (n > 0 && arg !== "all" && !DRESS.includes(arg) && !work.layout.rooms.some((r) => [r.id, "#" + r.part].includes(arg) && posts(plan, r))) {
      page = "pics";
      said = arg[0] === "#" ? `Saved, but the bot writes no message in **${SECTIONS[arg.slice(1)][1]}** right now, so nobody sees it. Let it write one in a channel there, under **Texts**.` : `Saved, but the bot writes no message in ${arg} right now, so nobody sees it. Turn that channel on under **Channels**.`;
    }
  } else if (what === "rest" && Object.hasOwn(LEFT, list[0])) {
    page = "mine";
    await keep({ rest: list[0] });
  } else if (what === "restyle") {
    page = "mine";
    await keep({ restyle: arg === "on" });
  } else if (what === "hide") {
    page = "mine";
    await keep({ hide: { ...plan.hide, ...Object.fromEntries(work.layout.rooms.filter((r) => r.place && r.now && !r.mine).map((r) => [r.id, list.includes(r.id)])) } });
  } else if (what === "flags") {
    page = "more";
    await keep(Object.fromEntries(Object.keys(FLAGS).map((k) => [k, list.includes(k)])));
  } else if (what === "works" || what === "broken") {
    page = "works";
    // one that's picked here leaves the other list, and the ones that were there keep their order
    const some = pickable(what, Number(arg)), next = [...plan[what].filter((id) => !some.includes(id) || list.includes(id)), ...some.filter((id) => list.includes(id) && !plan[what].includes(id))], other = what === "works" ? "broken" : "works";
    await keep({ [what]: next, [other]: plan[other].filter((id) => !next.includes(id)) });
  } else if (what === "lists") {
    page = "works";
    if (Object.hasOwn(LISTS, list[0])) await keep({ lists: list[0] });
  } else if (what === "checks") {
    page = "works";
    if (Object.hasOwn(CHECKS, list[0])) await keep({ checks: list[0] === "yes" });
  } else if (what === "needs") {
    page = "works";
    await keep({ needs: [...new Set(text.split(/[\n,;\u00B7]+/).map((x) => label(x, 40)).filter(Boolean))].slice(0, 30) });
  } else if (what === "normal" && find(arg)) {
    page = arg === "works" ? "works" : "room:" + arg;
    const { [arg]: old_, ...rest } = plan.texts;
    await keep({ texts: rest });
  } else if (what === "script") {
    page = "more";
    await keep({ script: text.slice(0, 1000) });
  } else if (what === "called") {
    page = "more";
    await keep({ name: label(values.name, 80) });
  } else if (what === "topics") {
    page = "desk";
    if (list.length > 0) await keepDesk({ on: list });
  } else if (what === "topic") {
    page = "desk";
    const old = topicsOf(bot, plan).find((t) => t.id === arg), id = old ? arg : "z" + Array.from(crypto.getRandomValues(new Uint8Array(6)), (b) => LETTERS[b % LETTERS.length]).join("").toLowerCase(), name = label(values.name, 80);
    if (!name && !old) throw trouble("A topic needs a name.");
    const asks = text.split("\n").map((l) => l.trim()).filter(Boolean).slice(0, 4).map((l, i) => {
      const q = label(l.replace(/\s*\*$/, ""), 45), same = old && old.asks.find(([x]) => x === q);
      return [q, same ? same[1] : i === 0 ? 1 : 0, /\*$/.test(l) ? 1 : 0];
    });
    const on = bot.desk.on.length > 0 ? bot.desk.on : topicsOf(bot, plan).filter((t) => t.on).map((t) => t.id);
    if (!name) {
      const { [arg]: _, ...own } = bot.desk.own;
      await keepDesk({ own, on: Object.hasOwn(TOPICS, arg) ? bot.desk.on : bot.desk.on.filter((one) => one !== arg) });
    } else await keepDesk({ own: { ...bot.desk.own, [id]: { name, icon: oneFace(values.icon), about: label(values.about, 100), asks } }, ...(old ? {} : { on: [...on, id] }) });
  } else if (["most", "quiets", "keep", "ping"].includes(what)) {
    page = "desk";
    const value = list[0] || "", next = what === "most" ? { most: Number(value) } : what === "quiets" ? { quiet: Number(value) } : what === "keep" ? { keep: Number(value) } : { ping: value === "auto" ? "" : value };
    if (what === "ping" || Object.hasOwn({ most: TICKETS_MOST, quiets: TICKETS_QUIET, keep: TICKETS_KEEP }[what], value)) await keepDesk(next);
  } else if (what === "ways") {
    page = "desk";
    await keepDesk({ way: arg === "menu" ? "menu" : "buttons" });
  } else if (what === "extras") {
    page = "desk";
    await keepDesk(Object.fromEntries(extrasOf().map(([k]) => [k, list.includes(k)])));
  } else if (what === "hello") {
    page = "desk";
    await keepDesk({ hello: text === HELLO ? "" : text.slice(0, 1000) });
  } else if (what === "shut") {
    page = "desk";
    await keepDesk(arg === "on" ? { shut: true, shutSay: text === SHUT ? "" : text.slice(0, 300) } : { shut: false });
  } else if (what === "team") {
    const staff = bot.built.team.map((id) => bot.built.ids["@" + id]).filter(Boolean), was = bot.place, next = { ...bot.place, roles: [...new Set([...bot.place.roles, ...staff])].slice(0, 25) };
    bot.place = next;
    await saveBot(db, "place", next);
    if (was.roles.length === 0) later(async () => sendCommands(bot, await unseal(bot.rows.token, secret)));
    tell(placeEntry(was, next, "roles"), "settings");
    return builtCard(bot, { state: "done", problems: bot.built.problems });
  } else if (what === "check") page = "ready";
  else if (what === "run" || what === "going") return run(false);
  else if (what === "undo-run" || what === "undoing") return run(true);
  else if (what === "halt") {
    halt = true;
    return drawing(bot).card("off", "Stopping", ["It finishes the step it's at."], [[{ ...drawing(bot).button("Back to the plan", "list", "srv|nyx|go:home") }]]);
  } else if (what === "spare") {
    page = "undo";
    bot.built.spare = list.filter((id) => bot.built.made.channels.includes(id));
    work.built.spare = bot.built.spare;
    await saveBot(db, "built", bot.built);
  } else if (what === "drop" && !arg) {
    page = "ready";
    const all = spareIn(work).slice(0, 25);
    bot.built.drop = { ...bot.built.drop, ...Object.fromEntries(all.map((x) => [x.id, list.includes(x.id)])) };
    work.built.drop = bot.built.drop;
    await saveBot(db, "built", bot.built);
  } else if (what === "fresh") {
    await keep(Object.fromEntries(Object.entries(DRAFT)));
    said = "Back to the start. Your server didn't change.";
  } else throw trouble("This button is from an older version. Type /server build again.");

  Object.assign(bot, { said, page, view: work });
  return builderPage(ctx, work, page, said);
}

// the parts of a message as choices for a dropdown
const chunks = (plan, id) => {
  const { title, text } = rawOf(plan, id), plainly = (raw) => ({ "{places}": "The list of channels", "{executors}": "The list of executors", "{broken}": "The ones that don't work", "{script}": "Your script's line" }[raw.trim()] || raw.replace(/```\w*|\*\*|^-# |^#+ /gm, "").replace(/\s+/g, " ").trim()) || "A line";
  return [...(title ? [{ id: "title", name: title.slice(0, 100), about: "The title" }] : []), ...partsOf(text).slice(0, 23).map((p) => ({ id: p.id, name: plainly(listed(id, p.raw)).slice(0, 100) })), { id: "new", name: "Add a line" }];
};

// Discord's dropdowns have 25 choices at most. The old ones are only there for the list of what doesn't work
const pickable = (what, n) => {
  const all = Object.keys(EXECUTORS), half = Math.ceil(all.length / 2);
  return n === 0 ? all.slice(0, half) : n === 1 ? all.slice(half) : what === "broken" && n === 2 ? Object.keys(OLD) : [];
};

function builderPage({ bot }, work, page, said) {
  const { plan, guild, built, layout: drawn } = work, draw = drawing(bot), { card, button, face } = drawing(bot, true), [here, sub = ""] = page.split(":"), rooms = roomsOf(plan);
  const go = (label_, spot, id, style) => button(label_, spot, "srv|nyx|" + id, style), emoji = (icon) => (icon && !draw.quiet ? { emoji: iconOf(icon) } : {});
  const menu = (id, placeholder, from, chosen, min = 1, max = 1) => [{
    type: 3, custom_id: "srv|nyx|" + id, placeholder, min_values: min, max_values: Math.max(1, max),
    options: from.slice(0, 25).map(({ id: value, name, about, icon }) => ({ value, label: name.slice(0, 100), ...(about ? { description: about.slice(0, 100) } : {}), ...emoji(icon), default: chosen.includes(value) })),
  }];
  const of = (from) => Object.entries(from).map(([id, words]) => ({ id, name: [words].flat()[0], about: [words].flat()[1] }));
  const nav = (id) => menu("go", "What do you want to change?", [{ id: "home", name: "The plan", about: "All channels at a glance" }, ...of(BUILD_PAGES)], [id]);
  const done = said && `${draw.face(said === "Saved." ? "ok" : "bell")} ${said}`, show = (id, title, words, rows, color) => card("gear", title, [words, done], [...rows, nav(id)], color);
  const old = built.made.channels.length > 0, steps = worklist({ ...work, built: structuredClone(built) }), sum = countUp(work, steps), going = ["going", "waiting", "stopped"].includes(built.state) && built.did.length > 0;
  work.todo = sum.all;

  if (here === "rooms" && Object.hasOwn(SECTIONS, sub)) {
    const all = rooms.filter((r) => r.part === sub), on = all.filter((r) => r.on), [icon, name] = SECTIONS[sub], own = plan.edit["#" + sub] || {}, there = drawn.rooms.filter((r) => r.part === sub);
    return show("rooms", clean(own.name || name, 80), on.length > 0 ? on.map((r) => `${roomName(there.find((x) => x.id === r.id) || { ...r, title: styled(plan, r) })} ${r.topic || SEES[r.see][0]}`).join("\n") : "No channels here, so this category isn't made.", [
      menu("rooms", "Another category", Object.entries(SECTIONS).map(([id, [face_, called]]) => ({ id, icon: face_, name: (plan.edit["#" + id] || {}).name || called, about: `${rooms.filter((r) => r.part === id && r.on).length} of ${rooms.filter((r) => r.part === id).length}` })), [sub]),
      ...(all.length > 0 ? [menu("on:" + sub, "No channels", all.map((r) => ({ id: r.id, icon: r.icon, name: r.name, about: r.topic || SEES[r.see][0] })), on.map((r) => r.id), 0, Math.min(25, all.length))] : []),
      ...(on.length > 0 ? [menu("open", "Open one to change it", on.map((r) => ({ id: r.id, icon: r.icon, name: r.name, about: SEES[r.see][0] })), [])] : []),
      [go("Add your own", "new", "form:add:" + sub, 1), go("Rename the category", "note", "form:part:" + sub)],
    ]);
  }
  if (here === "rooms") return show("rooms", "Channels", "Pick a category. Then you can turn its channels on and off, change them, or add your own.", [menu("rooms", "Pick a category", Object.entries(SECTIONS).map(([id, [icon, name]]) => ({ id, icon, name: (plan.edit["#" + id] || {}).name || name, about: rooms.filter((r) => r.part === id && r.on).map((r) => r.name).join(", ") || "Nothing yet" })), [])]);
  if (here === "room") {
    const r = rooms.find((x) => x.id === sub);
    if (!r) throw trouble("This channel is gone.");
    const there = drawn.rooms.find((x) => x.id === sub) || { ...r, title: styled(plan, r), now: null }, voice = VOICE.includes(r.see), note = !voice && r.on && posts(plan, there), has = Object.hasOwn(SAID, r.id) || wrote(plan, r.id);
    const facts = [
      !r.on && "It's off, so it isn't made.", there.now && !there.mine ? `It's your <#${there.now.id}>. What's in it stays.` : there.now ? `It's <#${there.now.id}>.` : r.on && "It's new.", `**${SEES[r.see][0]}.** ${SEES[r.see][1]}.`, r.topic && `**Topic:** ${clean(r.topic, 300)}`, !voice && r.slow > 0 && `**Slow mode:** ${sayTime(r.slow)}`, voice && r.limit > 0 && `**Fits:** ${r.limit} people`,
      r.place && `The bot writes your ${{ log: "staff log", feed: "players' activity", stats: "stats", errors: "script's errors" }[r.place]} here.`, !voice && (note ? "The bot writes a message in it." : has && r.on && "The bot doesn't write a message in it."),
      ...(r.id === "works" && r.on ? (plan.works.length + plan.broken.length > 0 ? [plan.works.length > 0 && `**In the list:** ${plan.works.map(executorName).join(", ")}`, plan.broken.length > 0 && `**Won't work:** ${plan.broken.map(executorName).join(", ")}`] : ["**The list is empty.** Press **Pick executors**, then the bot writes them in here."]) : []),
    ].filter(Boolean).join("\n"), kinds = Object.entries(SEES).filter(([id]) => VOICE.includes(id) === voice).map(([id, [name, about]]) => ({ id, name, about }));
    return card("=" + r.icon, clean(r.name, 80), [facts, done], [
      menu("see:" + r.id, "Who it's for", kinds, [r.see]), menu("in:" + r.id, "Category", Object.entries(SECTIONS).map(([id, [icon, name]]) => ({ id, icon, name: (plan.edit["#" + id] || {}).name || name })), [r.part]),
      [{ type: 8, custom_id: "srv|nyx|use:" + r.id, placeholder: "Use a channel you already have", channel_types: voice ? [2] : [0, 5, 15], min_values: 0, max_values: 1, ...(there.now ? { default_values: [{ id: there.now.id, type: "channel" }] } : {}) }],
      ...(note ? [menu("form:bit:" + r.id, "Change one part of the message, or take it out", chunks(plan, r.id), [])] : []),
      [go("Change it", "note", "form:room:" + r.id, 1), !voice && go(has ? "Change the message" : "Write a message", "bell", "form:note:" + r.id), r.id === "works" && go("Pick executors", "server", "go:works", plan.works.length > 0 ? 2 : 1), note && go("Picture", "star", "go:pic:" + r.id), r.id === "updates" && button("Connect GitHub", "rocket", "set|nyx|go:github"), !voice && has && go(note ? "No message" : "With a message", note ? "off" : "on", "quiet:" + r.id)],
      ...(canAgain(work, there) ? [[go(r.place === "stats" ? "Post the stats again" : "Post the message again", "refresh", "again:" + r.id)]] : []),
      [go("Up", "list", "up:" + r.id), go("Down", "list", "down:" + r.id), r.own ? go("Delete it", "trash", "drop:" + r.id, 4) : go(r.on ? "Leave it out" : "Put it in", r.on ? "off" : "on", "flip:" + r.id, r.on ? 2 : 3), !r.own && (plan.edit[r.id] || plan.texts[r.id] || plan.art[r.id] || plan.use[r.id]) && go("Back to normal", "reset", "plain:" + r.id), go("The whole category", "list", "go:rooms:" + r.part)],
      nav("rooms"),
    ]);
  }
  if (here === "again") {
    const post_ = built.posts[sub] || {};
    return card("bell", "The message is still there", [`Nobody deleted the one in <#${post_.channel}>. You can still post it again: the new one goes to the bottom, and the old one goes away.`], [[
      go("Post it again", "refresh", `again:${sub}:new`, 1), go("Leave it", "ok", "go:room:" + sub), { type: 2, style: 5, label: "Look at it", url: `https://discord.com/channels/${guild.id}/${post_.channel}/${post_.message}` },
    ]]);
  }
  if (here === "roles") {
    const all = ranksOf(plan, rooms), on = all.filter((r) => r.on), says = (r) => drawn.roles.find((x) => x.id === r.id && x.now) ? `<@&${drawn.roles.find((x) => x.id === r.id).now.id}>` : `**${clean(r.name, 60)}**`;
    const group = (kind, title) => on.some((r) => r.kind === kind) && `**${title}**\n${on.filter((r) => r.kind === kind).map((r) => `${says(r)}${r.about ? `: ${r.about}` : ""}`).join("\n")}`;
    return show("roles", "Roles", [group("team", "Your team"), group("give", "You give them to people"), group("gate", "People get it below the rules"), group("pick", "People pick them with a button")].filter(Boolean).join("\n\n") || "No roles.", [
      menu("ranks", "No roles", all.map((r) => ({ id: r.id, icon: r.icon, name: r.name, about: r.about || { team: "For your team", pick: "People pick it", give: "You give it to people" }[r.kind] })), on.map((r) => r.id), 0, Math.min(25, all.length)), menu("form:rank", "Open one to change it", all.map((r) => ({ id: r.id, icon: r.icon, name: r.name })), []),
      [go("Add a role", "new", "form:rank:new", 1)],
    ]);
  }
  if (here === "style") {
    const theme = Object.keys(THEMES).find((t) => THEMES[t][1] === plan.color), color = colorOf(bot, plan);
    return show("style", "Look", `${sketch({ groups: drawn.groups.slice(0, 2) })}\n\n**Color:** ${plan.color < 0 ? "like the bot's messages" : theme ? THEMES[theme][0] : hex(color)}`, [
      menu("front", "Channels", Object.entries(FRONTS).map(([id, [name, about]]) => ({ id, name, about })), [plan.front]), menu("head", "Categories", Object.entries(HEADS).map(([id, [name, about]]) => ({ id, name, about })), [plan.head]),
      menu("theme", "Your own color: " + hex(color), [{ id: "bot", name: "Like the bot's messages", about: "Change that under /settings, Look" }, ...Object.entries(THEMES).map(([id, [name]]) => ({ id, name }))], [plan.color < 0 ? "bot" : theme || ""]), [go("Own color", "note", "form:color")],
    ]);
  }
  if (here === "texts" || here === "asked") {
    const all = plan.asked.length > 0 ? plan.asked : ASKED;
    if (here === "asked") return show("texts", "Quick answers", `${all.map(([q]) => `\u2022 ${clean(q, 100)}`).join("\n")}\n-# A question is left out when its answer needs a channel you don't have.`, [
      menu("form:ask", "Open one to change it", all.map(([q], i) => ({ id: String(i), name: q })), []), [go("Add a question", "new", "form:ask:new", 1), plan.asked.length > 0 && go("Back to normal", "reset", "asked-plain"), go("Other texts", "list", "go:texts")],
    ]);
    const some = drawn.rooms.filter((r) => r.on && !r.voice && (Object.hasOwn(SAID, r.id) || wrote(plan, r.id)));
    return show("texts", "Texts", some.length > 0 ? `The bot writes these, and changes them when you press **Update my server**.\n${some.map((r) => `${roomName(r)} ${posts(plan, r) ? clean(faceless(saidIn({ ...work, early: true }, rawOf(plan, r.id).title)), 80) : "no message"}`).join("\n")}` : "None of your channels has a message.", [
      ...(some.length > 0 ? [menu("form:note", "Pick one", some.map((r) => ({ id: r.id, icon: r.icon, name: r.name, about: wrote(plan, r.id) ? "Yours" : r.topic })), [])] : []), [go("Quick answers", "search", "go:asked", 1), go("Your script's line", "note", "form:script")],
    ]);
  }
  if (here === "pics" || here === "pic") {
    const spots = picturesOf(work), wide = widePictures(work), dress = dressed(plan, drawn, guild), kept = keptPictures(work);
    const wideHow = (id) => (id === "all" ? (plan.pics === "own" && plan.art.all) || nyxOf_(plan) : plan.art[id] || wideHow("all")), how_ = (id) => (DRESS.includes(id) ? dress[id] || (guild[id] ? "yours" : "none") : id === "all" || id[0] === "#" ? wideHow(id) : howOf(plan, id));
    const saysHow = (how) => ({ moving: "moving", still: "still", none: "nothing", yours: "yours stays", off: "your server needs more boosts first" }[how] || "your own"), sameAs = (from) => (from === "all" ? ", the one for all" : from[0] === "#" ? `, the one for ${clean((wide.find((w) => w.id === from) || { name: "its category" }).name, 60)}` : "");
    const nowIs = (id) => saysHow(how_(id)) + (id === "all" || DRESS.includes(id) ? "" : id[0] === "#" ? (plan.art[id] ? "" : ", like all banners") : sameAs(fromOf(plan, id)));
    if (here === "pics") return show("pics", "Pictures", `**All banners:** ${nowIs("all")}\n${[...wide.filter((w) => w.id !== "all" && plan.art[w.id]).map((w) => ({ ...w, name: `Category ${w.name}` })), ...spots].map((s) => `**${clean(s.name, 60)}:** ${nowIs(s.id)}`).join("\n")}\n-# A channel's own picture comes first, then its category's, then the one for all. The Nyx ones take your color.`, [
      menu("pics", "All banners", [...of(PICS), { id: "own", name: "Your own", about: "One picture of yours for all of them" }], [plan.pics]), ...(wide.length > 1 ? [menu("go:part", "Change a whole category", wide.slice(1).map((w) => ({ ...w, id: "pic:" + w.id })), [])] : []), menu("go:pic", "Change one", spots.map((s) => ({ ...s, id: "pic:" + s.id })), []),
      [go("Your own for all", "star", "go:pic:all", 1), ...(kept > 0 ? [go("Use one for all of them", "reset", "wide")] : [])],
    ]);
    const spot = [...wide, ...spots].find((s) => s.id === sub);
    if (!spot) throw trouble("There's no picture here.");
    const how = plan.art[sub] || "", own = how.startsWith("own:"), linked = /^https?:/.test(how), dressing = DRESS.includes(sub), lively = !dressing || (sub !== "splash" && guild.features.includes(sub === "icon" ? "ANIMATED_ICON" : "ANIMATED_BANNER"));
    const shows = how_(sub), sees = /^https?:/.test(shows) ? shows : ["moving", "still"].includes(shows) ? `${LOOKS}art/${sub === "all" ? "welcome" : drawnFor(plan, sub)}.${shows === "moving" ? "gif" : "png"}` : "";
    return card("star", `Picture: ${clean(spot.name, 60)}`, [`${dressing ? DRESSED[sub][1] : spot.about}.\n**Now:** ${nowIs(sub)}${sees && !/^https?:/.test(shows) && colorOf(bot, plan) !== EMBER ? "\n-# It gets your color once it's in your server." : ""}`, done], [
      ...(sees ? [{ type: 12, items: [{ media: { url: sees } }] }] : []),
      sub === "all" ? menu("pics", "All banners", [...of(PICS), ...(plan.art.all ? [{ id: "own", name: "Your own" }] : [])], [plan.pics]) : menu("pic:" + sub, "Pick one", [{ id: "same", name: dressing && guild[sub] ? "Keep the one I have" : "Like the others", about: dressing ? "" : `Now that's ${saysHow(sub[0] === "#" ? wideHow("all") : howOf(plan, sub, true))}` }, ...(WEARS.includes(sub) && plan.art.all ? [{ id: "all", name: "The one for all banners" }] : []), ...(lively ? [{ id: "moving", name: "Nyx, moving" }] : []), { id: "still", name: "Nyx, still" }, { id: "none", name: dressing ? "Change nothing" : "No picture" }, ...(own ? [{ id: "file", name: "Your own picture" }] : [])], [own ? "file" : linked ? "" : how || "same"]),
      [go("Use a link", "note", "form:art:" + sub, 1), go("All pictures", "list", "go:pics")], "-# You have it as a file? Type **/server picture**, or drop it into the Nyx app.", nav("pics"),
    ]);
  }
  if (here === "desk") {
    const { desk } = bot, topics = topicsOf(bot, plan), on = topics.filter((t) => t.on), has = rooms.some((r) => r.id === "tickets" && r.on), roles = drawn.roles.filter((r) => r.kind === "team" && r.now);
    return show("desk", "Tickets", [has ? "" : `**Tickets are off.** Turn on **open-a-ticket** under **Channels**, **Support**.`, desk.shut && `${face("off")} **Paused.** People see: ${clean(desk.shutSay || SHUT, 300)}`, `**People can ask about:**\n${on.map((t) => `${draw.quiet || !t.icon ? "\u2022" : t.icon} ${clean(t.name, 80)}`).join("\n")}`, desk.copy && !guild.reads && `-# To keep a copy of what was written, the bot has to be allowed to read messages. Turn on **Message Content Intent** on [Discord's page for your bot](https://discord.com/developers/applications/${bot.app.id}/bot).`].filter(Boolean).join("\n\n"), [
      menu("topics", "Topics", topics.map((t) => ({ id: t.id, icon: t.icon, name: t.name, about: t.about })), on.map((t) => t.id), 1, Math.min(25, topics.length)), menu("form:topic", "Open one to change it", topics.map((t) => ({ id: t.id, icon: t.icon, name: t.name, about: many(t.asks.length, "question") })), []),
      menu("quiets", "When nobody writes", of(TICKETS_QUIET), [String(desk.quiet)]), menu("keep", "After it's closed", of(TICKETS_KEEP), [String(desk.keep)]), menu("most", "How many one person can have open", of(TICKETS_MOST), [String(desk.most)]),
      menu("extras", "Nothing extra", of(Object.fromEntries(extrasOf())), extrasOf().map(([k]) => k).filter((k) => desk[k]), 0, extrasOf().length),
      ...(roles.length > 0 ? [menu("ping", "Who gets pinged", [{ id: "", name: "The Support role", about: "Or your whole team, if there's no Support role" }, { id: "none", name: "Nobody" }, ...roles.map((r) => ({ id: r.now.id, name: r.name }))].map((x) => ({ ...x, id: x.id || "auto" })), [desk.ping || "auto"])] : []),
      [go("Add a topic", "new", "form:topic:new", 1), go("First message", "bell", "form:hello"), go(desk.way === "menu" ? "Buttons instead" : "Dropdown instead", "list", desk.way === "menu" ? "ways:buttons" : "ways:menu"), desk.shut ? go("Open again", "on", "shut:off", 3) : go("Pause", "off", "form:shut")],
    ]);
  }
  if (here === "mine") {
    const tags = (from) => from.map((r) => `<#${r.now.id}>`).join(", ").replace(/, ([^,]*)$/, " and $1"), stays = drawn.rooms.filter((r) => r.now && !r.mine && r.place && r.open), used = drawn.rooms.filter((r) => r.now && !r.mine), ranks = drawn.roles.filter((r) => r.now && !r.mine), open = drawn.rooms.filter((r) => r.now && !r.mine && r.place && (r.open || openTo(guild, r.now)));
    return show("mine", "What's already there", [
      used.length > 0 ? `**These become part of it**\n${used.map((r) => (roomName(r).includes("\u2192") ? roomName(r) : `${roomName(r)} ${{ log: "staff log", feed: "activity", stats: "stats", errors: "errors" }[r.place] || r.name}`)).join("\n")}` : "None of your channels fits into the plan by its name. To use one, open the channel in the plan and pick yours.",
      ranks.length > 0 && `**These roles of yours get used**\n${ranks.map((r) => `<@&${r.now.id}> ${{ team: "sees the team's channels", give: r.about.toLowerCase(), gate: "for everyone who read the rules", pick: "people can pick it" }[r.kind]}`).join("\n")}\nIf one is meant for something else, open it under **Roles** and give the new one another name.`,
      drawn.rest.length > 0 && `**${plan.rest === "archive" ? "These go into the archive" : "These stay the way they are"}**\n${drawn.rest.slice(0, 40).map((c) => `<#${c.id}>`).join(" ")}${drawn.rest.length > 40 ? ` and ${drawn.rest.length - 40} more` : ""}`,
      open.length > 0 && `${face("warn")} Everyone can see ${tags(open)} so far. ${stays.length > 0 ? `${tags(stays)} ${stays.length > 1 ? "stay that way, unless you hide them below" : "stays that way, unless you hide it below"}.` : "After building, only your team can."}`, "Nothing of yours is ever deleted.",
    ].filter(Boolean).join("\n\n"), [
      menu("rest", "The others", of(LEFT), [plan.rest]), ...(open.length > 0 ? [menu("hide", "Hide none of them", open.map((r) => ({ id: r.id, icon: r.icon, name: `Hide ${r.now.name}`.slice(0, 100), about: "Only your team sees it then" })), open.filter((r) => !r.open).map((r) => r.id), 0, open.length)] : []),
      [plan.restyle ? go("Keep their old names", "note", "restyle:off") : go("Give them matching names", "star", "restyle:on")],
    ]);
  }
  if (here === "more") return show("more", "More", [`**Your script's line:** ${plan.script ? "\n```lua\n" + plan.script.replaceAll("```", "").slice(0, 600) + "\n```" : "none yet"}`, `**Name in the texts:** ${clean(plan.name || guild.name, 80)}`].join("\n"), [
    menu("flags", "Nothing extra", of(FLAGS), Object.keys(FLAGS).filter((k) => plan[k]), 0, Object.keys(FLAGS).length),
    [go("Your script's line", "note", "form:script", 1), go("Name in the texts", "note", "form:called"), go("Start over", "reset", "go:fresh")],
  ]);
  if (here === "works") {
    const r = rooms.find((x) => x.id === "works"), { text } = rawOf(plan, "works"), any = plan.works.length + plan.broken.length > 0, misses = wrote(plan, "works") && [["{executors}", plan.works], ["{broken}", plan.broken]].filter(([word, ids]) => ids.length > 0 && !listed("works", text).includes(word)).map(([word]) => word);
    const pick = (what, n, placeholder) => menu(`${what}:${n}`, placeholder, pickable(what, n).map((id) => ({ id, name: executorName(id), icon: !draw.quiet && bot.look.logos !== "none" && Object.hasOwn(bot.shelf, id) ? draw.logo(id) : "" })), plan[what], 0, pickable(what, n).length);
    return show("works", "Executors", [
      plan.works.length > 0 && `**Works:** ${plan.works.map(executorName).join(", ")}`, plan.broken.length > 0 && `**Won't work:** ${plan.broken.map(executorName).join(", ")}`, plan.needs.length > 0 && `**Needs:** ${plan.needs.map((x) => clean(x, 40)).join(", ")}`, !any && "Pick the ones that work and the ones that don't. The bot writes them in a channel of their own, with their logos.",
      any && !r.on && "**The channel is off,** so nobody sees them.", misses && misses.length > 0 && `**You wrote this message yourself,** and it doesn't have \`${misses.join("\` and \`")}\` in it, so what you pick here isn't shown. Add it, or use the normal message.`,
    ].filter(Boolean).join("\n"), [
      pick("works", 0, "Executors your script works with"), pick("works", 1, "More executors it works with"), pick("broken", 0, "Executors that won't work"), pick("broken", 1, "More that won't work"), pick("broken", 2, "Old ones that won't work"),
      menu("lists", "How the lists look", of(LISTS), [plan.lists]), menu("checks", "Does your script check the executor?", of(CHECKS), [plan.checks ? "yes" : "no"]),
      [go("What your script needs", "note", "form:needs", 1), go("Change the message", "bell", "form:note:works"), wrote(plan, "works") && go("Use the normal message", "reset", "go:normal:works"), any && !r.on && go("Put the channel in", "on", "flip:works", 3)],
    ]);
  }
  if (here === "normal") return card("warn", "Use the normal message?", ["The words you wrote yourself for this channel are gone then. The lists you picked and the picture stay."], [[go("Use the normal message", "reset", "normal:" + sub, 4), go("Keep mine", "ok", sub === "works" ? "go:works" : "go:room:" + sub)]], RED);
  if (here === "fresh") return card("warn", "Start over?", ["The plan goes back to how it was at the start: channels, texts, pictures, everything. Your Discord server doesn't change."], [[go("Start over", "reset", "fresh", 4), go("Keep my plan", "ok", "go:home")]], RED);
  if (here === "undo") {
    const wrote = wroteIn(guild, built), made = built.made.channels.map((id) => guild.channels.find((c) => c.id === id)).filter((c) => c && c.type !== 4), theirs = Object.keys(built.was.channels).filter((id) => guild.channels.some((c) => c.id === id && c.type !== 4)).length;
    if (!old && built.made.roles.length === 0) return show("home", "Nothing to undo", "The bot hasn't built anything here.", []);
    const spare = built.spare.filter((id) => made.some((c) => c.id === id)), asks = guild.channels.filter((c) => c.type === 0 && built.ids["#desk"] && c.parent_id === built.ids["#desk"] && !built.made.channels.includes(c.id)).length;
    return card("warn", "Undo it all?", [
      `This deletes ${many(made.length - spare.length, "channel")} and ${many(built.made.roles.length, "role")} the bot made.${theirs > 0 ? ` Your own ${many(theirs, "channel")} it changed go back to how they were.` : ""}`,
      wrote.length > 0 && `${face("warn")} **People already wrote in** ${wrote.slice(0, 20).map((c) => `<#${c.id}>`).join(" ")}. That's gone too, unless you keep the channel.`, asks > 0 && `${face("bell")} ${asks === 1 ? "The ticket that's there stays" : `The ${asks} tickets that are there stay`} until your team closes ${asks === 1 ? "it" : "them"}.`, "It can't be brought back.",
    ], [
      ...(made.length > 0 ? [menu("spare", "Keep some of them", [...wrote.filter((c) => c.type !== 4), ...made.filter((c) => !wrote.includes(c))].slice(0, 25).map((c) => ({ id: c.id, name: c.name })), spare, 0, Math.min(25, made.length))] : []),
      [go("Delete and put back", "trash", "undo-run", 4), go("Keep everything", "ok", "go:home")],
    ], RED);
  }
  const lacks = needs(plan, drawn, guild);
  if (here === "ready") {
    if (lacks.must.length > 0) return card("off", "The bot needs a few more rights", [
      `So far it can only write messages. To build, it needs:\n${lacks.must.map((n) => `\u2022 ${MAY[n][1]}`).join("\n")}`, "Press **Allow it on Discord**, confirm there, and come back. It never asks for **Administrator**.", "-# Or turn them on yourself: **Server Settings**, **Roles**, the bot's role.",
    ], [[{ type: 2, style: 5, label: "Allow it on Discord", url: inviteTo(bot, guild, lacks.all) }, go("Done, go on", "ok", "check", 3), go("Back to the plan", "list", "go:home")]]);
    const both = (a, one, b, two) => [a > 0 && many(a, one), b > 0 && many(b, two)].filter(Boolean).join(" and "), facts = [
      sum.fresh + sum.ranks > 0 && `makes ${both(sum.fresh, "new channel", sum.ranks, "new role")}`, sum.moved > 0 && `changes ${many(sum.moved, "name or place", "names and places")}`, sum.rest > 0 && `puts ${many(sum.rest, "channel")} into the archive`, sum.off + sum.lost > 0 && `deletes ${both(sum.off, "channel", sum.lost, "role")}`, steps.some((s) => /^(post|unpost):/.test(s.id)) || !old ? drawn.rooms.some((r) => posts(plan, r)) && "writes the messages" : "", steps.some((s) => s.id === "server") && old && "changes the server's look",
    ].filter(Boolean), spare = spareIn(work), named_ = (from) => from.slice(0, 20).map((x) => (x.role ? `<@&${x.id}>` : `<#${x.id}>`)).join(" ") + (from.length > 20 ? ` and ${from.length - 20} more` : "");
    return card("rocket", old ? "Update your server?" : "Build it?", [
      `The bot ${facts.join(", ").replace(/, ([^,]*)$/, facts.length > 2 ? ", and $1" : " and $1") || "looks if something is missing"}. ${drawn.rooms.some((r) => r.now && !r.mine) || drawn.rest.some((c) => !built.made.channels.includes(c.id)) ? "Nothing of yours is deleted. " : ""}${spare.some((x) => x.off) ? "" : "You can undo it."}`,
      spare.length > 0 && [`**You turned these off**`, spare.some((x) => x.off) && `${face("trash")} Deleted for good: ${named_(spare.filter((x) => x.off))}`, spare.some((x) => !x.off) && `${face("ok")} They stay: ${named_(spare.filter((x) => !x.off))}${spare.some((x) => x.wrote && !x.off) ? "\n-# People or the bot wrote in them. Pick them below if they should go too." : ""}`].filter(Boolean).join("\n"),
      drawn.rooms.some((r) => r.now && !r.mine && r.place && !r.open && openTo(guild, r.now)) && `${face("off")} Everyone can see ${drawn.rooms.filter((r) => r.now && !r.mine && r.place && !r.open && openTo(guild, r.now)).map((r) => `<#${r.now.id}>`).join(" and ")} so far. After that only your team can.`,
      lacks.nice.length > 0 && Object.keys(dressed(plan, drawn, guild)).length > 0 && `${face("warn")} To change the server's icon and settings too, it needs **Manage Server**. Without it, only that part is left out.`,
    ], [...(spare.length > 0 ? [menu("drop", "Delete none of them", spare.slice(0, 25).map((x) => ({ id: x.id, name: `Delete ${x.role ? "the role " : ""}${x.name}`, about: x.role ? "People who have it lose it" : x.wrote ? "With everything that was written in it" : "Nobody wrote in it" })), spare.slice(0, 25).filter((x) => x.off).map((x) => x.id), 0, Math.min(25, spare.length))] : []), [go(old ? "Update it" : "Build it", "rocket", "run", 3), ...(lacks.nice.length > 0 ? [{ type: 2, style: 5, label: "Allow Manage Server", url: inviteTo(bot, guild, lacks.all) }] : []), go("Not yet", "list", "go:home")]]);
  }
  const [name, icon, about] = TEMPLATES[plan.kind], roomsOn = drawn.rooms.filter((r) => r.now ? true : r.on);
  return card("=" + icon, "Server builder", [
    `**${name}**, ${HOW_BIG[plan.size][0].toLowerCase()}. ${many(roomsOn.length, "channel")}, ${many(drawn.roles.length, "role")}.${going ? `\n${face("warn")} It isn't finished yet. Press **Go on**.` : old ? (sum.all > 0 ? `\n**${many(sum.all, "thing")}** you changed ${sum.all === 1 ? "isn't" : "aren't"} in Discord yet.` : "\nYour server is up to date.") : ""}`,
    sketch(drawn) || "No channels yet. Turn some on under **Channels**.", drawn.rooms.some((r) => r.now && !r.mine) && !old && "-# The blue ones are yours already. They become part of it, and what's written in them stays.", done,
  ], [
    menu("kind", "Template", Object.entries(TEMPLATES).map(([id, [n, i, a]]) => ({ id, icon: i, name: n, about: a })), [plan.kind]), ...(plan.kind === "own" ? [] : [menu("size", "Size", of(HOW_BIG), [plan.size])]), nav(""),
    [going ? go("Go on", "rocket", built.back ? "undoing" : "going", 3) : { ...go(old ? "Update my server" : "Build it", "rocket", "check", 3), disabled: old && sum.all === 0 }, (old || built.made.roles.length > 0) && go("Undo it all", "reset", "go:undo"), button("Panel", "list", "panel")],
  ]);
}

// what the staff log says when it's done
const serverEntry = (bot, state) => ({
  spot: state.state === "undone" ? "reset" : "rocket", color: state.state === "undone" ? RED : GREEN, did: state.state === "undone" ? "undid the server that was built" : bot.built.first ? "built this server with the server builder" : "updated this server with the server builder",
  lines: state.state === "undone" ? [] : [[many(bot.built.made.channels.length, "channel"), many(bot.built.made.roles.length, "role")].join(", ") + " made by the bot", state.problems.length > 0 && `${many(state.problems.length, "thing")} didn't work`].filter(Boolean),
});

// brings one posted message up to date, like the ticket buttons after a topic changed
async function refresh(ctx, id) {
  const work = await workFor(ctx, true), step = worklist(work).find((s) => s.id === "post:" + id);
  if (!step || work.built.state === "going") return;
  await step.run();
  ctx.bot.built.posts = work.built.posts;
  await saveBot(ctx.db, "built", { ...ctx.bot.built, posts: work.built.posts });
}

// until 2.51.0 the message about executors had a link to its own channel where the list should be. Bots that posted it get it right once, by themselves
async function mend(db, secret) {
  const bot = await loadBot(db), ctx = { db, bot, secret };
  if (bot.rows.mended || !bot.app || !bot.place || !bot.built.posts.works || bot.built.state !== "done" || bot.built.guild !== bot.place.guild) return;
  const work = await workFor(ctx, true);
  work.asked = 0;
  for (const step of worklist(work).filter((s) => s.id.startsWith("logo:")).slice(0, gate ? 100 : 15)) await quietly(step.run);
  await refresh(ctx, "works");
  await saveBot(db, "mended", "1");
}

// saves one, in several parts when it's big. Gives back a number for it once the last part is there
async function keepPicture(db, name, picture) {
  const { type, data, part = 0, last = true } = picture || {}, most = gate ? 12e6 : 1.8e6, big_ = `Pictures can be up to ${gate ? "9" : "1.3"} MB here. For a bigger one, use a link.`;
  if (!/^image\/(png|jpeg|gif|webp)$/.test(type || "") || typeof data !== "string" || !/^[A-Za-z0-9+/]+=*$/.test(data)) throw trouble("That isn't a picture Discord takes. Use PNG, JPG, GIF or WebP.");
  if (data.length > most) throw trouble(big_);
  const spot = name + "+";
  if (part === 0) await db.prepare("INSERT OR REPLACE INTO pictures (name, type, data) VALUES (?, ?, ?)").bind(spot, type, data).run();
  else {
    const { meta } = await db.prepare("UPDATE pictures SET data = data || ? WHERE name = ? AND length(data) < ?").bind(data, spot, most - data.length).run();
    if (meta.changes === 0) throw trouble(big_);
  }
  if (!last) return 0;
  await db.batch([db.prepare("INSERT OR REPLACE INTO pictures (name, type, data) SELECT ?, type, data FROM pictures WHERE name = ?").bind(name, spot), db.prepare("DELETE FROM pictures WHERE name = ?").bind(spot)]);
  return Math.floor(Date.now() / 1000);
}

// a picture somebody added to /server picture
async function loaded({ url, size }) {
  if (size > (gate ? 9e6 : 1.3e6)) throw trouble(`Pictures can be up to ${gate ? "9" : "1.3"} MB here. For a bigger one, use a link.`);
  const back = await fetch(url, { signal: AbortSignal.timeout(20000) }).catch(() => null);
  if (!back || !back.ok) throw trouble("Your picture didn't load. Try again in a moment.");
  return { type: (back.headers.get("Content-Type") || "").split(";")[0], data: base64(await back.arrayBuffer()) };
}
const extrasOf = () => Object.entries(TICKETS_EXTRA).filter(([id]) => id !== "alert" || gate);

// everywhere a picture can go
const picturesOf = ({ plan, layout: drawn }) => [...DRESS.map((id) => ({ id, name: DRESSED[id][0], about: DRESSED[id][1] })), ...drawn.rooms.filter((r) => posts(plan, r)).map((r) => ({ id: r.id, icon: r.icon, name: r.name, about: "Above the message there" }))];
// the same for many at once: all of them, and every category with a channel the bot writes in
const widePictures = ({ plan, layout: drawn }) => [{ id: "all", name: "All banners", about: "Every channel the bot writes in gets this one" }, ...drawn.groups.filter((g) => Object.hasOwn(SECTIONS, g.id) && g.rooms.some((r) => posts(plan, r))).map((g) => {
  const own = plan.edit["#" + g.id] || {};
  return { id: "#" + g.id, icon: own.icon ?? SECTIONS[g.id][0], name: own.name || SECTIONS[g.id][1], about: "Every channel in this category gets this one", rooms: g.rooms.filter((r) => posts(plan, r)).length };
})];
// how many channels and categories don't take the one for all
const keptPictures = (work) => [...widePictures(work).slice(1), ...picturesOf(work)].filter((s) => !DRESS.includes(s.id) && work.plan.art[s.id]).length;

// everything the app needs to draw the server before it's there
function viewOf(work) {
  const { bot, plan, guild, built, layout: drawn } = work, early = { ...work, early: true, app: true }, of = (from) => Object.entries(from).map(([id, words]) => ({ id, name: words[0], about: words[1] }));
  const rooms = roomsOf(plan), at = new Map(drawn.rooms.map((r) => [r.id, r])), dress = dressed(plan, drawn, guild), first = topicsOf(bot, plan).find((t) => t.on);
  return {
    id: guild.id, pages: [{ id: "home", name: "Template", about: "What kind of server it gets" }, ...of(BUILD_PAGES)], todo: work.todo || 0, old: built.made.channels.length > 0, undo: built.made.channels.length + built.made.roles.length > 0, going: built.did.length > 0 && ["going", "waiting", "stopped"].includes(built.state), back: built.back,
    parts: Object.entries(SECTIONS).map(([id, [icon, name]]) => ({
      id, icon: (plan.edit["#" + id] || {}).icon ?? icon, name: (plan.edit["#" + id] || {}).name || name,
      rooms: rooms.filter((r) => r.part === id).map((r) => ({ id: r.id, icon: r.icon, name: r.name, about: r.topic || SEES[r.see][0], see: r.see, voice: VOICE.includes(r.see), on: r.on, own: r.own === true, theirs: !!at.get(r.id)?.now && !at.get(r.id).mine })),
    })),
    ranks: ranksOf(plan, rooms).map((r) => ({ id: r.id, name: r.name, icon: r.icon, color: r.color ? hex(r.color) : "", kind: r.kind, about: r.about || "", on: r.on })),
    pics: picturesOf(work).map((s) => {
      const locked = !guild.features.includes({ banner: "BANNER", splash: "INVITE_SPLASH" }[s.id]) && plan.pics !== "none" && plan.art[s.id] !== "none" && !["tickets", "team"].includes(plan.kind);
      const how = DRESS.includes(s.id) ? dress[s.id] || (guild[s.id] ? "yours" : s.id !== "icon" && locked ? "off" : "none") : howOf(plan, s.id), file = `${drawnFor(plan, s.id)}.${how === "moving" ? "gif" : "png"}`;
      const set = plan.art[s.id] || "", from = DRESS.includes(s.id) ? (set === "all" ? "all" : "") : fromOf(plan, s.id);
      return { ...s, from: from === s.id ? "" : from, like: DRESS.includes(s.id) ? "" : lookOf(howOf(plan, s.id, true)), yours: DRESS.includes(s.id) && !!guild[s.id], set: set.startsWith("own:") ? "file" : lookOf(set), how: lookOf(how), art: ["moving", "still", "off"].includes(how) ? file : /^https?:/.test(how) ? how : "" };
    }),
    wide: widePictures(work).map((s) => {
      const set = s.id === "all" ? plan.art.all || "" : plan.art[s.id] || "", every = (plan.pics === "own" && plan.art.all) || nyxOf_(plan), how = s.id === "all" ? every : set || every;
      return { ...s, set: set.startsWith("own:") ? "file" : lookOf(set), from: s.id === "all" || set || plan.pics !== "own" || !plan.art.all ? "" : "all", how: lookOf(how), like: lookOf(every), art: /^https?:/.test(how) ? how : ["moving", "still"].includes(how) ? `${s.id === "all" ? "welcome" : "plain"}.${how === "moving" ? "gif" : "png"}` : "" };
    }), kept: keptPictures(work),
    all: plan.pics, lively: ["icon", "banner"].filter((id) => guild.features.includes(id === "icon" ? "ANIMATED_ICON" : "ANIMATED_BANNER")), most: gate ? 9e6 : 1.3e6, tones: { bot: hex(bot.look.color), ...Object.fromEntries(Object.entries(THEMES).map(([id, [, color]]) => [id, hex(color)])) },
    channels: guild.channels.filter((c) => [0, 2, 5, 15].includes(c.type)).slice(0, 500).map((c) => ({ id: c.id, name: c.name, type: c.type })), ranked: guild.roles.filter((r) => r.id !== guild.id && !r.managed).map((r) => ({ id: r.id, name: r.name })),
    ...(first ? { asks: nameFor(work, first, { id: 1, name: "theirname" }), ticket: signed(ticketCard(bot, { id: 1, kind: first.id, user: "0", staff: "", call: "", body: { asks: first.asks.map(([q]) => [q, "What they typed shows up here."]) } })).components } : {}),
    name: guild.name, icon: guild.icon ? `https://cdn.discordapp.com/icons/${guild.id}/${guild.icon}.png?size=128` : "", kind: plan.kind, size: plan.size, front: plan.front, head: plan.head, color: hex(colorOf(bot, plan)), state: built.state, made: built.made.channels.length, dress: dressed(plan, drawn, guild),
    groups: drawn.groups.map((g) => ({ id: g.id, title: g.title, there: !!g.now, hidden: g.hidden === true, rooms: g.rooms.map((r) => ({ id: r.id, title: r.title, icon: r.icon, type: r.type, see: r.open ? "read" : r.see, topic: r.topic || "", there: !!r.now, theirs: !!r.now && !r.mine, ...(r.now && !r.mine ? { was: r.now.name } : {}), note: posts(plan, r), place: r.place || "" })) })),
    roles: drawn.roles.map((r) => ({ id: r.id, name: r.name, color: r.color ? hex(r.color) : "", kind: r.kind, there: !!r.now })), rest: drawn.rest.map((c) => ({ name: c.name, type: c.type })).slice(0, 100), left: plan.rest,
    notes: Object.fromEntries(drawn.rooms.filter((r) => posts(plan, r)).map((r) => [r.id, { title: clean(faceless(titleFor({ ...early, app: false }, r)), 100), card: signed(noteFor(early, r, true)).components, art: artIn(plan, r.id), ...bitsOf(early, r), was: { own: plan.texts[r.id] || {}, art: plan.art[r.id] || "" } }])),
    kinds: Object.entries(TEMPLATES).map(([id, [name, icon, about]]) => ({ id, name, icon, about })), sizes: of(HOW_BIG), fronts: of(FRONTS), heads: of(HEADS),
  };
}
const lookOf = (how) => (how.startsWith("own:") ? "own" : /^https?:/.test(how) ? "link" : how);
const artIn = (plan, id) => {
  const how = howOf(plan, id);
  return how === "none" ? "" : how.startsWith("own:") ? "own" : /^https?:/.test(how) ? how : `${drawnFor(plan, id)}.${how === "moving" ? "gif" : "png"}`;
};

// ---- tickets, and everything else that people who aren't staff can press ----
const TOPICS = {
  script: ["\u{1F64B}", "Help with the script", "It doesn't start, or something doesn't work", [["What happens?", 1, 1], ["Which executor do you use?", 0, 0]]],
  key: ["\u{1F511}", "Problem with a key", "It doesn't work, or it's gone", [["What's wrong with it?", 1, 1], ["Your Roblox name", 0, 0]]],
  buy: ["\u{1F6D2}", "Buy something", "Ask for prices, or how to pay", [["What would you like?", 1, 1]]],
  appeal: ["\u{1F6AB}", "Blocked by mistake", "The script doesn't let you in anymore", [["Your Roblox name", 0, 1], ["What happened?", 1, 1]]],
  report: ["\u{1F6A8}", "Report someone", "Only the team sees it", [["Who is it?", 0, 1], ["What did they do?", 1, 1]]],
  other: ["\u{1F4AC}", "Something else", "Everything that doesn't fit above", [["What's it about?", 1, 1]]],
};
const HELLO = "Hi {user}, good that you write. Someone from the team answers here soon.\nYou have a picture or a video of it? Send it here too.";
const SHUT = "The team takes a break right now. Please come back later.";
const DESK = { on: [], own: {}, way: "buttons", most: 1, ping: "", quiet: 7, keep: 3, call: true, tell: true, copy: true, alert: true, hello: "", shut: false, shutSay: "" };
const TICKETS_MOST = { 1: "One open ticket per person", 2: "Two open tickets per person", 3: "Three open tickets per person", 5: "Five open tickets per person" };
const TICKETS_QUIET = { 0: ["Quiet tickets stay open", "Until somebody closes them"], 3: ["Closes after 3 quiet days", "The bot asks first, a day before"], 7: ["Closes after a quiet week", "The bot asks first, a day before"], 14: ["Closes after 2 quiet weeks", "The bot asks first, a day before"], 30: ["Closes after a quiet month", "The bot asks first, a day before"] };
const TICKETS_KEEP = { 0: ["Closed tickets are deleted right away"], 1: ["Closed tickets stay a day", "So everyone can read them again"], 3: ["Closed tickets stay 3 days", "So everyone can read them again"], 7: ["Closed tickets stay a week", "So everyone can read them again"], 30: ["Closed tickets stay a month", "So everyone can read them again"], 9999: ["Closed tickets stay", "Until your team deletes them"] };
const TICKETS_EXTRA = { call: ["Calls", "A button for a private voice channel"], tell: ["Message when it's closed", "The bot sends them a DM with the reason"], copy: ["Keep a copy", "What was written goes into the ticket log as a file"], alert: ["Waiting room", "Your team gets a message when somebody joins it"] };
const GUESTS = ["tk", "role", "faq", "gate", "club", "gv"];
const fourOf = (id) => String(id).padStart(4, "0");
const quoteAll = (text, most) => String(text).split("\n").map((line) => "> " + clean(line, 1000)).join("\n").slice(0, most);

async function oneTicket(db, id) {
  const row = await db.prepare("SELECT * FROM tickets WHERE id = ?").bind(Number(id) || 0).first();
  if (!row) throw trouble("This ticket is gone.");
  return { ...row, body: parse(row.body, {}) };
}
const keepTicket = (db, row) => db.prepare("UPDATE tickets SET state = ?, closed = ?, channel = ?, call = ?, staff = ?, body = ? WHERE id = ?").bind(row.state, row.closed, row.channel, row.call, row.staff, JSON.stringify(row.body), row.id).run();
const topicOf = (bot, row) => topicsOf(bot).find((t) => t.id === row.kind) || { icon: "\u{1F3AB}", name: row.body.about || "Ticket" };
const crewIn = (bot, member) => (BigInt(member.permissions || "0") & 8n) !== 0n || (member.roles || []).some((id) => teamOf(bot, bot.built).includes(id));
const placeOf = (bot, row) => `https://discord.com/channels/${bot.place.guild}/${row.channel}`;
const nameFor = (work, topic, row, icon = topic.icon) => styled(work.plan, { see: "ticket", icon: iconOf(icon).id ? "\u{1F3AB}" : icon, name: `${fourOf(row.id)} ${row.name.toLowerCase().replace(/[^a-z0-9]+/g, "")}`.trim() });

function ticketCard(bot, row) {
  const { card, button, face } = drawing(bot), topic = topicOf(bot, row), go = (label_, spot, id, style) => button(label_, spot, `tk|nyx|${id}:${row.id}`, style);
  const hello = smiled(bot, bot.desk.hello || HELLO).replaceAll("{user}", `<@${row.user}>`), asks = (row.body.asks || []).filter(([, a]) => a).map(([q, a]) => `**${clean(q, 80)}**\n${quoteAll(a, 1200)}`).join("\n");
  return card("=" + topic.icon, `Ticket ${row.id}: ${clean(topic.name, 80)}`, [
    hello, asks.slice(0, 2300), [row.staff && `${face("star")} <@${row.staff}> takes care of it.`, row.call && `${face("bell")} Talk here: <#${row.call}>`].filter(Boolean).join("\n"),
  ], [[go("Close", "off", "close", 4), bot.desk.call && go(row.call ? "End the call" : "Start a call", "bell", "call"), go("For the team", "gear", "team")]]);
}

const pinged = (bot, row) => {
  const { ping } = bot.desk, { ids } = bot.built, some = ping === "none" ? [] : ping ? [ping] : ids["@aid"] ? [ids["@aid"]] : ids["@lead"] ? [ids["@lead"]] : bot.place.roles.slice(0, 2);
  return { content: [`<@${row.user}>`, ...some.map((id) => `<@&${id}>`)].join(" "), allowed: { parse: [], users: [row.user], roles: some } };
};

async function showTicket({ bot, token }, row, first) {
  const { flags, allowed_mentions, components } = ticketCard(bot, row), { content, allowed } = pinged(bot, row), path = `/channels/${row.channel}/messages`;
  return discord(token, first ? "POST" : "PATCH", first ? path : `${path}/${row.body.card}`, { flags: 32768, allowed_mentions: first ? allowed : allowed_mentions, components: [{ type: 10, content }, ...components] });
}

// makes a channel next to the other tickets. A full or deleted category gets a new one
async function besideTickets(work, body) {
  const { db, bot, plan, guild, built } = work, path = `/guilds/${guild.id}/channels`, parent = built.ids["#desk"];
  if (parent) {
    try {
      return await change(work, "POST", path, { ...body, parent_id: parent });
    } catch (problem) {
      if (problem.status !== 400) throw problem;
      const now = await discord(work.token, "GET", path), all = now.ok ? now.data : [];
      if (all.some((c) => c.id === parent) && all.filter((c) => c.parent_id === parent).length < 50) throw problem;
    }
  }
  const made = await change(work, "POST", path, { name: headed(plan, "\u{1F4E8}", (plan.edit["#desk"] || {}).name || "Open tickets"), type: 4, permission_overwrites: rulesFor(work, "desk") });
  built.ids["#desk"] = bot.built.ids["#desk"] = made.id;
  bot.built.made.channels.push(made.id);
  await saveBot(db, "built", bot.built);
  return change(work, "POST", path, { ...body, parent_id: made.id });
}

const alarm = (bot, secret, title, text) => quietly(async () => bot.place && bot.place.log && discord(await unseal(bot.rows.token, secret), "POST", `/channels/${bot.place.log}/messages`, { ...drawing(bot).card("warn", title, [clean(text, 600)], [], RED), flags: 32768 }));

async function openTicket(ctx, member, topic, asks) {
  const { db, bot, secret } = ctx, { user } = member, now = Math.floor(Date.now() / 1000), name = String(user.username || user.global_name || "someone").slice(0, 40);
  const made = await db.prepare("INSERT INTO tickets (id, user, name, kind, state, made, closed, channel, call, staff, body) SELECT (SELECT COALESCE(MAX(id), 0) + 1 FROM tickets), ?1, ?2, ?3, 1, ?4, 0, '', '', '', ?5 WHERE (SELECT COUNT(*) FROM tickets WHERE user = ?1 AND state = 1) < ?6 AND (SELECT COUNT(*) FROM tickets WHERE user = ?1 AND made > ?4 - 3600) < 5 RETURNING id").bind(user.id, name, topic.id, now, JSON.stringify({ asks, about: topic.name }), bot.desk.most).first();
  if (!made) return hasOpen(db, bot, user.id);
  const row = await oneTicket(db, made.id);
  let work;
  try {
    work = await workFor(ctx, true);
    const channel = await besideTickets(work, { name: nameFor(work, topic, row), type: 0, topic: `${topic.name}, opened by ${name}`.slice(0, 1000), permission_overwrites: rulesFor(work, "ticket", { people: [user.id] }) });
    row.channel = channel.id;
    const back = await showTicket(work, row, true);
    if (!back.ok) throw trouble("The bot can't write in the new channel.");
    row.body.card = String(back.data.id);
    await keepTicket(db, row);
  } catch (problem) {
    if (row.channel) await quietly(() => change(work, "DELETE", `/channels/${row.channel}`));
    await db.prepare("DELETE FROM tickets WHERE id = ?").bind(row.id).run();
    if (!problem.say) console.error(problem);
    await alarm(bot, secret, "A ticket couldn't be opened", `${name} tried it. ${problem.say || "Something went wrong."}`);
    throw trouble(problem.until || problem.busy ? problem.say : "Your ticket couldn't be opened. The team knows about it now.");
  }
  return drawing(bot).card("ok", "Your ticket is open", [`Go on in <#${row.channel}>. Only you and the team can see it.`], [[{ type: 2, style: 5, label: "Open it", url: placeOf(bot, row) }]], GREEN);
}

async function hasOpen(db, bot, user) {
  const { results } = await db.prepare("SELECT id, channel FROM tickets WHERE user = ? AND state = 1 AND channel <> '' ORDER BY id DESC LIMIT 5").bind(user).all();
  if (results.length < bot.desk.most) return drawing(bot).card("time", "That's a lot of tickets", ["You opened many in the last hour. Try again a bit later."]);
  return drawing(bot).card("bell", results.length === 1 ? "You have a ticket already" : "You have some tickets already", [`Go on in ${results.map((r) => `<#${r.channel}>`).join(", ")}. If it's about something else, just write it there too.`], [[{ type: 2, style: 5, label: "Open it", url: placeOf(bot, results[0]) }]]);
}

const ALLOWED_TEXT = (1 << 18) | (1 << 19);
const flat = (parts) => (parts || []).flatMap((c) => (c.type === 10 ? [c.content] : flat(c.components)));
async function copyOf({ bot, token, guild }, row, most = 10) {
  if (!guild.reads) return { blind: true };
  const all = [], stamp = (time) => new Date(time).toISOString().slice(0, 16).replace("T", " ");
  for (let n = 0, before = ""; n < most; n++) {
    const { ok, data } = await discord(token, "GET", `/channels/${row.channel}/messages?limit=100${before}`);
    if (!ok || !Array.isArray(data) || data.length === 0) break;
    all.push(...data);
    before = "&before=" + data.at(-1).id;
    if (data.length < 100) break;
  }
  const names = new Map(all.flatMap((m) => [m.author, ...(m.mentions || [])]).filter(Boolean).map((u) => [u.id, u.global_name || u.username])), roles = new Map(guild.roles.map((r) => [r.id, r.name]));
  const called = (words) => words.replace(/<@!?(\d+)>/g, (it, id) => (names.has(id) ? "@" + names.get(id) : it)).replace(/<@&(\d+)>/g, (it, id) => (roles.has(id) ? "@" + roles.get(id) : it));
  const said = all.reverse().map((m) => {
    const who = m.author ? m.author.global_name || m.author.username : "?", text = [m.content, ...flat(m.components).filter((t) => !t.endsWith(CREDIT)).map((t) => t.replace(/^(#+|-#) /gm, "").replaceAll("**", ""))].filter(Boolean).join("\n"), files = (m.attachments || []).map((f) => `[${f.filename}] ${f.url}`);
    return { bot: !!(m.author && m.author.bot), line: `${stamp(m.timestamp)}  ${who}\n${called([text, ...files].filter(Boolean).join("\n")).split("\n").map((l) => "    " + l).join("\n")}` };
  });
  const head = `Ticket ${row.id}: ${topicOf(bot, row).name}\nOpened by ${row.name} (${row.user}), ${stamp(row.made * 1000)} UTC\nAll times are UTC\n${"-".repeat(60)}\n\n`;
  return { n: said.filter((m) => !m.bot).length, file: { type: "text/plain; charset=utf-8", name: `ticket-${fourOf(row.id)}.txt`, bytes: bytes.encode(head + said.map((m) => m.line).join("\n\n") + "\n") } };
}

async function closeTicket(ctx, row, { by = "", why = "" } = {}) {
  const { db, bot } = ctx, { desk } = bot, now = Math.floor(Date.now() / 1000), work = await workFor(ctx, true), turned = await db.prepare("UPDATE tickets SET state = 2, closed = ? WHERE id = ? AND state = 1").bind(now, row.id).run();
  if (turned.meta.changes === 0) throw trouble("It's closed already.");
  const topic = topicOf(bot, row), draw = drawing(bot), { card, button, face } = draw, who = by ? `<@${by}>` : "the bot", gone = desk.keep === 0;
  Object.assign(row, { state: 2, closed: now, body: { ...row.body, why, by } });
  const copy = desk.copy ? await quietly(() => copyOf(work, row, gate ? 50 : 10), null) : null, early = copy && copy.blind && (await db.prepare("SELECT COUNT(*) AS n FROM tickets WHERE state > 1").first()).n < 3, spent = sayTime(Math.max(60, now - row.made)), logs = [bot.built.ids.tlog, bot.place.log].filter(Boolean);
  if (logs.length > 0) await quietly(async () => {
    const said = card("=" + topic.icon, `Ticket ${row.id} was closed`, [
      [`**${clean(topic.name, 80)}** by <@${row.user}>, open for ${spent}`, row.staff && `<@${row.staff}> took care of it`, `Closed by ${who}${why ? `: ${clean(why, 500)}` : ""}`, copy && copy.file && `${many(copy.n, "message")} from people`].filter(Boolean).join("\n"),
      early && `-# To keep a copy of what was written, turn on **Message Content Intent** on [Discord's page for your bot](https://discord.com/developers/applications/${bot.app.id}/bot).`,
    ], [copy && copy.file && { type: 13, file: { url: "attachment://" + copy.file.name } }].filter(Boolean)), files = copy && copy.file ? [copy.file] : [];
    const send = (log) => change(work, "POST", `/channels/${log}/messages`, { ...said, flags: 32768, attachments: files.map((f, i) => ({ id: i, filename: f.name })) }, files);
    await send(logs[0]).catch((problem) => (logs[1] && logs[1] !== logs[0] ? send(logs[1]) : Promise.reject(problem)));
  });
  if (row.call) await quietly(async () => {
    await change(work, "DELETE", `/channels/${row.call}`);
    row.call = "";
  });
  if (desk.tell && by !== row.user) await quietly(async () => {
    const box = await change(work, "POST", "/users/@me/channels", { recipient_id: row.user });
    await change(work, "POST", `/channels/${box.id}/messages`, { ...card("=" + topic.icon, `Your ticket ${row.id} was closed`, [`**${clean(topic.name, 80)}**${why ? `\n${quoteAll(why, 600)}` : ""}`, gone ? "" : desk.keep > 900 ? "You can still read it." : `You can still read it for ${desk.keep === 1 ? "a day" : `${desk.keep} days`}.`], gone ? [] : [[{ type: 2, style: 5, label: "Read it", url: placeOf(bot, row) }]]), flags: 32768 });
  });
  if (gone) await dropTicket(work, row);
  else {
    await quietly(() => change(work, "PATCH", `/channels/${row.channel}`, { permission_overwrites: rulesFor(work, "ticket", { people: [row.user, ...(row.body.more || [])], shut: true }) }));
    await quietly(() => change(work, "POST", `/channels/${row.channel}/messages`, { ...card("off", "This ticket is closed", [
      `${face("ok")} Closed by ${who}${why ? `:\n${quoteAll(why, 800)}` : "."}`, desk.keep > 900 ? "" : `It's deleted <t:${now + desk.keep * DAY}:R>.`,
    ], [[button("Open it again", "on", "tk|nyx|again:" + row.id), button("Delete it now", "trash", "tk|nyx|gone:" + row.id, 4)]]), flags: 32768 }));
    await quietly(() => change(work, "PATCH", `/channels/${row.channel}`, { name: nameFor(work, topic, row, "\u{1F512}") }));
    await keepTicket(db, row);
  }
}

// what was written in it goes away with the ticket
async function dropTicket(work, row) {
  await change(work, "DELETE", `/channels/${row.channel}`).catch((problem) => {
    if (problem.status !== 404) throw problem;
  });
  const { asks, more, ...body } = row.body;
  await keepTicket(work.db, Object.assign(row, { state: 3, call: "", body }));
}

async function guestForm({ db, bot }, name, key, values, member) {
  if (name === "club") return key === "form" ? redeemForm() : null;
  if (name !== "tk") return null;
  const [what, id = ""] = key.split(":"), { card } = drawing(bot), say = (data) => ({ type: 4, data });
  if (what === "close") return form(`tk|nyx|shut:${id}`, "Close this ticket", [{ id: "text", label: "Why", about: "The other side sees it. You can leave it empty", most: 500, long: true }]);
  if (what !== "new") return null;
  const topic = topicsOf(bot).find((t) => t.id === (id || (values.list || [])[0]) && t.on);
  if (bot.desk.shut) return say(card("off", "Tickets are paused", [clean(bot.desk.shutSay || SHUT, 400)]));
  if (!topic) return say(card("no", "This topic is gone", ["Pick another one."], [], RED));
  const open = await db.prepare("SELECT COUNT(*) AS n FROM tickets WHERE user = ? AND state = 1").bind(member.user.id).first();
  if (open.n >= bot.desk.most) return say(await hasOpen(db, bot, member.user.id));
  if (topic.asks.length === 0) return null;
  return form(`tk|nyx|made:${topic.id}`, topic.name.slice(0, 45), topic.asks.slice(0, 5).map(([label_, long, must], i) => ({ id: "a" + i, label: label_.slice(0, 45), long: !!long, must: !!must, most: long ? 1000 : 100 })));
}

async function guest(ctx, member, name, key, values) {
  const { db, bot, secret, later } = ctx, draw = drawing(bot), { card, button, face } = draw, { user } = member, [what, id = ""] = key.split(":"), guild = bot.place.guild, { built } = bot;
  if (name === "club") return redeem(ctx, member, values.key);
  if (name === "gv") return giftGuest(ctx, member, what, id);
  if (name === "faq") {
    const { asked, ids } = built, work = { bot, plan: planOf(bot), guild: { name: built.name }, built, layout: { rooms: Object.keys(ids).map((one) => ({ id: one })), groups: [] } }, one = askedIn({ ...work, plan: { ...work.plan, asked } }).find(([i]) => String(i) === (values.list || [])[0]);
    return one ? card("search", clean(one[1], 100), [one[2]]) : draw.bad("This answer isn't there anymore. Pick another question.");
  }
  if (name === "role" || name === "gate") {
    const role = name === "gate" ? built.ids["@member"] : key, called = name === "gate" ? "" : Object.hasOwn(built.pick, role) ? built.pick[role] : undefined, has = (member.roles || []).includes(role);
    if (!role || (name === "role" && called === undefined)) throw trouble("This button is old. Tell the team about it.");
    if (name === "gate" && has) return card("ok", "You're in already", ["You can see everything here."], [], GREEN);
    const back = await discord(await unseal(bot.rows.token, secret), has ? "DELETE" : "PUT", `/guilds/${guild}/members/${user.id}/roles/${role}`);
    if (!back.ok) {
      later(() => alarm(bot, secret, "A button for a role doesn't work", back.status === 404 ? "The role was deleted. Type /server build and press Update my server to make it again." : "The bot isn't allowed to give it. In Discord, open Server Settings, Roles, and drag the bot's role above it."));
      throw trouble("That didn't work. The team knows about it now.");
    }
    if (name === "gate") return card("ok", "Thanks, you're in", ["You can see everything now."], [], GREEN);
    return has ? card("off", clean(called, 80), ["You don't get pinged for it anymore."]) : card("bell", clean(called, 80), ["You get pinged for it from now on. Press the button again to stop."], [], GREEN);
  }

  // from here on it's about tickets
  const crew = crewIn(bot, member), needCrew = () => {
    if (!crew) throw trouble("Only the team can do that.");
  };
  if (what === "new" || what === "made") {
    const topic = topicsOf(bot).find((t) => t.id === (id || (values.list || [])[0]) && t.on);
    if (!topic || bot.desk.shut) throw trouble("This topic is gone. Pick another one.");
    return openTicket(ctx, member, topic, topic.asks.map(([q], i) => [q, String(values["a" + i] || "").trim().slice(0, 1000)]));
  }
  const row = await oneTicket(db, id), ctx2 = { db, bot, secret };
  if (!crew && user.id !== row.user) throw trouble("Only the team and whoever opened it can do that.");
  if (what === "shut") {
    if (row.state !== 1) throw trouble("It's closed already.");
    later(() => closeTicket(ctx2, row, { by: user.id, why: (values.text || "").trim().slice(0, 500) }));
    return card("ok", "It's being closed", [bot.desk.keep === 0 ? "The channel goes away in a moment." : "One moment."], [], GREEN);
  }
  if (what === "again") {
    const turned = await db.prepare("UPDATE tickets SET state = 1, closed = 0 WHERE id = ? AND state = 2").bind(row.id).run();
    if (turned.meta.changes === 0) throw trouble(row.state === 1 ? "It's open already." : "This ticket is gone.");
    Object.assign(row, { state: 1, closed: 0 });
    Object.assign(row.body, { nudge: "", late: false, since: 0 });
    const work = await workFor(ctx2, true);
    await change(work, "PATCH", `/channels/${row.channel}`, { permission_overwrites: rulesFor(work, "ticket", { people: [row.user, ...(row.body.more || [])] }) });
    await keepTicket(db, row);
    later(() => quietly(() => change(work, "POST", `/channels/${row.channel}/messages`, { ...card("on", "Open again", [`<@${user.id}> opened it again.`], [], GREEN), flags: 32768 })));
    later(() => quietly(() => change(work, "PATCH", `/channels/${row.channel}`, { name: nameFor(work, topicOf(bot, row), row) })));
    return card("ok", "It's open again", ["Go on where you left off."], [], GREEN);
  }
  if (what === "call") {
    if (row.state !== 1) throw trouble("This ticket is closed.");
    const work = await workFor(ctx2, true);
    if (row.call) {
      await change(work, "DELETE", `/channels/${row.call}`).catch((problem) => {
        if (problem.status !== 404) throw problem;
      });
      row.call = "";
    } else row.call = (await besideTickets(work, { name: styled(work.plan, { see: "call", icon: "\u{1F4DE}", name: `Ticket ${fourOf(row.id)}` }), type: 2, permission_overwrites: rulesFor(work, "ticket", { people: [row.user, ...(row.body.more || [])], voice: true }) })).id;
    await keepTicket(db, row);
    later(() => quietly(() => showTicket(work, row)));
    return row.call ? card("bell", "The call is ready", [`Join <#${row.call}>. Only you and the team can see it.`], [[{ type: 2, style: 5, label: "Join", url: `https://discord.com/channels/${guild}/${row.call}` }]], GREEN) : card("ok", "The call is over", ["Its channel is gone."], [], GREEN);
  }
  needCrew();
  const go = (label_, spot, to, style) => button(label_, spot, `tk|nyx|${to}`, style);
  if (what === "gone") {
    if (row.state === 3) throw trouble("It's gone already.");
    const work = await workFor(ctx2, true);
    if (row.state === 1) return card("warn", "It's still open", ["Close it first, then you can delete it."], [], RED);
    later(() => quietly(() => dropTicket(work, row)));
    return card("ok", "It's being deleted", ["The channel goes away in a moment."], [], GREEN);
  }
  let said = "";
  if (what === "claim") {
    row.staff = row.staff === user.id ? "" : user.id;
    await keepTicket(db, row);
    later(async () => quietly(async () => showTicket({ bot, token: await unseal(bot.rows.token, secret) }, row)));
    said = row.staff ? "It's yours now." : "Someone else can take it now.";
  } else if (what === "add") {
    if (row.state !== 1) throw trouble("This ticket is closed.");
    const [who] = values.list || [], work = await workFor(ctx2, true);
    if (!who || who === row.user) throw trouble("They're in this ticket already.");
    row.body.more = [...new Set([...(row.body.more || []), who])].slice(0, 20);
    await change(work, "PUT", `/channels/${row.channel}/permissions/${who}`, { type: 1, allow: String(may("view send history links files inside") & work.guild.can), deny: "0" });
    await keepTicket(db, row);
    later(() => quietly(() => discord(work.token, "POST", `/channels/${row.channel}/messages`, { ...card("player", "Someone new is here", [`<@${user.id}> added <@${who}>.`]), flags: 32768, allowed_mentions: { parse: [], users: [who] } })));
    said = `<@${who}> can see it now.`;
  } else if (what === "give") {
    const role = ["customer", "tester"].includes(key.split(":")[2]) && built.ids["@" + key.split(":")[2]];
    if (!role) throw trouble("This role is gone.");
    const back = await discord(await unseal(bot.rows.token, secret), "PUT", `/guilds/${guild}/members/${row.user}/roles/${role}`);
    if (!back.ok) throw trouble(back.status === 404 ? "They aren't in this server anymore, or the role is gone." : "The bot isn't allowed to give this role. Drag its own role above it in the server settings.");
    said = `<@${row.user}> has <@&${role}> now.`;
  }
  const gives = [["customer", "Make them a customer"], ["tester", "Make them a tester"]].filter(([one]) => built.ids["@" + one]);
  return card("gear", `Ticket ${row.id}`, [`Opened by <@${row.user}> <t:${row.made}:R>.${row.staff ? ` <@${row.staff}> takes care of it.` : " Nobody has taken it yet."}`, said && `${face("ok")} ${said}`], [
    [go(row.staff === user.id ? "Give it back" : "Take it", "star", "claim:" + row.id, row.staff === user.id ? 2 : 1), button("Their keys", "key", "tk|nyx|keys:" + row.id), ...gives.map(([one, words], i) => go(words, i ? "trial" : "gift", `give:${row.id}:${one}`))],
    [{ type: 5, custom_id: "tk|nyx|add:" + row.id, placeholder: "Add someone to this ticket", min_values: 1, max_values: 1 }],
  ]);
}

// asks when it gets quiet, closes what nobody needs, and deletes what was closed long enough
async function tend(db, secret) {
  const { n, open } = await db.prepare("SELECT COUNT(*) AS n, COALESCE(SUM(state < 3), 0) AS open FROM tickets").first(), now = Math.floor(Date.now() / 1000);
  if (n === 0 || !(await claim(db, 17, now, 600))) return;
  await db.prepare("DELETE FROM tickets WHERE state = 3 AND closed < ? AND id < (SELECT MAX(id) FROM tickets)").bind(now - 180 * DAY).run();
  if (open === 0) return;
  const bot = await loadBot(db);
  if (!bot.app || !bot.place) return;
  const { results } = await db.prepare("SELECT * FROM tickets WHERE state IN (1, 2) ORDER BY id LIMIT 500").all(), ctx = { db, bot, secret }, work = await workFor(ctx), { desk } = bot, { guild } = work;
  let left = gate ? 50 : 6;
  for (const raw of results) {
    if (left <= 0) return;
    const row = { ...raw, body: parse(raw.body, {}) }, here = guild.channels.find((c) => c.id === row.channel);
    if (!here) {
      if (now - row.made < 300) continue;
      const { asks, more, ...body } = row.body;
      await keepTicket(db, { ...row, state: 3, closed: row.closed || now, body });
      if (row.call && guild.channels.some((c) => c.id === row.call)) await quietly(() => change(work, "DELETE", `/channels/${row.call}`));
      continue;
    }
    if (row.state === 2) {
      if (desk.keep <= 900 && now - row.closed > desk.keep * DAY) {
        left--;
        await quietly(() => dropTicket(work, row));
      }
      continue;
    }
    if (desk.quiet === 0) continue;
    const last = here.last_message_id && here.last_message_id !== row.body.nudge ? Number((BigInt(here.last_message_id) >> 22n) + 1420070400000n) / 1000 : row.body.nudge ? 0 : row.made, idle = last > 0 ? now - last : Infinity;
    if (row.body.nudge && last > 0) {
      Object.assign(row.body, { nudge: "", late: false, since: 0 });
      await keepTicket(db, row);
    }
    if (row.body.nudge && !row.body.late && now - row.body.asked >= DAY) {
      left -= 2;
      await quietly(() => closeTicket(ctx, row, { why: "Nobody wrote anymore." }));
    } else if (row.body.nudge ? row.body.late && now - row.body.asked >= Math.max(1, desk.quiet - 1) * DAY : idle > Math.max(0.5, desk.quiet - 1) * DAY) {
      left -= 2;
      await quietly(async () => {
        // when the one who opened it wrote last, the team has to answer. That's never closed by itself
        const seen = row.body.nudge ? null : await discord(work.token, "GET", `/channels/${row.channel}/messages?limit=1`), [newest] = (seen && seen.ok && seen.data) || [], late = !!row.body.nudge || (!!newest && ((newest.author || {}).id === row.user || String(newest.id) === row.body.card));
        const { card, button } = drawing(bot), { roles } = pinged(bot, row).allowed, close = [[button("Close it", "off", "tk|nyx|close:" + row.id)]], words = late ? card("time", "This one still waits for an answer", [`<@${row.user}> wrote <t:${Math.floor(row.body.since || now - idle)}:R>, and nobody from the team has answered yet.`], close) : card("time", "Do you still need this?", [`<@${row.user}>, nobody has written here for a while. If nobody does, this ticket closes <t:${now + DAY}:R>.`], close);
        const ping = late ? roles.map((id) => `<@&${id}>`).join(" ") : "", back = await discord(work.token, "POST", `/channels/${row.channel}/messages`, { flags: 32768, allowed_mentions: late ? { parse: [], roles } : { parse: [], users: [row.user] }, components: [...(ping ? [{ type: 10, content: ping }] : []), ...words.components] });
        if (back.ok) await keepTicket(db, { ...row, body: { ...row.body, nudge: String(back.data.id), asked: now, late, since: Math.floor(row.body.since || now - idle) } });
      });
    }
  }
}

// only on an own host: the live connection says who joins a call
const waiters = new Map(), hears = (bot) => !!bot.app && !!bot.place && bot.built.guild === bot.place.guild && !!bot.built.ids.wait && bot.desk.alert;
async function waits(db, secret, { user, name, channel }) {
  const bot = await loadBot(db), { ids } = bot.built, now = Date.now(), to = ids.crew || (bot.place && bot.place.log);
  if (!hears(bot) || !channel || channel !== ids.wait || !to || now - (waiters.get(user) || 0) < 300000) return;
  if (waiters.size > 1000) waiters.clear();
  waiters.set(user, now);
  const role = pinged(bot, { user }).allowed.roles, { card } = drawing(bot);
  await discord(await unseal(bot.rows.token, secret), "POST", `/channels/${to}/messages`, { flags: 32768, allowed_mentions: { parse: [], roles: role }, components: [...(role.length > 0 ? [{ type: 10, content: role.map((id) => `<@&${id}>`).join(" ") }] : []), ...card("bell", "Someone is waiting", [`<@${user}> (${clean(name, 40)}) is in <#${channel}>. Join a support call and drag them over.`]).components] });
}

// goes on with a build that had to wait for Discord, or that was cut off when the server stopped
async function carryOn(db, secret) {
  const row = await db.prepare("SELECT value FROM bot WHERE name = 'built'").first(), was = row ? parse(row.value, null) : null, now = Math.floor(Date.now() / 1000);
  if (!was || !((was.state === "waiting" && was.until <= now) || (was.state === "going" && now - was.at > 90))) return;
  const bot = await loadBot(db);
  if (!bot.app || !bot.place || bot.built.guild !== bot.place.guild) return;
  let state = await buildOn({ db, bot, secret }, { back: was.back, most: gate ? 30 : 12 });
  for (let n = 0; gate && state.state === "going" && n < 100; n++) state = await buildOn({ db, bot, secret }, { back: was.back });
  if (state.state === "done" || state.state === "undone") await logged(bot, secret, "settings", was.by || "The bot", serverEntry(bot, state));
}

async function act({ db, request, bot, secret, me, chief, pings, draw, later, show, tell: tells }, name, id, values, more = {}) {
  const tell = tells || ((say, kind = "keys") => later(() => logged(bot, secret, kind, `<@${me}>`, say)));
  if (Object.hasOwn(DESKS, name)) {
    const theirs = name === "cust" && String(more.key).startsWith("key:") ? await clubKey(db, secret, String(more.key).slice(4)) : null;
    if (!theirs) return DESKS[name]({ db, bot, secret, draw, later, tell, me, pings, chief, request }, String(more.key || "list"), values);
    [name, id, values] = ["find", theirs.service, { key: theirs.key }];
  }
  if (name === "server" || name === "srv") return builder({ db, request, bot, secret, me, chief, later, tell, show }, String(more.key || "go:home"), values);
  if (name === "settings" || name === "set") return settings({ db, request, bot, secret, me, chief, later, tell }, name === "set" ? String(more.key) : "go:home", values);
  const { face, button, card } = draw;
  const linked = plugged(bot), main = mainOf(bot), always = alwaysOn(bot);
  let service = id || "nyx";
  if (service === "all" && name === "make") service = main;
  if (service === "all" && name === "keys" && always) service = always;
  if (service === "all" && linked.length === 1) service = "nyx";
  if (service !== "all" && !linked.includes(service)) throw trouble("This key service isn't connected anymore.");
  const on = (which) => (linked.length > 1 && which !== "all" ? ` on ${SERVICES[which].name}` : ""), label = on(service);
  const open = (which = service) => opened(db, request, bot, secret, which);
  const can = (api, what, which = service) => allows(bot, api, which, what);
  const ctx = { db, request, bot, secret };
  const each = async (what, run, among = linked) => {
    const { got, missing } = await gather(ctx, what, run, among);
    if (got.length === 0 && missing.length > 0 && among.length === 1 && among[0] === service) throw trouble(missing[0].say);
    return { got, missing: missing.map((m) => `${face("warn")} ${clean(m.say)}`).join("\n"), said: missing[0] && missing[0].say };
  };
  const split = (value) => {
    const [which, ...rest] = String(value || "").split(":");
    if (!linked.includes(which)) throw trouble("This key service isn't connected anymore.");
    return [which, rest.join(":")];
  };
  const own = async (ask) => {
    const back = await (await manage(request, db, ask)).json();
    if (!back.ok) throw trouble(back.message);
    return back;
  };
  if (name === "post" || name === "announce") return announce({ db, bot, secret, me, chief, pings, draw, tell }, name === "post" ? String(more.key) : "all", values);
  const home = () => [button("Panel", "list", "panel")];
  const needs = (api, what, which = service) => {
    if (!can(api, what, which)) throw cannot(what, which);
  };
  const devices = async (which, list) => {
    const some = (list || []).slice(0, 3), same = await Promise.all(some.map((d) => nyxOf(db, d)));
    return some.length > 0 && `**${SERVICES[which].name} ${list.length === 1 ? "HWID" : "HWIDs"}:** ${some.map((d, i) => `\`${d.replaceAll("`", "").slice(0, 128)}\`${same[i] ? `, the same device as the Nyx ID \`${same[i]}\`` : ""}`).join("\n")}${list.length > 3 ? `\nand ${list.length - 3} more` : ""}`;
  };
  const nobody = (k) => (k.used ? "Someone, but their name isn't known" : "Nobody yet");
  const keyCard = async (api, k, said, which = service) => {
    const go = (what) => `${what}|${which}|${k.id}`;
    const small = go("remove-sure").length <= 100, may = (what) => can(api, what, which);
    const facts = [["Note", k.note], ["Used by", Array.isArray(k.who) || k.who === null ? "" : k.who || nobody(k)], ["Lasts", k.lasts], ["Time left", k.off ? "Turned off" : k.left], ...(k.extra || [])].filter(([, v]) => v !== undefined && v !== null && v !== "").map(([n, v, plain]) => `**${n}:** ${plain ? v : clean(v)}`);
    const holder_ = await quietly(async () => db.prepare("SELECT user FROM club WHERE hash = ? AND state = 1").bind(await clubSpot(which, k.id, k.title)).first(), null);
    if (holder_) facts.push(`**Redeemed by:** <@${holder_.user}>`);
    if (Array.isArray(k.who)) facts.splice(1, 0, "**Used by:** " + (k.who.map((w) => (/^<@\d+>$/.test(w) ? w : clean(w))).join(", ") || nobody(k)));
    return card("key", "Key" + on(which), [said && `${face("ok")} ${said}`, `\`${k.title.replaceAll("`", "")}\``, [...facts, await devices(which, k.devices)].filter(Boolean).join("\n")], small ? [
      [k.off ? may("on") && button("Turn on", "on", go("on"), 3) : may("off") && button("Turn off", "off", go("off")), may("more") && button("Change time", "time", go("more")), k.tied && may("free") && button("Free it", "reset", go("free")), k.tied && may("ban") && button(api.banHwid ? "Ban device" : "Ban key", "ban", go("bankey"), 4), may("remove") && button("Delete", "trash", go("remove"), 4)],
      [may("edit") && button("Change", "note", go("edit")), may("premium") && button(k.premium ? "Make it standard" : "Make it premium", "star", go(k.premium ? "standard" : "premium")), ...home()],
    ] : [home()], k.off ? RED : EMBER);
  };
  let now = null;
  const reload = async (api, key, said, which = service) => {
    const k = now = await api.get(key);
    if (!k) throw trouble("This key is gone.");
    return keyCard(api, k, said, which);
  };
  // how a key was before something changes it, for the staff log
  const before = async (api, key, kind = "keys") => (watched(bot, kind) ? quietly(() => api.get(key), null) : null);
  const same = async (list) => Promise.all((list || []).map(async (hwid) => ({ hwid, nyx: await quietly(() => nyxOf(db, hwid), "") })));
  const keyList = (title, lists, { rows = [], note, empty } = {}) => {
    const all = lists.length > 1, full = lists.filter((l) => l.keys.length > 0), most = Math.floor(25 / Math.max(1, full.length)), about = (k) => [k.note, [k.who].flat().find((w) => w && !/^<@/.test(w)), k.off ? "Turned off" : k.left].filter(Boolean).join(", ");
    const options = full.flatMap((l) => l.keys.filter((k) => `${l.id}:${k.id}`.length <= 100).slice(0, most).map((k) => ({ label: k.title.slice(0, 100), value: `${l.id}:${k.id}`, description: [all && SERVICES[l.id].name, about(k)].filter(Boolean).join(", ").slice(0, 100) || undefined })));
    const part = (l) => `${all ? `**${SERVICES[l.id].name}**${l.head ? `, ${l.head}` : ""}\n` : ""}` + l.keys.slice(0, 25).map((k) => `\`${k.title.slice(0, 40).replaceAll("`", "")}\` ${clean(about(k), 80)}`).join("\n");
    return card("list", title, [full.map(part).join("\n\n") || empty || "Nothing here yet.", note], [
      options.length > 0 ? [{ type: 3, custom_id: "pick|all", placeholder: "Open a key", options }] : [],
      ...rows, home(),
    ]);
  };
  const turn = (what, from, step, total, at = "") => [from > 0 && button("Back", "list", `${what}|${service}|${at}${Math.max(0, from - step)}`), from + step < total && button("Next", "list", `${what}|${service}|${at}${from + step}`)];
  const links = () => heldBans(db);

  if (name === "panel") {
    const now = Math.floor(Date.now() / 1000), others = linked.filter((x) => x !== "nyx"), alone = others.length === 0;
    const [ours, here, { back, missing }] = await Promise.all([inAll(db, now), online(db), sums(db, request, bot, secret)]);
    const { keys, folk, stops, tests } = ours, rest = Object.values(back), add = (what) => rest.reduce((sum, s) => sum + (s[what] || 0), 0);
    const mine = always ? [back[always]].filter(Boolean) : rest, count = (what) => mine.reduce((sum, s) => sum + (s[what] || 0), 0), own = always && always !== "nyx" ? { n: 0, live: 0 } : keys;
    const total = own.n + count("keys"), inUse = own.live + count("used"), live = Math.max(here.total, ...rest.map((s) => s.online || 0)), counts = mine.every((s) => s.used !== null || s.keys === null), known = own === keys || mine.some((s) => s.keys !== null);
    const held = Object.values(alone ? {} : await links()).reduce((sum, m) => sum + Object.values(m).flat().length, 0), shut = Math.max(stops.n, stops.n + add("blocked") - held);
    const lines = {
      keys: !known ? "" : counts ? `${face("key")} **${big(inUse)}** ${inUse === 1 ? "key" : "keys"} in use, **${big(total)}** in all` : `${face("key")} **${big(total)}** ${total === 1 ? "key" : "keys"}`,
      online: `${face("online")} **${big(live)}** online now`,
      players: (alone || folk.n > 0) && `${face("player")} **${folk.today}** ${folk.today === 1 ? "player" : "players"} today, **${folk.n}** this month`,
      blocked: `${face("ban")} **${big(shut)}** blocked`, trials: (alone || tests.n > 0) && `${face("trial")} **${tests.n}** ${tests.n === 1 ? "free trial" : "free trials"}`,
      runs: add("starts") > 0 && `${face("rocket")} **${big(add("starts"))}** starts in all`,
    };
    const all = { new: ["new", alone ? "new|nyx" : "new|all", 3], find: ["search", alone ? "find|nyx" : "find|all"], keys: ["key", alone ? "keys|nyx|0" : "keys|all|0"], online: ["online", alone ? "online|nyx" : "online|all"], stats: ["stats", "stats|nyx|1"], players: ["player", "players||0"], ban: ["ban", "ban", 4], bans: ["off", alone ? "bans|nyx|0" : "bans|all|0"], say: ["post", "post|nyx|list"], menu: ["game", "mn|nyx|list"], errors: ["warn", "err|nyx|list"], gift: ["gift", "gift|nyx|list"], server: ["server", "srv|nyx|go:home"], refresh: ["refresh", "panel|nyx"] };
    const buttons = Object.keys(BUTTONS).filter((b) => bot.look.buttons.includes(b) && (b !== "server" || chief) && !(always && ((b === "new" && !does(bot, always, "make")) || (b === "keys" && !does(bot, always, "list"))))).map((b) => button(BUTTONS[b], ...all[b]));
    if (chief) buttons.push(button("Settings", "gear", "set|nyx|go:home"));
    const names = others.map((s) => `**${SERVICES[s].name}**`), marks = others.map((s) => draw.logo(s === "custom" ? "api" : s)).filter(Boolean).join("");
    return card("nyx", wording(bot, "panel"), [
      Object.keys(NUMBERS).filter((n) => bot.look.numbers.includes(n)).map((n) => lines[n]).filter(Boolean).join("\n"),
      missing.map((m) => `${face("warn")} ${clean(m.say)} Its numbers are missing here.`).join("\n"),
      !alone && `${marks || face("server")} Connected to ${names.length > 1 ? names.slice(0, -1).join(", ") + " and " + names.at(-1) : names[0]}`,
    ], [
      buttons.slice(0, 5), buttons.slice(5, 10), buttons.slice(10, 15), ...[0, 5, 10].map((i) => others.slice(i, i + 5).map((s) => button(SERVICES[s].name, "@" + s, `about|${s}`))),
    ]);
  }

  if (name === "about") {
    if (service === "nyx" || service === "all") return act({ db, request, bot, secret, me, chief, draw, later }, "panel", "nyx", {});
    const { back, missing } = await sums(db, request, bot, secret, service), s = back[service], api = await open();
    if (!s) throw trouble(missing[0].say);
    const base = parse(bot.rows.base, null), some = (list) => list.slice(0, 12);
    return card("@" + service, SERVICES[service].name, [
      elsewhere(bot, draw, { [service]: s }, base, "full"),
      s.services && s.services.length > 0 && `**Services**\n` + some(s.services).map((x) => `${clean(x.name, 60)}: **${big(x.starts)}** ${x.starts === 1 ? "start" : "starts"}${x.about ? `, ${clean(x.about)}` : ""}`).join("\n"),
      s.providers && s.providers.length > 0 && `**Providers**\n` + some(s.providers).map((x) => `${clean(x.name, 60)}${x.about ? `: ${clean(x.about)}` : ""}`).join("\n"),
    ], [
      [can(api, "make") && button("New key", "new", `new|${service}`, 3), can(api, "find") && button("Find a key", "search", `find|${service}`), can(api, "list") && button("Keys", "key", `keys|${service}|0`), can(api, "online") && button("Online", "online", `online|${service}`), can(api, "bans") && button("Blocked", "off", `bans|${service}|0`)],
      [button("Refresh", "refresh", `about|${service}`), ...home()],
    ]);
  }

  if (name === "make") {
    let place = "";
    if (values.where) {
      [service, place] = split(values.where);
    } else place = spotOf(bot, service);
    const label = on(service), count = Number(values.count || 1), lasts = seconds(values.time);
    if (!Number.isInteger(count) || count < 1 || count > MOST_KEYS) throw trouble(`Make 1 to ${MOST_KEYS} keys at a time.`);
    const api = await open();
    needs(api, "make");
    const note = ((values.note || "").trim() || (values.whom && !api.noNotes ? `For ${values.whom}` : "")).slice(0, 60);
    const made = await api.make({ count, lasts, note, place, person: values.for });
    const long = lasts > 0 ? sayTime(lasts) : "Lifetime", block = "```\n" + made.join("\n").replaceAll("`", "") + "\n```";
    const many = made.length === 1 ? "a key" : made.length + " keys";
    const gift = { keys: many, time: long };
    let sent = "";
    if (/^\d{5,25}$/.test(values.for || "")) {
      const token = await unseal(bot.rows.token, secret);
      const line = await discord(token, "POST", "/users/@me/channels", { recipient_id: values.for });
      const dm = line.ok && await discord(token, "POST", `/channels/${line.data.id}/messages`, { ...card(front(bot, "gift"), wording(bot, "gift", gift), [block, lasts > 0 || bot.look.words.gifted ? wording(bot, "gifted", gift) && `${face(front(bot, "gifted"))} ${wording(bot, "gifted", gift)}` : `${face(front(bot, "gifted"))} Works forever.`], [], GREEN), flags: 32768 });
      sent = dm && dm.ok ? `${face("gift")} Sent to <@${values.for}>.` : `${face("no")} <@${values.for}> doesn't take DMs, so send it yourself.`;
    }
    tell(madeEntry(bot, service, { made, lasts, note, place, person: values.for, on: label }));
    return card("ok", (made.length === 1 ? "Your new key" : "Your new keys") + label, [block, `${face("time")} **${long}**${note ? `\n${face("note")} ${api.noNotes ? `${SERVICES[service].name} doesn't keep notes.` : clean(note, 60)}` : ""}`, made.length < count && `${face("warn")} Only ${made.length} of ${count} worked. Try again for the rest.`, sent, service === "nyx" && "-# Copy it now. The server only keeps a scrambled version."], [[button("Another one", "new", `new|${linked.length > 1 ? "all" : service}`, 3), ...home()]], GREEN);
  }

  if (name === "find") {
    const text = (values.key || "").trim();
    if (text === "") throw trouble("Type a key first.");
    if (service !== "all") needs(await open(), "find");
    const theirs = /^\d{17,20}$/.test(text) ? await clubKey(db, secret, text) : null, first = await finder(db, text), second = theirs && (await finder(db, theirs.key));
    const search = !theirs ? first : async (api, which) => [...(await first(api, which)), ...(which === theirs.service ? await second(api, which) : [])].filter((k, i, all) => all.findIndex((x) => x.id === k.id) === i);
    const look = async (among) => {
      const { got, missing, said } = await each("find", search, among);
      return { hits: got.filter((g) => g.data.length > 0), missing, said };
    };
    let { hits, missing, said } = await look(service !== "all" ? [service] : always ? [always] : linked);
    if (service === "all" && always && hits.length === 0) {
      const more = await look(linked.filter((which) => which !== always));
      hits = more.hits;
      missing = [missing, more.missing].filter(Boolean).join("\n");
      said = said || more.said;
    }
    if (hits.length === 0) throw trouble(said || `No key like that${label}.`);
    if (hits.length === 1 && hits[0].data.length === 1) return keyCard(await open(hits[0].id), hits[0].data[0], "", hits[0].id);
    return keyList("Found" + label, hits.map((h) => ({ id: h.id, keys: h.data })), { note: missing });
  }

  if (name === "keys") {
    const [first, second] = String(more.key || "0").split(":"), kind = second !== undefined && Object.hasOwn(KINDS, first) ? first : "all", from = Math.max(0, Number(second ?? first) || 0);
    if (service !== "all") needs(await open(), "list");
    const { got, missing } = await each("list", async (api) => (kind === "all" || api.filters ? { ...(await api.list(from, kind)), filters: api.filters } : null), service === "all" ? linked : [service]);
    const lists = got.filter((g) => g.data && (g.id !== "nyx" || service === "nyx" || g.data.total > 0)).map(({ id: which, data }) => {
      const { keys, total, next } = data, where = keys.length > 0 ? `${from + 1} to ${from + keys.length}` : "";
      return { id: which, keys, head: where && (total > 0 ? `${where} of ${big(total)}` : where), end: total ?? from + (next ? 11 : keys.length), filters: data.filters };
    });
    const only = lists.length === 1 ? lists[0] : null, called = kind === "all" ? "Keys" : KINDS[kind][0], end = Math.max(0, ...lists.map((l) => l.end));
    return keyList((only && only.head ? `${called} ${only.head}` : called) + (only ? on(only.id) : label), lists, {
      note: missing, empty: kind === "all" ? "" : "No keys like that.", rows: [
        lists.some((l) => l.filters) || kind !== "all" ? [{ type: 3, custom_id: `kind|${service}`, placeholder: "Which keys", options: Object.entries(KINDS).map(([value, [text]]) => ({ value, label: text, default: value === kind })) }] : [],
        turn("keys", from, 10, end, kind === "all" ? "" : kind + ":"),
      ],
    });
  }

  if (name === "pick") {
    const [which, key] = service === "all" || linked.includes(String(values.pick).split(":")[0]) ? split(values.pick) : [service, values.pick];
    return reload(await open(which), key, "", which);
  }

  if (name === "premium" || name === "standard") {
    const api = await open();
    needs(api, "premium");
    const was = await before(api, more.key);
    await api.premium(more.key, name === "premium");
    tell(() => keyEntry(bot, service, { spot: "star", did: `made a key ${name}${label}`, was, now }));
    return reload(api, more.key, `It's a ${name} key now.`);
  }

  if (name === "edit") {
    const api = await open();
    needs(api, "edit");
    const next = edited(values), was = await before(api, more.key);
    await api.edit(more.key, next);
    tell(() => keyEntry(bot, service, { spot: "note", did: `changed a key${label}`, was, now, changed: true }));
    return reload(api, more.key, "Saved.");
  }

  if (["on", "off", "free"].includes(name)) {
    const api = await open();
    needs(api, name);
    const was = await before(api, more.key);
    await api[name](more.key);
    const said = { on: "Turned on.", off: "Turned off.", free: "Someone else can use it now." }[name];
    tell(() => keyEntry(bot, service, { spot: { on: "on", off: "off", free: "reset" }[name], did: `${{ on: "turned on", off: "turned off", free: "freed" }[name]} a key${label}${name === "free" ? ", so someone else can use it" : ""}`, was, now, freed: name === "free", color: { on: GREEN, off: RED }[name] }));
    return reload(api, more.key, said);
  }

  if (name === "more") {
    const api = await open(), add = shift({ time: values.time, way: values.way });
    needs(api, "more");
    const was = await before(api, more.key);
    await api.more(more.key, add);
    tell(() => keyEntry(bot, service, { spot: "time", did: shifted(add) + label, was, now, added: true }));
    return reload(api, more.key, add < 0 ? `Took ${sayTime(-add)}.` : `Added ${sayTime(add)}.`);
  }

  if (name === "remove") return card("warn", "Delete this key?", ["This can't be undone. Turn it off instead if you're not sure."], [[button("Delete it", "trash", `remove-sure|${service}|${more.key}`, 4), button("Keep it", "key", `open|${service}|${more.key}`)]], RED);
  if (name === "open") return reload(await open(), more.key);
  if (name === "remove-sure") {
    const api = await open();
    needs(api, "remove");
    const was = await before(api, more.key);
    await api.remove(more.key);
    tell(keyEntry(bot, service, { spot: "trash", did: "deleted a key" + label, was, gone: true, color: RED }));
    return card("ok", "Key deleted", ["It doesn't open anything anymore."], [home()], GREEN);
  }

  if (name === "bankey") {
    const api = await open();
    needs(api, "ban");
    const lasts = seconds(values.time, 0), reason = (values.reason || "").trim(), was = await before(api, more.key, "bans");
    await api.ban(more.key, { reason, lasts });
    const what = api.banHwid ? "HWID" : "key";
    tell(async () => keyEntry(bot, service, { spot: "ban", did: api.banHwid ? `banned the HWID of a key${label}` : `banned a key${label}`, was, now, ban: { lasts, reason, devices: api.banHwid ? await same((was || now || {}).devices) : [] }, color: RED }), "bans");
    return reload(api, more.key, `${SERVICES[service].name} ${what} banned, ${lasts > 0 ? sayTime(lasts) : "permanently"}.`);
  }

  if (name === "ban") {
    const lasts = seconds(values.time, 0), reason = (values.reason || "").trim(), back = await shut(ctx, values.who, { reason, lasts });
    const long = lasts > 0 ? sayTime(lasts) : "Permanent", logged = linked.length === 1 || !!(await db.prepare("SELECT 1 AS n FROM players LIMIT 1").first());
    const kind = back.hwid ? (back.nyx ? "Nyx ID " : "HWID ") : back.what[0] === "d" ? "Nyx ID " : "", called = back.hwid && !back.nyx ? cut(back.hwid) : back.name;
    const also = [
      back.hwid && back.nyx && `${face("ok")} This HWID is the same device as the Nyx ID \`${back.nyx}\`, so both are blocked.`,
      ...back.at.map((g) => g.keys ? `${face("ok")} Banned the ${g.n === 1 ? "key" : g.n + " keys"} on **${SERVICES[g.id].name}** that ${g.n === 1 ? "uses" : "use"} this ${SERVICES[g.id].name} HWID.`
        : back.hwid ? `${face("ok")} Banned as a **${SERVICES[g.id].name} HWID**.${g.sure ? "" : ` No key on ${SERVICES[g.id].name} has used it yet.`}`
          : `${face("ok")} Also banned on **${SERVICES[g.id].name}**, ${g.n} ${g.n === 1 ? "HWID" : "HWIDs"}.`),
      ...back.unknown.map((id) => `${face("warn")} **${SERVICES[id].name}** doesn't know a HWID of theirs yet. Once they used a key, open it and press **Ban device**.`),
      ...back.missing.map((m) => `${face("warn")} ${clean(m.say)}`),
    ].filter(Boolean).join("\n");
    tell(() => blockEntry(db, bot, back, { lasts, reason }), "bans");
    return card("ban", "Blocked", [`**${kind}${clean(called)}**\n**Time:** ${long}\n**Reason:** ${clean(reason || NO_REASON)}`, back.what && (logged ? "They see this the next time they start your script. With **Analytics** turned on, also while they're playing." : back.at.length === 0 && "This only counts once your script has the **player log**."), also], [[back.what && button("Undo", "unban", `unban|nyx|${back.what}`), ...home()]], RED);
  }

  if (name === "unban") {
    let key = values.who || more.key || "";
    if (linked.includes(key.split(":")[0])) [service, key] = split(key);
    else if (service === "all") service = "nyx";
    const label = on(service);
    const done = await unshut(ctx, key, service);
    tell(() => freeEntry(db, bot, done, service, label), "bans");
    if (done.there) {
      return card("unban", "Unblocked", [`This HWID can be used on **${done.there.join("** and **")}** again.`], [home()], GREEN);
    }
    if (done.name) {
      return card("unban", "Unblocked", [`**${clean(done.name)}** can use your script again.`], [[button("Blocked", "off", `bans|${linked.length > 1 ? "all" : "nyx"}|0`), ...home()]], GREEN);
    }
    return card("unban", "Unbanned", [`This ${SERVICES[service].name} HWID can be used again. Keys that were turned off stay off.`], [home()], GREEN);
  }

  if (name === "bans") {
    if (service !== "nyx" && service !== "all") needs(await open(), "bans");
    const { all, missing: lost } = await shutOut(ctx, service);
    if (all.length === 0 && lost.length > 0 && service !== "all") throw trouble(lost[0].say);
    const missing = lost.map((m) => `${face("warn")} ${clean(m.say)}`).join("\n");
    const from = Math.max(0, Number(more.key) || 0), some = all.slice(from, from + 10), pickable = some.filter((b) => b.id.length <= 100);
    return card("ban", (all.length > 0 ? `Blocked: ${all.length}` : "Nobody is blocked") + label, [some.map((b) => `**${clean(b.name, 60)}** ${clean(b.left)}${b.at ? `, ${b.at}` : ""}\n-# ${clean(b.reason || NO_REASON, 120)}`).join("\n"), missing], [
      pickable.length > 0 ? [{ type: 3, custom_id: "unban|all", placeholder: "Unblock someone", options: pickable.map((b) => ({ label: b.name.slice(0, 100), value: b.id })) }] : [],
      turn("bans", from, 10, all.length), home(),
    ]);
  }

  if (name === "players") {
    const from = Math.max(0, Number(more.key) || 0);
    const { players: ours, extra, total, missing: lost } = await folkOf(ctx, values.find), missing = lost.map((m) => `${face("warn")} ${clean(m.say)}`).join("\n");
    const everyone = [...ours, ...extra], some = everyone.slice(from, from + 10);
    if (everyone.length === 1 && values.find) return extra.length ? person(extra[0].at, extra[0].name) : player(everyone[0]);
    return card("player", values.find ? `Found: ${total}` : `Players: ${total}`, [some.map((p) => (p.at ? `**${clean(p.name, 40)}** ${clean(p.left)}, key on ${SERVICES[p.at].name}` : `${p.app && draw.logo(logoOf(bot.shelf, p.app)) ? draw.logo(logoOf(bot.shelf, p.app)) + " " : ""}**${clean(p.name || "?", 40)}** \`${p.id}\` <t:${p.last}:R>${p.userOff || p.deviceOff ? " " + (face("ban") || "(blocked)") : ""}`)).join("\n") || (values.find ? "Nobody like that has started your script." : "Nobody yet. The player log has to be turned on in your script."), missing], [
      some.length > 0 ? [{ type: 3, custom_id: "player", placeholder: "Open a player", options: some.map((p) => (p.at ? { label: p.name, value: `${p.at}:${p.name}`, description: "Key on " + SERVICES[p.at].name } : { label: p.name || p.user, value: p.user, description: "Nyx ID " + p.id })) }] : [],
      values.find ? [] : turn("players", from, 10, everyone.length), home(),
    ]);
  }
  async function person(which, called) {
    const api = await open(which), p = can(api, "person", which) ? await api.person(called) : null;
    const row = await db.prepare("SELECT user FROM players WHERE lower(name) = lower(?) ORDER BY last DESC").bind(called).first();
    if (row) {
      const { players: found } = await own({ do: "players", find: row.user }), one = found.find((x) => x.user === row.user);
      if (one) return player(one);
    }
    if (!p) throw trouble("They aren't playing anymore, and there's no key with their name.");
    return card("player", clean(p.name, 60), [await theirs(which, p)], [
      [p.key && `${which}|${p.key.id}`.length < 90 && button("Open their key", "key", `open|${which}|${p.key.id}`, 1), button("Ban", "ban", `ban||${p.name}`, 4), p.user && { type: 2, style: 5, label: "Roblox profile", url: `https://www.roblox.com/users/${p.user}/profile` }, p.place && { type: 2, style: 5, label: "The game", url: `https://www.roblox.com/games/${p.place}` }],
      [button("Online", "online", "online|all"), ...home()],
    ], p.on ? GREEN : EMBER);
  }
  async function theirs(which, p) {
    return [p.on ? `${face("online")} Playing right now${p.since ? `, since <t:${p.since}:R>` : ""}` : `${face("offline")} Not playing right now`, p.app && `**Executor:** ${draw.named(p.app)}`, p.key && `**${SERVICES[which].name} key:** \`${p.key.title.slice(0, 60).replaceAll("`", "")}\` ${clean(p.key.off ? "Turned off" : p.key.left)}`, await devices(which, p.devices)].filter(Boolean).join("\n");
  }
  async function player(p) {
    const since = await liveSince(db);
    const { got } = p.name ? await each("person", (api) => api.person(p.name), linked.filter((x) => x !== "nyx")) : { got: [] }, found = got.filter((g) => g.data);
    return card("player", clean(p.name || p.user, 60), [[`**User ID:** ${p.user}`, `**Nyx ID:** \`${p.id}\``, p.key && `**Key:** \`${p.key}...\``, `**Last run:** <t:${p.last}:R>`, `**First run:** <t:${p.first}:D>`, `**Runs:** ${p.runs}`, p.refused > 0 && `**Refused keys:** ${p.refused}`, p.pass && holds(p.pass) && `**Has:** ${clean(holds(p.pass))}`, p.app && `**Executor:** ${draw.named(p.app)}`, p.kind && `**Device type:** ${p.kind === 2 ? "Phone or tablet" : "PC"}`, p.game && `**Game:** ${clean(p.game, 60)}`, p.job && bot.look.jobs.includes("player") && `**${p.seen >= since ? "JobId" : "Last JobId"}:** \`${p.job}\``].filter(Boolean).join("\n"), (p.userOff || p.deviceOff) && `${face("ban")} ${p.userOff && p.deviceOff ? "Account and device" : p.userOff ? "Account" : "Device"} blocked`, (await Promise.all(found.map((g) => theirs(g.id, g.data)))).join("\n")], [
      [!p.userOff && button("Ban account", "ban", `ban||${p.user}`, 4), !p.deviceOff && button("Ban device", "ban", `ban||${p.id}`, 4), p.userOff && button("Unblock account", "unban", `unban|nyx|u${p.user}`, 3), { type: 2, style: 5, label: "Roblox profile", url: `https://www.roblox.com/users/${p.user}/profile` }],
      [found[0] && found[0].data.key && `${found[0].id}|${found[0].data.key.id}`.length < 90 && button("Open their key", "key", `open|${found[0].id}|${found[0].data.key.id}`), button("Players", "player", "players||0"), ...home()],
    ], p.userOff || p.deviceOff ? RED : EMBER);
  }
  if (name === "player") {
    const who = String(values.pick || more.key);
    if (who.includes(":")) return person(...split(who));
    const back = await own({ do: "players", find: who });
    const one = back.players.find((p) => p.user === who);
    if (!one) throw trouble("This player isn't on the list anymore.");
    return player(one);
  }

  if (name === "stats") {
    const span = [1, 7, 30].find((n) => n === Number(values.time || more.key)) || 1, today = dayIn(bot.zone, Math.floor(Date.now() / 1000));
    return board(db, draw, bot.look, today - span + 1, today, span === 1 ? "Stats for today" : `Stats for ${span} days`, "", await outside(db, request, bot, secret, draw));
  }

  if (name === "online") {
    if (service !== "all") needs(await open(), "online");
    const { got, missing } = await each("online", (api) => api.online(), service === "all" ? linked : [service]);
    const { total, names } = together(got.map((g) => ({ id: g.id, ...g.data }))), ids = bot.look.jobs.includes("online") && names.some((n) => n.job), shown = names.slice(0, ids ? 25 : 50);
    const options = shown.filter((n) => (n.id === "nyx" ? n.about : n.open)).slice(0, 25).map((n) => ({ label: n.name.slice(0, 100), value: n.id === "nyx" ? n.about : `${n.id}:${n.open}`, ...(n.id !== "nyx" && n.about ? { description: n.about.slice(0, 100) } : {}) }));
    return card(total > 0 ? "online" : "offline", `Online now: ${big(total)}` + label, [shown.map((n) => `${face("online")} ${clean(n.name, 40)}${n.about ? ", " + clean(n.about, 40) : ""}${ids && n.job ? `\n-# JobId \`${n.job}\`` : ""}`).join("\n") || (service === "nyx" ? "Nobody right now. Your script needs **Analytics = true** in **PlayerLog** for this list." : "Nobody right now."), total > shown.length && shown.length > 0 && `And ${big(total - shown.length)} more.`, missing], [
      options.length > 0 ? [{ type: 3, custom_id: "player", placeholder: "Open a player", options: options.filter((o, i) => options.findIndex((x) => x.value === o.value) === i) }] : [],
      [button("Refresh", "refresh", `online|${service}`), ...home()],
    ], total > 0 ? GREEN : EMBER);
  }

  if (name === "trial") {
    let device = values.who || "";
    if (!/^[0-9a-f]{64}$/.test(device)) {
      const { trials: found } = await (await trials(db, { do: "trials", find: device })).json();
      if (found.length !== 1) throw trouble(found.length === 0 ? "No trial for that name or Nyx ID." : "More than one device fits. Pick one from the list.");
      device = found[0].device;
    }
    const row = await db.prepare("SELECT devices.id FROM trials LEFT JOIN devices ON devices.hash = trials.device WHERE trials.device = ?").bind(device).first();
    if (!row) throw trouble("This device had no trial.");
    await own({ do: "again", id: device });
    tell(() => whoEntry(db, bot, { spot: "trial", did: `gave the Nyx ID \`${row.id || "?"}\` a new free trial`, what: "d" + device }), "trials");
    return card("trial", "New free trial", [`The Nyx ID \`${row.id || "?"}\` can start again from zero.`], [home()], GREEN);
  }
  throw trouble("This button is from an older version. Open /panel again.");
}

const CAN = ["make", "find", "list", "on", "off", "free", "more", "ban", "premium", "edit", "remove", "online", "bans", "people"];

async function desk({ db, request, secret, later }, ask) {
  const bot = await loadBot(db), ctx = { db, request, bot, secret }, linked = plugged(bot), what = String(ask.what), now = Math.floor(Date.now() / 1000), zone = readZone(ask.zone) || bot.zone, today = dayIn(zone, now);
  const words = (value, most = 200) => (typeof value === "string" ? value.trim().slice(0, most) : ""), ok = (more = {}) => answer({ ok: true, ...more });
  const at = (id = ask.service) => {
    if (!linked.includes(id)) throw trouble("This key service isn't connected anymore.");
    return id;
  };
  const open = async (id, need) => {
    const api = await opened(db, request, bot, secret, at(id));
    if (need && !allows(bot, api, id, need)) throw cannot(need, id);
    return api;
  };
  const by = words(ask.by, 40), tell = (say, kind = "keys") => later(() => logged(bot, secret, kind, by ? `**${clean(by)}** in the Nyx app` : "**Nyx app**", say));
  const on = (id) => (linked.length > 1 ? ` on ${SERVICES[id].name}` : ""), says = (missing) => missing.map((m) => ({ at: m.id, say: m.say }));
  const full = async (k) => k && { ...k, same: k.devices && k.devices.length > 0 ? await Promise.all(k.devices.slice(0, 10).map((d) => nyxOf(db, d))) : [] };

  if (what === "renew") {
    if (typeof ask.auto === "boolean") {
      await autoRenew(db, ask.auto);
      return ok(await renewal(db, { most: 1800 }));
    }
    if (ask.go !== true) return ok(await renewal(db, { ask: true }));
    if (!gate || !gate.renew) throw trouble("On Cloudflare a server can't change itself.");
    failed = "";
    const all = await gate.renew.go();
    tell({ spot: "rocket", did: `started the update to version **${all.to}**`, lines: [] }, "settings");
    return ok({ from: all.from, to: all.to });
  }

  if (what === "home") {
    const [ours, runs, here, { back, missing }] = await Promise.all([inAll(db, now, zone), Promise.all([startsEver(db), daysOf(db, zone, today, today)]).then(([n, [day]]) => ({ n, today: day ? day.runs : 0 })), online(db), sums(db, request, bot, secret)]);
    const { keys, folk, stops, tests } = ours, rest = Object.values(back), add = (k) => rest.reduce((sum, s) => sum + (s[k] || 0), 0), base = parse(bot.rows.base, null);
    const held = Object.values(await heldBans(db)).reduce((sum, m) => sum + Object.values(m).flat().length, 0);
    const services = await Promise.all(linked.map(async (id) => {
      const lost = missing.find((m) => m.id === id), api = await opened(db, request, bot, secret, id).catch(() => null);
      return {
        id, name: SERVICES[id].name, can: api ? CAN.filter((c) => allows(bot, api, id, c)) : [], filters: !!(api && api.filters), hwid: !!(api && api.banHwid), notes: !(api && api.noNotes), places: ((bot.plugs[id] && bot.plugs[id].places) || []).map((p) => ({ id: p.id, name: p.name, about: p.about })),
        sum: id === "nyx" ? { keys: keys.n, used: keys.live, online: here.total, blocked: stops.n, starts: runs.n } : back[id] || null, begun: id === "nyx" ? runs.today : back[id] ? startsToday(base, id, back[id].starts) : null, ...(lost ? { problem: lost.say } : {}),
      };
    }));
    const begun = services.map((s) => s.begun).filter((n) => n !== null);
    const { broken } = await db.prepare("SELECT COUNT(*) AS broken FROM errors WHERE state = 0").first();
    return ok({
      seals: !!(gate && gate.password), renew: gate && gate.renew ? { can: !gate.renew.can, auto: parse(bot.rows.renew, {}).auto === true, last: gate.renew.last() } : null,
      broken, offs: Object.values(bot.menu.offs).filter((o) => o.until === 0 || o.until > now).length, version: VERSION, main: mainOf(bot), bot: bot.app ? { name: bot.app.name, ready: !!bot.place, problem: (gate && gate.problem) || "" } : null, services,
      more: Object.entries(SERVICES).filter(([id, x]) => x.fields && !x.old && !linked.includes(id)).map(([id, x]) => ({ id, name: x.name, fields: x.fields })),
      now: { keys: keys.n + add("keys"), used: rest.some((s) => s.used === null && s.keys !== null) ? null : keys.live + add("used"), online: Math.max(here.total, ...rest.map((s) => s.online || 0)), today: folk.today, players: folk.n, blocked: Math.max(stops.n, stops.n + add("blocked") - held), trials: tests.n, begun: begun.reduce((a, b) => a + b, 0), starts: runs.n + add("starts") },
      log: runs.n > 0 || folk.n > 0, filled: bot.look.filled,
    });
  }

  if (what === "stats") {
    const span = [7, 30, 90].includes(ask.days) ? ask.days : 7, from = today - span + 1, [days, folk, used] = await history(db, from, today, zone), base = parse(bot.rows.base, null);
    const zero = Object.fromEntries(COUNTS.map((c) => [c, 0])), sum = (a, b) => days.filter((d) => d.day >= a && d.day <= b).reduce((all, d) => Object.fromEntries(COUNTS.map((c) => [c, c === "peak" ? Math.max(all[c], d[c]) : all[c] + d[c]])), zero);
    const ways = Object.fromEntries(["both", "hand", "on"].map((count) => [count, ranked(used, { count, skip: bot.look.used.skip }).slice(0, 10)]));
    const most = (kind) => used.filter((u) => u.what[0] === kind).slice(0, 10).map((u) => [u.what.slice(1), u.n]), { begun } = told(bot, drawing(bot), await quietly(async () => (await sums(db, request, bot, secret)).back, {}));
    return ok({
      zone, from, days: Array.from({ length: span }, (_, i) => ({ ...zero, ...(days.find((d) => d.day === from + i) || {}), day: from + i, others: begun[from + i] ?? null })), sum: { ...sum(from, today), folk: folk.reduce((n, r) => n + r.n, 0) }, before: sum(from - span, from - 1), counted: !!base,
      top: { features: ways[bot.look.used.count] || ways.both, ways, way: ways[bot.look.used.count] ? bot.look.used.count : "both", events: most("e"), executors: shares(folk, "app", 10), devices: shares(folk, "kind", 10), games: shares(folk, "game", 10) },
    });
  }

  if (what === "keys") {
    const find = words(ask.find, 200), from = Number.isInteger(ask.from) && ask.from > 0 ? ask.from : 0, kind = Object.hasOwn(KINDS, String(ask.kind)) ? ask.kind : "all", among = ask.service === "all" ? linked : [at()];
    if (find) {
      const { got, missing } = await gather(ctx, "find", await finder(db, find), among);
      return ok({ lists: got.map((g) => ({ id: g.id, keys: g.data, total: g.data.length })), missing: says(missing) });
    }
    const { got, missing } = await gather(ctx, "list", async (api) => (kind === "all" || api.filters ? api.list(from, kind) : null), among);
    return ok({ lists: got.filter((g) => g.data).map((g) => ({ id: g.id, keys: g.data.keys, total: g.data.total ?? null, next: g.data.total != null ? from + g.data.keys.length < g.data.total && g.data.keys.length > 0 : !!g.data.next })), missing: says(missing) });
  }

  if (what === "key") return ok({ key: await full(await (await open(ask.service)).get(words(ask.id, 300))) });

  if (what === "make") {
    const { service } = ask, api = await open(service, "make"), count = Number(ask.count || 1), lasts = seconds(words(ask.time)), note = words(ask.note, 60);
    if (!Number.isInteger(count) || count < 1 || count > MOST_KEYS) throw trouble(`Make 1 to ${MOST_KEYS} keys at a time.`);
    const place = words(ask.place) || spotOf(bot, service), made = await api.make({ count, lasts, note, place });
    tell(madeEntry(bot, service, { made, lasts, note, place, on: on(service) }));
    return ok({ made, lasts: lasts > 0 ? sayTime(lasts) : "Lifetime" });
  }

  if (what === "change") {
    const { service, act } = ask, way = act === "less" ? "more" : act, id = words(ask.id, 300), values = ask.values && typeof ask.values === "object" ? Object.fromEntries(Object.entries(ask.values).map(([k, v]) => [k, words(v)])) : {};
    if (!["on", "off", "free", "more", "less", "ban", "premium", "standard", "edit", "remove"].includes(way)) return answer({ ok: false, message: "Unknown request." }, 400);
    const api = await open(service, way === "standard" ? "premium" : way), add = way === "more" ? shift({ ...values, way: act }) : 0, lasts = way === "ban" ? seconds(values.time, 0) : 0, next = way === "edit" ? edited(values) : null;
    const kind = way === "ban" ? "bans" : "keys", was = watched(bot, kind) ? await quietly(() => api.get(id), null) : null, entry = (what, more = {}) => ({ did: what + on(service), was, now, ...more });
    if (way === "more") await api.more(id, add);
    else if (way === "ban") await api.ban(id, { reason: values.reason || "", lasts });
    else if (way === "edit") await api.edit(id, next);
    else if (way === "premium" || way === "standard") await api.premium(id, way === "premium");
    else await api[way](id);
    const now = way === "remove" ? null : await full(await quietly(() => api.get(id), null));
    tell(async () => keyEntry(bot, service, {
      more: () => entry(shifted(add), { spot: "time", added: true }), edit: () => entry("changed a key", { spot: "note", changed: true }), premium: () => entry("made a key premium", { spot: "star" }), standard: () => entry("made a key standard", { spot: "star" }),
      ban: () => entry(`banned ${api.banHwid ? "the HWID of a key" : "a key"}`, { spot: "ban", color: RED, ban: { lasts, reason: values.reason || "", devices: api.banHwid ? ((now || was || {}).devices || []).map((hwid, i) => ({ hwid, nyx: ((now || {}).same || [])[i] || "" })) : [] } }),
      on: () => entry("turned on a key", { spot: "on", color: GREEN }), off: () => entry("turned off a key", { spot: "off", color: RED }), free: () => entry("freed a key", { spot: "reset", freed: true }), remove: () => entry("deleted a key", { spot: "trash", gone: true, color: RED }),
    }[way]()), kind);
    return ok(way === "remove" ? { gone: true } : { key: now });
  }

  const forApp = (job) => (bot.look.jobs.includes("app") && job) || "";
  if (what === "players") {
    const { players, extra, total, sums: count, missing } = await folkOf(ctx, words(ask.find, 200), zone);
    return ok({ players: players.map((p) => ({ ...p, job: forApp(p.job), userOff: !!p.userOff, deviceOff: !!p.deviceOff })), others: extra.map((p) => ({ name: p.name, user: p.user, at: p.at, key: p.key, left: p.left })), total, count, missing: says(missing) });
  }

  if (what === "player") {
    const user = words(ask.user), row = await db.prepare(user ? "SELECT user FROM players WHERE user = ?" : "SELECT user FROM players WHERE lower(name) = lower(?) ORDER BY last DESC").bind(user || words(ask.name)).first();
    const player = row ? (await (await people(db, { do: "players", find: row.user })).json()).players.find((p) => p.user === row.user) : null, name = (player && player.name) || words(ask.name);
    const { got, missing } = name ? await gather(ctx, "person", (api) => api.person(name), linked.filter((x) => x !== "nyx")) : { got: [], missing: [] };
    const there = await Promise.all(got.filter((g) => g.data).map(async (g) => ({ at: g.id, ...g.data, same: await Promise.all((g.data.devices || []).slice(0, 10).map((d) => nyxOf(db, d))) })));
    if (!player && there.length === 0) throw trouble(missing.length > 0 ? missing[0].say : "They aren't on the list anymore.");
    return ok({ player: player && { ...player, job: forApp(player.job), now: player.seen >= await liveSince(db), has: holds(player.pass), userOff: !!player.userOff, deviceOff: !!player.deviceOff }, there, missing: says(missing) });
  }

  if (what === "online") {
    const { got, missing } = await gather(ctx, "online", (api) => api.online()), { total, names } = together(got.map((g) => ({ id: g.id, ...g.data })));
    return ok({ total, names: names.slice(0, 200).map((n) => ({ at: n.id, name: n.name, about: n.id === "nyx" ? "" : n.about, user: n.id === "nyx" ? n.about : "", job: forApp(n.job), open: n.id === "nyx" || !!n.open })), missing: says(missing) });
  }

  if (what === "version") {
    if (ask.set && typeof ask.set === "object") {
      const rule = await setRelease(db, ask.set);
      tell(releaseEntry(rule), "settings");
    }
    return ok(await versions(db));
  }

  if (what === "bans") {
    const { all, missing } = await shutOut(ctx);
    return ok({ bans: all.slice(0, 500), total: all.length, missing: says(missing) });
  }

  if (what === "ban") {
    const lasts = seconds(words(ask.time), 0), reason = words(ask.reason), back = await shut(ctx, words(ask.who, 130), { reason, lasts }), kind = back.hwid ? (back.nyx ? "Nyx ID " : "HWID ") : back.what[0] === "d" ? "Nyx ID " : "", name = kind + (back.hwid && !back.nyx ? cut(back.hwid) : back.name);
    tell(() => blockEntry(db, bot, back, { lasts, reason }), "bans");
    return ok({ name, same: back.hwid ? back.nyx : "", also: back.at.map((g) => ({ name: SERVICES[g.id].name, n: g.n, keys: g.keys === true, sure: g.sure })), unknown: back.unknown.map((id) => SERVICES[id].name), missing: says(back.missing) });
  }

  if (what === "unban") {
    const [first, ...rest] = words(ask.id, 200).split(":"), known = Object.hasOwn(SERVICES, first) && rest.length > 0, service = known ? at(first) : "nyx", back = await unshut(ctx, known ? rest.join(":") : first, service);
    tell(() => freeEntry(db, bot, back, service, on(service)), "bans");
    return ok({ name: back.name || "", there: back.there || [] });
  }

  if (what === "plug" || what === "unplug") {
    const back = await botAdmin(request, db, { ...(ask.values && typeof ask.values === "object" ? ask.values : {}), do: what, id: ask.id }, secret);
    if (back.ok) tell({ spot: "gear", did: `${what === "plug" ? "connected" : "disconnected"} **${SERVICES[ask.id].name}**` }, "settings");
    return back;
  }

  if (what === "settings") {
    if (!bot.app || !bot.place) throw trouble("Messages need a Discord bot. This server has none yet.");
    const key = words(ask.key, 80) || "go:home", from = ask.values && typeof ask.values === "object" ? ask.values : {}, values = {};
    for (const [k, v] of Object.entries(from)) if (k === "list" ? Array.isArray(v) && v.length <= 25 && v.every((x) => typeof x === "string") : typeof v === "string") values[k] = k === "list" ? v : v.slice(0, k === "text" ? 2500 : 500);
    if (key.startsWith("form:")) return ok({ form: settingsForm(bot, key.slice(5)).data });
    const { components } = signed(await settings({ db, request, bot, secret, me: "", chief: true, later, tell, zone }, key, values));
    return ok({ card: components, bot: bot.app.name, said: bot.said, page: bot.page, colors: Object.fromEntries(Object.entries(THEMES).map(([id, [, color]]) => [id, hex(color)])) });
  }

  if (what === "card") {
    const [name, , ...rest] = words(ask.key, 120).split("|"), key = rest.join("|") || "list", from = ask.values && typeof ask.values === "object" ? ask.values : {}, values = {};
    if (!Object.hasOwn(DESKS, name) || (name === "cust" && key.startsWith("key:"))) return answer({ ok: false, message: "Unknown request." }, 400);
    if (["gift", "cust"].includes(name) && (!bot.app || !bot.place)) throw trouble(`${name === "gift" ? "Giveaways" : "Customers"} need a Discord bot. This server has none yet.`);
    for (const [k, v] of Object.entries(from)) if (k === "list" ? Array.isArray(v) && v.length <= 25 && v.every((x) => typeof x === "string") : typeof v === "string") values[k] = k === "list" ? v : v.slice(0, 1000);
    if (/^form(:|$)/.test(key)) return ok({ form: (await formOf(db, name, key.slice(5), bot)).data });
    const { components } = signed(await act({ db, request, bot, secret, me: "", chief: true, pings: true, draw: drawing(bot), later, tell, show: async () => {} }, name, "", values, { key }));
    return ok({ card: components, list: bot.list || null, peek: bot.peek || null, note: bot.note || null, names: bot.names || null, bot: bot.app ? bot.app.name : "", colors: { color: hex(bot.look.color) } });
  }

  if (what === "server") {
    if (!bot.app || !bot.place) throw trouble("Building a server needs a Discord bot. This one has none yet.");
    const key = words(ask.key, 120) || "go:home", from = ask.values && typeof ask.values === "object" ? ask.values : {}, values = {}, list = Array.isArray(from.list) ? from.list.filter((x) => typeof x === "string").slice(0, 150) : null;
    for (const [k, v] of Object.entries(from)) if (typeof v === "string") values[k] = v.slice(0, k === "text" ? 3000 : 1000);
    if (list) values.list = list;
    if (from.picture && typeof from.picture === "object") values.picture = { type: from.picture.type, data: from.picture.data, part: from.picture.part === 0 ? 0 : 1, last: from.picture.last === true };
    const now_ = (state) => ({ state: state.state, back: state.back, done: state.did.length, all: Math.max(state.all, state.did.length), why: state.why, until: state.until, problems: state.problems, ids: Object.keys(state.ids) });
    if (key === "look") {
      const row = await db.prepare("SELECT wait FROM pace WHERE id = 16").first();
      return ok({ now: now_(bot.built), busy: !!row && row.wait > now, card: signed(builtCard(bot, now_(bot.built))).components, bot: bot.app.name });
    }
    if (key.startsWith("own:")) {
      const row = await db.prepare("SELECT type, data FROM pictures WHERE name = ?").bind(key.slice(4)).first();
      if (!row) throw trouble("This picture is gone.");
      return ok({ picture: row });
    }
    if (key.startsWith("form:")) {
      const one = builderForm(bot, key.slice(5), (list || [])[0]);
      if (!one) throw trouble("That's as many as fit.");
      return ok({ form: one.data });
    }
    const { components } = signed(await builder({ db, request, bot, secret, me: "", chief: true, later, tell, show: async () => {} }, key, values));
    return ok({ card: components, bot: bot.app.name, said: bot.said || "", page: bot.page || "", view: bot.view ? viewOf(bot.view) : null, now: now_(bot.built) });
  }

  if (/^run(s|-[a-z]+)$/.test(what)) return deskRuns({ db, bot, secret, request, tell }, ask);

  if (["notes", "note", "unnote"].includes(what)) {
    const menu = await menuNow(db), seen = await reached(db), shape = (n) => ({ ...Object.fromEntries(["id", "title", "text", "kind", "show", "pin", "place", "tint", "lasts", "below", "at", "until"].map((k) => [k, n[k]])), sent: n.on, live: noteOn(n, now), seen: seen[n.id] || 0 });
    const list = (from) => Object.entries(from).map(([id, about]) => ({ id, name: [about].flat()[0], about: [about].flat()[1] || "" })), old = words(ask.id) ? menu.notes.find((n) => n.id === words(ask.id)) : null;
    if (what === "notes") return ok({
      notes: menu.notes.filter((n) => n.on).map(shape), start: bot.look.game, every: gate ? menu.every : 300, soon: await howSoon(db), least: SHOW_LEAST, most: SHOW_MOST,
      kinds: Object.entries(NOTE_KINDS).map(([id, [name, , about]]) => ({ id, name, about })), places: list(NOTE_PLACES), tints: list(NOTE_TINTS), whom: list(NOTE_FOR).sort((a, b) => (Number(a.id) || 1e9) - (Number(b.id) || 1e9)),
    });
    if (words(ask.id) && !old) throw trouble("This announcement is gone.");
    if (what === "unnote") {
      if (!old) throw trouble("This announcement is gone.");
      if (ask.stop === true) await keepNote(db, { ...old, until: now });
      else await dropNote(db, old.id);
      if (noteOn(old, now)) tell({ spot: "game", did: `stopped the in-game announcement **${calledNote(old)}**`, lines: [] }, "switch");
      return ok();
    }
    const said = ask.note && typeof ask.note === "object" ? ask.note : {}, some = (from, value) => typeof value === "string" && Object.hasOwn(from, value), fresh = noteFrom({ title: words(said.title, 200), text: typeof said.text === "string" ? said.text.slice(0, 1000) : "", show: String(said.show ?? ""), below: words(said.below, 24) }, old || {}, bot.look.game);
    Object.assign(fresh, { ...(some(NOTE_KINDS, said.kind) ? { kind: said.kind } : {}), ...(typeof said.pin === "boolean" ? { pin: said.pin } : {}), ...(some(NOTE_PLACES, said.place || "own") ? { place: said.place === "own" ? "" : said.place || "" } : {}), ...(some(NOTE_TINTS, said.tint || "theme") ? { tint: said.tint === "theme" ? "" : said.tint || "" } : {}), ...(some(NOTE_FOR, String(said.lasts)) ? { lasts: Number(said.lasts) } : {}) });
    const again = !old || ask.again === true || !noteOn(old, now), next = again ? await startNote(db, fresh, "app") : await keepNote(db, { ...fresh, until: fresh.lasts === old.lasts ? old.until : await noteUntil(db, fresh.lasts) });
    tell(noteEntry(`${again ? "sent" : "changed"} the in-game announcement **${calledNote(next)}**`, next), "switch");
    return ok({ note: shape(next), sent: again });
  }

  if (["posts", "post", "unpost"].includes(what)) {
    if (!bot.app || !bot.place) throw trouble("Announcements need a Discord bot. This server has none yet.");
    const shape = (row) => ({ id: row.id, state: ["draft", "waiting", "sent", "sending", "failed"][row.state], at: row.at, channel: row.channel, ...row.body, link: row.body.link || "", url: row.message ? `https://discord.com/channels/${bot.place.guild}/${row.channel}/${row.message}` : "" });
    if (what === "posts") {
      const { results } = await db.prepare("SELECT * FROM posts WHERE state > 0 ORDER BY state = 1 DESC, at DESC LIMIT 50").all();
      return ok({ github: bot.git.repos.length, posts: results.map((row) => shape({ ...row, body: parse(row.body, {}) })), faces: allFaces(bot), say: bot.look.say, kinds: Object.entries(SAYS).map(([id, [name, spot, color, about]]) => ({
        id, name, about, face: spot && bot.look.emojis !== "none" ? EMOJIS[spot] : "", color: hex({ [EMBER]: bot.look.color, [GREEN]: bot.look.good, [RED]: bot.look.bad }[color]), ...(spot && bot.look.emojis === "own" && bot.emojis[spot] ? { art: bot.emojis[spot].id, moves: bot.emojis[spot].animated === true } : {}),
      })), pings: Object.entries(PINGS).map(([id, [name, about]]) => ({ id, name, about })) });
    }
    const old = words(ask.id) ? await onePost(db, words(ask.id)) : null;
    if (what === "unpost") {
      if (!old) throw trouble("This announcement is gone.");
      await dropPost(db, bot, secret, old);
      if (old.state === 2) tell(postEntry(bot, { ...old, message: "", state: 0 }, `deleted the Discord announcement **${clean(old.body.title || old.body.text, 80)}**`, `Was in <#${old.channel}>`), "posts");
      return ok();
    }
    const said = ask.post && typeof ask.post === "object" ? ask.post : {}, body = written(said, old ? old.body : {}), sent = !!old && old.state === 2, called = clean(body.title || body.text, 80);
    body.kind = Object.hasOwn(SAYS, String(said.kind)) ? said.kind : body.kind || "news";
    if (!sent) Object.assign(body, { menu: said.menu === true, ping: /^(here|everyone|\d{5,25})$/.test(String(said.ping)) ? said.ping : "", share: said.share === true });
    delete body.why;
    delete body.check;
    const row = old || newPost(bot, "app", {}), channel = sent ? row.channel : /^\d{5,25}$/.test(String(ask.channel)) ? ask.channel : "";
    if (!channel) throw trouble("Pick a channel first.");
    const wait = ask.time ? readTime(words(ask.time)) : 0;
    if (!sent && ask.time && !wait) throw trouble("Type how long from now, like 30m, 3h or 2d.");
    if (!sent && wait) {
      const next = await keepPost(db, { ...row, state: 1, at: now + wait, channel, body });
      tell(postEntry(bot, next, `set the Discord announcement **${called}** for <t:${next.at}:f>`, `Goes to <#${next.channel}>`), "posts");
      return ok({ post: shape(next) });
    }
    const next = await publish(db, bot, secret, { ...row, ...(sent ? {} : { state: 0 }), channel, body });
    tell(postEntry(bot, next, sent ? `changed the Discord announcement **${called}**` : `posted the Discord announcement **${called}** in <#${channel}>`), "posts");
    return ok({ post: shape(next), quiet: !sent && !!body.ping && !(await quietly(async () => mayPing(await unseal(bot.rows.token, secret), bot.place.guild, channel, body.ping), true)) });
  }
  return answer({ ok: false, message: "Unknown request." }, 400);
}

async function hear(request, env, ctx, secret) {
  const raw = await request.text();
  const sign = request.headers.get("X-Signature-Ed25519") || "", stamp = request.headers.get("X-Signature-Timestamp") || "";
  const refuse = () => new Response("bad signature", { status: 401 });
  if (raw.length > 200000 || !/^[0-9a-f]{128}$/i.test(sign) || !/^\d{1,16}$/.test(stamp) || Math.abs(Date.now() / 1000 - Number(stamp)) > 600) return refuse();
  await prepare(env.DB);
  const bot = await loadBot(env.DB);
  if (!bot.app) return refuse();
  const unhex = (text) => Uint8Array.from(text.match(/../g), (pair) => parseInt(pair, 16));
  const key = await crypto.subtle.importKey("raw", unhex(bot.app.verify), { name: "Ed25519" }, false, ["verify"]);
  if (!(await crypto.subtle.verify("Ed25519", key, unhex(sign), bytes.encode(stamp + raw)))) return refuse();

  const ask = JSON.parse(raw);
  if (ask.type === 1) return Response.json({ type: 1 });
  const back = await reply(ask, { request, db: env.DB, bot, secret, ctx });
  return Response.json(await stamped({ ...back, data: signed(back.data) }));
}

async function reply(ask, more) {
  try {
    return await respond(ask, more);
  } catch (problem) {
    if (!problem.say) console.error(problem);
    return ask.type === 4 ? { type: 8, data: { choices: [] } } : { type: 4, data: sorry(problem.say) };
  }
}

async function respond(ask, { request, db, bot, secret, ctx }) {
  const draw = drawing(bot);
  const say = (data) => ({ type: 4, data });
  const member = ask.member;
  const here = !!member && !!bot.place && ask.guild_id === bot.place.guild, open = here && (ask.type === 2 ? ask.data.name === "redeem" : (ask.type === 3 || ask.type === 5) && GUESTS.includes(String(ask.data.custom_id).split("|")[0]));
  const allowed = here && ((BigInt(member.permissions || "0") & 8n) !== 0n || (member.roles || []).some((role) => bot.place.roles.includes(role)));
  const chief = !!member && (BigInt(member.permissions || "0") & 8n) !== 0n, pings = !!member && (BigInt(member.permissions || "0") & 131080n) !== 0n;
  if (!allowed && !open) return ask.type === 4 ? ({ type: 8, data: { choices: [] } }) : say(draw.bad("Only this server's script staff can use this."));

  const data = ask.data, values = {};
  let name, service = "nyx", key2 = "", apart = false, visitor_ = open, file = null;
  if (ask.type === 2 || ask.type === 4) {
    let options = data.options || [];
    name = data.name;
    if (name === "key") {
      name = { make: "make", find: "find", list: "keys" }[options[0].name];
      options = options[0].options || [];
    }
    if (name === "server") {
      const { name: sub, options: typed = [] } = options[0] || {}, get = (what) => (typed.find((o) => o.name === what) || {}).value;
      key2 = sub === "picture" ? "picture:" + get("where") : "go:home";
      if (sub === "picture") values.picture = ((data.resolved || {}).attachments || {})[get("file")];
      options = [];
    }
    if (name === "redeem") [name, key2] = ["club", "redeem"];
    // new and menu are their names from before 2.58
    if (name === "announce" && options[0] && ["game", "menu"].includes(options[0].name)) {
      const typed = Object.fromEntries((options[0].options || []).map((o) => [o.name, o.value]));
      if (bot.look.game.who === "admins" && !chief) return say(draw.bad("Only admins of this Discord server can send in-game announcements."));
      return noteForm(null, typed.time === undefined && typed.pinned === undefined ? "" : `${Object.hasOwn(NOTE_SHOWS, typed.time) ? typed.time : ""}:${typed.pinned === undefined ? "" : typed.pinned ? "yes" : "no"}`, bot.look.game);
    }
    if (name === "giveaway") {
      if (options[0] && options[0].name === "new") return giftForm(null);
      [name, key2, options] = ["gift", "list", []];
    }
    if (name === "errors") [name, key2] = ["err", "list"];
    if (name === "script") {
      const [{ name: sub, options: typed = [] } = {}] = options;
      [name, key2, options] = ["run", sub === "upload" ? "upload" : "list", typed];
      file = ((data.resolved || {}).attachments || {})[(typed.find((o) => o.name === "file") || {}).value] || null;
    }
    if (name === "switch") [name, key2, options] = ["sw", options[0].name, options[0].options || []];
    if (name === "announce" && options[0] && ["discord", "new"].includes(options[0].name)) {
      const typed = Object.fromEntries((options[0].options || []).map((o) => [o.name, String(o.value)]));
      if (bot.look.say.who === "admins" && !chief) return say(draw.bad("Only admins of this Discord server can post announcements."));
      return postForm(null, `new:${typed.kind || ""}:${typed.channel || ""}`);
    }
    for (const o of options) values[o.name] = String(o.value);
    if (file) values.file = file;
    if (values.for) values.whom = (((data.resolved || {}).users || {})[values.for] || {}).username || "";
    if (ask.type === 4) {
      const typed = options.find((o) => o.focused);
      return { type: 8, data: { choices: await suggest({ db, request, bot, secret }, name === "sw" ? "sw:" + key2 : name, typed ? String(typed.value) : "") } };
    }
    service = values.service || (["make", "find", "keys", "online", "bans", "unban"].includes(name) ? "all" : "nyx");
  } else {
    const parts = String(data.custom_id).split("|");
    [name, service = "nyx"] = parts;
    key2 = parts.slice(2).join("|");
    if (ask.type === 5) for (const part of data.components) if (part.component) values[part.component.custom_id] = part.component.value || (part.component.values || [])[0] || "";
    if (ask.type === 3 && data.values) {
      values.list = data.values;
      values.resolved = data.resolved;
      if (name === "service") [name, service] = ["about", data.values[0]];
      else if (name === "kind") [name, key2] = ["keys", data.values[0] + ":0"];
      else if (name === "unban") values.who = data.values[0];
      else values.pick = data.values[0];
    }
    if (open) {
      if (name === "tk" && key2.startsWith("keys:")) {
        if (!allowed) return say(draw.bad("Your role can't see keys. An admin can change that under /settings, Channels and staff."));
        const row = await oneTicket(db, key2.slice(5));
        [name, service, key2, apart, visitor_] = ["find", "all", "", true, false];
        values.key = row.user;
      } else if (ask.type === 3) {
        const first = await guestForm({ db, bot }, name, key2, values, member);
        if (first) return first;
      }
    }
    if (ask.type === 3 && !open) {
      if (name === "srv" && key2.startsWith("form:")) return chief ? builderForm(bot, key2.slice(5), (values.list || [])[0]) || say(draw.bad("That's as many as fit.")) : say(draw.bad(TO_BUILD));
      if (name === "post" && key2.startsWith("form:")) {
        const id = key2.slice(5), row = id === "new" ? null : await onePost(db, id).catch(() => undefined);
        return row === undefined ? say(draw.bad("This announcement is gone.")) : postForm(row);
      }
      if (name === "post" && key2.startsWith("when:")) return form("post|nyx|later:" + key2.slice(5), "Post it later", [{ id: "time", label: "How long from now", about: "30m, 3h, 2d or 1w", must: true, most: 40, start: "1h" }]);
      if (["mn", "sw", "gift", "run"].includes(name) && /^form(:|$)/.test(key2)) return formOf(db, name, key2.slice(5), bot);
      if (name === "set" && key2.startsWith("form:")) return chief ? settingsForm(bot, key2.slice(5)) : say(draw.bad(ONLY_ADMINS));
      if (name === "new") return form(`make|${service}`, "New key", [...(await whereTo(db, bot, service)), { ...TIME_FIELD, start: bot.look.filled.time }, { id: "count", label: "How many", start: bot.look.filled.count, must: true, most: 2 }, { id: "note", label: "Note", about: "Only staff see it", most: 60, start: bot.look.filled.note }]);
      if (name === "find") return form(`find|${service}`, "Find a key", [{ id: "key", label: service === "nyx" ? "Key, note or Roblox user ID" : "Key, note, or who uses it", ...(service === "nyx" ? {} : { about: "A Roblox name, Discord ID or HWID works too" }), must: true, most: 200 }]);
      if (name === "more") return form(`more|${service}|${key2}`, "Change time", [{ id: "way", label: "What to do", pick: [{ value: "more", label: "Add time", default: true }, { value: "less", label: "Take time away" }] }, { ...TIME_FIELD, label: "How much", about: "20m, 3h, 10d, 2w, 20mo or 1y", start: "7d" }]);
      if (name === "edit") return form(`edit|${service}|${key2}`, "Change this key", [{ id: "note", label: "Note", most: 100 }, { id: "devices", label: "Devices", about: "How many it works on, 1 to 100", most: 3 }, { id: "sessions", label: "At the same time", about: "How many can use it at once. 0 is no limit", most: 4 }, { id: "discord", label: "Discord ID of who has it", most: 24 }].map((f) => ({ ...f, hint: "Empty stays the way it is" })));
      if (name === "ban" || name === "bankey") return form(name === "ban" ? "ban" : `bankey|${service}|${key2}`, name === "ban" ? "Block someone" : "Ban it on " + (SERVICES[service] || SERVICES.nyx).name, [...(name === "ban" ? [{ id: "who", label: "Who", about: "Roblox name, user ID, Nyx ID, or a HWID from another service", must: true, most: 128, start: key2 }] : []), { ...TIME_FIELD, must: false, hint: "permanent" }, { id: "reason", label: "Reason", about: "They see this", most: 200, long: true }]);
    }
  }

  // a button below a message that everyone sees, like in the staff log, gets its own answer instead of changing that message
  const shared = !!ask.message && Number.isInteger(ask.message.flags) && (ask.message.flags & 64) === 0;
  const old = (ask.type === 3 || (ask.type === 5 && !!ask.message)) && !shared && !apart;
  const waiting = [], later = (work) => waiting.push(work);
  const put = ({ flags, ...rest }) => discord(null, "PATCH", `/webhooks/${ask.application_id}/${ask.token}/messages/@original`, { ...rest, flags: flags & 32768 });
  // the answer itself may still be on its way, so it's tried again
  const show = async (card) => {
    const first = await put(card).catch(() => null);
    if (first && first.status !== 404) return first;
    await new Promise((done) => setTimeout(done, 1500));
    return put(card);
  };
  const work = (visitor_ ? guest({ db, bot, secret, later }, member, name, key2, values) : act({ db, request, bot, secret, me: (member.user || {}).id, chief, pings, draw, later, show }, name, service, values, { key: key2 })).catch((problem) => {
    if (!problem.say) console.error(problem);
    return draw.bad(problem.say || "Something went wrong. Try again in a moment.");
  });
  const finish = async (body) => {
    for (const one of waiting) await one().catch((problem) => console.error(problem));
    return body;
  };
  const after = ctx && ctx.waitUntil ? (promise) => ctx.waitUntil(promise) : () => {};
  let timer;
  const slow = new Promise((done) => { timer = setTimeout(done, 1500, null); });
  const body = await Promise.race([work, slow]);
  clearTimeout(timer);
  if (body) {
    after(finish());
    if (wanted.size > 0 && ctx) after(quietly(async () => stock(db, bot, await unseal(bot.rows.token, secret), 5)));
    return { type: old ? 7 : 4, data: body };
  }
  after(work.then(async (late) => {
    await quietly(() => show(late));
    await finish();
    if (wanted.size > 0) await quietly(async () => stock(db, bot, await unseal(bot.rows.token, secret), 5));
  }).catch((problem) => console.error(problem)));
  return old ? { type: 6 } : { type: 5, data: { flags: 64 } };
}

async function whereTo(db, bot, service) {
  const main = mainOf(bot), always = alwaysOn(bot);
  let from = service !== "all" ? [service] : always ? [always] : (bot.look.main === "ask" ? asked(bot) : makers(bot)).sort((a, b) => (a === main ? -1 : b === main ? 1 : 0));
  if (always && service === "all" && spotOf(bot, always)) return [];
  if (from.length > 1 && main !== "nyx" && bot.look.main !== "ask" && !(await db.prepare("SELECT 1 AS n FROM keys LIMIT 1").first())) from = from.filter((id) => id !== "nyx");
  const lists = from.map((id) => {
    const places = (bot.plugs[id] && bot.plugs[id].places) || [], called = SERVICES[id].name;
    return places.length > 0 ? places.map((p) => ({ label: from.length > 1 ? `${called}: ${p.name}` : p.name, value: `${id}:${p.id}`, ...(p.about ? { description: p.about } : {}) })) : [{ label: called, value: `${id}:` }];
  });
  while (lists.flat().length > 25) lists.reduce((a, b) => (b.length > a.length ? b : a)).pop();
  const options = lists.flat(), first = options.find((o) => o.value === `${from[0]}:${spotOf(bot, from[0])}`) || options[0];
  return options.length > 1 ? [{ id: "where", label: from.length > 1 ? "Where" : `${SERVICES[from[0]].name} provider`, pick: options.map((o) => ({ ...o, default: o === first })) }] : [];
}

async function isOpen(token, guild, channel) {
  const [roles, channels] = await Promise.all([discord(token, "GET", `/guilds/${guild}/roles`), discord(token, "GET", `/guilds/${guild}/channels`)]);
  const everyone = roles.ok && roles.data.find((r) => r.id === guild), here = channels.ok && channels.data.find((c) => c.id === channel);
  if (!everyone || !here) return true;
  const rule = (here.permission_overwrites || []).find((o) => o.id === guild) || {};
  return (((BigInt(everyone.permissions || "0") & ~BigInt(rule.deny || "0")) | BigInt(rule.allow || "0")) & 1024n) !== 0n;
}

async function sendCommands(bot, token) {
  if (!bot.place) return;
  const back = await discord(token, "PUT", `/applications/${bot.app.id}/guilds/${bot.place.guild}/commands`, commands(bot));
  if (back.status === 403) throw trouble("The bot isn't in that Discord server yet. Add it with the link first.");
  if (!back.ok) throw trouble("Discord didn't take the commands: " + ((back.data && back.data.message) || back.status));
}

async function botAdmin(request, db, ask, secret) {
  const bot = await loadBot(db);
  const no = (message, more = {}) => answer({ ok: false, message, ...more }, 400);
  const token = async () => {
    if (!bot.app) throw trouble("Connect a bot first.");
    return unseal(bot.rows.token, secret);
  };

  if (ask.do === "bot") {
    const back = {
      ok: true, app: bot.app && { id: bot.app.id, name: bot.app.name }, place: bot.place, hub: !!bot.rows.gittoken, news: NEWS, quick: QUICK, emojis: Object.keys(bot.emojis).length, spots: Object.keys(EMOJIS),
      services: Object.entries(SERVICES).filter(([id, s]) => s.fields && (!s.old || bot.plugs[id])).map(([id, s]) => ({ id, name: s.name, fields: s.fields, on: !!bot.plugs[id], says: bot.plugs[id] ? bot.plugs[id].says : "" })), guilds: [], roles: [], channels: [],
    };
    if (!bot.app) return answer(back);
    if (gate && gate.problem) back.warn = gate.problem;
    try {
      const t = await token(), guild = typeof ask.guild === "string" && /^\d+$/.test(ask.guild) ? ask.guild : bot.place && bot.place.guild;
      const [guilds, roles, channels] = await Promise.all([discord(t, "GET", "/users/@me/guilds"), guild ? discord(t, "GET", `/guilds/${guild}/roles`) : null, guild ? discord(t, "GET", `/guilds/${guild}/channels`) : null]);
      if (guilds.status === 401) back.warn = "Discord doesn't accept this bot token anymore. Disconnect the bot and put in the new token.";
      if (guilds.ok) back.guilds = guilds.data.map((g) => ({ id: g.id, name: g.name }));
      if (roles && roles.ok) back.roles = roles.data.filter((r) => r.id !== guild && !r.managed).sort((a, b) => b.position - a.position).map((r) => ({ id: r.id, name: r.name }));
      if (channels && channels.ok) back.channels = channels.data.filter((c) => c.type === 0 || c.type === 5).sort((a, b) => a.position - b.position).map((c) => ({ id: c.id, name: c.name, ...(c.type === 5 ? { news: true } : {}) }));
    } catch (problem) {
      if (!problem.say) throw problem;
      back.warn = problem.say;
    }
    return answer(back);
  }

  if (ask.do === "sums") {
    const { back, missing } = await sums(db, request, bot, secret);
    const says = (s) => [s.used !== null ? `${big(s.used)} keys in use, ${big(s.keys)} in all` : s.keys !== null && `${big(s.keys)} ${s.keys === 1 ? "key" : "keys"}`, s.online !== null && `${big(s.online)} online now`, s.starts > 0 && `${big(s.starts)} starts`].filter(Boolean).join(", ") || "Connected";
    return answer({ ok: true, sums: [...Object.entries(back).map(([id, s]) => ({ name: SERVICES[id].name, keys: s.keys, says: says(s) })), ...missing.map((m) => ({ name: SERVICES[m.id].name, keys: null, bad: true, says: m.say }))] });
  }

  if (ask.do === "bot-on") {
    if (!proper()) return no(CHANGED);
    const typed = typeof ask.token === "string" ? ask.token.trim().replace(/^Bot\s+/i, "") : "";
    if (!/^[\w-]{18,40}\.[\w-]{4,12}\.[\w-]{20,80}$/.test(typed)) return no("That isn't a bot token. On Discord's page for your bot, open Bot, then press Reset Token and copy it.");
    const { origin } = new URL(request.url);
    const { status, data } = await discord(typed, "GET", "/applications/@me");
    if (status === 401) return no("Discord doesn't accept this token. Press Reset Token on its page and copy the new one.");
    if (!data || !/^[0-9a-f]{64}$/i.test(data.verify_key || "")) return no("Discord didn't answer the way it should. Try again in a moment.");
    const here = gate ? "" : origin + "/discord", before = data.interactions_endpoint_url;
    if (before && before !== here && ask.sure !== true) return no("This bot already answers somewhere else.", { sure: "This bot already answers at " + before.slice(0, 150) + ". It will stop working there. Use it here anyway?" });
    await saveBot(db, "app", { id: data.id, name: data.name, verify: data.verify_key });
    await saveBot(db, "token", await seal(typed, secret));
    // when this doesn't work out, the bot from before goes on
    const undo = async () => {
      for (const name of ["app", "token"]) {
        if (bot.rows[name]) await saveBot(db, name, bot.rows[name]);
        else await db.prepare("DELETE FROM bot WHERE name = ?").bind(name).run();
      }
    };
    let set = { ok: true };
    if ((before || "") !== here) {
      try {
        set = await discord(typed, "PATCH", "/applications/@me", { interactions_endpoint_url: here });
      } catch (problem) {
        await undo();
        throw problem;
      }
    }
    if (set.ok && bot.app && bot.app.id !== data.id) await db.prepare("DELETE FROM bot WHERE name IN ('place', 'emojis', 'logo', 'shelf', 'wish', 'about', 'commands', 'tick', 'soon')").run();
    if (!set.ok) {
      await undo();
      if (gate) return no("Discord didn't take that. Try again in a moment.");
      return no("Discord couldn't reach this server at " + here + ". The address has to start with https:// and be open to everyone.");
    }
    try {
      await addLogo(db, { app: data, logo: {} }, typed, true);
      await describe(db, typed);
    } catch (problem) {
      console.error(problem.say || problem);
    }
    if (gate) gate.restart();
    return answer({ ok: true });
  }

  if (ask.do === "bot-set") {
    const t = await token();
    await addLogo(db, bot, t).catch((problem) => console.error(problem.say || problem));
    const ids = (list) => (Array.isArray(list) ? list.filter((id) => typeof id === "string" && /^\d{5,25}$/.test(id)).slice(0, 25) : []);
    const [guild] = ids([ask.guild]);
    if (!guild) return no("Pick your Discord server first.");
    const old = bot.place && bot.place.guild !== guild ? bot.place.guild : null;
    const tells = Array.isArray(ask.tells) ? ask.tells.filter((k) => Object.hasOwn(NEWS, k)) : [];
    const was = bot.place;
    bot.place = { guild, roles: ids(ask.roles), log: ids([ask.log])[0] || null, stats: ids([ask.stats])[0] || null, report: ask.report === true, feed: tells.length > 0 ? ids([ask.feed])[0] || null : null, errors: ids([ask.errors === undefined && was && was.guild === guild ? was.errors : ask.errors])[0] || null, tells, feedOpen: false };
    if (bot.place.feed) bot.place.feedOpen = await isOpen(t, guild, bot.place.feed);
    if (Number.isInteger(ask.color) && ask.color >= 0 && ask.color <= 0xffffff && !bot.rows.look) {
      bot.look = { ...bot.look, color: ask.color };
      await saveBot(db, "look", { color: ask.color });
    }
    if (ask.quiet !== true || (was.roles.length > 0) !== (bot.place.roles.length > 0)) await sendCommands(bot, t);
    await saveBot(db, "place", bot.place);
    if (old) await discord(t, "PUT", `/applications/${bot.app.id}/guilds/${old}/commands`, []);
    rules = null;
    const warn = [], soon = ask.soon === true, draw = drawing(bot), newly = (spot) => bot.place[spot] && !(was && was[spot] === bot.place[spot]);
    if (soon) await saveBot(db, "soon", "1");
    const hello = async (channel, name, title, words) => {
      const { ok } = await discord(t, "POST", `/channels/${channel}/messages`, { ...draw.card("rocket", title, [words], [], GREEN), flags: 32768 });
      if (!ok) warn.push(name);
    };
    if (newly("log")) await hello(bot.place.log, "staff log", soon ? "The bot is set up" : "The bot is ready", soon ? "It answers as soon as its server is running. You'll see a message here when that happens." : "Staff can type **/panel**. What they change is written down here.");
    if (newly("feed")) await hello(bot.place.feed, "activity channel", "Activity shows up here", "What people do with your script, a few seconds after it happens.");
    if (bot.place.stats) {
      const back = await pulse(db, secret, true);
      if (back && !back.ok) warn.push("stats channel");
    }
    const says = warn.length > 0 ? `Saved, but the bot can't write in the ${warn.join(", ").replace(/, ([^,]*)$/, " and the $1")}. In Discord, open the channel's settings, then Permissions, and add the bot.` : bot.place.feedOpen ? "Saved. Everyone can see your activity channel, so the bot leaves out player names there. Make it private to see them." : undefined;
    return answer({ ok: true, warn: says });
  }

  if (ask.do === "bot-off") {
    if (bot.app) {
      try {
        const t = await token();
        if (bot.place) await discord(t, "PUT", `/applications/${bot.app.id}/guilds/${bot.place.guild}/commands`, []);
        await discord(t, "PATCH", "/applications/@me", { interactions_endpoint_url: "" });
      } catch (problem) {
        if (!problem.say) throw problem;
      }
    }
    await db.prepare("DELETE FROM bot WHERE name NOT IN ('plugs', 'look', 'build', 'built', 'tickets', 'faces', 'errors', 'club', 'menu', 'share')").run();
    rules = null;
    if (gate) gate.restart();
    return answer({ ok: true });
  }

  if (ask.do === "plug" || ask.do === "unplug") {
    const service = Object.hasOwn(SERVICES, String(ask.id)) ? SERVICES[ask.id] : null;
    if (!service || !service.fields) return no("Unknown request.");
    if (ask.do === "unplug") delete bot.plugs[ask.id];
    else {
      const plug = {};
      for (const f of service.fields) plug[f.id] = typeof ask[f.id] === "string" ? ask[f.id].trim().slice(0, 500) : "";
      if (plug.token === "") return no(`Put in your ${service.name} ${service.fields.find((f) => f.id === "token").label}.`);
      const { says, can, places, ...more } = await service.open({ db, request, plug }).test();
      bot.plugs[ask.id] = { says, can, places, sealed: await seal(JSON.stringify({ ...plug, ...more }), secret) };
    }
    await saveBot(db, "plugs", bot.plugs);
    if (bot.app && bot.place) await sendCommands(bot, await token());
    return answer({ ok: true });
  }

  if (ask.do === "emoji") {
    const name = typeof ask.name === "string" ? ask.name.replace(/\.\w+$/, "").replace(/[^\w]+/g, "_").replace(/^_+|_+$/g, "").slice(0, 32) : "";
    const spot = spotFor(name);
    if (!spot) return answer({ ok: true, unused: true });
    const kind = /^data:image\/(gif|png|webp|jpeg);base64,[A-Za-z0-9+/]+=*$/.exec(typeof ask.image === "string" ? ask.image : "");
    if (!kind) return no(`${name} isn't a picture Discord takes. Use GIF, WebP or PNG.`);
    const t = await token(), path = `/applications/${bot.app.id}/emojis`, called = "nyx_" + spot;
    const { data: now } = await discord(t, "GET", path);
    for (const e of (now && now.items) || []) if (e.name === called) await discord(t, "DELETE", `${path}/${e.id}`);
    const made = await discord(t, "POST", path, { name: called, image: ask.image });
    if (!made.ok) return no(`Discord didn't take ${name}: ` + ((made.data && made.data.message) || made.status));
    bot.emojis[spot] = { id: made.data.id, name: made.data.name, animated: made.data.animated === true };
    await saveBot(db, "emojis", bot.emojis);
    return answer({ ok: true, spot });
  }
  return no("Unknown request.");
}

export default {
  status: "\u2728 Created by Nyx",
  version: VERSION,
  moves: MOVES,
  rekey,
  reads: (text, secret) => unseal(text, secret).then(() => true, () => false),
  async stash(db, { rows, app, token, place, pictures = [], hub = "" }, secret) {
    await prepare(db);
    for (const row of pictures) await db.prepare("INSERT OR IGNORE INTO pictures (name, type, data) VALUES (?, ?, ?)").bind(...row).run();
    for (const [name, value] of rows) if (CARRY.includes(name) && typeof value === "string" && (app || ["look", "bans", "base", "build", "built", "tickets", "faces", "git", "gitseen", "errors", "club", "menu", "share", "renew", "zone"].includes(name))) await saveBot(db, name, value);
    if (hub) await saveBot(db, "gittoken", await seal(hub, secret));
    if (!app || !token) return;
    await saveBot(db, "app", app);
    await saveBot(db, "token", await seal(token, secret));
    if (!rows.some(([name]) => name === "emojis")) {
      const { data } = await discord(token, "GET", `/applications/${app.id}/emojis`).catch(() => ({}));
      const own = ((data && data.items) || []).filter((e) => e.name.startsWith("nyx_") && Object.hasOwn(EMOJIS, e.name.slice(4)));
      await saveBot(db, "emojis", Object.fromEntries(own.map((e) => [e.name.slice(4), { id: e.id, name: e.name, animated: e.animated === true }])));
    }
    if (place) await saveBot(db, "place", { ...place, feedOpen: typeof place.feedOpen === "boolean" ? place.feedOpen : !!place.feed && (await isOpen(token, place.guild, place.feed).catch(() => true)) });
  },
  // the pictures in another color, for the app's preview
  tint: tinted,
  plain: (back) => ({ ...back, data: bare(back.data) }),
  sorry: () => ({ type: 4, data: sorry() }),
  host(own) {
    gate = own;
    ICONS_PER_DAY *= 20;
    ONLINE_PER_DAY *= 20;
    CHECKS_PER_DAY *= 20;
    LIVE_PER_DAY *= 100;
    BUSY_DAY *= 100;
  },
  async token(env) {
    await prepare(env.DB);
    const bot = await loadBot(env.DB);
    return bot.app ? unseal(bot.rows.token, env.ADMIN_PASSWORD) : null;
  },
  async renews(env) {
    await prepare(env.DB);
    const row = await env.DB.prepare("SELECT value FROM bot WHERE name = 'renew'").first();
    return parse(row && row.value, {}).auto === true;
  },
  async woke(env, news, grown) {
    await prepare(env.DB);
    const bot = await loadBot(env.DB);
    if (!bot.app || !bot.place) return;
    const tell = (...card) => quietly(async () => bot.place.log && (await discord(await unseal(bot.rows.token, env.ADMIN_PASSWORD), "POST", `/channels/${bot.place.log}/messages`, { ...drawing(bot).card(...card), flags: 32768 })));
    if (bot.rows.soon) {
      await env.DB.prepare("DELETE FROM bot WHERE name = 'soon'").run();
      await tell("rocket", "The bot is running", ["Staff can type **/panel** now. What they change is written down here."], [], GREEN);
    }
    if (news) await tell("warn", "The server had a problem", [news]);
    if (grown) await tell("rocket", `Updated to version ${grown.to}`, [`It was version ${grown.from} before. Your keys, players and settings are all still here.`], [], GREEN);
    if (bot.place.stats) await pulse(env.DB, env.ADMIN_PASSWORD, true);
  },
  async press(ask, env, ctx) {
    const bot = await quietly(() => loadBot(env.DB), null);
    if (bot && !bot.app) return null;
    const back = bot ? await reply(ask, { request: new Request("http://localhost/discord"), db: env.DB, bot, secret: env.ADMIN_PASSWORD, ctx }) : ask.type === 4 ? { type: 8, data: { choices: [] } } : { type: 4, data: sorry() };
    return stamped({ ...back, data: signed(back.data) });
  },
  // if the live connection has to tell who joins a call
  async hears(env) {
    await prepare(env.DB);
    return hears(await loadBot(env.DB));
  },
  async joined(env, who) {
    await waits(env.DB, env.ADMIN_PASSWORD, who).catch((problem) => console.error(problem.say || problem));
  },
  async minute(env) {
    await prepare(env.DB);
    for (const work of [due, (db, secret) => deliver(db, secret, 30), tend, carryOn, lookGit, lookRuns, tellErrors, endGifts, countGifts, clubCheck]) await work(env.DB, env.ADMIN_PASSWORD).catch((problem) => console.error(problem.say || problem));
  },
  async scheduled(event, env) {
    if (!env.DB || typeof env.ADMIN_PASSWORD !== "string" || env.ADMIN_PASSWORD.length < 12) return;
    await prepare(env.DB);
    for (const work of [credits, mend, due, deliver, pulse, ...(gate ? [] : [tend, carryOn, tellErrors, endGifts, countGifts, clubCheck]), lookGit, lookRuns]) await work(env.DB, env.ADMIN_PASSWORD).catch((problem) => console.error(problem.say || problem));
  },
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const path = url.pathname;
    const secret = typeof env.ADMIN_PASSWORD === "string" ? env.ADMIN_PASSWORD : "";
    if (request.method === "GET" && /^\/(key|get(\/[a-z]+)?|done\/[a-z]+)$/.test(path)) {
      try {
        if (await tooFast(request, env.ICON_LIMIT, ICONS_PER_MINUTE, "/get")) return again("Too many tries", "Wait a minute and try again.", "", 429);
        if (!env.DB) return noDatabase();
        await prepare(env.DB);
        const back = await earn(request, env.DB, url);
        behind(env.DB, ctx, secret);
        return back;
      } catch (problem) {
        console.error(problem);
        return again("That didn't work", "Something went wrong on the way to your key. Please try again in a moment.", Object.hasOwn(ADS, path.split("/")[2] || "") ? path.split("/")[2] : "", 503);
      }
    }
    const run = request.method === "GET" || request.method === "HEAD" ? RUN_SPOT.exec(path) : null;
    if (run) return env.DB ? serveRun(request, env, ctx, secret, run) : noDatabase();
    if (request.method !== "POST") {
      if (path !== "/") return card("Nyx server", "<h1>Nothing here</h1><p>This page doesn't exist. Check the address.</p>", 404);
      if (!env.DB) return noDatabase();
      return secret.length < 12 ? noPassword(request) : home(request);
    }

    if (path === "/discord" && env.DB) {
      try {
        return await hear(request, env, ctx, secret);
      } catch (problem) {
        console.error(problem);
        return new Response("problem", { status: 500 });
      }
    }

    const icons = path === "/";
    const no = (message, status) => answer(icons ? { error: message } : { ok: false, message }, status);
    if (!icons && path !== "/check" && path !== "/player" && path !== "/trial" && path !== "/version" && path !== "/time" && path !== "/live" && path !== "/reason" && path !== "/config" && path !== "/admin") return no("Nothing here.", 404);

    try {
      const fast = icons || path === "/admin" || path === "/live" ? await tooFast(request, env.ICON_LIMIT, ICONS_PER_MINUTE, path) : await tooFast(request, env.LIMIT, TRIES_PER_MINUTE, path);
      if (fast) return no("Too many tries. Wait a minute and try again.", 429);
      if (!env.DB) return no("The server isn't set up yet. Open its address in a browser to see what's missing.", 500);

      const raw = await request.text();
      if (raw.length > (path === "/admin" ? 400000 : path === "/player" ? 8000 : path === "/config" ? 100000 : 2000)) return no("That's too long.", 413);
      let ask = null;
      try {
        ask = JSON.parse(raw);
      } catch {}
      if (!ask || typeof ask !== "object") return no("Bad request.", 400);

      if (path === "/admin") {
        if (secret.length < 12) return no("Set ADMIN_PASSWORD first.", 500);
        const wait = hasToWait(request), after = (work) => (ctx && ctx.waitUntil ? ctx.waitUntil(quietly(work)) : void quietly(work));
        if (wait > 0) return answer({ ok: false, wait, message: `Too many wrong passwords. Wait ${wait < 90 ? wait + " seconds" : Math.ceil(wait / 60) + " minutes"} and try again.` }, 429);
        if (typeof ask.password !== "string" || !(await same(ask.password, secret))) {
          if (await guessed(request, typeof ask.password === "string" ? ask.password.slice(0, 300) : "")) after(() => tellGuesses(request, env.DB, secret));
          return no("Wrong password.", 401);
        }
        await prepare(env.DB);
        after(() => signedIn(request, env.DB, secret));
        if (gate && gate.address && ask.do !== "address" && request.headers.get("Nyx-Door")) after(() => newAddress(request, env.DB, secret, false));
      }
      await prepare(env.DB);
      if (icons) return await share(env.DB, ask);
      if (path === "/admin") return await manage(request, env.DB, ask, secret, ctx && ctx.waitUntil ? (work) => ctx.waitUntil(quietly(work)) : null);
      if (path === "/version") {
        const old = await outdated(env.DB, ask.version);
        return answer({ ok: true, old: !!old, ...(old || {}) });
      }
      if (path === "/config") return await config(env.DB, ask);
      if (path === "/time") return await clock(request, env.DB, ask, secret);
      if (path === "/live") return await live(request, env.DB, ask, secret);
      if (path === "/reason") return await whyBanned(request, env.DB, ask, secret);
      const back = await (path === "/player" ? visit : path === "/trial" ? trial : check)(env.DB, ask, () => hasRoom(request));
      behind(env.DB, ctx, secret);
      return back;
    } catch (problem) {
      if (problem.say) return no(problem.say, 400);
      console.error(problem);
      return no("The server has a problem. Try again later.", 503);
    }
  },
};
