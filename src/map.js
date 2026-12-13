// ===================== MAP: terrain, region generation, terrain baking =====================
const T = { GRASS: 0, DRY: 1, DIRT: 2, ROCK: 3, SNOW: 4, ASH: 5, MUD: 6, WATER: 7, LAVA: 8, PATH: 9, SAND: 10, FOREST: 11, FARM: 12, PAVED: 13, BOG: 14, BRIDGE: 15, SBRIDGE: 16, DGRASS: 17 };
const TPAL = [
  ['#3e7a2a', '#4a8a30', '#56983a', '#68aa44'], // grass
  ['#9a8840', '#aa9848', '#bca852', '#ccb862'], // dry grass
  ['#6a5034', '#7a5e3c', '#8a6a44', '#9a7a52'], // dirt
  ['#5e5a52', '#6c675e', '#7a756a', '#8a8478'], // rock floor
  ['#c4d0dc', '#d6e0ea', '#e6eef4', '#f6f9fc'], // snow
  ['#2e2826', '#3a3230', '#463c38', '#54483e'], // ash
  ['#3a3c24', '#44462a', '#4e5030', '#5a5a38'], // mud
  ['#1e4a7a', '#245688', '#2a6294', '#3a74a8'], // water
  ['#b02c0c', '#d8481a', '#f07020', '#ffb038'], // lava
  ['#7e6646', '#8e744e', '#9e8258', '#ae9264'], // path
  ['#b49e6c', '#c4ae7a', '#d0bc88', '#dccaa0'], // sand
  ['#1e3018', '#26381c', '#2e4222', '#384a26'], // forest floor
  ['#5a4a2a', '#6a5a30', '#5a7a2a', '#6e8a34'], // farmland
  ['#8a867c', '#9a968c', '#aaa69a', '#bab6aa'], // paved
  ['#1c2a20', '#223226', '#2a3a2c', '#344634'], // bog water
  ['#5a3e24', '#6e4e2e', '#82603a', '#94704a'], // bridge
  ['#3a3634', '#4a4440', '#585250', '#686260'], // stone bridge
  ['#2e5a22', '#366828', '#3e742e', '#4a8236']  // dark grass
];
const T_BLOCK = new Uint8Array(32); T_BLOCK[T.WATER] = 1; T_BLOCK[T.LAVA] = 1; T_BLOCK[T.BOG] = 1;
const T_ANIM = new Uint8Array(32); T_ANIM[T.WATER] = 1; T_ANIM[T.LAVA] = 2; T_ANIM[T.BOG] = 3;

const MAPN = 64;
const MAP_SIZES = { N: [64, 64], L: [128, 128], XL: [256, 128] };
function mapDims(regionId, size) { return MAP_SIZES[size || (REGION[regionId] && REGION[regionId].size) || 'N'] || MAP_SIZES.N; }
function genMap(regionId, seed = 1, size) {
  const R = mulberry32(seed * 9973 + regionId.length * 31 + regionId.charCodeAt(0) * 7);
  const [w, h] = mapDims(regionId, size), sx = w / 64, sy = h / 64, big = w * h > 4096, t = new Uint8Array(w * h), dec = new Int16Array(w * h).fill(-1), decv = new Uint8Array(w * h);
  const I = (x, y) => y * w + x, inb = (x, y) => x >= 0 && y >= 0 && x < w && y < h;
  const S = seed * 31 + regionId.length;
  const n1 = (x, y) => fbm(x * 0.07, y * 0.07, S + 1), n2 = (x, y) => fbm(x * 0.12, y * 0.12, S + 2), n3 = (x, y) => fbm(x * 0.2, y * 0.2, S + 3);
  const starts = [[9, 9], [w - 10, h - 10], [w - 10, 9], [9, h - 10]];
  const center = [w >> 1, h >> 1];
  let roadT = T.PATH, bridgeT = T.BRIDGE, waterT = T.WATER;
  const D = (k) => DECOR_KINDS.indexOf(k);
  const decorRules = []; // {k, p:(x,y)=>prob}
  // ---- base terrain ----
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const a = n1(x, y), b = n2(x, y), c = n3(x, y); let v = T.GRASS;
    switch (regionId) {
      case 'shire': v = b > 0.68 ? T.FARM : (c > 0.72 ? T.DIRT : (a < 0.35 ? T.DGRASS : T.GRASS)); break;
      case 'trollshaws': v = a < 0.38 ? T.DIRT : b > 0.66 ? T.ROCK : (c > 0.6 ? T.DGRASS : T.GRASS); break;
      case 'rivendell': v = b > 0.7 ? T.DGRASS : (c > 0.74 ? T.ROCK : T.GRASS); roadT = T.PAVED; break;
      case 'misty': v = a > 0.52 ? T.SNOW : (b > 0.5 ? T.ROCK : (c > 0.62 ? T.SNOW : T.ROCK)); roadT = T.ROCK; bridgeT = T.SBRIDGE; break;
      case 'mirkwood': v = b > 0.72 ? T.DGRASS : T.FOREST; roadT = T.DIRT; waterT = T.BOG; break;
      case 'erebor': v = a > 0.6 ? T.ROCK : (b < 0.36 ? T.DIRT : (c > 0.66 ? T.DRY : T.GRASS)); break;
      case 'rohan': v = a < 0.3 ? T.GRASS : (b > 0.72 ? T.DIRT : T.DRY); break;
      case 'gondor': v = b > 0.6 ? T.FARM : (a < 0.32 ? T.DGRASS : T.GRASS); roadT = T.PAVED; break;
      case 'deadmarsh': v = b > 0.58 ? T.BOG : (a < 0.4 ? T.MUD : (c > 0.6 ? T.DGRASS : T.MUD)); roadT = T.DIRT; waterT = T.BOG; break;
      case 'mordor': v = a > 0.6 ? T.ROCK : (b < 0.3 ? T.DIRT : T.ASH); roadT = T.DIRT; bridgeT = T.SBRIDGE; waterT = T.LAVA; break;
    }
    t[I(x, y)] = v;
  }
  if (regionId === 'mordor' || regionId === 'misty') { for (let i = 0; i < w * h; i++) if (t[i] === T.DIRT && regionId === 'mordor') t[i] = T.ROCK; }
  // ---- rivers ----
  const river = (horizontal, off, width, amp, tt) => {
    const ph = R() * 6.28, fq = 0.08 + R() * 0.06;
    off = off * (horizontal ? sy : sx);
    for (let s = 0; s < (horizontal ? w : h); s++) {
      const c = off + dsin(s * fq + ph) * amp + dsin(s * fq * 2.7 + ph * 2) * amp * 0.35;
      for (let k = -width; k <= width; k++) { const x = horizontal ? s : Math.round(c + k), y = horizontal ? Math.round(c + k) : s; if (inb(x, y)) t[I(x, y)] = tt; }
    }
  };
  if (regionId === 'shire') river(true, 30, 1, 5, T.WATER);
  if (regionId === 'trollshaws') river(false, 33, 1, 6, T.WATER);
  if (regionId === 'rivendell') river(false, 32, 2, 4, T.WATER);
  if (regionId === 'mirkwood') river(true, 34, 1, 4, T.BOG);
  if (regionId === 'rohan') river(true, 31, 0, 7, T.WATER);
  if (regionId === 'gondor') river(false, 46, 2, 3, T.WATER);
  if (regionId === 'mordor') { river(true, 24, 0, 5, T.LAVA); river(false, 40, 0, 5, T.LAVA); }
  if (regionId === 'erebor') { for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const dx = (x - 40 * sx) / (9 * Math.sqrt(sx * sy)), dy = (y - 30 * sy) / (5.5 * Math.sqrt(sx * sy)); if (dx * dx + dy * dy + (n3(x, y) - 0.5) * 0.8 < 1) t[I(x, y)] = T.WATER; } }
  // shores
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const v = t[I(x, y)]; if (T_BLOCK[v] || v === T.SAND) continue;
    if (regionId === 'mordor' || regionId === 'deadmarsh' || regionId === 'mirkwood' || regionId === 'misty') continue;
    let near = 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (inb(x + dx, y + dy) && t[I(x + dx, y + dy)] === T.WATER) near++;
    if (near >= 2 && hash2(x, y, S) < 0.7) t[I(x, y)] = T.SAND; }
  // ---- roads ----
  const roadCells = new Uint8Array(w * h);
  const road = (ax, ay, bx, by, wid) => {
    const L = hyp(bx - ax, by - ay) | 0; const ph = R() * 6.28;
    for (let s = 0; s <= L; s++) {
      const f = s / L; const px = lerp(ax, bx, f), py = lerp(ay, by, f); const wob = dsin(f * 6 + ph) * 2.2 * dsin(f * Math.PI);
      const nx = -(by - ay) / L, ny = (bx - ax) / L; const cx = px + nx * wob, cy = py + ny * wob;
      for (let dy = -wid; dy <= wid; dy++) for (let dx = -wid; dx <= wid; dx++) { if (dx * dx + dy * dy > wid * wid + 1) continue; const x = Math.round(cx + dx), y = Math.round(cy + dy); if (!inb(x, y)) continue;
        const v = t[I(x, y)]; t[I(x, y)] = T_BLOCK[v] ? bridgeT : (v === T.BRIDGE || v === T.SBRIDGE ? v : roadT); roadCells[I(x, y)] = 1; }
    }
  };
  for (const s of starts) road(s[0], s[1], center[0], center[1], regionId === 'mirkwood' || regionId === 'deadmarsh' ? 2 : 1);
  road(starts[0][0], starts[0][1], starts[2][0], starts[2][1], 1); road(starts[1][0], starts[1][1], starts[3][0], starts[3][1], 1);
  if (big) { const mids = [[center[0], 9], [center[0], h - 10], [9, center[1]], [w - 10, center[1]]]; for (const m of mids) road(m[0], m[1], center[0], center[1], 1); road(starts[0][0], starts[0][1], starts[3][0], starts[3][1], 1); road(starts[1][0], starts[1][1], starts[2][0], starts[2][1], 1); }
  if (regionId === 'mirkwood' || regionId === 'deadmarsh' || regionId === 'misty') { road(starts[0][0], starts[0][1], starts[3][0], starts[3][1], 1); road(starts[1][0], starts[1][1], starts[2][0], starts[2][1], 1); }
  // ---- clear start areas ----
  const baseT = { shire: T.GRASS, trollshaws: T.GRASS, rivendell: T.GRASS, misty: T.ROCK, mirkwood: T.DGRASS, erebor: T.GRASS, rohan: T.DRY, gondor: T.GRASS, deadmarsh: T.MUD, mordor: T.ASH }[regionId];
  const clearZone = new Uint8Array(w * h);
  const clearCircle = (cx, cy, r, setT) => { for (let y = cy - r; y <= cy + r; y++) for (let x = cx - r; x <= cx + r; x++) { if (!inb(x, y)) continue; if ((x - cx) ** 2 + (y - cy) ** 2 > r * r + r) continue; clearZone[I(x, y)] = 1; if (setT !== undefined && (T_BLOCK[t[I(x, y)]] || setT === -2)) t[I(x, y)] = setT === -2 ? baseT : setT; } };
  for (const s of starts) clearCircle(s[0], s[1], 7, baseT);
  // ---- mines ----
  const mines = [];
  const placeMine = (x, y, gold) => { x = clamp(Math.round(x), 2, w - 4); y = clamp(Math.round(y), 2, h - 4); for (let yy = y - 1; yy <= y + 2; yy++) for (let xx = x - 1; xx <= x + 2; xx++) if (inb(xx, yy)) { if (T_BLOCK[t[I(xx, yy)]]) t[I(xx, yy)] = baseT; clearZone[I(xx, yy)] = 1; } mines.push({ x, y, gold }); };
  // every mine layout is mirrored across both axes, so each start gets exactly the same distances (mines are 2x2: x mirrors to w - 2 - x)
  const mir4 = (x, y, gold) => { const seen = new Set(); for (const [px, py] of [[x, y], [w - 2 - x, y], [x, h - 2 - y], [w - 2 - x, h - 2 - y]]) { const k = px + ',' + py; if (seen.has(k)) continue; seen.add(k); placeMine(px, py, gold); } };
  mir4(5, 13, 4500); mir4(19, 7, 5000);
  placeMine(center[0] - 3, center[1] - 2, 9000); placeMine(w - 2 - (center[0] - 3), h - 2 - (center[1] - 2), 9000);
  mir4((w >> 1) - 1, 5, 6000); mir4(5, (h >> 1) - 1, 6000);
  if (big) { // extra mines across the larger fields, one quadrant mirrored into the other three
    for (let gy = 16; gy < h / 2 - 3; gy += 26) for (let gx = 16; gx < w / 2 - 3; gx += 26) {
      const x = gx + Math.floor(R() * 10) - 5, y = gy + Math.floor(R() * 10) - 5, gold = 5000 + Math.floor(R() * 4) * 1000;
      if (x > w / 2 - 6 || y > h / 2 - 6 || starts.some(q => hyp(q[0] - x, q[1] - y) < 14) || mines.some(m => hyp(m.x - x, m.y - y) < 11)) continue;
      mir4(x, y, gold);
    } }
  for (const m of mines) clearCircle(m.x, m.y, 3);
  // ---- neutral sites: watchtowers between the bases, a treasury on each diagonal, two shrines in the middle ----
  // positions are fractions of the map turned by quarter-turns, so no start is favoured
  const sites = [];
  const okSite = (x, y, taken) => x >= 4 && y >= 4 && x <= w - 6 && y <= h - 6 && !mines.some(m => hyp(m.x - x, m.y - y) < 8) && !sites.concat(taken).some(q => hyp(q.x - x, q.y - y) < 9) && !starts.some(q => hyp(q[0] - x, q[1] - y) < 11);
  // a set of sites moves together under one offset, mirrored across both axes (the corner starts are symmetric that way on any map shape)
  const placeSet = (kinds, base, axisX, axisY, pair) => {
    const rMax = axisX || axisY ? Math.round((axisX ? h : w) * 0.14) : 13;
    for (let r = 0; r <= rMax; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) !== r || (axisX && dx) || (axisY && dy)) continue;
      const x0 = base[0] + dx, y0 = base[1] + dy;
      let pts = pair ? [[x0, y0], [w - 2 - x0, h - 2 - y0]] : [[x0, y0], [w - 2 - x0, y0], [x0, h - 2 - y0], [w - 2 - x0, h - 2 - y0]];
      pts = pts.filter((q, i) => pts.findIndex(o => o[0] === q[0] && o[1] === q[1]) === i);
      const set = []; for (let i = 0; i < pts.length; i++) { const [x, y] = pts[i]; if (!okSite(x, y, set)) { set.length = 0; break; } set.push({ k: kinds[i % kinds.length], x, y }); }
      if (set.length === pts.length) { for (const q of set) { sites.push(q); clearCircle(q.x + 1, q.y + 1, 3, baseT); } return; }
    }
  };
  const rf = big ? 0.29 : 0.25; placeSet(['ruin'], [(w >> 1) - 1, Math.round(h * rf) - 1], true, false); placeSet(['ruin'], [Math.round(w * rf) - 1, (h >> 1) - 1], false, true);
  // small maps have no room in the middle, so two of the diagonal sites become the shrines (each sits as far from one start as the other)
  placeSet(big ? ['treasury'] : ['treasury', 'spring', 'stones', 'treasury'], [Math.round(w * 0.34) - 1, Math.round(h * 0.34) - 1]);
  if (big) placeSet(['spring', 'stones'], [(w >> 1) + 2, (h >> 1) - 4], false, false, true);
  // ---- elevation: plateaus, cliffs and ramps ----
  const HP = { shire: [0.57, 0.1, 1], trollshaws: [0.49, 0.085, 2], rivendell: [0.5, 0.09, 2], misty: [0.44, 0.075, 3], mirkwood: [0.6, 0.1, 1], erebor: [0.47, 0.085, 2], rohan: [0.58, 0.1, 1], gondor: [0.6, 0.1, 1], deadmarsh: [0.65, 0.1, 1], mordor: [0.5, 0.085, 2] }[regionId] || [0.6, 0.1, 1];
  const hgt = new Uint8Array(w * h), fixed = new Int8Array(w * h).fill(-1), cliff = new Uint8Array(w * h), ramp = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let hn = fbm(x * 0.05, y * 0.05, S + 50, 3);
    if (regionId === 'rivendell') hn += Math.abs(x - w * 0.5) / w * 0.35 - 0.06;
    if (regionId === 'erebor') hn += (1 - (x + y) / (w + h)) * 0.22 - 0.06;
    if (regionId === 'misty') hn += (fbm(x * 0.11, y * 0.11, S + 60, 2) - 0.5) * 0.12;
    hgt[y * w + x] = hn < HP[0] ? 0 : clamp(Math.floor((hn - HP[0]) / HP[1]) + 1, 0, HP[2]);
  }
  for (let pass = 0; pass < 2; pass++) for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = I(x, y), v = hgt[i]; if (!v) continue; let n = 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (hgt[i + dy * w + dx] >= v) n++; if (n < 5) hgt[i] = v - 1; }
  for (let i = 0; i < w * h; i++) if (T_BLOCK[t[i]] || t[i] === T.BRIDGE || t[i] === T.SBRIDGE || t[i] === T.SAND) { hgt[i] = 0; fixed[i] = 0; }
  const fixZone = (cx, cy, r) => { const L = hgt[I(clamp(cx, 0, w - 1), clamp(cy, 0, h - 1))]; for (let y = cy - r; y <= cy + r; y++) for (let x = cx - r; x <= cx + r; x++) if (inb(x, y) && (x - cx) ** 2 + (y - cy) ** 2 <= r * r + r && fixed[I(x, y)] < 0) { hgt[I(x, y)] = L; fixed[I(x, y)] = L; } };
  for (const st of starts) fixZone(st[0], st[1], 8);
  for (const m of mines) fixZone(m.x + 1, m.y + 1, 2);
  for (const q of sites) fixZone(q.x + 1, q.y + 1, 2);
  for (let it = 0; it < 12; it++) { let ch = 0; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = I(x, y); if (fixed[i] >= 0) continue; let mn = 9, mx = 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { if (!dx && !dy || !inb(x + dx, y + dy)) continue; const q = hgt[I(x + dx, y + dy)]; if (q < mn) mn = q; if (q > mx) mx = q; } let v = hgt[i]; if (v > mn + 1) v = mn + 1; if (v < mx - 1) v = mx - 1; if (v !== hgt[i]) { hgt[i] = v; ch++; } } if (!ch) break; }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = I(x, y), v = hgt[i]; if (!v) continue; for (let dy = -1; dy <= 1 && !cliff[i]; dy++) for (let dx = -1; dx <= 1; dx++) { if (!inb(x + dx, y + dy)) continue; if (hgt[I(x + dx, y + dy)] < v) { cliff[i] = 1; break; } } }
  const makeRamp = i => { if (!cliff[i]) return; cliff[i] = 0; ramp[i] = 1; hgt[i] = Math.max(0, hgt[i] - 1); dec[i] = -1; };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = I(x, y); if (!cliff[i]) continue; let nearRoad = false; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (inb(x + dx, y + dy) && roadCells[I(x + dx, y + dy)] && !cliff[I(x + dx, y + dy)] || roadCells[i]) nearRoad = true; if (roadCells[i] || nearRoad && hash2(x, y, S) < 0.85) makeRamp(i); }
  // ---- decor ----
  const rule = (k, p) => decorRules.push({ k: D(k), p });
  switch (regionId) {
    case 'shire': rule('oak', (x, y) => n2(x, y) > 0.6 ? 0.45 : 0.015); rule('bush', () => 0.035); rule('birch', (x, y) => n3(x, y) > 0.7 ? 0.2 : 0); rule('rock', () => 0.006); break;
    case 'trollshaws': rule('pine', (x, y) => n2(x, y) > 0.55 ? 0.42 : 0.03); rule('dead', () => 0.012); rule('rock', () => 0.03); rule('cliff', (x, y) => n1(x, y) > 0.68 ? 0.35 : 0); break;
    case 'rivendell': rule('birch', (x, y) => n2(x, y) > 0.58 ? 0.4 : 0.02); rule('oak', (x, y) => n3(x, y) > 0.66 ? 0.3 : 0); rule('ruin', () => 0.008); rule('rock', () => 0.012); rule('cliff', (x, y) => (x < 4 || x > w - 5) ? 0.5 : 0); break;
    case 'misty': rule('cliff', (x, y) => { const r = Math.abs(n1(x, y) - 0.5); return r < 0.05 ? 0.75 : (n3(x, y) > 0.7 ? 0.3 : 0.01); }); rule('snowpine', (x, y) => n2(x, y) > 0.58 ? 0.35 : 0.02); rule('snowrock', () => 0.04); break;
    case 'mirkwood': rule('dark', (x, y) => t[I(x, y)] === T.DGRASS ? 0.05 : 0.55); rule('dead', () => 0.01); rule('rock', () => 0.01); break;
    case 'erebor': rule('cliff', (x, y) => (x + y < 14 || n1(x, y) > 0.66) ? 0.45 : 0.005); rule('pine', (x, y) => n2(x, y) > 0.62 ? 0.3 : 0.01); rule('rock', () => 0.03); break;
    case 'rohan': rule('gbush', () => 0.025); rule('rock', () => 0.015); rule('oak', (x, y) => n3(x, y) > 0.72 ? 0.35 : 0); break;
    case 'gondor': rule('oak', (x, y) => n3(x, y) > 0.68 ? 0.35 : 0.005); rule('ruin', () => 0.01); rule('statue', () => 0.004); rule('bush', () => 0.015); break;
    case 'deadmarsh': rule('snag', () => 0.06); rule('dead', () => 0.02); rule('rock', () => 0.008); break;
    case 'mordor': rule('ashrock', () => 0.04); rule('lavarock', () => 0.015); rule('cliff', (x, y) => n1(x, y) > 0.66 ? 0.4 : 0.01); rule('snag', () => 0.01); break;
  }
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
    const i = I(x, y); if (clearZone[i] || roadCells[i] || cliff[i] || ramp[i] || T_BLOCK[t[i]] || t[i] === T.BRIDGE || t[i] === T.SBRIDGE || t[i] === T.FARM) continue;
    for (const r of decorRules) { if (R() < r.p(x, y)) { dec[i] = r.k; decv[i] = Math.floor(R() * 3); break; } }
  }
  // ---- connectivity: carve to unreachable starts/mines ----
  const pass = i => !T_BLOCK[t[i]] && dec[i] < 0 && !cliff[i];
  const flood = () => { const seen = new Uint8Array(w * h), q = [I(starts[0][0], starts[0][1])]; seen[q[0]] = 1; while (q.length) { const i = q.pop(), x = i % w, y = (i / w) | 0; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy; if (!inb(nx, ny)) continue; const j = I(nx, ny); if (!seen[j] && pass(j)) { seen[j] = 1; q.push(j); } } } return seen; };
  let seen = flood();
  const targets = starts.map(s => [s[0], s[1]]).concat(mines.map(m => [m.x - 1, m.y - 1]), sites.map(q => [q.x - 1, q.y + 2]));
  for (const [tx, ty] of targets) {
    if (seen[I(clamp(tx, 0, w - 1), clamp(ty, 0, h - 1))]) continue;
    const L = hyp(center[0] - tx, center[1] - ty) | 0;
    for (let s = 0; s <= L; s++) { const x = Math.round(lerp(tx, center[0], s / L)), y = Math.round(lerp(ty, center[1], s / L)); for (const [dx, dy] of [[0, 0], [1, 0], [0, 1]]) { const xx = x + dx, yy = y + dy; if (!inb(xx, yy)) continue; const j = I(xx, yy); dec[j] = -1; if (T_BLOCK[t[j]]) { t[j] = bridgeT; hgt[j] = 0; } makeRamp(j); } }
    seen = flood();
  }
  // border cliffs (mountain frame)
  // ramp corner heights (top, right, bottom, left) so ramps slope up toward the plateau
  const rc = new Uint8Array(w * h * 4);
  for (let i = 0; i < w * h; i++) { if (!ramp[i]) continue; const x = i % w, y = (i / w) | 0, L = hgt[i];
    [[x, y], [x + 1, y], [x + 1, y + 1], [x, y + 1]].forEach(([cx, cy], k) => { let up = false; for (const [tx, ty] of [[cx - 1, cy - 1], [cx, cy - 1], [cx - 1, cy], [cx, cy]]) { if (!inb(tx, ty)) continue; const j = I(tx, ty); if (j !== i && !ramp[j] && !cliff[j] && hgt[j] > L) up = true; } rc[i * 4 + k] = up ? L + 1 : L; }); }
  return { w, h, t, dec, decv, mines, sites, starts, hgt, cliff, ramp, rc, region: regionId, seed, size: size || (REGION[regionId] && REGION[regionId].size) || 'N' };
}

// ---- terrain bake: per-pixel isometric terrain with noisy borders ----
const LP = 12, MTOP = 44;
const ROCK = {
  shire: ['#4a3a26', '#5e4a30', '#725a3a', '#8a7048'], trollshaws: ['#3e3a34', '#524c44', '#686056', '#7e766a'], rivendell: ['#5a5448', '#706858', '#888070', '#a09888'],
  misty: ['#4a4e58', '#5e626e', '#767a86', '#9094a0'], mirkwood: ['#261e16', '#342a1e', '#443828', '#544632'], erebor: ['#4a4440', '#5e5650', '#746a62', '#8a8076'],
  rohan: ['#5e4c36', '#745e42', '#8a7250', '#a08860'], gondor: ['#5a5448', '#6e675a', '#847c6c', '#9a927e'], deadmarsh: ['#2e2c20', '#3c3a2a', '#4c4834', '#5c5840'],
  mordor: ['#1a1614', '#26201c', '#342c26', '#423830']
};
function bakeTerrain(M) {
  const w = M.w, h = M.h, WW = (w + h) * 16, HH = (w + h) * 8 + 16, CH = HH + MTOP, out = mkC(WW, CH), ox = out.getContext('2d'), STRIP = 96;
  const pal = TPAL.map(p => p.map(c => C(c)));
  if (M.region === 'mordor') pal[T.ROCK] = ['#2e2a28', '#3a3532', '#46403c', '#524a44'].map(c => C(c));
  if (M.region === 'deadmarsh') pal[T.DGRASS] = ['#2e3a24', '#36442a', '#3e4c30', '#465436'].map(c => C(c));
  const S = M.seed * 13 + 5, void0 = C('#0a0a0c');
  const tAt = (x, y) => M.t[clamp(y, 0, h - 1) * w + clamp(x, 0, w - 1)];
  const hg = M.hgt || new Uint8Array(w * h), cl = M.cliff || new Uint8Array(w * h), rp = M.ramp || new Uint8Array(w * h), RC = M.rc || new Uint8Array(w * h * 4);
  const RK = (ROCK[M.region] || ROCK.trollshaws).map(c => C(c)), RKd = RK.map(c => mulC(c, 0.72)), deep = C('#100c0a');
  const flat = (X, Y) => {
    const Xp = X - h * 16; const fx = (Xp / 16 + Y / 8) / 2, fy = (Y / 8 - Xp / 16) / 2;
    if (fx < 0 || fy < 0 || fx >= w || fy >= h) return void0;
    const jx = (vnoise(X * 0.11, Y * 0.22, S) - 0.5) * 0.7, jy = (vnoise(X * 0.11 + 50, Y * 0.22, S) - 0.5) * 0.7;
    const tt = tAt(Math.floor(fx + jx), Math.floor(fy + jy));
    const p = pal[tt];
    let v = vnoise(X * 0.18, Y * 0.36, S + tt) * 0.65 + hash2(X >> 1, Y, S) * 0.35;
    let idx = clamp(Math.floor(v * 4.2 - 0.3), 0, 3);
    if (tt === T.FARM) { const row = Math.floor((Y + 0.5 * X) / 3) % 2; idx = row ? (v > 0.5 ? 3 : 2) : (v > 0.55 ? 1 : 0); }
    if (tt === T.PAVED || tt === T.SBRIDGE) { const k1 = (Y + 0.5 * X), k2 = (Y - 0.5 * X); if (((k1 % 6) + 6) % 6 < 1 || ((k2 % 8) + 8) % 8 < 1) idx = 0; else idx = v > 0.5 ? 3 : 2; }
    if (tt === T.BRIDGE) { const k = Math.floor((Y + 0.5 * X) / 2); idx = k % 3 === 0 ? 0 : (v > 0.5 ? 3 : 2); }
    if (tt === T.WATER || tt === T.BOG) { const sh = tAt(Math.floor(fx + jx * 0.4 + 0.25), Math.floor(fy + jy * 0.4 + 0.25)); idx = clamp(Math.floor(v * 3), 0, 2); if (!T_BLOCK[sh] && sh !== T.BRIDGE) idx = 3; }
    if (tt === T.LAVA) { idx = clamp(Math.floor(vnoise(X * 0.25, Y * 0.5, S) * 4.4 - 0.2), 0, 3); }
    let c = p[idx];
    // tiny ground details
    const hd = hash2(X, Y, S + 99);
    if ((tt === T.GRASS || tt === T.DGRASS) && hd < 0.004) c = C(pick(['#e8e070', '#f0f0f0', '#d070c0', '#e06050'], () => hash2(X, Y, 3)));
    if ((tt === T.GRASS || tt === T.DGRASS || tt === T.DRY) && hd > 0.985) c = p[0];
    if (tt === T.ASH && hd < 0.002) c = C('#ff6020');
    if ((tt === T.DIRT || tt === T.ROCK) && hd < 0.006) c = C('#a8a090');
    if (tt === T.FOREST && hd < 0.003) c = C('#c83828');
    const e = Math.min(fx, fy, w - fx, h - fy); if (e < 0.35) c = (255 << 24 | ((c >> 16 & 255) * 0.5) << 16 | ((c >> 8 & 255) * 0.5) << 8 | ((c & 255) * 0.5)) >>> 0;
    return c;
  };
  const kind = new Uint8Array(WW * STRIP), lvb = new Uint8Array(WW * STRIP), ddb = new Uint8Array(WW * STRIP), dbb = new Uint8Array(WW * STRIP), ttb = new Uint8Array(WW * STRIP), offb = new Uint8Array(WW * STRIP);
  const elev = []; for (let i = 0; i < w * h; i++) if (hg[i] > 0 || rp[i]) elev.push(i);
  elev.sort((a, b) => ((a % w) + ((a / w) | 0)) - ((b % w) + ((b / w) | 0)) || (a % w) - (b % w));
  let wy0 = 0, wy1 = 0;
  const fill = (pts, cb) => {
    let mn = 1e9, mx = -1e9; for (const q of pts) { if (q[1] < mn) mn = q[1]; if (q[1] > mx) mx = q[1]; }
    const ya = Math.max(wy0, Math.ceil(mn - 0.5)), yb = Math.min(wy1 - 1, Math.ceil(mx - 0.5)), n = pts.length;
    for (let Y = ya; Y <= yb; Y++) { const sy = Y + 0.5, xs = [];
      for (let k = 0; k < n; k++) { const A = pts[k], B = pts[(k + 1) % n]; if ((A[1] <= sy && B[1] > sy) || (B[1] <= sy && A[1] > sy)) xs.push(A[0] + (sy - A[1]) / (B[1] - A[1]) * (B[0] - A[0])); }
      xs.sort((p, q) => p - q);
      for (let k = 0; k + 1 < xs.length; k += 2) { const xa = Math.max(0, Math.ceil(xs[k] - 0.5)), xb = Math.min(WW - 1, Math.ceil(xs[k + 1] - 0.5) - 1); for (let X = xa; X <= xb; X++) cb(X, Y, (Y - wy0) * WW + X); } }
  };
  const lvAt = (x, y) => (x < 0 || y < 0 || x >= w || y >= h) ? 0 : hg[y * w + x];
  const prism = (i) => {
    const x = i % w, y = (i / w) | 0, cx = (x - y) * 16 + h * 16, cy = (x + y) * 8, tt = M.t[i];
    const isR = rp[i], L = hg[i];
    const eA = (isR ? RC[i * 4] : L) * LP, eB = (isR ? RC[i * 4 + 1] : L) * LP, eC = (isR ? RC[i * 4 + 2] : L) * LP, eD = (isR ? RC[i * 4 + 3] : L) * LP;
    const face = (P0, P1, e0, e1, en, k) => { if (e0 <= en && e1 <= en) return; const slope = (P1[1] - P0[1]) / (P1[0] - P0[0]);
      fill([[P0[0], P0[1] - e0], [P1[0], P1[1] - e1], [P1[0], P1[1] - en], [P0[0], P0[1] - en]], (X, Y, j) => { const t2 = (X - P0[0]) / (P1[0] - P0[0]), eT = e0 + (e1 - e0) * t2, yE = P0[1] + (X - P0[0]) * slope - eT; kind[j] = k; ddb[j] = clamp(Y - yE, 0, 255); dbb[j] = clamp(yE + (eT - en) - Y, 0, 255); ttb[j] = tt; lvb[j] = L; }); };
    const D = [cx - 16, cy + 8], Cc = [cx, cy + 16], B = [cx + 16, cy + 8], A = [cx, cy];
    face(D, Cc, eD, eC, lvAt(x, y + 1) * LP + (rp[(y + 1) * w + x] && y + 1 < h ? 0 : 0), 2);
    face(Cc, B, eC, eB, lvAt(x + 1, y) * LP, 3);
    const off = Math.round((eA + eB + eC + eD) / 4);
    fill([[A[0], A[1] - eA], [B[0], B[1] - eB], [Cc[0], Cc[1] - eC], [D[0], D[1] - eD]], (X, Y, j) => { kind[j] = isR ? 4 : (cl[i] ? 5 : 1); lvb[j] = L; ttb[j] = tt; offb[j] = isR ? off : L * LP; });
  };
  for (let Y0 = 0; Y0 < CH; Y0 += STRIP) {
    kind.fill(0); wy0 = Y0 - MTOP; wy1 = wy0 + STRIP;
    for (const i of elev) { const x = i % w, y = (i / w) | 0, iy = (x + y) * 8; if (iy + 16 < wy0 || iy - 4 * LP > wy1) continue; prism(i); }
    const id = ox.createImageData(WW, STRIP), d32 = new Uint32Array(id.data.buffer);
    for (let yy = 0; yy < STRIP; yy++) { const Y = wy0 + yy; if (Y0 + yy >= CH) break; for (let X = 0; X < WW; X++) {
      const j = yy * WW + X, k = kind[j]; let c;
      if (k === 0) { c = Y < 0 ? void0 : flat(X, Y); let sh = 0; for (let q = 1; q <= 4 && yy - q >= 0; q++) { const kk = kind[j - q * WW]; if (kk === 2 || kk === 3) { sh = q; break; } } if (sh) c = mulC(c, 0.62 + sh * 0.07); }
      else if (k === 1 || k === 5) { c = flat(X, Y + offb[j]); c = mulC(c, 1 + 0.1 * lvb[j]); if (yy + 2 < STRIP) { const k1 = kind[j + WW], k2 = kind[j + 2 * WW]; if (k1 === 2 || k1 === 3) c = mulC(c, 1.35); else if (k2 === 2 || k2 === 3) c = mulC(c, 1.15); } if (k === 5) { const hh = hash2(X, Y, 7); if (hh < 0.05) c = mulC(c, 0.8); } }
      else if (k === 4) { c = flat(X, Y + offb[j]); if (((Y + (X >> 1)) & 3) === 0) c = mulC(c, 0.8); else c = mulC(c, 1.04); }
      else { const dd = ddb[j], db = dbb[j], left = k === 2; const P = left ? RK : RKd;
        if (dd < 2) c = mulC(pal[ttb[j]][dd ? 1 : 2], left ? 1 : 0.85);
        else { const row = Math.floor(dd / 3 + vnoise(X * 0.3, 0, 3) * 1.5); let v = vnoise(X * 0.35, row * 1.7, 11) * 0.7 + hash2(X, Y, 5) * 0.3; let ix = clamp(Math.floor(v * 4.4 - 0.4), 0, 3); if ((dd % 3) === 0) ix = Math.max(0, ix - 1); c = P[ix]; if (hash2(X >> 1, row, 9) < 0.06) c = P[0]; if (db < 2) c = mulC(c, 0.7); if (M.region === 'misty' && dd < 4 && hash2(X, Y, 2) < 0.5) c = C('#e8eef4'); if (M.region === 'mordor' && hash2(X, row, 4) < 0.012) c = C('#ff5a18'); } }
      d32[j] = c;
    } }
    ox.putImageData(id, 0, Y0);
  }
  // baked decals (non-blocking)
  const dR = mulberry32(M.seed + 77), reg = M.region;
  const dpb = { set: (x, y, c) => { ox.fillStyle = c; ox.fillRect(Math.round(x), Math.round(y), 1, 1); }, line: (x0, y0, x1, y1, c) => { ox.fillStyle = c; const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) | 0; for (let i = 0; i <= n; i++) ox.fillRect(Math.round(x0 + (x1 - x0) * i / (n || 1)), Math.round(y0 + (y1 - y0) * i / (n || 1)), 1, 1); } };
  for (let k = 0; k < 900 * (w * h / 4096); k++) {
    const x = Math.floor(dR() * w), y = Math.floor(dR() * h), tt = M.t[y * w + x]; const ddx = dR(), ddy = dR(); if (T_BLOCK[tt] || cl[y * w + x] || rp[y * w + x]) continue;
    const sx = (x - y) * 16 + h * 16 + (ddx - 0.5) * 18, sy = (x + y) * 8 + 8 + (ddy - 0.5) * 8 + MTOP - hg[y * w + x] * LP;
    if (reg === 'deadmarsh' || (reg === 'mirkwood' && dR() < 0.3)) { for (let j = 0; j < 4; j++) dpb.line(sx + j * 2, sy, sx + j * 2 + (dR() < 0.5 ? -1 : 1), sy - 4 - dR() * 3, j % 2 ? '#5a6a3a' : '#7a8a4a'); }
    else if (reg === 'mordor' && dR() < 0.25) { dpb.set(sx, sy, '#e0d8c8'); dpb.set(sx + 1, sy, '#e0d8c8'); dpb.set(sx + 3, sy + 1, '#c8c0b0'); dpb.set(sx + 2, sy - 1, '#e8e0d0'); }
    else if (reg === 'mirkwood') { dpb.set(sx, sy, '#c83828'); dpb.set(sx + 1, sy, '#e04838'); dpb.set(sx, sy + 1, '#e8e0d0'); }
    else if (tt === T.GRASS || tt === T.DGRASS || tt === T.DRY) { const gc = tt === T.DRY ? '#d8c870' : '#6aaa44'; dpb.set(sx, sy, gc); dpb.set(sx + 1, sy - 1, gc); dpb.set(sx + 2, sy, gc); dpb.set(sx - 1, sy - 1, shade(gc, 0.8)); }
    else if (tt === T.SNOW) { dpb.set(sx, sy, '#ffffff'); dpb.set(sx + 1, sy, '#b8c8d8'); }
    else { dpb.set(sx, sy, '#8a8478'); dpb.set(sx + 1, sy, '#5a564e'); }
  }
  const c = out;
  const mm = mkC(128, 64), mx = mm.getContext('2d'); mx.imageSmoothingEnabled = true; mx.drawImage(c, 0, MTOP, WW, HH - 16, 0, 0, 128, 64);
  return { c, mm, WW, HH, MT: MTOP };
}
