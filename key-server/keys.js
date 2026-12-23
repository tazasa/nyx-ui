const TRIES_PER_MINUTE = 20;
const KEY_START = "NYX";
const LETTERS = "ABCDEFGHJKMNPQRSTVWXYZ23456789";
const DAY = 86400;

const bytes = new TextEncoder();
let ready = false;
let minute = 0;
let tries = new Map();

function answer(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  });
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
  p, li { color: #b9b2c3; }
  b { color: #ece8f0; }
  pre { padding: 16px; overflow-x: auto; border: 1px solid #2c2633; border-radius: 10px; background: #15121a; color: #ffb48a; font: 14px/1.6 ui-monospace, monospace; }
  form { display: flex; flex-wrap: wrap; gap: 10px; align-items: end; }
  label { display: grid; gap: 4px; color: #b9b2c3; font-size: 13px; }
  input { padding: 8px 10px; border: 1px solid #2c2633; border-radius: 8px; background: #15121a; color: #ece8f0; font: 14px system-ui, sans-serif; }
  button { padding: 9px 16px; border: 0; border-radius: 8px; background: #ff6b4a; color: #1a0d09; font: 600 14px system-ui, sans-serif; cursor: pointer; }
  td button { margin: 2px 4px 2px 0; padding: 4px 10px; background: #2c2633; color: #ece8f0; font-size: 12px; }
  .wide { overflow-x: auto; }
  table { width: 100%; min-width: 660px; border-collapse: collapse; font-size: 14px; }
  th, td { padding: 8px 10px 8px 0; border-bottom: 1px solid #2c2633; text-align: left; vertical-align: top; overflow-wrap: anywhere; }
  th { color: #8d8698; font-weight: 500; }
  td:first-child { white-space: nowrap; }
  a { color: #ff8f6b; }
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

function noDatabase() {
  return page("Nyx key server", `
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

function noPassword() {
  return page("Nyx key server", `
<h1>One step left</h1>
<p>The server needs a password, so only you can make keys. Use at least 12 characters, and not a password you use anywhere else.</p>
<ol>
<li>In Cloudflare, open this Worker and go to <b>Settings</b>, then <b>Variables and Secrets</b>.</li>
<li>Add one with the type <b>Secret</b>, and <b>ADMIN_PASSWORD</b> as its name, in capitals.</li>
<li>Type your password as the value and choose <b>Deploy</b>.</li>
<li>Wait a few seconds and reload this page.</li>
</ol>`, 500);
}

function home(request) {
  const address = new URL(request.url).origin.replace(/[^\w:/.\-[\]]/g, "");
  return page("Nyx key server", `
<h1>Your key server works</h1>
<div id="door">
<p>Type your admin password to make and manage keys.</p>
<form id="enter"><label>Password<input id="password" type="password" autocomplete="current-password" required></label><button>Open</button></form>
</div>
<p id="note" role="status"></p>
<div id="room" hidden>
<h2>Make keys</h2>
<form id="make">
<label>How many<input id="count" type="number" min="1" max="100" value="1" required></label>
<label>Days (0 is forever)<input id="days" type="number" min="0" max="3650" value="30" required></label>
<label>Note, only for you<input id="about" maxlength="60" placeholder="Who it's for"></label>
<button>Make</button>
</form>
<div id="fresh" hidden>
<p><b>Copy these now.</b> The server only keeps a scrambled version, so it can't show them again.</p>
<pre id="new"></pre>
<button id="copy">Copy</button>
</div>
<h2>Your keys</h2>
<form id="search"><label>Find a key, note or Roblox user ID<input id="find" maxlength="80"></label><button>Find</button></form>
<p id="total"></p>
<div class="wide"><table><thead><tr><th>Starts with</th><th>Note</th><th>Account</th><th>Time left</th><th></th></tr></thead><tbody id="rows"></tbody></table></div>
</div>
<h2>Use it in your script</h2>
<p>Put this inside <b>Nyx:CreateWindow</b>. Change the note and the link to yours:</p>
<pre id="code">KeySystem = {
	Service = { Name = "Nyx", Server = "${address}" },
	Note = "Get a key in our Discord.",
	Link = "https://discord.gg/yourserver",
},</pre>
<button id="take">Copy</button>
<p>Everything else it can do is in the <a href="https://github.com/tazasa/nyx-ui/blob/main/DOCS.md#key-system">Nyx documentation</a>.</p>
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
function left(k) {
  if (k.off) return "Turned off";
  if (k.until) {
    const days = Math.ceil((k.until - Date.now() / 1000) / 86400);
    return days > 0 ? days + (days === 1 ? " day" : " days") : "Expired";
  }
  return k.days ? k.days + " days, from first use" : "Forever";
}
function button(row, text, action, sure) {
  const b = document.createElement("button");
  b.textContent = text;
  b.onclick = async () => {
    if (sure && !confirm(sure)) return;
    if (await ask({ do: action, id: row.hash })) show();
  };
  return b;
}
async function show() {
  const back = await ask({ do: "list", find: $("find").value });
  if (!back) return false;
  $("total").textContent = back.keys.length < back.total ? "Showing " + back.keys.length + " of " + back.total : back.total + (back.total === 1 ? " key" : " keys");
  $("rows").replaceChildren(...back.keys.map((k) => {
    const tr = document.createElement("tr");
    const cells = [k.hint + "...", k.note, k.account || "Not used yet", left(k)];
    for (const text of cells) tr.append(Object.assign(document.createElement("td"), { textContent: text }));
    const last = document.createElement("td");
    last.append(k.off ? button(k, "Turn on", "on") : button(k, "Turn off", "off"));
    if (k.account) last.append(button(k, "Free from account", "free", "Let another Roblox account use this key?"));
    last.append(button(k, "Delete", "delete", "Delete this key for good?"));
    tr.append(last);
    return tr;
  }));
  return true;
}
$("enter").onsubmit = async (e) => {
  e.preventDefault();
  password = $("password").value;
  if (await show()) { $("door").hidden = true; $("room").hidden = false; }
};
$("make").onsubmit = async (e) => {
  e.preventDefault();
  const back = await ask({ do: "make", count: Number($("count").value), days: Number($("days").value), note: $("about").value });
  if (!back) return;
  $("new").textContent = back.made.join("\\n");
  $("fresh").hidden = false;
  $("copy").textContent = "Copy";
  show();
};
for (const [press, from] of [["copy", "new"], ["take", "code"]]) {
  $(press).onclick = async () => {
    await navigator.clipboard.writeText($(from).textContent);
    $(press).textContent = "Copied";
  };
}
$("search").onsubmit = (e) => { e.preventDefault(); show(); };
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

async function tooFast(request, env, what) {
  let who = request.headers.get("CF-Connecting-IP") || "unknown";
  if (who.includes(":")) who = who.split(":").slice(0, 4).join(":");
  who = what + " " + who;
  if (env.LIMIT) return !(await env.LIMIT.limit({ key: who })).success;

  const now = Math.floor(Date.now() / 60000);
  if (now !== minute || tries.size > 10000) {
    minute = now;
    tries = new Map();
  }
  tries.set(who, (tries.get(who) || 0) + 1);
  return tries.get(who) > TRIES_PER_MINUTE;
}

async function prepare(db) {
  if (ready) return;
  await db.prepare(
    "CREATE TABLE IF NOT EXISTS keys (hash TEXT PRIMARY KEY, hint TEXT NOT NULL, note TEXT NOT NULL, days INTEGER NOT NULL, made INTEGER NOT NULL, account TEXT, until INTEGER, off INTEGER NOT NULL DEFAULT 0) WITHOUT ROWID"
  ).run();
  ready = true;
}

async function check(db, ask) {
  const key = tidy(ask.key);
  const user = String(ask.user);
  if (!/^[1-9]\d{0,15}$/.test(user)) return answer({ ok: false, message: "Your Roblox account is missing." }, 400);
  if (!/^[A-Z0-9-]{8,64}$/.test(key)) return answer({ ok: false, message: "That key isn't valid." });

  const id = await hash(key);
  const now = Math.floor(Date.now() / 1000);
  const find = () => db.prepare("SELECT account, until, off FROM keys WHERE hash = ?").bind(id).first();
  let row = await find();
  if (row && !row.off && row.account === null) {
    await db.prepare(
      "UPDATE keys SET account = ?, until = CASE WHEN until IS NULL AND days > 0 THEN ? + days * ? ELSE until END WHERE hash = ? AND account IS NULL AND off = 0"
    ).bind(user, now, DAY, id).run();
    row = await find();
  }

  if (!row) return answer({ ok: false, message: "That key isn't valid." });
  if (row.off) return answer({ ok: false, message: "This key was turned off." });
  if (row.until !== null && row.until <= now) return answer({ ok: false, message: "This key has expired." });
  if (row.account !== user) return answer({ ok: false, message: "This key belongs to another Roblox account." });
  if (row.until === null) return answer({ ok: true, message: "Key accepted. Welcome in!" });
  const days = Math.ceil((row.until - now) / DAY);
  return answer({ ok: true, message: `Key accepted. ${days} ${days === 1 ? "day" : "days"} left.`, until: row.until });
}

async function manage(db, ask) {
  if (ask.do === "make") {
    const { count, days } = ask;
    const note = typeof ask.note === "string" ? ask.note.trim().slice(0, 60) : "";
    if (!Number.isInteger(count) || count < 1 || count > 100) return answer({ ok: false, message: "Make 1 to 100 keys at a time." }, 400);
    if (!Number.isInteger(days) || days < 0 || days > 3650) return answer({ ok: false, message: "Days has to be 0 to 3650." }, 400);
    const now = Math.floor(Date.now() / 1000);
    const made = Array.from({ length: count }, newKey);
    const add = db.prepare("INSERT INTO keys (hash, hint, note, days, made) VALUES (?, ?, ?, ?, ?)");
    await db.batch(await Promise.all(made.map(async (key) => add.bind(await hash(key), key.slice(0, KEY_START.length + 6), note, days, now))));
    return answer({ ok: true, made });
  }

  if (ask.do === "list") {
    const find = typeof ask.find === "string" ? ask.find.trim().slice(0, 80) : "";
    const where = find === "" ? "" : " WHERE hash = ?1 OR account = ?2 OR instr(lower(note), lower(?2)) > 0 OR hint = upper(?2)";
    const args = find === "" ? [] : [await hash(tidy(find)), find];
    const [rows, all] = await db.batch([
      db.prepare("SELECT hash, hint, note, days, account, until, off FROM keys" + where + " ORDER BY made DESC, hash LIMIT 200").bind(...args),
      db.prepare("SELECT COUNT(*) AS n FROM keys" + where).bind(...args),
    ]);
    return answer({ ok: true, keys: rows.results, total: all.results[0].n });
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

export default {
  async fetch(request, env) {
    const path = new URL(request.url).pathname;
    const secret = typeof env.ADMIN_PASSWORD === "string" ? env.ADMIN_PASSWORD : "";
    if (request.method !== "POST") {
      if (path !== "/") return page("Nyx key server", "<h1>Nothing here</h1>", 404);
      if (!env.DB) return noDatabase();
      return secret.length < 12 ? noPassword() : home(request);
    }
    if (path !== "/check" && path !== "/admin") return answer({ ok: false, message: "Nothing here." }, 404);

    try {
      if (await tooFast(request, env, path)) return answer({ ok: false, message: "Too many tries. Wait a minute and try again." }, 429);
      if (!env.DB) return answer({ ok: false, message: "The key server isn't set up yet." }, 500);

      const raw = await request.text();
      if (raw.length > 2000) return answer({ ok: false, message: "That's too long." }, 413);
      let ask = null;
      try {
        ask = JSON.parse(raw);
      } catch {}
      if (!ask || typeof ask !== "object") return answer({ ok: false, message: "Bad request." }, 400);

      if (path === "/check") {
        await prepare(env.DB);
        return await check(env.DB, ask);
      }
      if (secret.length < 12) return answer({ ok: false, message: "Set ADMIN_PASSWORD first." }, 500);
      if (typeof ask.password !== "string" || !(await same(ask.password, secret))) return answer({ ok: false, message: "Wrong password." }, 401);
      await prepare(env.DB);
      return await manage(env.DB, ask);
    } catch (problem) {
      console.error(problem);
      return answer({ ok: false, message: "The key server has a problem. Try again later." }, 503);
    }
  },
};
