// People, the wind-cart, creatures, pickups and every HUD panel.
import { WORLD, LANDMARKS, ROADS } from "./world-data.js";
import { roundRect, shadow } from "./render-world.js";

export function drawCourier(g, p, t) {
  g.save(); g.translate(p.x, p.y);
  shadow(g, 20, 7);
  const bob = p.moving ? Math.abs(Math.sin(p.walkPhase)) * 4 : Math.sin(t * 2) * 1.2;
  const flip = p.faceX < 0 ? -1 : 1; g.scale(flip, 1); g.translate(0, -bob);
  // Legs and boots.
  const step = p.moving ? Math.sin(p.walkPhase) * 9 : 0;
  g.strokeStyle = "#4a3a5e"; g.lineWidth = 8; g.lineCap = "round";
  g.beginPath(); g.moveTo(-4, -18); g.lineTo(-4 + step, -2); g.stroke();
  g.beginPath(); g.moveTo(5, -18); g.lineTo(5 - step, -2); g.stroke();
  // Teal travel cloak with gold trim, satchel and lantern.
  g.fillStyle = "#1f7a72"; g.beginPath();
  g.moveTo(-14, -20); g.quadraticCurveTo(-19, -52, -9, -64); g.lineTo(11, -64);
  g.quadraticCurveTo(19, -50, 15, -20); g.quadraticCurveTo(0, -13, -14, -20); g.closePath(); g.fill();
  g.strokeStyle = "#e8c84e"; g.lineWidth = 3;
  g.beginPath(); g.moveTo(-13, -24); g.quadraticCurveTo(0, -17, 14, -24); g.stroke();
  g.fillStyle = "#8a5a33"; roundRect(g, -22, -44, 17, 20, 4); g.fill();
  g.fillStyle = "#c9a45c"; g.fillRect(-22, -44, 17, 6);
  g.strokeStyle = "#5a3d22"; g.lineWidth = 3;
  g.beginPath(); g.moveTo(12, -52); g.lineTo(24, -40); g.stroke();
  const lg = g.createRadialGradient(26, -32, 2, 26, -32, 30);
  lg.addColorStop(0, "rgba(255,220,130,.85)"); lg.addColorStop(1, "rgba(255,220,130,0)");
  g.fillStyle = lg; g.beginPath(); g.arc(26, -32, 30, 0, 7); g.fill();
  g.fillStyle = "#33414e"; roundRect(g, 20, -42, 12, 17, 3); g.fill();
  g.fillStyle = "#ffd977"; g.fillRect(23, -38, 6, 9);
  // Head, hood and scarf.
  g.fillStyle = "#f2c49b"; g.beginPath(); g.arc(1, -74, 12, 0, 7); g.fill();
  g.fillStyle = "#17635c"; g.beginPath(); g.arc(-1, -77, 14.5, Math.PI * 0.75, Math.PI * 2.05); g.lineTo(12, -66); g.lineTo(-12, -66); g.closePath(); g.fill();
  g.fillStyle = "#e4574d"; roundRect(g, -11, -66, 24, 8, 4); g.fill();
  g.fillStyle = "#22303c"; g.beginPath(); g.arc(6, -74, 1.9, 0, 7); g.fill();
  // Sword swing arc.
  if (p.swing > 0) {
    const a = -1.9 + (1 - p.swing / 0.28) * 2.6;
    g.strokeStyle = "rgba(220,240,255,.85)"; g.lineWidth = 7;
    g.beginPath(); g.arc(6, -48, 44, a - 0.7, a + 0.25); g.stroke();
    g.strokeStyle = "#dfe9f2"; g.lineWidth = 5;
    g.beginPath(); g.moveTo(6 + Math.cos(a) * 16, -48 + Math.sin(a) * 16);
    g.lineTo(6 + Math.cos(a) * 52, -48 + Math.sin(a) * 52); g.stroke();
  } else {
    g.strokeStyle = "#dfe9f2"; g.lineWidth = 4.5;
    g.beginPath(); g.moveTo(14, -44); g.lineTo(26, -24); g.stroke();
    g.strokeStyle = "#8a5a33"; g.beginPath(); g.moveTo(11, -48); g.lineTo(15, -42); g.stroke();
  }
  g.restore();
}
export function drawWindCart(g, cart, t, occupied) {
  g.save(); g.translate(cart.x, cart.y); g.rotate(cart.angle);
  shadow(g, 58, 17);
  // Wheels with spokes.
  for (const [wx, wy] of [[-30,-24],[30,-24],[-30,24],[30,24]]) {
    g.fillStyle = "#5a3d22"; g.beginPath(); g.arc(wx, wy, 13, 0, 7); g.fill();
    g.fillStyle = "#c9a45c"; g.beginPath(); g.arc(wx, wy, 5, 0, 7); g.fill();
    g.strokeStyle = "#e8d8b0"; g.lineWidth = 2.6;
    for (let i = 0; i < 3; i++) { const a = cart.wheel + i * Math.PI / 3;
      g.beginPath(); g.moveTo(wx - Math.cos(a)*11, wy - Math.sin(a)*11);
      g.lineTo(wx + Math.cos(a)*11, wy + Math.sin(a)*11); g.stroke(); }
  }
  // Hull, bench, cargo crates and barrels.
  g.fillStyle = "#8a5a33"; roundRect(g, -48, -26, 96, 52, 14); g.fill();
  g.fillStyle = "#a06a3d"; roundRect(g, -42, -20, 84, 40, 10); g.fill();
  g.strokeStyle = "#6b4423"; g.lineWidth = 3;
  for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(i*18, -20); g.lineTo(i*18, 20); g.stroke(); }
  g.fillStyle = "#b8772d"; g.fillRect(-44, -18, 24, 24);
  g.strokeStyle = "#7a4a1d"; g.strokeRect(-44, -18, 24, 24);
  g.beginPath(); g.moveTo(-44,-18); g.lineTo(-20,6); g.moveTo(-20,-18); g.lineTo(-44,6); g.stroke();
  g.fillStyle = "#7a9a3d"; g.beginPath(); g.arc(-32, 14, 10, 0, 7); g.fill();
  // Mast and the great striped sail that gives the cart its name.
  g.strokeStyle = "#5a3d22"; g.lineWidth = 6;
  g.beginPath(); g.moveTo(6, 0); g.lineTo(6, -86); g.stroke();
  const billow = Math.sin(t * 2.6 + cart.x) * 7 + (occupied ? 10 : 0);
  for (let i = 0; i < 4; i++) {
    g.fillStyle = i % 2 ? "#f6ecd4" : "#d95f4b";
    g.beginPath(); g.moveTo(6, -86 + i * 17);
    g.quadraticCurveTo(-34 - billow, -78 + i * 17, -40 - billow, -60 + i * 15);
    g.lineTo(6, -69 + i * 17); g.closePath(); g.fill();
  }
  g.fillStyle = "#33414e"; g.beginPath(); g.moveTo(6,-86); g.lineTo(34,-79); g.lineTo(6,-70); g.closePath(); g.fill();
  g.restore();
  if (occupied) { /* rider drawn by caller at cart position */ }
}
export function drawNpc(g, npc, t, isQuestGiver, showPlate = true) {
  g.save(); g.translate(npc.x, npc.y); shadow(g, 17, 6);
  const bob = Math.abs(Math.sin(t * 3 + npc.x)) * (npc.moving ? 3.4 : 0.8);
  g.translate(0, -bob);
  g.fillStyle = npc.color; g.beginPath();
  g.moveTo(-12, -16); g.quadraticCurveTo(-15, -46, -7, -56); g.lineTo(9, -56);
  g.quadraticCurveTo(15, -44, 12, -16); g.quadraticCurveTo(0, -10, -12, -16); g.closePath(); g.fill();
  g.fillStyle = "rgba(255,255,255,.22)"; g.fillRect(-3, -54, 6, 36);
  g.fillStyle = "#f2c49b"; g.beginPath(); g.arc(0, -66, 11, 0, 7); g.fill();
  g.fillStyle = "#5a4632"; g.beginPath(); g.arc(0, -70, 11.5, Math.PI, 0); g.fill();
  g.fillStyle = "#22303c";
  g.beginPath(); g.arc(-4, -65, 1.7, 0, 7); g.arc(4, -65, 1.7, 0, 7); g.fill();
  g.restore();
  if (!showPlate && !isQuestGiver) return;
  // Name plate, with a gold ! for the person the quest needs.
  g.save(); g.translate(npc.x, npc.y - 96 - bob);
  g.font = "bold 15px Georgia"; const label = npc.name + " · " + npc.role;
  const w = g.measureText(label).width + 22;
  g.fillStyle = "rgba(24,32,38,.72)"; roundRect(g, -w/2, -14, w, 27, 13); g.fill();
  g.fillStyle = "#f6ecd4"; g.textAlign = "center"; g.fillText(label, 0, 5);
  if (isQuestGiver) {
    const bounce = Math.sin(t * 5) * 4;
    g.fillStyle = "#e8c84e"; g.beginPath(); g.arc(w/2 + 4, -22 + bounce, 13, 0, 7); g.fill();
    g.strokeStyle = "#8a6a2d"; g.lineWidth = 2.4; g.stroke();
    g.fillStyle = "#4a3410"; g.font = "bold 19px Georgia"; g.fillText("!", w/2 + 4, -15 + bounce);
  }
  g.restore();
}
export function drawBriarSprite(g, e, t) {
  g.save(); g.translate(e.x, e.y); shadow(g, 20, 7);
  const squash = 1 + Math.sin(t * 7 + e.phase) * 0.09;
  g.scale(1, squash);
  g.fillStyle = e.flash > 0 ? "#f2f2f2" : "#3d5a2e";
  g.beginPath(); g.arc(0, -24, 24, 0, 7); g.fill();
  g.strokeStyle = e.flash > 0 ? "#ffffff" : "#2c4423"; g.lineWidth = 5; g.lineCap = "round";
  for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2 + Math.sin(t*3+e.phase)*0.14;
    g.beginPath(); g.moveTo(Math.cos(a)*17, -24 + Math.sin(a)*17);
    g.lineTo(Math.cos(a)*34, -24 + Math.sin(a)*34); g.stroke(); }
  g.fillStyle = "#e4574d";
  g.beginPath(); g.arc(-8, -28, 4.4, 0, 7); g.arc(8, -28, 4.4, 0, 7); g.fill();
  g.fillStyle = "#fff";
  g.beginPath(); g.moveTo(-7,-13); g.lineTo(-3,-6); g.lineTo(1,-13); g.lineTo(5,-6); g.lineTo(8,-13); g.closePath(); g.fill();
  g.restore();
  if (e.hp < e.maxHp) {
    g.fillStyle = "rgba(24,32,38,.7)"; roundRect(g, e.x - 24, e.y - 66, 48, 8, 4); g.fill();
    g.fillStyle = "#e4574d"; roundRect(g, e.x - 22, e.y - 64, 44 * e.hp / e.maxHp, 4, 2); g.fill();
  }
}
export function drawPickup(g, kind, x, y, t) {
  g.save(); g.translate(x, y + Math.sin(t * 2.6 + x * 0.01) * 4);
  if (kind === "crystal") {
    const glow = g.createRadialGradient(0,-16,2,0,-16,42);
    glow.addColorStop(0,"rgba(140,230,255,.75)"); glow.addColorStop(1,"rgba(140,230,255,0)");
    g.fillStyle = glow; g.beginPath(); g.arc(0,-16,42,0,7); g.fill();
    g.fillStyle = "#6fd4ee"; g.beginPath();
    g.moveTo(0,-44); g.lineTo(15,-14); g.lineTo(6,4); g.lineTo(-7,4); g.lineTo(-15,-14); g.closePath(); g.fill();
    g.fillStyle = "rgba(255,255,255,.75)"; g.beginPath();
    g.moveTo(0,-44); g.lineTo(6,-14); g.lineTo(-4,-14); g.closePath(); g.fill();
  } else if (kind === "coin") {
    const squish = Math.abs(Math.cos(t * 3.4 + x * 0.02));
    g.scale(Math.max(0.24, squish), 1);
    g.fillStyle = "#e8c84e"; g.beginPath(); g.arc(0,-16,13,0,7); g.fill();
    g.strokeStyle = "#a87f24"; g.lineWidth = 3; g.stroke();
    g.fillStyle = "#a87f24"; g.font = "bold 15px Georgia"; g.textAlign = "center"; g.fillText("☉", 0, -10);
  } else if (kind === "chest") {
    shadow(g, 30, 9);
    g.fillStyle = "#7a4a2d"; roundRect(g, -28, -34, 56, 36, 6); g.fill();
    g.fillStyle = "#96603a"; g.beginPath(); g.arc(0, -34, 28, Math.PI, 0); g.fill();
    g.strokeStyle = "#c9a45c"; g.lineWidth = 5;
    g.beginPath(); g.moveTo(-16,-58); g.lineTo(-16,0); g.moveTo(16,-58); g.lineTo(16,0); g.stroke();
    g.fillStyle = "#e8c84e"; roundRect(g, -8, -36, 16, 18, 4); g.fill();
    g.fillStyle = "#5a4310"; g.beginPath(); g.arc(0,-28,4,0,7); g.fill();
  } else if (kind === "heart") {
    g.fillStyle = "#e4574d"; g.beginPath();
    g.moveTo(0, 2); g.bezierCurveTo(-22,-16,-12,-34,0,-24); g.bezierCurveTo(12,-34,22,-16,0,2); g.fill();
  }
  g.restore();
}
export function drawAnimal(g, a, t) {
  g.save(); g.translate(a.x, a.y); g.scale(a.face, 1);
  if (a.kind === "deer") {
    shadow(g, 24, 7);
    g.strokeStyle = "#8a6a42"; g.lineWidth = 5; g.lineCap = "round";
    const step = Math.sin(t * 6 + a.phase) * 7;
    for (const [lx, ph] of [[-13,0],[13,Math.PI],[-9,Math.PI],[9,0]]) {
      g.beginPath(); g.moveTo(lx, -20); g.lineTo(lx + Math.sin(t*6+a.phase+ph)*6, 0); g.stroke(); }
    g.fillStyle = "#b07a4a"; g.beginPath(); g.ellipse(0, -30, 27, 16, 0, 0, 7); g.fill();
    g.fillStyle = "#f2e3c2"; [[-12,-36],[2,-28],[13,-38]].forEach(([cx,cy]) => { g.beginPath(); g.arc(cx,cy,3.4,0,7); g.fill(); });
    g.strokeStyle = "#b07a4a"; g.lineWidth = 10;
    g.beginPath(); g.moveTo(20,-38); g.lineTo(32,-56); g.stroke();
    g.fillStyle = "#c08a54"; g.beginPath(); g.ellipse(37,-58,11,8,0.4,0,7); g.fill();
    g.strokeStyle = "#7a5c33"; g.lineWidth = 3.4;
    g.beginPath(); g.moveTo(32,-64); g.lineTo(26,-84); g.moveTo(28,-74); g.lineTo(18,-80);
    g.moveTo(38,-66); g.lineTo(38,-88); g.moveTo(38,-78); g.lineTo(48,-84); g.stroke();
    g.fillStyle = "#22303c"; g.beginPath(); g.arc(41,-60,2,0,7); g.fill();
  } else if (a.kind === "fox") {
    shadow(g, 18, 6);
    g.fillStyle = "#d97a35"; g.beginPath(); g.ellipse(0,-16,20,11,0,0,7); g.fill();
    g.beginPath(); g.arc(20,-24,9,0,7); g.fill();
    g.beginPath(); g.moveTo(14,-30); g.lineTo(16,-42); g.lineTo(22,-31); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(22,-31); g.lineTo(27,-42); g.lineTo(29,-29); g.closePath(); g.fill();
    g.strokeStyle = "#d97a35"; g.lineWidth = 11; g.lineCap = "round";
    g.beginPath(); g.moveTo(-18,-18); g.quadraticCurveTo(-34,-26,-38,-12); g.stroke();
    g.strokeStyle = "#f6ecd4"; g.lineWidth = 8;
    g.beginPath(); g.moveTo(-34,-16); g.lineTo(-38,-12); g.stroke();
  } else { // bird, drawn in the sky layer
    const flap = Math.sin(t * 11 + a.phase) * 9;
    g.strokeStyle = "rgba(34,48,60,.85)"; g.lineWidth = 3.4; g.lineCap = "round";
    g.beginPath(); g.moveTo(-15, flap * 0.4); g.quadraticCurveTo(-6, -5 - flap, 0, 0);
    g.quadraticCurveTo(6, -5 - flap, 15, flap * 0.4); g.stroke();
  }
  g.restore();
}
// ---- HUD -----------------------------------------------------------------
function panel(g, x, y, w, h, alpha = 0.82) {
  g.fillStyle = `rgba(22,30,36,${alpha})`; roundRect(g, x, y, w, h, 14); g.fill();
  g.strokeStyle = "rgba(201,164,92,.85)"; g.lineWidth = 2; g.stroke();
}
export function drawHud(g, s, W, H) {
  const q = s.quest;
  // Quest card, top-left.
  panel(g, 16, 14, 372, 104);
  g.textAlign = "left";
  g.fillStyle = "#ffd977"; g.font = "bold 15px Georgia";
  g.fillText("✦ QUEST " + Math.min(s.questIndex + 1, 7) + " / 7 · " + q.giver.toUpperCase(), 32, 40);
  g.fillStyle = "#f6ecd4"; g.font = "bold 24px Georgia"; g.fillText(q.title, 32, 70);
  g.font = "16.5px Georgia"; g.fillStyle = "#d8e4ea";
  wrapText(g, s.questText, 32, 94, 344, 20, 1);
  // Compass ribbon, top-center.
  panel(g, W/2 - 170, 14, 340, 42);
  g.font = "bold 17px Georgia"; g.textAlign = "center";
  const dirs = [["W",-90],["NW",-45],["N",0],["NE",45],["E",90],["SE",135],["S",180]];
  for (const [label, deg] of dirs) {
    let rel = ((deg - s.compassDeg + 540) % 360) - 180;
    if (Math.abs(rel) > 58) continue;
    g.fillStyle = label === "N" ? "#e4574d" : "#d8e4ea";
    g.fillText(label, W/2 + rel * 1.9, 41);
  }
  // Quest marker on the compass.
  let rel = ((s.targetBearing - s.compassDeg + 540) % 360) - 180;
  rel = Math.max(-82, Math.min(82, rel));
  g.fillStyle = "#ffd977"; g.beginPath();
  g.moveTo(W/2 + rel * 1.9, 20); g.lineTo(W/2 + rel * 1.9 - 7, 32); g.lineTo(W/2 + rel * 1.9 + 7, 32);
  g.closePath(); g.fill();
  g.fillStyle = "#f6ecd4"; g.font = "bold 14px Georgia";
  g.fillText(Math.round(s.targetDist) + " m to ★", W/2 + 118, 41);
  drawMinimap(g, s, W);
  // Vitals, bottom-left.
  panel(g, 16, H - 96, 330, 82);
  for (let i = 0; i < 5; i++) {
    g.fillStyle = i < Math.ceil(s.hp) ? "#e4574d" : "rgba(255,255,255,.22)";
    heartPath(g, 44 + i * 34, H - 62, 13); g.fill();
  }
  g.fillStyle = "rgba(255,255,255,.2)"; roundRect(g, 32, H - 40, 190, 12, 6); g.fill();
  g.fillStyle = "#7cc76a"; roundRect(g, 32, H - 40, 190 * s.stamina, 12, 6); g.fill();
  g.fillStyle = "#f6ecd4"; g.font = "bold 15.5px Georgia"; g.textAlign = "left";
  g.fillText("☉ " + s.coins + "  ◆ " + s.crystals + "  ▣ " + s.chestsOpened + "/8", 226, H - 58);
  g.font = "13px Georgia"; g.fillStyle = "#b9c9d2";
  g.fillText(s.mounted ? "Wind-cart " + Math.round(s.speed) + " km/h" : "On foot · Shift sprint", 226, H - 34);
  // Clock, weather and controls, bottom-right.
  panel(g, W - 346, H - 96, 330, 82);
  g.fillStyle = "#ffd977"; g.font = "bold 19px Georgia"; g.textAlign = "left";
  g.fillText((s.night ? "☾ " : "☉ ") + s.clock + "  ·  " + s.weatherLabel, W - 326, H - 62);
  g.fillStyle = "#d8e4ea"; g.font = "15px Georgia";
  g.fillText("WASD move · Mouse aim · Click swing", W - 326, H - 38);
  g.fillText("E talk / ride · M map · H help · P pause", W - 326, H - 20);
  // Interaction prompt.
  if (s.prompt) {
    g.font = "bold 19px Georgia";
    const w = g.measureText(s.prompt).width + 44;
    panel(g, W/2 - w/2, H - 150, w, 44, 0.9);
    g.fillStyle = "#ffd977"; g.textAlign = "center"; g.fillText(s.prompt, W/2, H - 121);
  }
  // Landmark discovery banner.
  if (s.banner) {
    const a = Math.min(1, s.banner.t / 0.4, (3.4 - s.banner.t) / 0.6);
    g.globalAlpha = Math.max(0, a);
    panel(g, W/2 - 280, 132, 560, 74, 0.85);
    g.fillStyle = "#ffd977"; g.font = "bold 15px Georgia"; g.textAlign = "center";
    g.fillText("✦ LANDMARK DISCOVERED " + s.discoveredCount + " / 11 ✦", W/2, 158);
    g.fillStyle = "#f6ecd4"; g.font = "bold 29px Georgia"; g.fillText(s.banner.name, W/2, 192);
    g.globalAlpha = 1;
  }
  if (s.toast) {
    g.font = "bold 19px Georgia";
    const w = g.measureText(s.toast.text).width + 48;
    panel(g, W/2 - w/2, 216, w, 46, 0.92);
    g.fillStyle = "#ffe9a0"; g.textAlign = "center"; g.fillText(s.toast.text, W/2, 246);
  }
}
function heartPath(g, x, y, r) {
  g.beginPath(); g.moveTo(x, y + r * 0.9);
  g.bezierCurveTo(x - r * 1.5, y - r * 0.4, x - r * 0.7, y - r * 1.4, x, y - r * 0.55);
  g.bezierCurveTo(x + r * 0.7, y - r * 1.4, x + r * 1.5, y - r * 0.4, x, y + r * 0.9);
}
export function wrapText(g, text, x, y, maxW, lineH, maxLines = 3) {
  const words = text.split(" "); let line = "", lines = 0;
  for (const word of words) {
    if (g.measureText(line + word).width > maxW && line) {
      g.fillText(line.trim(), x, y + lines * lineH); lines++; line = "";
      if (lines >= maxLines) return lines;
    }
    line += word + " ";
  }
  if (line && lines < maxLines) g.fillText(line.trim(), x, y + lines * lineH);
  return lines + 1;
}
export function drawMinimap(g, s, W) {
  const mw = 300, mh = 216, x0 = W - mw - 16, y0 = 14;
  panel(g, x0 - 6, y0 - 6, mw + 12, mh + 40);
  g.save(); roundRect(g, x0, y0, mw, mh, 10); g.clip();
  paintMapBase(g, x0, y0, mw, mh, s);
  // Route polyline in gold dashes.
  if (s.route && s.route.length > 1) {
    g.strokeStyle = "#ffd977"; g.lineWidth = 3.4; g.setLineDash([7, 6]);
    g.beginPath();
    s.route.forEach(([rx, ry], i) => {
      const px = x0 + rx / WORLD.w * mw, py = y0 + ry / WORLD.h * mh;
      i ? g.lineTo(px, py) : g.moveTo(px, py);
    });
    g.stroke(); g.setLineDash([]);
  }
  for (const l of LANDMARKS) {
    const px = x0 + l.x / WORLD.w * mw, py = y0 + l.y / WORLD.h * mh;
    g.fillStyle = s.discovered.has(l.id) ? "#ffd977" : "rgba(246,236,212,.55)";
    g.beginPath(); g.arc(px, py, 4.4, 0, 7); g.fill();
    g.strokeStyle = "rgba(24,32,38,.8)"; g.lineWidth = 1.6; g.stroke();
  }
  // Target star and player arrow.
  const tx = x0 + s.target.x / WORLD.w * mw, ty = y0 + s.target.y / WORLD.h * mh;
  g.fillStyle = "#e4574d"; star(g, tx, ty, 10, 4.6); g.fill();
  g.strokeStyle = "#fff"; g.lineWidth = 1.6; g.stroke();
  const px = x0 + s.player.x / WORLD.w * mw, py = y0 + s.player.y / WORLD.h * mh;
  g.save(); g.translate(px, py); g.rotate(s.player.angle + Math.PI / 2);
  g.fillStyle = "#ffffff"; g.beginPath();
  g.moveTo(0, -10); g.lineTo(6.5, 7); g.lineTo(0, 3.4); g.lineTo(-6.5, 7); g.closePath(); g.fill();
  g.strokeStyle = "#1f7a72"; g.lineWidth = 2; g.stroke(); g.restore();
  g.restore();
  g.fillStyle = "#f6ecd4"; g.font = "bold 15px Georgia"; g.textAlign = "left";
  g.fillText("✦ SALTMERE VALE", x0 + 2, y0 + mh + 26);
  g.textAlign = "right"; g.fillStyle = "#ffd977";
  g.fillText("★ " + s.target.name, x0 + mw - 2, y0 + mh + 26);
}
function paintMapBase(g, x0, y0, mw, mh, s) {
  const sx = mw / WORLD.w, sy = mh / WORLD.h;
  g.fillStyle = "#74b354"; g.fillRect(x0, y0, mw, mh);
  g.fillStyle = "#e3b96e"; g.beginPath();
  g.ellipse(x0 + 3120*sx, y0 + 1900*sy, 760*sx, 820*sy, 0, 0, 7); g.fill();
  g.fillStyle = "#93c25e"; g.beginPath();
  g.ellipse(x0 + 1180*sx, y0 + 1500*sy, 620*sx, 620*sy, 0, 0, 7); g.fill();
  g.fillStyle = "#527f42"; g.beginPath();
  g.ellipse(x0 + 1560*sx, y0 + 940*sy, 560*sx, 450*sy, 0, 0, 7); g.fill();
  g.fillStyle = "#3d97bd"; g.beginPath(); g.moveTo(x0, y0);
  for (let yy = 0; yy <= WORLD.h; yy += 200) g.lineTo(x0 + (300 + Math.sin(yy/420)*70) * sx, y0 + yy * sy);
  g.lineTo(x0, y0 + mh); g.closePath(); g.fill();
  g.fillStyle = "#eef3f6"; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x0 + mw, y0);
  for (let xx = WORLD.w; xx >= 0; xx -= 300) g.lineTo(x0 + xx * sx, y0 + (470 - Math.sin(xx/700)*60) * sy);
  g.closePath(); g.fill();
  g.strokeStyle = "#57b3d4"; g.lineWidth = Math.max(2, 34 * sx); g.lineCap = "round";
  g.beginPath(); [[980,620],[860,1000],[740,1400],[680,1740]].forEach(([rx,ry],i) =>
    i ? g.lineTo(x0+rx*sx, y0+ry*sy) : g.moveTo(x0+rx*sx, y0+ry*sy)); g.stroke();
  g.strokeStyle = "#dec491"; g.lineWidth = Math.max(1.6, 22 * sx);
  for (const road of ROADS) { g.beginPath();
    road.forEach(([rx,ry],i) => i ? g.lineTo(x0+rx*sx, y0+ry*sy) : g.moveTo(x0+rx*sx, y0+ry*sy)); g.stroke(); }
}
function star(g, x, y, r, ir) {
  g.beginPath();
  for (let i = 0; i < 10; i++) { const a = -Math.PI/2 + i * Math.PI/5, rr = i % 2 ? ir : r;
    const px = x + Math.cos(a)*rr, py = y + Math.sin(a)*rr;
    i ? g.lineTo(px, py) : g.moveTo(px, py); }
  g.closePath();
}
export function drawFullMap(g, s, W, H) {
  g.fillStyle = "rgba(14,20,26,.78)"; g.fillRect(0, 0, W, H);
  const mw = 980, mh = 600, x0 = (W - mw) / 2, y0 = 78;
  panel(g, x0 - 14, y0 - 52, mw + 28, mh + 96, 0.96);
  g.fillStyle = "#f6ecd4"; g.font = "bold 34px Georgia"; g.textAlign = "center";
  g.fillText("✦  The Vale of Saltmere", W/2, y0 - 14);
  g.save(); roundRect(g, x0, y0, mw, mh, 12); g.clip();
  paintMapBase(g, x0, y0, mw, mh, s);
  if (s.route) {
    g.strokeStyle = "#b84a3d"; g.lineWidth = 4.4; g.setLineDash([11, 8]);
    g.beginPath();
    s.route.forEach(([rx, ry], i) => { const px = x0 + rx/WORLD.w*mw, py = y0 + ry/WORLD.h*mh;
      i ? g.lineTo(px, py) : g.moveTo(px, py); });
    g.stroke(); g.setLineDash([]);
  }
  g.restore();
  for (const l of LANDMARKS) {
    const px = x0 + l.x/WORLD.w*mw, py = y0 + l.y/WORLD.h*mh;
    g.fillStyle = s.discovered.has(l.id) ? "#ffd977" : "#f6ecd4";
    g.beginPath(); g.arc(px, py, 7, 0, 7); g.fill();
    g.strokeStyle = "#33414e"; g.lineWidth = 2.4; g.stroke();
    g.font = "bold 17px Georgia"; g.textAlign = "center";
    g.lineWidth = 4; g.strokeStyle = "rgba(24,32,38,.85)";
    g.strokeText(l.icon + " " + l.name, px, py - 14);
    g.fillStyle = "#ffffff"; g.fillText(l.icon + " " + l.name, px, py - 14);
  }
  const tx = x0 + s.target.x/WORLD.w*mw, ty = y0 + s.target.y/WORLD.h*mh;
  g.fillStyle = "#e4574d"; star(g, tx, ty, 17, 7.6); g.fill();
  g.strokeStyle = "#fff"; g.lineWidth = 2.4; g.stroke();
  const px = x0 + s.player.x/WORLD.w*mw, py = y0 + s.player.y/WORLD.h*mh;
  g.save(); g.translate(px, py); g.rotate(s.player.angle + Math.PI/2);
  g.fillStyle = "#fff"; g.beginPath();
  g.moveTo(0,-15); g.lineTo(10,10); g.lineTo(0,5); g.lineTo(-10,10); g.closePath(); g.fill();
  g.strokeStyle = "#1f7a72"; g.lineWidth = 2.6; g.stroke(); g.restore();
  g.fillStyle = "#d8e4ea"; g.font = "17px Georgia"; g.textAlign = "center";
  g.fillText("★ quest target   - - - suggested route   ◆ discovered " + s.discoveredCount + "/11   ·   M or Esc to close",
    W/2, y0 + mh + 34);
}
export function drawDialogue(g, s, W, H) {
  const d = s.dialogue; if (!d) return;
  panel(g, W/2 - 430, H - 236, 860, 118, 0.94);
  g.fillStyle = d.color; g.beginPath(); g.arc(W/2 - 372, H - 177, 34, 0, 7); g.fill();
  g.fillStyle = "#f2c49b"; g.beginPath(); g.arc(W/2 - 372, H - 186, 17, 0, 7); g.fill();
  g.fillStyle = "#5a4632"; g.beginPath(); g.arc(W/2 - 372, H - 192, 17.5, Math.PI, 0); g.fill();
  g.textAlign = "left";
  g.fillStyle = "#ffd977"; g.font = "bold 21px Georgia";
  g.fillText(d.name + " · " + d.role, W/2 - 322, H - 204);
  g.fillStyle = "#f6ecd4"; g.font = "20px Georgia";
  wrapText(g, "“" + d.line + "”", W/2 - 322, H - 172, 700, 26, 2);
  g.fillStyle = "#b9c9d2"; g.font = "15px Georgia";
  g.fillText("E / click to continue", W/2 - 322, H - 132);
}
export function drawTitle(g, s, W, H, t) {
  const grad = g.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, "rgba(16,32,48,.25)"); grad.addColorStop(0.62, "rgba(16,32,48,.08)");
  grad.addColorStop(1, "rgba(10,18,24,.72)");
  g.fillStyle = grad; g.fillRect(0, 0, W, H);
  g.textAlign = "center";
  g.fillStyle = "#ffd977"; g.font = "bold 21px Georgia";
  g.fillText("✦  A COURIER'S OPEN WORLD  ✦", W/2, 118);
  g.font = "bold 104px Georgia";
  g.lineWidth = 10; g.strokeStyle = "rgba(24,32,38,.85)";
  g.strokeText("Saltmere Vale", W/2, 222);
  g.fillStyle = "#f6ecd4"; g.fillText("Saltmere Vale", W/2, 222);
  g.font = "italic 25px Georgia"; g.fillStyle = "#ffe9a0";
  g.fillText("Cross the vale on foot or by wind-cart. Light the Crystal Spire before the dark does.", W/2, 268);
  const features = ["🗺 11 landmarks", "★ 7 quests", "⛵ wind-carts", "☾ day & night", "☂ weather", "♜ briar sprites"];
  g.font = "bold 18px Georgia";
  const totalW = features.reduce((a, f) => a + g.measureText(f).width + 42, -42);
  let fx = W/2 - totalW/2;
  for (const f of features) {
    const w = g.measureText(f).width + 30;
    panel(g, fx, 300, w, 42, 0.8);
    g.fillStyle = "#f6ecd4"; g.fillText(f, fx + w/2, 328);
    fx += w + 42;
  }
  const pulse = 1 + Math.sin(t * 3.2) * 0.03;
  g.save(); g.translate(W/2, H - 128); g.scale(pulse, pulse);
  g.fillStyle = "#b84a3d"; roundRect(g, -190, -34, 380, 68, 34); g.fill();
  g.strokeStyle = "#ffd977"; g.lineWidth = 3; g.stroke();
  g.fillStyle = "#ffffff"; g.font = "bold 27px Georgia";
  g.fillText("▶  Begin the journey", 0, 9);
  g.restore();
  g.fillStyle = "#d8e4ea"; g.font = "17px Georgia";
  g.fillText("WASD / arrows move · Shift sprint · E talk & ride · Click swing sword · M map · H help", W/2, H - 58);
}
export function drawHelp(g, W, H) {
  g.fillStyle = "rgba(14,20,26,.8)"; g.fillRect(0, 0, W, H);
  panel(g, W/2 - 380, 92, 760, 536, 0.97);
  g.textAlign = "center"; g.fillStyle = "#f6ecd4"; g.font = "bold 36px Georgia";
  g.fillText("How to wander the Vale", W/2, 152);
  const rows = [
    ["W A S D / ←↑↓→", "Walk the world (the camera follows)"],
    ["Shift", "Sprint — watch the green stamina bar"],
    ["Mouse + Click / Space", "Aim and swing your sword at briar sprites"],
    ["E", "Talk to people · board or leave a wind-cart · open chests"],
    ["M", "Full map with landmarks and the suggested route"],
    ["H / P", "This help · pause"],
    ["Goal", "Follow the gold route through 7 quests and light the Spire"],
    ["Explore", "11 landmarks, 40 suncoins, 8 chests, deer, foxes, rain and night"],
  ];
  g.textAlign = "left"; let y = 206;
  for (const [key, what] of rows) {
    g.fillStyle = "#ffd977"; g.font = "bold 19px Georgia"; g.fillText(key, W/2 - 330, y);
    g.fillStyle = "#e8eef2"; g.font = "19px Georgia"; g.fillText(what, W/2 - 96, y);
    y += 46;
  }
  g.textAlign = "center"; g.fillStyle = "#b9c9d2"; g.font = "16px Georgia";
  g.fillText("H or Esc to return to the road", W/2, y + 8);
}
export function drawVictory(g, s, W, H) {
  g.fillStyle = "rgba(20,26,40,.62)"; g.fillRect(0, 0, W, H);
  panel(g, W/2 - 360, 150, 720, 380, 0.96);
  g.textAlign = "center";
  g.fillStyle = "#ffd977"; g.font = "bold 20px Georgia";
  g.fillText("✦ THE DAWN-FLAME BURNS ✦", W/2, 214);
  g.fillStyle = "#f6ecd4"; g.font = "bold 52px Georgia";
  g.fillText("Keeper of the Vale", W/2, 276);
  g.font = "21px Georgia"; g.fillStyle = "#d8e4ea";
  wrapText(g, "The Crystal Spire catches the morning and throws it back over harbor, forest and dune. " +
    "Every road in Saltmere is lit — and every road is still yours to wander.",
    W/2 - 300, 322, 600, 29, 3);
  g.font = "bold 22px Georgia"; g.fillStyle = "#ffe9a0";
  g.fillText("☉ " + s.coins + " suncoins · ◆ " + s.crystals + " crystals · ⚿ " + s.chestsOpened +
    "/8 chests · ✦ " + s.discoveredCount + "/11 landmarks", W/2, 448);
  g.fillStyle = "#b84a3d"; roundRect(g, W/2 - 170, 470, 340, 52, 26); g.fill();
  g.strokeStyle = "#ffd977"; g.lineWidth = 2.6; g.stroke();
  g.fillStyle = "#fff"; g.font = "bold 21px Georgia";
  g.fillText("Keep exploring  (E)", W/2, 504);
}
