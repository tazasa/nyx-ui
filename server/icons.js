const ONLY_THESE_IDS = [];
const FORGET_AFTER = 180;

const code = /^[0-9a-f]{32}$/;
let ready = false;

function answer(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  });
}

function page(title, body, status = 200) {
  const html = `<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>${title}</title>
<style>
  body { margin: 0; padding: 48px 20px; background: #0d0b10; color: #ece8f0; font: 16px/1.6 system-ui, sans-serif; }
  main { max-width: 640px; margin: 0 auto; }
  h1 { margin: 0 0 8px; font-size: 26px; }
  p, li { color: #b9b2c3; }
  b { color: #ece8f0; }
  pre { padding: 16px; overflow-x: auto; border: 1px solid #2c2633; border-radius: 10px; background: #15121a; color: #ffb48a; font: 14px/1.6 ui-monospace, monospace; }
  button { padding: 9px 16px; border: 0; border-radius: 8px; background: #ff6b4a; color: #1a0d09; font: 600 14px system-ui, sans-serif; cursor: pointer; }
  a { color: #ff8f6b; }
</style>
<main>${body}</main>
</html>`;
  return new Response(html, { status, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } });
}

function welcome(request) {
  const address = new URL(request.url).origin.replace(/[^\w:/.\-[\]]/g, "");
  const id = ONLY_THESE_IDS.length > 0 ? String(ONLY_THESE_IDS[0]).replace(/[^\w .-]/g, "") : "my-script";
  return page("Nyx icon server", `
<h1>Your icon server works</h1>
<p>Paste this into your script, below the line that loads Nyx. Change <b>${id}</b> to your script's name.</p>
<pre id="code">local Icons = Nyx:AddUserIcons({
	Id = "${id}",
	Server = "${address}",
	Icon = "star",
})</pre>
<button onclick="navigator.clipboard.writeText(document.getElementById('code').textContent).then(() => { this.textContent = 'Copied' })">Copy</button>
<p>To let people pick their own icon, add this to any section of your menu:</p>
<pre>Section:AddIconPicker({ Name = "Your icon", For = Icons, Flag = "MyIcon" })</pre>
<p>Everything else it can do is in the <a href="https://github.com/tazasa/nyx-ui/blob/main/DOCS.md#user-icons">Nyx documentation</a>.</p>`);
}

function unfinished() {
  return page("Nyx icon server", `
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

function text(value, most) {
  return typeof value === "string" && value.length <= most;
}

async function prepare(db) {
  if (ready) return;
  await db.prepare(
    "CREATE TABLE IF NOT EXISTS icons (room TEXT NOT NULL, me TEXT NOT NULL, secret TEXT NOT NULL, icon TEXT NOT NULL, seen INTEGER NOT NULL, PRIMARY KEY (room, me)) WITHOUT ROWID"
  ).run();
  ready = true;
}

export default {
  async fetch(request, env) {
    if (!env.DB) {
      if (request.method !== "POST") return unfinished();
      return answer({ error: "it has no database yet. Open its address in a browser to see how to add one" }, 500);
    }

    try {
      await prepare(env.DB);
      if (request.method !== "POST") return welcome(request);

      const raw = await request.text();
      if (raw.length > 2000) return answer({ error: "too big" }, 413);

      let ask = null;
      try {
        ask = JSON.parse(raw);
      } catch {}
      const fine = ask && text(ask.script, 60) && text(ask.icon, 80) && text(ask.key, 64) && ask.key.length >= 16
        && code.test(ask.room) && code.test(ask.me);
      if (!fine) return answer({ error: "bad request" }, 400);
      if (ONLY_THESE_IDS.length > 0 && !ONLY_THESE_IDS.includes(ask.script)) return answer({ error: "this Id isn't in ONLY_THESE_IDS" }, 403);

      const now = Math.floor(Date.now() / 1000);
      const old = now - FORGET_AFTER;
      const room = ask.script + "/" + ask.room;
      const work = [];

      if (ask.icon === "") {
        work.push(env.DB.prepare("DELETE FROM icons WHERE room = ? AND me = ? AND secret = ?").bind(room, ask.me, ask.key));
      } else {
        work.push(env.DB.prepare(
          "INSERT INTO icons (room, me, secret, icon, seen) VALUES (?, ?, ?, ?, ?) ON CONFLICT (room, me) DO UPDATE SET secret = excluded.secret, icon = excluded.icon, seen = excluded.seen WHERE icons.secret = excluded.secret OR icons.seen < ?"
        ).bind(room, ask.me, ask.key, ask.icon, now, old));
      }
      if (Math.random() < 0.005) work.push(env.DB.prepare("DELETE FROM icons WHERE seen < ?").bind(old));
      work.push(env.DB.prepare("SELECT me, icon FROM icons WHERE room = ? AND seen >= ? LIMIT 200").bind(room, old));

      const done = await env.DB.batch(work);
      const users = {};
      for (const row of done[done.length - 1].results) users[row.me] = row.icon;
      return answer({ users });
    } catch (problem) {
      return answer({ error: "database problem: " + (problem && problem.message) }, 503);
    }
  },
};
