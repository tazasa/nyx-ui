// Puts Nyx Island behind a menu: used by the front page and the playground.
import { onTheme, current, calm, touch } from './common.js';
import { World, available } from './world.js';
import { addImage } from './images.js';
import { face, headshot } from './faces.js';

const ID = { Selene: 101, Eris: 102, Hypnos: 103, Nemesis: 104, Erebus: 105 };
addImage(headshot(1), face('you'));
for (const n in ID) addImage(headshot(ID[n]), face(n));

// the island, or nothing on a device that can't draw it
export function island() {
  if (!available()) return null;
  let world;
  try { world = new World(); } catch (e) { console.warn('No island on this device:', e); return null; }
  world.setTheme(current(), true);
  if (calm) world.sway = 0;
  if (touch) { world.quality = 1; world.scale = 0.72; }
  onTheme((n, from, now) => world.setTheme(current(), now));
  setTimeout(() => world.canvas.classList.add('on'), 60);
  world.onLost = () => world.canvas.classList.remove('on');
  return world;
}

// what a script finds in this game besides the usual: a trail and shooting stars
export function outfit(world, stage) {
  stage.trail = stage.make('Trail', 'Trail', stage.me.parts.HumanoidRootPart);
  stage.make('BindableEvent', 'ShootingStar', stage.workspace).signal('Event').js(() => { if (world) world.meteor(); });
  stage.lighting.p.ClockTime = 23.4;
}

// the other players, with something to show on their cards: [name, where, coins, health, tool]
export function people(world, stage, list) {
  return list.map(([name, spot, coins, health, tool]) => {
    const p = stage.addPlayer({ name, display: name, id: ID[name] });
    p.stats = stage.make('Folder', 'leaderstats', p);
    p.coins = stage.make('IntValue', 'Coins', p.stats);
    p.coins.p.Value = coins; p.human.p.Health = health;
    if (tool) stage.make('Tool', tool, p.p.Character);
    p.body = world ? world.add(stage, p, spot) : null;
    return p;
  });
}

// dragging turns the view, a click walks there; `ready` says whether the island listens right now
export function steer(world, host, ready) {
  let pull = null;
  return (kind, x, y, e) => {
    if (!world || !ready()) return;
    if (kind === 'down') { pull = { x: e.clientX, y: e.clientY, yaw: world.drag.yaw, pitch: world.drag.pitch, touch: e.pointerType === 'touch' }; return; }
    if (kind === 'move') {
      if (e.pointerType === 'mouse') world.mouse = [(e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1];
      if (!pull) return;
      const dx = e.clientX - pull.x, dy = e.clientY - pull.y;
      if (!pull.moved && Math.hypot(dx, dy) > 6) { pull.moved = true; host.classList.add('pull'); }
      if (pull.moved) { world.drag.yaw = pull.yaw - dx * 0.0062; if (!pull.touch) world.drag.pitch = Math.max(-0.1, Math.min(0.9, pull.pitch + dy * 0.0036)); }
      return;
    }
    if (pull && !pull.moved && kind === 'up') { const at = world.pick(x, world.tall ? y - world.canvas.getBoundingClientRect().top + host.getBoundingClientRect().top : y); if (at) { world.you.goal = at; world.you.idle = 0; } }
    pull = null;
    host.classList.remove('pull');
  };
}
