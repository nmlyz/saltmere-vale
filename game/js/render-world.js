// Terrain painting and landmark architecture for Saltmere Vale.
import { WORLD, LANDMARKS, ROADS, biomeAt, seededRandom } from "./world-data.js";

const BIOME_COLORS = {
  sea: ["#2e7fa8", "#3d97bd"], shore: ["#e8d29a", "#dfc584"], meadow: ["#93c25e", "#8ab958"],
  grass: ["#74b354", "#6cab4e"], forest: ["#527f42", "#4a783c"], snow: ["#eef3f6", "#dde7ee"],
  desert: ["#e3b96e", "#d6a856"],
};
export function paintTerrain() {
  const c = document.createElement("canvas"); c.width = WORLD.w; c.height = WORLD.h;
  const g = c.getContext("2d"), rnd = seededRandom(777);
  const tile = 44;
  for (let y = 0; y < WORLD.h; y += tile) for (let x = 0; x < WORLD.w; x += tile) {
    const b = biomeAt(x + tile / 2, y + tile / 2), cols = BIOME_COLORS[b];
    g.fillStyle = cols[(x / tile + y / tile) % 2]; g.fillRect(x, y, tile, tile);
  }
  // Soft biome mottling so borders melt instead of stepping.
  for (let i = 0; i < 1500; i++) {
    const x = rnd() * WORLD.w, y = rnd() * WORLD.h, b = biomeAt(x, y);
    g.fillStyle = BIOME_COLORS[b][rnd() > 0.5 ? 0 : 1]; g.globalAlpha = 0.35;
    g.beginPath(); g.ellipse(x, y, 40 + rnd() * 130, 26 + rnd() * 70, rnd() * 3, 0, 7); g.fill();
  }
  g.globalAlpha = 1;
  paintRiverAndLake(g); paintRoads(g); paintFieldsAndPlazas(g, rnd);
  return c;
}
function paintRiverAndLake(g) {
  g.lineCap = "round"; g.lineJoin = "round";
  const river = [[980,620],[900,820],[840,1060],[780,1320],[720,1560],[680,1740]];
  for (const [w, col] of [[64,"#c9b078"],[48,"#3d97bd"],[30,"#57b3d4"]]) {
    g.strokeStyle = col; g.lineWidth = w; g.beginPath();
    river.forEach(([x,y],i) => i ? g.lineTo(x,y) : g.moveTo(x,y)); g.stroke();
  }
  g.fillStyle = "#57b3d4";
  g.beginPath(); g.ellipse(3120, 2220, 190, 110, 0, 0, 7); g.fill();
  g.fillStyle = "#7cc7e0"; g.beginPath(); g.ellipse(3080, 2190, 120, 62, 0, 0, 7); g.fill();
  // Sea foam scallops along the west shore.
  g.strokeStyle = "rgba(255,255,255,.75)"; g.lineWidth = 5;
  for (let y = 60; y < WORLD.h; y += 74) {
    const x = 300 + Math.sin(y / 420) * 70;
    g.beginPath(); g.arc(x + 8, y, 26, -1.1, 1.1); g.stroke();
  }
}
function paintRoads(g) {
  g.lineCap = "round"; g.lineJoin = "round";
  for (const [w, col] of [[40,"#a98a58"],[30,"#cdb07c"],[20,"#dec491"]]) {
    g.strokeStyle = col; g.lineWidth = w;
    for (const road of ROADS) { g.beginPath(); road.forEach(([x,y],i) => i ? g.lineTo(x,y) : g.moveTo(x,y)); g.stroke(); }
  }
  g.fillStyle = "rgba(120,90,50,.35)";
  const rnd = seededRandom(31);
  for (const road of ROADS) for (let i = 0; i < road.length - 1; i++)
    for (let t = 0; t < 1; t += 0.06) {
      const x = road[i][0] + (road[i+1][0]-road[i][0]) * t + (rnd()-0.5) * 16;
      const y = road[i][1] + (road[i+1][1]-road[i][1]) * t + (rnd()-0.5) * 16;
      g.beginPath(); g.arc(x, y, 2.4, 0, 7); g.fill();
    }
}
function paintFieldsAndPlazas(g, rnd) {
  // Striped farm fields near the windmill and harbor.
  const fields = [[980,1380,300,150,"#d9b84e"],[1320,1640,280,140,"#9cc45e"],[880,1880,260,130,"#c4d46a"],[1980,900,300,150,"#b5cf6e"]];
  for (const [x,y,w,h,col] of fields) {
    g.fillStyle = col; g.fillRect(x, y, w, h);
    g.strokeStyle = "rgba(90,70,30,.35)"; g.lineWidth = 3;
    for (let i = 0; i < w; i += 26) { g.beginPath(); g.moveTo(x+i, y); g.lineTo(x+i-30, y+h); g.stroke(); }
    g.strokeStyle = "#7a5c33"; g.lineWidth = 5; g.strokeRect(x, y, w, h);
  }
  for (const l of LANDMARKS) {
    g.fillStyle = "rgba(222,196,145,.85)";
    g.beginPath(); g.ellipse(l.x, l.y + 26, 118, 52, 0, 0, 7); g.fill();
    g.strokeStyle = "rgba(122,92,51,.5)"; g.lineWidth = 3; g.stroke();
  }
  // Mountain silhouettes ringing the north and east rims.
  for (let i = 0; i < 26; i++) {
    const x = 500 + i * 122 + rnd() * 40, h = 120 + rnd() * 130;
    drawMountain(g, x, 150 + rnd() * 60, h, true);
  }
  for (let i = 0; i < 12; i++) drawMountain(g, 3480 + rnd() * 60, 300 + i * 190, 110 + rnd() * 90, false);
}
function drawMountain(g, x, y, h, snowy) {
  g.fillStyle = snowy ? "#8fa5b5" : "#a08b74";
  g.beginPath(); g.moveTo(x - h * 0.72, y); g.lineTo(x, y - h); g.lineTo(x + h * 0.72, y); g.closePath(); g.fill();
  g.fillStyle = "rgba(0,0,0,.16)";
  g.beginPath(); g.moveTo(x, y - h); g.lineTo(x + h * 0.72, y); g.lineTo(x, y); g.closePath(); g.fill();
  if (snowy) { g.fillStyle = "#ffffff"; g.beginPath();
    g.moveTo(x - h*0.24, y - h*0.68); g.lineTo(x, y - h); g.lineTo(x + h*0.24, y - h*0.68);
    g.lineTo(x + h*0.1, y - h*0.58); g.lineTo(x, y - h*0.7); g.lineTo(x - h*0.12, y - h*0.57); g.closePath(); g.fill(); }
}
export function drawScatterItem(g, it, t) {
  const { x, y, s } = it;
  g.save(); g.translate(x, y);
  if (it.kind === "pine") {
    shadow(g, 26*s, 8*s);
    g.fillStyle = "#6b4a2d"; g.fillRect(-4*s, -16*s, 8*s, 18*s);
    for (let i = 0; i < 3; i++) { const w = (44 - i*11)*s, yy = (-18 - i*26)*s;
      g.fillStyle = ["#2e5d33","#35703c","#3f8447"][i];
      g.beginPath(); g.moveTo(-w/2, yy); g.lineTo(0, yy - 40*s); g.lineTo(w/2, yy); g.closePath(); g.fill(); }
  } else if (it.kind === "tree") {
    shadow(g, 30*s, 9*s);
    g.fillStyle = "#7a5533"; g.fillRect(-5*s, -26*s, 10*s, 28*s);
    const cols = ["#4a8a3d","#5da34a","#74b95c"];
    [[0,-58,34],[-24,-40,24],[24,-42,25],[0,-34,27]].forEach(([cx,cy,r],i) => {
      g.fillStyle = cols[i % 3]; g.beginPath(); g.arc(cx*s, cy*s, r*s, 0, 7); g.fill(); });
    g.fillStyle = "#e4574d";
    for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(Math.sin(it.v*40+i*2.4)*24*s, (-58+Math.cos(i*2.1)*18)*s, 3.4*s, 0, 7); g.fill(); }
  } else if (it.kind === "rock") {
    shadow(g, 22*s, 7*s); g.fillStyle = "#8d9299";
    g.beginPath(); g.moveTo(-20*s,0); g.lineTo(-12*s,-18*s); g.lineTo(6*s,-24*s); g.lineTo(20*s,-8*s); g.lineTo(18*s,0); g.closePath(); g.fill();
    g.fillStyle = "#a9aeb4"; g.beginPath(); g.moveTo(-12*s,-18*s); g.lineTo(6*s,-24*s); g.lineTo(8*s,-6*s); g.lineTo(-6*s,-4*s); g.closePath(); g.fill();
  } else if (it.kind === "cactus") {
    shadow(g, 16*s, 6*s); g.fillStyle = "#3e7d4e";
    roundRect(g, -7*s, -52*s, 14*s, 54*s, 7*s); g.fill();
    roundRect(g, -22*s, -38*s, 9*s, 24*s, 4*s); g.fill(); roundRect(g, 13*s, -30*s, 9*s, 20*s, 4*s); g.fill();
    g.fillStyle = "#e88bb0"; g.beginPath(); g.arc(0, -56*s, 5*s, 0, 7); g.fill();
  } else if (it.kind === "flower") {
    const cols = ["#f2d24b","#ef7fa8","#ffffff","#b48ce8"];
    for (let i = 0; i < 6; i++) { g.fillStyle = cols[(i + (it.v*9|0)) % 4];
      g.beginPath(); g.arc(Math.sin(i*2.4+it.v*9)*13*s, Math.cos(i*1.9)*7*s - 4*s, 3.6*s, 0, 7); g.fill(); }
  } else if (it.kind === "mushroom") {
    g.fillStyle = "#f0e2c8"; g.fillRect(-3*s, -10*s, 6*s, 10*s);
    g.fillStyle = "#c94f42"; g.beginPath(); g.arc(0, -10*s, 11*s, Math.PI, 0); g.fill();
    g.fillStyle = "#fff"; [[-5,-15],[3,-18],[6,-12]].forEach(([cx,cy]) => { g.beginPath(); g.arc(cx*s, cy*s, 2*s, 0, 7); g.fill(); });
  } else if (it.kind === "hay") {
    shadow(g, 24*s, 7*s); g.fillStyle = "#e0bd55";
    g.beginPath(); g.ellipse(0, -12*s, 24*s, 14*s, 0, 0, 7); g.fill();
    g.strokeStyle = "#b8933a"; g.lineWidth = 2.4*s;
    for (let i = -2; i <= 2; i++) { g.beginPath(); g.ellipse(0, -12*s, Math.abs(i)*7*s+4*s, 13*s, 0, 0, 7); g.stroke(); }
  } else if (it.kind === "shell") {
    g.fillStyle = "#f4c9d4"; g.beginPath(); g.arc(0, -3*s, 7*s, Math.PI, 0); g.fill();
    g.strokeStyle = "#d48aa0"; g.lineWidth = 1.6*s;
    for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(0, -3*s); g.lineTo(i*3.4*s, -10*s); g.stroke(); }
  } else { // grass-tuft / dune-grass
    g.strokeStyle = it.kind === "dune-grass" ? "#c2a24e" : "#4e8f3a"; g.lineWidth = 2.4*s; g.lineCap = "round";
    for (let i = -2; i <= 2; i++) { const sway = Math.sin(t * 1.6 + it.v * 9 + i) * 3*s;
      g.beginPath(); g.moveTo(i*4*s, 0); g.quadraticCurveTo(i*5*s, -10*s, i*6*s + sway, -17*s); g.stroke(); }
  }
  g.restore();
}
export function shadow(g, rx, ry) {
  g.fillStyle = "rgba(20,40,25,.25)"; g.beginPath(); g.ellipse(0, 2, rx, ry, 0, 0, 7); g.fill();
}
export function roundRect(g, x, y, w, h, r) {
  g.beginPath();
  g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
}
function house(g, x, y, w, h, wall, roof) {
  g.save(); g.translate(x, y);
  g.fillStyle = "rgba(20,40,25,.28)"; g.beginPath(); g.ellipse(4, 6, w*0.62, 12, 0, 0, 7); g.fill();
  g.fillStyle = wall; g.fillRect(-w/2, -h, w, h);
  g.fillStyle = "rgba(0,0,0,.12)"; g.fillRect(w/2 - 10, -h, 10, h);
  g.fillStyle = roof; g.beginPath();
  g.moveTo(-w/2 - 10, -h); g.lineTo(0, -h - h*0.62); g.lineTo(w/2 + 10, -h); g.closePath(); g.fill();
  g.fillStyle = "rgba(255,255,255,.18)"; g.beginPath();
  g.moveTo(-w/2 - 10, -h); g.lineTo(0, -h - h*0.62); g.lineTo(0, -h); g.closePath(); g.fill();
  g.fillStyle = "#5a3d22"; roundRect(g, -9, -34, 18, 34, 8); g.fill();
  g.fillStyle = "#ffd977";
  g.fillRect(-w/2 + 10, -h + 16, 14, 16); g.fillRect(w/2 - 24, -h + 16, 14, 16);
  g.strokeStyle = "#5a3d22"; g.lineWidth = 2;
  g.strokeRect(-w/2 + 10, -h + 16, 14, 16); g.strokeRect(w/2 - 24, -h + 16, 14, 16);
  g.restore();
}
export function drawLandmark(g, l, t, night) {
  g.save(); g.translate(l.x, l.y);
  if (l.kind === "town") {
    house(g, -110, 10, 92, 66, "#f2e3c2", "#b84a3d"); house(g, 0, -6, 104, 78, "#e8d8b0", "#3e6fb0");
    house(g, 112, 12, 88, 62, "#f6ecd4", "#7a9a3d");
    // Guild hall banner + harbor masts and boats.
    g.fillStyle = "#8a5a33"; g.fillRect(-4, -150, 8, 66);
    g.fillStyle = "#b84a5e"; g.beginPath(); g.moveTo(4,-150); g.lineTo(52,-138); g.lineTo(4,-124); g.closePath(); g.fill();
    for (const bx of [-210, -160, 190]) {
      g.fillStyle = "#7a4a2d"; g.beginPath();
      g.moveTo(bx-34, 66); g.lineTo(bx+34, 66); g.lineTo(bx+22, 86); g.lineTo(bx-22, 86); g.closePath(); g.fill();
      g.strokeStyle = "#5a3d22"; g.lineWidth = 4; g.beginPath(); g.moveTo(bx, 66); g.lineTo(bx, 6); g.stroke();
      g.fillStyle = "#f6ecd4"; g.beginPath(); g.moveTo(bx, 10); g.lineTo(bx+30, 58); g.lineTo(bx, 58); g.closePath(); g.fill();
    }
  } else if (l.kind === "lighthouse") {
    g.fillStyle = "rgba(20,40,25,.3)"; g.beginPath(); g.ellipse(6, 8, 52, 13, 0, 0, 7); g.fill();
    for (let i = 0; i < 5; i++) { g.fillStyle = i % 2 ? "#e8e2d2" : "#c94f42";
      const w0 = 46 - i*4, w1 = 42 - i*4, y0 = -i*38, y1 = y0 - 38;
      g.beginPath(); g.moveTo(-w0/2, y0); g.lineTo(w0/2, y0); g.lineTo(w1/2, y1); g.lineTo(-w1/2, y1); g.closePath(); g.fill(); }
    g.fillStyle = "#33414e"; g.fillRect(-20, -216, 40, 26);
    g.fillStyle = night ? "#ffe9a0" : "#bfe6f2"; g.fillRect(-14, -212, 28, 18);
    g.fillStyle = "#22303c"; g.beginPath(); g.moveTo(-26,-216); g.lineTo(0,-244); g.lineTo(26,-216); g.closePath(); g.fill();
    if (night) { const a = t * 0.5;
      const grad = g.createLinearGradient(0, -203, Math.cos(a)*420, -203 + Math.sin(a)*120);
      grad.addColorStop(0, "rgba(255,233,160,.55)"); grad.addColorStop(1, "rgba(255,233,160,0)");
      g.fillStyle = grad; g.beginPath(); g.moveTo(0,-203);
      g.lineTo(Math.cos(a-0.09)*430, -203 + Math.sin(a-0.09)*430);
      g.lineTo(Math.cos(a+0.09)*430, -203 + Math.sin(a+0.09)*430); g.closePath(); g.fill(); }
    house(g, 78, 16, 72, 50, "#f2e3c2", "#c94f42");
  } else if (l.kind === "windmill") {
    g.fillStyle = "rgba(20,40,25,.3)"; g.beginPath(); g.ellipse(6, 8, 54, 13, 0, 0, 7); g.fill();
    g.fillStyle = "#e8dcc0"; g.beginPath(); g.moveTo(-38,0); g.lineTo(-24,-150); g.lineTo(24,-150); g.lineTo(38,0); g.closePath(); g.fill();
    g.fillStyle = "#8a5a33"; g.beginPath(); g.moveTo(-32,-148); g.lineTo(0,-188); g.lineTo(32,-148); g.closePath(); g.fill();
    g.fillStyle = "#5a3d22"; roundRect(g, -10, -40, 20, 40, 9); g.fill();
    g.fillStyle = "#ffd977"; g.fillRect(-8, -118, 16, 18);
    g.save(); g.translate(0, -152); g.rotate(t * 0.35);
    for (let i = 0; i < 4; i++) { g.rotate(Math.PI/2);
      g.fillStyle = "#f6ecd4"; g.beginPath(); g.moveTo(0,0); g.lineTo(14,-96); g.lineTo(34,-88); g.lineTo(8,-6); g.closePath(); g.fill();
      g.strokeStyle = "#8a5a33"; g.lineWidth = 3; g.stroke(); }
    g.restore();
    g.fillStyle = "#5a3d22"; g.beginPath(); g.arc(0,-152,9,0,7); g.fill();
    house(g, 104, 18, 76, 52, "#f2e3c2", "#7a9a3d");
  } else if (l.kind === "village") {
    house(g, -104, 14, 84, 60, "#e8d8b8", "#4a7d4a"); house(g, 4, -4, 96, 72, "#f2e3c2", "#6b4a9e");
    house(g, 108, 16, 80, 56, "#e2d2ae", "#b8772d");
    // Bell tower with hanging lanterns.
    g.fillStyle = "#7a6a55"; g.fillRect(150, -132, 16, 140);
    g.fillStyle = "#4a3a28"; g.beginPath(); g.moveTo(138,-130); g.lineTo(158,-162); g.lineTo(178,-130); g.closePath(); g.fill();
    g.fillStyle = "#e8c84e"; g.beginPath(); g.arc(158, -116 + Math.sin(t*1.4)*2, 13, 0, 7); g.fill();
    g.strokeStyle = "rgba(60,40,20,.7)"; g.lineWidth = 2;
    g.beginPath(); g.moveTo(-150,-70); g.quadraticCurveTo(0,-30,158,-120); g.stroke();
    for (let i = 0; i < 7; i++) { const u = i/6, x = -150 + 308*u, y = -70 + Math.sin(u*Math.PI)*26 - 50*u;
      g.fillStyle = ["#ef7fa8","#ffd977","#7cc7e0"][i%3]; roundRect(g, x-6, y, 12, 16, 5); g.fill(); }
  } else if (l.kind === "castle") {
    g.fillStyle = "rgba(20,40,25,.3)"; g.beginPath(); g.ellipse(0, 10, 150, 20, 0, 0, 7); g.fill();
    g.fillStyle = "#9aa3ad"; g.fillRect(-118, -120, 236, 124);
    g.fillStyle = "#7e8894"; for (let x = -118; x < 118; x += 30) g.fillRect(x, -140, 18, 22);
    for (const tx of [-118, 84]) {
      g.fillStyle = "#aab3bd"; g.fillRect(tx, -196, 40, 200);
      g.fillStyle = "#8d97a3"; for (let x = 0; x < 40; x += 14) g.fillRect(tx+x, -212, 9, 18);
      g.fillStyle = "#33414e"; g.beginPath(); g.moveTo(tx-6,-210); g.lineTo(tx+20,-258); g.lineTo(tx+46,-210); g.closePath(); g.fill();
      g.fillStyle = "#ffd977"; g.fillRect(tx+13, -176, 14, 20);
    }
    g.fillStyle = "#33414e"; g.beginPath(); g.moveTo(-26,-196); g.lineTo(0,-252); g.lineTo(26,-196); g.closePath(); g.fill();
    g.fillStyle = "#a03d2d"; g.fillRect(-26, -150, 52, 84);
    g.fillStyle = "#e8c84e"; g.font = "bold 34px Georgia"; g.textAlign = "center"; g.fillText("♜", 0, -96);
    g.fillStyle = "#22303c"; roundRect(g, -24, -64, 48, 68, 22); g.fill();
    g.strokeStyle = "#c9a45c"; g.lineWidth = 3; roundRect(g, -24, -64, 48, 68, 22); g.stroke();
    for (const fx of [-98, 98]) { g.strokeStyle = "#5a3d22"; g.lineWidth = 4;
      g.beginPath(); g.moveTo(fx, -212); g.lineTo(fx, -268); g.stroke();
      g.fillStyle = "#a03d2d"; const wav = Math.sin(t*4 + fx) * 4;
      g.beginPath(); g.moveTo(fx,-268); g.lineTo(fx+40,-258+wav); g.lineTo(fx,-246); g.closePath(); g.fill(); }
  } else if (l.kind === "spire") {
    const pulse = 0.75 + Math.sin(t * 2) * 0.25;
    const glow = g.createRadialGradient(0,-120,10,0,-120,190);
    glow.addColorStop(0, `rgba(150,220,255,${0.5*pulse})`); glow.addColorStop(1, "rgba(150,220,255,0)");
    g.fillStyle = glow; g.beginPath(); g.arc(0,-120,190,0,7); g.fill();
    const shard = (x, h, w, col) => { g.fillStyle = col; g.beginPath();
      g.moveTo(x-w, 0); g.lineTo(x, -h); g.lineTo(x+w, 0); g.lineTo(x+w*0.4, -h*0.3); g.lineTo(x-w*0.4, -h*0.3); g.closePath(); g.fill(); };
    shard(-58, 150, 34, "#5aa8c9"); shard(58, 185, 38, "#6fb8d9"); shard(0, 300, 52, "#8fd4ee");
    g.fillStyle = "rgba(255,255,255,.55)"; g.beginPath();
    g.moveTo(0,-300); g.lineTo(20,-90); g.lineTo(-6,-90); g.closePath(); g.fill();
    for (let i = 0; i < 8; i++) { const a = t*0.9 + i*0.79;
      g.fillStyle = "#cfeeff"; g.beginPath();
      g.arc(Math.cos(a)*86, -120 + Math.sin(a*1.7)*70, 4.5, 0, 7); g.fill(); }
  } else if (l.kind === "observatory") {
    house(g, -70, 14, 110, 70, "#e8dcc0", "#33414e");
    g.fillStyle = "#8d97a3"; g.fillRect(28, -96, 84, 100);
    g.fillStyle = "#b8862d"; g.beginPath(); g.arc(70, -96, 48, Math.PI, 0); g.fill();
    g.fillStyle = "#22303c"; g.fillRect(62, -146, 16, 52);
    g.save(); g.translate(70,-104); g.rotate(-0.6);
    g.fillStyle = "#c9a45c"; roundRect(g, 0, -9, 96, 18, 8); g.fill();
    g.fillStyle = "#8a6a2d"; roundRect(g, 78, -13, 22, 26, 6); g.fill(); g.restore();
    g.fillStyle = "#ffd977"; g.fillRect(56, -60, 16, 20); g.fillRect(84, -60, 16, 20);
  } else if (l.kind === "falls") {
    g.fillStyle = "#5a6672"; g.beginPath();
    g.moveTo(-110, 30); g.lineTo(-84,-150); g.lineTo(84,-150); g.lineTo(112,30); g.closePath(); g.fill();
    g.fillStyle = "#47525c"; g.beginPath(); g.moveTo(0,-150); g.lineTo(84,-150); g.lineTo(112,30); g.lineTo(20,30); g.closePath(); g.fill();
    for (let i = 0; i < 3; i++) {
      const x = -44 + i*40, grad = g.createLinearGradient(0,-150,0,40);
      grad.addColorStop(0,"#bfe9f7"); grad.addColorStop(1,"#57b3d4");
      g.fillStyle = grad; g.fillRect(x, -150, 30, 186);
      g.fillStyle = "rgba(255,255,255,.8)";
      for (let k = 0; k < 5; k++) { const yy = -140 + ((t*160 + k*44 + i*17) % 175);
        g.fillRect(x + 4 + (k%3)*8, yy, 4, 20); }
    }
    g.fillStyle = "rgba(255,255,255,.75)";
    for (let i = 0; i < 9; i++) { g.beginPath();
      g.ellipse(-70 + i*18, 42 + Math.sin(t*3+i)*4, 22, 9, 0, 0, 7); g.fill(); }
  } else if (l.kind === "gate") {
    g.fillStyle = "#8d97a3"; g.fillRect(-96, -170, 34, 176); g.fillRect(62, -170, 34, 176);
    g.fillRect(-110, -206, 220, 42);
    g.fillStyle = "#ffffff"; g.fillRect(-110, -218, 220, 14);
    g.beginPath(); g.ellipse(-79, -214, 26, 10, 0, 0, 7); g.fill();
    g.beginPath(); g.ellipse(79, -214, 26, 10, 0, 0, 7); g.fill();
    g.fillStyle = "#33414e"; g.font = "bold 30px Georgia"; g.textAlign = "center"; g.fillText("❄", 0, -176);
    for (const sx of [-79, 79]) { g.fillStyle = "#bfe6f2";
      g.beginPath(); g.moveTo(sx-10,-164); g.lineTo(sx,-120); g.lineTo(sx+10,-164); g.closePath(); g.fill(); }
  } else if (l.kind === "arch") {
    g.strokeStyle = "#b45a38"; g.lineWidth = 52; g.lineCap = "round";
    g.beginPath(); g.arc(0, 10, 118, Math.PI, 0); g.stroke();
    g.strokeStyle = "#c96f47"; g.lineWidth = 30;
    g.beginPath(); g.arc(0, 10, 118, Math.PI, 0); g.stroke();
    g.strokeStyle = "rgba(90,40,20,.45)"; g.lineWidth = 5;
    for (let i = 0; i < 6; i++) { const a = Math.PI + i * Math.PI / 5;
      g.beginPath(); g.moveTo(Math.cos(a)*92, 10 + Math.sin(a)*92);
      g.lineTo(Math.cos(a)*144, 10 + Math.sin(a)*144); g.stroke(); }
  } else if (l.kind === "oasis") {
    for (const [px, lean] of [[-150,-0.24],[-96,-0.1],[130,0.2],[178,0.34],[60,0.08]]) {
      g.strokeStyle = "#8a6a42"; g.lineWidth = 11; g.lineCap = "round";
      g.beginPath(); g.moveTo(px, 20); g.quadraticCurveTo(px + lean*80, -70, px + lean*150, -128); g.stroke();
      const tx = px + lean*150, ty = -128;
      g.strokeStyle = "#3e8a4e"; g.lineWidth = 7;
      for (let i = 0; i < 7; i++) { const a = -2.6 + i * 0.55;
        g.beginPath(); g.moveTo(tx, ty);
        g.quadraticCurveTo(tx + Math.cos(a)*52, ty + Math.sin(a)*40 - 14, tx + Math.cos(a)*82, ty + Math.sin(a)*52 + 22); g.stroke(); }
      g.fillStyle = "#c9852d"; g.beginPath(); g.arc(tx-8, ty+12, 7, 0, 7); g.arc(tx+9, ty+14, 7, 0, 7); g.fill();
    }
    house(g, -40, -52, 84, 54, "#f2e3c2", "#b8772d");
  }
  g.restore();
}
export function drawLandmarkLabel(g, l, sx, sy, discovered) {
  g.save(); g.translate(sx, sy);
  g.font = "bold 17px Georgia"; const w = g.measureText(l.name).width + 44;
  g.fillStyle = "rgba(24,32,38,.78)"; roundRect(g, -w/2, -17, w, 34, 17); g.fill();
  g.strokeStyle = discovered ? "#c9a45c" : "rgba(201,164,92,.45)"; g.lineWidth = 2; g.stroke();
  g.fillStyle = "#ffd977"; g.textAlign = "left"; g.fillText(l.icon, -w/2 + 13, 6);
  g.fillStyle = "#f6ecd4"; g.fillText(l.name, -w/2 + 36, 6);
  g.restore();
}
