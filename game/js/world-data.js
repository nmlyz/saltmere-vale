// Saltmere Vale: the authored world — places, roads, people, quests, scatter.
export const WORLD = { w: 3600, h: 2600 };

export const LANDMARKS = [
  { id: "harbor",    name: "Brinewick Harbor",   x: 660,  y: 1780, kind: "town",       icon: "⚓", blurb: "Fishing boats, gulls and the courier guild." },
  { id: "lighthouse",name: "Gullspire Light",    x: 360,  y: 1420, kind: "lighthouse", icon: "✦", blurb: "Its beam keeps the reef road safe." },
  { id: "falls",     name: "Tidefall Falls",     x: 980,  y: 620,  kind: "falls",      icon: "≋", blurb: "Cold water over black basalt steps." },
  { id: "windmill",  name: "Miller's Windmill",  x: 1180, y: 1540, kind: "windmill",   icon: "✿", blurb: "Four sails grinding barley for three villages." },
  { id: "thornwood", name: "Thornwood Village",  x: 1560, y: 940,  kind: "village",    icon: "♣", blurb: "Lanterns in the pines, a bell that never sleeps." },
  { id: "frostgate", name: "Frostgate",          x: 1820, y: 330,  kind: "gate",       icon: "❄", blurb: "A stone arch where the north wind is born." },
  { id: "castle",    name: "Castle Veyr",        x: 2120, y: 700,  kind: "castle",     icon: "♜", blurb: "Bannered towers above the king's road." },
  { id: "spire",     name: "Crystal Spire",      x: 2820, y: 760,  kind: "spire",      icon: "◆", blurb: "A shard of sky-glass humming with stored dawn." },
  { id: "observatory",name:"Sunfall Observatory",x: 3020, y: 1660, kind: "observatory",icon: "☉", blurb: "Brass domes charting the wandering stars." },
  { id: "arch",      name: "Ember Arch",         x: 2380, y: 2120, kind: "arch",       icon: "∩", blurb: "Red rock bent by an old, patient river." },
  { id: "oasis",     name: "Palmshade Oasis",    x: 3120, y: 2220, kind: "oasis",      icon: "♠", blurb: "Sweet water at the edge of the amber dunes." },
];

// Road graph: polylines whose vertices double as route-finding nodes.
export const ROADS = [
  [[660,1780],[820,1680],[1010,1600],[1180,1540],[1360,1380],[1480,1140],[1560,940]],
  [[660,1780],[560,1620],[430,1500],[360,1420]],
  [[1560,940],[1760,860],[1960,780],[2120,700],[2380,700],[2620,730],[2820,760]],
  [[2120,700],[2000,520],[1900,400],[1820,330]],
  [[1180,1540],[1400,1760],[1720,1900],[2080,2020],[2380,2120],[2760,2200],[3120,2220]],
  [[2380,2120],[2560,1920],[2820,1780],[3020,1660]],
  [[1560,940],[1300,800],[1080,700],[980,620]],
  [[2820,760],[2920,1120],[3020,1400],[3020,1660]],
];

export const QUESTS = [
  { title: "The Keeper's Errand", giver: "Mara the Harbor Keeper",
    text: "Talk to Mara at Brinewick Harbor (E).", target: "harbor", kind: "talk", npc: "mara", reward: 0 },
  { title: "Oil for the Light", giver: "Mara the Harbor Keeper",
    text: "Carry the lantern oil to Gullspire Light.", target: "lighthouse", kind: "reach", reward: 30 },
  { title: "Five Tide Crystals", giver: "Keeper Ansel",
    text: "Gather 5 tide crystals along the shore and falls.", target: "falls", kind: "collect", need: 5, reward: 40 },
  { title: "Sails on the Road", giver: "Keeper Ansel",
    text: "Ride a wind-cart to Miller's Windmill (E to board).", target: "windmill", kind: "ride", reward: 40 },
  { title: "The Thornwood Bell", giver: "Miller Tobin",
    text: "Warn Thornwood Village — speak with Elder Wren.", target: "thornwood", kind: "talk", npc: "wren", reward: 50 },
  { title: "Briars at the Gate", giver: "Elder Wren",
    text: "Drive off 3 briar sprites at Castle Veyr (click to swing).", target: "castle", kind: "defeat", need: 3, reward: 70 },
  { title: "Light the Spire", giver: "Captain Sella",
    text: "Carry the dawn-flame to the Crystal Spire.", target: "spire", kind: "reach", reward: 120 },
  { title: "Keeper of the Vale", giver: "The Vale",
    text: "Free roam: find suncoins, chests and every landmark.", target: "observatory", kind: "roam", reward: 0 },
];

export const NPCS = [
  { id: "mara", name: "Mara", role: "Harbor Keeper", x: 700, y: 1720, home: [700,1720], color: "#b84a5e", line: "Oil's ready, courier. Gullspire must not go dark tonight." },
  { id: "ansel", name: "Ansel", role: "Lighthouse Keeper", x: 420, y: 1470, home: [420,1470], color: "#3e6fb0", line: "Tide crystals wash up where the water argues with stone." },
  { id: "tobin", name: "Tobin", role: "Miller", x: 1230, y: 1490, home: [1230,1490], color: "#7a9a3d", line: "A wind-cart outruns a horse when the sails are trimmed." },
  { id: "wren", name: "Elder Wren", role: "Thornwood Elder", x: 1600, y: 900, home: [1600,900], color: "#6b4a9e", line: "Briars gather at Castle Veyr. The bell has felt them coming." },
  { id: "sella", name: "Captain Sella", role: "Castle Guard", x: 2060, y: 760, home: [2060,760], color: "#a03d2d", line: "Take the dawn-flame east. The Spire remembers the sun." },
  { id: "pip", name: "Pip", role: "Fisher", x: 560, y: 1860, home: [560,1860], color: "#2d8a7a", line: "Saw a chest under the falls once. Once." },
  { id: "odda", name: "Odda", role: "Star-reader", x: 2970, y: 1600, home: [2970,1600], color: "#c9852d", line: "The stars drift west this month. So should you, sometimes." },
  { id: "fen", name: "Fen", role: "Herbalist", x: 1490, y: 1010, home: [1490,1010], color: "#4a7a4a", line: "Red caps by the pines heal. Blue ones sing. Choose well." },
  { id: "ruda", name: "Ruda", role: "Dune Trader", x: 3060, y: 2160, home: [3060,2160], color: "#b07a3d", line: "Water first, coin second. That is the whole desert law." },
  { id: "bram", name: "Bram", role: "Gate Warden", x: 1870, y: 390, home: [1870,390], color: "#5a6b7a", line: "Past Frostgate the snow keeps every footprint. Even yours." },
];

export const CRYSTAL_SPOTS = [[470,1560],[520,1960],[900,700],[1060,560],[760,1320],[330,1180],[1250,760]];
export const CHEST_SPOTS = [[940,560],[1760,300],[2680,640],[3180,1580],[2320,2040],[1420,1080],[620,2050],[2960,2280]];
export const CART_SPOTS = [[760,1830],[1240,1600],[1620,1010],[2180,790],[2860,840],[2440,2180]];
export const ENEMY_SPOTS = [[1980,640],[2220,620],[2050,820],[2320,760],[1880,760],[2480,660]];

// Deterministic scatter so every visit grows the same Vale.
export function seededRandom(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}
export function biomeAt(x, y) {
  if (x < 300 + Math.sin(y / 420) * 70) return "sea";
  if (y < 470 - Math.sin(x / 700) * 60) return "snow";
  if (x > 2520 && y > 1180) return "desert";
  const dForest = Math.hypot(x - 1560, (y - 940) * 1.25);
  if (dForest < 560) return "forest";
  if (x < 560) return "shore";
  if (Math.hypot(x - 1180, y - 1500) < 620) return "meadow";
  return "grass";
}
export function distToRoads(x, y) {
  let best = 1e9;
  for (const road of ROADS) for (let i = 0; i < road.length - 1; i++) {
    const [ax, ay] = road[i], [bx, by] = road[i + 1];
    const dx = bx - ax, dy = by - ay, t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)));
    best = Math.min(best, Math.hypot(x - (ax + dx * t), y - (ay + dy * t)));
  }
  return best;
}
export function buildScatter() {
  const rnd = seededRandom(20261224), items = [];
  const kinds = { forest: ["pine","pine","pine","rock","mushroom"], snow: ["pine","rock","rock"],
    desert: ["cactus","rock","dune-grass"], meadow: ["tree","flower","flower","grass-tuft"],
    shore: ["rock","shell","grass-tuft"], grass: ["tree","flower","rock","grass-tuft"], sea: [] };
  for (let i = 0; i < 1550; i++) {
    const x = 60 + rnd() * (WORLD.w - 120), y = 60 + rnd() * (WORLD.h - 120);
    const b = biomeAt(x, y); if (b === "sea") continue;
    if (distToRoads(x, y) < 46) continue;
    if (LANDMARKS.some(l => Math.hypot(x - l.x, y - l.y) < 120)) continue;
    const pool = kinds[b]; if (!pool.length) continue;
    items.push({ kind: pool[(rnd() * pool.length) | 0], x, y, s: 0.58 + rnd() * 0.52, v: rnd() });
  }
  // Suncoins: a glittering trail that rewards leaving the road.
  const coins = [];
  for (let i = 0; i < 40; i++) {
    const x = 380 + rnd() * 3000, y = 220 + rnd() * 2200;
    if (biomeAt(x, y) !== "sea") coins.push({ x, y, taken: false, phase: rnd() * 6.28 });
  }
  return { items: items.sort((a, b) => a.y - b.y), coins };
}
export function findRoute(fromX, fromY, toX, toY) {
  // Dijkstra over road vertices, then stitch player -> road -> target.
  const nodes = [], index = new Map();
  for (const road of ROADS) for (const [x, y] of road) {
    const key = x + "," + y;
    if (!index.has(key)) { index.set(key, nodes.length); nodes.push({ x, y, edges: [] }); }
  }
  for (const road of ROADS) for (let i = 0; i < road.length - 1; i++) {
    const a = index.get(road[i].join(",")), b = index.get(road[i + 1].join(","));
    const w = Math.hypot(road[i][0] - road[i + 1][0], road[i][1] - road[i + 1][1]);
    nodes[a].edges.push([b, w]); nodes[b].edges.push([a, w]);
  }
  const nearest = (x, y) => nodes.reduce((bi, n, i) =>
    Math.hypot(n.x - x, n.y - y) < Math.hypot(nodes[bi].x - x, nodes[bi].y - y) ? i : bi, 0);
  const start = nearest(fromX, fromY), goal = nearest(toX, toY);
  const dist = nodes.map(() => 1e18), prev = nodes.map(() => -1), done = new Set();
  dist[start] = 0;
  while (done.size < nodes.length) {
    let u = -1; for (let i = 0; i < nodes.length; i++) if (!done.has(i) && (u < 0 || dist[i] < dist[u])) u = i;
    if (u < 0 || u === goal) break; done.add(u);
    for (const [v, w] of nodes[u].edges) if (dist[u] + w < dist[v]) { dist[v] = dist[u] + w; prev[v] = u; }
  }
  const path = []; let cur = goal;
  while (cur >= 0) { path.unshift([nodes[cur].x, nodes[cur].y]); if (cur === start) break; cur = prev[cur]; }
  return [[fromX, fromY], ...path, [toX, toY]];
}
