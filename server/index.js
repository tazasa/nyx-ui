import http from "node:http";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { randomInt } from "node:crypto";
import { fileURLToPath } from "node:url";

const here = (name) => fileURLToPath(new URL(name, import.meta.url));
const stop = (message) => {
  console.error("\n" + message + "\n");
  process.exit(1);
};

const [major, minor] = process.versions.node.split(".").map(Number);
if (major < 22 || (major === 22 && minor < 13)) stop(`This needs Node 22.13 or newer, and your host uses ${process.versions.node}. Pick a newer version in your host's panel, often under Startup.`);

const warn = process.emitWarning;
process.emitWarning = (text, ...more) => (String(text).includes("SQLite") ? undefined : warn.call(process, text, ...more));
const { DatabaseSync } = await import("node:sqlite");
const { default: server } = await import("./server.js");

function settings() {
  const file = here("./settings.json");
  if (!existsSync(file)) {
    const letters = "abcdefghjkmnpqrstuvwxyzABCDEFGHJKMNPQRSTUVWXYZ23456789";
    const password = Array.from({ length: 20 }, () => letters[randomInt(letters.length)]).join("");
    writeFileSync(file, JSON.stringify({ password, port: 0, address: "", proxy: false }, null, 2) + "\n", { mode: 0o600 });
    console.log("Made settings.json. Your password is in there. Keep it to yourself.");
  }
  try {
    return JSON.parse(readFileSync(file, "utf8"));
  } catch {
    return stop("settings.json can't be read. Check the quotes and commas, or delete it and start again to get a new one.");
  }
}

if (process.argv[2] === "setup") {
  const { begin } = await import("./setup/update.js");
  await begin({ database, folder: here("./") });
  await new Promise(() => {});
}

const own = settings();
const password = String(process.env.ADMIN_PASSWORD || own.password || "");
if (password.length < 12) stop("The password in settings.json has to be at least 12 characters long.");
const port = Number(own.port || process.env.SERVER_PORT || process.env.PORT || 8080);
const address = /^https?:\/\/[^/\s]+/.exec(String(own.address || ""))?.[0] || "";

function database(file) {
  const db = new DatabaseSync(file);
  db.exec("PRAGMA journal_mode = WAL; PRAGMA synchronous = NORMAL; PRAGMA busy_timeout = 5000");
  const known = new Map();
  const ready = (sql) => {
    if (!known.has(sql)) {
      if (known.size > 300) known.clear();
      known.set(sql, db.prepare(sql));
    }
    return known.get(sql);
  };
  const run = (sql, values) => {
    if (/^\s*SELECT/i.test(sql)) return { results: ready(sql).all(...values), meta: { changes: 0 } };
    return { results: [], meta: { changes: Number(ready(sql).run(...values).changes) } };
  };
  const statement = (sql, values = []) => ({
    sql, values,
    bind: (...more) => statement(sql, more),
    first: async () => ready(sql).get(...values) ?? null,
    all: async () => run(sql, values),
    run: async () => run(sql, values),
  });
  return {
    close: () => db.close(),
    prepare: (sql) => statement(sql),
    async batch(list) {
      db.exec("BEGIN");
      try {
        const out = list.map((one) => run(one.sql, one.values));
        db.exec("COMMIT");
        return out;
      } catch (problem) {
        db.exec("ROLLBACK");
        throw problem;
      }
    },
  };
}

function limit(most) {
  let minute = 0, seen = new Map();
  return {
    async limit({ key }) {
      const now = Math.floor(Date.now() / 60000);
      if (now !== minute || seen.size > 50000) [minute, seen] = [now, new Map()];
      seen.set(key, (seen.get(key) || 0) + 1);
      return { success: seen.get(key) <= (key.endsWith(" shared") ? most * 50 : most) };
    },
  };
}

const near = /^(127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|::1$|f[cd])/i;
function visitor(request) {
  const ip = String(request.socket.remoteAddress || "").replace(/^::ffff:/i, "");
  if (own.proxy !== true && !near.test(ip)) return ip || "shared";
  const passed = request.headers["cf-connecting-ip"] || String(request.headers["x-forwarded-for"] || "").split(",").pop().trim();
  return /^[0-9a-f.:]{3,45}$/i.test(passed) ? passed : "shared";
}

mkdirSync(here("./data"), { recursive: true });
const DB = database(here("./data/nyx.db"));
const env = { DB, ADMIN_PASSWORD: password, LIMIT: limit(20), ICON_LIMIT: limit(60) };
const ctx = { waitUntil: (work) => void Promise.resolve(work).catch((problem) => console.error(problem)) };

const gate = { problem: "", socket: null, turn: 0, session: null, tries: 0, up: false, restart };
const FINAL = {
  4004: "Discord doesn't accept the bot's token anymore. Copy the new one from Discord's page for your bot and put it in with Nyx Setup, or on this server's page.",
  4013: "Discord refused the connection. Download the newest version.",
  4014: "Discord refused the connection. Download the newest version.",
};

function restart() {
  gate.turn++;
  gate.session = null;
  gate.tries = 0;
  gate.problem = "";
  if (gate.socket) gate.socket.close(1000);
  gate.socket = null;
  gate.up = false;
  connect(gate.turn).catch((problem) => again(gate.turn, problem));
}

function again(turn, problem) {
  if (turn !== gate.turn) return;
  if (problem) console.error("Discord: " + (problem.say || problem.message || problem));
  const wait = Math.min(300, 2 ** gate.tries++) * 1000 + Math.random() * 1000;
  setTimeout(() => turn === gate.turn && connect(turn).catch((next) => again(turn, next)), wait);
}

async function connect(turn) {
  const token = await server.token(env);
  if (!token || turn !== gate.turn) return;
  let link = gate.session && gate.session.link;
  if (!link) {
    const back = await fetch("https://discord.com/api/v10/gateway/bot", { headers: { Authorization: "Bot " + token, "User-Agent": "DiscordBot (https://discord.com, 1)" }, signal: AbortSignal.timeout(10000) });
    if (back.status === 401) {
      gate.problem = FINAL[4004];
      return console.error(gate.problem);
    }
    if (!back.ok) throw new Error("no answer, " + back.status);
    const { url, session_start_limit: left } = await back.json();
    if (left && left.remaining < 5) {
      setTimeout(() => turn === gate.turn && connect(turn).catch((next) => again(turn, next)), left.reset_after + 1000);
      return;
    }
    link = url;
  }
  if (turn !== gate.turn) return;

  const socket = new WebSocket(link + "/?v=10&encoding=json");
  gate.socket = socket;
  let beat = null, heard = true, over = false;
  const send = (op, d) => socket.readyState === 1 && socket.send(JSON.stringify({ op, d }));
  const end = (code) => {
    if (over) return;
    over = true;
    clearTimeout(beat);
    if (socket.readyState < 2) socket.close(code >= 3000 ? code : 4900);
    if (turn !== gate.turn) return;
    if ([4010, 4011, 4012, 4013, 4014, 4004].includes(code)) {
      gate.problem = FINAL[code] || "Discord refused the connection, " + code + ".";
      return console.error(gate.problem);
    }
    if ([1000, 1001, 4007, 4009].includes(code)) gate.session = null;
    again(turn);
  };
  const pulse = (every) => {
    if (!heard) return end(4900);
    heard = false;
    send(1, gate.session ? gate.session.seq : null);
    beat = setTimeout(pulse, every, every);
  };
  const quiet = setTimeout(end, 30000, 4900);

  socket.addEventListener("close", (e) => end(e.code || 1006));
  socket.addEventListener("error", () => end(1006));
  socket.addEventListener("message", (e) => {
    if (over || turn !== gate.turn) return;
    const { op, d, s, t } = JSON.parse(e.data);
    if (gate.session && s) gate.session.seq = s;
    if (op === 10) {
      clearTimeout(quiet);
      beat = setTimeout(pulse, d.heartbeat_interval * Math.random(), d.heartbeat_interval);
      if (gate.session) return send(6, { token, session_id: gate.session.id, seq: gate.session.seq });
      return send(2, {
        token, intents: 0, properties: { os: process.platform, browser: "nyx", device: "nyx" },
        presence: { since: null, afk: false, status: "online", activities: [{ name: "Custom Status", type: 4, state: server.status }] },
      });
    }
    if (op === 11) heard = true;
    if (op === 1) send(1, gate.session ? gate.session.seq : null);
    if (op === 7) end(4900);
    if (op === 9) {
      if (d !== true) gate.session = null;
      setTimeout(end, 1000 + Math.random() * 4000, 4900);
    }
    if (op !== 0) return;
    if (t === "READY") {
      gate.session = { id: d.session_id, link: d.resume_gateway_url, seq: s };
      console.log("The bot is online as " + d.user.username + ". Type /panel in Discord.");
      if (!gate.up) server.woke(env).catch((problem) => console.error("Discord: " + (problem.say || problem.message || problem)));
      gate.up = true;
    }
    if (t === "READY" || t === "RESUMED") setTimeout(() => !over && (gate.tries = 0), 60000);
    if (t === "INTERACTION_CREATE") press(d);
  });
}

async function press(ask) {
  try {
    const body = await server.press(ask, env, ctx);
    if (!body) return;
    const back = await fetch(`https://discord.com/api/v10/interactions/${ask.id}/${ask.token}/callback`, {
      method: "POST", headers: { "Content-Type": "application/json", "User-Agent": "DiscordBot (https://discord.com, 1)" }, body: JSON.stringify(body), signal: AbortSignal.timeout(5000),
    });
    if (!back.ok) console.error("Discord didn't take an answer: " + back.status + " " + (await back.text()).slice(0, 300));
  } catch (problem) {
    console.error(problem);
  }
}

function read(request) {
  return new Promise((done, fail) => {
    const parts = [];
    let size = 0;
    request.on("data", (part) => {
      size += part.length;
      if (size > 1500000) {
        fail(new Error("too long"));
        request.destroy();
      } else parts.push(part);
    });
    request.on("end", () => done(Buffer.concat(parts)));
    request.on("error", fail);
  });
}

const web = http.createServer(async (request, response) => {
  try {
    if (request.url === "/emojis.zip" && request.method === "GET" && existsSync(here("./emojis.zip"))) {
      response.writeHead(200, { "Content-Type": "application/zip" });
      return response.end(readFileSync(here("./emojis.zip")));
    }
    const host = /^[\w.:[\]-]{1,255}$/.test(request.headers.host || "") ? request.headers.host : "localhost:" + port;
    const secure = String(request.headers["x-forwarded-proto"] || "").split(",")[0].trim() === "https";
    const headers = new Headers();
    for (const [name, value] of Object.entries(request.headers)) if (typeof value === "string" && !name.startsWith("cf-")) headers.set(name, value);
    headers.set("CF-Connecting-IP", visitor(request));
    const body = request.method === "GET" || request.method === "HEAD" ? undefined : await read(request);
    const url = new URL(request.url.startsWith("/") ? request.url.replace(/^\/+/, "/") : "/", address || (secure ? "https://" : "http://") + host);
    const back = await server.fetch(new Request(url, { method: request.method, headers, body }), env, ctx);
    const out = Object.fromEntries(back.headers);
    const cookies = back.headers.getSetCookie();
    if (cookies.length > 0) out["set-cookie"] = url.protocol === "https:" ? cookies : cookies.map((c) => c.replace(/;\s*Secure/i, ""));
    response.writeHead(back.status, out);
    response.end(Buffer.from(await back.arrayBuffer()));
  } catch (problem) {
    if (problem.message !== "too long") console.error(problem);
    if (!response.headersSent) response.writeHead(500);
    response.end();
  }
});
web.on("error", (problem) => stop(problem.code === "EADDRINUSE" ? `Port ${port} is taken. Put the port your host gave you in settings.json.` : "The server can't start: " + problem.message));
web.listen(port, "0.0.0.0", async () => {
  console.log("Nyx server is running on port " + port + ".");
  if (await server.token(env).catch(() => null)) console.log("Everything is set up already. You don't have to open anything in a browser.");
  else console.log("Open " + (address || "the address your host shows for this server") + " in a browser to set it up. The password is in settings.json.");
});

server.host(gate);
restart();
const clock = () => server.scheduled({}, env, ctx).catch((problem) => console.error(problem));
setInterval(clock, 900000);

for (const signal of ["SIGINT", "SIGTERM"]) {
  process.on(signal, () => {
    gate.turn++;
    if (gate.socket) gate.socket.close(1000);
    web.close();
    try {
      DB.close();
    } catch {}
    process.exit(0);
  });
}
