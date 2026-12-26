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
const MOST_KEYS = 25;
const SHAPE = 39;
const ALONE = "Nobody has started this version or a newer one in the last 7 days. Put it in your newest script first, like Version = \"1.5\", or your script stops for everyone.";
const VERSION = "2.46.0";
const MOVES = {
  keys: ["hash", "hint", "note", "days", "made", "account", "until", "off", "lasts", "ad"],
  devices: ["hash", "id"],
  players: ["user", "name", "device", "id", "key", "first", "last", "runs", "refused", "app", "kind", "game", "pass", "seen", "job", "ver"],
  blocks: ["what", "name", "reason", "made", "until", "hit"],
  trials: ["device", "began", "used", "paid", "keyed"],
  days: ["day", "runs", "people", "fresh", "refused", "keyed", "trials", "blocked", "peak", "minutes"],
  uses: ["day", "what", "n"],
  posts: ["id", "made", "who", "state", "at", "channel", "message", "body"],
  passes: ["hash", "made"],
};
const CARRY = ["look", "place", "bans", "base", "tick", "emojis", "logo", "shelf", "about", "release"];
const STATS_EVERY = 900;
const STATS_DAYS = 400;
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

function page(title, body, status = 200, more = "") {
  const nonce = crypto.randomUUID();
  const html = `<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<meta name="theme-color" content="#100b0e">
<title>${title}</title>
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
      "Content-Security-Policy": `default-src 'none'; style-src 'unsafe-inline'; img-src data: ${LOOKS}; font-src ${LOOKS}; script-src 'nonce-${nonce}'; connect-src 'self' https://raw.githubusercontent.com; base-uri 'none'; form-action 'none'; frame-ancestors 'none'`,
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

function home(request) {
  const show = snippets(request);
  return page("Nyx server", `
<main id="door" class="alone">
<section class="paper">
${nyx("mark")}
<h1>Your server works</h1>
<p>Type your admin password to see your keys, players and bot.</p>
<form id="enter"><label class="all">Password<input id="password" type="password" autocomplete="current-password" required autofocus></label><button class="all">Open</button></form>
<p class="hint">Lost it? On your own host it's in <b>settings.json</b>. On Cloudflare you can set a new one under <b>Variables and Secrets</b>.</p>
${open(request) ? `<p class="hint"><b>This address isn't encrypted.</b> Someone on the same network could read your password. Use an address that starts with https:// if your host has one. ${help("a-safe-address", "How")}</p>` : ""}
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
<a href="#players"><strong id="n-today">0</strong>players in 24 hours</a>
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
</section>
</main>
</div>
<p id="note" class="gone" role="status"></p>
<dialog id="sure" aria-labelledby="sure-text"><p id="sure-text"></p><div class="row"><button id="sure-no" type="button" class="calm">Cancel</button><button id="sure-yes" type="button">Yes</button></div></dialog>
<script>
const $ = (id) => document.getElementById(id);
let password = "", doubt = "", hush = 0;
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
    const res = await fetch("/admin", { method: "POST", body: JSON.stringify({ password, ...body }) });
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
  $("sums").textContent = n.everyone === 0 ? "Nobody yet. Add the lines at the bottom of this page to your script and people show up here." : "Last 24 hours: " + n.today + ". Last 7 days: " + n.week + ", " + n.fresh + " of them new. Last ${KEEP_DAYS} days: " + n.everyone + ".";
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
    return line([k.hint + "...", k.note, k.account || "Not used yet", k.lasts, k.off ? off(k.left) : k.left], buttons);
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
      const body = JSON.stringify({ password, do: "emoji", name: f.name, image: "data:image/" + f.type + ";base64," + btoa(text) });
      let back = null;
      for (let turn = 0; turn < 4 && !back; turn++) {
        const res = await fetch("/admin", { method: "POST", body });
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
      more = back.rows.length === 500;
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
    const rows = Array.isArray(file.tables[table]) ? file.tables[table] : [];
    for (let i = 0; i < rows.length; i += 400) {
      const back = await ask({ do: "load", table, rows: rows.slice(i, i + 400) });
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

async function tooFast(request, limit, most, what) {
  let who = request.headers.get("CF-Connecting-IP") || "unknown";
  if (who.includes(":")) who = who.split(":").slice(0, 4).join(":");
  who = what + " " + who;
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
    db.prepare("CREATE TABLE IF NOT EXISTS bot (name TEXT PRIMARY KEY, value TEXT NOT NULL) WITHOUT ROWID"),
    db.prepare("CREATE TABLE IF NOT EXISTS days (day INTEGER PRIMARY KEY, " + COUNTS.map((c) => c + " INTEGER NOT NULL DEFAULT 0").join(", ") + ")"),
    db.prepare("CREATE TABLE IF NOT EXISTS uses (day INTEGER NOT NULL, what TEXT NOT NULL, n INTEGER NOT NULL, PRIMARY KEY (day, what)) WITHOUT ROWID"),
    db.prepare("CREATE TABLE IF NOT EXISTS news (id INTEGER PRIMARY KEY AUTOINCREMENT, at INTEGER NOT NULL, kind TEXT NOT NULL, user TEXT NOT NULL, text TEXT NOT NULL)"),
    db.prepare("CREATE TABLE IF NOT EXISTS posts (id TEXT PRIMARY KEY, made INTEGER NOT NULL, who TEXT NOT NULL, state INTEGER NOT NULL, at INTEGER NOT NULL, channel TEXT NOT NULL, message TEXT NOT NULL, body TEXT NOT NULL) WITHOUT ROWID"),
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

function remember(db, who, came, key, pass) {
  return who.device ? quietly(() => record(db, who, came, key, pass), shortId(who.device, 0)) : undefined;
}

// the game's own ID of the server somebody is in
const readJob = (job) => (typeof job === "string" && /^[\w-]{8,60}$/.test(job) ? job : "");

function readPass(from) {
  if (!from || typeof from !== "object" || !["trial", "key", "free", "none"].includes(from.kind)) return null;
  const left = Number(from.left), until = from.life === true ? 0 : left > 0 && left < LONGEST * 2 ? Math.floor(Date.now() / 1000 + left) : null;
  return JSON.stringify({ k: from.kind, until, plan: label(from.plan, 40), at: label(from.service, 30) });
}

async function record(db, who, came, key, pass = null) {
  const id = await deviceId(db, who.device);
  const now = Math.floor(Date.now() / 1000);
  const old = await db.prepare("SELECT last, runs, refused FROM players WHERE user = ?").bind(who.user).first();
  const here = came && (!old || old.runs === 0), first = came && (here || old.last < Math.floor(now / DAY) * DAY);
  await db.batch([db.prepare(
    `INSERT INTO players (user, name, device, id, key, first, last, runs, refused, job, ver, pass) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?6, ?7, ?8, NULLIF(?10, ''), ?11, CASE WHEN ?7 = 0 THEN NULL WHEN ?9 IS NOT NULL THEN ?9 WHEN EXISTS (SELECT 1 FROM trials WHERE device = ?3 AND began > 0 AND COALESCE(keyed, 0) = 0) THEN '{"k":"trial"}' END) ON CONFLICT (user) DO UPDATE SET name = excluded.name, device = excluded.device, id = excluded.id, key = COALESCE(excluded.key, players.key), last = excluded.last, runs = players.runs + excluded.runs, refused = players.refused + excluded.refused, job = CASE WHEN ?10 IS NULL THEN players.job ELSE excluded.job END, ver = COALESCE(excluded.ver, CASE WHEN ?10 IS NULL THEN players.ver END), pass = CASE WHEN excluded.runs > 0 THEN excluded.pass ELSE players.pass END`
  ).bind(who.user, who.name, who.device, id, key, now, came ? 1 : 0, came ? 0 : 1, pass, who.job ?? null, who.ver || null), count(db, came ? { runs: 1, people: first ? 1 : 0, fresh: here ? 1 : 0 } : { refused: 1 })]);
  if (came) await note(db, here && (await feed(db)).tells?.includes("new") ? "new" : "start", who.user);
  else if (((old ? old.refused : 0) + 1) % 5 === 0) await note(db, "wrong", who.user, String(old.refused + 1));
  const today = Math.floor(now / DAY);
  if (tidied !== today) {
    tidied = today;
    const turn = await db.prepare("INSERT INTO pace (id, wait) VALUES (2, ?) ON CONFLICT (id) DO UPDATE SET wait = excluded.wait WHERE wait < excluded.wait").bind(today).run();
    if (turn.meta.changes > 0) await db.batch(tidyUp(db, now));
  }
  return id;
}

function tidyUp(db, now) {
  return [
    db.prepare("DELETE FROM players WHERE last < ?").bind(now - KEEP_DAYS * DAY),
    db.prepare("DELETE FROM blocks WHERE until <= ?").bind(now),
    db.prepare("DELETE FROM days WHERE day < ?").bind(Math.floor(now / DAY) - STATS_DAYS),
    db.prepare("DELETE FROM uses WHERE day < ?").bind(Math.floor(now / DAY) - 60),
    db.prepare("DELETE FROM news WHERE at < ?").bind(now - DAY),
    db.prepare("DELETE FROM devices WHERE hash NOT IN (SELECT device FROM players) AND 'd' || hash NOT IN (SELECT what FROM blocks) AND hash NOT IN (SELECT device FROM trials)"),
  ];
}

async function visit(db, ask) {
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
  return answer({ ok: true, id: await remember(db, who, true, null, readPass(ask.access)), ...news });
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

async function check(db, ask) {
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
  return answer({ ...back, id: await remember(db, who, back.ok, back.ok ? key.slice(0, KEY_START.length + 6) : null, back.ok ? JSON.stringify({ k: "key", until: back.until ?? 0, plan: "", at: back.from || "Nyx" }) : null) });
}

// scripts that keep checking a key ask less often when there are many of them; every tenth question is counted, as a part of a person
async function checkPace(db, every) {
  const now = Math.floor(Date.now() / 1000), row = Object.fromEntries((await db.prepare("SELECT id, wait FROM pace WHERE id IN (11, 13)").all()).results.map((r) => [r.id, r.wait]));
  if (Math.random() < 0.1) {
    const part = Math.round(Math.min(1800, Math.max(60, Number(every) || ONLINE_EVERY)) / 1.8);
    await db.prepare("INSERT INTO pace (id, wait) VALUES (11, ?1) ON CONFLICT (id) DO UPDATE SET wait = wait + ?1").bind(part).run();
    if (await claim(db, 12, now, 1800)) {
      const people = (row[11] || 0) / 100;
      await db.batch([db.prepare("INSERT OR REPLACE INTO pace (id, wait) VALUES (13, ?)").bind(Math.round(Math.min(1800, Math.max(60, people * DAY / CHECKS_PER_DAY)))), db.prepare("INSERT OR REPLACE INTO pace (id, wait) VALUES (11, 0)")]);
    }
  }
  return row[13] || 60;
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
    const where = find === "" ? "" : " WHERE user = ?1 OR instr(lower(name), lower(?1)) > 0 OR id = upper(?1) OR key = upper(?1) OR job = lower(?1)";
    const args = find === "" ? [] : [find];
    await db.batch(tidyUp(db, now));
    const [rows, all, sums, stops] = await db.batch([
      db.prepare("SELECT user, name, id, key, first, last, runs, refused, app, kind, game, pass, job, seen, EXISTS (SELECT 1 FROM blocks WHERE what = 'u' || user) AS userOff, EXISTS (SELECT 1 FROM blocks WHERE what = 'd' || device) AS deviceOff FROM players" + where + " ORDER BY last DESC, user LIMIT 200").bind(...args),
      db.prepare("SELECT COUNT(*) AS n FROM players" + where).bind(...args),
      db.prepare("SELECT COUNT(*) AS everyone, COALESCE(SUM(last >= ?1), 0) AS today, COALESCE(SUM(last >= ?2), 0) AS week, COALESCE(SUM(first >= ?2), 0) AS fresh FROM players").bind(now - DAY, now - 7 * DAY),
      db.prepare(`SELECT what, name, reason, made, until FROM blocks ORDER BY ${sorted(ask.sort === "short" || ask.sort === "long" ? "new" : ask.sort, `(until - ${now})`, "0")}, what LIMIT 500`),
    ]);
    return answer({ ok: true, players: rows.results, total: all.results[0].n, sums: sums.results[0], blocks: stops.results.map((k) => ({ ...k, left: k.until === null ? "Permanent" : sayTime(k.until - now) })) });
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
  const sql = ask.do === "unblock" ? "DELETE FROM blocks WHERE what = ?" : "DELETE FROM players WHERE user = ?";
  await db.prepare(sql).bind(ask.id).run();
  return answer({ ok: true });
}

async function trials(db, ask) {
  if (ask.do === "again") {
    if (typeof ask.id !== "string") return answer({ ok: false, message: "Unknown request." }, 400);
    await db.prepare("DELETE FROM trials WHERE device = ?").bind(ask.id).run();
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

async function manage(request, db, ask, secret, later) {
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
      db.prepare(`SELECT hash, hint, note, ${LENGTH} AS lasts, account, until, off FROM keys${where} ORDER BY ${sorted(ask.sort, `(${left})`, LENGTH)}, hash LIMIT 200`).bind(...args),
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
      const from = Number.isInteger(ask.from) && ask.from > 0 ? ask.from : 0;
      const { results } = await db.prepare(`SELECT ${cols.join(", ")} FROM ${ask.table} ORDER BY 1, 2 LIMIT ? OFFSET ?`).bind(Number.isInteger(ask.most) && ask.most > 0 ? Math.min(ask.most, 4000) : 500, from).all();
      return answer({ ok: true, rows: results.map((row) => cols.map((c) => row[c])) });
    }
    const fine = (v) => v === null || typeof v === "string" || Number.isSafeInteger(v);
    if (!Array.isArray(ask.rows) || ask.rows.length > 500 || !ask.rows.every((row) => Array.isArray(row) && row.length <= cols.length && row.length >= Math.max(2, cols.length - 6) && row.every(fine))) return answer({ ok: false, message: "This file isn't from a Nyx server." }, 400);
    const done = await db.prepare(`INSERT OR IGNORE INTO ${ask.table} (${cols.join(", ")}) SELECT ${cols.map((_, i) => `json_extract(value, '$[${i}]')`).join(", ")} FROM json_each(?)`).bind(JSON.stringify(ask.rows)).run();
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
  let out = "";
  for (const b of new Uint8Array(list)) out += String.fromCharCode(b);
  return btoa(out);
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

async function reach(address, options, name) {
  let back;
  try {
    back = await fetch(address, { ...options, signal: AbortSignal.timeout(10000) });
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
function tired(until, shut) {
  const left = Math.max(1, Math.ceil((until - Date.now()) / 1000)), time = left < 90 ? `${left} seconds` : left < 5400 ? `${Math.ceil(left / 60)} minutes` : `${Math.ceil(left / 3600)} hours`;
  return trouble(shut ? `Discord gets too many requests from the internet address of this server, so it's blocked there for about ${time}. On a shared host that's often other people's bots. If it keeps happening, ask your host for another address.` : `Discord gets too many requests right now. It takes them again in about ${time}.`);
}

async function patient(spot, work) {
  let spent = 0;
  for (let turn = 0; ; turn++) {
    for (const one of ["", spot]) {
      const { until = 0, shut = false } = breaks.get(one) || {};
      if (until - Date.now() > 5000) throw tired(until, shut);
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
        throw tired(until, problem.shut);
      }
      if (turn > 3 || spent + wait > 5000) throw problem;
      spent += wait;
      await new Promise((done) => setTimeout(done, wait));
    }
  }
}

async function discord(token, method, path, body) {
  const send = (what) => patient(`${method} ${path} ${String(token || "").split(".")[0]}`, () => reach(DISCORD + path, {
    method,
    headers: { "Content-Type": "application/json", "User-Agent": "DiscordBot (https://discord.com, 1)", ...(token ? { Authorization: "Bot " + token } : {}) },
    body: what === undefined ? undefined : JSON.stringify(what),
  }, "Discord"));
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
const MARKS = ["executor", "pc", "phone", "web", "api", "junkie", "keyauth", "luarmor", "keygen", "keyforge", "polar", "gumroad", "panda", "platoboost", "workink", "linkvertise", "lootlabs", "discord", "cloudflare"];
const ALIAS = { arceus: "arceusx", madius: "madium", matrix: "matrixhub", custom: "api", ownapi: "api", ownwebsite: "web" };
const wanted = new Set(), refusedAt = new Map();
const plain = (text) => String(text).toLowerCase().replace(/[^a-z0-9]/g, "");
const isLogo = (id) => Object.hasOwn(EXECUTORS, id) || MARKS.includes(id);
const allLogos = () => [...Object.keys(EXECUTORS), ...MARKS];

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

async function stock(db, bot, token, most) {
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
  return { rows, app: read("app", null), place: read("place", null), emojis: read("emojis", {}), logo: read("logo", {}), shelf: read("shelf", {}), plugs: read("plugs", {}), look: { ...LOOK, ...Object.fromEntries(look), used: { ...LOOK.used, ...Object.fromEntries(look).used } } };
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

const ABOUT = 1;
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
  if (Number(bot.rows.about) !== ABOUT) await describe(db, token);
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
  if (key.until === null) throw trouble("This key is lifetime already.");
  return new Date((Math.max(key.until, Math.floor(Date.now() / 1000)) + seconds) * 1000).toISOString();
}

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
      const shape = (k) => ({ id: k.hash, title: k.hint + "...", note: k.note, who: k.account ? "Roblox ID " + k.account : "", lasts: k.lasts, left: k.left, off: k.off === 1, tied: k.account !== null });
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
          const done = await db.prepare(`UPDATE keys SET lasts = CASE WHEN until IS NULL THEN ${LENGTH} + ?1 ELSE lasts END, until = CASE WHEN until IS NULL THEN NULL ELSE MAX(until, ?2) + ?1 END WHERE hash = ?3 AND (until IS NOT NULL OR ${LENGTH} > 0)`).bind(seconds, now, id).run();
          if (done.meta.changes < 1) throw trouble("This key is lifetime already.");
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
        const now = Math.floor(Date.now() / 1000), until = readDate(k.expires_at), used = !!k.used_at, made = readDate(k.created_at), first = readDate(k.used_at);
        const lasts = k.validity_minutes > 0 ? sayTime(k.validity_minutes * 60) : until === null ? "Lifetime" : "";
        const tied = Array.isArray(k.keys_hwid) ? k.keys_hwid : [];
        return {
          id: String(k.id), title: k.key_value, note: k.key_name || "", who: [k.roblox_username, k.discord_id && `<@${String(k.discord_id).replace(/\D/g, "")}>`].filter(Boolean), lasts,
          left: until !== null ? sayLeft(until, now) : k.validity_minutes > 0 && !used ? "Starts at first use" : "Lifetime",
          off: yes(k.is_invalidated), tied: tied.length > 0, devices: tied, until, used, minutes: k.validity_minutes || 0, premium: yes(k.is_premium),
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
          if (key.until !== null) return go("PUT", at(id), { expires_at: new Date((Math.max(key.until, Math.floor(Date.now() / 1000)) + seconds) * 1000).toISOString() });
          if (key.used || key.minutes === 0) throw trouble("This key is lifetime already.");
          return go("PUT", at(id), { validity_minutes: key.minutes + Math.ceil(seconds / 60) });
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
        unban: (id) => go("DELETE", "/hwid-bans/" + encodeURIComponent(id)),
        online: async () => {
          const { all, total, full } = await live(), folk = new Map();
          for (const s of all) folk.set((s.robloxUsername || "?" + s.sessionId).toLowerCase(), { name: s.robloxUsername || "?", about: s.executorName && s.executorName !== "Unknown" ? s.executorName : "", open: s.robloxUsername || "" });
          return { total: full ? folk.size : Math.max(folk.size, total), names: [...folk.values()], full };
        },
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
          user, extra: [["Status", said], ["Level", k.level], ["Made by", k.createdby || k.genby], ["Made", k.creationdate]],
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
        off: (id) => go("ban", { key: id, reason: "Turned off on Discord", userToo: "true" }),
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
          left: until !== null ? sayLeft(until, now) : device ? "Lifetime" : "Not used yet", off, tied: device && u.status !== "reset", devices: device ? [String(u.identifier)] : [], until, used: device, unban: u.unban_token,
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
        off: (id) => ban(id, "Turned off on Discord", 0),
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
          if (key.until === null) throw trouble(key.used ? "This key is lifetime already." : "Luarmor starts the time at the first use. Add time after that.");
          return go("PATCH", users(), { user_key: id, auth_expire: Math.max(key.until, Math.floor(Date.now() / 1000)) + seconds });
        },
        ban: (id, { reason, lasts }) => ban(id, reason || NO_REASON, lasts),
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
      const shape = (k) => ({ id: String(k.id), title: String(k.title || k.id), note: String(k.note || ""), who: String(k.who || ""), lasts: String(k.lasts || ""), left: String(k.left || ""), off: k.off === true, tied: k.tied !== false, devices: (Array.isArray(k.devices) ? k.devices : []).map(String).slice(0, 20) });
      const keys = (back) => (Array.isArray(back.keys) ? back.keys : []);
      return {
        test: async () => {
          if (!/^https:\/\/[^\s"'<>]+$/.test(plug.link)) throw trouble("The address has to start with https://");
          const back = await go({ do: "test" });
          return { says: new URL(plug.link).host, can: Array.isArray(back.can) ? back.can.map(String).slice(0, 20) : undefined };
        },
        make: async ({ count, lasts, note }) => keys(await go({ do: "make", count, lasts, note })).map(String),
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
  warn: "\u26A0\uFE0F", stats: "\u{1F4CA}", star: "\u2B50", bell: "\u{1F514}", server: "\u{1F5A5}\uFE0F", offline: "\u26AB", rocket: "\u{1F680}", gear: "\u2699\uFE0F",
};
const EMOJI_NAMES = {
  nyx: ["logo", "moon", "crown"], ok: ["yes", "check", "checkmark", "tick", "success", "verified", "done"], no: ["x", "cross", "error", "deny", "denied", "wrong", "fail"], key: ["keys", "license"], new: ["add", "plus", "create", "sparkle", "sparkles"],
  search: ["find", "lookup", "magnify"], list: ["menu", "clipboard"], player: ["user", "users", "players", "member", "members", "person"], online: ["live", "green", "active", "status"], ban: ["hammer", "banhammer", "banned", "block"], unban: ["unblock", "dove", "heart"],
  trial: ["hourglass", "timer", "free"], time: ["clock", "alarm", "extend"], off: ["lock", "locked", "disable"], on: ["unlock", "unlocked", "enable"], reset: ["recycle", "free_key"], trash: ["delete", "bin", "remove"], refresh: ["loading", "reload", "spin", "loop"], note: ["pencil", "edit", "write", "memo"], gift: ["present", "giveaway", "dm"],
  warn: ["warning", "alert"], stats: ["chart", "graph", "analytics"], star: ["top", "favorite"], bell: ["log", "logs", "notification"], server: ["servers", "service"], offline: ["away", "inactive"], rocket: ["launch", "ready"], gear: ["settings", "cog", "options"],
};
const LOGO = "iVBORw0KGgoAAAANSUhEUgAAAIAAAACACAYAAADDPmHLAAAZKElEQVR42u2de5hcdZnnP+/vnKrq7pArCFFhI2K4JAJh8AK60tkBh0HnoiOFOwZHCLdFRyAgBJ3ZqdSju4+zs44u4TIIksWVh9n06j4PKwgB3YR1ZIQBNEhDwiCCAUIikFtfqs45v3f/+J3qunR1p7pz6tKhDk8/oU+fOvWe833f9/fef0ITD1WENf0eLLeSz9ux89ecPwsTngDeMlRPAVkM+k6UBSjzEcmglTcCkJqbS50vrD0nVN2ndI9Jz0nN99Y7J/uhrc45BKwWEXkDkZ2IbMOyBcNmSG1mb+pZ+d43hsZukcsZNmLYlI9qnyLJQ5oCfC5nYKOR/KZw7Ny1f74YT87Eyu+j9n1YFpHyDWJAFawFq+5RlamDvV/wk2KIBsCekBYBIyACYhh79iCwiPcb4DFEN2D9h+TbN7w0drv+nM9yqoSoIxlAFWEga+S8gQhAV2UXkE5/ArWfQTmDTCaFKoSR+1EsIoqW3pjEb+cgkvzx9Gr8H2PPLsbgeeD57opiMIzIw8DdjO69R+68cxeAZrMeAwM2SY0gyUl9v1+SeL0mezR++hLUXkA69XasQjEEJQQERRAxU3rhU5a2Jkp+M+hVjYUBMMbDT7m/hcE2kHVYXSe33/hCiRFkwAlZ2xlAcznDmryKoPql7EI8fzWwknR6DoUAIhvFQm1i8Jv/Mmca+OPPKWBBwfgeqTQEwR6UWwj1G7Ju7U63zMKBLguShNQrCKv//ecR89ek/YWMBGBtCOIhsUqfrqp964Ff87sqSoQxPukMBOHLKHm5/b/d5uyDfl82lW2tljCAgrDerfW6KnsimdRaUn4/xRDCKETEc/c+wHX2rQ5+Nb2OETzPx09BGDxAVLxS7viHLQdiG5jpWfgg5w1Eet2nL6LHfwTP62ekEBJZRcTvgp80veIMZBGfMFJGR0O81Nl4PY/phVdc5OwBHcOmaRpAczkj+bzV/n6f0xbeTDp9CYUQrEYI3rgX1QW/efSqRhjjkcpAMbiFo+b+peTztoRR4gxQsjz16j86jPTsfySdOpPhQrzOl4y7LvhNoVfVxUiMqf4eqwoS0dvnUxzdwKjNyl1r90zFS5Apgf+l7EJ8/yFS/lJGigEiqbovqgt+cvRGFg6ZBfPnwYvbIJVyDKFVnwnIZFIE4Waiwtly583bG2UC05DaL4HveT/G95YyXAwRSVVH7brgJ06vCIQhzJ0Ly06EYuDO1X6vkGJ0NMRPnYSX+bGuuPTtMjAQNWITmP0afPm86qrsAjz/IVL+EkaDECN+olG1Lvj1zyEQWjjsUFhyfH3wS58V41MYDfFTS0j3PaArr51Nfo0qkzOBmTSsOzgo5Po9fO/7pP2ljAQh0gW/ZfSKuBzJe94Nxx4D8+ZBEFVFy6toEYmZIHMiUfgDFMgOik6y1E/MHWv63RoytPAWetPLGSkGXclvMb1WIZ2C445xBuB7joZiscwAdZ/B+BQKAT09Z/G5q26WgYGIXM6bEgPo+qwn+U2hXnPehfSmL2akEIyt+V3wW0OvGCgUYPExcPS73Ln3LQMbuUsnS04JKUZHAjJ9/0HPv+JCyedDza73GmIAzeVMHOQ5gZR3E8UoQsWv6zx0wW8evcbAaAHO+BD4nrP8P/B78M53wEjRMcjk9PoExYhUeq1+9upjGTjP1jMKzbgQ7+CgaC5nUP0OntdLZOn6+S2m1/Ng3xCcejL829Nit0+hJwOf+zRE0cTLQPmcYCMw3izErhNQBsfbA9UcsT5rZGAgYnjwUnp7TqcQhN0IXxskv1Bwvv+FK5z0gztvLZy8FD7+UXhzd1w/MBm94hEUQ9J9H9IVqy6TgYGI7HpTNxCkOQzkYO/WBfj6LGLmE9kKJumC3xLJLxTdr6suh2XvdaAbM+aajf186zZ45AmYO8ddozpBNhHrmEd3MWoXs2TOLvIg5G21BliaFcnnLWL/ip7MoUTWdsFvWmKn+juM50Deuxd6e+HLq8aDX1kwZQxcfRl89AynCaLIMU8VvVLW8lFkyfQsICNfkXzekl0qVVeVAj5c/ekjSckzqPRiVbpZvWaAX/P/kcLoKHgGTj0FVpwLhx82HvyaIM2YDfCj/wv3PAg73nAuYyYdxw/i60oUiFGUUYr2eP7n328jlxPJ521s3W80AqF68nkymVkMFUIEvwt+0vRW+Pdh4EDq64XTPgwfOR2WHFf+u5kkgDdmACqc8+/gw++Hnz4Gm/4ZXnrVnfd8x1SlD1gbkenrQ0c+L/Bl3YgHWFFFRFDNrZjDcPgc4r3NWf7dSp7m0KvQ0wsnLYXTPwCLj3ZqH5wqN6Y60re/Y0z9x8dLr8CTT8PDj8Hru5wmcd+rGA8i3QmzFstd+T2Kiu/q9jeF7Is+SW/mcEaKUVzR0wW/KfSKS+oMboHtO+CIw+H098PS48v+vjaYp7W2DP6O1+Fnj8PTzzngd+2pyBrGWiCyEZnewyns+yRwJ7k1ng/LLWwC4QKsarV/2QW/KfRaC7v3wO/ehMHn4P/9HBYdCX9yNpz2vvHr/ETgGwM7fgf/ewM8+gvYtded8333U/tMIqBWUbkAuBOwzgi8/jPvJtQtQEnypQt+C+iVCnU/WoAghI+cBpd+1hl0EzFBCfwnfgU3/w94c4+zJcY0iNRKf7mq0Bn2IWKPle994wVnJQT2D+hJ+yhRZUC5C36T6R3riLKQycDs2bDxZ/C3N8KevbHEan3wNz4Cf/dtGCnAnNnu2siWrf9x3VVjRIRkenysnFUZBzhrxr/MmUpv6XutOoNu/jz45SCsXed+LwV+aiX/pu+66qCU766rajLZX6k5gJwNILoq24vnPYPvL6IY2W7HTpt7CxXwU/DGLljxSfjUxxzwEodldu+B1V+HoWF3XcnKb7zPwOKlDGHwIgujEwwmtQTMkQQVrl8X/PaBT6kMbDZ8/z547oU4DxCnce5Y75gjlZ46+FQkicQcyWuZJQbVU/A9DyrW/y747QN/LIArzijc8LD73TPw7PPw81/ArFnj1X7j9ApKhJ/20OgUA3rK+NxyB71MY8qxcmNAvOpcOB1UwFmi0XgOMGOmB34pRNzbB4//Cl77nTv3T4+7rmpJICIpAiqn+GCORW3nxcrFgFoYGYkfusLA8X3o6Sn71O0E38Su10jBqe5S+kTjv/X0lFO5decaTERvLPW79zrJP+IwF+RJp9xycKDCZS0YjvWBo2LXQaoyVe0Gf3gYMj2w5EQ4ZjG87XD34K9th+e2wq//1VXM9vZWrIVtAH9kxP173HvguMWw8HAH+Gs7YeuvYevzzmCb1eekuiHwa5JGW34Nx78HXt3h1v56QzSmFo4WrIKVo3xgrnMzjEyduGaAL7BvH5z6QfiTT8JRi+pHwp7bCj/4X/DMIBxySJwTbzH4e/fB0hMg+wnHAPWOF7fB938IP3/Crd1Vfn0jHoEP2151rmEQuHiBtQdooxiJ67/memtOP/E/AdVxw3at+WKctPzpp+CzK2HuvOoiiEqf+NDD4EMfht274dlnoaev+uU2G/x9Q3BmP1xxGbzt0InpnDcXTo/Du7982gFYitY1MleolNkrBPDqTscQtUw0dQO19EUpv7GBTC0A3xgnUR89B/703DKXT5QdK/nGF6x0NsKmja6DJorqZ1KSBH9oGD5wKlz8F+Vo3mR0AmT/2H3uvp84jaW2gferDvBde1ycP50ev9xN1ztRBSRjOgJ8xMXCj1oE5/55GdzJcuKVZVIXXwL9y11Fjec3MGRqmvSKcYbevLmwckW1pzIZnaUGjxV/5pI+heJ+ijrrYGA1YdfUfd50RgeMcSnS5We68GaVlqKxwoiLL4H3fxB27a7Oj5MgvUZgeAQ+fBrMiWvxzBToTKXgrDNc0afIBHaA7Kd/VxIcglVVFdzG/Li1zkBacmLj4NdjgksvhWXLYM8exwQq+4mLT9V1Uhd+/b2TxydpGqXz5BNcxW9kGx91Vz+xk0hQyi0B2s4OGHHlUfMXwKGHTp0BKq9Pp+GKK+Dkk102rVYTHNAyhXM7Z892rl7NRLuGaTx0ASyYX6fHrz0RSdMR4VJVSGecdE33KKVOS0xw0sllTVC3vGYamkrjXr10evp0puIgVpXH0r5wtOmMWHlCow8rmeDKLzpNsHdfvBwkyKw6DWJLnykUnTdQmvbRzhQ0UmkESuckSpJkgvcurVkOkjOgpnUEQc2gh3YlovbXHj4Twa9kAmsdE3zhctddu2+ojos4DU11oPSW5gTTGVlI49SvHDzgV/rfVl3Q5dqr4V2LYibw2iP5tSBoZwy2Nh0h+UpzBqKbWBPMmQPXroJF/6asCTqGWds71dx0juRLEzVBzATXrSprAuNN0KvXbPCl0gdu+0h7037Jl+YuBeOY4CqnCYaHq+ME0zCgpq//pWP2MzDtL+Nq0VHJBF+6wgWdRuKmzCm6Ts0Z0N6ezSxMx9TwtZIJ5s+D1Ve5f4dHxweLGt4GpllGYKt2MhlnBLaxgFNbzARvXwjXr3JMUNIE+32Z2gIjsEXgx96f6QzJl9Zqg0om+HIFExjTYAHnDAd/vAZop+S3eBmoywRXuSGMo8WYCSapz0uEUaWNkj/OCOyguv22MsEq6OtzgxjrlXM3lVlbCP64QNBbFfxaJnjHEXDN5a5ooxhWxAmaQO+kQ7ZbBX5tMqgZamkqD6AdwATHHgPXfdHV4RWDiRs7DgLJL71z06xKk8YlXzpDGxjjqnSOOwZW/6XL2xeDak2QqBHYRvCptQHeqpJfe3g1TOCnypog0ZB1OyVf6qSDO6VRM4GtSxNlguu/4DRBGMatagnbAe0Av4YRTeeAL8kVgyTCBJFjgitWuvq9yE69VrHDwa9fFdwRLdrTkPpXt8NjT5RHpRwwE3juPqe8F6662FXyWDtBMUdSS0ELwa82Ame45JfufeO34dHHyxKc1HLwwWVw5UWuX9/aBEiWtkv++Krgdkm+JmjA+T6svc1pgpIEJ7UcfHAZXLXSxQisTXgpaL3kT8EIbOFkjgM1AI3nAjlrb4NHn0hQE3gO9A+dCldeUKdNawaBPy4QpNNUS00fJjENtVqasZvy4Ybb4InNsSZIgAmMcUx20vEw55DpNbB0DPiT1gTORPBrJ2l7bjm48Tuw5V+TWw5EkpH+pAZxHGgfh1YGgmai2p9IumzcVh1F8F9uhC3Plw26JApNk6a31eDX1QDtknxt0su01tkDQegmbybJBDMZ/JpElOmoUWxJ+dWlI7Jupk4tE1j71gV/XCCo7eBL8nZAbet5OtYEX7/JMYFpMxN0CPjjN4Rql8GXOPg1RtaYJgjg726Bl7e3mQk6APxqI7DNEzgTtwMm0gRpN8/vP98Ir7zWfk3QRsmfwAhs0/hVScgG0P24V6Wx7G/sgq+tbT8TtFHyqyuCOmX2brNfLnGiqLcH3twFX2ujJmgX+OM0QCfvrpX0OqsVNkFvL7yxG77aBiZoZBZDS6az1bUBZjj42mBBZGiht7Qc3OT272nXctCuGU061UBQU9ekVlrYFZqgr9eB/7e3usHMrWaCNkn+xFXBbR8a2UzJr3NNZN0g5xe2wddubi0TtFHya8bEJRSoONC9dFttZJX+HkZudl8rmUA7YzML037Jb1LP3VRzEVEFE3y1kgn0oAW/wTFxHaz2G2q9ngK9YeQmlr7wMnz1FtizLx4zo+11B5vYvtcZs4I1oTqAJOiNIpg9C57/LfzXdXFfQELVxrVzBjtgD6MOmBWckCZIp1wjRxITOMPIVf1s3gpfv71irl8CTJDyy7uCdsBcxvbPCh7bLOIAmWBWL/RkyqXbB0pvGLkdOR8fTIYJSs+XSTtax20f81aeFSziRqgG4fQZYLToWrvFJDSBU9xyMG82PP4MfP07yWiCIISRYkcMiu6MWcEal2+9vgtef2PqLV6lNXX7TtgbT/6adEuVKXonQawJ/mXQMUGhyLTa0ErX79wFr+92S4HSnRU8tr3a0BBsHpzeyxVx++kGYc1SktB+BiVN8NjT8Pffo2qPgkaPkifx5FbYN1xngHVbZwVLe2cFl4Y7P7TJFW00+nJLZeC798LDj7osn016CCPlYNG8OfDIZrjh7op9DLXBSuV4J9AfPRLv/KUdMiu43he3Wi2pupfy4stw1w/KNfiTReIqW7Ru+0eX2RvbUatJ9IYW5syCDY84JjBSvTHUREyq6q5ddy+88KozBK12wLhYwcdqEWPSZd+0TWtSFA92/tFPXGw++8dl5ihtnFyp8kuh2m/fDf/8pIvilXYRbSa9kXWaYMPP3czhy8+tYFgdX0Ju4qX1rgfgnp+6GENkOwJ8lKIPvIHIQlQVrfXFWmmQxJJ0SB8M/BBeegU+9XF415Hg1VmitjwPd/8feGqre6mtAL9y65g5h8D9P4NXdsL558AJR9en84VX4O4H4Z+ecs/WEeATqyT7huhll/0Kz1tKGNnqXZnbOMtW4r35ejKuR3/xu+GItzmQt+9we+lu/U25uqdy/2BtEbOCKzEfiieNHrsIlhwN7zjMGbXbX4dnfuN+RoPY97edMiXcYnxDFD7tA7/FeEur9VebBxlrnKK1FjY/A088XT2p00s55khLi8FnfCq5t8edf+YF2Pxc2a5WwDeOzs4CHxR1M5H4rY/lWZA/bDtx9Qo4EbeFutQxGkvGVdtfZnyD3owrM6uM8Jba1DoJ/KqJ5fqsD/JU2ZXpEPAr7zW2xWrMBUqHvcwKI5apAt0uekv3k6cMKr8kDCNEvPFKrp3gS8dus9LwHL6OBB9FxCMMQjzvScPsnkFUt2E8tzZ0JPjSqS9z5tGLKOKD1W3MH33GyDe/OYKVR92OWiV92wX/4AQfUCxeCuAxuTM/auLAyv3lMqou+Acv+JWpd72/nAsoRA9QKIxgjD9uGeiCfzCBryA+xZER4AEAo7mcke/e+jKqP8VPVZiyXfAPOslXtfgZBX4q9/71y5rLGVMxKey7iEi1v90F/6ABv3RPMQLmvwOwESNaqnFZuXI2JrMVkzoCGyk62RTRLvgzEHyL8YQw2EGQOUYevHZIY3ZQ7c/5cscde1FzO6mUlL2BLvgHjeSDxcsIYm6VB68d0v6cL6BOypfHCVcxt1IoDCPGxAZDF/wZD/5Y9s9QHBnG825VEJY7W88ASD5vya43cvvabVh7I+kegxJ1wT8YwBdQIlI9Bo2+JfesfoXseiP5vK26o4KQywk7dsyl6G3BmEPdhE0xXfBnNPgW8UGj14HjeN/obvJrVBCtagwRUAaXitxyy5uovR4/bVBsF/wZDb5b+1NpA1wv9375TQaXSgn8utWgms16MjAQ6YVf+DGZnt+nWIhAvC74MxB81YhUr0cw+hO57ytnana9JwPnRZPPCl6yRJ31Zy8hDIfKSaIu+DNL8lUxvhCF+xC5REFY8nRj4zkrtMCFZPruYLQQIKS64M8YtQ8QkurzKQ5/Ru77yt31pL++BgBkYCDS/pwv625ax+joP9Dbm0IJuuDPEPBVA9KH+BSGbpD7vnK39uf8euBP2parIGSzhvXrLRdduYFU5ixGR0PE+F3wOxr8kPQsn2D0fu5d/TGyA4aB8+xEw3gNk+1rPbBEHT37/owgeIpMr49q2AW/k8Hv8wkLv6TonQvAwNOTbswzIQO4W+ctuTUid9yxl8Lw2YTBIJlMzARd8DtP7ff5hMVBguAcefDaIXJrRMjbKcxUm2A5KBmFn/v8QkzmAfz0SRQqDMMu+B0A/qwUYfFJ7NDH5L789hJm+8PWNMIAMjAQaTbryZ03b6cYfoQg2EBPbwo0rO8idsFvmaunGpGZnSIo/Ii9Q2dMBfyGGWCMCXI5I3et3cOi2edQHL2FdK8fJxSjLvhtCPKIJ6T7PIojN3Dv6o/Lpvw+zeVMo+BPaziP5nKmFEvWz626CPG+iefNplgMAa+6Qb8LfvLgq4JE+D0+NtqNtV+Qe1ffpeQMlGP8TWOAsou43sjAeZGu+OIS0j034aWWExQhikLXY1CqLuqCn1A+X1EijOfjZSAqPkBx9Ep54G+2aHa9N5mrlzgDjNHYn/NlUz4E0L/40uUY+Ru81EKCIlgbonhISSN0wZ+m5DuJR3z8XoiKL2PJy73X3VaLAQc+WXkaTFC5JJx/zeEY7zqES/BTc2JGiOKXWbHrchf8/VbvqrpMrOd7mDRExT2o3kgYfUvu/6udmsuVazlIbLT2ATBCRaxZz7/maDxzCZYLSGXejrUQFHHGooC66sQu+DUt2xo3aRrj4WXimYXBbxHuICquk/v+44u175pkZ6sf6NRTFbIDZowRsqsW0JP+BOhnUM4gnUmhCmHoBi+pWsQoWtmxUGFENi9RMk1gG9lgq4HhDCo65sYhgohBfNf2LgLB6DBiHkblLoKhe+T+/J4S8Axk7VQNvZYxQNWysBFTuTbpBdcuxqb6UfsHWHsqqu/CT5ux7VhL7d6qFV3A0wC6s/vy4rFMpZ/470EQIvIi8C+I2YDVh+SH179UqV1dSDdvm7yvStJzkFXoX+OxHFu5Vun518xCMidgo2Uop4AsRnknsAB0PkimsRH2M0nyBSxFhDdAdiKyDXQLeJvB/wUZeVYGrhmpFSI2rYmSlPja4/8D+W6+aduBLK0AAAAASUVORK5CYII=";
const RED = 0xff4d4d, GREEN = 0x3ddc84, EMBER = 0xff6b4a;

const THEMES = { ember: ["Ember", EMBER], solar: ["Solar", 0xffb938], verdant: ["Verdant", 0x35c98a], ocean: ["Ocean", 0x3b9eff], violet: ["Violet", 0x9b6bff], sakura: ["Sakura", 0xff8fc2], crimson: ["Crimson", 0xe5304f], mono: ["Mono", 0xc9ccd6] };
const STYLES = { bar: ["Card with a color bar", "The normal look"], box: ["Card without the bar", "Calmer"], none: ["No card", "Just text and buttons"] };
const SIZES = { big: "Big titles", medium: "Medium titles", small: "Small titles" };
const FACES = { own: ["Animated emojis", "Yours, if you added them on your server's page"], normal: ["Normal emojis", "The ones Discord has"], none: ["No emojis", "Only words"] };
const TIMES = { ago: ["How long ago", "2 minutes ago"], clock: ["The time", "16:20"], date: ["Date and time", "December 24, 2026 16:20"], none: ["No time", "Leave it out"] };
const FACTS = { access: ["Trial or key", "With the time that's left"], app: "Executor", kind: "Phone or PC", game: "Game", runs: ["Which start it is", "Like their 12th"], id: "Nyx ID" };
const JOBS = { lines: ["Activity lines", "Small, below each person"], online: ["Who's online", "In /online"], player: ["A player's page", "In /players"], app: ["The Nyx app", "On the dashboard"] };
const HEIGHTS = { slim: ["Slim", "Just the lines, and who made the bot"], full: ["With a title", "Activity in big letters, and a divider"] };
const LENGTHS = { full: ["Whole sentences", "StarryNoob started your script, with Wave, on a PC"], short: ["Short", "StarryNoob \u00B7 Trial, 3h left \u00B7 Wave \u00B7 PC"], names: ["Only names", "One line with everyone in it"] };
const EVERY = { 0: ["Right away", "A few seconds after it happens"], 5: ["Every 5 minutes", "Fewer posts, with more in each"], 15: ["Every 15 minutes"], 60: ["Once an hour"] };
const MOST = { 10: ["10 lines a post", "The rest is counted: and 40 more"], 25: ["25 lines a post", "The rest is counted: and 25 more"], 0: ["Every single one", "Can be a lot of posts"] };
const LOGO_WAYS = { both: ["Logo and name", "For executors and key services"], only: ["Only the logo", "The name if there's no logo"], none: ["Only the name", "No logos"] };
const EXTRAS = { rule: ["Line at the bottom", "Between the message and the Nyx credit"], hints: ["Small gray hints", "Like when the stats were updated"] };
const LOGS = { keys: ["Keys", "Made, changed or deleted"], bans: ["Blocking", "Who got blocked or unblocked"], trials: "New free trials", posts: "Announcements", settings: ["Settings", "Channels, staff and key services"] };
const PARTS = { online: "Online now", players: "Players", starts: "Starts", minutes: "Time played", keys: "New keys used", trials: "Free trials", wrong: "Wrong keys", blocked: "Blocked people who try", chart: "Chart of players a day", features: "Most used features", events: "Your own events", executors: "Executors", devices: "Phone or PC", access: "Trial or key", games: "Games" };
// the list of features: what counts, and how it looks
const COUNTED = { both: ["Both", "Used by hand, or already on when they start"], hand: ["Only by hand", "Pressed, changed or switched on while playing"], on: ["Only already on", "On by default, or from a saved config"], split: ["Both, as two lists", "By hand first, already on below it"] };
const MANY = { 0: ["As long as the other lists", "Pick that under Stats"], 3: "Top 3", 5: "Top 5", 10: "Top 10", 15: "Top 15", 25: "Top 25" };
const SHAPES = { list: ["One below the other"], line: ["All in one line", "Takes the least room"], ranks: ["Numbered", "1, 2, 3"], medals: ["Medals", "For the first three"], bars: ["Bars", "Longer means used more"] };
const VALUES = { times: ["How many starts", "Like 4"], share: ["Percent of all starts", "Like 27%"], both: ["Both", "Like 4, 27%"], none: "No numbers" };
const NAMED = { full: ["Section and name", "Visuals: Fullbright"], short: ["Only the name", "Fullbright"], group: ["Sorted by section", "Visuals, and its features below"] };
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
const BUTTONS = { new: "New key", find: "Find a key", keys: "Keys", online: "Online", stats: "Stats", players: "Players", ban: "Ban", bans: "Blocked", say: "Announce", refresh: "Refresh" };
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
  panel: { name: "Title of the panel", text: "{bot}", can: ["bot"] },
  gift: { name: "Title when you send a key", spot: "gift", text: "You got {keys}", can: ["keys", "time", "bot"] },
  gifted: { name: "Text when you send a key", spot: "time", text: "Works for **{time}**, starting when you first use it.", can: ["keys", "time", "bot"] },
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
  say: ["Announcements", "Where they go, who gets pinged, who can post"],
  release: ["Old versions", "Stop old copies of your script"],
  log: ["Staff log", "What gets written down"],
  places: ["Channels and staff", "Where the bot posts and who can use it"],
};
const LOOK = { color: EMBER, good: GREEN, bad: RED, style: "bar", title: "big", emojis: "own", line: "", time: "ago", facts: ["access", "app", "kind", "game"], jobs: Object.keys(JOBS), length: "short", size: "slim", every: 0, most: 25, merge: true, logos: "both", extras: Object.keys(EXTRAS), logs: Object.keys(LOGS), faces: {}, stats: Object.keys(PARTS), top: 5, used: { count: "both", many: 0, shape: "list", value: "times", names: "full", skip: [] }, compare: true, hour: 0, weekly: false, numbers: Object.keys(NUMBERS), buttons: Object.keys(BUTTONS), main: "", among: [], spots: {}, filled: { time: "30d", count: "1", note: "" }, say: { channel: "", ping: "", kind: "news", who: "staff" }, words: {} };

function fill(text, values) {
  return text.replace(/(: |, | \u00B7 | )?\{(\w+)\}/g, (all, lead = "", name) => (!Object.hasOwn(values, name) ? all : values[name] === "" ? "" : lead + values[name])).trim();
}

function wording(bot, id, values) {
  const text = bot.look.words[id] || normal(bot.look, id);
  return text === "-" ? "" : fill(drawing(bot).put(text), { bot: clean(bot.app.name, 60), ...values }).replace(/ {2,}/g, " ");
}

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
  const button = (label, spot, id, style = 2) => ({ type: 2, style, label, custom_id: id, ...(quiet ? {} : { emoji: own(spot) ? { id: own(spot).id, name: own(spot).name, animated: own(spot).animated } : { name: glyph(spot) } }) });
  const hints = whole || look.extras.includes("hints");
  const tidy = (text) => {
    const some = hints ? text : text.split("\n").filter((line) => !line.startsWith("-# ") || line.startsWith("-# JobId ")).join("\n").trim();
    return quiet ? some.replace(/^ (?=\S)/gm, "") : some;
  };
  const card = (spot, title, parts, rows = [], color = EMBER, slim = false) => {
    const head = [face(spot), title].filter(Boolean).join(" ");
    const inside = [
      title && { type: 10, content: look.title === "big" && !slim ? "## " + head : look.title === "medium" && !slim ? "### " + head : `${face(spot)} **${title}**`.trim() },
      ...parts.filter(Boolean).map((content) => tidy(content).slice(0, 3400)).filter(Boolean).map((content) => ({ type: 10, content })),
    ].filter(Boolean);
    if (spot === "nyx" && bot.logo.id && inside.length > 0) inside.unshift({ type: 9, components: inside.splice(0, 2), accessory: { type: 11, media: { url: `https://cdn.discordapp.com/emojis/${bot.logo.id}.png?size=128` }, description: "Created by Nyx" } });
    inside.push(
      ...rows.map((row) => (typeof row === "string" ? { type: 10, content: row } : Array.isArray(row) ? { type: 1, components: row.filter(Boolean) } : row)).filter((row) => row.type !== 1 || row.components.length > 0),
      ...(look.extras.includes("rule") && !slim ? [{ type: 14, divider: true, spacing: 1 }] : []),
      { type: 10, content: `${look.line ? look.line + "\n" : ""}${bot.logo.id ? `<:${bot.logo.name}:${bot.logo.id}> ` : ""}${CREDIT}` },
    );
    const accent = { [EMBER]: look.color, [GREEN]: look.good, [RED]: look.bad }[color];
    return { flags: 32768 | 64, allowed_mentions: { parse: [] }, components: look.style === "none" ? inside : [{ type: 17, ...(look.style === "bar" ? { accent_color: accent } : {}), components: inside }] };
  };
  // what lands in a log channel: only the lines, and a title when somebody wrote their own
  const log = (id, parts) => {
    const slim = look.size === "slim";
    return { ...card(front(bot, id), slim && !look.words[id] ? "" : wording(bot, id), parts, [], EMBER, slim), flags: 32768 };
  };
  const headed = (id) => {
    const words = wording(bot, id);
    return words && `${face(front(bot, id))} **${words}**`.trim();
  };
  return { face, put, logo, named, button, card, log, headed, quiet, bad: (message) => card("no", "That didn't work", [clean(message, 600)], [], RED) };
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

async function opened(db, request, bot, secret, id) {
  return SERVICES[id].open({ db, request, plug: id === "nyx" ? {} : JSON.parse(await unseal(bot.plugs[id].sealed, secret)) });
}

function allows(bot, api, id, what) {
  return typeof api[what] === "function" && (!bot.plugs[id] || !bot.plugs[id].can || bot.plugs[id].can.includes(what));
}

async function sums(db, request, bot, secret, only) {
  const back = {}, missing = [];
  await Promise.all(plugged(bot).filter((id) => id !== "nyx" && (!only || id === only)).map(async (id) => {
    try {
      const api = await opened(db, request, bot, secret, id), able = (what) => allows(bot, api, id, what);
      if (api.sum) back[id] = await api.sum();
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
  const today = Math.floor(Date.now() / 1000 / DAY);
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
      name: "announce", description: "Post news in one of your channels", ...staff,
      options: [
        { type: 1, name: "new", description: "Write one, look at it, then post it", options: [{ type: 7, name: "channel", description: "Where it goes. You can still change it", channel_types: [0, 5] }, { type: 3, name: "kind", description: "What it's about", choices: Object.entries(SAYS).map(([value, [name]]) => ({ name, value })) }] },
        { type: 1, name: "list", description: "Change or delete the ones from before" },
      ],
    },
    { name: "settings", description: "Change how the bot looks and what it shows", ...staff, default_member_permissions: "8" },
    { name: "trial", description: "Give a device a new free trial", ...staff, options: [text("who", "Name or Nyx ID", { required: true, autocomplete: true })] },
  ];
}

async function liveSince(db) {
  const pace = await db.prepare("SELECT wait FROM pace WHERE id = 3").first();
  return Math.floor(Date.now() / 1000) - Math.ceil(Math.max(ONLINE_EVERY, pace ? pace.wait : 0) * 2.5);
}

async function online(db) {
  const since = await liveSince(db);
  const { results } = await db.prepare("SELECT user, name, job FROM players WHERE seen >= ? ORDER BY name").bind(since).all();
  return { total: results.length, names: results.slice(0, 50).map((p) => ({ name: p.name || p.user, about: p.user, job: p.job || "" })) };
}

function label(text, most) {
  return typeof text === "string" ? text.replace(/[\u0000-\u001f\u007f\u200b-\u200f\u2028-\u202e]+/g, " ").trim().slice(0, most) : "";
}

async function still(db, who, ask) {
  const stop = await blocked(db, who);
  if (stop) return answer(stop);
  const now = Math.floor(Date.now() / 1000), day = Math.floor(now / DAY);
  const about = ask.about && typeof ask.about === "object" ? ask.about : {};
  const facts = [label(about.app, 40) || null, about.phone === true ? 2 : about.phone === false ? 1 : null, label(about.game, 60) || null];
  const work = [
    db.prepare("UPDATE players SET seen = ?1, app = COALESCE(?2, app), kind = COALESCE(?3, kind), game = COALESCE(?4, game), pass = COALESCE(?6, pass), job = COALESCE(?7, job) WHERE user = ?5").bind(ask.gone === true ? 0 : now, ...facts, who.user, readPass(ask.access), readJob(ask.job) || null),
    db.prepare("SELECT wait FROM pace WHERE id = 3"),
  ];
  if (Math.random() < 0.02) work.push(db.prepare("INSERT OR REPLACE INTO pace (id, wait) SELECT 3, CAST(MIN(1800, COUNT(*) * 86400.0 / ?) AS INTEGER) FROM players WHERE seen >= ?").bind(ONLINE_PER_DAY, now - 4500));
  const done = await db.batch(work);

  const used = new Map(), add = (kind, name, n) => name && used.set(kind + name, (used.get(kind + name) || 0) + n);
  const events = (Array.isArray(ask.events) ? ask.events : []).filter((e) => e && typeof e === "object").slice(0, 20);
  for (const name of (Array.isArray(ask.features) ? ask.features : []).slice(0, 30)) add("f", label(name, 60), 1);
  for (const e of events) add("e", label(e.name, 60), Number.isInteger(e.count) ? Math.min(Math.max(e.count, 1), 100) : 1);
  for (const name of (Array.isArray(ask.on) ? ask.on : []).slice(0, 60)) add("o", label(name, 60), 1);
  for (const name of (Array.isArray(ask.both) ? ask.both : []).slice(0, 30)) add("b", label(name, 60), 1);
  if (used.size > 0 && Date.now() - shareAt > 60000) {
    const row = await db.prepare("SELECT runs FROM days WHERE day = ?").bind(day).first();
    startsNow = row ? row.runs : 0;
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
  return answer({ ok: true, look: true, wait: Math.max(ONLINE_EVERY, pace ? pace.wait : 0), key });
}

function count(db, more, day = Math.floor(Date.now() / 1000 / DAY)) {
  const names = Object.keys(more);
  return db.prepare(`INSERT INTO days (day, ${names.join(", ")}) VALUES (?, ${names.map(() => "?").join(", ")}) ON CONFLICT (day) DO UPDATE SET ${names.map((n) => (n === "peak" ? "peak = MAX(peak, excluded.peak)" : `${n} = ${n} + excluded.${n}`)).join(", ")}`).bind(day, ...names.map((n) => more[n]));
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
  if (pulseAt <= now) {
    pulseAt = now + 60000;
    safe(() => pulse(db, secret));
    safe(() => due(db, secret));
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
  const { facts, time, length } = bot.look, short = length !== "full", open = bot.place.feedOpen, has = (fact) => facts.includes(fact);
  const mine = access(row, draw, bot.shelf || {}, short), executor = row.app ? draw.named(row.app) : "", game = clean(short ? plainGame(row.game || "") : row.game || "", 60), id = !open && row.nyx ? `\`${row.nyx}\`` : "", runs = row.runs > 0 ? nth(row.runs) : "";
  const device = row.phone ? (row.phone === 2 ? "phone" : "PC") : "", mark = device && short && draw.logo(row.phone === 2 ? "phone" : "pc"), kind = mark ? (bot.look.logos === "only" ? mark : `${mark} ${capital(device)}`) : short ? capital(device) : device;
  const details = (short
    ? [has("access") && mine.access, has("app") && executor, has("kind") && kind, has("game") && game, has("runs") && row.kind !== "new" && runs && `${runs} start`, has("id") && id]
    : [has("access") && mine.access, has("app") && executor && "with " + executor, has("kind") && device && "on a " + device, has("game") && game && "in " + game, has("runs") && row.kind !== "new" && runs && `their ${runs} start`, has("id") && id && "Nyx ID " + id]).filter(Boolean).join(short ? " \u00B7 " : ", ");
  const job = !open && row.job && !["wrong", "blocked"].includes(row.kind) ? `\`${row.job}\`` : "", under = job && bot.look.jobs.includes("lines") && !(bot.look.words[row.kind] || "").includes("{job}") ? "\n-# JobId " + job : "";
  const [title, detail] = row.kind === "event" ? parse(row.text, []) : [];
  const words = wording(bot, row.kind, { player: called(bot, row), details, access: mine.access, left: mine.left, plan: mine.plan, executor, device: kind, game, job, runs, id, key: `\`${row.text}...\``, service: draw.named(row.text), count: clean(row.text), event: clean(title, 60), detail: clean(detail, 150) });
  return words && [draw.face(front(bot, row.kind)), words, row.n > 1 && `**x${row.n}**`, time !== "none" && `<t:${row.at}:${{ ago: "R", clock: "t", date: "f" }[time]}>`].filter(Boolean).join(" ") + under;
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
    if (last && last.join("\n").length + line.length < 3200) last.push(line);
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
      const back = await discord(token, "POST", `/channels/${place.feed}/messages`, drawing(bot).log("feed", [lines.join("\n")]));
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

async function logged(bot, secret, kind, words) {
  if (!bot.app || !bot.place || !bot.place.log || !bot.look.logs.includes(kind)) return;
  await discord(await unseal(bot.rows.token, secret), "POST", `/channels/${bot.place.log}/messages`, drawing(bot).log("log", [words]));
}

function grew(now, before) {
  if (!before || now === before) return "";
  const by = Math.round((now / before - 1) * 100);
  return by === 0 ? "" : ` ${by > 0 ? "\u25B2" : "\u25BC"} ${Math.abs(by)}%`;
}

async function history(db, from, to) {
  const pace = await db.prepare("SELECT wait FROM pace WHERE id = 3").first();
  const since = Math.floor(Date.now() / 1000) - Math.ceil(Math.max(ONLINE_EVERY, pace ? pace.wait : 0) * 2.5);
  return (await db.batch([
    db.prepare("SELECT * FROM days WHERE day BETWEEN ? AND ? ORDER BY day").bind(Math.min(from - (to - from + 1), to - 6), to),
    db.prepare("SELECT app, kind, game, CASE WHEN json_valid(pass) THEN json_extract(pass, '$.k') END AS pass, SUM(last >= ?1) AS n, SUM(COALESCE(seen, 0) >= ?2) AS live FROM players WHERE last >= ?1 OR seen >= ?2 GROUP BY 1, 2, 3, 4").bind(from * DAY, since),
    db.prepare("SELECT what, SUM(n) AS n FROM uses WHERE day BETWEEN ? AND ? GROUP BY what ORDER BY n DESC, what LIMIT 1500").bind(from, to),
  ])).map((r) => r.results);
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

function mostUsed({ headed, quiet }, look, used, starts) {
  const own = look.used, lists = own.count === "split" ? [["hand", "used"], ["on", "already"]] : [[own.count, "used"]];
  const cut = (name) => { const at = name.indexOf(": "); return at > 0 ? [name.slice(0, at), name.slice(at + 2)] : ["", name]; };
  const value = (n, bold) => {
    const share = starts > 0 && Math.min(100, Math.round((n / starts) * 100)), part = share === false ? "" : share === 0 ? "<1%" : share + "%";
    const all = own.value === "none" ? [] : own.value === "share" ? [part || big(n)] : own.value === "both" ? [big(n), part] : [big(n)];
    return all.filter(Boolean).map((x, i) => (bold && i === 0 ? `**${x}**` : x)).join(" \u00B7 ");
  };
  return lists.map(([count, id]) => {
    const rows = ranked(used, { ...own, count }).slice(0, own.many || look.top), head = headed(id), tall = rows.length > 0 ? rows[0][1] : 1;
    const twice = new Set(rows.map(([name]) => cut(name)[1]).filter((name, i, all) => all.indexOf(name) !== i));
    const draw = () => {
      const groups = own.names === "group" ? [...new Set(rows.map(([name]) => cut(name)[0]))].sort((a, b) => (a === "") - (b === "")) : [null];
      const plain = (text, most) => { const t = [...text.replace(/[\r\n`\u200b]+/g, " ")]; return t.length > most ? t.slice(0, most - 1).join("") + "\u2026" : t.join(""); };
      const said = (name, section) => (section !== null || (own.names === "short" && !twice.has(cut(name)[1])) ? cut(name)[1] : name);
      const wide = Math.min(26, Math.max(...rows.map(([name]) => [...said(name, groups[0])].length)));
      const parts = groups.map((section) => {
        const lines = rows.map(([name, n], i) => ({ name, n, i })).filter((x) => section === null || cut(x.name)[0] === section).map(({ name, n, i }) => {
          const text = said(name, section);
          if (own.shape === "bars") return `${plain(text, wide).padEnd(wide)} ${"\u2588".repeat(Math.max(1, Math.round((n / tall) * 6))).padEnd(6)} ${value(n)}`.trimEnd();
          const front = own.shape === "ranks" || (own.shape === "medals" && (quiet || i > 2)) ? `${i + 1}\\. ` : own.shape === "medals" ? ["\u{1F947}", "\u{1F948}", "\u{1F949}"][i] + " " : "";
          return `${front}${clean(text, 60)} ${value(n, own.shape !== "line")}`.trim();
        });
        const title = section === null ? "" : section || "Others";
        if (own.shape === "bars") return [title && plain(title, wide), ...lines].filter(Boolean).join("\n");
        if (own.shape === "line") return (title && `**${clean(title, 60)}:** `) + lines.join(", ");
        return [title && `**${clean(title, 60)}**`, ...lines].filter(Boolean).join("\n");
      });
      return own.shape === "bars" ? "```\n" + parts.join("\n\n") + "\n```" : parts.join(own.shape === "line" ? "\n" : own.names === "group" ? "\n\n" : "\n");
    };
    let text = rows.length > 0 ? draw() : "";
    while (text.length > 1500 / lists.length) {
      rows.pop();
      text = draw();
    }
    return text && [head, text].filter(Boolean).join("\n");
  }).filter(Boolean).join("\n\n");
}

async function board(db, draw, look, from, to, title, extra, more = {}) {
  const { face, card, button, named } = draw, has = (part) => look.stats.includes(part);
  const today = Math.floor(Date.now() / 1000 / DAY), span = to - from + 1;
  const [days, folk, used] = await history(db, from, to);
  const total = (name, a, b) => days.filter((d) => d.day >= a && d.day <= b).reduce((sum, d) => sum + d[name], 0);
  const now_ = Object.fromEntries(COUNTS.map((c) => [c, total(c, from, to)])), before = Object.fromEntries(COUNTS.map((c) => [c, total(c, from - span, from - 1)]));
  const peak = Math.max(0, ...days.filter((d) => d.day >= from && d.day <= to).map((d) => d.peak));
  const live = Math.max(more.online || 0, folk.reduce((sum, r) => sum + r.live, 0)), people = span === 1 ? now_.people : folk.reduce((sum, r) => sum + r.n, 0);
  const s = (n, one, more = one + "s") => `**${big(n)}** ${n === 1 ? one : more}`;
  const bare = folk.length === 0 && used.length === 0 && !days.some((d) => d.people > 0 || d.runs > 0), quiet = !!more.text && bare, begun = more.begun || {};
  const up = (name) => (!look.compare || (to === today && span === 1) ? "" : grew(now_[name], before[name]));
  const top = (name) => shares(folk, name, look.top).map(([what, n]) => [what, n + "%"]);
  const most = (kind) => used.filter((u) => u.what[0] === kind).slice(0, look.top).map((u) => [u.what.slice(1), big(u.n)]);
  const list = (spot, head, rows) => rows.length > 0 && `${face(spot)} **${head}**\n` + rows.map(([name, n]) => `${clean(name, 60)} **${n}**`).join("\n");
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
  const about = [has("features") && mostUsed(draw, look, used, now_.runs), has("events") && list("bell", "Your events", most("e")), [has("executors") && row("server", "Executors", top("app"), (name) => named(name)), has("devices") && row("player", "Devices", top("kind")), has("access") && row("key", "Trial or key", top("pass")), has("games") && row("rocket", "Games", top("game"))].filter(Boolean).join("\n")].filter(Boolean);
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
  const now = Math.floor(Date.now() / 1000), today = Math.floor(now / DAY);
  if (!hurry && !(await claim(db, 5, now, STATS_EVERY))) return null;
  const bot = await loadBot(db), place = bot.place || {}, tick = parse(bot.rows.tick, { at: now, day: today });
  const pace = await db.prepare("SELECT wait FROM pace WHERE id = 3").first();
  const { n, live: ours } = await db.prepare("SELECT COUNT(*) AS n, COALESCE(SUM(seen >= ?), 0) AS live FROM players").bind(now - Math.ceil(Math.max(ONLINE_EVERY, pace ? pace.wait : 0) * 2.5)).first();
  const draw = drawing(bot), base = parse(bot.rows.base, { day: 0, runs: {} });
  let others = plugged(bot).length > 1 && (place.stats || base.day !== today) ? await outside(db, null, bot, secret, draw) : {};
  const counted = Object.entries(others.back || {}).filter(([, s]) => s.starts !== null);
  if (counted.length > 0 && base.day !== today) {
    const whole = now % DAY < 3600, past = Object.fromEntries(Object.entries(base.past || {}).filter(([day]) => day > today - 35));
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
    if (tick.day < today && Math.floor((now % DAY) / 3600) < look.hour) done = false;
    else if (tick.day < today) {
      const send = (name, from, to, id, words) => quietly(async () => {
        if (tick[name] === to) return;
        const some = await db.prepare("SELECT COALESCE(SUM(runs), 0) AS n FROM days WHERE day BETWEEN ? AND ?").bind(from - 1, to).first();
        const runs = {};
        for (const [day, mine] of Object.entries(base.past || {})) if (day >= from && day <= to) for (const [id, n] of Object.entries(mine)) runs[id] = (runs[id] || 0) + n;
        const text = Object.entries(runs).filter(([, n]) => n > 0).map(([id, n]) => `${draw.face("@" + id)} **${SERVICES[id].name}:** **${big(n)}** ${n === 1 ? "start" : "starts"}`).join("\n");
        if (some.n > 0 || text) await discord(token, "POST", path, { ...(await board(db, draw, look, from, to, wording(bot, id), words, { front: front(bot, id), text, short: text, begun: told(bot, draw, {}).begun })), flags: 32768 });
        [tick[name], tick.message] = [to, null];
        await saveBot(db, "tick", tick);
      }, null).then((back) => { if (back === null) done = false; });
      if (look.weekly && tick.day < monday) await send("week", monday - 7, monday - 1, "weekly", `-# <t:${(monday - 7) * DAY + DAY / 2}:D> to <t:${(monday - 1) * DAY + DAY / 2}:D>, compared with the week before`);
      if (place.report) await send("sent", today - 1, today - 1, "daily", `-# <t:${(today - 1) * DAY + DAY / 2}:D>, compared with the day before`);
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
  if (what === "leave") return form("set|nyx|leave", "Leave things out", [{ id: "text", label: "One in each line", about: "A feature like Visuals: Fullbright, or a whole section like Visuals", most: 2500, long: true, start: bot.look.used.skip.join("\n") }]);
  const id = Object.hasOwn(WORDS, what) ? what : "new", w = WORDS[id], title = !Object.hasOwn(NEWS, id);
  return form("set|nyx|word:" + id, w.name.slice(0, 45), [
    { id: "text", label: "Words", about: title ? `Empty is normal${w.spot ? ", and - leaves it out" : ""}` : "The card behind this lists what you can use. Empty is normal", most: 300, long: true, start: bot.look.words[id] || normal(bot.look, id) },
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
  const today = Math.floor(Date.now() / 1000 / DAY);
  return (await db.prepare("SELECT what, SUM(n) AS n FROM uses WHERE day > ? AND substr(what, 1, 1) IN ('f', 'o', 'b') GROUP BY what ORDER BY n DESC LIMIT 1500").bind(today - 30).all()).results;
};
// what can be left out with a click: what already is, then what's used most
const countedNames = async (db, look) => [...new Set([...look.used.skip, ...ranked(await lately(db), { count: "both", skip: look.used.skip }).map(([name]) => name)])].slice(0, 25);
const EXAMPLE = [["fVisuals: Fullbright", 41], ["oVisuals: Fullbright", 63], ["bVisuals: Fullbright", 12], ["fMovement: Speed", 58], ["oFarm: Auto farm", 77], ["fFarm: Auto farm", 30], ["bFarm: Auto farm", 21], ["fMovement: Jump power", 26], ["oVisuals: Night sky", 19]].map(([what, n]) => ({ what, n }));

async function settings({ db, request, bot, secret, me, chief, later, tell }, key, values) {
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

  if (what === "go") [page, said] = [Object.hasOwn(PAGES, list[0] || arg) ? list[0] || arg : "home", ""];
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
    if (what === "release") tell(rule.oldest.trim() ? `${rule.tell ? "tells" : "stops"} copies of the script older than **${clean(rule.oldest.trim())}**` : "lets every version of the script work", "settings");
  } else if (what === "logs") {
    page = "log";
    await keep({ logs: some(LOGS) }, false);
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
  } else if (what === "counts" || what === "many" || what === "shape" || what === "value" || what === "names") {
    page = "used";
    const [name, from] = { counts: ["count", COUNTED], many: ["many", MANY], shape: ["shape", SHAPES], value: ["value", VALUES], names: ["names", NAMED] }[what], pick = one(from);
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
      if (what === "word" && text !== "" && text !== normal(look, arg) && (text !== "-" || (title && WORDS[arg].spot))) words[arg] = text.slice(0, 300);
      await keep({ words, faces });
    }
  } else if (what === "drop") {
    page = Object.hasOwn(WORDS, arg) ? "word:" + arg : "words";
    if (page !== "words" && !Object.hasOwn(NEWS, arg) && WORDS[arg].spot) await keep({ words: { ...look.words, [arg]: "-" } });
  } else if (what === "write") [page, said] = [Object.hasOwn(WORDS, list[0] || arg) ? "word:" + (list[0] || arg) : "words", ""];
  else if (what === "place") {
    page = "places";
    const more = arg === "roles" ? { roles: list.filter((id) => id !== bot.place.guild) } : ["log", "stats", "feed"].includes(arg) ? { [arg]: list[0] || "" } : null;
    if (more) {
      if (arg === "feed" && list[0] && bot.place.tells.length === 0) more.tells = QUICK.normal[2];
      said = (await move(more)) || said;
      tell(`changed ${arg === "roles" ? "who can use the bot" : "the bot's channels"}`, "settings");
    }
  } else if (what === "say") {
    page = "say";
    const more = arg === "channel" ? { channel: list[0] || "" } : arg === "role" ? { ping: list[0] && list[0] !== bot.place.guild ? list[0] : list[0] ? "everyone" : "" } : arg === "ping" && Object.hasOwn(PINGS, list[0] === "none" ? "" : list[0]) ? { ping: list[0] === "none" ? "" : list[0] } : arg === "kind" && one(SAYS) ? { kind: one(SAYS) } : arg === "who" ? { who: list[0] === "admins" ? "admins" : "staff" } : {};
    await keep({ say: { ...look.say, ...more } }, false);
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
  const now = Math.floor(Date.now() / 1000), today = Math.floor(now / DAY);
  const sample = (kind, more) => ({ kind, at: now - 120, user: "1", name: "StarryNoob", app: "Wave", phone: 1, game: "Blox Fruits", runs: kind === "new" ? 1 : 12, nyx: "K7QM-3XWD", job: "3f6c1b2e-8a4d-4c19-9b07-5d2e71c0a8f4", pass: JSON.stringify({ k: "trial", until: now + 3 * 3600, plan: "", at: "" }), n: 1, got: [], ...more, text: { key: "NYX-7KQ2M", given: "Linkvertise", wrong: "5", event: JSON.stringify(["Beat the boss", "in 3 minutes"]) }[kind] || "" });
  const [here, sub] = page.split(":");
  const samples = () => {
    const second = { user: "2", name: "PixelPia", app: "Delta", phone: 2, game: "Rivals", job: "a27e90d1-46bb-4f0e-8c35-19d84f7b6e02", runs: 1, pass: JSON.stringify({ k: "key", until: now + 30 * DAY, plan: "", at: bot.plugs.junkie ? "Junkie" : "" }) }, third = { user: "3", name: "Mango", app: "Potassium", runs: 40, pass: JSON.stringify({ k: "key", until: 0, plan: "Premium", at: "" }), at: now - 60 };
    const rows = [sample("start"), ...(look.merge ? [sample("start", { id: 2 })] : []), sample("new", second), sample("start", third)];
    return lettered(bot, draw, rows, 0).flat().join("\n");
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
      `Your bot has **${have.length}** of ${all.length} logos, for ${Object.keys(EXECUTORS).length} executors and the key services. A missing one is added by itself the first time it's needed.`, line,
      `**Your own:** ${mine.length > 0 ? mine.slice(0, 20).map((id) => `\`:${bot.shelf[id].name}:\``).join(" ") + (mine.length > 20 ? ` and ${mine.length - 20} more` : "") : "none yet"}`,
      `Add emojis on [Discord's page for your bot](https://discord.com/developers/applications/${bot.app.id}/emojis), then press **Look for new emojis**. One with an executor's name, like \`codex\`, is used for that executor. In your own words, write \`:codex:\`.`,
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
    const seen = await lately(db), row = await db.prepare("SELECT SUM(runs) AS n FROM days WHERE day > ?").bind(today - 30).first(), real = ranked(seen, { count: "both", skip: [] }).length > 0;
    return (real ? mostUsed(draw, look, seen, (row && row.n) || 0) + "\n-# The last 30 days." : mostUsed(draw, look, EXAMPLE, 120) + "\n-# An example, nothing was counted yet.").trim();
  };
  if (here === "used") {
    const own = look.used, shown = await countedNames(db, look), on = look.stats.includes("features");
    return show("used", "Most used", [`Each feature counts once every time someone starts your script.${on ? "" : "\n**It isn't shown right now.** Press **Show it in the stats**."}`, sub === "bare" ? "" : await asUsed()].filter(Boolean).join("\n\n"), [
      menu("counts", "What counts", COUNTED, [own.count]), menu("shape", "How it looks", SHAPES, [own.shape]), menu("value", "Numbers", VALUES, [own.value]), menu("names", "Names", NAMED, [own.names]), menu("many", "How many", MANY, [String(own.many)]),
      ...(shown.length > 0 ? [many("skip", "Nothing is left out", Object.fromEntries(shown.map((name) => [name, name])), own.skip, 0)] : []),
      [!on && go("Show it in the stats", "new", "shown", 3), go("Type what to leave out", "note", "form:leave"), go("Title and emoji", "star", "write:used"), own.count === "split" && go("Second title", "ok", "write:already")],
    ]);
  }
  if (here === "report") {
    const on = [bot.place.report && "daily", look.weekly && "weekly"].filter(Boolean), at = `<t:${today * DAY + look.hour * 3600}:t>`;
    return show("report", "Reports", bot.place.stats ? `${on.length > 0 ? `**On:** ${on.join(" and ")}, around ${at} your time` : "No reports right now."}\nThe weekly one comes on Mondays. Days start at midnight UTC.` : "Pick a stats channel under **Channels and staff** first. Reports go there.", [
      menu("reports", "No reports", { daily: ["Daily report", "Yesterday, compared with the day before"], weekly: ["Weekly report", "Last week, compared with the week before"] }, on, 0, 2),
      menu("hour", "When", Object.fromEntries(Array.from({ length: 24 }, (_, h) => ["h" + h, `Around ${String(h).padStart(2, "0")}:00 UTC`])), ["h" + look.hour]).map((m) => ({ ...m, options: m.options.map((o) => ({ ...o, value: o.value.slice(1) })) })),
      [go("Preview", "search", "see:report", 1)],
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
  if (here === "log") return show("log", "Staff log", `${bot.place.log ? `Goes to <#${bot.place.log}>.` : "Pick a channel for it under **Channels and staff** first."}\n**Writes down:** ${names(LOGS, look.logs)}\nIf the server has a problem, that's always written down.`, [many("logs", "Nothing", LOGS, look.logs, 0)]);
  if (here === "words") return show("words", "Words", "Pick a message, and write it the way you like.", [menu("write", "Pick a message", Object.fromEntries(Object.entries(WORDS).map(([k, w]) => [k, look.words[k] === "-" ? [w.name, "Left out"] : look.words[k] || look.faces[k] ? [w.name, "Yours"] : w.name])), [])]);
  if (here === "word") {
    const w = WORDS[sub], line = Object.hasOwn(NEWS, sub), words = wording(bot, sub, { keys: "a key", time: "30 days" });
    const text = line ? happened(bot, draw, sample(sub)) : words && `${w.spot ? draw.face(front(bot, sub)) + " " : ""}${words}`, some = w.can.filter((c) => !["bot"].includes(c) || !line);
    return show("words", w.name, [text || "Left out.", `**You can use:** ${some.length > 0 ? some.map((c) => `\`{${c}}\``).join(" ") + ", and " : ""}emojis like \`:delta:\``, look.length !== "full" && w.short && "This is the short version, because **Activity lines** is set to short."].filter(Boolean).join("\n\n"), [
      [go("Change it", "note", "form:" + sub, 1), !line && w.spot && look.words[sub] !== "-" && go("Leave it out", "off", "drop:" + sub), (look.words[sub] || look.faces[sub]) && go("Back to normal", "reset", "plain:" + sub), go("Other messages", "list", "go:words")],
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
    return show("say", "Announcements", "What **/announce** starts with. Whoever writes one can still change it, and always sees it first.", [
      "**Channel**", [{ type: 8, custom_id: "set|nyx|say:channel", placeholder: "Ask every time", channel_types: [0, 5], min_values: 0, max_values: 1, ...(mine.channel ? { default_values: [{ id: mine.channel, type: "channel" }] } : {}) }],
      "**Who gets pinged**", menu("say:ping", "Nobody", pingList(), [role ? "role" : mine.ping || "none"]),
      ...(role || mine.ping === "role" ? [[{ type: 6, custom_id: "set|nyx|say:role", placeholder: "Which role", min_values: 0, max_values: 1, ...(role ? { default_values: [{ id: mine.ping, type: "role" }] } : {}) }]] : []),
      "**Starts as**", menu("say:kind", "Pick one", Object.fromEntries(Object.entries(SAYS).map(([k, [name, , , about]]) => [k, [name, about]])), [mine.kind]),
      "**Who can post them**", menu("say:who", "Pick one", { staff: ["All your staff", "Everyone who can use the bot"], admins: ["Only admins", "Admins of this Discord server"] }, [mine.who]),
      [button("Write one", "bell", "post|nyx|form:new", 1)],
    ]);
  }
  if (here === "places") {
    const spot = (id, placeholder) => [{ type: 8, custom_id: "set|nyx|place:" + id, placeholder, channel_types: [0, 5], min_values: 0, max_values: 1, ...(bot.place[id] ? { default_values: [{ id: bot.place[id], type: "channel" }] } : {}) }];
    return show("places", "Channels and staff", "", [
      "**Staff log:** what your staff does with the bot", spot("log", "No channel"),
      "**Stats:** one message that stays up to date", spot("stats", "No channel"),
      "**Activity:** who plays and what they do, as it happens", spot("feed", "No channel"),
      "**Staff:** who can use the bot, besides admins. Not a role your customers have",
      [{ type: 6, custom_id: "set|nyx|place:roles", placeholder: "Only admins", min_values: 0, max_values: 25, ...(bot.place.roles.length > 0 ? { default_values: bot.place.roles.map((id) => ({ id, type: "role" })) } : {}) }],
    ]);
  }
  if (here === "ask") return card("warn", "Back to normal?", ["Your colors, words and choices go back to how they were at the start. Channels and staff stay."], [[go("Back to normal", "reset", "normal", 4), go("Keep mine", "ok", "go:home")]], RED);
  if (here === "see") {
    const back = [go("Back", "list", "go:" + (["stats", "report", "lines", "used"].includes(sub) ? sub : "feed"), 1)];
    const body = sub === "stats" ? await board(db, draw, look, today, today, wording(bot, "live"), "-# A preview, only you see it.", { ...(await outside(db, request, bot, secret, draw)), front: front(bot, "live") })
      : sub === "report" ? await board(db, draw, look, today - 1, today - 1, wording(bot, "daily"), "-# A preview, only you see it.", { front: front(bot, "daily") })
        : sub === "used" ? draw.card(front(bot, "live"), wording(bot, "live"), [await asUsed()])
        : draw.log("feed", [sub === "lines" ? samples() : lettered(bot, draw, (bot.place.tells.length > 0 ? bot.place.tells : ["new"]).map((kind, i) => sample(kind, { id: i, ...(["new", "start", "open", "trial", "key"].includes(kind) ? { user: "u" + i } : {}), name: ["StarryNoob", "PixelPia", "Mango", "Lunar_K"][i % 4] })), 0).flat().slice(0, 30).join("\n"), "-# A preview, only you see it."]);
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
  const { components } = drawing(bot).card(spot, body.title, [body.text], [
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
  const now = Math.floor(Date.now() / 1000), { say } = bot.look;
  return { id: Array.from(crypto.getRandomValues(new Uint8Array(10)), (b) => LETTERS[b % LETTERS.length]).join("").toLowerCase(), made: now, who: String(who), state: 0, at: now, channel: channel || say.channel, message: "", body: { kind: say.kind, ping: say.ping === "role" ? "" : say.ping, ...body } };
}

const NO_CHANNEL = "The bot can't write in that channel. In Discord, open the channel's settings, then Permissions, and add the bot.";
async function publish(db, bot, secret, row) {
  if (!row.channel) throw trouble("Pick a channel first.");
  const token = await unseal(bot.rows.token, secret), old = row.state === 2 && row.message, path = `/channels/${row.channel}/messages`;
  const back = await discord(token, old ? "PATCH" : "POST", old ? `${path}/${row.message}` : path, poster(bot, row.body));
  if (old && back.status === 404) throw trouble("Someone deleted this message in Discord.");
  if (back.status === 403 || back.status === 404) throw trouble(NO_CHANNEL);
  if (!back.ok) throw trouble(row.body.picture || row.body.link ? "Discord didn't take it. Check the links of the picture and the button." : "Discord didn't take it. Try again in a moment.");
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
  await db.prepare("DELETE FROM posts WHERE id = ?").bind(row.id).run();
}

async function due(db, secret) {
  const { results } = await db.prepare("SELECT id FROM posts WHERE state = 1 AND at <= ? ORDER BY at LIMIT 5").bind(Math.floor(Date.now() / 1000)).all();
  if (results.length === 0) return;
  const bot = await loadBot(db);
  for (const { id } of results) {
    const mine = await db.prepare("UPDATE posts SET state = 3 WHERE id = ? AND state = 1").bind(id).run();
    if (mine.meta.changes === 0) continue;
    const row = await onePost(db, id);
    try {
      if (!bot.app) throw trouble("No bot is connected.");
      await publish(db, bot, secret, row);
    } catch (problem) {
      if (!problem.say) console.error(problem);
      const why = problem.say || "Something went wrong.";
      await keepPost(db, { ...row, state: 4, body: { ...row.body, why } });
      if (bot.app && bot.place && bot.place.log) await quietly(async () => discord(await unseal(bot.rows.token, secret), "POST", `/channels/${bot.place.log}/messages`, { ...drawing(bot).card("warn", "An announcement wasn't posted", [`**${clean(row.body.title || row.body.text, 80)}**\n${clean(why)}\nType **/announce list** to try again.`], [], RED), flags: 32768 }));
    }
  }
}

function postForm(row, how = "new") {
  const b = row ? row.body : {};
  return form("post|nyx|write:" + (row ? row.id : how), "Announcement", [
    { id: "title", label: "Title", most: 150, start: b.title }, { id: "text", label: "Text", about: "**bold**, lists and links work like in a normal message", most: 3000, long: true, start: b.text },
    { id: "picture", label: "Picture", about: "Its link, if you want one", most: 500, start: b.picture, hint: "https://" }, { id: "link", label: "Button", about: "Where it leads, if you want one", most: 500, start: b.link, hint: "https://" }, { id: "words", label: "Words on the button", most: 60, start: b.words, hint: "Open" },
  ]);
}

async function announce({ db, bot, secret, me, chief, pings, draw, tell }, key, values) {
  const { face, button, card } = draw, [what, id = "", arg = "", spot = ""] = key.split(":"), { say } = bot.look, list = values.list || [];
  if (say.who === "admins" && !chief) throw trouble("Only admins of this Discord server can post announcements.");
  const go = (text, icon, to, style) => button(text, icon, "post|nyx|" + to, style), called = (row) => clean(row.body.title || row.body.text, 80), now = Math.floor(Date.now() / 1000);
  const menu = (to, placeholder, from, chosen) => ({ type: 1, components: [{ type: 3, custom_id: "post|nyx|" + to, placeholder, options: Object.entries(from).map(([value, [name, about]]) => ({ value, label: name, description: about, default: value === chosen })) }] });
  const ends = [go("All announcements", "list", "list"), button("Panel", "list", "panel")];
  const needPing = () => {
    if (!pings) throw trouble("You can't ping everyone or a role in this server yourself, so the bot won't do it for you.");
  };

  if (what === "list") {
    const { results } = await db.prepare("SELECT * FROM posts WHERE state > 0 ORDER BY state = 1 DESC, at DESC LIMIT 10").all(), rows = results.map((row) => ({ ...row, body: parse(row.body, {}) }));
    const when = (row) => (row.state === 1 ? `goes out <t:${row.at}:R>` : row.state === 2 ? `<t:${row.at}:R>` : "wasn't posted");
    return card("bell", "Announcements", [rows.map((row) => `**${called(row)}** ${row.channel ? `<#${row.channel}> ` : ""}${when(row)}`).join("\n") || "Nothing yet. Write one, look at it, then post it."], [
      rows.length > 0 ? [{ type: 3, custom_id: "post|nyx|open", placeholder: "Open one", options: rows.map((row) => ({ label: (row.body.title || row.body.text || "?").replace(/\s+/g, " ").slice(0, 100), value: row.id, description: [(SAYS[row.body.kind] || SAYS.news)[0], { 1: "not posted yet", 2: "posted" }[row.state] || "didn't work"].join(", ") })) }] : [],
      [go("Write one", "new", "form:new", 3), button("Panel", "list", "panel")],
    ]);
  }

  let row = what === "write" && id === "new" ? null : await onePost(db, what === "open" ? list[0] : id), said = "";
  if (what === "write") {
    if (!row) row = await keepPost(db, newPost(bot, me, written(values, { ...(Object.hasOwn(SAYS, arg) ? { kind: arg } : {}) }), /^\d+$/.test(spot) ? spot : ""));
    else {
      row.body = written(values, row.body);
      if (row.state === 2) {
        await publish(db, bot, secret, row);
        tell(`changed the announcement **${called(row)}**`, "posts");
        said = "Changed.";
      } else await keepPost(db, row);
    }
    if (row.body.ping && !pings) row = await keepPost(db, { ...row, body: { ...row.body, ping: "" } });
  } else if (what === "kind" && Object.hasOwn(SAYS, list[0])) await keepPost(db, Object.assign(row, { body: { ...row.body, kind: list[0] } }));
  else if (what === "where") {
    const type = ((values.resolved || {}).channels || {})[list[0]];
    await keepPost(db, Object.assign(row, { channel: list[0] || "", body: { ...row.body, share: !!type && type.type === 5, follow: !!type && type.type === 5 } }));
  } else if (what === "share") await keepPost(db, Object.assign(row, { body: { ...row.body, share: arg === "on" } }));
  else if (what === "ping" || what === "role") {
    const next = what === "ping" ? (list[0] === "none" ? "" : list[0]) : list[0] === bot.place.guild ? "everyone" : list[0] || "";
    if (next) needPing();
    if (what === "role" ? next === "" || next === "everyone" || /^\d+$/.test(next) : Object.hasOwn(PINGS, next)) await keepPost(db, Object.assign(row, { body: { ...row.body, ping: next } }));
  } else if (what === "send") {
    if (row.state === 2) throw trouble("It's posted already.");
    if (row.body.ping === "role") throw trouble("Pick the role first, or ping nobody.");
    if (row.body.ping) needPing();
    const { why, ...body } = row.body;
    row = await publish(db, bot, secret, { ...row, state: 0, body });
    tell(`posted the announcement **${called(row)}** in <#${row.channel}>`, "posts");
    said = "Posted.";
  } else if (what === "later") {
    const wait = readTime(values.time || "");
    if (!wait) throw trouble("Type how long from now, like 30m, 3h or 2d.");
    if (!row.channel) throw trouble("Pick a channel first.");
    if (row.body.ping === "role") throw trouble("Pick the role first, or ping nobody.");
    if (row.body.ping) needPing();
    await keepPost(db, Object.assign(row, { state: 1, at: now + wait }));
    tell(`set the announcement **${called(row)}** for <t:${row.at}:f>`, "posts");
  } else if (what === "stop") {
    if (row.state === 1) await keepPost(db, Object.assign(row, { state: 0, made: now, at: now }));
  } else if (what === "gone") return card("warn", row.state === 2 ? "Delete this announcement?" : "Throw it away?", [`**${called(row)}**\n${row.state === 2 ? "It goes away in Discord too." : "Nobody has seen it yet."}`], [[go(row.state === 2 ? "Delete it" : "Throw it away", "trash", "gone-sure:" + row.id, 4), go("Keep it", "ok", "see:" + row.id)]], RED);
  else if (what === "gone-sure") {
    await dropPost(db, bot, secret, row);
    if (row.state === 2) tell(`deleted the announcement **${called(row)}**`, "posts");
    return card("ok", row.state === 2 ? "Deleted" : "Thrown away", ["It's gone."], [[go("Write one", "new", "form:new", 3), ...ends]], GREEN);
  }

  const body = poster(bot, row.body), about = [said && `${face("ok")} ${said}`], sent = row.state === 2;
  if (sent) about.push(`${face("bell")} Posted in <#${row.channel}> <t:${row.at}:R>.`);
  else if (row.state === 1) about.push(`${face("time")} Goes out in <#${row.channel}> <t:${row.at}:R>, at <t:${row.at}:f>.`);
  else about.push(row.state === 4 ? `${face("warn")} It wasn't posted: ${clean(row.body.why || "")}` : "-# This is how it looks. Only you see it so far.");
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
  rows.push({ type: 1, components: buttons }, { type: 1, components: [...(!sent && row.body.follow ? [row.body.share ? go("Servers that follow get it too", "ok", `share:${row.id}:off`) : go("Only this server gets it", "off", `share:${row.id}:on`)] : []), ...ends] });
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
    await api.unban(key);
    return { at: service };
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
  const row = await db.prepare("SELECT name FROM blocks WHERE what = ?").bind(what).first();
  if (!row) throw trouble("They aren't blocked.");
  await db.prepare("DELETE FROM blocks WHERE what = ?").bind(what).run();
  await lift(ctx, what);
  return { name: (what[0] === "d" ? "Nyx ID " : "") + row.name };
}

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

async function folkOf(ctx, find) {
  const { db, bot } = ctx, typed = String(find || "").trim().replace(/^@/, ""), hwid = HWID.test(typed), wanted = typed.toLowerCase();
  const back = await (await people(db, { do: "players", find: hwid ? (await nyxOf(db, typed)) || typed : typed })).json();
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

async function act({ db, request, bot, secret, me, chief, pings, draw, later }, name, id, values, more = {}) {
  const tell = (words, kind = "keys") => later(() => logged(bot, secret, kind, `<@${me}> ${words}`));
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
  if (name === "post" || name === "announce") return announce({ db, bot, secret, me, chief, pings, draw, tell }, name === "post" ? String(more.key) : "list", values);
  const home = () => [button("Panel", "list", "panel")];
  const needs = (api, what, which = service) => {
    if (!can(api, what, which)) throw cannot(what, which);
  };
  const devices = async (which, list) => {
    const some = (list || []).slice(0, 3), same = await Promise.all(some.map((d) => nyxOf(db, d)));
    return some.length > 0 && `**${SERVICES[which].name} ${list.length === 1 ? "HWID" : "HWIDs"}:** ${some.map((d, i) => `\`${d.replaceAll("`", "").slice(0, 128)}\`${same[i] ? `, the same device as the Nyx ID \`${same[i]}\`` : ""}`).join("\n")}${list.length > 3 ? `\nand ${list.length - 3} more` : ""}`;
  };
  const keyCard = async (api, k, said, which = service) => {
    const go = (what) => `${what}|${which}|${k.id}`;
    const small = go("remove-sure").length <= 100, may = (what) => can(api, what, which);
    const facts = [["Note", k.note], ["Used by", Array.isArray(k.who) || k.who === null ? "" : k.who || "Nobody yet"], ["Lasts", k.lasts], ["Time left", k.off ? "Turned off" : k.left], ...(k.extra || [])].filter(([, v]) => v !== undefined && v !== null && v !== "").map(([n, v, plain]) => `**${n}:** ${plain ? v : clean(v)}`);
    if (Array.isArray(k.who)) facts.splice(1, 0, "**Used by:** " + (k.who.map((w) => (/^<@\d+>$/.test(w) ? w : clean(w))).join(", ") || "Nobody yet"));
    return card("key", "Key" + on(which), [said && `${face("ok")} ${said}`, `\`${k.title.replaceAll("`", "")}\``, [...facts, await devices(which, k.devices)].filter(Boolean).join("\n")], small ? [
      [k.off ? may("on") && button("Turn on", "on", go("on"), 3) : may("off") && button("Turn off", "off", go("off")), may("more") && button("Add time", "time", go("more")), k.tied && may("free") && button("Free it", "reset", go("free")), k.tied && may("ban") && button(api.banHwid ? "Ban device" : "Ban key", "ban", go("bankey"), 4), may("remove") && button("Delete", "trash", go("remove"), 4)],
      [may("edit") && button("Change", "note", go("edit")), may("premium") && button(k.premium ? "Make it standard" : "Make it premium", "star", go(k.premium ? "standard" : "premium")), ...home()],
    ] : [home()], k.off ? RED : EMBER);
  };
  const reload = async (api, key, said, which = service) => {
    const k = await api.get(key);
    if (!k) throw trouble("This key is gone.");
    return keyCard(api, k, said, which);
  };
  const keyList = (title, lists, { rows = [], note, empty } = {}) => {
    const all = lists.length > 1, full = lists.filter((l) => l.keys.length > 0), most = Math.floor(25 / Math.max(1, full.length)), about = (k) => [k.note, k.off ? "Turned off" : k.left].filter(Boolean).join(", ");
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
    const [ours, here, { back, missing }] = await Promise.all([db.batch([
      db.prepare("SELECT COUNT(*) AS n, COALESCE(SUM(off = 0 AND account IS NOT NULL AND (until IS NULL OR until > ?)), 0) AS live FROM keys").bind(now),
      db.prepare("SELECT COUNT(*) AS n, COALESCE(SUM(last >= ?), 0) AS today FROM players").bind(now - DAY),
      db.prepare("SELECT COUNT(*) AS n FROM blocks WHERE until IS NULL OR until > ?").bind(now),
      db.prepare("SELECT COUNT(*) AS n FROM trials WHERE began > 0"),
    ]), online(db), sums(db, request, bot, secret)]);
    const [keys, folk, stops, tests] = ours.map((r) => r.results[0]), rest = Object.values(back), add = (what) => rest.reduce((sum, s) => sum + (s[what] || 0), 0);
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
    const all = { new: ["new", alone ? "new|nyx" : "new|all", 3], find: ["search", alone ? "find|nyx" : "find|all"], keys: ["key", alone ? "keys|nyx|0" : "keys|all|0"], online: ["online", alone ? "online|nyx" : "online|all"], stats: ["stats", "stats|nyx|1"], players: ["player", "players||0"], ban: ["ban", "ban", 4], bans: ["off", alone ? "bans|nyx|0" : "bans|all|0"], say: ["bell", "post|nyx|list"], refresh: ["refresh", "panel|nyx"] };
    const buttons = Object.keys(BUTTONS).filter((b) => bot.look.buttons.includes(b) && !(always && ((b === "new" && !does(bot, always, "make")) || (b === "keys" && !does(bot, always, "list"))))).map((b) => button(BUTTONS[b], ...all[b]));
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
    tell(`made ${many}${label}, ${long}${values.for ? `, for <@${values.for}>` : ""}`);
    return card("ok", (made.length === 1 ? "Your new key" : "Your new keys") + label, [block, `${face("time")} **${long}**${note ? `\n${face("note")} ${api.noNotes ? `${SERVICES[service].name} doesn't keep notes.` : clean(note, 60)}` : ""}`, made.length < count && `${face("warn")} Only ${made.length} of ${count} worked. Try again for the rest.`, sent, service === "nyx" && "-# Copy it now. The server only keeps a scrambled version."], [[button("Another one", "new", `new|${linked.length > 1 ? "all" : service}`, 3), ...home()]], GREEN);
  }

  if (name === "find") {
    const text = (values.key || "").trim();
    if (text === "") throw trouble("Type a key first.");
    if (service !== "all") needs(await open(), "find");
    const search = await finder(db, text);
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
    await api.premium(more.key, name === "premium");
    tell(`made a key ${name}${label}`);
    return reload(api, more.key, `It's a ${name} key now.`);
  }

  if (name === "edit") {
    const api = await open();
    needs(api, "edit");
    const next = edited(values);
    await api.edit(more.key, next);
    tell(`changed a key${label}`);
    return reload(api, more.key, "Saved.");
  }

  if (["on", "off", "free"].includes(name)) {
    const api = await open();
    needs(api, name);
    await api[name](more.key);
    const said = { on: "Turned on.", off: "Turned off.", free: "Someone else can use it now." }[name];
    tell({ on: "turned a key on", off: "turned a key off", free: "freed a key" }[name] + label);
    return reload(api, more.key, said);
  }

  if (name === "more") {
    const api = await open(), add = seconds(values.time);
    needs(api, "more");
    if (add === 0) throw trouble("Type how much time to add, like 7d.");
    await api.more(more.key, add);
    tell(`added ${sayTime(add)} to a key${label}`);
    return reload(api, more.key, `Added ${sayTime(add)}.`);
  }

  if (name === "remove") return card("warn", "Delete this key?", ["This can't be undone. Turn it off instead if you're not sure."], [[button("Delete it", "trash", `remove-sure|${service}|${more.key}`, 4), button("Keep it", "key", `open|${service}|${more.key}`)]], RED);
  if (name === "open") return reload(await open(), more.key);
  if (name === "remove-sure") {
    const api = await open();
    needs(api, "remove");
    await api.remove(more.key);
    tell("deleted a key" + label);
    return card("ok", "Key deleted", ["It doesn't open anything anymore."], [home()], GREEN);
  }

  if (name === "bankey") {
    const api = await open();
    needs(api, "ban");
    const lasts = seconds(values.time, 0);
    await api.ban(more.key, { reason: (values.reason || "").trim(), lasts });
    const what = api.banHwid ? "HWID" : "key";
    tell(api.banHwid ? `banned the HWID of a key${label}` : `banned a key${label}`, "bans");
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
    tell(`blocked **${kind}${clean(called)}**, ${long}${reason ? ": " + clean(reason) : ""}`, "bans");
    return card("ban", "Blocked", [`**${kind}${clean(called)}**\n**Time:** ${long}\n**Reason:** ${clean(reason || NO_REASON)}`, back.what && (logged ? "They see this the next time they start your script. With **Analytics** turned on, also while they're playing." : back.at.length === 0 && "This only counts once your script has the **player log**."), also], [[back.what && button("Undo", "unban", `unban|nyx|${back.what}`), ...home()]], RED);
  }

  if (name === "unban") {
    let key = values.who || more.key || "";
    if (linked.includes(key.split(":")[0])) [service, key] = split(key);
    else if (service === "all") service = "nyx";
    const label = on(service);
    const done = await unshut(ctx, key, service);
    if (done.there) {
      tell(`unblocked the HWID **${clean(cut(key))}** on ${done.there.join(" and ")}`, "bans");
      return card("unban", "Unblocked", [`This HWID can be used on **${done.there.join("** and **")}** again.`], [home()], GREEN);
    }
    if (done.name) {
      tell(`unblocked **${clean(done.name)}**`, "bans");
      return card("unban", "Unblocked", [`**${clean(done.name)}** can use your script again.`], [[button("Blocked", "off", `bans|${linked.length > 1 ? "all" : "nyx"}|0`), ...home()]], GREEN);
    }
    tell("unbanned a device" + label, "bans");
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
    if (String(values.pick).includes(":")) return person(...split(values.pick));
    const back = await own({ do: "players", find: values.pick });
    const one = back.players.find((p) => p.user === values.pick);
    if (!one) throw trouble("This player isn't on the list anymore.");
    return player(one);
  }

  if (name === "stats") {
    const span = [1, 7, 30].find((n) => n === Number(values.time || more.key)) || 1, today = Math.floor(Date.now() / 1000 / DAY);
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
    tell(`gave the Nyx ID \`${row.id || "?"}\` a new free trial`, "trials");
    return card("trial", "New free trial", [`The Nyx ID \`${row.id || "?"}\` can start again from zero.`], [home()], GREEN);
  }
  throw trouble("This button is from an older version. Open /panel again.");
}

const CAN = ["make", "find", "list", "on", "off", "free", "more", "ban", "premium", "edit", "remove", "online", "bans", "people"];

async function desk({ db, request, secret, later }, ask) {
  const bot = await loadBot(db), ctx = { db, request, bot, secret }, linked = plugged(bot), what = String(ask.what), now = Math.floor(Date.now() / 1000), today = Math.floor(now / DAY);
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
  const tell = (text, kind = "keys") => later(() => logged(bot, secret, kind, `**Nyx app:** ${text}`));
  const on = (id) => (linked.length > 1 ? ` on ${SERVICES[id].name}` : ""), says = (missing) => missing.map((m) => ({ at: m.id, say: m.say }));
  const full = async (k) => k && { ...k, same: k.devices && k.devices.length > 0 ? await Promise.all(k.devices.slice(0, 10).map((d) => nyxOf(db, d))) : [] };

  if (what === "home") {
    const [ours, here, { back, missing }] = await Promise.all([db.batch([
      db.prepare("SELECT COUNT(*) AS n, COALESCE(SUM(off = 0 AND account IS NOT NULL AND (until IS NULL OR until > ?)), 0) AS live FROM keys").bind(now),
      db.prepare("SELECT COUNT(*) AS n, COALESCE(SUM(last >= ?), 0) AS today FROM players").bind(now - DAY),
      db.prepare("SELECT COUNT(*) AS n FROM blocks WHERE until IS NULL OR until > ?").bind(now),
      db.prepare("SELECT COUNT(*) AS n FROM trials WHERE began > 0"),
      db.prepare("SELECT COALESCE(SUM(runs), 0) AS n, COALESCE(SUM(CASE WHEN day = ? THEN runs END), 0) AS today FROM days").bind(today),
    ]), online(db), sums(db, request, bot, secret)]);
    const [keys, folk, stops, tests, runs] = ours.map((r) => r.results[0]), rest = Object.values(back), add = (k) => rest.reduce((sum, s) => sum + (s[k] || 0), 0), base = parse(bot.rows.base, null);
    const held = Object.values(await heldBans(db)).reduce((sum, m) => sum + Object.values(m).flat().length, 0);
    const services = await Promise.all(linked.map(async (id) => {
      const lost = missing.find((m) => m.id === id), api = await opened(db, request, bot, secret, id).catch(() => null);
      return {
        id, name: SERVICES[id].name, can: api ? CAN.filter((c) => allows(bot, api, id, c)) : [], filters: !!(api && api.filters), hwid: !!(api && api.banHwid), notes: !(api && api.noNotes), places: ((bot.plugs[id] && bot.plugs[id].places) || []).map((p) => ({ id: p.id, name: p.name, about: p.about })),
        sum: id === "nyx" ? { keys: keys.n, used: keys.live, online: here.total, blocked: stops.n, starts: runs.n } : back[id] || null, begun: id === "nyx" ? runs.today : back[id] ? startsToday(base, id, back[id].starts) : null, ...(lost ? { problem: lost.say } : {}),
      };
    }));
    const begun = services.map((s) => s.begun).filter((n) => n !== null);
    return ok({
      version: VERSION, main: mainOf(bot), bot: bot.app ? { name: bot.app.name, ready: !!bot.place, problem: (gate && gate.problem) || "" } : null, services,
      more: Object.entries(SERVICES).filter(([id, x]) => x.fields && !x.old && !linked.includes(id)).map(([id, x]) => ({ id, name: x.name, fields: x.fields })),
      now: { keys: keys.n + add("keys"), used: rest.some((s) => s.used === null && s.keys !== null) ? null : keys.live + add("used"), online: Math.max(here.total, ...rest.map((s) => s.online || 0)), today: folk.today, players: folk.n, blocked: Math.max(stops.n, stops.n + add("blocked") - held), trials: tests.n, begun: begun.reduce((a, b) => a + b, 0), starts: runs.n + add("starts") },
      log: runs.n > 0 || folk.n > 0, filled: bot.look.filled,
    });
  }

  if (what === "stats") {
    const span = [7, 30, 90].includes(ask.days) ? ask.days : 7, from = today - span + 1, [days, folk, used] = await history(db, from, today), base = parse(bot.rows.base, null);
    const zero = Object.fromEntries(COUNTS.map((c) => [c, 0])), sum = (a, b) => days.filter((d) => d.day >= a && d.day <= b).reduce((all, d) => Object.fromEntries(COUNTS.map((c) => [c, c === "peak" ? Math.max(all[c], d[c]) : all[c] + d[c]])), zero);
    const ways = Object.fromEntries(["both", "hand", "on"].map((count) => [count, ranked(used, { count, skip: bot.look.used.skip }).slice(0, 10)]));
    const most = (kind) => used.filter((u) => u.what[0] === kind).slice(0, 10).map((u) => [u.what.slice(1), u.n]), { begun } = told(bot, drawing(bot), await quietly(async () => (await sums(db, request, bot, secret)).back, {}));
    return ok({
      from, days: Array.from({ length: span }, (_, i) => ({ ...zero, ...(days.find((d) => d.day === from + i) || {}), day: from + i, others: begun[from + i] ?? null })), sum: { ...sum(from, today), folk: folk.reduce((n, r) => n + r.n, 0) }, before: sum(from - span, from - 1), counted: !!base,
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
    const made = await api.make({ count, lasts, note, place: words(ask.place) || spotOf(bot, service) });
    tell(`made ${made.length === 1 ? "a key" : made.length + " keys"}${on(service)}, ${lasts > 0 ? sayTime(lasts) : "Lifetime"}`);
    return ok({ made, lasts: lasts > 0 ? sayTime(lasts) : "Lifetime" });
  }

  if (what === "change") {
    const { service, act: way } = ask, id = words(ask.id, 300), values = ask.values && typeof ask.values === "object" ? Object.fromEntries(Object.entries(ask.values).map(([k, v]) => [k, words(v)])) : {};
    if (!["on", "off", "free", "more", "ban", "premium", "standard", "edit", "remove"].includes(way)) return answer({ ok: false, message: "Unknown request." }, 400);
    const api = await open(service, way === "standard" ? "premium" : way);
    if (way === "more") {
      const add = seconds(values.time);
      if (add === 0) throw trouble("Type how much time to add, like 7d.");
      await api.more(id, add);
      tell(`added ${sayTime(add)} to a key${on(service)}`);
    } else if (way === "ban") {
      const lasts = seconds(values.time, 0);
      await api.ban(id, { reason: values.reason || "", lasts });
      tell(`banned ${api.banHwid ? "the HWID of a key" : "a key"}${on(service)}`, "bans");
    } else if (way === "edit") {
      await api.edit(id, edited(values));
      tell(`changed a key${on(service)}`);
    } else if (way === "premium" || way === "standard") {
      await api.premium(id, way === "premium");
      tell(`made a key ${way}${on(service)}`);
    } else {
      await api[way](id);
      tell({ on: "turned a key on", off: "turned a key off", free: "freed a key", remove: "deleted a key" }[way] + on(service));
      if (way === "remove") return ok({ gone: true });
    }
    return ok({ key: await full(await quietly(() => api.get(id), null)) });
  }

  const forApp = (job) => (bot.look.jobs.includes("app") && job) || "";
  if (what === "players") {
    const { players, extra, total, sums: count, missing } = await folkOf(ctx, words(ask.find, 200));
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
      tell(rule.oldest ? `${rule.tell ? "tells" : "stops"} copies of the script older than **${clean(rule.oldest)}**` : "lets every version of the script work", "settings");
    }
    return ok(await versions(db));
  }

  if (what === "bans") {
    const { all, missing } = await shutOut(ctx);
    return ok({ bans: all.slice(0, 500), total: all.length, missing: says(missing) });
  }

  if (what === "ban") {
    const lasts = seconds(words(ask.time), 0), reason = words(ask.reason), back = await shut(ctx, words(ask.who, 130), { reason, lasts }), kind = back.hwid ? (back.nyx ? "Nyx ID " : "HWID ") : back.what[0] === "d" ? "Nyx ID " : "", name = kind + (back.hwid && !back.nyx ? cut(back.hwid) : back.name);
    tell(`blocked **${clean(name)}**, ${lasts > 0 ? sayTime(lasts) : "Permanent"}${reason ? ": " + clean(reason) : ""}`, "bans");
    return ok({ name, same: back.hwid ? back.nyx : "", also: back.at.map((g) => ({ name: SERVICES[g.id].name, n: g.n, keys: g.keys === true, sure: g.sure })), unknown: back.unknown.map((id) => SERVICES[id].name), missing: says(back.missing) });
  }

  if (what === "unban") {
    const [first, ...rest] = words(ask.id, 200).split(":"), known = Object.hasOwn(SERVICES, first) && rest.length > 0, service = known ? at(first) : "nyx", back = await unshut(ctx, known ? rest.join(":") : first, service);
    tell(back.name ? `unblocked **${clean(back.name)}**` : back.there ? `unblocked a HWID on ${back.there.join(" and ")}` : `unbanned a device${on(service)}`, "bans");
    return ok({ name: back.name || "", there: back.there || [] });
  }

  if (what === "plug" || what === "unplug") {
    const back = await botAdmin(request, db, { ...(ask.values && typeof ask.values === "object" ? ask.values : {}), do: what, id: ask.id }, secret);
    if (back.ok) tell(`${what === "plug" ? "connected" : "disconnected"} ${SERVICES[ask.id].name}`, "settings");
    return back;
  }

  if (what === "settings") {
    if (!bot.app || !bot.place) throw trouble("Messages need a Discord bot. This server has none yet.");
    const key = words(ask.key, 80) || "go:home", from = ask.values && typeof ask.values === "object" ? ask.values : {}, values = {};
    for (const [k, v] of Object.entries(from)) if (k === "list" ? Array.isArray(v) && v.length <= 25 && v.every((x) => typeof x === "string") : typeof v === "string") values[k] = k === "list" ? v : v.slice(0, k === "text" ? 2500 : 500);
    if (key.startsWith("form:")) return ok({ form: settingsForm(bot, key.slice(5)).data });
    const { components } = signed(await settings({ db, request, bot, secret, me: "", chief: true, later, tell }, key, values));
    return ok({ card: components, bot: bot.app.name, said: bot.said, page: bot.page, colors: Object.fromEntries(Object.entries(THEMES).map(([id, [, color]]) => [id, hex(color)])) });
  }

  if (["posts", "post", "unpost"].includes(what)) {
    if (!bot.app || !bot.place) throw trouble("Announcements need a Discord bot. This server has none yet.");
    const shape = (row) => ({ id: row.id, state: ["draft", "waiting", "sent", "sending", "failed"][row.state], at: row.at, channel: row.channel, ...row.body, link: row.body.link || "", url: row.message ? `https://discord.com/channels/${bot.place.guild}/${row.channel}/${row.message}` : "" });
    if (what === "posts") {
      const { results } = await db.prepare("SELECT * FROM posts WHERE state > 0 ORDER BY state = 1 DESC, at DESC LIMIT 50").all();
      return ok({ posts: results.map((row) => shape({ ...row, body: parse(row.body, {}) })), say: bot.look.say, kinds: Object.entries(SAYS).map(([id, [name, spot, color, about]]) => ({
        id, name, about, face: spot && bot.look.emojis !== "none" ? EMOJIS[spot] : "", color: hex({ [EMBER]: bot.look.color, [GREEN]: bot.look.good, [RED]: bot.look.bad }[color]), ...(spot && bot.look.emojis === "own" && bot.emojis[spot] ? { art: bot.emojis[spot].id, moves: bot.emojis[spot].animated === true } : {}),
      })), pings: Object.entries(PINGS).map(([id, [name, about]]) => ({ id, name, about })) });
    }
    const old = words(ask.id) ? await onePost(db, words(ask.id)) : null;
    if (what === "unpost") {
      if (!old) throw trouble("This announcement is gone.");
      await dropPost(db, bot, secret, old);
      if (old.state === 2) tell(`deleted the announcement **${clean(old.body.title || old.body.text, 80)}**`, "posts");
      return ok();
    }
    const said = ask.post && typeof ask.post === "object" ? ask.post : {}, body = written(said, old ? old.body : {}), sent = !!old && old.state === 2, called = clean(body.title || body.text, 80);
    body.kind = Object.hasOwn(SAYS, String(said.kind)) ? said.kind : body.kind || "news";
    if (!sent) Object.assign(body, { ping: /^(here|everyone|\d{5,25})$/.test(String(said.ping)) ? said.ping : "", share: said.share === true });
    delete body.why;
    const row = old || newPost(bot, "app", {}), channel = sent ? row.channel : /^\d{5,25}$/.test(String(ask.channel)) ? ask.channel : "";
    if (!channel) throw trouble("Pick a channel first.");
    const wait = ask.time ? readTime(words(ask.time)) : 0;
    if (!sent && ask.time && !wait) throw trouble("Type how long from now, like 30m, 3h or 2d.");
    if (!sent && wait) {
      const next = await keepPost(db, { ...row, state: 1, at: now + wait, channel, body });
      tell(`set the announcement **${called}** for <t:${next.at}:f>`, "posts");
      return ok({ post: shape(next) });
    }
    const next = await publish(db, bot, secret, { ...row, ...(sent ? {} : { state: 0 }), channel, body });
    tell(sent ? `changed the announcement **${called}**` : `posted the announcement **${called}** in <#${channel}>`, "posts");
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
  const allowed = member && bot.place && ask.guild_id === bot.place.guild && ((BigInt(member.permissions || "0") & 8n) !== 0n || (member.roles || []).some((role) => bot.place.roles.includes(role)));
  const chief = !!member && (BigInt(member.permissions || "0") & 8n) !== 0n, pings = !!member && (BigInt(member.permissions || "0") & 131080n) !== 0n;
  if (!allowed) return ask.type === 4 ? ({ type: 8, data: { choices: [] } }) : say(draw.bad("Only this server's script staff can use this."));

  const data = ask.data, values = {};
  let name, service = "nyx", key2 = "";
  if (ask.type === 2 || ask.type === 4) {
    let options = data.options || [];
    name = data.name;
    if (name === "key") {
      name = { make: "make", find: "find", list: "keys" }[options[0].name];
      options = options[0].options || [];
    }
    if (name === "announce" && options[0] && options[0].name === "new") {
      const typed = Object.fromEntries((options[0].options || []).map((o) => [o.name, String(o.value)]));
      if (bot.look.say.who === "admins" && !chief) return say(draw.bad("Only admins of this Discord server can post announcements."));
      return postForm(null, `new:${typed.kind || ""}:${typed.channel || ""}`);
    }
    for (const o of options) values[o.name] = String(o.value);
    if (values.for) values.whom = (((data.resolved || {}).users || {})[values.for] || {}).username || "";
    if (ask.type === 4) {
      const typed = options.find((o) => o.focused);
      return { type: 8, data: { choices: await suggest({ db, request, bot, secret }, name, typed ? String(typed.value) : "") } };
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
    if (ask.type === 3) {
      if (name === "post" && key2.startsWith("form:")) {
        const id = key2.slice(5), row = id === "new" ? null : await onePost(db, id).catch(() => undefined);
        return row === undefined ? say(draw.bad("This announcement is gone.")) : postForm(row);
      }
      if (name === "post" && key2.startsWith("when:")) return form("post|nyx|later:" + key2.slice(5), "Post it later", [{ id: "time", label: "How long from now", about: "30m, 3h, 2d or 1w", must: true, most: 40, start: "1h" }]);
      if (name === "set" && key2.startsWith("form:")) return chief ? settingsForm(bot, key2.slice(5)) : say(draw.bad(ONLY_ADMINS));
      if (name === "new") return form(`make|${service}`, "New key", [...(await whereTo(db, bot, service)), { ...TIME_FIELD, start: bot.look.filled.time }, { id: "count", label: "How many", start: bot.look.filled.count, must: true, most: 2 }, { id: "note", label: "Note", about: "Only staff see it", most: 60, start: bot.look.filled.note }]);
      if (name === "find") return form(`find|${service}`, "Find a key", [{ id: "key", label: service === "nyx" ? "Key, note or Roblox user ID" : "Key, note, or who uses it", ...(service === "nyx" ? {} : { about: "A Roblox name, Discord ID or HWID works too" }), must: true, most: 200 }]);
      if (name === "more") return form(`more|${service}|${key2}`, "Add time", [{ ...TIME_FIELD, about: "20m, 3h, 10d, 2w, 20mo or 1y", start: "7d" }]);
      if (name === "edit") return form(`edit|${service}|${key2}`, "Change this key", [{ id: "note", label: "Note", most: 100 }, { id: "devices", label: "Devices", about: "How many it works on, 1 to 100", most: 3 }, { id: "sessions", label: "At the same time", about: "How many can use it at once. 0 is no limit", most: 4 }, { id: "discord", label: "Discord ID of who has it", most: 24 }].map((f) => ({ ...f, hint: "Empty stays the way it is" })));
      if (name === "ban" || name === "bankey") return form(name === "ban" ? "ban" : `bankey|${service}|${key2}`, name === "ban" ? "Block someone" : "Ban it on " + (SERVICES[service] || SERVICES.nyx).name, [...(name === "ban" ? [{ id: "who", label: "Who", about: "Roblox name, user ID, Nyx ID, or a HWID from another service", must: true, most: 128, start: key2 }] : []), { ...TIME_FIELD, must: false, hint: "permanent" }, { id: "reason", label: "Reason", about: "They see this", most: 200, long: true }]);
    }
  }

  const old = ask.type === 3 || (ask.type === 5 && !!ask.message);
  const waiting = [], later = (work) => waiting.push(work);
  const work = act({ db, request, bot, secret, me: (member.user || {}).id, chief, pings, draw, later }, name, service, values, { key: key2 }).catch((problem) => {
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
    const { flags, ...rest } = late;
    const put = () => discord(null, "PATCH", `/webhooks/${ask.application_id}/${ask.token}/messages/@original`, { ...rest, flags: flags & 32768 });
    await quietly(() => put().catch(put));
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
      ok: true, app: bot.app && { id: bot.app.id, name: bot.app.name }, place: bot.place, news: NEWS, quick: QUICK, emojis: Object.keys(bot.emojis).length, spots: Object.keys(EMOJIS),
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
    bot.place = { guild, roles: ids(ask.roles), log: ids([ask.log])[0] || null, stats: ids([ask.stats])[0] || null, report: ask.report === true, feed: tells.length > 0 ? ids([ask.feed])[0] || null : null, tells, feedOpen: false };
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
    await db.prepare("DELETE FROM bot WHERE name NOT IN ('plugs', 'look')").run();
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
  reads: (text, secret) => unseal(text, secret).then(() => true, () => false),
  async stash(db, { rows, app, token, place }, secret) {
    await prepare(db);
    for (const [name, value] of rows) if (CARRY.includes(name) && typeof value === "string" && (app || ["look", "bans", "base"].includes(name))) await saveBot(db, name, value);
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
  plain: (back) => ({ ...back, data: bare(back.data) }),
  sorry: () => ({ type: 4, data: sorry() }),
  host(own) {
    gate = own;
    ICONS_PER_DAY *= 20;
    ONLINE_PER_DAY *= 20;
    CHECKS_PER_DAY *= 20;
    BUSY_DAY *= 100;
  },
  async token(env) {
    await prepare(env.DB);
    const bot = await loadBot(env.DB);
    return bot.app ? unseal(bot.rows.token, env.ADMIN_PASSWORD) : null;
  },
  async woke(env, news) {
    await prepare(env.DB);
    const bot = await loadBot(env.DB);
    if (!bot.app || !bot.place) return;
    const tell = (...card) => quietly(async () => bot.place.log && (await discord(await unseal(bot.rows.token, env.ADMIN_PASSWORD), "POST", `/channels/${bot.place.log}/messages`, { ...drawing(bot).card(...card), flags: 32768 })));
    if (bot.rows.soon) {
      await env.DB.prepare("DELETE FROM bot WHERE name = 'soon'").run();
      await tell("rocket", "The bot is running", ["Staff can type **/panel** now. What they change is written down here."], [], GREEN);
    }
    if (news) await tell("warn", "The server had a problem", [news]);
    if (bot.place.stats) await pulse(env.DB, env.ADMIN_PASSWORD, true);
  },
  async press(ask, env, ctx) {
    const bot = await quietly(() => loadBot(env.DB), null);
    if (bot && !bot.app) return null;
    const back = bot ? await reply(ask, { request: new Request("http://localhost/discord"), db: env.DB, bot, secret: env.ADMIN_PASSWORD, ctx }) : ask.type === 4 ? { type: 8, data: { choices: [] } } : { type: 4, data: sorry() };
    return stamped({ ...back, data: signed(back.data) });
  },
  async minute(env) {
    await prepare(env.DB);
    for (const work of [due, (db, secret) => deliver(db, secret, 30)]) await work(env.DB, env.ADMIN_PASSWORD).catch((problem) => console.error(problem.say || problem));
  },
  async scheduled(event, env) {
    if (!env.DB || typeof env.ADMIN_PASSWORD !== "string" || env.ADMIN_PASSWORD.length < 12) return;
    await prepare(env.DB);
    for (const work of [credits, due, deliver, pulse]) await work(env.DB, env.ADMIN_PASSWORD).catch((problem) => console.error(problem.say || problem));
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
    if (!icons && path !== "/check" && path !== "/player" && path !== "/trial" && path !== "/version" && path !== "/admin") return no("Nothing here.", 404);

    try {
      const fast = icons || path === "/admin" ? await tooFast(request, env.ICON_LIMIT, ICONS_PER_MINUTE, path) : await tooFast(request, env.LIMIT, TRIES_PER_MINUTE, path);
      if (fast) return no("Too many tries. Wait a minute and try again.", 429);
      if (!env.DB) return no("The server isn't set up yet. Open its address in a browser to see what's missing.", 500);

      const raw = await request.text();
      if (raw.length > (path === "/admin" ? 400000 : path === "/player" ? 4000 : 2000)) return no("That's too long.", 413);
      let ask = null;
      try {
        ask = JSON.parse(raw);
      } catch {}
      if (!ask || typeof ask !== "object") return no("Bad request.", 400);

      if (path === "/admin") {
        if (secret.length < 12) return no("Set ADMIN_PASSWORD first.", 500);
        if (typeof ask.password !== "string" || !(await same(ask.password, secret))) return no("Wrong password.", 401);
      }
      await prepare(env.DB);
      if (icons) return await share(env.DB, ask);
      if (path === "/admin") return await manage(request, env.DB, ask, secret, ctx && ctx.waitUntil ? (work) => ctx.waitUntil(quietly(work)) : null);
      if (path === "/version") {
        const old = await outdated(env.DB, ask.version);
        return answer({ ok: true, old: !!old, ...(old || {}) });
      }
      const back = await (path === "/player" ? visit : path === "/trial" ? trial : check)(env.DB, ask);
      behind(env.DB, ctx, secret);
      return back;
    } catch (problem) {
      if (problem.say) return no(problem.say, 400);
      console.error(problem);
      return no("The server has a problem. Try again later.", 503);
    }
  },
};
