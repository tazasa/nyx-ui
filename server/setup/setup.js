import http from "node:http";
import { spawn } from "node:child_process";
import { createHash, randomBytes } from "node:crypto";
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { availableParallelism, tmpdir, totalmem } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { crc32, deflateRawSync, inflateRawSync } from "node:zlib";
import { POSTS, LINKS, blank, chosen, find, manages, needsServer, plugOf, problems, running, value } from "./services.js";
import { desks } from "./desks.js";
import { veil } from "./veil.js";
import { backup } from "./backup.js";
import { history } from "./history.js";
import { themes } from "./themes.js";
import { own, shell } from "./update.js";

const AGENT = "DiscordBot (https://discord.com, 1)";
const wait = (ms) => new Promise((done) => setTimeout(done, ms));
const ART = "https://tazasa.github.io/nyx-ui/server/art/", arts = new Map();
const tint = async (list, color) => (await import("../server.js?copy=art")).default.tint(new Uint8Array(list), color);
const faces = (list, from) => (Array.isArray(list) ? list : []).filter((e) => /^\w{2,32}$/.test(e.name) && /^\d{15,22}$/.test(e.id)).map((e) => ({ id: e.id, name: e.name, from }));
const trouble = (say) => Object.assign(new Error(say), { say });

export function zip(files) {
  const parts = [], list = [];
  let at = 0;
  for (const [name, body] of files) {
    const title = Buffer.from(name), small = deflateRawSync(body), head = Buffer.alloc(30), entry = Buffer.alloc(46);
    head.writeUInt32LE(0x04034b50, 0);
    head.writeUInt16LE(20, 4);
    head.writeUInt16LE(0x800, 6);
    head.writeUInt16LE(8, 8);
    head.writeUInt16LE(0x5c21, 12);
    head.writeUInt32LE(crc32(body), 14);
    head.writeUInt32LE(small.length, 18);
    head.writeUInt32LE(body.length, 22);
    head.writeUInt16LE(title.length, 26);
    entry.writeUInt32LE(0x02014b50, 0);
    entry.writeUInt16LE(0x0314, 4);
    head.copy(entry, 6, 4, 30);
    entry.writeUInt32LE((0o100644 << 16) >>> 0, 38);
    entry.writeUInt32LE(at, 42);
    parts.push(head, title, small);
    list.push(entry, title);
    at += 30 + title.length + small.length;
  }
  const middle = Buffer.concat(list), end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(files.length, 8);
  end.writeUInt16LE(files.length, 10);
  end.writeUInt32LE(middle.length, 12);
  end.writeUInt32LE(at, 16);
  return Buffer.concat([...parts, middle, end]);
}

export function unzip(all) {
  let end = all.length - 22;
  while (end >= 0 && all.readUInt32LE(end) !== 0x06054b50) end--;
  if (end < 0) throw trouble("emojis.zip can't be read.");
  const out = [];
  let at = all.readUInt32LE(end + 16);
  for (let i = all.readUInt16LE(end + 10); i > 0; i--) {
    const long = all.readUInt16LE(at + 28), start = all.readUInt32LE(at + 42), from = start + 30 + all.readUInt16LE(start + 26) + all.readUInt16LE(start + 28);
    const part = all.subarray(from, from + all.readUInt32LE(at + 20));
    out.push([all.subarray(at + 46, at + 46 + long).toString(), all.readUInt16LE(at + 10) === 8 ? inflateRawSync(part) : part]);
    at += 46 + long + all.readUInt16LE(at + 30) + all.readUInt16LE(at + 32);
  }
  return out;
}

let copies = 0;
// days in the numbers begin at midnight where this computer is
const zone = () => Intl.DateTimeFormat().resolvedOptions().timeZone;
async function copy(DB, password) {
  const { default: server } = await import(`../server.js?copy=${++copies}`);
  server.host({ problem: "", restart() {} });
  const env = { DB, ADMIN_PASSWORD: password, ICON_LIMIT: { limit: async () => ({ success: true }) } };
  const send = async (ask, origin) => (await server.fetch(new Request((origin || "http://localhost") + "/admin", { method: "POST", body: JSON.stringify({ password, zone: zone(), ...ask }) }), env, { waitUntil: (work) => void Promise.resolve(work).catch(() => {}) })).json();
  send.server = server;
  return send;
}

const hidden = veil((...all) => fetch(...all));
async function far(address, ask, turns = 5, signal = null) {
  for (let turn = 0; turn < turns; turn++) {
    let back;
    if (signal && signal.aborted) throw trouble("Nobody waits for this anymore.");
    try {
      const most = AbortSignal.timeout(20000);
      back = await hidden.send(address, { zone: zone(), ...ask }, { redirect: "manual", signal: signal ? AbortSignal.any([most, signal]) : most });
    } catch (problem) {
      if (problem.say) throw problem;
      throw trouble("Nothing answers at this address. Open it in your browser to see if it works.");
    }
    if (back.status === 429) {
      const said = await back.json().catch(() => null);
      if (said && said.wait > 0) return said;
      if (turn < turns - 1) await Promise.race([wait(15000), new Promise((done) => signal && signal.addEventListener("abort", done, { once: true }))]);
      continue;
    }
    if (back.status >= 300 && back.status < 400) throw trouble("This address leads somewhere else. Use the one that starts with https://");
    const data = await back.json().catch(() => null);
    if (!data || typeof data.ok !== "boolean") throw trouble("Something answers there, but it isn't a Nyx server.");
    return data;
  }
  throw trouble("Your server gets too many requests. Wait a minute and try again.");
}

// Discord says how long it wants a break. A short one is waited out, a long one is told, and until it's over nobody asks again
const breaks = new Map();
function tired(until, shut) {
  const left = Math.max(1, Math.ceil((until - Date.now()) / 1000)), time = left < 90 ? `${left} seconds` : left < 5400 ? `${Math.ceil(left / 60)} minutes` : `${Math.ceil(left / 3600)} hours`;
  return trouble(shut ? `Discord blocks your internet connection for about ${time}, because it got too many requests from it. Your bot and its token are fine. Wait until then, or use another connection, like your phone's.` : `Discord gets too many requests for this bot right now. It takes them again in about ${time}.`);
}

async function discord(token, path, spent = 0) {
  const spot = path + " " + token.split(".")[0];
  for (const one of ["", spot]) {
    const { until = 0, shut = false } = breaks.get(one) || {};
    if (until - Date.now() > 12000) throw tired(until, shut);
  }
  let back;
  try {
    back = await fetch("https://discord.com/api/v10" + path, { headers: { Authorization: "Bot " + token, "User-Agent": AGENT }, signal: AbortSignal.timeout(10000) });
  } catch {
    throw trouble("Discord didn't answer. Check your internet and try again.");
  }
  if (back.status === 401) throw Object.assign(trouble("Discord doesn't accept this token. Press Reset Token on its page and copy the new one."), { code: 401 });
  if (back.status === 429) {
    const said = await back.json().catch(() => null), after = (Number(said && said.retry_after) || Number(back.headers.get("retry-after")) || 0) * 1000, pause = after > 0 ? after + 150 : 1000;
    if (pause > 12000) {
      const until = Date.now() + after;
      breaks.set(!said || said.global === true ? "" : spot, { until, shut: !said });
      throw tired(until, !said);
    }
    if (spent + pause > 12000 || (after === 0 && spent >= 3000)) throw trouble("Discord gets too many requests right now. Try again in a minute.");
    await wait(pause);
    return discord(token, path, spent + pause);
  }
  if (back.status === 403 || back.status === 404) throw trouble("The bot can't see that server. Add it there first.");
  if (!back.ok) throw trouble("Discord didn't answer the way it should. Try again in a moment.");
  return back.json();
}

async function writes(token, guild, roles, channels) {
  const me = await discord(token, "/users/@me"), mine = await discord(token, `/guilds/${guild}/members/${me.id}`);
  const has = [guild, ...mine.roles], all = roles.filter((r) => has.includes(r.id)).reduce((sum, r) => sum | BigInt(r.permissions || "0"), 0n);
  return (channel) => {
    if (all & 8n) return true;
    const rules = channel.permission_overwrites || [], sum = (list, what) => list.reduce((bits, o) => bits | BigInt(o[what] || "0"), 0n);
    let now = all;
    for (const some of [rules.filter((o) => o.id === guild), rules.filter((o) => o.id !== guild && has.includes(o.id)), rules.filter((o) => o.id === me.id)]) now = (now & ~sum(some, "deny")) | sum(some, "allow");
    return (now & 3072n) === 3072n;
  };
}

async function ask(name, address, options = {}) {
  let back;
  try {
    back = await fetch(address, { ...options, signal: AbortSignal.timeout(12000) });
  } catch {
    throw trouble(`${name} didn't answer. Check the address and your internet, then try again.`);
  }
  if (back.status === 429) throw trouble(`${name} gets too many requests right now. Try again in a minute.`);
  if (back.status >= 500) throw trouble(`${name} has a problem right now. Try again later.`);
  const text = (await back.text()).slice(0, 500000);
  let data = null;
  try {
    data = JSON.parse(text);
  } catch {}
  return { status: back.status, ok: back.ok, text, data: data ?? {} };
}
const post = (body, type = "application/json") => ({ method: "POST", headers: { "Content-Type": type, Accept: type }, body: typeof body === "string" ? body : JSON.stringify(body) });
const FAKE = "NYX-SETUP-CHECK";

const PUBLIC = {
  junkie: async (v) => {
    const { data } = await ask("Junkie", "https://api.jnkie.com/api/v1/whitelist/verifyOpen", post({ service: v("ServiceId"), identifier: v("UserId"), key: FAKE }));
    if (data.error === "SERVICE_NOT_FOUND") throw trouble("Junkie doesn't know this service for this user ID. Copy both from its dashboard.");
    if (typeof data.valid !== "boolean") throw trouble("Junkie didn't answer the way it should. Try again in a moment.");
    return "Junkie knows your service.";
  },
  panda: async (v) => {
    const { data } = await ask("Panda", "https://api.pandauth.com/api/v1/keys/validate", post({ ServiceID: v("ServiceId"), HWID: "0".repeat(64), Key: FAKE }));
    if (/service not found/i.test(data.Note || data.message || "")) throw trouble("Panda doesn't know this identifier. It's in your service's general settings.");
    if (data.Authenticated_Status === undefined && data.Note === undefined) throw trouble("Panda didn't answer the way it should. Try again in a moment.");
    return "Panda knows your service.";
  },
  keyauth: async (v) => {
    const { data, text } = await ask("KeyAuth", "https://keyauth.win/api/1.3/", post(new URLSearchParams({ type: "init", ver: v("Version") || "1.0", name: v("AppName"), ownerid: v("OwnerId") }).toString(), "application/x-www-form-urlencoded"));
    if (/KeyAuth_Invalid/.test(text)) throw trouble("KeyAuth doesn't know this app name and owner ID. Copy both from its dashboard.");
    if (data.message === "invalidver") throw trouble(`KeyAuth knows your app, but its version isn't ${v("Version") || "1.0"}. Put the right one under More options.`);
    if (data.success !== true) throw trouble("KeyAuth says: " + (data.message || "that didn't work."));
    return "KeyAuth knows your app.";
  },
  keygen: async (v) => {
    const type = "application/vnd.api+json", { data } = await ask("Keygen", `https://api.keygen.sh/v1/accounts/${encodeURIComponent(v("Account"))}/licenses/actions/validate-key`, post({ meta: { key: FAKE } }, type));
    if (typeof (data.meta || {}).valid !== "boolean") throw trouble("Keygen doesn't know this account. Use its ID or the name in your dashboard's address.");
    return "Keygen knows your account.";
  },
  licensegate: async (v) => {
    const { data } = await ask("LicenseGate", `${(v("Server") || "https://api.licensegate.io").replace(/\/+$/, "")}/license/${encodeURIComponent(v("UserId"))}/${FAKE}/verify`);
    if (data.error === "invalid-schema") throw trouble("LicenseGate can't read this user ID. Copy it again from its dashboard.");
    if (typeof data.valid !== "boolean") throw trouble("There's no LicenseGate at this address.");
    return "LicenseGate can read your user ID.";
  },
  list: async (v) => {
    const { ok, status, text } = await ask("Your list", v("Url"));
    if (!ok) throw trouble(`Your list isn't there. The address answers with ${status}.`);
    if (/^\s*</.test(text)) throw trouble("That's a web page, not the text itself. Use the link you get with Raw.");
    const keys = text.split(/\r?\n/).map((l) => l.trim()).filter((l) => l && !l.startsWith("#")), open = keys.filter((l) => !/^sha256:/i.test(l)).length;
    if (keys.length === 0) throw trouble("Your list has no keys in it yet.");
    return `Found ${keys.length} ${keys.length === 1 ? "key" : "keys"}.${open > 0 ? ` Everyone can read ${open === keys.length ? "them" : open + " of them"} there. Nyx:HashKey makes a scrambled version.` : ""}`;
  },
  web: async (v) => {
    const full = { key: FAKE, user: "1", name: "Nyx", hwid: "0".repeat(64), place: "1" }, { status, data, text } = await ask("Your website", v("Url").replace(/\{(\w+)\}/g, (all, n) => full[n] ?? all), { method: v("Method") || "GET" });
    if (status === 404 && !Object.keys(data).length) throw trouble("There's nothing at this address.");
    const yes = v("Field") ? v("Field").split(".").reduce((at, k) => (at && typeof at === "object" ? at[k] : undefined), data) === true : data === true || data.ok === true || data.valid === true || data.success === true || text.trim().toLowerCase() === "true";
    if (yes && status < 300) throw trouble("It says yes to a key that isn't real, so everyone would get in.");
    return "It answers, and says no to a key that isn't real.";
  },
};

const LISTS = {
  junkie: async (token) => {
    const get = async (path) => {
      const { status, data } = await ask("Junkie", "https://api.jnkie.com/api/v2" + path, { headers: { Authorization: "Bearer " + token } });
      if (status === 401) throw trouble("Junkie doesn't accept this API key. Copy it again from API keys in its dashboard.");
      if (status === 403) throw trouble("This API key can't do enough. Make one on Junkie with Full API access.");
      return data;
    };
    const some = (path, pick) => get(path).then(pick).catch(() => null), total = (x) => x.pagination.total, now = new Date().toISOString().slice(0, 19).replace("T", " ");
    const [{ services = [] }, { providers = [] }] = await Promise.all([get("/services"), get("/providers")]), on = providers.filter((p) => p.is_active !== false && p.is_active !== 0), yes = (v) => v === true || v === 1;
    if (services.length === 0) throw trouble("Your Junkie account has no service yet. Make one in its dashboard first.");
    const [keys, used, over, online] = await Promise.all([some("/keys?limit=1&page=1", total), some("/keys?limit=1&page=1&status=used", total), some("/keys?" + new URLSearchParams({ limit: "1", page: "1", status: "used", expires_before: now }), total), some("/live-users", (x) => Object.values(x.counts).reduce((sum, n) => sum + (Number(n) || 0), 0))]);
    const count = (n, one) => `${n.toLocaleString("en-US")} ${one}${n === 1 ? "" : "s"}`;
    return {
      says: `Found ${count(services.length, "service")}${keys === null ? " and " : ", "}${count(on.length, "provider")}${keys === null ? "" : " and " + count(keys, "key")}.`,
      sums: [keys, used, over, online].includes(null) ? null : { keys, used: Math.max(0, used - over), online },
      lists: { ServiceId: services.map((x) => ({ id: x.id, name: String(x.name), about: yes(x.is_premium) ? "premium only" : "" })), Provider: on.map((p) => ({ id: p.id, name: String(p.name), about: "", service: p.service_id ?? null })) },
    };
  },
};

export async function checking({ database }) {
  let scratch = null;
  const root = (s) => s.address.trim().replace(/\/+$/, "");
  const token = (s) => value(s, "bot", "token").replace(/^Bot\s+/i, "");
  return async (id, s) => {
    if (id === "there") {
      const text = await fetch(root(s) + "/", { redirect: "manual", signal: AbortSignal.timeout(6000) }).then((back) => back.text()).catch(() => "");
      return { there: text.includes("<title>Nyx server</title>") };
    }
    // a new server hears about its https address from the first question with its password
    if (id === "mine") return { hears: /^https:/i.test(root(s)) && (await far(root(s), { password: s.password.trim(), do: "desk", what: "home" }, 1).catch(() => ({}))).ok === true };
    if (id.startsWith("lists:")) {
      const from = id.slice(6);
      if (!Object.hasOwn(LISTS, from)) throw trouble("There's nothing to check for this one.");
      return LISTS[from](value(s, from, "token"));
    }
    if (id === "server") {
      const back = await far(root(s), { password: s.password.trim(), do: "bot" });
      if (!back.ok) throw trouble(back.message === "Wrong password." ? "Your server answers, but this isn't its password." : back.message || "Your server didn't accept that.");
      if (!back.news) throw trouble("Your server is older than 2.35. Update it first, then come back.");
      return { says: "Your server answers, and the password is right." };
    }
    if (id === "bot") {
      const app = await discord(token(s), "/applications/@me"), guilds = await discord(token(s), "/users/@me/guilds");
      const now = app.interactions_endpoint_url || "", here = running(s) ? root(s) + "/discord" : "";
      const own = await discord(token(s), `/applications/${app.id}/emojis`).catch(() => null);
      return { says: `Connected to ${app.name}.`, faces: faces(own?.items, "bot"), app: { id: app.id, name: app.name }, guilds: guilds.map((g) => ({ id: g.id, name: g.name })), takes: now && now !== here ? now.slice(0, 150) : "" };
    }
    if (id === "guild") {
      if (!/^\d{5,25}$/.test(s.place.guild)) throw trouble("Pick your Discord server.");
      const [roles, channels, theirs] = await Promise.all([discord(token(s), `/guilds/${s.place.guild}/roles`), discord(token(s), `/guilds/${s.place.guild}/channels`), discord(token(s), `/guilds/${s.place.guild}/emojis`).catch(() => [])]);
      const may = await writes(token(s), s.place.guild, roles, channels).catch(() => () => true);
      return {
        faces: faces(theirs, "server"),
        roles: roles.filter((r) => r.id !== s.place.guild && !r.managed).sort((a, b) => b.position - a.position).map((r) => ({ id: r.id, name: r.name })),
        channels: channels.filter((c) => c.type === 0 || c.type === 5).sort((a, b) => a.position - b.position).map((c) => ({ id: c.id, name: c.name, shut: !may(c) })),
      };
    }
    const x = find(id), says = [];
    if (!x) throw trouble("There's nothing to check for this one.");
    if (x.ask) says.push(await PUBLIC[id]((field) => value(s, id, field)));
    if (x.ad || manages(s, x)) {
      scratch ||= await copy(database(":memory:"), randomBytes(16).toString("hex"));
      const back = await scratch({ do: x.ad ? "ad" : "plug", id, ...plugOf(s, x) }, x.ad ? root(s) : "");
      if (!back.ok) throw trouble(back.message);
      says.push(x.ad ? `${x.name} accepts it.` : `The bot can manage your ${id === "custom" ? "" : x.name + " "}keys.`);
    }
    if (says.length === 0) throw trouble("There's nothing to check for this one.");
    return { says: says.join(" ") };
  };
}

function free(folder, name) {
  const [first, end] = name.split(/(?=\.\w+$)/);
  for (let i = 1; ; i++) {
    const file = join(folder, i === 1 ? name : `${first} (${i})${end}`);
    if (!existsSync(file)) return file;
  }
}

const program = (folder) => {
  const read = (name) => readFileSync(join(folder, name)), { version } = JSON.parse(read("package.json"));
  const about = JSON.stringify({ name: "nyx-server", version, private: true, type: "module", main: "index.js", scripts: { start: "node index.js" }, engines: { node: ">=22.13" } }, null, 2) + "\n";
  return [["emojis.zip", read("emojis.zip")], ["index.js", read("index.js")], ["package.json", Buffer.from(about)], ["server.js", read("server.js")]];
};
const settingsOf = (password, address, port = 0, proxy = false) => Buffer.from(JSON.stringify({ password, port, address, proxy }, null, 2) + "\n");
const named = (folder, name) => `${name}-${JSON.parse(readFileSync(join(folder, "package.json"), "utf8")).version}.zip`;
// the whole file once more, from what was typed in: the program, the settings, the bot, and what the running server has
async function rebuilding({ folder, out = folder, making }, s, about) {
  if (!needsServer(s) || s.where === "cloudflare") throw trouble("There's no file for this one.");
  const paint = themes[s.theme] && s.theme !== "Ember" ? { color: parseInt(themes[s.theme].a, 16) } : null, address = s.address.trim().replace(/\/+$/, "");
  const box = await making({ ...about, state: s, address: address || about.address }), base = await making({ ...about, state: s, address, passwords: [box.password], bot: box.bot, look: paint, live: false });
  const file = free(out, named(folder, "upload-this")), db = base.files.find(([name]) => name === "backup/nyx.db")[1];
  writeFileSync(file, zip([["data/new.db", db], ...program(folder), ["settings.json", settingsOf(box.password, box.address, box.port, box.proxy)], ...(box.has.live ? box.files : [])]), { mode: 0o600 });
  return { file, password: box.password, box: { ...box, has: { ...box.has, bot: base.has.bot }, lacks: [...new Set([...box.lacks, ...base.lacks])].filter((x) => x !== "bot" || !base.has.bot) } };
}
function renewing({ folder, out = folder, box, back }) {
  const file = free(out, named(folder, back ? "settings-back" : "update-this"));
  const note = `This updates a Nyx server you already have to version ${JSON.parse(readFileSync(join(folder, "package.json"), "utf8")).version}.\r\n` + "\r\nUnpack it in the folder where your server is, next to settings.json and the data folder.\r\nLet it replace the old files, and don't delete anything there.\r\n\r\nThe folder called backup has a copy of your settings and data. It's only used when something is missing.\r\nDon't give this file to anyone, your password is in it.\r\n\r\nThis note and the backup go away by themselves when your server starts.\r\n";
  writeFileSync(file, zip([...program(folder), ["update.txt", Buffer.from(note)], ...(box ? box.files : []), ...(back ? [["backup/restore.txt", Buffer.from("Puts your old password and data back.\r\n")]] : [])]), { mode: 0o600 });
  return file;
}

export async function finishing({ database, folder, out = folder, tell, pause = 10000 }, s) {
  const left = problems(s);
  if (left.length > 0) throw trouble(left[0].text);
  if (!needsServer(s)) return {};
  const live = running(s), password = s.password.trim(), root = s.address.trim().replace(/\/+$/, "");
  const temp = live ? null : mkdtempSync(join(tmpdir(), "nyx-setup-"));
  let DB = null;
  try {
    let send;
    if (live) send = (ask) => far(root, { password, ...ask });
    else {
      DB = database(join(temp, "nyx.db"));
      const own = await copy(DB, password);
      send = (ask) => own(ask, root);
      await send({ do: "list" });
    }
    const step = async (name, work) => {
      tell({ name });
      const back = await work();
      if (back && back.ok === false) throw trouble(back.message || back.sure || "That didn't work.");
      tell({ name, done: true, says: (back && back.warn) || "" });
    };
    const bot = value(s, "bot", "token");
    if (s.use.bot) await step("Connecting the bot", () => send({ do: "bot-on", token: bot, sure: s.sure }));
    for (const x of chosen(s)) {
      const fields = plugOf(s, x);
      if (x.ad) await step(`Saving ${x.name}`, () => send({ do: "ad", id: x.id, ...fields }));
      else if (manages(s, x)) await step(`Connecting ${x.name}`, () => send({ do: "plug", id: x.id, ...fields }));
    }
    if (s.use.bot && s.emojis && existsSync(join(folder, "emojis.zip"))) {
      const all = unzip(readFileSync(join(folder, "emojis.zip"))).filter(([name]) => name.endsWith(".gif"));
      const lost = [];
      let given = false;
      for (const [i, [name, body]] of all.entries()) {
        tell({ name: "Adding the animated emojis", part: `${i + 1} of ${all.length}` });
        let back;
        for (let turn = 0; turn < (given ? 1 : 6); turn++) {
          back = await send({ do: "emoji", name, image: "data:image/gif;base64," + body.toString("base64") });
          if (back.ok || !/too many/i.test(back.message)) break;
          tell({ name: "Adding the animated emojis", part: `${i + 1} of ${all.length}. Discord wants a short break` });
          await wait(pause);
        }
        given ||= !back.ok && /too many/i.test(back.message);
        if (!back.ok) lost.push(name.replace(".gif", ""));
        if (live) await wait(pause / 40);
      }
      tell({ name: "Adding the animated emojis", done: true, says: lost.length > 0 ? `Discord didn't take ${lost.join(", ")}. The bot uses normal ones there.` : "" });
    }
    if (s.use.bot) {
      const { guild, roles, log, stats, feed, report, posts } = s.place, on = s.use.stats, { tells } = POSTS.find((p) => p.id === posts) || POSTS[0];
      await step("Setting up your Discord server", () => send({ do: "bot-set", ...(live ? {} : { soon: true }), ...(themes[s.theme] && s.theme !== "Ember" ? { color: parseInt(themes[s.theme].a, 16) } : {}), guild, roles, log, stats: on ? stats : "", feed: on ? feed : "", report: on && report, tells: on && feed ? tells : [] }));
    }
    if (live) return {};
    tell({ name: "Making your file" });
    DB.close();
    DB = null;
    const file = free(out, named(folder, "upload-this"));
    writeFileSync(file, zip([["data/new.db", readFileSync(join(temp, "nyx.db"))], ...program(folder), ["settings.json", settingsOf(password, root)]]), { mode: 0o600 });
    tell({ name: "Making your file", done: true });
    return { file };
  } finally {
    if (DB) DB.close();
    if (temp) rmSync(temp, { recursive: true, force: true });
  }
}

const start = (name, list) => {
  const child = spawn(name, list, { detached: true, stdio: "ignore" });
  child.on("error", () => {});
  child.unref();
  return child;
};
function open(link) {
  if (shell) console.log("NYX LINK " + link);
  else if (process.platform === "win32") start("rundll32", ["url.dll,FileProtocolHandler", link]);
  else start(process.platform === "darwin" ? "open" : "xdg-open", [link]);
}
function show(file) {
  if (shell) console.log("NYX SHOW " + file);
  else if (process.platform === "win32") spawn("explorer.exe", [`/select,"${file}"`], { windowsVerbatimArguments: true, stdio: "ignore" }).on("error", () => {});
  else if (process.platform === "darwin") start("open", ["-R", file]);
  else start("xdg-open", [join(file, "..")]);
}
function browser() {
  const { env } = process;
  const spots = process.platform === "win32"
    ? [env["ProgramFiles(x86)"], env.ProgramFiles, env.LOCALAPPDATA].filter(Boolean).flatMap((at) => [join(at, "Microsoft/Edge/Application/msedge.exe"), join(at, "Google/Chrome/Application/chrome.exe"), join(at, "BraveSoftware/Brave-Browser/Application/brave.exe")])
    : process.platform === "darwin" ? ["Google Chrome", "Microsoft Edge", "Brave Browser"].map((n) => `/Applications/${n}.app/Contents/MacOS/${n}`)
      : ["google-chrome", "chromium", "chromium-browser", "microsoft-edge"].map((n) => "/usr/bin/" + n);
  return spots.find(existsSync);
}

export function present(link) {
  if (own) return console.log("NYX OPEN " + link);
  console.log(shell ? "NYX BROWSER 1" : "The Nyx app is open. It ends by itself when you close its window.");
  const app = browser();
  if (app) {
    const home = mkdtempSync(join(tmpdir(), "nyx-window-"));
    process.on("exit", () => {
      try {
        rmSync(home, { recursive: true, force: true });
      } catch {}
    });
    start(app, [`--app=${link}`, `--user-data-dir=${home}`, "--window-size=1240,820", "--no-first-run", "--no-default-browser-check", "--disable-sync", "--disable-extensions"]);
  } else open(link);
  if (!shell) console.log("No window? Open this address in your browser:\n" + link);
}

const KINDS = { html: "text/html; charset=utf-8", css: "text/css; charset=utf-8", js: "text/javascript; charset=utf-8", webp: "image/webp", woff2: "font/woff2" };

export async function setup({ database, folder, out = folder, port = 0, quiet = false, pass = randomBytes(24).toString("hex"), update, newest, carried, past }) {
  const check = await checking({ database });
  const files = Object.fromEntries([["", "setup.html"], ...["setup.css", "window.js", "home.js", "chart.js", "cards.js", "corner.js", "ingame.js", "loader.js", "talk.js", "builder.js", "watch.js", "news.js", "pace.js", "apps.js", "home.css", "startup.js", "services.js", "preview.js", "art.js", "themes.js", "badge.js", "chooser.js", "icons.js", "words.js", "icons.webp", "isle.webp", "fonts/Anybody.woff2", "fonts/Figtree.woff2", "fonts/RobotoMono.woff2", ...readdirSync(new URL("logos", import.meta.url)).filter((name) => name.endsWith(".webp")).map((name) => "logos/" + name)].map((name) => [name, name])].map(([at, name]) => ["/" + at, [name, KINDS[name.split(".").pop()]]]));
  const faces = existsSync(join(folder, "emojis.zip")) ? new Map(unzip(readFileSync(join(folder, "emojis.zip"))).map(([name, body]) => ["/emoji/" + name, body])) : new Map();
  let made = null, busy = false, windows = 0, leaving = null, moved = false;
  const leave = () => {
    clearTimeout(leaving);
    if (!quiet && !moved) leaving = setTimeout(() => windows < 1 && !busy && !moved && process.exit(0), Number(process.env.NYX_LEAVE) || 4000);
  };
  const { version } = JSON.parse(readFileSync(join(folder, "package.json"), "utf8"));
  const stamp = createHash("sha256").update(readFileSync(join(folder, "server.js"))).update(readFileSync(join(folder, "index.js"))).digest("hex").slice(0, 16);
  const making = (one) => (one ? backup({ database, copy, far, discord }, one) : null);
  const kept = past ? history(past, { version, stamp }) : null;
  const board = past ? desks({ at: join(past, "..", "desk"), database, copy, far, kept, hidden }) : null;
  // what somebody was doing in the version before this one. Only the first window gets it
  const taken = async () => {
    const one = carried;
    carried = null;
    const held = one ? await one : null;
    if (held && typeof held.made === "string" && existsSync(held.made)) made = held.made;
    return held && { ...held, made: undefined };
  };
  const web = http.createServer(async (request, response) => {
    const at = web.address().port, { pathname, searchParams } = new URL(request.url, "http://x");
    const say = (status, data) => {
      response.writeHead(status, { "Content-Type": "application/json", "Cache-Control": "no-store" });
      response.end(JSON.stringify(data));
    };
    if (![`127.0.0.1:${at}`, `localhost:${at}`].includes(request.headers.host)) return say(403, { ok: false });
    if (request.method === "GET" && Object.hasOwn(files, pathname)) {
      const [name, type] = files[pathname];
      response.writeHead(200, { "Content-Type": type, "Cache-Control": /webp|woff2/.test(type) ? "max-age=3600" : "no-store", "X-Frame-Options": "DENY", "Referrer-Policy": "no-referrer", "Content-Security-Policy": "default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https://cdn.discordapp.com; font-src 'self'; connect-src 'self'; base-uri 'none'; form-action 'none'" });
      const body = readFileSync(fileURLToPath(new URL(name, import.meta.url)));
      return response.end(name === "setup.html" && searchParams.has("new") ? body.toString().replace("<html ", '<html class="begun news" ') : body);
    }
    if (request.method === "GET" && faces.has(pathname)) {
      response.writeHead(200, { "Content-Type": "image/gif", "Cache-Control": "max-age=3600" });
      return response.end(faces.get(pathname));
    }
    // the pictures for a Discord server, in the color somebody picked. They come from Nyx's website, like the bot gets them
    const art = request.method === "GET" && /^\/art\/([a-z]{2,10}\.(?:png|gif))$/.exec(pathname), color = Number.parseInt(searchParams.get("color"), 16);
    if (art && color >= 0 && color <= 0xffffff) {
      if (!arts.has(art[1])) arts.set(art[1], fetch(ART + art[1], { signal: AbortSignal.timeout(20000) }).then(async (back) => (back.ok ? new Uint8Array(await back.arrayBuffer()) : Promise.reject(new Error("not there")))));
      const body = await arts.get(art[1]).then((list) => tint(list, color)).catch(() => null);
      if (!body) arts.delete(art[1]);
      response.writeHead(body ? 200 : 404, body ? { "Content-Type": art[1].endsWith("gif") ? "image/gif" : "image/png", "Cache-Control": "max-age=3600" } : {});
      return response.end(body || undefined);
    }
    if (pathname === "/alive" && searchParams.get("pass") === pass) {
      windows++;
      clearTimeout(leaving);
      response.writeHead(200, { "Content-Type": "text/event-stream", "Cache-Control": "no-store" });
      response.write(":\n\n");
      request.on("close", () => {
        windows--;
        leave();
      });
      return;
    }
    if (request.method !== "POST" || request.headers["x-pass"] !== pass) return say(403, { ok: false });
    try {
      const parts = [];
      let size = 0;
      for await (const part of request) {
        size += part.length;
        if (size > (pathname === "/desk" ? 500000 : 200000)) return say(413, { ok: false });
        parts.push(part);
      }
      const ask = JSON.parse(Buffer.concat(parts).toString() || "{}");
      const given = ask.state || {}, s = { ...blank(), ...given, place: { ...blank().place, ...given.place } };
      if (pathname === "/hello") return say(200, { ok: true, version, cores: availableParallelism(), memory: totalmem() / 2 ** 30, password: randomBytes(15).toString("base64url"), past: kept ? { on: kept.on(), list: kept.list() } : null, desk: board ? board.list() : null, looks: !!newest, carry: await taken() });
      if (pathname === "/newer") return say(200, { ok: true, ...(newest && !moved ? await newest() : { off: true }) });
      if (pathname === "/open") {
        const link = Object.hasOwn(LINKS, ask.what) ? LINKS[ask.what] : /^\d{5,25}$/.test(ask.invite) ? `https://discord.com/oauth2/authorize?client_id=${ask.invite}&scope=bot+applications.commands&permissions=150528` : /^\d{1,16}$/.test(ask.player) ? `https://www.roblox.com/users/${ask.player}/profile` : /^https:\/\/discord\.com\/channels\/\d+\/\d+\/\d+$/.test(ask.message) ? ask.message : /^https:\/\/discord\.com\/(oauth2\/authorize\?[\w=&+%.-]{10,400}|developers\/applications\/\d{5,25}\/bot|channels\/\d{5,25})$/.test(ask.discord) ? ask.discord : null;
        if (link && !quiet) open(link);
        return say(200, { ok: !!link, link });
      }
      if (pathname === "/show") {
        if (made && !quiet) show(made);
        return say(200, { ok: !!made });
      }
      if (pathname === "/past" && kept) {
        if (ask.do === "save") return say(200, { ok: kept.save(String(ask.id), s) });
        if (ask.do === "touch") return say(200, { ok: kept.touched(String(ask.id), s) });
        if (ask.do === "drop") kept.drop(String(ask.id));
        if (ask.do === "ran") kept.ran(String(ask.address || ""));
        if (ask.do === "clear") kept.clear();
        if (ask.do === "keep") kept.keep(ask.on === true);
        if (ask.do === "code") return say(200, { ok: true, code: readFileSync(join(folder, "server.js"), "utf8") });
        if (ask.do === "token") {
          const about = board && board.about({ desk: String(ask.desk || ""), past: String(ask.id || "") }), token = String(ask.token || "").trim();
          if (!about) throw trouble("This app doesn't know that server yet. Connect it first.");
          await discord(token, "/applications/@me");
          board.remember(about.address, token);
          return say(200, { ok: true });
        }
        if (ask.do === "renew") {
          let box = null;
          if (ask.file) {
            box = board ? await making(board.about({ desk: String(ask.desk || ""), past: String(ask.id || ask.from || ""), address: String(ask.address || ""), password: String(ask.password || "") })) : null;
            made = renewing({ folder, out, box });
          }
          if (ask.id) kept.renewed(String(ask.id));
          return say(200, { ok: true, on: kept.on(), list: kept.list(), file: ask.file ? made : "", box: box && { has: box.has, lacks: box.lacks, why: box.why, silent: box.silent, locked: box.locked } });
        }
        if (ask.do === "rebuild") {
          const one = kept.read(String(ask.id));
          if (!one || !one.done) throw trouble("This one can't be opened anymore.");
          const mine = { ...blank(), ...one.state, place: { ...blank().place, ...one.state.place } }, about = board.about({ past: one.id }) || { passwords: [mine.password], address: "" }, back = await rebuilding({ folder, out, making }, mine, about);
          made = back.file;
          kept.save(one.id, { ...one.state, password: back.password }, { done: true, file: made, before: one.before || one.version });
          const { has, lacks, why, silent, locked } = back.box;
          return say(200, { ok: true, on: kept.on(), list: kept.list(), file: made, password: back.password, box: { has, lacks, why, silent, locked } });
        }
        if (ask.do === "open") {
          const one = kept.read(String(ask.id));
          if (!one) throw trouble("This one can't be opened anymore.");
          made = one.file && existsSync(one.file) ? one.file : null;
          return say(200, { ok: true, ...one, file: made || "", gone: !!one.file && !made, stale: !!kept.list().find((x) => x.id === one.id)?.stale });
        }
        return say(200, { ok: true, on: kept.on(), list: kept.list() });
      }
      if (pathname === "/desk" && board) {
        const all = (more) => say(200, { ok: true, ...board.list(), ...more });
        if (ask.do === "list") return all();
        if (ask.do === "kinds") return say(200, { ok: true, kinds: await board.kinds() });
        if (ask.do === "add") return all({ id: await board.add(ask) });
        if (ask.do === "from") return all({ id: await board.from(ask.id) });
        if (ask.do === "start") return all({ id: await board.start(ask) });
        if (ask.do === "change") return all(board.change(ask.id, ask));
        if (ask.do === "pace") return all(board.pace(String(ask.pace)));
        if (ask.do === "watch") return all(board.watch(ask.watch));
        if (ask.do === "seen") return all(board.seen(ask.id, ask.version));
        if (ask.do === "rescue") {
          const one = board.about({ desk: String(ask.id) });
          if (!one) throw trouble("This connection is gone.");
          const box = await making({ ...one, live: false });
          made = renewing({ folder, out, box, back: true });
          return say(200, { ok: true, file: made, bot: box.has.bot });
        }
        if (ask.do === "drop") return all(await board.drop(String(ask.id)));
        if (ask.do === "address") return all(await board.address(String(ask.id), ask.to));
        if (ask.do === "password") return all(await board.password(String(ask.id), ask.next));
        if (ask.do === "ask") {
          const { password, ...body } = ask.body || {};
          // a page that was left doesn't wait for its answer, so nobody asks the server for it any longer
          const left = ask.leave === true ? new AbortController() : null;
          if (left) response.on("close", () => !response.writableFinished && left.abort());
          return say(200, await board.ask(String(ask.id), body, left && left.signal));
        }
        return say(400, { ok: false });
      }
      if (pathname === "/check") {
        const back = await check(String(ask.id), s);
        if (back.there && kept) back.password = kept.passwordFor(s.address);
        return say(200, { ok: true, ...back });
      }
      if (pathname === "/finish") {
        if (busy) return say(409, { ok: false, message: "It's already working on it." });
        busy = true;
        response.writeHead(200, { "Content-Type": "application/x-ndjson", "Cache-Control": "no-store" });
        const tell = (line) => response.write(JSON.stringify(line) + "\n");
        try {
          const { file } = await finishing({ database, folder, out, tell }, s);
          made = file || null;
          try {
            kept?.save(String(ask.id), s, { done: true, file: file || "" });
          } catch {}
          tell({ ok: true, file });
        } catch (problem) {
          if (!problem.say) console.error(problem);
          tell({ ok: false, message: problem.say || "Something went wrong. Try again." });
        }
        busy = false;
        if (windows < 1) leave();
        return response.end();
      }
      if (pathname === "/update") {
        response.writeHead(200, { "Content-Type": "application/x-ndjson", "Cache-Control": "no-store" });
        const link = update && !moved ? await update((line) => {
          if (!response.destroyed) response.write(JSON.stringify(line) + "\n");
          return !response.destroyed;
        }, ask.carry ? { ...ask.carry, made } : undefined) : null;
        moved ||= !!link;
        return response.end(JSON.stringify(link ? { link } : { none: true }) + "\n");
      }
      return say(404, { ok: false });
    } catch (problem) {
      if (!problem.say) console.error(problem);
      if (!response.headersSent) say(200, { ok: false, message: problem.say || "Something went wrong. Try again." });
      else response.end();
    }
  });
  await new Promise((done) => web.listen(port, "127.0.0.1", done));
  const link = `http://127.0.0.1:${web.address().port}/#${pass}`;
  return { link, pass, web };
}
