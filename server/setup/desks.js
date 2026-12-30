// The servers and key services the dashboard is connected to. They're saved encrypted on this computer.
import { randomBytes } from "node:crypto";
import { existsSync, mkdirSync, rmSync } from "node:fs";
import { join } from "node:path";
import { vault } from "./history.js";
import { needsServer, safely, tidy } from "./services.js";
import { tidyWatch } from "./watch.js";

const ID = /^[a-f0-9]{16}$/, plain = (v) => String(v || "").trim().replace(/\/+$/, "").toLowerCase();
const trouble = (say) => Object.assign(new Error(say), { say });

export function desks({ at, database, copy, far, kept, hidden }) {
  const box = vault(at), file = join(at, "desks.nyx"), open = new Map(), spot = (id) => join(at, id + ".db");
  const load = () => {
    const all = box.read(file);
    return all && Array.isArray(all.list) ? all : { list: [], last: "" };
  };
  const save = (all) => box.write(file, all);
  if (hidden) hidden.remember(load().safe || [], (safe) => save({ ...load(), safe: safe.slice(-60) }));
  const change = (id, more) => {
    const all = load();
    save({ ...all, last: id, list: all.list.map((x) => (x.id === id ? { ...x, ...more } : x)) });
  };
  const own = async (one) => {
    if (!open.has(one.id)) {
      const DB = database(spot(one.id));
      open.set(one.id, { DB, ask: copy(DB, one.password), going: new Set() });
    }
    const { ask, going } = open.get(one.id);
    return async (body) => {
      const work = (await ask)(body);
      going.add(work);
      return work.finally(() => going.delete(work));
    };
  };
  const shut = async (id) => {
    const was = open.get(id);
    open.delete(id);
    await Promise.allSettled([...(was?.going || [])]);
    was?.DB.close?.();
    for (const end of ["", "-wal", "-shm"]) rmSync(spot(id) + end, { force: true });
  };
  const send = async (one, ask, signal) => (one.address ? far(one.address, { password: one.password, ...ask }, signal ? 5 : 2, signal) : (await own(one))(ask));
  const add = (one) => {
    const all = load(), same = one.address && all.list.find((x) => plain(x.address) === plain(one.address)), id = same ? same.id : one.id || randomBytes(8).toString("hex");
    const older = same && same.password !== one.password ? [same.password, ...(same.older || [])].slice(0, 3) : (same && same.older) || [];
    save({ ...all, last: id, list: [...all.list.filter((x) => x.id !== id), { ...same, ...one, id, ...(older.length > 0 ? { older } : {}) }] });
    return id;
  };
  // the version whose news somebody has seen. A server from before the dashboard doesn't say which one it is
  const known = (id, version) => { const one = load().list.find((x) => x.id === id); if (one && !one.seen) save({ ...load(), list: load().list.map((x) => (x.id === id ? { ...x, seen: version } : x)) }); };
  const shape = ({ id, name, address, service, theme, where }) => ({ id, name, address: address || "", service: service || "", theme: theme || "", where: where || "" });
  const past = () => {
    if (!kept) return [];
    const seen = new Set(load().list.map((x) => plain(x.address))), out = [];
    for (const x of kept.list().filter((y) => y.done)) {
      const { state } = kept.read(x.id) || {};
      if (!state || !needsServer(state) || !state.address || !state.password || seen.has(plain(state.address))) continue;
      seen.add(plain(state.address));
      out.push({ id: x.id, name: x.name || x.bot || "", address: state.address.trim(), at: x.at });
    }
    return out;
  };
  // a server that has another password now: maybe it's one this computer knows, from the history or from before
  const tried = new Map(), looking = new Map(), dead = new Map();
  // several questions at once wait for the same search
  function unlock(one) {
    const is = load().list.find((x) => x.id === one.id);
    if (is && is.password !== one.password) return is;
    if (!looking.has(one.id)) looking.set(one.id, search(one).finally(() => looking.delete(one.id)));
    return looking.get(one.id);
  }
  async function search(one) {
    const past = (kept ? kept.list() : []).filter((x) => x.done && plain(x.address) === plain(one.address)).map((x) => ((kept.read(x.id) || {}).state || {}).password), been = tried.get(one.id) || tried.set(one.id, new Map()).get(one.id);
    for (const password of new Set([...(one.older || []), ...past].map((x) => String(x || "").trim()))) {
      if (!password || password === one.password || Date.now() - (been.get(password) || 0) < 20000) continue;
      been.set(password, Date.now());
      const back = await send({ ...one, password }, { do: "desk", what: "home" }).catch(() => null);
      if (!back || !back.ok) continue;
      been.clear();
      const older = [one.password, ...(one.older || [])].filter((x) => x !== password).slice(0, 3);
      save({ ...load(), list: load().list.map((x) => (x.id === one.id ? { ...x, password, older } : x)) });
      return { ...one, password };
    }
    return null;
  }
  return {
    // everything this computer knows about one server: its address, the passwords it had and what was typed in when it was made
    about({ desk = "", past = "", address = "", password = "" }) {
      const read = (id) => (kept && kept.read(id)) || null, list = load().list, own = past ? read(past) : null;
      const at = plain((own && own.state.address) || (list.find((x) => x.id === desk) || {}).address || address), one = at ? list.find((x) => plain(x.address) === at) : null;
      const made = own || (at && kept ? kept.list().filter((x) => x.done && plain(x.address) === at).map((x) => read(x.id)).find(Boolean) : null), state = made ? made.state : null;
      const passwords = [...new Set([password, one && one.password, state && state.password, ...((one && one.older) || [])].map((x) => String(x || "").trim()).filter(Boolean))];
      return passwords.length > 0 ? { address: (one && one.address) || String((state && state.address) || address).trim().replace(/\/+$/, ""), passwords, state, plugs: (one && one.plugs) || {}, hub: (one && one.hub) || "", tokens: [...(load().tokens || []).map((x) => x.token), ...(kept ? kept.list().map((x) => (((read(x.id) || {}).state || {}).v || {}).bot?.token) : [])].map((x) => String(x || "").trim()).filter(Boolean) } : null;
    },
    // a bot's token somebody pasted later. Which bot it belongs to is in the token itself
    remember(address, token) {
      const all = load();
      save({ ...all, tokens: [{ address, token }, ...(all.tokens || []).filter((x) => x.token !== token)].slice(0, 20) });
    },
    list() {
      const all = load();
      return { list: all.list.map(shape), last: all.last, past: past(), watch: tidyWatch(all.watch), pace: all.pace || "" };
    },
    pace(v) {
      save({ ...load(), pace: ["full", "light", "saver", "still"].includes(v) ? v : "" });
    },
    watch(v) {
      save({ ...load(), watch: tidyWatch(v) });
    },
    async kinds() {
      const DB = database(":memory:"), back = await (await copy(DB, randomBytes(16).toString("hex")))({ do: "desk", what: "home" });
      return back.more;
    },
    async add({ address, password, name, where, theme, seen }) {
      const one = { address: tidy(String(address || "")).replace(/\/+$/, ""), password: String(password || "").trim(), name: String(name || "").trim().slice(0, 60), where: String(where || ""), theme: String(theme || "") };
      if (!/^https?:\/\/[^\s/]+/.test(one.address)) throw trouble("Paste your server's address.");
      if (!one.password) throw trouble("Fill in your server's password.");
      const back = await send(one, { do: "desk", what: "home" });
      if (!back.ok && back.message !== "Unknown request.") throw trouble(back.message === "Wrong password." ? "Your server answers, but this isn't its password." : back.message || "Your server didn't accept that.");
      if (!one.name) one.name = (back.bot && back.bot.name) || new URL(one.address).hostname;
      const id = add(one);
      if (seen) known(id, String(seen));
      return id;
    },
    from(id) {
      const { state, version, before } = (kept && kept.read(String(id))) || {};
      if (!state) throw trouble("This one can't be opened anymore.");
      return this.add({ ...state, name: state.name || state.bot, seen: before || version });
    },
    async start({ service, values, name }) {
      mkdirSync(at, { recursive: true, mode: 0o700 });
      const one = { id: randomBytes(8).toString("hex"), service: String(service), password: randomBytes(24).toString("hex"), name: String(name || "").trim().slice(0, 60) };
      let back = null;
      try {
        back = await send(one, { do: "desk", what: "plug", id: one.service, values });
        if (!back.ok) throw trouble(back.message);
        if (!one.name) one.name = (await send(one, { do: "desk", what: "home" })).services.find((x) => x.id === one.service)?.name || one.service;
      } catch (problem) {
        await shut(one.id);
        throw problem;
      }
      return add(one);
    },
    seen(id, version) {
      if (/^\d+\.\d+\.\d+$/.test(version)) change(String(id), { seen: version });
    },
    change(id, { name, theme }) {
      change(String(id), { ...(typeof name === "string" && name.trim() ? { name: name.trim().slice(0, 60) } : {}), ...(typeof theme === "string" ? { theme } : {}) });
    },
    async drop(id) {
      const all = load(), one = all.list.find((x) => x.id === id);
      if (!one || !ID.test(one.id)) return;
      const list = all.list.filter((x) => x.id !== id);
      save({ ...all, list, last: list.length > 0 ? list.at(-1).id : "", tokens: (all.tokens || []).filter((x) => !one.address || plain(x.address) !== plain(one.address)) });
      if (one.address && hidden) hidden.forget(one.address);
      if (!one.address) await shut(one.id);
    },
    // a new password for the server itself. The old one is remembered too, in case the answer gets lost on the way
    async password(id, next) {
      const one = load().list.find((x) => x.id === id), fresh = String(next || "").trim();
      if (!one || !one.address) throw trouble("This connection is gone.");
      if (fresh.length < 12) throw trouble("A password needs at least 12 characters.");
      const older = [fresh, ...(one.older || [])].filter((x) => x !== one.password).slice(0, 3);
      change(id, { older });
      const back = await send(one, { do: "password", next: fresh });
      if (!back.ok) {
        change(id, { older: one.older || [] });
        throw trouble(back.message === "Wrong password." ? "Your server has another password now. Connect it again first." : back.message || "Your server didn't take it.");
      }
      change(id, { password: fresh, older: [one.password, ...(one.older || [])].slice(0, 3) });
      if (kept) kept.moved(one.address, fresh);
    },
    // the host gave the server a name with https. It has to be the same server, then it hears about it and this app goes there from now on
    async address(id, text) {
      const one = load().list.find((x) => x.id === id), to = safely(text), options = () => ({ redirect: "manual", signal: AbortSignal.timeout(8000) });
      if (!one || !one.address) throw trouble("This connection is gone.");
      if (!to) throw trouble("That isn't a name. It looks like my-hub.wisp.uno");
      const [here, there] = await Promise.all([one.address, to].map((at) => hidden.salt(at, options()).catch(() => "")));
      if (!here) throw trouble("Your server doesn't answer at its old address right now. Is it started?");
      if (!there) return { state: "waits", to };
      if (here !== there) throw trouble("Another server answers there. Look in your host's panel if the name belongs to this one.");
      hidden.trust(to);
      const back = await far(to, { password: one.password, do: "address" }, 2);
      if (!back.ok) throw trouble(back.message === "Wrong password." ? "Your server has another password now. Connect it again first." : back.message === "Unknown request." ? "Your server needs an update first. Click its name, then Updates." : back.message || "Your server didn't take it.");
      const all = load(), from = one.address, twin = all.list.find((x) => x.id !== id && plain(x.address) === plain(to));
      save({ ...all, last: id, list: all.list.filter((x) => x !== twin).map((x) => (x.id === id ? { ...x, address: to } : x)), tokens: (all.tokens || []).map((x) => (plain(x.address) === plain(from) ? { ...x, address: to } : x)) });
      if (kept) kept.rehomed(from, to);
      return { state: "done", from, to };
    },
    async ask(id, body, signal = null) {
      const all = load(), one = all.list.find((x) => x.id === id);
      if (!one) throw trouble("This connection is gone.");
      if (!one.address && !existsSync(spot(one.id))) throw trouble("Its data on this computer is gone. Connect it again.");
      if (all.last !== id) save({ ...all, last: id });
      let back = await send(one, body, signal);
      const home = body.do === "desk" && body.what === "home";
      if (back.wait > 0 && dead.get(id) === one.password) return { ok: false, locked: true, message: "Your server has another password now." };
      if (back.message === "Wrong password." && one.address) {
        const found = await unlock(one);
        if (found) back = await send(found, body, signal);
      }
      if (back.message === "Wrong password.") dead.set(id, one.password);
      else if (back.ok) dead.delete(id);
      // what's typed in here goes in the backup of the next update too, because a server never hands it out
      if (back.ok && one.address && body.do === "desk" && ["plug", "unplug"].includes(body.what) && typeof body.id === "string") {
        const { [body.id]: was, ...rest } = one.plugs || {};
        change(id, { plugs: body.what === "plug" ? { ...rest, [body.id]: body.values || {} } : rest });
      }
      if (back.ok && one.address && body.do === "desk" && body.what === "run-token") change(id, { hub: String(body.token || "").replace(/\s+/g, "") });
      if (back.ok && one.address && body.do === "desk" && body.what === "settings" && body.key === "git:token" && body.values) change(id, { hub: String(body.values.text || "").replace(/\s+/g, "") });
      if (home && !one.seen && (back.ok ? back.version : back.message === "Unknown request.")) known(id, back.version || "2.40.0");
      if (home && back.ok && back.seals === true && /^https:/i.test(one.address || "")) hidden.trust(one.address);
      if (home && back.ok) back.seen = one.seen || back.version;
      return back.message === "Unknown request." ? { ok: false, old: true, message: "Your server is older than this app." } : back.message === "Wrong password." ? { ok: false, locked: true, message: "Your server has another password now." } : back;
    },
  };
}
