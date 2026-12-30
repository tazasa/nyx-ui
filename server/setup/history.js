import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, readdirSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { chosen, needsServer, running } from "./services.js";

const MOST = 60, ID = /^[a-z0-9]{12,32}$/;

// files only this app can read: the key lies next to them, so it's against a look at the file, not against someone with the whole computer
export function vault(at) {
  const put = (file, body) => {
    writeFileSync(file + ".part", body, { mode: 0o600 });
    renameSync(file + ".part", file);
  };
  const key = () => {
    const file = join(at, "key");
    mkdirSync(at, { recursive: true, mode: 0o700 });
    if (!existsSync(file)) put(file, randomBytes(32));
    return readFileSync(file);
  };
  const read = (file) => {
    try {
      const all = readFileSync(file), lock = createDecipheriv("aes-256-gcm", key(), all.subarray(0, 12));
      lock.setAuthTag(all.subarray(12, 28));
      return JSON.parse(Buffer.concat([lock.update(all.subarray(28)), lock.final()]).toString());
    } catch {
      return null;
    }
  };
  const write = (file, data) => {
    const body = Buffer.from(JSON.stringify(data)), start = randomBytes(12), lock = createCipheriv("aes-256-gcm", key(), start), hidden = Buffer.concat([lock.update(body), lock.final()]);
    put(file, Buffer.concat([start, lock.getAuthTag(), hidden]));
  };
  return { put, read, write };
}

export function history(at, now) {
  const box = vault(at), spot = (id) => join(at, id + ".nyx"), off = join(at, "off");
  const read = (id) => (ID.test(id) ? box.read(spot(id)) : null);
  const ids = () => {
    try {
      return readdirSync(at).filter((name) => name.endsWith(".nyx")).map((name) => name.slice(0, -4)).filter((id) => ID.test(id));
    } catch {
      return [];
    }
  };
  const list = () => ids().map(read).filter(Boolean).sort((a, b) => b.at - a.at).map(({ id, at: when, done, file, state, version, before, stamp }) => ({ id, version: version || "", before: before || "", address: state.address || "", stale: !!done && !!stamp && stamp !== now.stamp && needsServer(state), whole: !!done && needsServer(state) && state.where !== "cloudflare", live: running(state), at: when, done, gone: !!file && !existsSync(file), file: file || "", name: state.name || "", theme: state.theme || "", where: state.where || "", picks: chosen(state).map((x) => x.id), bot: state.bot || "" }));
  const drop = (id) => ID.test(id) && rmSync(spot(id), { force: true });
  return {
    on: () => !existsSync(off),
    keep(on) {
      mkdirSync(at, { recursive: true, mode: 0o700 });
      if (on) rmSync(off, { force: true });
      else box.put(off, "");
    },
    list, read, drop,
    passwordFor(address) {
      const plain = (v) => String(v || "").trim().replace(/\/+$/, "").toLowerCase();
      const one = ids().map(read).filter((x) => x && x.done && plain(x.state.address) === plain(address)).sort((a, b) => b.at - a.at)[0];
      return one ? String(one.state.password || "") : "";
    },
    renewed(id) {
      const one = read(id);
      return !!one && this.save(id, one.state, { ...one, ...now, before: one.before || one.version });
    },
    // the server at this address has the newest version now
    ran(address) {
      const plain = (v) => String(v || "").trim().replace(/\/+$/, "").toLowerCase();
      for (const x of list()) if (x.stale && x.address && plain(x.address) === plain(address)) this.renewed(x.id);
    },
    // the server at this address got a new password
    moved(address, next) {
      const plain = (v) => String(v || "").trim().replace(/\/+$/, "").toLowerCase();
      for (const one of ids().map(read)) if (one && one.done && plain(one.state.address) === plain(address)) this.save(one.id, { ...one.state, password: next }, one);
    },
    rehomed(from, to) {
      const plain = (v) => String(v || "").trim().replace(/\/+$/, "").toLowerCase();
      for (const one of ids().map(read)) if (one && one.done && plain(one.state.address) === plain(from)) this.save(one.id, { ...one.state, address: to }, one);
    },
    touched(id, { name, theme, lang, address }) {
      const one = read(id);
      return !!one && this.save(id, { ...one.state, name, theme, lang: lang || "", address }, one);
    },
    clear() {
      for (const id of ids()) drop(id);
    },
    save(id, state, more = {}) {
      if (!ID.test(id) || existsSync(off) || chosen(state).length === 0) return false;
      box.write(spot(id), { id, at: Date.now(), done: false, file: "", ...now, ...more, state });
      const all = ids();
      if (all.length > MOST) for (const one of all.map((name) => ({ name, at: read(name)?.at || 0 })).sort((a, b) => b.at - a.at).slice(MOST)) drop(one.name);
      return true;
    },
  };
}
