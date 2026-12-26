// The servers and key services the dashboard is connected to. They're saved encrypted on this computer.
import { randomBytes } from "node:crypto";
import { existsSync, mkdirSync, rmSync } from "node:fs";
import { join } from "node:path";
import { vault } from "./history.js";
import { needsServer, tidy } from "./services.js";
import { tidyWatch } from "./watch.js";

const ID = /^[a-f0-9]{16}$/, plain = (v) => String(v || "").trim().replace(/\/+$/, "").toLowerCase();
const trouble = (say) => Object.assign(new Error(say), { say });

export function desks({ at, database, copy, far, kept }) {
  const box = vault(at), file = join(at, "desks.nyx"), open = new Map(), spot = (id) => join(at, id + ".db");
  const load = () => {
    const all = box.read(file);
    return all && Array.isArray(all.list) ? all : { list: [], last: "" };
  };
  const save = (all) => box.write(file, all);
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
  const send = async (one, ask) => (one.address ? far(one.address, { password: one.password, ...ask }, 2) : (await own(one))(ask));
  const add = (one) => {
    const all = load(), same = one.address && all.list.find((x) => plain(x.address) === plain(one.address)), id = same ? same.id : one.id || randomBytes(8).toString("hex");
    save({ ...all, last: id, list: [...all.list.filter((x) => x.id !== id), { ...same, ...one, id }] });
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
  return {
    list() {
      const all = load();
      return { list: all.list.map(shape), last: all.last, past: past(), watch: tidyWatch(all.watch) };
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
      save({ ...all, list, last: list.length > 0 ? list.at(-1).id : "" });
      if (!one.address) await shut(one.id);
    },
    async ask(id, body) {
      const all = load(), one = all.list.find((x) => x.id === id);
      if (!one) throw trouble("This connection is gone.");
      if (!one.address && !existsSync(spot(one.id))) throw trouble("Its data on this computer is gone. Connect it again.");
      if (all.last !== id) save({ ...all, last: id });
      const back = await send(one, body), home = body.do === "desk" && body.what === "home";
      if (home && !one.seen && (back.ok ? back.version : back.message === "Unknown request.")) known(id, back.version || "2.40.0");
      if (home && back.ok) back.seen = one.seen || back.version;
      return back.message === "Unknown request." ? { ok: false, old: true, message: "Your server is older than this app." } : back.message === "Wrong password." ? { ok: false, locked: true, message: "Your server's password was changed." } : back;
    },
  };
}
