// Saltmere Vale — game state, input, quests, weather, camera and the frame loop.
import { WORLD, LANDMARKS, QUESTS, NPCS, CRYSTAL_SPOTS, CHEST_SPOTS, CART_SPOTS,
         ENEMY_SPOTS, buildScatter, findRoute, biomeAt, seededRandom } from "./world-data.js";
import { paintTerrain, drawScatterItem, drawLandmark, drawLandmarkLabel, roundRect } from "./render-world.js";
import { drawCourier, drawWindCart, drawNpc, drawBriarSprite, drawPickup, drawAnimal,
         drawHud, drawFullMap, drawDialogue, drawTitle, drawHelp, drawVictory } from "./render-actors.js";
import { ValeAudio } from "./audio.js";

const canvas = document.getElementById("game-canvas");
const g = canvas.getContext("2d");
const W = canvas.width, H = canvas.height;
const audio = new ValeAudio();
const scatter = buildScatter();
const terrain = paintTerrain();
const landmarkById = Object.fromEntries(LANDMARKS.map(l => [l.id, l]));

const state = {
  started: false, paused: false, frozen: false, showMap: false, showHelp: false, victory: false, victorySeen: false,
  time: 0, dayT: 0.34, weather: "clear", weatherT: 50,
  player: { x: 700, y: 1840, vx: 0, vy: 0, angle: -Math.PI / 2, faceX: 1, moving: false, walkPhase: 0, swing: 0, hurtT: 0 },
  camera: { x: 700, y: 1700, zoom: 1 },
  hp: 5, stamina: 1, coins: 0, crystals: 0, chestsOpened: 0,
  questIndex: 0, questProgress: 0, mounted: null,
  discovered: new Set(["harbor"]), banner: null, toast: null, dialogue: null, prompt: null,
  route: null, routeT: 0, particles: [], floaters: [],
  npcs: NPCS.map(n => ({ ...n, tx: n.x, ty: n.y, wait: Math.random() * 3, moving: false })),
  carts: CART_SPOTS.map(([x, y], i) => ({ x, y, angle: -0.4 + i * 0.35, speed: 0, wheel: 0 })),
  enemies: ENEMY_SPOTS.map(([x, y], i) => ({ x, y, hp: 3, maxHp: 3, phase: i * 1.7, flash: 0, dead: false, kx: 0, ky: 0 })),
  crystalsLeft: CRYSTAL_SPOTS.map(([x, y]) => ({ x, y, taken: false })),
  chests: CHEST_SPOTS.map(([x, y]) => ({ x, y, opened: false })),
  coinsLeft: scatter.coins,
  animals: makeAnimals(),
};
function makeAnimals() {
  const rnd = seededRandom(4242), list = [];
  for (let i = 0; i < 7; i++) list.push({ kind: "deer", x: 1000 + rnd() * 1600, y: 500 + rnd() * 1200,
    tx: 0, ty: 0, face: 1, phase: rnd() * 9, wait: rnd() * 4 });
  for (let i = 0; i < 5; i++) list.push({ kind: "fox", x: 700 + rnd() * 2400, y: 800 + rnd() * 1500,
    tx: 0, ty: 0, face: 1, phase: rnd() * 9, wait: rnd() * 4 });
  for (let i = 0; i < 14; i++) list.push({ kind: "bird", x: rnd() * WORLD.w, y: rnd() * WORLD.h,
    vx: 26 + rnd() * 30, vy: (rnd() - 0.5) * 16, face: 1, phase: rnd() * 9 });
  for (const a of list) { a.tx = a.x; a.ty = a.y; }
  return list;
}
const keys = new Set();
let mouse = { x: W / 2, y: H / 2, down: false };
addEventListener("keydown", e => {
  const k = e.key.toLowerCase();
  if (["arrowup","arrowdown","arrowleft","arrowright"," "].includes(k)) e.preventDefault();
  if (e.repeat) return;
  keys.add(k); audio.ensure();
  if (!state.started && (k === "enter" || k === " ")) startGame();
  else if (k === "e") interact();
  else if (k === "m") state.showMap = !state.showMap;
  else if (k === "h") state.showHelp = !state.showHelp;
  else if (k === "p") state.paused = !state.paused;
  else if (k === "escape") { state.showMap = state.showHelp = false; state.paused = false; }
  else if (k === " ") swingSword();
  else if (k === "n") audio.muted = !audio.muted;
});
addEventListener("keyup", e => keys.delete(e.key.toLowerCase()));
canvas.addEventListener("mousemove", e => {
  const r = canvas.getBoundingClientRect();
  mouse.x = (e.clientX - r.left) / r.width * W;
  mouse.y = (e.clientY - r.top) / r.height * H;
});
canvas.addEventListener("mousedown", () => {
  audio.ensure();
  if (!state.started) { startGame(); return; }
  if (state.dialogue) { state.dialogue = null; return; }
  if (state.victory) { state.victory = false; return; }
  swingSword();
});
function startGame() { state.started = true; audio.ensure(); toast("Follow the gold route — Mara waits at the harbor ⚓"); }
function toast(text) { state.toast = { text, t: 0 }; }
function quest() { return QUESTS[state.questIndex]; }
function questTarget() {
  const q = quest();
  if (q.kind === "collect") {
    const left = state.crystalsLeft.filter(c => !c.taken);
    if (left.length) {
      const near = left.reduce((a, b) =>
        Math.hypot(a.x - state.player.x, a.y - state.player.y) <
        Math.hypot(b.x - state.player.x, b.y - state.player.y) ? a : b);
      return { x: near.x, y: near.y, name: "Tide crystal" };
    }
  }
  const l = landmarkById[q.target];
  return { x: l.x, y: l.y, name: l.name };
}
function completeQuest() {
  const q = quest();
  if (q.reward) { state.coins += q.reward; }
  audio.quest();
  burst(state.player.x, state.player.y - 40, "#ffd977", 34);
  floater(state.player.x, state.player.y - 110, "Quest complete!" + (q.reward ? "  +" + q.reward + " ☉" : ""));
  state.questIndex = Math.min(state.questIndex + 1, QUESTS.length - 1);
  state.questProgress = 0; state.routeT = 0;
  if (state.questIndex === QUESTS.length - 1 && !state.victorySeen) {
    state.victory = true; state.victorySeen = true; audio.bell();
  } else toast("New quest: " + quest().title + " ★");
}
function interact() {
  if (!state.started) { startGame(); return; }
  if (state.dialogue) { state.dialogue = null; return; }
  if (state.victory) { state.victory = false; return; }
  const p = state.player;
  if (state.mounted) {
    const cart = state.mounted; state.mounted = null;
    p.x = cart.x + Math.cos(cart.angle + Math.PI / 2) * 52;
    p.y = cart.y + Math.sin(cart.angle + Math.PI / 2) * 52;
    audio.board(); toast("You step down from the wind-cart."); return;
  }
  const npc = nearest(state.npcs, p, 92);
  if (npc) {
    state.dialogue = npc; audio.bell();
    const q = quest();
    if (q.kind === "talk" && q.npc === npc.id) setTimeout(completeQuest, 350);
    return;
  }
  const chest = state.chests.find(c => !c.opened && Math.hypot(c.x - p.x, c.y - p.y) < 78);
  if (chest) {
    chest.opened = true; state.chestsOpened++; state.coins += 25;
    if (state.hp < 5) state.hp = Math.min(5, state.hp + 1);
    audio.chest(); burst(chest.x, chest.y - 30, "#e8c84e", 26);
    floater(chest.x, chest.y - 84, "+25 ☉  +1 ♥"); return;
  }
  const cart = nearest(state.carts, p, 96);
  if (cart) {
    state.mounted = cart; audio.board();
    toast("Wind-cart! WASD to drive — sails love the open road ⛵");
  }
}
function nearest(list, p, maxD) {
  let best = null, bd = maxD;
  for (const item of list) { const d = Math.hypot(item.x - p.x, item.y - p.y); if (d < bd) { bd = d; best = item; } }
  return best;
}
function swingSword() {
  const p = state.player;
  if (!state.started || state.mounted || p.swing > 0) return;
  p.swing = 0.28; audio.swing();
  const aim = Math.atan2(mouse.y - H / 2, mouse.x - W / 2);
  p.angle = aim; if (Math.cos(aim)) p.faceX = Math.cos(aim) < 0 ? -1 : 1;
  for (const e of state.enemies) {
    if (e.dead) continue;
    const d = Math.hypot(e.x - p.x, e.y - p.y);
    const ea = Math.atan2(e.y - p.y, e.x - p.x);
    let diff = Math.abs(((ea - aim + Math.PI * 3) % (Math.PI * 2)) - Math.PI);
    if (d < 104 && diff < 1.25) {
      e.hp--; e.flash = 0.16; e.kx = Math.cos(ea) * 260; e.ky = Math.sin(ea) * 260;
      audio.hit(); burst(e.x, e.y - 26, "#9cc45e", 14);
      if (e.hp <= 0) {
        e.dead = true; state.coins += 8;
        burst(e.x, e.y - 26, "#c4e88a", 30); floater(e.x, e.y - 80, "Briar scattered! +8 ☉");
        const q = quest();
        if (q.kind === "defeat") { state.questProgress++; if (state.questProgress >= q.need) completeQuest(); }
      }
    }
  }
}
function burst(x, y, color, n) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, v = 40 + Math.random() * 150;
    state.particles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, life: 0.9, t: 0, color, r: 2.4 + Math.random() * 3.4 });
  }
}
function floater(x, y, text) { state.floaters.push({ x, y, text, t: 0 }); }
function update(dt) {
  state.time += dt;
  const p = state.player;
  // Day cycle: a full day in about six minutes; weather turns every ~50 s.
  state.dayT = (state.dayT + dt / 360) % 1;
  state.weatherT -= dt;
  if (state.weatherT <= 0) {
    state.weatherT = 42 + Math.random() * 36;
    state.weather = ["clear", "clear", "breeze", "rain"][Math.floor(Math.random() * 4)];
    if (state.weather === "rain") toast("Rain sweeps in from the sea ☂");
  }
  if (state.frozen) { updateAmbient(dt); return; }
  if (!state.started || state.paused || state.showMap || state.showHelp) { updateAmbient(dt); return; }
  const ix = (keys.has("d") || keys.has("arrowright") ? 1 : 0) - (keys.has("a") || keys.has("arrowleft") ? 1 : 0);
  const iy = (keys.has("s") || keys.has("arrowdown") ? 1 : 0) - (keys.has("w") || keys.has("arrowup") ? 1 : 0);
  if (state.mounted) updateCart(dt, ix, iy); else updateOnFoot(dt, ix, iy);
  p.swing = Math.max(0, p.swing - dt); p.hurtT = Math.max(0, p.hurtT - dt);
  updateNpcs(dt); updateEnemies(dt); updateAnimals(dt); updatePickups(); updateQuestReach();
  updateAmbient(dt);
  // Camera glides after the courier and pulls back at cart speed.
  const focus = state.mounted || p;
  const targetZoom = state.mounted ? 0.82 : 1;
  state.camera.zoom += (targetZoom - state.camera.zoom) * Math.min(1, dt * 2.4);
  state.camera.x += (focus.x - state.camera.x) * Math.min(1, dt * 4.2);
  state.camera.y += (focus.y - 40 - state.camera.y) * Math.min(1, dt * 4.2);
  // Route refresh twice a second is plenty.
  state.routeT -= dt;
  if (state.routeT <= 0) {
    state.routeT = 0.5;
    const t = questTarget();
    state.route = findRoute(p.x, p.y, t.x, t.y);
  }
  updatePrompt();
  audio.updateMusic(isNight(), state.weather === "rain");
}
function isNight() { return state.dayT > 0.78 || state.dayT < 0.24; }
function updateOnFoot(dt, ix, iy) {
  const p = state.player;
  const sprint = (keys.has("shift")) && state.stamina > 0.02 && (ix || iy);
  const speed = sprint ? 330 : 205;
  state.stamina = Math.max(0, Math.min(1, state.stamina + (sprint ? -dt * 0.32 : dt * 0.22)));
  const len = Math.hypot(ix, iy) || 1;
  const tx = ix / len * (ix || iy ? speed : 0), ty = iy / len * (ix || iy ? speed : 0);
  p.vx += (tx - p.vx) * Math.min(1, dt * 10); p.vy += (ty - p.vy) * Math.min(1, dt * 10);
  moveWithCollisions(p, dt, 20);
  p.moving = Math.hypot(p.vx, p.vy) > 26;
  if (p.moving) {
    p.walkPhase += dt * (sprint ? 13 : 9.5);
    p.angle = Math.atan2(p.vy, p.vx);
    if (Math.abs(p.vx) > 12) p.faceX = p.vx < 0 ? -1 : 1;
    if (Math.random() < dt * 7) state.particles.push({ x: p.x, y: p.y, vx: -p.vx * 0.12, vy: -14,
      life: 0.55, t: 0, color: "rgba(222,196,145,.8)", r: 3 });
  }
}
function updateCart(dt, ix, iy) {
  const cart = state.mounted, p = state.player;
  const accel = iy < 0 || keys.has("w") ? 300 : iy > 0 ? -190 : 0;
  const breeze = state.weather === "breeze" ? 46 : 0;
  cart.speed += (accel + (cart.speed > 4 ? breeze : 0)) * dt;
  cart.speed *= Math.pow(0.42, dt); // sail drag
  cart.speed = Math.max(-120, Math.min(520, cart.speed));
  if (Math.abs(cart.speed) > 6) cart.angle += ix * dt * 1.85 * Math.sign(cart.speed);
  cart.x += Math.cos(cart.angle) * cart.speed * dt;
  cart.y += Math.sin(cart.angle) * cart.speed * dt;
  cart.x = Math.max(360, Math.min(WORLD.w - 60, cart.x));
  cart.y = Math.max(70, Math.min(WORLD.h - 60, cart.y));
  cart.wheel += cart.speed * dt / 13;
  p.x = cart.x; p.y = cart.y; p.angle = cart.angle;
  p.faceX = Math.cos(cart.angle) < 0 ? -1 : 1; p.moving = Math.abs(cart.speed) > 20;
  if (Math.abs(cart.speed) > 130 && Math.random() < dt * 22)
    state.particles.push({ x: cart.x - Math.cos(cart.angle) * 44, y: cart.y - Math.sin(cart.angle) * 44 + 14,
      vx: -Math.cos(cart.angle) * 60, vy: -26, life: 0.7, t: 0, color: "rgba(222,196,145,.85)", r: 4.4 });
  const q = quest();
  if (q.kind === "ride") {
    const l = landmarkById[q.target];
    if (Math.hypot(cart.x - l.x, cart.y - l.y) < 150) completeQuest();
  }
}
function moveWithCollisions(p, dt, radius) {
  p.x += p.vx * dt; p.y += p.vy * dt;
  p.x = Math.max(330, Math.min(WORLD.w - 50, p.x));
  p.y = Math.max(60, Math.min(WORLD.h - 50, p.y));
  // Landmark buildings are solid; their plazas are not.
  for (const l of LANDMARKS) {
    if (l.kind === "falls" || l.kind === "arch" || l.kind === "oasis") continue;
    const dx = p.x - l.x, dy = p.y - (l.y - 46), d = Math.hypot(dx, dy), min = 86 + radius;
    if (d > 0.01 && d < min) { p.x = l.x + dx / d * min; p.y = l.y - 46 + dy / d * min; }
  }
}
function updateNpcs(dt) {
  for (const n of state.npcs) {
    const d = Math.hypot(n.tx - n.x, n.ty - n.y);
    if (d < 8) {
      n.moving = false; n.wait -= dt;
      if (n.wait <= 0) {
        n.wait = 2.4 + Math.random() * 3.6;
        n.tx = n.home[0] + (Math.random() - 0.5) * 230;
        n.ty = n.home[1] + (Math.random() - 0.5) * 150;
      }
    } else {
      n.moving = true;
      n.x += (n.tx - n.x) / d * 52 * dt; n.y += (n.ty - n.y) / d * 52 * dt;
    }
  }
}
function updateEnemies(dt) {
  const p = state.player;
  for (const e of state.enemies) {
    if (e.dead) continue;
    e.flash = Math.max(0, e.flash - dt);
    e.x += e.kx * dt; e.y += e.ky * dt; e.kx *= Math.pow(0.001, dt); e.ky *= Math.pow(0.001, dt);
    const d = Math.hypot(p.x - e.x, p.y - e.y);
    if (d < 330 && d > 46 && !state.mounted) {
      e.x += (p.x - e.x) / d * 104 * dt; e.y += (p.y - e.y) / d * 104 * dt;
    } else if (d >= 330) {
      e.x += Math.cos(state.time * 0.7 + e.phase) * 26 * dt;
      e.y += Math.sin(state.time * 0.9 + e.phase) * 26 * dt;
    }
    if (d < 52 && p.hurtT <= 0 && !state.mounted) {
      p.hurtT = 1.1; state.hp = Math.max(1, state.hp - 0.5); audio.hurt();
      burst(p.x, p.y - 40, "#e4574d", 12); floater(p.x, p.y - 104, "Ouch! −½ ♥");
    }
  }
}
function updateAnimals(dt) {
  const p = state.player;
  for (const a of state.animals) {
    if (a.kind === "bird") {
      a.x += a.vx * dt; a.y += a.vy * dt + Math.sin(state.time * 2 + a.phase) * 12 * dt;
      if (a.x > WORLD.w + 60) { a.x = -60; a.y = Math.random() * WORLD.h; }
      continue;
    }
    const scared = Math.hypot(p.x - a.x, p.y - a.y) < 190;
    if (scared) { a.tx = a.x + (a.x - p.x) * 2.2; a.ty = a.y + (a.y - p.y) * 2.2; a.wait = 0; }
    const d = Math.hypot(a.tx - a.x, a.ty - a.y);
    if (d > 10) {
      const sp = scared ? 215 : 62;
      a.x += (a.tx - a.x) / d * sp * dt; a.y += (a.ty - a.y) / d * sp * dt;
      a.face = a.tx >= a.x ? 1 : -1;
    } else {
      a.wait -= dt;
      if (a.wait <= 0) { a.wait = 2 + Math.random() * 4;
        a.tx = Math.max(420, Math.min(WORLD.w - 120, a.x + (Math.random() - 0.5) * 620));
        a.ty = Math.max(160, Math.min(WORLD.h - 120, a.y + (Math.random() - 0.5) * 460)); }
    }
  }
}
function updatePickups() {
  const p = state.player;
  for (const c of state.crystalsLeft) {
    if (!c.taken && Math.hypot(c.x - p.x, c.y - p.y) < 58) {
      c.taken = true; state.crystals++; audio.pickup();
      burst(c.x, c.y - 24, "#8fe3ff", 22); floater(c.x, c.y - 76, "Tide crystal ◆ " + state.crystals + "/7");
      const q = quest();
      if (q.kind === "collect") { state.questProgress++; if (state.questProgress >= q.need) completeQuest(); }
    }
  }
  for (const c of state.coinsLeft) {
    if (!c.taken && Math.hypot(c.x - p.x, c.y - p.y) < 52) {
      c.taken = true; state.coins++; audio.coin();
      burst(c.x, c.y - 18, "#e8c84e", 10);
    }
  }
}
function updateQuestReach() {
  const q = quest(), p = state.player;
  if (q.kind === "reach") {
    const l = landmarkById[q.target];
    if (Math.hypot(p.x - l.x, p.y - l.y) < 165) completeQuest();
  }
  for (const l of LANDMARKS) {
    if (!state.discovered.has(l.id) && Math.hypot(p.x - l.x, p.y - l.y) < 330) {
      state.discovered.add(l.id); state.banner = { name: l.name, t: 0 }; toast(l.blurb);
      state.coins += 5; audio.bell();
    }
  }
}
function updatePrompt() {
  const p = state.player;
  if (state.dialogue || state.victory) { state.prompt = null; return; }
  if (state.mounted) { state.prompt = "E — step down from the wind-cart"; return; }
  const npc = nearest(state.npcs, p, 92);
  if (npc) { state.prompt = "E — talk to " + npc.name + ", " + npc.role; return; }
  const chest = state.chests.find(c => !c.opened && Math.hypot(c.x - p.x, c.y - p.y) < 78);
  if (chest) { state.prompt = "E — open the treasure chest ⚿"; return; }
  const cart = nearest(state.carts, p, 96);
  state.prompt = cart ? "E — board the wind-cart ⛵ (cross the Vale fast!)" : null;
}
function updateAmbient(dt) {
  for (const pt of state.particles) { pt.t += dt; pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.vy += 130 * dt; }
  state.particles = state.particles.filter(pt => pt.t < pt.life);
  for (const f of state.floaters) { f.t += dt; f.y -= 42 * dt; }
  state.floaters = state.floaters.filter(f => f.t < 2.1);
  if (state.banner) { state.banner.t += dt; if (state.banner.t > 3.4) state.banner = null; }
  if (state.toast) { state.toast.t += dt; if (state.toast.t > 4.2) state.toast = null; }
  updateAnimals(dt * 0.35);
}
// ---- Rendering -------------------------------------------------------------
function render() {
  const cam = state.camera, zoom = cam.zoom;
  const viewW = W / zoom, viewH = H / zoom;
  const camX = Math.max(0, Math.min(WORLD.w - viewW, cam.x - viewW / 2));
  const camY = Math.max(0, Math.min(WORLD.h - viewH, cam.y - viewH / 2));
  g.fillStyle = "#2e7fa8"; g.fillRect(0, 0, W, H);
  g.save(); g.scale(zoom, zoom); g.translate(-camX, -camY);
  g.drawImage(terrain, camX, camY, viewW, viewH, camX, camY, viewW, viewH);
  drawWaterShimmer(camX, camY, viewW, viewH);
  drawRouteInWorld();
  drawQuestBeacon();
  // Y-sorted world: scatter, landmarks, pickups, people, creatures, courier.
  const drawables = [];
  for (const it of scatter.items)
    if (it.x > camX - 90 && it.x < camX + viewW + 90 && it.y > camY - 130 && it.y < camY + viewH + 60)
      drawables.push({ y: it.y, fn: () => drawScatterItem(g, it, state.time) });
  for (const l of LANDMARKS)
    if (l.x > camX - 320 && l.x < camX + viewW + 320 && l.y > camY - 360 && l.y < camY + viewH + 160)
      drawables.push({ y: l.y + 30, fn: () => drawLandmark(g, l, state.time, isNight()) });
  for (const c of state.crystalsLeft) if (!c.taken)
    drawables.push({ y: c.y, fn: () => drawPickup(g, "crystal", c.x, c.y, state.time) });
  for (const c of state.coinsLeft) if (!c.taken)
    drawables.push({ y: c.y, fn: () => drawPickup(g, "coin", c.x, c.y, state.time) });
  for (const c of state.chests) if (!c.opened)
    drawables.push({ y: c.y + 6, fn: () => drawPickup(g, "chest", c.x, c.y, state.time) });
  for (const cart of state.carts)
    drawables.push({ y: cart.y + 18, fn: () => drawWindCart(g, cart, state.time, state.mounted === cart) });
  for (const n of state.npcs) {
    const isGiver = quest().kind === "talk" && quest().npc === n.id;
    const nearPlayer = Math.hypot(n.x-state.player.x,n.y-state.player.y) < 560;
    drawables.push({ y: n.y, fn: () => drawNpc(g, n, state.time, isGiver, nearPlayer) });
  }
  for (const a of state.animals) if (a.kind !== "bird")
    drawables.push({ y: a.y, fn: () => drawAnimal(g, a, state.time) });
  for (const e of state.enemies) if (!e.dead)
    drawables.push({ y: e.y, fn: () => drawBriarSprite(g, e, state.time) });
  const p = state.player;
  drawables.push({ y: p.y + (state.mounted ? 26 : 2), fn: () => {
    if (state.mounted) { const keep = { ...p }; p.y -= 6; drawCourier(g, p, state.time); Object.assign(p, keep); }
    else if (!(p.hurtT > 0 && Math.floor(state.time * 14) % 2)) drawCourier(g, p, state.time);
  }});
  drawables.sort((a, b) => a.y - b.y).forEach(d => d.fn());
  // Landmark labels float above the sorted world.
  for (const l of LANDMARKS) {
    const sx = l.x, sy = l.y - (l.kind === "castle" ? 292 : l.kind === "spire" ? 336 : 196);
    if (sx > camX + 110 && sx < camX + viewW - 110 && sy > camY + 30 && sy < camY + viewH - 20)
      drawLandmarkLabel(g, l, sx, sy, state.discovered.has(l.id));
  }
  for (const pt of state.particles) {
    g.globalAlpha = 1 - pt.t / pt.life; g.fillStyle = pt.color;
    g.beginPath(); g.arc(pt.x, pt.y, pt.r, 0, 7); g.fill();
  }
  g.globalAlpha = 1;
  for (const a of state.animals) if (a.kind === "bird") drawAnimal(g, a, state.time);
  g.restore();
  drawSkyAndWeather(camX, camY);
  // Floaters in screen space.
  g.textAlign = "center"; g.font = "bold 21px Georgia";
  for (const f of state.floaters) {
    const sx = (f.x - camX) * zoom, sy = (f.y - camY) * zoom;
    g.globalAlpha = Math.max(0, 1 - f.t / 2.1);
    g.lineWidth = 5; g.strokeStyle = "rgba(24,32,38,.85)"; g.strokeText(f.text, sx, sy);
    g.fillStyle = "#ffe9a0"; g.fillText(f.text, sx, sy);
  }
  g.globalAlpha = 1;
  if (!state.started) { drawTitle(g, state, W, H, state.time); return; }
  drawHud(g, hudSnapshot(), W, H);
  drawDialogue(g, state, W, H);
  if (state.showMap) drawFullMap(g, hudSnapshot(), W, H);
  if (state.showHelp) drawHelp(g, W, H);
  if (state.victory) drawVictory(g, hudSnapshot(), W, H);
  if (state.paused) {
    g.fillStyle = "rgba(14,20,26,.55)"; g.fillRect(0, 0, W, H);
    g.fillStyle = "#f6ecd4"; g.font = "bold 54px Georgia"; g.textAlign = "center";
    g.fillText("Paused — P to continue", W / 2, H / 2);
  }
}
function drawWaterShimmer(camX, camY, viewW, viewH) {
  g.strokeStyle = "rgba(255,255,255,.4)"; g.lineWidth = 3; g.lineCap = "round";
  const rnd = seededRandom(99);
  for (let i = 0; i < 90; i++) {
    const x = rnd() * 330, y = rnd() * WORLD.h;
    if (x < camX - 60 || x > camX + viewW || y < camY - 40 || y > camY + viewH) continue;
    const wob = Math.sin(state.time * 1.8 + i * 2.2) * 9;
    g.beginPath(); g.moveTo(x + wob, y); g.lineTo(x + wob + 30, y); g.stroke();
  }
}
function drawRouteInWorld() {
  if (!state.started || !state.route) return;
  g.save();
  g.strokeStyle = "rgba(90,60,20,.55)"; g.lineWidth = 10; g.setLineDash([2, 30]); g.lineDashOffset = -state.time * 46;
  g.beginPath(); state.route.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke();
  g.strokeStyle = "rgba(255,217,119,.98)"; g.lineWidth = 6.5; g.lineCap = "round";
  g.setLineDash([2, 26]); g.lineDashOffset = -state.time * 46;
  g.beginPath();
  state.route.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y));
  g.stroke(); g.setLineDash([]);
  g.restore();
}
function drawQuestBeacon() {
  if (!state.started) return;
  const t = questTarget(), pulse = 1 + Math.sin(state.time * 3.4) * 0.16;
  const grad = g.createLinearGradient(0, t.y - 330, 0, t.y);
  grad.addColorStop(0, "rgba(255,217,119,0)"); grad.addColorStop(1, "rgba(255,217,119,.5)");
  g.fillStyle = grad;
  g.beginPath(); g.moveTo(t.x - 26 * pulse, t.y); g.lineTo(t.x - 7, t.y - 330);
  g.lineTo(t.x + 7, t.y - 330); g.lineTo(t.x + 26 * pulse, t.y); g.closePath(); g.fill();
  g.strokeStyle = "#ffd977"; g.lineWidth = 4;
  g.beginPath(); g.ellipse(t.x, t.y, 52 * pulse, 19 * pulse, 0, 0, 7); g.stroke();
  g.fillStyle = "#ffd977"; g.font = "bold 44px Georgia"; g.textAlign = "center";
  g.fillText("★", t.x, t.y - 118 + Math.sin(state.time * 3.4) * 9);
}
function drawSkyAndWeather(camX, camY) {
  // Dawn / dusk / night tint from the day cycle.
  const d = state.dayT;
  let tint = null;
  if (d > 0.78 || d < 0.24) tint = "rgba(18,26,58,.42)";
  else if (d > 0.68) tint = "rgba(232,120,60,.20)";
  else if (d < 0.34) tint = "rgba(255,190,110,.13)";
  if (tint) { g.fillStyle = tint; g.fillRect(0, 0, W, H); }
  if (isNight()) {
    const rnd = seededRandom(7);
    g.fillStyle = "rgba(255,255,255,.85)";
    for (let i = 0; i < 110; i++) {
      const x = rnd() * W, y = rnd() * H * 0.55;
      if (Math.sin(state.time * 2 + i * 3.1) > -0.2) g.fillRect(x, y, 2.2, 2.2);
    }
    g.fillStyle = "#f4ecd2"; g.beginPath(); g.arc(W - 420, 92, 27, 0, 7); g.fill();
    g.fillStyle = "rgba(18,26,58,.9)"; g.beginPath(); g.arc(W - 408, 84, 24, 0, 7); g.fill();
  }
  // Drifting cloud shadows.
  g.fillStyle = "rgba(30,50,60,.13)";
  for (let i = 0; i < 6; i++) {
    const x = ((i * 430 + state.time * (state.weather === "breeze" ? 46 : 17)) % (W + 520)) - 260;
    const y = 70 + (i * 137) % 520;
    g.beginPath(); g.ellipse(x, y, 190, 52, 0, 0, 7); g.fill();
    g.beginPath(); g.ellipse(x + 90, y + 22, 130, 40, 0, 0, 7); g.fill();
  }
  if (state.weather === "rain") {
    g.strokeStyle = "rgba(190,225,245,.62)"; g.lineWidth = 2.2; g.lineCap = "round";
    const rnd = seededRandom(1234);
    g.beginPath();
    for (let i = 0; i < 240; i++) {
      const x = (rnd() * (W + 200) + state.time * 260) % (W + 200) - 100;
      const y = (rnd() * H + state.time * 880) % H;
      g.moveTo(x, y); g.lineTo(x - 7, y + 24);
    }
    g.stroke();
    g.fillStyle = "rgba(40,60,80,.16)"; g.fillRect(0, 0, W, H);
  }
  if (state.weather === "breeze") {
    g.strokeStyle = "rgba(255,255,255,.4)"; g.lineWidth = 2.6;
    for (let i = 0; i < 12; i++) {
      const x = ((i * 211 + state.time * 340) % (W + 240)) - 120;
      const y = 90 + (i * 89) % 560;
      g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 44, y - 9, x + 92, y); g.stroke();
    }
  }
  // Vignette.
  const vg = g.createRadialGradient(W/2, H/2, H * 0.52, W/2, H/2, H * 0.98);
  vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, "rgba(10,16,20,.34)");
  g.fillStyle = vg; g.fillRect(0, 0, W, H);
}
function hudSnapshot() {
  const p = state.player, q = quest(), t = questTarget();
  const hours = Math.floor(state.dayT * 24), mins = Math.floor((state.dayT * 24 - hours) * 60);
  let questText = q.text;
  if (q.kind === "collect") questText += "  (" + state.questProgress + "/" + q.need + ")";
  if (q.kind === "defeat") questText += "  (" + state.questProgress + "/" + q.need + " scattered)";
  return {
    quest: q, questIndex: state.questIndex, questText, target: t,
    targetDist: Math.hypot(t.x - p.x, t.y - p.y) / 9,
    targetBearing: Math.atan2(t.x - p.x, -(t.y - p.y)) * 180 / Math.PI,
    compassDeg: Math.atan2(Math.cos(p.angle), -Math.sin(p.angle)) * 180 / Math.PI,
    player: p, route: state.route, discovered: state.discovered,
    discoveredCount: state.discovered.size,
    hp: state.hp, stamina: state.stamina, coins: state.coins, crystals: state.crystals,
    chestsOpened: state.chestsOpened, mounted: !!state.mounted,
    speed: state.mounted ? Math.abs(state.mounted.speed) / 9 : 0,
    clock: String(hours).padStart(2, "0") + ":" + String(mins).padStart(2, "0"),
    night: isNight(),
    weatherLabel: { clear: "Clear skies ☀", breeze: "Fair breeze ⛵", rain: "Sea rain ☂" }[state.weather],
    prompt: state.prompt, banner: state.banner, toast: state.toast,
  };
}
// Staged views for screenshots and play-testing: ?shot=cover|map|night|spire
function applyShot(name) {
  const p = state.player;
  state.started = true;
  if (name === "cover") {
    Object.assign(p, { x: 980, y: 1620, angle: -0.42, faceX: 1 });
    state.mounted = state.carts[0];
    Object.assign(state.carts[0], { x: 980, y: 1620, angle: -0.42, speed: 240 });
    state.questIndex = 3; state.coins = 86; state.crystals = 5; state.chestsOpened = 2;
    state.dayT = 0.4; state.weather = "breeze";
    state.discovered = new Set(["harbor", "lighthouse", "windmill", "falls"]);
    
  } else if (name === "map") {
    Object.assign(p, { x: 1560, y: 1030, angle: 0.4 });
    state.questIndex = 5; state.coins = 164; state.crystals = 6; state.chestsOpened = 4;
    state.dayT = 0.46; state.showMap = true;
    state.discovered = new Set(["harbor","lighthouse","falls","windmill","thornwood","castle","frostgate"]);
  } else if (name === "night") {
    Object.assign(p, { x: 1490, y: 1060, angle: -0.9, faceX: 1 });
    state.questIndex = 4; state.coins = 132; state.crystals = 5; state.chestsOpened = 3;
    state.dayT = 0.86; state.weather = "rain";
    state.dialogue = state.npcs.find(n => n.id === "wren");
    state.discovered = new Set(["harbor","lighthouse","falls","windmill","thornwood"]);
  } else if (name === "spire") {
    Object.assign(p, { x: 2560, y: 990, angle: -0.65, faceX: 1, swing: 0.18 });
    state.questIndex = 6; state.coins = 248; state.crystals = 7; state.chestsOpened = 6;
    state.dayT = 0.7; state.weather = "clear";
    state.discovered = new Set(LANDMARKS.map(l => l.id).filter(id => id !== "oasis"));
    state.enemies[0].x = 2460; state.enemies[0].y = 1040;
    state.toast = { text: "The dawn-flame wakes the Crystal Spire ◆", t: 0 };
  } else if (name === "title") {
    state.started = false;
    Object.assign(p, { x: 900, y: 1620, angle: -0.4 });
    state.dayT = 0.42; state.weather = "breeze";
  }
  state.camera.x = p.x; state.camera.y = p.y - 40;
  state.camera.zoom = state.mounted ? 0.82 : 1;
  const t = questTarget();
  state.route = findRoute(p.x, p.y, t.x, t.y);
  updatePrompt();
}
const shot = new URLSearchParams(location.search).get("shot");
if (shot) { applyShot(shot); state.frozen = true; }
else { state.camera.x = 760; state.camera.y = 1660; state.route = findRoute(700, 1840, 660, 1780); }
window.SALTMERE = { state, interact, swingSword, startGame, applyShot, questTarget };
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  update(dt); render();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
