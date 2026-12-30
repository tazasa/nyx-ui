// What goes into an update file besides the program: the settings and everything the server knows, so an update can't lose them.
// The server only uses it for what's missing on the host, it never replaces anything newer.
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { POSTS, canManage, chosen, plugOf, value } from "./services.js";

const TABLES = ["keys", "blocks", "trials", "posts", "days", "halves", "devices", "players", "uses", "passes", "holders", "tickets", "club", "gifts", "entries", "errors", "hurt", "shared", "scripts", "code"], LONGEST = 80000;
const wrong = (back) => !!back && back.message === "Wrong password.";

async function answers(far, address, passwords) {
  let locked = false;
  for (const password of passwords) {
    try {
      const back = await far(address, { password, do: "save", table: "keys", from: 0, most: 1 }, 3);
      if (back.ok) return { password };
      locked ||= wrong(back);
      if (!wrong(back)) return { old: true, password };
    } catch {
      return { silent: true };
    }
  }
  return { locked };
}

// the first part of a token says whose it is
const idOf = (token) => /^\d{15,22}$/.exec(Buffer.from(String(token || "").split(".")[0], "base64").toString())?.[0] || "";

const placeOf = (s) => {
  const { guild, roles, log, stats, feed, report, posts } = s.place || {};
  if (!guild) return null;
  const on = !!(s.use && s.use.stats), { tells } = POSTS.find((p) => p.id === posts) || POSTS[0];
  return { guild, roles: roles || [], log: log || null, stats: (on && stats) || null, report: on && report === true, feed: (on && feed) || null, tells: on && feed ? tells : [] };
};

export async function backup({ database, copy, far, discord }, { address, passwords, state, plugs = {}, hub = "", tokens = [], bot = null, live = true, look = null }) {
  const until = Date.now() + LONGEST, given = passwords.filter(Boolean), found = live && address ? await answers(far, address, given) : {};
  const password = found.password || given[0], has = { keys: 0, players: 0, blocks: 0, bot: "", settings: true, live: !!found.password && !found.old }, lacks = [];
  if (!password) return null;
  const temp = mkdtempSync(join(tmpdir(), "nyx-backup-"));
  let DB = null;
  try {
    DB = database(join(temp, "nyx.db"));
    const own = await copy(DB, password), ask = (body) => far(address, { password, ...body }, 6);
    await own({ do: "list" });
    const pictures = [];
    let saved = {}, theirs = null, rows = look ? [["look", JSON.stringify(look)]] : [];
    if (has.live) {
      for (const table of TABLES) {
        for (let from = 0; ;) {
          const back = Date.now() < until ? await ask({ do: "save", table, from, most: 4000 }).catch(() => null) : null;
          if (!back) { lacks.push(table); break; }
          if (!back.ok) break;
          for (let i = 0; i < back.rows.length;) {
            let n = 0, size = 0;
            while (i + n < back.rows.length && n < 400 && (n === 0 || size + JSON.stringify(back.rows[i + n]).length < 300000)) size += JSON.stringify(back.rows[i + n++]).length;
            const { ok } = await own({ do: "load", table, rows: back.rows.slice(i, i + n).map((row) => [...row, ...Array(Math.max(0, own.server.moves[table].length - row.length)).fill(null)]) });
            if (!ok && !lacks.includes(table)) lacks.push(table);
            else if (ok && table in has) has[table] += n;
            i += n;
          }
          from += back.rows.length;
          if (back.rows.length === 0 || !(back.more ?? back.rows.length % 500 === 0)) break;
        }
      }
      // the server builder's own pictures are big, so they come one by one. A server from before it has none
      for (let from = 0; from < 40; from++) {
        const back = Date.now() < until ? await ask({ do: "save", table: "pictures", from }).catch(() => null) : null;
        if (!back) lacks.push("pictures");
        if (!back || !back.ok || back.rows.length === 0) break;
        pictures.push(...back.rows);
      }
      const more = await ask({ do: "save", table: "bot" }).catch(() => null);
      if (more && more.ok) ({ rows, settings: saved = {} } = more);
      saved ||= {};
      theirs = await ask({ do: "bot" }).catch(() => null);
      if (theirs && !theirs.ok) theirs = null;
      if (theirs && theirs.app && !(more && more.ok)) lacks.push("look");
    }
    // the tokens never come from the server, only from what was typed into this app
    const typed = state && state.use && state.use.bot ? value(state, "bot", "token") : "", wanted = theirs ? theirs.app : typed ? {} : null, known = new Set();
    const sold = has.live ? await ask({ do: "ads" }).catch(() => null) : null, ads = sold && sold.ok && Array.isArray(sold.ads) ? sold.ads : null;
    const typedIn = (state ? chosen(state) : []).filter((x) => x.ad || (canManage(state, x) && value(state, x.id, "token") !== "")).map((x) => ({ id: x.id, name: x.name, ad: !!x.ad, fields: plugOf(state, x) }));
    for (const [id, fields] of Object.entries(plugs)) typedIn.splice(0, typedIn.length, ...typedIn.filter((x) => x.id !== id), { id, name: id, ad: false, fields });
    for (const x of typedIn) {
      if (x.ad ? ads && !ads.some((a) => a.id === x.id) : theirs && !theirs.services.some((s) => s.id === x.id && s.on)) continue;
      const back = await own({ ...x.fields, do: x.ad ? "ad" : "plug", id: x.id }, address).catch(() => null);
      known.add(x.id);
      if (!back || !back.ok) lacks.push(x.name);
    }
    for (const a of ads || []) if (!known.has(a.id)) lacks.push(a.name);
    for (const s of (theirs && theirs.services) || []) if (s.on && !known.has(s.id)) lacks.push(s.name);
    let app = null, token = "", why = "", spare = null;
    if (bot && (!typed || idOf(typed) === bot.app.id)) ({ app, token } = bot);
    // every token this app ever saw, as long as it belongs to this very bot
    const id = (wanted && wanted.id) || idOf(typed), fits = app || !wanted ? [] : [...new Set([typed, ...tokens])].filter((one) => one && (one === typed || idOf(one) === id)).slice(0, 6);
    for (const one of fits) {
      try {
        const is = await discord(one, "/applications/@me");
        if (wanted.id && is.id !== wanted.id) { why ||= "other"; continue; }
        [app, token] = [{ id: is.id, name: is.name, verify: is.verify_key || "" }, one];
        break;
      } catch (problem) {
        if (problem.code === 401) why = "refused";
        // Discord is only busy or can't be reached: the token is kept anyway
        else if (!spare && id && idOf(one) === id) spare = one;
      }
    }
    if (!app && spare) [app, token] = [{ id, name: (wanted && wanted.name) || String((state && state.name) || "") || "Your bot", verify: "" }, spare];
    if (theirs && theirs.hub && !hub) lacks.push("the GitHub token");
    if (wanted && !app) lacks.push("bot");
    if (app) has.bot = app.name;
    const spot = (theirs && theirs.place) || (state && placeOf(state)) || (bot && bot.place) || null;
    await own.server.stash(DB, { rows, app, token, place: spot, pictures, hub: theirs && !theirs.hub ? "" : hub }, password);
    DB.close();
    DB = null;
    const settings = { password, port: saved.port || 0, address: saved.address || address || "", proxy: saved.proxy === true, made: Math.floor(Date.now() / 1000) };
    return { password, port: settings.port, proxy: settings.proxy, address: settings.address, has, lacks: [...new Set(lacks)], why: app ? "" : why || "none", bot: app ? { app, token, place: spot } : null, silent: found.silent === true, locked: found.locked === true, files: [["backup/settings.json", Buffer.from(JSON.stringify(settings, null, 2) + "\n")], ["backup/nyx.db", readFileSync(join(temp, "nyx.db"))]] };
  } finally {
    if (DB) DB.close();
    rmSync(temp, { recursive: true, force: true });
  }
}
