import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, readdirSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { chosen, needsServer, running } from "./services.js";

const MOST = 60, ID = /^[a-z0-9]{12,32}$/;

export function history(at, now) {
  const spot = (id) => join(at, id + ".nyx"), off = join(at, "off");
  const write = (file, body) => {
    writeFileSync(file + ".part", body, { mode: 0o600 });
    renameSync(file + ".part", file);
  };
  const key = () => {
    const file = join(at, "key");
    mkdirSync(at, { recursive: true, mode: 0o700 });
    if (!existsSync(file)) write(file, randomBytes(32));
    return readFileSync(file);
  };
  const read = (id) => {
    if (!ID.test(id)) return null;
    try {
      const all = readFileSync(spot(id)), lock = createDecipheriv("aes-256-gcm", key(), all.subarray(0, 12));
      lock.setAuthTag(all.subarray(12, 28));
      return JSON.parse(Buffer.concat([lock.update(all.subarray(28)), lock.final()]).toString());
    } catch {
      return null;
    }
  };
  const ids = () => {
    try {
      return readdirSync(at).filter((name) => name.endsWith(".nyx")).map((name) => name.slice(0, -4)).filter((id) => ID.test(id));
    } catch {
      return [];
    }
  };
  const list = () => ids().map(read).filter(Boolean).sort((a, b) => b.at - a.at).map(({ id, at: when, done, file, state, version, stamp }) => ({ id, version: version || "", stale: !!done && !!stamp && stamp !== now.stamp && needsServer(state), live: running(state), at: when, done, gone: !!file && !existsSync(file), file: file || "", name: state.name || "", theme: state.theme || "", where: state.where || "", picks: chosen(state).map((x) => x.id), bot: state.bot || "" }));
  const drop = (id) => ID.test(id) && rmSync(spot(id), { force: true });
  return {
    on: () => !existsSync(off),
    keep(on) {
      mkdirSync(at, { recursive: true, mode: 0o700 });
      if (on) rmSync(off, { force: true });
      else write(off, "");
    },
    list, read, drop,
    passwordFor(address) {
      const plain = (v) => String(v || "").trim().replace(/\/+$/, "").toLowerCase();
      const one = ids().map(read).filter((x) => x && x.done && plain(x.state.address) === plain(address)).sort((a, b) => b.at - a.at)[0];
      return one ? String(one.state.password || "") : "";
    },
    renewed(id) {
      const one = read(id);
      return !!one && this.save(id, one.state, { ...one, ...now });
    },
    touched(id, { name, theme, address }) {
      const one = read(id);
      return !!one && this.save(id, { ...one.state, name, theme, address }, one);
    },
    clear() {
      for (const id of ids()) drop(id);
    },
    save(id, state, more = {}) {
      if (!ID.test(id) || existsSync(off) || chosen(state).length === 0) return false;
      const body = Buffer.from(JSON.stringify({ id, at: Date.now(), done: false, file: "", ...now, ...more, state })), start = randomBytes(12);
      const lock = createCipheriv("aes-256-gcm", key(), start), hidden = Buffer.concat([lock.update(body), lock.final()]);
      write(spot(id), Buffer.concat([start, lock.getAuthTag(), hidden]));
      const all = ids();
      if (all.length > MOST) for (const one of all.map((name) => ({ name, at: read(name)?.at || 0 })).sort((a, b) => b.at - a.at).slice(MOST)) drop(one.name);
      return true;
    },
  };
}
