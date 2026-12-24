const ONLY_THESE_IDS = [];
const FORGET_AFTER = 180;
const TRIES_PER_MINUTE = 20;
const ICONS_PER_MINUTE = 60;
const ICONS_PER_DAY = 75000;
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

const code = /^[0-9a-f]{32}$/;
const bytes = new TextEncoder();
let ready = false;
let tidied = 0;
let minute = 0;
let tries = new Map();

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

function page(title, body, status = 200) {
  const nonce = crypto.randomUUID();
  const html = `<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>${title}</title>
<style>
  body { margin: 0; padding: 48px 20px; background: #0d0b10; color: #ece8f0; font: 16px/1.6 system-ui, sans-serif; }
  main { max-width: 860px; margin: 0 auto; }
  h1 { margin: 0 0 8px; font-size: 26px; }
  h2 { margin: 36px 0 8px; font-size: 18px; }
  h3 { margin: 24px 0 8px; font-size: 15px; }
  p, li { color: #b9b2c3; }
  b { color: #ece8f0; }
  pre { padding: 16px; overflow-x: auto; border: 1px solid #2c2633; border-radius: 10px; background: #15121a; color: #ffb48a; font: 14px/1.6 ui-monospace, monospace; }
  form { display: flex; flex-wrap: wrap; gap: 10px; align-items: end; }
  label { display: grid; gap: 4px; color: #b9b2c3; font-size: 13px; }
  input, select { padding: 8px 10px; border: 1px solid #2c2633; border-radius: 8px; background: #15121a; color: #ece8f0; font: 14px system-ui, sans-serif; }
  button { padding: 9px 16px; border: 0; border-radius: 8px; background: #ff6b4a; color: #1a0d09; font: 600 14px system-ui, sans-serif; cursor: pointer; }
  td button { margin: 2px 4px 2px 0; padding: 4px 10px; background: #2c2633; color: #ece8f0; font-size: 12px; }
  .wide { overflow-x: auto; }
  table { width: 100%; min-width: 660px; border-collapse: collapse; font-size: 14px; }
  th, td { padding: 8px 10px 8px 0; border-bottom: 1px solid #2c2633; text-align: left; vertical-align: top; overflow-wrap: anywhere; }
  th { color: #8d8698; font-weight: 500; overflow-wrap: normal; }
  td:first-child, #folk td:nth-child(3), #folk td:nth-child(4) { white-space: nowrap; }
  a { color: #ff8f6b; }
  .go { display: inline-block; margin: 0 8px 8px 0; padding: 11px 22px; border-radius: 8px; background: #ff6b4a; color: #1a0d09; font-weight: 600; text-decoration: none; }
  #note:not(:empty) { position: sticky; top: 0; padding: 10px 0; background: #0d0b10; color: #ffb48a; }
  [hidden] { display: none; }
</style>
<main>${body.replaceAll("<script>", `<script nonce="${nonce}">`)}</main>
</html>`;
  return new Response(html, {
    status,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store",
      "Referrer-Policy": "no-referrer",
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": `default-src 'none'; style-src 'unsafe-inline'; script-src 'nonce-${nonce}'; connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'`,
    },
  });
}

function snippets(request) {
  const address = new URL(request.url).origin.replace(/[^\w:/.\-[\]]/g, "");
  const id = ONLY_THESE_IDS.length > 0 ? String(ONLY_THESE_IDS[0]).replace(/[^\w .-]/g, "") : "my-script";
  return {
    keys: `<pre id="keys">KeySystem = {
	Service = { Name = "Nyx", Server = "${address}" },
	Note = "Get a key in our Discord.",
	Link = "https://discord.gg/yourserver",
},</pre>
<button data-copy="keys">Copy</button>`,
    ads: `<pre id="ads">Service = { Name = "Linkvertise", Server = "${address}" },</pre>
<button data-copy="ads">Copy</button>`,
    address,
    trials: `<pre id="trials">Trial = { Time = "1h", Server = "${address}" },</pre>
<button data-copy="trials">Copy</button>`,
    players: `<pre id="players">PlayerLog = {
	Server = "${address}",
	Appeal = { Discord = "https://discord.gg/yourserver" },
},</pre>
<button data-copy="players">Copy</button>`,
    icons: `<pre id="icons">local Icons = Nyx:AddUserIcons({
	Id = "${id}",
	Server = "${address}",
	Icon = "star",
})</pre>
<button data-copy="icons">Copy</button>
<p>To let people pick their own icon, add this to any section of your menu:</p>
<pre>Section:AddIconPicker({ Name = "Your icon", For = Icons, Flag = "MyIcon" })</pre>`,
    id,
  };
}

const copying = `
for (const b of document.querySelectorAll("[data-copy]")) {
  b.onclick = async () => {
    await navigator.clipboard.writeText(document.getElementById(b.dataset.copy).textContent);
    b.textContent = "Copied";
  };
}`;

function noDatabase() {
  return page("Nyx server", `
<h1>Almost done</h1>
<p>The server runs, but it has no database yet.</p>
<ol>
<li>In Cloudflare, open the <b>D1 SQL database</b> page and choose <b>Create Database</b>. Any name is fine.</li>
<li>Go back to this Worker and open its <b>Bindings</b> tab.</li>
<li>Choose <b>Add binding</b>, then <b>D1 database</b>.</li>
<li>Type <b>DB</b> as the variable name, in capitals, and pick your database.</li>
<li>Save, wait a few seconds and reload this page.</li>
</ol>`, 500);
}

function noPassword(request) {
  const show = snippets(request);
  return page("Nyx server", `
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
<script>${copying}</script>`, 500);
}

function home(request) {
  const show = snippets(request);
  return page("Nyx server", `
<h1>Your server works</h1>
<p>It checks keys, gives out keys for ad links, times free trials, logs who runs your script and shares icons. Use what you need.</p>
<div id="door">
<p>Type your admin password to manage keys and players.</p>
<form id="enter"><label>Password<input id="password" type="password" autocomplete="current-password" required></label><button>Open</button></form>
</div>
<p id="note" role="status"></p>
<h2>Keys</h2>
<div id="room" hidden>
<h3>Make keys</h3>
<form id="make">
<label>How many<input id="count" type="number" min="1" max="100" value="1" required></label>
<label>How long they last<input id="lasts" list="times" maxlength="40" value="30d" required></label>
<label>Note, only for you<input id="about" maxlength="60" placeholder="Who it's for"></label>
<button>Make</button>
</form>
<p>Times work like <b>20m</b> (minutes), <b>3h</b>, <b>10d</b>, <b>2w</b>, <b>20mo</b> (months), <b>1y</b>, <b>1d 12h</b> or <b>lifetime</b>. A key's time starts when someone first uses it.</p>
<datalist id="times"><option value="20m"><option value="3h"><option value="1d"><option value="10d"><option value="30d"><option value="3mo"><option value="1y"><option value="lifetime"></datalist>
<div id="fresh" hidden>
<p><b>Copy these now.</b> The server only keeps a scrambled version, so it can't show them again.</p>
<pre id="new"></pre>
<button id="copy" data-copy="new">Copy</button>
</div>
<h3>Your keys</h3>
<form id="search"><label>Find a key, note or Roblox user ID<input id="find" maxlength="80"></label><label>Show<select id="kind">
<option value="mine">Keys you made</option><option value="ads">Keys from ad links</option><option value="all">All keys</option>
</select></label><label>Sort by<select id="order">
<option value="new">Newest first</option><option value="old">Oldest first</option><option value="least">Least time left</option><option value="most">Most time left</option><option value="short">Shortest length</option><option value="long">Longest length</option>
</select></label><button>Find</button></form>
<p id="total"></p>
<div class="wide"><table><thead><tr><th>Starts with</th><th>Note</th><th>Account</th><th>Lasts</th><th>Time left</th><th></th></tr></thead><tbody id="rows"></tbody></table></div>
</div>
<div id="spare" hidden>
<h3>Backup list</h3>
<p>So your keys still work when this server can't be reached. Copy it into a text file online, like a GitHub gist, and copy it again now and then. <a href="https://github.com/tazasa/nyx-ui/blob/main/DOCS.md#a-backup-for-your-keys">How to use it</a></p>
<button id="backup">Copy backup list</button>
</div>
<h3>Use them in your script</h3>
<p>Put this inside <b>Nyx:CreateWindow</b>. Change the note and the link to yours:</p>
${show.keys}
<p>Already use Luarmor, Junkie or another key service? Keep it for your keys and bans. <a href="https://github.com/tazasa/nyx-ui/blob/main/DOCS.md#key-services">List both</a>, and this server is only asked when the other one doesn't say yes.</p>
<h2>Ad links</h2>
<p>People finish your Linkvertise or LootLabs link and get a key by themselves. <b>Junkie, Panda, Platoboost, Luarmor and Work.ink do this too, with less to set up.</b> Use this if you want it without them. <a href="https://github.com/tazasa/nyx-ui/blob/main/DOCS.md#linkvertise-and-lootlabs">Every step, explained</a></p>
<div id="money" hidden>
<p id="given"></p>
<form id="ad">
<label>Service<select id="which-ad"><option value="linkvertise">Linkvertise</option><option value="lootlabs">LootLabs</option></select></label>
<label>Your link<input id="ad-link" type="url" maxlength="300" placeholder="https://" required></label>
<label>Token<input id="ad-token" type="password" maxlength="200" autocomplete="off"></label>
<label>How long a key lasts<input id="ad-lasts" list="times" maxlength="40" value="1d" required></label>
<button>Save</button>
</form>
<p><b>Linkvertise:</b> make a link with <b>${show.address}/done/linkvertise</b> as its target. Then turn on <b>Anti-Bypassing</b> in your Linkvertise settings and copy the token from there. It counts for all your Linkvertise links.</p>
<p><b>LootLabs:</b> make a link with <b>${show.address}/get</b> as its destination, and copy your API key from the panel.</p>
<p>The token stays on this server. This page never shows it again, and it doesn't belong in your script.</p>
<div class="wide"><table><thead><tr><th>Service</th><th>Your link</th><th>A key lasts</th><th></th></tr></thead><tbody id="ad-rows"></tbody></table></div>
</div>
<p>Then put this inside your <b>KeySystem</b>, with <b>Linkvertise</b> or <b>LootLabs</b> as the name. The <b>Get key</b> button is made for you:</p>
${show.ads}
<h2>Free trials</h2>
<div id="tests" hidden>
<p id="tried"></p>
<form id="hunt"><label>Find a device ID or name<input id="which" maxlength="80"></label><button>Find</button></form>
<div class="wide"><table><thead><tr><th>Device</th><th>Name</th><th>Started</th><th>Time played</th><th>Had a key</th><th></th></tr></thead><tbody id="trying"></tbody></table></div>
<p>Everyone gets one trial per device, and none after using a real key. <b>Give a new trial</b> lets a device start again from zero. Names need the player log below, and the time played needs <b>Count = "Playing"</b>.</p>
</div>
<p>Let people use your script for a while before they need a key. Put this inside your <b>KeySystem</b>, next to any key service, and change the time to what you like:</p>
${show.trials}
<h2>Players</h2>
<div id="crowd" hidden>
<p id="sums"></p>
<form id="seek"><label>Find a name, user ID, device ID or key start<input id="whom" maxlength="80"></label><button>Find</button></form>
<p id="many"></p>
<div class="wide"><table><thead><tr><th>Name</th><th>User ID</th><th>Device</th><th>Key</th><th>Last run</th><th>First run</th><th>Runs</th><th>Refused keys</th><th></th></tr></thead><tbody id="folk"></tbody></table></div>
<h3>Block someone</h3>
<form id="stop">
<label>User ID or device ID<input id="target" maxlength="20" placeholder="K7QM-3XWD" required></label>
<label>Reason, they see this<input id="reason" maxlength="200" placeholder="${NO_REASON}"></label>
<label>How long<input id="term" list="times" maxlength="40" value="permanent" required></label>
<button>Block</button>
</form>
<p>The reason and the time also count for the buttons in the list above. Blocking someone again changes both.</p>
<div id="stopped">
<form><label>Sort blocks by<select id="rank">
<option value="new">Newest first</option><option value="old">Oldest first</option><option value="least">Least time left</option><option value="most">Most time left</option>
</select></label></form>
<div class="wide"><table><thead><tr><th>Blocked</th><th>Reason</th><th>Time left</th><th>Since</th><th></th></tr></thead><tbody id="stops"></tbody></table></div>
</div>
</div>
<h3>Turn it on in your script</h3>
<p>See who runs your script, and block people. Put this inside <b>Nyx:CreateWindow</b>. It works with or without keys, and players see a short line about what is saved.</p>
${show.players}
<h2>Icons over heads</h2>
<p>Everyone who uses your script sees each other's icons. Paste this below the line that loads Nyx, and change <b>${show.id}</b> to your script's name:</p>
${show.icons}
<p>Everything else it can do is in the Nyx documentation: <a href="https://github.com/tazasa/nyx-ui/blob/main/DOCS.md#key-system">keys</a>, <a href="https://github.com/tazasa/nyx-ui/blob/main/DOCS.md#player-log">players</a> and <a href="https://github.com/tazasa/nyx-ui/blob/main/DOCS.md#user-icons">icons</a>.</p>
<script>
const $ = (id) => document.getElementById(id);
let password = "";
async function ask(body) {
  $("note").textContent = "";
  try {
    const res = await fetch("/admin", { method: "POST", body: JSON.stringify({ password, ...body }) });
    const back = await res.json();
    if (back.ok) return back;
    $("note").textContent = back.message;
  } catch {
    $("note").textContent = "The server didn't answer. Try again.";
  }
  return null;
}
function button(text, body, sure, after) {
  const b = document.createElement("button");
  b.textContent = text;
  b.onclick = async () => {
    if (sure && !confirm(sure)) return;
    if (await ask(typeof body === "function" ? body() : body)) after();
  };
  return b;
}
function line(cells, buttons) {
  const tr = document.createElement("tr");
  for (const text of cells) tr.append(Object.assign(document.createElement("td"), { textContent: text }));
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
  const back = await ask({ do: "players", find: $("whom").value, sort: $("rank").value });
  if (!back) return;
  const n = back.sums;
  $("sums").textContent = "Last 24 hours: " + n.today + ". Last 7 days: " + n.week + ", " + n.fresh + " of them new. Last ${KEEP_DAYS} days: " + n.everyone + ".";
  $("many").textContent = back.players.length < back.total ? "Showing " + back.players.length + " of " + back.total : back.total + (back.total === 1 ? " player" : " players");
  $("folk").replaceChildren(...back.players.map((p) => line(
    [p.name || "?", p.user, p.id, p.key ? p.key + "..." : "", when(p.last), when(p.first), p.runs, p.refused],
    [
      p.userOff ? "Account blocked. " : button("Block account", () => stop(p.user), "Block the account " + (p.name || p.user) + "?", meet),
      p.deviceOff ? "Device blocked. " : button("Block device", () => stop(p.id), "Block the device " + p.id + "? That stops every account on it.", meet),
      button("Forget", { do: "forget", id: p.user }, "Delete what is saved about " + (p.name || p.user) + "?", meet),
    ],
  )));
  $("stopped").hidden = back.blocks.length === 0;
  $("stops").replaceChildren(...back.blocks.map((k) => line(
    [(k.what[0] === "u" ? "Account " : "Device ") + k.name, k.reason || "${NO_REASON}", k.left, when(k.made)],
    [button("Unblock", { do: "unblock", id: k.what }, "", meet)],
  )));
}
async function tested() {
  const back = await ask({ do: "trials", find: $("which").value });
  if (!back) return;
  $("tried").textContent = back.total + (back.total === 1 ? " device" : " devices") + " started a trial, " + back.week + " in the last 7 days." + (back.trials.length === 200 ? " Showing the newest 200." : "");
  $("trying").replaceChildren(...back.trials.map((t) => line(
    [t.id || "?", t.names || "", t.began ? when(t.began) : "Never", t.played, t.keyed ? "Yes" : ""],
    [button("Give a new trial", { do: "again", id: t.device }, "Let " + (t.names || t.id || "this device") + " start a new trial?", tested)],
  )));
}
async function earn() {
  const back = await ask({ do: "ads" });
  if (!back) return;
  $("given").textContent = "Keys given out: " + back.today + " in the last 24 hours, " + back.week + " in the last 7 days.";
  $("ad-rows").replaceChildren(...back.ads.map((a) => line([a.name, a.link, a.lasts], [
    button("Remove", { do: "noad", id: a.id }, "Stop giving out keys for " + a.name + "? Keys people already have keep working.", earn),
  ])));
}
async function show() {
  const back = await ask({ do: "list", find: $("find").value, kind: $("kind").value, sort: $("order").value });
  if (!back) return false;
  $("total").textContent = back.keys.length < back.total ? "Showing " + back.keys.length + " of " + back.total : back.total + (back.total === 1 ? " key" : " keys");
  $("rows").replaceChildren(...back.keys.map((k) => {
    const act = (text, action, sure) => button(text, { do: action, id: k.hash }, sure, show);
    const buttons = [k.off ? act("Turn on", "on") : act("Turn off", "off")];
    if (k.account) buttons.push(act("Free from account", "free", "Let another Roblox account use this key?"));
    buttons.push(act("Delete", "delete", "Delete this key for good?"));
    return line([k.hint + "...", k.note, k.account || "Not used yet", k.lasts, k.left], buttons);
  }));
  return true;
}
$("enter").onsubmit = async (e) => {
  e.preventDefault();
  password = $("password").value;
  if (await show()) { $("door").hidden = true; $("room").hidden = false; $("spare").hidden = false; $("crowd").hidden = false; $("tests").hidden = false; $("money").hidden = false; meet(); tested(); earn(); }
};
$("make").onsubmit = async (e) => {
  e.preventDefault();
  const back = await ask({ do: "make", count: Number($("count").value), lasts: $("lasts").value, note: $("about").value });
  if (!back) return;
  $("new").textContent = back.made.join("\\n");
  $("fresh").hidden = false;
  $("copy").textContent = "Copy";
  show();
};
$("ad").onsubmit = async (e) => {
  e.preventDefault();
  const back = await ask({ do: "ad", id: $("which-ad").value, link: $("ad-link").value, token: $("ad-token").value, lasts: $("ad-lasts").value });
  if (!back) return;
  $("ad-link").value = $("ad-token").value = "";
  await earn();
  $("note").textContent = "Saved.";
};
$("backup").onclick = async () => {
  const back = await ask({ do: "backup" });
  if (!back) return;
  await navigator.clipboard.writeText(["# Nyx backup list, " + new Date().toISOString().slice(0, 10), ...back.lines].join("\\n"));
  $("backup").textContent = "Copied " + back.lines.length + (back.lines.length === 1 ? " key" : " keys");
};
$("seek").onsubmit = (e) => { e.preventDefault(); meet(); };
$("hunt").onsubmit = (e) => { e.preventDefault(); tested(); };
$("stop").onsubmit = async (e) => {
  e.preventDefault();
  if (!(await ask(stop($("target").value)))) return;
  $("target").value = "";
  meet();
};
$("order").onchange = $("kind").onchange = show;
$("rank").onchange = meet;
$("search").onsubmit = (e) => { e.preventDefault(); show(); };
${copying}
</script>`);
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
  if (limit) return !(await limit.limit({ key: who })).success;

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
  ]);
  await addColumn(db, "keys", "lasts");
  await addColumn(db, "keys", "ad");
  await addColumn(db, "blocks", "until");
  await addColumn(db, "trials", "keyed");
  ready = true;
}

async function addColumn(db, table, column) {
  try {
    await db.prepare(`SELECT ${column} FROM ${table} LIMIT 1`).first();
    return;
  } catch {}
  try {
    await db.prepare(`ALTER TABLE ${table} ADD COLUMN ${column} INTEGER`).run();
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
  const row = await db.prepare("SELECT reason, until FROM blocks WHERE what IN (?, ?) AND (until IS NULL OR until > ?) ORDER BY until IS NULL DESC, until DESC LIMIT 1").bind("u" + who.user, "d" + who.device, now).first();
  if (!row) return null;
  return { ok: false, blocked: true, message: row.reason || BLOCKED, reason: row.reason || NO_REASON, left: row.until === null ? 0 : row.until - now, id: who.device ? await deviceId(db, who.device) : undefined };
}

async function remember(db, who, came, key) {
  if (!who.device) return undefined;
  const id = await deviceId(db, who.device);
  const now = Math.floor(Date.now() / 1000);
  await db.prepare(
    "INSERT INTO players (user, name, device, id, key, first, last, runs, refused) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?6, ?7, ?8) ON CONFLICT (user) DO UPDATE SET name = excluded.name, device = excluded.device, id = excluded.id, key = COALESCE(excluded.key, players.key), last = excluded.last, runs = players.runs + excluded.runs, refused = players.refused + excluded.refused"
  ).bind(who.user, who.name, who.device, id, key, now, came ? 1 : 0, came ? 0 : 1).run();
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
    db.prepare("DELETE FROM devices WHERE hash NOT IN (SELECT device FROM players) AND 'd' || hash NOT IN (SELECT what FROM blocks) AND hash NOT IN (SELECT device FROM trials)"),
  ];
}

async function visit(db, ask) {
  const who = visitor(ask);
  if (!who || !who.device) return answer({ ok: false, message: "Bad request." }, 400);
  const stop = await blocked(db, who);
  if (stop) return answer(stop);
  if (ask.look === true) return answer({ ok: true, look: true });
  return answer({ ok: true, id: await remember(db, who, true, null) });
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
    if (!row) await deviceId(db, who.device);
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
  const back = await judge(db, key, who.user);
  return answer({ ...back, id: await remember(db, who, back.ok, back.ok ? key.slice(0, KEY_START.length + 6) : null) });
}

async function judge(db, key, user) {
  if (!/^[A-Z0-9-]{8,64}$/.test(key)) return { ok: false, message: "That key isn't valid." };

  const id = await hash(key);
  const now = Math.floor(Date.now() / 1000);
  const find = () => db.prepare(`SELECT account, until, off, ad, ${LENGTH} AS lasts FROM keys WHERE hash = ?`).bind(id).first();
  let row = await find();
  if (row && !row.off && row.account === null) {
    await db.prepare(
      `UPDATE keys SET account = ?, until = CASE WHEN until IS NULL AND ${LENGTH} > 0 THEN ? + ${LENGTH} ELSE until END WHERE hash = ? AND account IS NULL AND off = 0`
    ).bind(user, now, id).run();
    row = await find();
  }

  if (!row) return { ok: false, message: "That key isn't valid." };
  if (row.off) return { ok: false, message: "This key was turned off." };
  if (row.until !== null && row.until <= now) return { ok: false, message: "This key has expired." };
  if (row.account !== user) return { ok: false, message: "This key belongs to another Roblox account." };
  const from = Object.values(ADS).find((a) => a.id === row.ad)?.name;
  if (row.until === null) return { ok: true, message: "Key accepted. Welcome in!", from };
  return { ok: true, message: `Key accepted. ${sayTime(row.until - now)} left.`, until: row.until, lasts: row.lasts, from };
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
  return page(title, `<h1>${title}</h1><p>${words}</p>${id ? `<p><a class="go" href="/get/${id}">Start again</a></p>` : ""}`, status);
}

function keyPage(key, lasts) {
  const time = lasts === undefined ? "" : lasts > 0 ? `<p>It works for <b>${sayTime(lasts)}</b>, starting when you first use it. Use it within ${AD_DAYS} days.</p>` : `<p>Use it within ${AD_DAYS} days.</p>`;
  return page("Your key", `
<h1>Your key</h1>
<pre id="key">${key}</pre>
<button data-copy="key">Copy</button>
<p>Go back to the game, paste it in and press <b>Unlock</b>. It only works for the first Roblox account that uses it.</p>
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
    return page("Get a key", `<h1>Get a key</h1><p>Pick one. Finish its steps and you get your key.</p><p>${results.map((a) => `<a class="go" href="/get/${a.id}">${ADS[a.id].name}</a>`).join("")}</p>`);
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
    const where = find === "" ? "" : " WHERE user = ?1 OR instr(lower(name), lower(?1)) > 0 OR id = upper(?1) OR key = upper(?1)";
    const args = find === "" ? [] : [find];
    await db.batch(tidyUp(db, now));
    const [rows, all, sums, stops] = await db.batch([
      db.prepare("SELECT user, name, id, key, first, last, runs, refused, EXISTS (SELECT 1 FROM blocks WHERE what = 'u' || user) AS userOff, EXISTS (SELECT 1 FROM blocks WHERE what = 'd' || device) AS deviceOff FROM players" + where + " ORDER BY last DESC, user LIMIT 200").bind(...args),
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
      what = "u" + value;
      name = (row && row.name ? row.name + ", " : "") + value;
    } else if (/^\w{4}-\w{4}$/.test(value)) {
      const row = await db.prepare("SELECT hash FROM devices WHERE id = ?").bind(name).first();
      if (!row) return answer({ ok: false, message: "No device with that ID is on the list." }, 400);
      what = "d" + row.hash;
    }
    if (!what) return answer({ ok: false, message: "Type a Roblox user ID, or a device ID like K7QM-3XWD." }, 400);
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

async function manage(request, db, ask) {
  if (["ads", "ad", "noad"].includes(ask.do)) return ads(request, db, ask);
  if (ask.do === "trials" || ask.do === "again") return trials(db, ask);
  if (["players", "block", "unblock", "forget"].includes(ask.do)) return people(db, ask);
  if (ask.do === "make") {
    const { count, days } = ask;
    const lasts = ask.lasts !== undefined ? readTime(ask.lasts) : Number.isInteger(days) && days >= 0 && days <= 3650 ? days * DAY : null;
    const note = typeof ask.note === "string" ? ask.note.trim().slice(0, 60) : "";
    if (!Number.isInteger(count) || count < 1 || count > 100) return answer({ ok: false, message: "Make 1 to 100 keys at a time." }, 400);
    if (lasts === null) return answer({ ok: false, message: TIME_HELP }, 400);
    const now = Math.floor(Date.now() / 1000);
    const made = Array.from({ length: count }, newKey);
    const add = db.prepare("INSERT INTO keys (hash, hint, note, days, made, lasts) VALUES (?, ?, ?, ?, ?, ?)");
    await db.batch(await Promise.all(made.map(async (key) => add.bind(await hash(key), key.slice(0, KEY_START.length + 6), note, Math.ceil(lasts / DAY), now, lasts))));
    return answer({ ok: true, made });
  }

  if (ask.do === "list") {
    const now = Math.floor(Date.now() / 1000);
    const left = `CASE WHEN until IS NOT NULL THEN until - ${now} WHEN ${LENGTH} > 0 THEN ${LENGTH} END`;
    const find = typeof ask.find === "string" ? ask.find.trim().slice(0, 80) : "";
    const kinds = { mine: " WHERE ad IS NULL", ads: " WHERE ad IS NOT NULL" };
    const where = find === "" ? (Object.hasOwn(kinds, ask.kind) ? kinds[ask.kind] : "") : " WHERE hash = ?1 OR account = ?2 OR instr(lower(note), lower(?2)) > 0 OR hint = upper(?2)";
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

  const done = await db.batch(work);
  const users = {};
  for (const row of done[done.length - 1].results) users[row.me] = row.icon;
  return answer({ users, wait });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname;
    const secret = typeof env.ADMIN_PASSWORD === "string" ? env.ADMIN_PASSWORD : "";
    if (request.method === "GET" && /^\/(key|get(\/[a-z]+)?|done\/[a-z]+)$/.test(path)) {
      try {
        if (await tooFast(request, env.ICON_LIMIT, ICONS_PER_MINUTE, "/get")) return again("Too many tries", "Wait a minute and try again.", "", 429);
        if (!env.DB) return noDatabase();
        await prepare(env.DB);
        return await earn(request, env.DB, url);
      } catch (problem) {
        console.error(problem);
        return again("That didn't work", "Something went wrong on the way to your key. Please try again in a moment.", Object.hasOwn(ADS, path.split("/")[2] || "") ? path.split("/")[2] : "", 503);
      }
    }
    if (request.method !== "POST") {
      if (path !== "/") return page("Nyx server", "<h1>Nothing here</h1>", 404);
      if (!env.DB) return noDatabase();
      return secret.length < 12 ? noPassword(request) : home(request);
    }

    const icons = path === "/";
    const no = (message, status) => answer(icons ? { error: message } : { ok: false, message }, status);
    if (!icons && path !== "/check" && path !== "/player" && path !== "/trial" && path !== "/admin") return no("Nothing here.", 404);

    try {
      const fast = icons || path === "/admin" ? await tooFast(request, env.ICON_LIMIT, ICONS_PER_MINUTE, path) : await tooFast(request, env.LIMIT, TRIES_PER_MINUTE, path);
      if (fast) return no("Too many tries. Wait a minute and try again.", 429);
      if (!env.DB) return no("The server isn't set up yet. Open its address in a browser to see what's missing.", 500);

      const raw = await request.text();
      if (raw.length > 2000) return no("That's too long.", 413);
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
      if (path === "/player") return await visit(env.DB, ask);
      if (path === "/trial") return await trial(env.DB, ask);
      return path === "/check" ? await check(env.DB, ask) : await manage(request, env.DB, ask);
    } catch (problem) {
      console.error(problem);
      return no("The server has a problem. Try again later.", 503);
    }
  },
};
