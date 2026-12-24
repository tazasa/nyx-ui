// The page for addresses that don't exist: the island, far away.
import { $, start, calm } from './common.js';
import { tones } from './tones.js';
import { island } from './isle.js';
import { scene } from './world.js';

start('lost');
tones();
const host = $('.lost'), world = island();
if (world) {
  const st = scene(host);
  world.auto = false; world.playable = false;
  world.attach(st, host);
  world.snap = true;
  world.mode = (t, W, H, zoom) => { const small = W < 860; return { x: 0, y: 4, z: 0, yaw: 0.02 + (calm ? 0 : Math.sin(t * 0.08) * 0.12), pitch: 0.05 + (calm ? 0 : Math.sin(t * 0.31) * 0.004), d: 210, k: (small ? W * 2.1 : Math.min(W * 1.15, H * 1.9)) * zoom, cx: W * (small ? 0.5 : 0.71), cy: H * (small ? 0.36 : 0.5) + (calm ? 0 : Math.sin(t * 0.7) * 5) }; };
  let last = performance.now();
  const loop = (t) => { requestAnimationFrame(loop); const dt = Math.min(0.05, (t - last) / 1000); last = t; st.resize(); world.update(dt, st); world.draw(); world.tune(dt); };
  requestAnimationFrame(loop);
  setTimeout(() => { const s = $('.sky'); s.style.transition = 'opacity 1.6s'; s.style.opacity = 0; }, 900);
}
