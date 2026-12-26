// Keeps the moving background cheap. The browser would draw it as often as the screen can, so 60 to 240 times a second.
// It moves so slowly that far fewer pictures look the same, and how many depends on how strong the computer is.
export const PACES = { full: 30, light: 20, saver: 12, still: 0 }, PICKS = [["", "Automatic"], ["full", "Smooth"], ["light", "Lighter"], ["saver", "Saver"], ["still", "Standing still"]];
const ORDER = Object.keys(PACES), SLOW = new Set(["twinkle", "drift", "beam", "float", "rise", "flow", "glowing", "waits"]), root = document.documentElement;

// what the computer can do: cores and memory come from the app, the graphics chip from the browser
export function rate({ cores = 8, memory = 16, chip = "" }) {
  if (/swiftshader|basic render|llvmpipe|software/i.test(chip) || cores <= 2 || memory < 3.5) return "saver";
  return cores <= 4 || memory < 7.5 || /\b(hd|uhd) graphics( [2-6]\d{2,3})?\b|radeon.{0,6} r[2-5]\b|gma/i.test(chip) ? "light" : "full";
}
export function chipOf() {
  try {
    const gl = document.createElement("canvas").getContext("webgl", { powerPreference: "low-power" }), more = gl && gl.getExtension("WEBGL_debug_renderer_info"), name = gl ? String(gl.getParameter(more ? more.UNMASKED_RENDERER_WEBGL : gl.RENDERER)) : "software";
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
    return name;
  } catch {
    return "";
  }
}

export function pacer() {
  const held = new Set();
  let kind = "", found = "full", battery = false, slower = 0, timer = 0, last = 0, late = 0, turns = 0;
  const lower = (name, by) => ORDER[Math.min(ORDER.indexOf("saver"), ORDER.indexOf(name) + by)], now = () => kind || lower(found, slower + (battery ? 1 : 0));
  const alive = (a) => a.effect?.target?.isConnected && a.playState !== "idle" && a.playState !== "finished";
  const move = (by) => {
    for (const a of held) {
      if (alive(a)) a.currentTime = Number(a.currentTime) + by;
      else held.delete(a);
    }
  };
  function tick() {
    const time = performance.now(), gone = time - last, every = 1000 / PACES[now()];
    last = time;
    // after a break it goes on where it was, instead of jumping
    move(Math.min(gone, 200));
    late += gone > every * 1.7 ? 1 : 0;
    // the computer can't keep up although it should: one step down
    if (++turns >= 90) {
      if (!kind && late > 45 && slower < 2) { slower++; run(); }
      [turns, late] = [0, 0];
    }
  }
  function run() {
    clearInterval(timer);
    timer = 0;
    const fps = PACES[now()];
    root.dataset.pace = now();
    if (!fps || document.hidden || root.classList.contains("still")) return;
    [last, turns, late] = [performance.now(), 0, 0];
    timer = setInterval(tick, 1000 / fps);
  }
  const hold = (a) => {
    if (held.has(a) || !SLOW.has(a.animationName) || a.effect.getTiming().iterations !== Infinity) return;
    a.pause();
    held.add(a);
  };
  const look = () => document.getAnimations().forEach(hold);
  document.addEventListener("animationstart", (e) => { if (SLOW.has(e.animationName)) e.target.getAnimations().forEach(hold); });
  document.addEventListener("visibilitychange", run);
  navigator.getBattery?.().then((b) => { const see = () => { battery = !b.charging; run(); }; b.addEventListener("chargingchange", see); see(); }).catch(() => {});
  return {
    // looks at the computer once, and again when somebody picks something
    start(about) { found = rate({ ...about, chip: chipOf() }); look(); run(); },
    set(v) { kind = Object.hasOwn(PACES, v) ? v : ""; run(); },
    still() {
      // the green dot rests without its ring while the window isn't in front
      if (root.classList.contains("still")) for (const a of held) if (a.animationName === "glowing") a.currentTime = 0.99 * Number(a.effect.getTiming().duration);
      run();
    },
    get kind() { return kind; }, get now() { return now(); }, get held() { return held.size; }, get battery() { return battery; },
  };
}
