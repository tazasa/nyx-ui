// Finds out what changed at the server since somebody last looked at it.
export const MODES = [["count", "Show me a number", "Next to refresh, and in here what it was"], ["auto", "Refresh by itself", "New things show up right away"], ["off", "Do nothing", "Only when you press refresh"]];
export const TIMES = [[10, "10 seconds"], [30, "30 seconds"], [60, "minute"], [300, "5 minutes"]];
export const THINGS = [["players", "Players and starts"], ["keys", "Keys"], ["bans", "Blocked people"], ["posts", "Announcements"], ["script", "Errors"]];
export const NORMAL = { mode: "count", every: 30, things: THINGS.map(([id]) => id), known: THINGS.length };

export function tidyWatch(v) {
  const x = v && typeof v === "object" ? v : {};
  return {
    mode: MODES.some(([id]) => id === x.mode) ? x.mode : NORMAL.mode,
    every: TIMES.some(([n]) => n === Number(x.every)) ? Number(x.every) : NORMAL.every,
    things: Array.isArray(x.things) ? NORMAL.things.filter((id, i) => x.things.includes(id) || i >= (Number(x.known) || 4)) : NORMAL.things,
    known: THINGS.length,
  };
}

const some = (n, one, more = one + "s") => `${n.toLocaleString("en")} ${n === 1 ? one : more}`;
const stage = (k) => (k.off ? "off" : /^expired$/i.test(k.left) ? "over" : /first use/i.test(k.left) ? "new" : "on");

// one entry per row, in the order they're shown: who it is, and everything about it that isn't a clock ticking
const PRINTS = {
  keys: (back) => back.lists.flatMap((l) => l.keys.map((k) => [`${l.id}:${k.id}`, [k.title, k.note, k.who, k.lasts, k.premium, stage(k)]])),
  players: (back) => [...(back.players || []).map((p) => ["p:" + p.user, [p.last, p.userOff, p.deviceOff]]), ...(back.others || []).map((p) => [`${p.at}:${p.name}`, []])],
  trials: (back) => back.trials.map((t, i) => [t.id || t.device || String(i), [t.began]]),
  bans: (back) => back.bans.map((b) => [String(b.id), [b.reason, b.left === "Permanent"]]),
  posts: (back) => back.posts.map((p) => [String(p.id), [p.state, p.title, p.text, p.at]]),
};
export const prints = (kind, back) => PRINTS[kind](back).map(([id, about]) => [id, JSON.stringify(about)]);

// a list only shows the first rows, so one that slides in or out at the end isn't news
export function compare(old, next) {
  const was = new Map(old), is = new Map(next), both = (list, other) => list.reduce((at, [id], i) => (other.has(id) ? i : at), -1);
  const lastNew = both(next, was), lastOld = both(old, is), inside = (i, last) => last < 0 || i < last;
  const full = next.length <= old.length ? old.length : next.length, short = full < 10;
  return {
    added: next.filter(([id], i) => !was.has(id) && (short || inside(i, lastNew) || next.length > old.length)).map(([id]) => id),
    changed: next.filter(([id, print]) => was.has(id) && was.get(id) !== print).map(([id]) => id),
    gone: old.filter(([id], i) => !is.has(id) && (short || inside(i, lastOld) || next.length < old.length)).map(([id]) => id),
  };
}

const WORDS = {
  keys: [["new key"], ["key changed", "keys changed"], ["key is gone", "keys are gone"]],
  trials: [["new free trial"], ["free trial started again", "free trials started again"], ["free trial is gone", "free trials are gone"]],
  bans: [["person was blocked", "people were blocked"], ["block changed", "blocks changed"], ["person can play again", "people can play again"]],
  posts: [["new announcement"], ["announcement changed", "announcements changed"], ["announcement is gone", "announcements are gone"]],
};
export function listNews(kind, { added, changed, gone }) {
  if (kind === "players") return added.length + changed.length > 0 ? [[added.length + changed.length, some(added.length + changed.length, "player started it", "players started it")]] : [];
  return [added, changed, gone].map((list, i) => [list.length, some(list.length, ...WORDS[kind][i])]).filter(([n]) => n > 0);
}

// the numbers every server and key service sends, for the pages that aren't open
export function numbers(home) {
  const own = home.services.find((s) => s.id === "nyx"), { now } = home;
  return { starts: home.log && own && own.sum ? own.sum.starts : now.starts, fresh: now.players, keys: now.keys, used: now.used, blocked: now.blocked, trials: now.trials, broken: home.broken };
}
export function pageNews(page, was, is) {
  const by = (name) => (typeof was[name] === "number" && typeof is[name] === "number" ? is[name] - was[name] : 0), out = [], put = (n, ...words) => n > 0 && out.push([n, some(n, ...words)]);
  if (page === "players") {
    put(by("starts"), "start");
    if (out.length > 0 && by("fresh") > 0) out[0][1] += `, ${some(by("fresh"), "new player")}`;
    put(by("trials"), "new free trial");
  }
  if (page === "keys") {
    put(by("keys"), "new key");
    put(-by("keys"), "key is gone", "keys are gone");
    put(by("used"), "key used for the first time", "keys used for the first time");
    put(-by("used"), "key ended or was turned off", "keys ended or were turned off");
  }
  if (page === "bans") {
    put(by("blocked"), "person was blocked", "people were blocked");
    put(-by("blocked"), "person can play again", "people can play again");
  }
  if (page === "script") put(by("broken"), "new error");
  return out;
}
