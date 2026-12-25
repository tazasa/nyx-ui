import { h } from "./art.js";

const $ = (q) => document.querySelector(q), sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const until = (f) => new Promise((done) => { const look = () => (f() ? done() : setTimeout(look, 40)); look(); });
const LETTERS = "ABCDEFGHJKLMNPRSTUVXYZ", X = 165, Y = 106, R = 58, ROUND = Math.PI * 2, AROUND = ROUND * R;
let turn = 0;

async function spell(word) {
  const mine = ++turn, at = $(".word"), all = [...word].map(() => h("i.busy"));
  at.classList.remove("pct");
  at.replaceChildren(...all);
  const from = performance.now();
  await new Promise((done) => {
    const frame = (now) => {
      if (mine !== turn) return;
      let left = false;
      all.forEach((e, i) => {
        if (now - from >= 160 + i * 75) {
          if (e.classList.contains("busy")) { e.textContent = word[i]; e.classList.remove("busy"); }
          return;
        }
        left = true;
        if (now - (e.last || 0) > 45) { e.last = now; e.textContent = LETTERS[Math.floor(Math.random() * LETTERS.length)]; }
      });
      if (left) requestAnimationFrame(frame); else done();
    };
    requestAnimationFrame(frame);
  });
}
function count(n) {
  const at = $(".word"), text = n + "%";
  if (at.classList.contains("pct") && at.textContent === text) return;
  turn++;
  at.classList.add("pct");
  at.replaceChildren(...[...text].map((c) => h("i", {}, c)));
}
function under(words) {
  const e = $(".under");
  if (e.next === words) return;
  e.next = words;
  e.classList.remove("on");
  setTimeout(() => { if (e.next === words) { e.textContent = words; e.classList.add("on"); } }, e.textContent ? 200 : 0);
}
const doing = (looking) => (looking.part < 1 ? `Getting version ${looking.version}` : "Starting the new version");
const SORRY = "It didn't work, so this version stays";

function skipping(looking) {
  const all = { gone: false }, late = setTimeout(() => { $("#skip").hidden = looking.over; }, 9000);
  all.pressed = new Promise((done) => { $("#skip").onclick = () => { all.gone = true; looking.stop.abort(); done(); }; });
  all.end = () => { clearTimeout(late); $("#skip").hidden = true; };
  return all;
}

export async function plain({ version, looking }) {
  const skip = skipping(looking);
  $(".ver").textContent = "v" + version;
  $(".word").textContent = "NYX APP";
  under("Looking for a newer version");
  const words = setInterval(() => {
    if (!looking.version || looking.over) return;
    under(doing(looking));
    $(".track b").style.width = 85 * looking.part + "%";
  }, 120);
  await looking.end;
  clearInterval(words);
  skip.end();
  if (looking.version && !looking.link && !skip.gone) { under(SORRY); await sleep(1800); }
  return !looking.link;
}

export async function startup({ version, updated, looking }) {
  const intro = $("#intro"), card = $("#intro .card"), arc = $(".load"), bar = $(".track b"), canvas = $("#intro canvas"), pen = canvas.getContext("2d"), k = Math.min(devicePixelRatio || 1, 2);
  const color = (part) => { const e = h("i", { style: "color:var(--a)" }); intro.append(e); const [r, g, b] = getComputedStyle(e).color.match(/[\d.]+/g); e.remove(); return `rgba(${r},${g},${b},${part})`; };
  $(".ver").textContent = "v" + version;
  canvas.width = canvas.height = 330 * k;
  pen.scale(k, k);
  const dust = Array.from({ length: 26 }, () => ({ x: 30 + Math.random() * 270, y: 30 + Math.random() * 270, r: 0.4 + Math.random() * 0.8, p: Math.random() * 7 })), sparks = [], bits = [], hue = color(1), half = color(0.55), none = color(0);
  let from = 0, over = false, last = performance.now(), full = 0, way = "line", ready = 0, owed = 0;

  const light = (x, y, size) => {
    const glow = pen.createRadialGradient(x, y, 0, x, y, size);
    glow.addColorStop(0, "rgba(255,225,205,.95)"); glow.addColorStop(0.25, half); glow.addColorStop(1, none);
    pen.globalAlpha = 1; pen.fillStyle = glow; pen.fillRect(x - size, y - size, size * 2, size * 2);
  };
  const throwing = (n, r, speed) => {
    for (let i = 0; i < n; i++) { const a = ROUND * Math.random(), v = speed * (0.35 + Math.random()); sparks.push({ x: X + Math.cos(a) * r, y: Y + Math.sin(a) * r, u: Math.cos(a) * v, v: Math.sin(a) * v, l: 1, s: 1 + Math.random() }); }
  };
  const line = (now, gone, dt) => {
    const t = Math.min(1, (now - from) / 1500), ease = t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2;
    full = Math.max(full, Math.min(ease, full + gone * 1.6, looking.over ? 1 : 0.35));
    const x = 44 + 242 * full;
    bar.style.width = full * 100 + "%";
    if (full < 1 && Math.random() < dt * 60) sparks.push({ x, y: 274, u: -30 - Math.random() * 70, v: -20 - Math.random() * 60, l: 1, s: 1.3 });
    light(x, 275, 15);
  };
  const place = (b, t) => { const e = t * t * (2.2 - 1.2 * t), r = b.r + (R - b.r) * e, a = b.a + b.w * e; return [X + Math.cos(a) * r, Y + Math.sin(a) * r]; };
  const ring = (now, gone, dt) => {
    if (looking.part >= 1) ready ||= now;
    const goal = looking.link ? 1 : ready ? 0.85 + 0.12 * (1 - Math.exp((ready - now) / 2500)) : 0.04 + 0.81 * looking.part, left = Math.max(0, goal - full);
    full = goal - full < 0.002 ? Math.max(full, goal) : full + Math.min(left, gone * Math.min(0.95, 0.1 + left * 3.2));
    arc.style.strokeDashoffset = AROUND * (1 - full);
    count(Math.floor(full * 100));
    owed += dt * (full >= 1 ? 0 : ready ? 12 : 34);
    for (; owed >= 1; owed--) bits.push({ a: Math.PI * (0.9 + 1.2 * Math.random()), w: 0.5 + Math.random() * 0.9, r: 185 + Math.random() * 60, t: 0, s: 0.95 + Math.random() * 0.6, d: 1.1 + Math.random() * 1.1 });
    for (const b of bits) {
      b.t += dt * b.s;
      if (b.t >= 1) { const [x, y] = place(b, 1); sparks.push({ x, y, u: (Math.random() - 0.5) * 50, v: (Math.random() - 0.5) * 50, l: 0.8, s: 0.9 }); continue; }
      const [x, y] = place(b, b.t), [x0, y0] = place(b, Math.max(0, b.t - 0.09));
      pen.globalAlpha = Math.min(1, b.t * 2.4) * 0.85; pen.strokeStyle = hue; pen.lineWidth = b.d; pen.lineCap = "round"; pen.beginPath(); pen.moveTo(x0, y0); pen.lineTo(x, y); pen.stroke();
      pen.fillStyle = "#fff"; pen.beginPath(); pen.arc(x, y, b.d * 0.62, 0, 7); pen.fill();
    }
    for (let i = bits.length - 1; i >= 0; i--) if (bits[i].t >= 1) bits.splice(i, 1);
    const a = ROUND * (full - 0.25), x = X + Math.cos(a) * R, y = Y + Math.sin(a) * R;
    if (full < 1 && Math.random() < dt * 50) sparks.push({ x, y, u: Math.sin(a) * 60 + (Math.random() - 0.5) * 50, v: -Math.cos(a) * 60 + (Math.random() - 0.5) * 50, l: 1, s: 1.2 });
    light(x, y, 17);
  };
  const frame = (now) => {
    const gone = Math.max(0, now - last) / 1000, dt = Math.min(0.05, gone);
    last = now;
    pen.clearRect(0, 0, 330, 330);
    for (const d of dust) { pen.globalAlpha = 0.25 + 0.3 * Math.sin(now / 600 + d.p); pen.fillStyle = "#fff"; pen.beginPath(); pen.arc(d.x, d.y + Math.sin(now / 1400 + d.p) * 5, d.r, 0, 7); pen.fill(); }
    if (way === "ring") ring(now, gone, dt);
    else if (way === "line" && from) line(now, gone, dt);
    for (let i = sparks.length - 1; i >= 0; i--) { const s = sparks[i]; s.l -= dt * 1.7; s.x += s.u * dt; s.y += s.v * dt; s.v += 90 * dt; if (s.l <= 0) { sparks.splice(i, 1); continue; } pen.globalAlpha = s.l; pen.fillStyle = hue; pen.beginPath(); pen.arc(s.x, s.y, s.s, 0, 7); pen.fill(); }
    if (!over) requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);

  if (updated) {
    way = "";
    throwing(54, 40, 150);
    spell("UPDATED");
    under(`You're on version ${version} now`);
    await sleep(2000);
    over = true;
    return true;
  }

  await sleep(450);
  spell("NYX");
  setTimeout(() => under("LIBRARY"), 150);
  await sleep(1000);
  from = performance.now();
  await sleep(450);
  const skip = skipping(looking);
  if (!looking.version) spell("NYX APP").then(() => { if (!looking.version) under("Your keys, your players, your bot"); });
  await Promise.race([until(() => looking.version || (looking.over && full >= 1)), skip.pressed]);
  if (looking.version && !skip.gone) {
    const [was, next] = document.querySelectorAll(".hop b");
    was.textContent = version;
    next.textContent = looking.version;
    $(".hop").classList.toggle("same0", version === looking.version);
    card.classList.add("renew");
    way = "ring";
    full = 0;
    const words = setInterval(() => { if (!looking.over) under(doing(looking)); }, 120);
    under(doing(looking));
    await Promise.race([until(() => full >= 1 || (looking.over && !looking.link)), skip.pressed]);
    clearInterval(words);
    if (full < 1) {
      card.classList.remove("renew");
      way = "";
      if (!skip.gone) { spell("NYX APP"); under(SORRY); await sleep(2300); }
    }
  }
  await looking.end;
  skip.end();
  if (looking.link) {
    under("Here it comes");
    card.classList.add("whole");
    throwing(46, R, 130);
    await sleep(480);
    intro.classList.add("hand");
    document.documentElement.classList.add("dusk");
    await sleep(400);
    over = true;
    return false;
  }
  await sleep(260);
  over = true;
  return true;
}
