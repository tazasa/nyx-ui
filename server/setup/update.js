import { fork } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, readdirSync, renameSync, rmSync, statSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join } from "node:path";

const { env } = process;
const REPO = "https://raw.githubusercontent.com/tazasa/nyx-ui/main/server/", EXES = "https://github.com/tazasa/nyx-ui/releases/download/", TIP = "https://api.github.com/repos/tazasa/nyx-ui/commits/main";
const DAY = 86400000, MOST = 20000000;
const hash = (body) => createHash("sha256").update(body).digest("hex");
export const shell = Number(env.NYX_SHELL) || 0;
export const own = shell > 0 && env.NYX_WINDOW === "own";

export function home() {
  if (env.NYX_HOME) return env.NYX_HOME;
  if (process.platform === "win32") return join(env.LOCALAPPDATA || join(homedir(), "AppData/Local"), "Nyx Setup");
  if (process.platform === "darwin") return join(homedir(), "Library/Application Support/Nyx Setup");
  return join(env.XDG_DATA_HOME || join(homedir(), ".local/share"), "nyx-setup");
}

function proper(list) {
  const files = Object.entries(list.files);
  if (!Number.isInteger(list.build) || list.build < 1 || !/^\d{1,4}\.\d{1,4}\.\d{1,4}$/.test(list.version) || files.length < 4 || files.length > 80) throw new Error("not a list");
  for (const [name, [size, sum]] of files) if (!/^[\w-][\w.-]*(\/[\w-][\w.-]*)*$/.test(name) || !Number.isInteger(size) || size < 0 || size > MOST || !/^[0-9a-f]{64}$/.test(sum)) throw new Error("not a list");
  for (const name of ["index.js", "setup/setup.js", "setup/update.js"]) if (!list.files[name]) throw new Error("not a list");
  return list;
}
export function about(folder) {
  try {
    return proper(JSON.parse(readFileSync(join(folder, "setup/app.json"), "utf8")));
  } catch {
    return null;
  }
}
const fits = (need = "22.13.0") => {
  const [a, b] = [need, process.versions.node].map((v) => v.split(".").map(Number));
  return b[0] > a[0] || (b[0] === a[0] && (b[1] > a[1] || (b[1] === a[1] && b[2] >= (a[2] || 0))));
};

const spot = (at, build) => join(at, "app", String(build));
const broken = (at, build) => {
  try {
    return Date.now() - statSync(spot(at, build) + ".bad").mtimeMs < DAY;
  } catch {
    return false;
  }
};
function kept(at) {
  try {
    return readdirSync(join(at, "app")).filter((name) => /^\d+$/.test(name)).map(Number).filter((build) => about(spot(at, build))?.build === build).sort((a, b) => b - a);
  } catch {
    return [];
  }
}
function tidy(at, build) {
  try {
    for (const name of readdirSync(join(at, "app"))) {
      const old = /^\d+(\.bad)?$/.test(name) ? parseInt(name) < build : Date.now() - statSync(join(at, "app", name)).mtimeMs > DAY;
      if (old) rmSync(join(at, "app", name), { recursive: true, force: true });
    }
  } catch {}
}

// starts a downloaded version. carry is what somebody was doing in this one: it only goes from program to program, never to a file
function hand(at, build, carry) {
  return new Promise((done) => {
    const folder = spot(at, build);
    const child = fork(join(folder, "index.js"), ["setup"], { cwd: folder, execArgv: ["--no-warnings"], env: { ...env, NYX_CHILD: "1", ...(carry ? { NYX_CARRY: "1" } : {}) }, windowsHide: true, stdio: ["ignore", "inherit", "inherit", "ipc"] });
    let link = "";
    const failed = () => {
      clearTimeout(limit);
      if (link !== "") return;
      link = null;
      child.kill();
      try {
        writeFileSync(folder + ".bad", "");
      } catch {}
      done(null);
    };
    const limit = setTimeout(failed, 12000);
    child.on("message", (said) => {
      if (link !== "" || !/^http:\/\/127\.0\.0\.1:\d+\/#\w+$/.test(said?.link)) return;
      clearTimeout(limit);
      link = said.link;
      if (carry) child.send({ carry }, () => {});
      done(link);
    });
    child.on("error", failed);
    child.on("exit", (code) => (link ? process.exit(code || 0) : failed()));
  });
}

async function get(address, { size = MOST, ms, signal, headers, on = () => {} }) {
  const back = await fetch(address, { headers, signal: signal || AbortSignal.timeout(ms) });
  if (!back.ok) throw new Error(`${back.status} from ${address}`);
  const parts = [];
  let got = 0;
  for await (const part of back.body) {
    got += part.length;
    if (got > size) throw new Error("too big");
    parts.push(part);
    on(part.length);
  }
  return Buffer.concat(parts);
}

// the newest list there is. GitHub hands out the old files for up to 5 minutes after a change, but never under the number of the change itself, so both are asked
async function latest(from, ms) {
  const signal = AbortSignal.timeout(ms), tip = env.NYX_TIP || (from === REPO ? TIP : "");
  const read = async (base) => {
    const text = await get(base + "setup/app.json", { size: 100000, signal });
    return { base, text, list: proper(JSON.parse(text.toString())) };
  };
  const exact = async () => {
    const number = (await get(tip, { size: 200, signal, headers: { Accept: "application/vnd.github.sha", "User-Agent": "nyx-app" } })).toString().trim();
    if (!/^[0-9a-f]{40}$/.test(number)) throw new Error("no number");
    return read(from.replace("/main/", `/${number}/`));
  };
  const all = (await Promise.allSettled([tip ? exact() : null, read(from)])).map((x) => x.value).filter(Boolean);
  if (all.length === 0) throw new Error("nobody answers");
  return all.sort((a, b) => b.list.build - a.list.build)[0];
}

// is there a newer one? Without getting it. small: only the app changed, so files made with this one are fine. away: GitHub doesn't answer. stuck: it's there, but it can't run on this computer
export async function newest({ folder, from = env.NYX_FROM || REPO, at = home(), ms = 6000 }) {
  const mine = about(folder);
  if (!mine || env.NYX_NO_UPDATE) return { off: true };
  try {
    const { list } = await latest(from, ms);
    return list.build <= mine.build ? { version: "" } : { version: list.version, small: list.version === mine.version, stuck: !fits(list.node) || broken(at, list.build) };
  } catch {
    return { away: true };
  }
}

export async function update({ folder, tell = () => {}, from = env.NYX_FROM || REPO, at = home(), carry }) {
  const mine = about(folder);
  if (!mine || env.NYX_NO_UPDATE) return null;
  let base, text, list;
  try {
    ({ base, text, list } = await latest(from, carry ? 8000 : 3500));
  } catch {
    return null;
  }
  if (list.build <= mine.build || !fits(list.node) || broken(at, list.build)) return null;
  const to = spot(at, list.build);
  if (about(to)?.build !== list.build) {
    const fresh = join(at, "app", `new-${process.pid}-${Date.now()}`);
    try {
      const need = [];
      for (const [name, [size, sum]] of Object.entries(list.files)) {
        const here = join(folder, name), same = existsSync(here) && hash(readFileSync(here)) === sum;
        mkdirSync(dirname(join(fresh, name)), { recursive: true });
        if (same) writeFileSync(join(fresh, name), readFileSync(here));
        else need.push([name, size, sum]);
      }
      const all = need.reduce((sum, [, size]) => sum + size, 0) || 1;
      let got = 0;
      tell({ version: list.version, part: 0 });
      await Promise.all(need.map(async ([name, size, sum]) => {
        const body = await get(base + name + "?" + sum.slice(0, 12), { size, ms: 120000, on: (n) => tell({ version: list.version, part: Math.min(1, (got += n) / all) }) });
        if (hash(body) !== sum) throw new Error(name + " isn't the right one");
        writeFileSync(join(fresh, name), body);
      }));
      writeFileSync(join(fresh, "setup/app.json"), text);
      rmSync(to, { recursive: true, force: true });
      renameSync(fresh, to);
    } catch {
      rmSync(fresh, { recursive: true, force: true });
      return null;
    }
  }
  return tell({ version: list.version, part: 1 }) === false ? null : hand(at, list.build, carry);
}

export async function renew({ from = env.NYX_FROM || REPO, at = home() } = {}) {
  if (!shell || env.NYX_NO_UPDATE) return "";
  try {
    const { shell: theirs, url, size, sha256 } = JSON.parse((await get(from + "setup/exe.json", { size: 10000, ms: 10000 })).toString());
    if (!(theirs > shell) || !String(url).startsWith(from === REPO ? EXES : from) || !/^[0-9a-f]{64}$/.test(sha256) || !(size < 200000000)) return "";
    const file = join(at, "new.exe");
    if (!existsSync(file) || hash(readFileSync(file)) !== sha256) {
      const body = await get(url, { size, ms: 1800000 });
      if (hash(body) !== sha256) return "";
      writeFileSync(file + ".part", body);
      renameSync(file + ".part", file);
    }
    console.log(`NYX EXE ${sha256} ${file}`);
    return file;
  } catch {
    return "";
  }
}

export async function begin({ database, folder }) {
  const { present, setup } = await import("./setup.js");
  const at = home(), mine = about(folder), child = !!env.NYX_CHILD && !!process.send;
  if (child) process.on("disconnect", () => process.exit());
  const carried = child && env.NYX_CARRY ? new Promise((done) => {
    process.on("message", (said) => said?.carry && done(said.carry));
    setTimeout(() => done(null), 5000).unref();
  }) : null;
  delete env.NYX_CARRY;
  env.NYX_OUT ||= folder;
  if (!child && mine && !env.NYX_NO_UPDATE) {
    const newest = kept(at).find((build) => build > mine.build && !broken(at, build));
    tidy(at, newest || mine.build + 1);
    const link = newest ? await hand(at, newest) : null;
    if (link) return present(link);
  }
  const { link } = await setup({ database, folder, out: env.NYX_OUT, past: join(at, "history"), update: (tell, carry) => update({ folder, tell, carry }), newest: mine ? () => newest({ folder }) : null, carried });
  if (child) process.send({ link });
  else present(link);
  setTimeout(() => renew(), 8000).unref();
}
