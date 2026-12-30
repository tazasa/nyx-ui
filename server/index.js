import http from "node:http";
import { fork } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, renameSync, rmSync, statfsSync, statSync, writeFileSync } from "node:fs";
import { createCipheriv, createHash, createHmac, pbkdf2Sync, randomBytes, randomInt, timingSafeEqual } from "node:crypto";
import { fileURLToPath } from "node:url";

const here = (name) => fileURLToPath(new URL(name, import.meta.url));
const inner = process.env.NYX_PART === "server", FOR_GOOD = 78, DAMAGED = 79, RENEWED = 80;
const stop = (message) => {
  console.error("\n" + message + "\n");
  process.exit(inner ? FOR_GOOD : 1);
};
for (const out of [process.stdout, process.stderr]) out.on("error", () => {});

const [major, minor] = process.versions.node.split(".").map(Number);
if (major < 22 || (major === 22 && minor < 13)) stop(`This needs Node 22.13 or newer, and your host uses ${process.versions.node}. Pick a newer version in your host's panel, often under Startup.`);

// an update keeps the files from before in data/before, until the new ones have run for a while
const before = here("./data/before/"), about = before + "update.json", PROVEN = Number(process.env.NYX_PROVEN) || 60000;
const lastRenew = () => {
  try {
    const all = JSON.parse(readFileSync(about, "utf8"));
    return all && Array.isArray(all.files) && all.files.every((name) => /^[\w-]+\.\w+$/.test(name)) ? all : null;
  } catch {
    return null;
  }
};
const noteRenew = (all) => {
  writeFileSync(about + ".part", JSON.stringify(all, null, 2) + "\n");
  renameSync(about + ".part", about);
};
function undo(all, state, why) {
  for (const name of all.files) {
    copyFileSync(before + name, here("./" + name + ".old"));
    renameSync(here("./" + name + ".old"), here("./" + name));
  }
  noteRenew({ ...all, state, why });
}

if (!inner && process.argv[2] !== "setup") await watch();

const said = new Map(), say = console.error;
console.error = (...what) => {
  const now = Date.now(), text = what.map((x) => (x && x.stack) || String(x)).join(" ").slice(0, 300);
  if (now - (said.get(text) || 0) < 60000) return;
  if (said.size > 500) said.clear();
  said.set(text, now);
  say(...what);
};

const warn = process.emitWarning;
process.emitWarning = (text, ...more) => (String(text).includes("SQLite") ? undefined : warn.call(process, text, ...more));
const { DatabaseSync } = await import("node:sqlite");
const { default: server } = await import("./server.js");

function watch() {
  return new Promise((alone) => {
    let part = null, leaving = false, tries = 0, killed = 0, quiet = 0, heard = false, frozen = false, after = "", told = 0, fresh = null, proof = null;
    const back = (state, why) => {
      clearTimeout(proof);
      const was = fresh;
      fresh = null;
      try {
        undo(was, state, why);
        console.error(`Version ${was.to} ${why}, so version ${was.from} is back. Your data is untouched.`);
        after = `The update to version ${was.to} ${why}, so version ${was.from} is back. Your keys, players and settings are untouched.`;
      } catch (problem) {
        console.error(problem);
      }
    };
    const leave = () => {
      leaving = true;
      if (!part || !part.connected) process.exit(0);
      part.send("stop", () => {});
      setTimeout(() => {
        if (part) part.kill("SIGKILL");
        process.exit(0);
      }, 5000);
    };
    const start = () => {
      if (leaving) process.exit(0);
      const began = Date.now(), all = lastRenew();
      let one = null;
      if (all && ["moving", "new"].includes(all.state)) {
        fresh = { ...all, tries: (all.tries || 0) + 1 };
        // cut off in the middle, or a host that went down with it again and again
        if (all.state === "moving") back("stopped", "didn't get in place");
        else if (fresh.tries > 3) back("undone", "didn't start here");
        else noteRenew(fresh);
      }
      const end = (code, signal) => {
        part = null;
        if (leaving) process.exit(0);
        if (code === RENEWED) {
          after = "";
          console.log("The new version is in place. Starting it.");
          return start();
        }
        if (fresh) {
          back("undone", frozen ? "got stuck here" : "didn't start here");
          return start();
        }
        if (code === FOR_GOOD) process.exit(1);
        const lasted = Date.now() - began;
        if (lasted > 600000) tries = 0;
        killed = signal === "SIGKILL" && !frozen && lasted < 120000 ? killed + 1 : 0;
        if (killed > 2) {
          console.error("Your host stops the server right after it starts, so there may not be enough memory. It runs with less now, but can't start itself again after a crash.");
          for (const word of ["SIGINT", "SIGTERM"]) process.off(word, leave);
          return alone();
        }
        const wait = Math.min(60, 2 ** tries++), loud = Date.now() - told > 3600000;
        const why = frozen ? " because it was stuck" : signal === "SIGKILL" ? ". Your host may be out of memory" : "";
        after = code === DAMAGED ? "damaged" : loud ? "crash" : "quiet";
        if (loud) told = Date.now();
        setTimeout(() => {
          if (leaving) process.exit(0);
          console.error(`The server stopped${why}. It starts again in ${wait === 1 ? "a second" : wait + " seconds"}.`);
          setTimeout(start, wait * 1000);
        }, 200);
      };
      try {
        one = fork(here("./index.js"), process.argv.slice(2), { env: { ...process.env, NYX_PART: "server", NYX_KEEPER: "2", NYX_AFTER: after }, windowsHide: true });
      } catch (problem) {
        console.error(problem);
      }
      if (one) one.on("error", (problem) => console.error(problem));
      if (!one || !one.pid) return after === "" ? alone() : end(1);
      [part, quiet, heard, frozen] = [one, 0, false, false];
      one.on("message", (word) => {
        [quiet, heard] = [0, true];
        if (word !== "up" || !fresh || part !== one) return;
        proof = setTimeout(() => {
          if (!fresh || part !== one) return;
          noteRenew({ ...fresh, state: "done" });
          fresh = null;
        }, PROVEN);
      });
      one.on("exit", end);
    };
    start();
    if (!part) return;
    setInterval(() => {
      if (!part || ++quiet < (heard ? 7 : fresh ? 18 : 40)) return;
      frozen = true;
      part.kill("SIGKILL");
    }, 10000);
    for (const word of ["SIGINT", "SIGTERM"]) process.on(word, leave);
    process.on("uncaughtException", (problem) => console.error(problem));
  });
}

const note = here("./update.txt"), boxed = here("./backup/"), forced = existsSync(boxed + "restore.txt");
const updating = existsSync(note), above = updating && ["../index.js", "../settings.json", "../data/nyx.db"].every((name) => existsSync(here(name)));
const hasData = () => ["nyx.db", "new.db"].some((name) => existsSync(here("./data/" + name))) || (existsSync(here("./data/copies")) && readdirSync(here("./data/copies")).some((name) => /^\d{4}-\d\d-\d\d\.db$/.test(name)));
const peek = (file) => {
  try {
    const all = JSON.parse(readFileSync(file, "utf8"));
    return all && typeof all === "object" && !Array.isArray(all) ? all : null;
  } catch {
    return null;
  }
};
const store = (file, { made, ...all }) => {
  writeFileSync(file + ".part", JSON.stringify(all, null, 2) + "\n", { mode: 0o600 });
  renameSync(file + ".part", file);
};
const stray = (lost) => stop(`This is an update, but ${lost.join(" and ")} from your server ${lost.length > 1 ? "aren't" : "isn't"} here, so nothing was started and nothing was changed.\nMove the new files into the folder where your server was, or put ${lost.join(" and ")} back into this one. The Nyx app can give them to you again.\nDo you want to start over with an empty server? Then delete update.txt and start again.`);

const former = new Set();
// settings.json is never made up when there's another one: a second copy lies in the data folder, and every update brings one
function settings() {
  const file = here("./settings.json"), spare = here("./data/settings.json"), box = peek(boxed + "settings.json");
  if (!existsSync(file)) {
    const from = [[spare, "the copy in the data folder"], above && [here("../settings.json"), "your server one folder up"], [boxed + "settings.json", "the backup in your update"]].filter(Boolean).find(([name]) => peek(name));
    if (from) {
      store(file, peek(from[0]));
      console.log(`settings.json was gone, so it's back from ${from[1]}. Your password is the same as before.`);
    }
  } else if (forced && box) store(file, { ...peek(file), password: box.password, address: box.address || (peek(file) || {}).address || "" });
  if (updating) {
    const lost = [!existsSync(file) && !process.env.ADMIN_PASSWORD && "settings.json", !hasData() && !above && !existsSync(boxed + "nyx.db") && "the data folder"].filter(Boolean);
    if (lost.length > 0) stray(lost);
  }
  if (!existsSync(file)) {
    const letters = "abcdefghjkmnpqrstuvwxyzABCDEFGHJKMNPQRSTUVWXYZ23456789";
    const password = Array.from({ length: 20 }, () => letters[randomInt(letters.length)]).join("");
    store(file, { password, port: 0, address: "", proxy: false });
    console.log("Made settings.json. Your password is in there. Keep it to yourself.");
  }
  let own = peek(file);
  const last = peek(spare);
  for (const old of [last && last.password, last && last.before]) if (typeof old === "string" && old.length >= 12) former.add(old);
  // a whole new file doesn't know the port this host had
  if (own && last && !own.port && last.port && existsSync(here("./data/new.db"))) store(file, (own = { ...own, port: last.port, proxy: last.proxy === true }));
  if (!own && !last) stop("settings.json can't be read. Check the quotes and commas, or delete it and start again to get a new one.");
  if (!own) console.error("settings.json can't be read, so the last one that worked is used. Check the quotes and commas.");
  else if (String(own.password || "").length >= 12 && JSON.stringify(own) !== JSON.stringify(last)) {
    mkdirSync(here("./data"), { recursive: true });
    // the old password stays next to it until everything it locked is locked with the new one
    store(spare, last && last.password && last.password !== own.password ? { ...own, before: last.password } : own);
  }
  return own || last;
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
let address = /^https?:\/\/[^/\s]+/.exec(String(own.address || ""))?.[0] || "";

function database(file, failed = () => {}) {
  const db = new DatabaseSync(file);
  db.exec("PRAGMA journal_mode = WAL; PRAGMA synchronous = NORMAL; PRAGMA busy_timeout = 5000");
  const known = new Map();
  const careful = (work) => {
    try {
      return work();
    } catch (problem) {
      failed(problem);
      throw problem;
    }
  };
  const ready = (sql) => {
    if (!known.has(sql)) {
      if (known.size > 300) known.clear();
      known.set(sql, db.prepare(sql));
    }
    return known.get(sql);
  };
  const run = (sql, values) => careful(() => {
    if (/^\s*SELECT/i.test(sql)) return { results: ready(sql).all(...values), meta: { changes: 0 } };
    return { results: [], meta: { changes: Number(ready(sql).run(...values).changes) } };
  });
  const statement = (sql, values = []) => ({
    sql, values,
    bind: (...more) => statement(sql, more),
    first: async () => careful(() => ready(sql).get(...values) ?? null),
    all: async () => run(sql, values),
    run: async () => run(sql, values),
  });
  return {
    close: () => db.close(),
    copy: (to) => careful(() => db.prepare("VACUUM INTO ?").run(to)),
    prepare: (sql) => statement(sql),
    async batch(list) {
      db.exec("BEGIN");
      try {
        const out = list.map((one) => run(one.sql, one.values));
        careful(() => db.exec("COMMIT"));
        return out;
      } catch (problem) {
        try {
          db.exec("ROLLBACK");
        } catch {}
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
// with a safe address: is it somebody who still comes to the old one, in the open?
const cameOld = (request) => /^https:/i.test(address) && !cameSafe(request) && !address.toLowerCase().endsWith("//" + String(request.headers.host || "").toLowerCase());
const passedOn = (request) => request.headers["cf-connecting-ip"] || String(request.headers["x-forwarded-for"] || "").split(",").pop().trim();
const cameSafe = (request) => String(request.headers["x-forwarded-proto"] || "").split(",")[0].trim() === "https";
function visitor(request) {
  const ip = String(request.socket.remoteAddress || "").replace(/^::ffff:/i, "");
  if (own.proxy !== true && !near.test(ip)) return { who: ip || "shared", loose: false };
  const passed = passedOn(request);
  // the old address goes on next to the safe one. Who comes straight to it has an address of their own
  if (!passed && !near.test(ip) && cameOld(request)) return { who: ip || "shared", loose: false };
  return { who: /^[0-9a-f.:]{3,45}$/i.test(passed) ? passed : "shared", loose: true };
}

const folder = here("./data/"), main = folder + "nyx.db", copies = folder + "copies/";
const kind = (problem) => (problem.errcode || 0) & 255;
let after = process.env.NYX_AFTER || "", checked = after === "damaged", crowded = false;

function state(file, whole) {
  if (!existsSync(file) || statSync(file).size === 0) return "missing";
  let db = null;
  try {
    db = new DatabaseSync(file);
    const row = db.prepare(whole || statSync(file).size < 5e7 ? "PRAGMA integrity_check(1)" : "PRAGMA quick_check(1)").get();
    if (Object.values(row)[0] !== "ok") return "damaged";
    return db.prepare("SELECT 1 FROM sqlite_master LIMIT 1").get() ? "good" : "missing";
  } catch (problem) {
    if ([11, 26].includes(kind(problem))) return "damaged";
    throw problem;
  } finally {
    if (db) db.close();
  }
}

function opens(file) {
  let db = null;
  try {
    db = new DatabaseSync(file);
    db.exec("PRAGMA journal_mode = WAL");
    return db.prepare("SELECT COUNT(*) AS n FROM sqlite_master").get().n > 0;
  } catch (problem) {
    if ([11, 26].includes(kind(problem))) return false;
    throw problem;
  } finally {
    if (db) db.close();
  }
}

const kept = () => (existsSync(copies) ? readdirSync(copies).filter((name) => /^\d{4}-\d\d-\d\d\.db$/.test(name)).sort().reverse() : []);
const newest = () => kept().map((name) => copies + name).find((file) => state(file) === "good");
const prune = (most) => kept().slice(most).forEach((name) => rmSync(copies + name, { force: true }));

function aside(to) {
  const there = existsSync(main);
  for (const end of ["", "-wal", "-shm"]) {
    if (there) rmSync(to + end, { force: true });
    if (existsSync(main + end)) renameSync(main + end, to + end);
  }
}

async function moveIn(next) {
  if (state(next, true) !== "good") {
    rmSync(next, { force: true });
    return console.error("The new file didn't arrive whole, so everything stays the way it was. Upload it again.");
  }
  const from = state(main) === "good" ? main : newest();
  if (from) {
    let db = null;
    try {
      db = new DatabaseSync(next);
      db.prepare("ATTACH ? AS old").run(from);
      const columns = (where, table) => db.prepare(`SELECT name FROM pragma_table_info(?, ?)`).all(table, where).map((c) => c.name);
      let sum = 0;
      for (const [table, wanted] of Object.entries(server.moves)) {
        const there = columns("old", table), both = columns("main", table).filter((c) => wanted.includes(c) && there.includes(c)).join(", ");
        if (both) sum += Number(db.prepare(`INSERT OR IGNORE INTO main.${table} (${both}) SELECT ${both} FROM old.${table}`).run().changes);
      }
      // a rebuilt file: what was connected on the server's own page stays connected. And a new file without a bot never cuts off the one that's here
      const blank = columns("main", "bot").length > 0 && !db.prepare("SELECT 1 FROM main.bot WHERE name = 'token'").get();
      if ((blank || existsSync(boxed + "settings.json")) && columns("old", "bot").length > 0) {
        const token = db.prepare("SELECT value FROM old.bot WHERE name = 'token'").get(), plugs = (where) => JSON.parse((db.prepare(`SELECT value FROM ${where}.bot WHERE name = 'plugs'`).get() || { value: "{}" }).value);
        if (token && (await server.reads(token.value, password))) {
          if (blank) db.exec("INSERT OR REPLACE INTO main.bot (name, value) SELECT name, value FROM old.bot WHERE name IN ('app', 'token', 'place')");
          db.prepare("INSERT OR REPLACE INTO main.bot (name, value) VALUES ('plugs', ?)").run(JSON.stringify({ ...plugs("old"), ...plugs("main") }));
          db.exec("INSERT OR IGNORE INTO main.bot (name, value) SELECT name, value FROM old.bot WHERE name = 'gittoken'");
          const both = columns("old", "ads").filter((c) => columns("main", "ads").includes(c)).join(", ");
          if (both) db.exec(`INSERT OR IGNORE INTO main.ads (${both}) SELECT ${both} FROM old.ads`);
        }
      }
      const bot = (where) => `(SELECT json_extract(value, '$.id') FROM ${where}.bot WHERE name = 'app')`;
      if (columns("old", "bot").length > 0) db.exec(`INSERT INTO main.bot (name, value) SELECT name, value FROM old.bot WHERE name IN ('look', 'bans', 'base', 'tick', 'emojis', 'logo', 'shelf', 'about', 'release', 'build', 'built', 'tickets', 'faces', 'git', 'gitseen', 'errors', 'club', 'menu', 'share', 'renew', 'zone') AND ${bot("old")} = ${bot("main")} ON CONFLICT (name) DO UPDATE SET value = CASE name WHEN 'look' THEN json_patch(excluded.value, value) ELSE value END`);
      if (sum > 0) console.log("Your new file is in place. The keys and players that were here before are still there.");
    } catch (problem) {
      console.error(problem);
    } finally {
      if (db) db.close();
    }
  }
  aside(copies + "replaced.db");
  renameSync(next, main);
}

// signing in alone leaves a line or two behind, that doesn't make it a server somebody uses
const bare = (file) => {
  const db = new DatabaseSync(file);
  try {
    const there = db.prepare("SELECT name FROM sqlite_master WHERE type = 'table'").all().map((t) => t.name);
    return ["keys", "players", "blocks", "bot"].every((table) => !there.includes(table) || !db.prepare(`SELECT 1 FROM ${table}${table === "bot" ? " WHERE name NOT IN ('doors', 'zone')" : ""} LIMIT 1`).get());
  } finally {
    db.close();
  }
};

// no key and no bot: that's a server that started empty, also when players joined it already
const hollow = (file) => {
  const db = new DatabaseSync(file);
  try {
    const there = db.prepare("SELECT name FROM sqlite_master WHERE type = 'table'").all().map((t) => t.name);
    return !(there.includes("keys") && db.prepare("SELECT 1 FROM keys LIMIT 1").get()) && !(there.includes("bot") && db.prepare("SELECT 1 FROM bot WHERE name = 'token'").get());
  } finally {
    db.close();
  }
};

let unfilled = false;
// adds what the backup has and this server doesn't. Nothing that's here gets replaced
async function fill(from, whole) {
  const db = new DatabaseSync(main);
  try {
    db.prepare("ATTACH ? AS box").run(from);
    const columns = (where, table) => db.prepare("SELECT name FROM pragma_table_info(?, ?)").all(table, where).map((c) => c.name), token = (where) => (columns(where, "bot").length > 0 ? db.prepare(`SELECT value FROM ${where}.bot WHERE name = 'token'`).get() : null);
    const mine = token("main"), unread = mine && token("box") && !(await server.reads(mine.value, password));
    let sum = 0;
    db.exec("BEGIN");
    if (whole) db.exec("INSERT OR REPLACE INTO main.bot (name, value) SELECT name, value FROM box.bot WHERE name IN ('look', 'bans', 'base', 'tick')");
    if (unread) db.exec("DELETE FROM main.bot WHERE name IN ('app', 'token', 'place', 'plugs', 'gittoken'); DELETE FROM main.ads");
    for (const table of [...Object.keys(server.moves), "ads", "bot"]) {
      const both = columns("box", table).filter((c) => columns("main", table).includes(c)).join(", ");
      if (both) sum += Number(db.prepare(`INSERT OR IGNORE INTO main.${table} (${both}) SELECT ${both} FROM box.${table}`).run().changes);
    }
    db.exec("COMMIT");
    if (sum > 0) console.log("What was missing is back from the backup.");
  } catch (problem) {
    unfilled = true;
    console.error(problem);
  } finally {
    db.close();
  }
}

async function bringBack() {
  const box = boxed + "nyx.db", good = existsSync(box) && state(box, true) === "good";
  // a data file with nothing in it, or a damaged one without a copy, is as good as none
  const how = hasData() && !existsSync(folder + "new.db") && (good || above) ? state(main) : "", useless = ["missing", "damaged"].includes(how) && !newest();
  if (!hasData() || useless) {
    let from = "";
    rmSync(main + ".part", { force: true });
    if (above && state(here("../data/nyx.db")) === "good") {
      const db = new DatabaseSync(here("../data/nyx.db"));
      db.prepare("VACUUM INTO ?").run(main + ".part");
      db.close();
      from = "the server one folder up";
    } else if (good) {
      copyFileSync(box, main + ".part");
      from = "the backup in your update";
    }
    if (from) {
      aside(folder + "damaged.db");
      renameSync(main + ".part", main);
      const { made } = peek(boxed + "settings.json") || {};
      after = `Your server's data was gone after the update, so I put it back from ${from}${from.includes("backup") && made ? `, made <t:${made}:f>` : ""}.`;
      console.log(`${how === "damaged" ? "The data was damaged" : useless ? "The data file was empty" : "The data folder was gone"}, so your keys, players and bot are back from ${from}.`);
    } else if (updating && !useless) stray(["the data folder"]);
  } else if (good && !existsSync(folder + "new.db") && how === "good" && (forced || bare(main) || (hollow(main) && !hollow(box)))) await fill(box);
}
const settled = () => {
  for (const name of [boxed + "restore.txt", boxed, note]) {
    try {
      rmSync(name, { recursive: true, force: true });
    } catch (problem) {
      console.error(problem);
    }
  }
};

async function open() {
  mkdirSync(folder, { recursive: true });
  await bringBack();
  mkdirSync(copies, { recursive: true });
  if (existsSync(folder + "new.db")) {
    const blank = state(main) === "good" ? bare(main) : !newest();
    await moveIn(folder + "new.db");
    if (blank && existsSync(boxed + "nyx.db") && state(boxed + "nyx.db", true) === "good" && state(main) === "good") await fill(boxed + "nyx.db", true);
  }
  const how = state(main, checked);
  if (how !== "good") {
    const from = newest();
    if (from) {
      const at = Math.floor(statSync(from).mtimeMs / 1000), what = how === "damaged" ? "was damaged" : "was gone";
      copyFileSync(from, main + ".part");
      aside(folder + "damaged.db");
      renameSync(main + ".part", main);
      checked = false;
      after = `Your server's data ${what}, so I put the copy from <t:${at}:f> back. Keys made after that are gone, so please make those again.`;
      console.error(`data/nyx.db ${what}, so the copy from ${new Date(at * 1000).toISOString().slice(0, 16).replace("T", " ")} UTC is in place now. Keys made after that are gone.${how === "missing" ? " To start over, delete the whole data folder." : ""}`);
    } else if (how === "damaged") {
      const usable = opens(main);
      checked = usable;
      if (!usable) aside(folder + "damaged.db");
      after = usable
        ? "Your server's data is damaged and there's no copy of it yet, so some things may not work. Upload a new file from the Nyx app to repair it."
        : "Your server's data is damaged and there's no copy of it yet, so it starts empty: keys, players and the bot are missing. Upload a new file from the Nyx app to put back what's in there. The damaged file is kept as data/damaged.db.";
      console.error(after.replace("Your server's data", "data/nyx.db"));
    }
  }
  return database(main, (problem) => {
    if (kind(problem) === 13 || problem.errcode === 778) prune(1);
    if (![11, 26].includes(kind(problem)) || checked || !inner) return;
    console.error("data/nyx.db is damaged. Starting again to repair it.");
    process.exit(DAMAGED);
  });
}

function copy(now) {
  const part = copies + "part.db";
  try {
    const size = statSync(main).size, today = copies + new Date().toISOString().slice(0, 10) + ".db";
    if (!now && existsSync(today) && Date.now() - statSync(today).mtimeMs < (size < 5e7 ? 3500000 : 86000000)) return;
    prune(Math.max(1, Math.min(7, Math.floor(1e8 / size))));
    rmSync(part, { force: true });
    const disk = statfsSync(folder);
    if (disk.bavail * disk.bsize < size * 3) {
      if (!crowded) console.error("The disk is almost full, so there are no new copies of your data. Delete something you don't need.");
      crowded = true;
      return;
    }
    crowded = false;
    DB.copy(part);
    if (state(part) === "good") renameSync(part, today);
  } catch (problem) {
    console.error(problem);
    rmSync(part, { force: true });
  }
}

let DB;
try {
  DB = await open();
  // a backup that couldn't be put back stays for the next start
  if (!unfilled) settled();
} catch (problem) {
  if ([10, 13, 14].includes(kind(problem))) prune(1);
  throw problem;
}
copy();
const env = { DB, ADMIN_PASSWORD: password, LIMIT: limit(20), ICON_LIMIT: limit(60) };

// the tokens in the data are locked with the password, so they move along when there's a new one in settings.json
async function moveLocks() {
  former.delete(password);
  for (const old of former) if ((await server.rekey(DB, old, password)) > 0) console.log("There's a new password in settings.json. The bot and your key services stay connected.");
  const spare = here("./data/settings.json"), { before, ...rest } = peek(spare) || {};
  if (before) store(spare, rest);
}
await moveLocks().catch((problem) => console.error(problem.say || problem));

async function newPassword(next) {
  const no = (say) => Object.assign(new Error(say), { say }), file = here("./settings.json"), spare = here("./data/settings.json"), now = peek(file) || own, old = env.ADMIN_PASSWORD;
  if (process.env.ADMIN_PASSWORD) throw no("Your host sets the password itself. Look for ADMIN_PASSWORD in its panel and change it there.");
  try {
    mkdirSync(here("./data"), { recursive: true });
    store(spare, { ...now, password: next, before: old });
    store(file, { ...now, password: next });
  } catch (problem) {
    console.error(problem);
    throw no("Your host doesn't let the server change settings.json. Change the password in there yourself and restart the server.");
  }
  await server.rekey(DB, old, next);
  env.ADMIN_PASSWORD = next;
  store(spare, { ...now, password: next });
}

// the host has a name with https in front of this server. server.js tells it once somebody with the password came that way
async function newAddress(host, picked) {
  if (!/^(?=.*[a-z])[a-z0-9-]+(\.[a-z0-9-]+)+(:\d{1,5})?$/i.test(host)) return false;
  const next = picked || !/^https:/i.test(address) ? "https://" + host.toLowerCase() : address, more = { address: next, proxy: true };
  if (next === address && own.proxy === true) return false;
  const file = here("./settings.json"), spare = here("./data/settings.json"), now = peek(file) || own;
  try {
    mkdirSync(here("./data"), { recursive: true });
    store(file, { ...now, ...more });
    store(spare, { ...(peek(spare) || now), ...more });
  } catch (problem) {
    console.error(problem);
    const say = `Your host doesn't let the server change settings.json. Put "address": "${next}" and "proxy": true in there yourself and restart the server.`;
    throw Object.assign(new Error(say), { say });
  }
  Object.assign(own, more);
  address = next;
  gate.kept = { ...gate.kept, ...more };
  console.log(`This server is reached at ${next} now. The old address goes on working.`);
  return true;
}

// An address without https can be read on the way. The app and the server's page lock what they send with a key made from the password,
// so the password itself is never sent. server.js doesn't know about it: it gets the question opened, and its answer is locked here
const veil = { salt: randomBytes(16).toString("hex"), seen: new Map(), password: "", keys: null };
const signed = (key, text) => createHmac("sha256", key).update(text).digest();
const scramble = (key, id, body) => createCipheriv("chacha20", key, Buffer.concat([Buffer.alloc(4), Buffer.from(id, "hex")])).update(body);

function veilKeys() {
  if (veil.password !== env.ADMIN_PASSWORD) {
    const main = pbkdf2Sync(env.ADMIN_PASSWORD, Buffer.from(veil.salt, "hex"), 100000, 32, "sha256");
    veil.keys = Object.fromEntries(["ask lock", "ask sign", "answer lock", "answer sign"].map((name) => [name, signed(main, name)]));
    veil.password = env.ADMIN_PASSWORD;
  }
  return veil.keys;
}

function unveil(body) {
  const text = body && body.length < 1500000 ? body.toString() : "", now = Math.floor(Date.now() / 1000), hello = (more, status) => ({ status, say: { ok: false, sealed: 1, salt: veil.salt, time: now, ...more } });
  if (/^\{"hello":/.test(text)) return hello({ ok: true }, 200);
  if (!/^\{"sealed":/.test(text)) return null;
  let ask;
  try {
    ask = JSON.parse(text).sealed;
  } catch {}
  if (!ask || !/^[0-9a-f]{24}$/.test(ask.id) || !Number.isInteger(ask.at) || typeof ask.body !== "string" || !/^[0-9a-f]{64}$/.test(ask.sign)) return { status: 400, say: { ok: false, message: "Bad request." } };
  // the same question can't be sent a second time by somebody who copied it. All of this is checked before the password, so the answer doesn't give away if it was right
  for (const [id, until] of veil.seen) if (until < now || veil.seen.size > 200000) veil.seen.delete(id); else break;
  if (ask.salt !== veil.salt || Math.abs(ask.at - now) > 120 || veil.seen.has(ask.id)) return hello({ stale: true, message: "Ask again." }, 409);
  veil.seen.set(ask.id, now + 300);
  const keys = veilKeys();
  if (!timingSafeEqual(signed(keys["ask sign"], `${ask.id}|${ask.at}|${ask.body}`), Buffer.from(ask.sign, "hex"))) return { body: '{"password":0}' };
  let open;
  try {
    open = JSON.parse(scramble(keys["ask lock"], ask.id, Buffer.from(ask.body, "base64")).toString());
  } catch {
    return { body: '{"password":0}' };
  }
  return {
    body: JSON.stringify({ ...open, password: env.ADMIN_PASSWORD }),
    lock(status, answer) {
      const id = randomBytes(12).toString("hex"), text = scramble(keys["answer lock"], id, answer).toString("base64");
      return Buffer.from(JSON.stringify({ sealed: { id, body: text, sign: signed(keys["answer sign"], `${ask.id}|${id}|${status}|${text}`).toString("hex") } }));
    },
  };
}
const ctx = { waitUntil: (work) => void Promise.resolve(work).catch((problem) => console.error(problem)) };

// a new version comes from Nyx's own GitHub, and only when it's exactly what the list there says
const REPO = process.env.NYX_FROM || "https://raw.githubusercontent.com/tazasa/nyx-ui/main/server/", PARTS = ["index.js", "server.js", "emojis.zip"];
const digest = (body) => createHash("sha256").update(body).digest("hex"), trouble = (say) => Object.assign(new Error(say), { say });
const newer = (a, b) => {
  const [x, y] = [a, b].map((v) => v.split(".").map(Number));
  return [0, 1, 2].map((i) => x[i] - y[i]).find((n) => n !== 0) > 0;
};
async function get(name, most, ms) {
  const back = await fetch(REPO + name, { signal: AbortSignal.timeout(ms) }).catch(() => null);
  if (!back || !back.ok) throw trouble("GitHub doesn't answer right now. Try again in a few minutes.");
  const parts = [];
  let size = 0;
  for await (const part of back.body) {
    if ((size += part.length) > most) throw trouble("GitHub sent something else. Try again in a few minutes.");
    parts.push(part);
  }
  return Buffer.concat(parts);
}
const renewal = {
  can: !inner || process.env.NYX_KEEPER !== "2" ? "alone" : "", busy: false, seen: null, at: 0,
  last() {
    const all = lastRenew();
    return all && { from: all.from, to: all.to, state: all.state, at: all.at, why: all.why || "" };
  },
  async look(now) {
    if (!this.seen || Date.now() - this.at > (now ? 20000 : 3600000)) {
      let list = null;
      try {
        list = JSON.parse((await get("setup/app.json", 100000, 8000)).toString());
      } catch (problem) {
        if (problem.say) throw problem;
      }
      const right = (name) => Array.isArray(list.files[name]) && list.files[name][0] > 0 && list.files[name][0] < 2e7 && /^[0-9a-f]{64}$/.test(list.files[name][1]);
      if (!list || !list.files || !/^\d{1,4}\.\d{1,4}\.\d{1,4}$/.test(list.version) || !PARTS.every(right)) throw trouble("GitHub sent something else. Try again in a few minutes.");
      [this.seen, this.at] = [list, Date.now()];
    }
    const { version, node = "22.13.0" } = this.seen, last = lastRenew();
    return { version, fresh: newer(version, server.version), node: newer(String(node), process.versions.node) ? String(node) : "", bad: !!last && last.state === "undone" && last.to === version };
  },
  async go() {
    if (this.can) throw trouble("This server can't do that by itself. Use the update file from the Nyx app.");
    if (this.busy) throw trouble("It's getting the new version already.");
    this.busy = true;
    try {
      const { version, fresh, node } = await this.look(true);
      if (!fresh) throw trouble(`This is the newest version already, ${server.version}.`);
      if (node) throw trouble(`Version ${version} needs Node ${node} or newer, and your host uses ${process.versions.node}. Pick a newer one in your host's panel first.`);
      const names = PARTS.filter((name) => name.endsWith(".js") || existsSync(here("./" + name))), wanted = names.filter((name) => digest(readFileSync(here("./" + name))) !== this.seen.files[name][1]);
      const disk = statfsSync(folder);
      if (disk.bavail * disk.bsize < 3e7) throw trouble("The disk of your host is almost full. Delete something there first.");
      const bodies = await Promise.all(wanted.map(async (name) => {
        const [size, sum] = this.seen.files[name], body = await get(name + "?" + sum.slice(0, 12), size, 120000);
        if (digest(body) !== sum) {
          this.seen = null;
          throw trouble("The new files didn't arrive whole, so nothing was changed. Try again in a few minutes.");
        }
        return [name, body];
      }));
      const pack = existsSync(here("./package.json")) ? peek(here("./package.json")) : null;
      if (pack) bodies.push(["package.json", Buffer.from(JSON.stringify({ ...pack, version }, null, 2) + "\n")]);
      copy(true);
      const all = { from: server.version, to: version, at: Math.floor(Date.now() / 1000), files: bodies.map(([name]) => name), tries: 0 };
      try {
        rmSync(before, { recursive: true, force: true });
        mkdirSync(before, { recursive: true });
        for (const name of all.files) copyFileSync(here("./" + name), before + name);
        for (const [name, body] of bodies) writeFileSync(here("./" + name + ".new"), body);
        noteRenew({ ...all, state: "moving" });
        for (const [name] of bodies) renameSync(here("./" + name + ".new"), here("./" + name));
        noteRenew({ ...all, state: "new" });
      } catch (problem) {
        console.error(problem);
        for (const name of all.files) rmSync(here("./" + name + ".new"), { recursive: true, force: true });
        if ((lastRenew() || {}).state === "moving") undo(all, "stopped", "didn't get in place");
        throw trouble("Your host doesn't let the server change its own files, so nothing was changed. Use the update file from the Nyx app.");
      }
      console.log(`Updating from version ${all.from} to ${all.to}.`);
      setTimeout(() => leave(RENEWED), 1500);
      return all;
    } catch (problem) {
      this.busy = false;
      throw problem;
    }
  },
};

const gate = { kept: { port: own.port || 0, address, proxy: own.proxy === true }, problem: "", socket: null, turn: 0, session: null, tries: 0, up: false, restart, renew: renewal, password: newPassword, address: newAddress };
const FINAL = {
  4004: "Discord doesn't accept the bot's token anymore. Copy the new one from Discord's page for your bot and put it in with the Nyx app, or on this server's page.",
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

function rest(turn) {
  setTimeout(() => turn === gate.turn && connect(turn).catch((problem) => again(turn, problem)), 1800000);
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
      console.error(gate.problem);
      return rest(turn);
    }
    if (back.status === 429) {
      const said = await back.json().catch(() => null), after = Math.max(5, Number(said && said.retry_after) || Number(back.headers.get("retry-after")) || 60), time = after < 90 ? `${Math.ceil(after)} seconds` : `${Math.ceil(after / 60)} minutes`;
      if (after > 20) {
        gate.problem = said ? `Discord wants a break of about ${time}. The bot connects by itself after that.` : `Discord blocks the internet address of this server for about ${time}, because it got too many requests from it. On a shared host that's often other people's bots. The bot connects by itself after that. If it keeps happening, ask your host for another address.`;
        console.error(gate.problem);
      }
      setTimeout(() => turn === gate.turn && connect(turn).catch((next) => again(turn, next)), after * 1000 + 1000);
      return;
    }
    if (!back.ok) throw new Error("no answer, " + back.status);
    const { url, session_start_limit: left } = await back.json();
    if (left && left.remaining < 5) {
      setTimeout(() => turn === gate.turn && connect(turn).catch((next) => again(turn, next)), left.reset_after + 1000);
      return;
    }
    link = url;
  }
  // only a waiting room needs to know who joins a call
  if (!gate.session) gate.hears = await server.hears(env).catch(() => false);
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
      gate.session = null;
      console.error(gate.problem);
      return rest(turn);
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
  const hear = ({ op, d, s, t }) => {
    if (gate.session && s) gate.session.seq = s;
    if (op === 10) {
      const every = d && d.heartbeat_interval > 0 ? d.heartbeat_interval : 41250;
      clearTimeout(quiet);
      clearTimeout(beat);
      beat = setTimeout(pulse, every * Math.random(), every);
      if (gate.session) return send(6, { token, session_id: gate.session.id, seq: gate.session.seq });
      return send(2, {
        token, intents: gate.hears ? 129 : 0, properties: { os: process.platform, browser: "nyx", device: "nyx" },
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
      gate.problem = "";
      console.log("The bot is online as " + d.user.username + ". Type /panel in Discord.");
      const news = lastRenew(), grown = !!news && news.state === "new" && news.to === server.version && news.tries < 2 ? news : null;
      if (!gate.up) server.woke(env, after === "crash" ? "The server stopped by itself for a moment and is running again. Nothing was lost." : after.includes(" ") ? after : "", grown).catch((problem) => console.error("Discord: " + (problem.say || problem.message || problem)));
      gate.up = true;
      after = "";
    }
    if (t === "READY" || t === "RESUMED") setTimeout(() => !over && (gate.tries = 0), 60000);
    if (t === "INTERACTION_CREATE") press(d);
    if (t === "VOICE_STATE_UPDATE" && d.channel_id && d.member && d.member.user && !d.member.user.bot) server.joined(env, { user: d.member.user.id, name: d.member.nick || d.member.user.global_name || d.member.user.username, channel: d.channel_id });
  };
  socket.addEventListener("message", (e) => {
    if (over || turn !== gate.turn) return;
    try {
      hear(JSON.parse(e.data));
    } catch (problem) {
      console.error("Discord sent something odd: " + (problem.message || problem));
    }
  });
}

function credited(part) {
  const line = typeof part.content === "string" ? part.content.slice(part.content.lastIndexOf("\n") + 1).replace(/^<:\w+:\d+> /, "") : "";
  return createHash("sha256").update(line).digest("hex").endsWith("31464255de8e19f8") || (part.components || []).some(credited);
}

async function press(ask) {
  const send = async (body, turns = 1) => {
    try {
      const back = await fetch(`https://discord.com/api/v10/interactions/${ask.id}/${ask.token}/callback`, {
        method: "POST", headers: { "Content-Type": "application/json", "User-Agent": "DiscordBot (https://discord.com, 1)" }, body: JSON.stringify(body), signal: AbortSignal.timeout(5000),
      });
      return back.ok ? "" : back.status + " " + (await back.text()).slice(0, 300);
    } catch (problem) {
      if (turns > 0) return send(body, turns - 1);
      throw problem;
    }
  };
  try {
    let body = await server.press(ask, env, ctx);
    if (!body) return;
    if (body.data && body.data.components && !body.data.custom_id && !credited(body.data)) body = { ...body, data: { flags: 32768 | 64, allowed_mentions: { parse: [] }, components: [{ type: 10, content: "The Nyx credit was changed in this copy of the server, so the bot is off. Keys and icons still work. Get the real one at github.com/tazasa/nyx-ui." }] } };
    for (const one of [body, server.plain(body), server.sorry()]) {
      const no = await send(one);
      if (!no || /"code":\s*40060/.test(no)) return;
      console.error("Discord didn't take an answer: " + no);
      if (!no.startsWith("400")) return;
    }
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
    const secure = cameSafe(request);
    const headers = new Headers();
    for (const [name, value] of Object.entries(request.headers)) if (typeof value === "string" && !/^(cf|nyx)-/.test(name)) headers.set(name, value);
    const { who, loose } = visitor(request);
    headers.set("CF-Connecting-IP", who);
    if (loose) headers.set("Nyx-Loose", "1");
    if (secure) headers.set("Nyx-Door", host);
    const old = cameOld(request);
    if (old) headers.set("Nyx-Old", "1");
    let body = request.method === "GET" || request.method === "HEAD" ? undefined : await read(request);
    const hidden = body && request.url.split("?")[0] === "/admin" ? unveil(body) : null;
    if (hidden && hidden.say) {
      response.writeHead(hidden.status, { "Content-Type": "application/json", "Cache-Control": "no-store" });
      return response.end(JSON.stringify(hidden.say));
    }
    if (hidden) body = hidden.body;
    const url = new URL(request.url.startsWith("/") ? request.url.replace(/^\/+/, "/") : "/", address || (secure ? "https://" : "http://") + host);
    const back = await server.fetch(new Request(url, { method: request.method, headers, body }), env, ctx);
    const out = Object.fromEntries(back.headers);
    const cookies = back.headers.getSetCookie();
    if (cookies.length > 0) out["set-cookie"] = url.protocol === "https:" && !old ? cookies : cookies.map((c) => c.replace(/;\s*Secure/i, ""));
    const answer = Buffer.from(await back.arrayBuffer());
    delete out["content-length"];
    response.writeHead(back.status, out);
    // while an address has to wait, it isn't told whether its password was right
    response.end(hidden && hidden.lock && back.status !== 429 ? hidden.lock(back.status, answer) : answer);
  } catch (problem) {
    if (problem && problem.message !== "too long" && problem.code !== "ECONNRESET") console.error(problem);
    if (!response.headersSent) response.writeHead(500);
    response.end();
  }
});
let listening = false, tries = 0;
web.on("error", (problem) => {
  if (listening) return console.error(problem);
  if (problem.code !== "EADDRINUSE") return stop("The server can't start: " + problem.message);
  const words = `Port ${port} is taken. Put the port your host gave you in settings.json.`;
  if (++tries > 6) return stop(words);
  console.error(words + " Trying again in 5 seconds.");
  setTimeout(() => web.listen(port, "0.0.0.0"), 5000);
});
web.once("listening", async () => {
  listening = true;
  server.host(gate);
  restart();
  console.log(`Nyx server ${server.version} is running on port ${port}.`);
  if (process.connected) process.send("up", () => {});
  if (await server.token(env).catch(() => null)) console.log("Everything is set up already. You don't have to open anything in a browser.");
  else console.log("Open " + (address || "the address your host shows for this server") + " in a browser to set it up. The password is in settings.json.");
});
web.listen(port, "0.0.0.0");

setInterval(() => {
  copy();
  server.scheduled({}, env, ctx).catch((problem) => console.error(problem));
}, 900000);
setInterval(() => server.minute(env).catch((problem) => console.error(problem)), 60000);
// only when somebody turned it on, and never the same version again after it didn't start here
async function byItself() {
  if (renewal.can || renewal.busy || !(await server.renews(env))) return;
  const { fresh, bad, node } = await renewal.look();
  if (fresh && !bad && !node) await renewal.go();
}
setInterval(() => byItself().catch((problem) => console.error(problem.say || problem)), Number(process.env.NYX_LOOKS) || 14400000 + randomInt(3600000));

function leave(code = 0) {
  gate.turn++;
  try {
    if (gate.socket) gate.socket.close(1000);
    web.close();
    DB.close();
  } catch {}
  process.exit(code);
}
for (const signal of ["SIGINT", "SIGTERM"]) process.on(signal, () => leave());

if (inner) {
  const beat = () => process.connected && process.send("here", () => {});
  process.on("message", (word) => word === "stop" && leave());
  process.on("disconnect", () => leave());
  setInterval(beat, 5000);
  beat();
}

let odd = 0;
setInterval(() => (odd = 0), 60000);
process.on("uncaughtException", (problem) => {
  console.error(problem);
  if (++odd > 20) process.exit(1);
});
