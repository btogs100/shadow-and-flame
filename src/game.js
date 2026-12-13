// ===================== GAME: state, entities, simulation =====================
let G = null;
const isoX = (x, y) => (x - y) * 16 + G.h * 16, isoY = (x, y) => (x + y) * 8;
function lvlAt(x, y) { x = clamp(Math.floor(x), 0, G.w - 1); y = clamp(Math.floor(y), 0, G.h - 1); return G.hgt[y * G.w + x]; }
function elevAt(x, y) {
  const tx = clamp(Math.floor(x), 0, G.w - 1), ty = clamp(Math.floor(y), 0, G.h - 1), i = ty * G.w + tx;
  if (!G.ramp[i]) return G.hgt[i] * LP;
  const fx = clamp(x - tx, 0, 1), fy = clamp(y - ty, 0, 1), c = G.rc, k = i * 4;
  return (c[k] * (1 - fx) * (1 - fy) + c[k + 1] * fx * (1 - fy) + c[k + 2] * fx * fy + c[k + 3] * (1 - fx) * fy) * LP;
}
function toScreen(x, y, e) { if (e === undefined) e = elevAt(x, y); return [isoX(x, y) - G.cam.x, isoY(x, y) - G.cam.y - e]; }
function toWorldFlat(sx, sy) { const X = sx + G.cam.x - G.h * 16, Y = sy + G.cam.y; return [(X / 16 + Y / 8) / 2, (Y / 8 - X / 16) / 2]; }
function toWorld(sx, sy) {
  for (let L = 3; L >= 1; L--) { const [fx, fy] = toWorldFlat(sx, sy + L * LP); if (fx < 0 || fy < 0 || fx >= G.w || fy >= G.h) continue; const i = Math.floor(fy) * G.w + Math.floor(fx); if (G.hgt[i] === L || (G.ramp[i] && (G.hgt[i] === L || G.hgt[i] === L - 1))) return [fx, fy]; }
  return toWorldFlat(sx, sy);
}
const alive = e => e && !e.dead && !e.remove;
// owners: 0..7 players, -1 the wild (creeps, hostile to everyone), -2 inert neutral things (mines, unheld shrines)
function isEnemy(a, b) { if (a === b || a < -1 || b < -1) return false; if (a < 0 || b < 0) return true; return G.players[a].team !== G.players[b].team; }
function isAlly(a, b) { return a >= 0 && b >= 0 && G.players[a].team === G.players[b].team; }
function ecx(e) { return e.k === 'u' ? e.x : e.tx + e.n / 2; }
function ecy(e) { return e.k === 'u' ? e.y : e.ty + e.n / 2; }
function distE(u, e) {
  if (e.k === 'u') return Math.max(0, hyp(u.x - e.x, u.y - e.y) - e.def.size);
  const dx = Math.max(e.tx - u.x, 0, u.x - (e.tx + e.n)), dy = Math.max(e.ty - u.y, 0, u.y - (e.ty + e.n)); return hyp(dx, dy);
}
function distPE(x, y, e) { if (e.k === 'u') return hyp(x - e.x, y - e.y); const dx = Math.max(e.tx - x, 0, x - (e.tx + e.n)), dy = Math.max(e.ty - y, 0, y - (e.ty + e.n)); return hyp(dx, dy); }

function newGame(cfg) {
  const M = genMap(cfg.region, cfg.seed || 1, cfg.mapSize); SR = mulberry32((cfg.seed || 1) * 7919 + 13);
  pfInit(M.w, M.h);
  G = {
    cfg, M, w: M.w, h: M.h, t: M.t, block: new Uint8Array(M.w * M.h), bmap: new Int32Array(M.w * M.h), ents: [], byId: new Map(), nid: 1,
    players: [], scrap: [], time: 0, tick: 0, cam: { x: 0, y: 0 }, parts: [], projs: [], msgs: [], decals: [], ruins: [], marks: [], pings: [], sel: [], groups: {},
    hgt: M.hgt, cliff: M.cliff, ramp: M.ramp, rc: M.rc, vis: new Uint8Array(M.w * M.h), exp: new Uint8Array(M.w * M.h), speed: cfg.speed || 1, pathBudget: 0, over: null, lastAlert: -99, region: REGION[cfg.region],
    hash: null, hw: M.w >> 1, hh: M.h >> 1, human: -1, units: [], blds: [], minesL: [], paused: false
  };
  for (let i = 0; i < M.w * M.h; i++) if (T_BLOCK[M.t[i]] || M.dec[i] >= 0 || M.cliff[i]) G.block[i] = 1;
  G.ter = bakeTerrain(M);
  G.hash = Array.from({ length: G.hw * G.hh }, () => []);
  // mines
  for (const m of M.mines) { const e = { id: G.nid++, k: 'm', owner: -2, tx: m.x, ty: m.y, lvl: M.hgt[(m.y + 1) * M.w + m.x + 1], n: 2, gold: m.gold, max: m.gold, hp: 1, maxhp: 1 }; addEnt(e); markFoot(e, 2); }
  // players
  const n = cfg.slots.length; const order = n === 2 ? [0, 1] : n === 3 ? [0, 1, 2] : [0, 1, 2, 3];
  cfg.slots.forEach((s, i) => {
    const P = { id: i, f: s.faction, F: FACTIONS[s.faction], team: s.team > 0 ? s.team : 100 + i, col: TEAM_COLORS[s.color].c, cname: TEAM_COLORS[s.color].n, human: s.type === 'human', diff: s.diff || 'normal', gold: cfg.gold || 600,
      pop: 0, popCap: 0, up: {}, tech: {}, xp: 0, lvl: 1, pts: 1, pw: {}, rallyT: 0, hornT: 0, alive: true, ai: null, stats: { trained: 0, lost: 0, kills: 0, bkills: 0, blost: 0, gold: 0 }, start: M.starts[order[i]] };
    if (P.human && G.human < 0) G.human = i;
    G.players.push(P);
  });
  if (cfg.mp) G.human = cfg.mp.me; if (G.human < 0) G.human = 0;
  G.players[-1] = G.players[-2] = { id: -1, f: 'wild', F: FACTIONS.wild, team: -1, col: NT_COL, cname: 'WILD', human: false, diff: 'normal', gold: 0, pop: 0, popCap: 0, up: {}, tech: {}, xp: 0, lvl: 1, pts: 0, pw: {}, rallyT: 0, hornT: 0, alive: true, ai: null, stats: { trained: 0, lost: 0, kills: 0, bkills: 0, blost: 0, gold: 0 }, start: [0, 0] };
  for (const P of G.players) {
    const [sx, sy] = P.start, fx = sx > G.w / 2, fy = sy > G.h / 2, hn = bdef(P.f, P.F.start.hall).sz;
    // mirrored for starts on the far side, so every corner starts with the same layout
    const hq = placeBld(P.id, P.F.start.hall, fx ? sx - hn + 2 : sx - 1, fy ? sy - hn + 2 : sy - 1, true);
    for (let k = 0; k < 4; k++) { const ox = 2 + (k % 2) + Math.max(0, hn - 3), oy = 2 + (k >> 1) + Math.max(0, hn - 3); const sp = nearestFree(fx ? sx - ox : sx + ox, fy ? sy - oy : sy + oy); spawnUnit(P.id, P.f + '_' + P.F.start.worker, sp[0] + 0.5, sp[1] + 0.5); }
    if (!P.human) P.ai = aiNew(P); else autoGather(G.units.filter(u => u.owner === P.id), sx, sy);
    if (cfg.diffBonus && !P.human) P.gold += cfg.diffBonus;
  }
  if (cfg.neutrals !== false) spawnNeutrals();
  const H = G.players[G.human];
  centerCam(H.start[0] + 0.5, H.start[1] + 0.5);
  if (cfg.reveal) G.exp.fill(1);
  weatherInit(); computeFog(); recalcPop();
  msg('THE BATTLE FOR ' + G.region.name + ' BEGINS', '#f0d070');
  return G;
}
function addEnt(e) { G.ents.push(e); G.byId.set(e.id, e); if (e.k === 'u') G.units.push(e); else if (e.k === 'b') G.blds.push(e); else G.minesL.push(e); return e; }
function markFoot(e, v) { for (let y = e.ty; y < e.ty + e.n; y++) for (let x = e.tx; x < e.tx + e.n; x++) { const i = y * G.w + x; if (v) { G.block[i] = 2; G.bmap[i] = e.id; } else { G.block[i] = (T_BLOCK[G.t[i]] || G.M.dec[i] >= 0 || G.cliff[i]) ? 1 : 0; G.bmap[i] = 0; } } }
function centerCam(x, y) { G.cam.x = isoX(x, y) - VW / ZOOM / 2; G.cam.y = isoY(x, y) - VIEW_H / ZOOM / 2; clampCam(); }
function clampCam() { const WW = G.ter.WW, HH = G.ter.HH; const vw = VW / ZOOM, vh = VIEW_H / ZOOM; G.cam.x = vw > WW + 80 ? (WW - vw) / 2 : clamp(G.cam.x, -40, WW - vw + 40); G.cam.y = vh > HH + 100 ? (HH - vh) / 2 : clamp(G.cam.y, -60, HH - vh + 40); }

function spawnUnit(owner, id, x, y) {
  const d = UDEF[id]; const P = G.players[owner];
  const hp0 = baseHP(P, d);
  const u = { id: G.nid++, k: 'u', owner, def: d, x, y, hp: hp0, maxhp: hp0, fx: 1, cd: 0, anim: Math.random(), atkAnim: 0, hitT: -1, path: null, pi: 0, order: null, target: null, carry: 0, kills: 0, rank: 0, scanT: SR() * 0.5, repathT: 0, flash: 0, moving: false, buffT: 0, fearT: 0, stuckT: 0, lx: x, ly: y, col: P.col };
  addEnt(u); return u;
}
function placeBld(owner, type, tx, ty, done) {
  const P = G.players[owner], B = bdef(P.f, type);
  let hp = B.hp * (P.F.bhp || 1) * (P.tech.d2 ? 1.25 : 1) * (P.up.masonry ? 1.4 : 1);
  const b = { id: G.nid++, k: 'b', owner, type, tx, ty, lvl: G.hgt[ty * G.w + tx], n: B.sz, B, hp: done ? hp : hp * 0.1, maxhp: hp, built: done ? 1 : 0, queue: [], rally: null, cd: 0, flash: 0, col: P.col, fk: P.f, seen: false, fireT: 0 };
  if (B.pit) { const m = G.minesL.find(m => m.tx === tx && m.ty === ty); if (m) { m.pit = b; b.mine = m; } }
  if (B.act) b.actCD = 0;
  addEnt(b); markFoot(b, 2);
  // push units out of footprint
  for (const u of G.units) if (alive(u) && u.x >= tx - 0.2 && u.x <= tx + b.n + 0.2 && u.y >= ty - 0.2 && u.y <= ty + b.n + 0.2) { const f = nearestFree(Math.floor(u.x), Math.floor(u.y)); if (f) { u.x = f[0] + 0.5; u.y = f[1] + 0.5; u.path = null; } }
  return b;
}
function canPlace(owner, type, tx, ty, fog = true) {
  const B = bdef(G.players[owner].f, type); if (!B) return false; const n = B.sz; let L0 = -1;
  if (B.pit) { const m = G.minesL.find(m => m.tx === tx && m.ty === ty); if (!m || m.pit || m.gold <= 0) return false; if (fog && G.players[owner].human && !G.exp[(ty + 1) * G.w + tx + 1]) return false; for (const u of G.units) if (alive(u) && isEnemy(owner, u.owner) && distPE(u.x, u.y, m) < 0.5) return false; return true; }
  for (let y = ty; y < ty + n; y++) for (let x = tx; x < tx + n; x++) {
    if (x < 1 || y < 1 || x >= G.w - 1 || y >= G.h - 1) return false;
    const i = y * G.w + x; if (G.block[i] || G.ramp[i]) return false; if (L0 < 0) L0 = G.hgt[i]; else if (G.hgt[i] !== L0) return false; if (fog && G.players[owner].human && !G.exp[i]) return false;
    const tt = G.t[i]; if (tt === T.BRIDGE || tt === T.SBRIDGE) return false;
  }
  for (const u of G.units) if (alive(u) && isEnemy(owner, u.owner) && u.x >= tx - 0.5 && u.x <= tx + n + 0.5 && u.y >= ty - 0.5 && u.y <= ty + n + 0.5) return false;
  return true;
}
function bldCount(owner, type) { return G.blds.filter(b => b.owner === owner && b.type === type && alive(b)).length; }
function hasBld(owner, type) { return G.blds.some(b => b.owner === owner && b.type === type && alive(b) && b.built >= 1); }
function reqOk(owner, req) { return !req || hasBld(owner, req); }
function msg(t, col = '#f0e2b8') { G.msgs.push({ t, col, life: 6 }); if (G.msgs.length > 6) G.msgs.shift(); }
function recalcPop() {
  for (const P of G.players) { P.pop = 0; P.popCap = 0; }
  for (const u of G.units) if (alive(u)) G.players[u.owner].pop += u.def.pop;
  for (const b of G.blds) if (alive(b)) { const P = G.players[b.owner]; if (b.built >= 1 && b.B.pop) P.popCap += b.B.pop; const q = b.queue[0]; if (q && q.started && q.kind === 'unit') P.pop += UDEF[q.id].pop * (UDEF[q.id].batch || 1); }
  for (const P of G.players) P.popCap = Math.min(P.popCap, P.F.popMax || 150);
  for (const b of G.blds) if (alive(b) && b.B.nt === 'pop' && b.hold >= 0) G.players[b.hold].popCap += 10;
}
function unitCost(P, d) { return Math.round(d.cost * (d.batch || 1)); }

// ---------------- orders ----------------
function setPathTo(u, gx, gy, exact) {
  if (G.pathBudget <= 0) { u.needPath = [gx, gy, exact]; return; }
  G.pathBudget--; u.needPath = null;
  const p = findPath(Math.floor(u.x), Math.floor(u.y), Math.floor(gx), Math.floor(gy));
  if (!p) { u.path = null; return; }
  u.path = p.map(q => [q[0] + 0.5, q[1] + 0.5]); u.pi = 0;
  if (exact && u.path.length) { const last = u.path[u.path.length - 1]; if (Math.floor(last[0]) === Math.floor(gx) && Math.floor(last[1]) === Math.floor(gy) && walkable(Math.floor(gx), Math.floor(gy))) { last[0] = gx; last[1] = gy; } }
  u.goal = [gx, gy];
}
function approachTile(u, e) {
  const n = e.n, cands = [];
  for (let y = e.ty - 1; y <= e.ty + n; y++) for (let x = e.tx - 1; x <= e.tx + n; x++) {
    if (x >= e.tx && x < e.tx + n && y >= e.ty && y < e.ty + n) continue; if (!walkable(x, y)) continue;
    cands.push([x, y, hyp(x + 0.5 - u.x, y + 0.5 - u.y) + hash2(x, y, u.id) * 2.2]);
  }
  if (!cands.length) { const cx = clamp(u.x, e.tx - 0.5, e.tx + n + 0.5), cy = clamp(u.y, e.ty - 0.5, e.ty + n + 0.5); return nearestFree(Math.floor(cx), Math.floor(cy), u.x, u.y, 4) || [Math.floor(cx), Math.floor(cy)]; }
  cands.sort((a, b) => a[2] - b[2]); return cands[0];
}
function formation(units, x, y) {
  const n = units.length, cols = Math.ceil(Math.sqrt(n)), sp = 0.85, out = [];
  // sort by distance to keep things tidy
  const srt = units.slice().sort((a, b) => (a.x - x) ** 2 + (a.y - y) ** 2 - ((b.x - x) ** 2 + (b.y - y) ** 2));
  srt.forEach((u, i) => { let ox = (i % cols - (cols - 1) / 2) * sp, oy = (Math.floor(i / cols) - (Math.ceil(n / cols) - 1) / 2) * sp; let px = x + ox, py = y + oy; if (!walkable(Math.floor(px), Math.floor(py))) { const f = nearestFree(Math.floor(px), Math.floor(py), x, y, 4); if (f) { px = f[0] + 0.5; py = f[1] + 0.5; } else { px = x; py = y; } } out.push([u, px, py]); });
  return out;
}
function cmdMove(units, x, y, amove) {
  units = units.filter(u => u.k === 'u' && alive(u) && !u.inTunnel && !u.garr); if (!units.length) return; for (const u of units) { u.stance = false; u.hold = false; }
  for (const [u, px, py] of formation(units, x, y)) { u.order = { t: 'move', x: px, y: py, amove }; u.target = null; u.prevGather = null; setPathTo(u, px, py, true); }
}
function cmdAttack(units, tgt) { for (const u of units) if (u.k === 'u' && alive(u)) { u.order = { t: 'attack', tgt }; u.target = null; u.path = null; u.repathT = 0; } }
function cmdGather(units, mine) { for (const u of units) if (u.k === 'u' && u.def.role === 'worker' && !u.def.forage) { u.order = { t: 'gather', mine, ph: u.carry > 0 ? 'ret' : 'go' }; u.path = null; u.repathT = 0; } }
function cmdBuild(units, b) { for (const u of units) if (u.k === 'u' && u.def.role === 'worker') { const prev = u.order && u.order.t === 'gather' ? u.order.mine : null; u.order = { t: 'build', b }; u.prevGather = prev; u.path = null; u.repathT = 0; } }
function cmdReturn(units) { for (const u of units) if (u.k === 'u' && u.def.role === 'worker' && u.carry > 0) { u.order = u.def.forage ? { t: 'forage', tx: u.lastTree ? u.lastTree[0] : -1, ty: u.lastTree ? u.lastTree[1] : -1, ph: 'ret' } : { t: 'gather', mine: u.lastMine || null, ph: 'ret' }; u.path = null; } }
function isTree(i) { const d = G.M.dec[i]; return d >= 0 && TREE_SET[d] === 1; }
function cmdForage(units, tx, ty) { for (const u of units) if (u.k === 'u' && u.def.forage) { u.order = { t: 'forage', tx, ty, ph: u.carry > 0 ? 'ret' : 'go' }; u.path = null; u.repathT = 0; } }
function nearestTree(x, y, r, seed) {
  let best = null, bs = 1e9; const x0 = Math.max(1, Math.floor(x - r)), x1 = Math.min(G.w - 2, Math.floor(x + r)), y0 = Math.max(1, Math.floor(y - r)), y1 = Math.min(G.h - 2, Math.floor(y + r));
  for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) { const i = ty * G.w + tx; if (!isTree(i)) continue; if (!(walkable(tx + 1, ty) || walkable(tx - 1, ty) || walkable(tx, ty + 1) || walkable(tx, ty - 1))) continue; const s = hyp(tx + 0.5 - x, ty + 0.5 - y) + hash2(tx, ty, seed || 0) * 2.5; if (s < bs) { bs = s; best = [tx, ty]; } }
  return best;
}
function autoGather(units, x, y, r = 14) { const ws = units.filter(u => u.def.role === 'worker'); const fw = ws.filter(u => u.def.forage), mw = ws.filter(u => !u.def.forage); if (mw.length) { const m = nearestMine(x, y, r); if (m) cmdGather(mw, m); } for (const u of fw) { const d = nearestDrop(u); const t = nearestTree(d ? ecx(d) : x, d ? ecy(d) : y, r, u.id); if (t) cmdForage([u], t[0], t[1]); } }
function cmdStop(units) { for (const u of units) if (u.k === 'u') { u.order = null; u.path = null; u.target = null; } }
function trainUnit(b, role) {
  const P = G.players[b.owner], d = UDEF[P.f + '_' + role]; if (!d || d.summon) return 'NO SUCH UNIT';
  if (b.built < 1) return 'NOT YET BUILT';
  if (b.queue.length >= 6) return 'QUEUE FULL';
  if (d.req && !hasBld(P.id, d.req)) return 'REQUIRES ' + bname(P.f, d.req);
  if (d.reqUp && !P.up[d.reqUp]) return 'RESEARCH ' + UPGRADES[d.reqUp].name + ' FIRST';
  if (d.role === 'titan') { const n = G.units.filter(u => alive(u) && u.owner === P.id && u.def.role === 'titan').length + G.blds.reduce((a, bb) => a + (alive(bb) && bb.owner === P.id ? bb.queue.filter(q => q.id === d.id).length : 0), 0); if (n >= 2) return 'ONLY TWO TITANS MAY WALK AT ONCE'; }
  if (d.role === 'hero') { const has = G.units.some(u => alive(u) && u.owner === P.id && u.def.role === 'hero') || G.blds.some(bb => alive(bb) && bb.owner === P.id && bb.queue.some(q => q.id === d.id)); if (has) return 'ONLY ONE HERO MAY LEAD'; if (!hasBld(P.id, P.F.heroReq)) return 'REQUIRES ' + bname(P.f, P.F.heroReq); }
  const cost = unitCost(P, d); if (P.gold < cost) return 'NOT ENOUGH GOLD';
  P.gold -= cost; b.queue.push({ kind: 'unit', id: d.id, t: 0, cost, started: false }); return null;
}
function startUpgrade(b, k) {
  const P = G.players[b.owner], U = UPGRADES[k];
  if (P.up[k] || b.queue.some(q => q.id === k)) return 'ALREADY RESEARCHED';
  if (U.req && !hasBld(P.id, U.req)) return 'REQUIRES ' + bname(P.f, U.req);
  if (P.gold < U.cost) return 'NOT ENOUGH GOLD';
  if (b.queue.length >= 6) return 'QUEUE FULL';
  P.gold -= U.cost; b.queue.push({ kind: 'up', id: k, t: 0, cost: U.cost, started: true }); return null;
}
const SELL_TIME = 2.5;
function sellValue(b) { return Math.round((b.B.cost || 0) * 0.5 * clamp(b.hp / b.maxhp, 0.25, 1)); }
function sellBld(b) {
  if (!alive(b) || b.k !== 'b' || b.built < 1 || b.sellT != null) return;
  const P = G.players[b.owner];
  while (b.queue.length) cancelQueue(b);
  b.sellVal = sellValue(b); b.sellT = 0; b.built = 0.999; recalcPop();
  if (b.owner === G.human) { msg('SELLING ' + bname(b.fk, b.type) + ' FOR ' + b.sellVal + ' GOLD', '#ffe060'); sfx('click', 0.6); }
  for (const u of G.units) if (alive(u) && u.order && u.order.t === 'build' && u.order.b === b) u.order = null;
}
function finishSale(b) {
  const P = G.players[b.owner]; P.gold += b.sellVal; P.stats.gold += b.sellVal;
  b.hp = 0; b.dead = true; b.remove = true; markFoot(b, 0); unlinkBld(b); recalcPop();
  for (let i = 0; i < 8 * b.n; i++) G.parts.push({ x: b.tx + Math.random() * b.n, y: b.ty + Math.random() * b.n, z: 2, vx: (Math.random() - 0.5) * 0.6, vy: (Math.random() - 0.5) * 0.6, vz: 6 + Math.random() * 8, g: -2, life: 1.2, max: 1.2, col: '#9a8a76', sz: 3, smoke: 1 });
  if (b.owner === G.human) { msg(bname(b.fk, b.type) + ' SOLD  +' + b.sellVal + ' GOLD', '#ffe060'); sfx('ready', 0.6); G.parts.push({ x: b.tx + b.n / 2, y: b.ty + b.n / 2, z: 20, vx: 0, vy: 0, vz: 16, g: 0, life: 1.6, max: 1.6, col: '#ffe060', sz: 1, txt: '+' + b.sellVal }); }
}
function cancelQueue(b) { const q = b.queue.pop(); if (q) G.players[b.owner].gold += q.cost; }
function orderBuild(owner, workers, type, tx, ty, fog = true, queued = false) {
  const P = G.players[owner], B = bdef(P.f, type); if (!B) return 'NO SUCH BUILDING';
  if (!reqOk(owner, B.req) && !(B.hall && !G.blds.some(b => alive(b) && b.owner === owner && b.B.hall))) return 'REQUIRES ' + bname(P.f, B.req);
  if (B.max && bldCount(owner, type) >= B.max) return 'LIMIT REACHED: ' + B.max + ' ' + B.name;
  if (P.gold < B.cost) return 'NOT ENOUGH GOLD';
  if (!canPlace(owner, type, tx, ty, fog)) return 'CANNOT BUILD THERE';
  P.gold -= B.cost; const b = placeBld(owner, type, tx, ty, false); if (queued) { for (const w of workers) { if (w.order || (w.oq && w.oq.length)) { (w.oq = w.oq || []).push({ t: 'hb', g: b.id }); if (w.oq.length > 16) w.oq.shift(); } else cmdBuild([w], b); } } else cmdBuild(workers, b); if (B.trap) b.hid = 1; return b;
}

// ---------------- command layer: every player order passes through here (lockstep-safe) ----------------
const ids = list => list.map(e => e.id);
function cleanName(s) { return normTxt(String(s || '')).split('').filter(ch => FONT_SRC[ch] !== undefined).join('').trim().slice(0, 14); }
function issue(c) {
  for (const k of ['x', 'y']) if (typeof c[k] === 'number') c[k] = Math.round(c[k] * 100) / 100;
  if (MP.on && MP.g) mpQueue(c); else execCmd(G.human, c);
}
function ownEnts(list, pid) { return (Array.isArray(list) ? list : []).map(id => G.byId.get(id)).filter(e => e && alive(e) && e.owner === pid && !e.garr); }
function execCmd(pid, c) {
  const P = G.players[pid]; if (!P || !P.alive || !c || typeof c.t !== 'string') return;
  const E = id => { const e = G.byId.get(id); return e && alive(e) ? e : null; };
  const num = v => typeof v === 'number' && isFinite(v);
  const err = r => { if (typeof r === 'string' && pid === G.human) { msg(r, '#ff9060'); sfx('error', 0.5, 0.3); } };
  if (Array.isArray(c.u) && ORDER_CMDS[c.t]) {
    if (c.q === 1 && c.t !== 'bd' && c.t !== 'st' && c.t !== 'rt' && c.t !== 'hp') {
      const us = ownEnts(c.u, pid).filter(u => u.k === 'u'); const busy = us.filter(u => u.order || (u.oq && u.oq.length)), idle = us.filter(u => !busy.includes(u));
      if (busy.length) { let pts = null; if ((c.t === 'mv' || c.t === 'pt') && num(c.x) && num(c.y)) { pts = new Map(); for (const [u, px, py] of formation(busy, clamp(c.x, 0, G.w - 0.01), clamp(c.y, 0, G.h - 0.01))) pts.set(u, [px, py]); }
        for (const u of busy) { const q = { t: c.t, g: c.g, x: c.x, y: c.y, a: c.a ? 1 : 0 }; if (pts) { q.x = pts.get(u)[0]; q.y = pts.get(u)[1]; } (u.oq = u.oq || []).push(q); if (u.oq.length > 16) u.oq.shift(); } }
      if (!idle.length) return; c = Object.assign({}, c, { u: idle.map(u => u.id), q: 0 });
    } else if (c.t !== 'bd' || c.q !== 1) for (const u of ownEnts(c.u, pid)) if (u.k === 'u') { u.oq = null; if (c.t !== 'hp') u.hold = false; }
  }
  switch (c.t) {
    case 'hp': for (const u of ownEnts(c.u, pid)) if (u.k === 'u') { u.hold = true; u.order = null; u.path = null; u.target = null; u.moving = false; } break;
    case 'pt': if (num(c.x) && num(c.y)) { const us = ownEnts(c.u, pid).filter(u => u.k === 'u'); for (const [u, px, py] of formation(us, clamp(c.x, 0, G.w - 0.01), clamp(c.y, 0, G.h - 0.01))) startPatrol(u, px, py); } break;
    case 'mv': if (num(c.x) && num(c.y)) cmdMove(ownEnts(c.u, pid), clamp(c.x, 0, G.w - 0.01), clamp(c.y, 0, G.h - 0.01), !!c.a); break;
    case 'at': { const t = E(c.g); if (t && t.k !== 'm' && isEnemy(pid, t.owner)) cmdAttack(ownEnts(c.u, pid), t); break; }
    case 'ga': { const m = E(c.g); if (m && m.k === 'm') { const us = ownEnts(c.u, pid); cmdGather(us.filter(u => u.def.role === 'worker' && !u.def.forage), m); const o = us.filter(u => u.def.role !== 'worker'); if (o.length) cmdMove(o, m.tx + 1, m.ty + 3, false); } break; }
    case 'hb': { const b = E(c.g); if (b && b.k === 'b' && b.owner === pid && b.sellT == null) cmdBuild(ownEnts(c.u, pid).filter(u => b.built < 1 || u.def.repair), b); break; }
    case 'fg': if (num(c.x) && num(c.y) && isTree((c.y | 0) * G.w + (c.x | 0))) cmdForage(ownEnts(c.u, pid), c.x | 0, c.y | 0); break;
    case 'ab': useAbility(P, ownEnts(c.u, pid), c.k, num(c.x) ? c.x : 0, num(c.y) ? c.y : 0); break;
    case 'ba': { const b = E(c.g); if (b && b.k === 'b' && b.owner === pid) bldAct(b); break; }
    case 'tn': { const b = E(c.g); if (b && b.k === 'b' && b.owner === pid && b.B.tunnel) for (const u of ownEnts(c.u, pid)) if (u.k === 'u' && !u.def.big && !u.inTunnel) { u.order = { t: 'tunnel', b }; u.path = null; u.target = null; u.stance = false; } break; }
    case 'gr': { const b = E(c.g); if (b && b.k === 'b' && garrOk(pid, b)) for (const u of ownEnts(c.u, pid)) if (u.k === 'u' && canGarr(u)) { u.order = { t: 'garr', b }; u.path = null; u.target = null; u.stance = false; u.hold = false; } break; }
    case 'ex': { const b = E(c.g); if (b && b.k === 'b' && b.owner === pid && b.gar && b.gar.length) ejectAll(b, false); break; }
    case 'em': { const b = E(c.g); if (b && b.k === 'b' && b.owner === pid && b.B.tunnel && b.built >= 1) emerge(P, b); break; }
    case 'rt': cmdReturn(ownEnts(c.u, pid)); break;
    case 'st': cmdStop(ownEnts(c.u, pid)); break;
    case 'bd': if (typeof c.k === 'string' && bdef(P.f, c.k) && num(c.x) && num(c.y)) err(orderBuild(pid, ownEnts(c.u, pid).filter(u => u.k === 'u' && u.def.role === 'worker'), c.k, c.x | 0, c.y | 0, false, c.q === 1)); break;
    case 'tr': { const b = E(c.g); if (b && b.k === 'b' && b.owner === pid && (b.B.trains || []).includes(c.r)) err(trainUnit(b, c.r)); break; }
    case 'up': { const b = E(c.g); if (b && b.k === 'b' && b.owner === pid && (b.B.ups || []).includes(c.k)) err(startUpgrade(b, c.k)); break; }
    case 'cq': { const b = E(c.g); if (b && b.k === 'b' && b.owner === pid) { if (!num(c.i) || c.i < 0) cancelQueue(b); else { const r = b.queue.splice(c.i | 0, 1)[0]; if (r) P.gold += r.cost; } } break; }
    case 'sl': { const b = E(c.g); if (b && b.k === 'b' && b.owner === pid && !b.B.nt) sellBld(b); break; }
    case 'cb': { const b = E(c.g); if (b && b.k === 'b' && b.owner === pid && b.built < 1 && b.sellT == null) { P.gold += Math.round(b.B.cost * 0.75); kill(b, null); } break; }
    case 'rl': { const m = c.m ? E(c.m) : null; for (const b of ownEnts(c.u, pid)) if (b.k === 'b') b.rally = m && m.k === 'm' ? { x: m.tx + 1, y: m.ty + 1, mine: m } : (num(c.x) && num(c.y) ? { x: c.x, y: c.y } : b.rally); break; }
    case 'tech': if (TECH[c.k]) buyTech(P, c.k); break;
    case 'pw': if (typeof c.k === 'string') usePower(P, c.k, num(c.x) ? c.x : 0, num(c.y) ? c.y : 0); break;
    case 'nm': { const u = E(c.g); if (u && u.k === 'u' && u.owner === pid && typeof c.n === 'string') u.nick = cleanName(c.n) || null; break; }
    case 'gg': if (P.alive) { for (const b of G.blds) if (alive(b) && b.owner === pid) kill(b, null); for (const u of G.units) if (alive(u) && u.owner === pid) kill(u, null); } break;
  }
}
// ---------------- simulation ----------------
function rebuildHash() {
  for (const c of G.hash) c.length = 0;
  for (const u of G.units) { if (!alive(u) || u.inTunnel || u.garr) continue; const cx = clamp(Math.floor(u.x / 2), 0, G.hw - 1), cy = clamp(Math.floor(u.y / 2), 0, G.hh - 1); G.hash[cy * G.hw + cx].push(u); }
}
function unitsNear(x, y, r, fn) {
  const c0 = clamp(Math.floor((x - r) / 2), 0, G.hw - 1), c1 = clamp(Math.floor((x + r) / 2), 0, G.hw - 1), r0 = clamp(Math.floor((y - r) / 2), 0, G.hh - 1), r1 = clamp(Math.floor((y + r) / 2), 0, G.hh - 1);
  for (let cy = r0; cy <= r1; cy++) for (let cx = c0; cx <= c1; cx++) for (const u of G.hash[cy * G.hw + cx]) fn(u);
}
function findTarget(u, r) {
  let best = null, bs = 1e9; const d = u.def, siege = d.role === 'siege' && !d.smash && d.rng > 0;
  unitsNear(u.x, u.y, r, e => {
    if (!alive(e) || !isEnemy(u.owner, e.owner) || hiddenFrom(e, u.owner)) return; const dd = hyp(e.x - u.x, e.y - u.y); if (dd > r) return;
    if (e.owner === -1 && u.owner >= 0 && dd > 4 && !(e.target && alive(e.target) && isAlly(e.target.owner, u.owner))) return;
    if (d.minr && dd < d.minr) return;
    let s = dd + (e.def.role === 'worker' ? 1.5 : 0) + (siege ? 4 : 0); if (e.target === u || (e.order && e.order.tgt === u)) s -= 1.5; if (s < bs) { bs = s; best = e; }
  });
  for (const b of G.blds) { if (!alive(b) || !isEnemy(u.owner, b.owner) || hiddenFrom(b, u.owner)) continue; const dd = distE(u, b); if (dd > r) continue; const s = dd + (siege ? -3 : 3.5) + (b.B.wall ? 4 : 0) - (u.def.clear && b.gar && b.gar.length ? 6 : 0); if (s < bs) { bs = s; best = b; } }
  return best;
}
function attackRange(u, t) { const d = u.def; if (d.rng > 0) return d.rng + (lvlAt(u.x, u.y) > (t.k === 'u' ? lvlAt(t.x, t.y) : t.lvl || 0) ? 1 : 0); return 0.35 + d.size * 0.6 + (d.big ? 0.3 : 0); }
function face(u, x, y) { const sx = (x - u.x) - (y - u.y); if (Math.abs(sx) > 0.05) u.fx = sx > 0 ? 1 : -1; }
function moveStep(u, spdMul = 1) {
  if (u.needPath) { setPathTo(u, u.needPath[0], u.needPath[1], u.needPath[2]); if (u.needPath) { return false; } }
  if (!u.path || u.pi >= u.path.length) { u.moving = false; return true; }
  const wp = u.path[u.pi]; const dx = wp[0] - u.x, dy = wp[1] - u.y, dd = hyp(dx, dy);
  if (u.rootT > 0) { u.moving = false; return false; }
  let sp = u.def.spd * spdMul * unitSpd(u) * TICK; const tt = G.t[Math.floor(u.y) * G.w + Math.floor(u.x)]; if (tt === T.MUD || tt === T.SNOW) sp *= 0.85; if (tt === T.PATH || tt === T.PAVED || tt === T.DIRT) sp *= 1.08;
  if (dd <= sp + 0.02) { u.x = wp[0]; u.y = wp[1]; u.pi++; if (u.pi >= u.path.length) { u.path = null; u.moving = false; return true; } u.moving = true; return false; }
  const nx = u.x + dx / dd * sp, ny = u.y + dy / dd * sp;
  if (walkable(Math.floor(nx), Math.floor(ny))) { u.x = nx; u.y = ny; }
  else if (walkable(Math.floor(nx), Math.floor(u.y))) u.x = nx; else if (walkable(Math.floor(u.x), Math.floor(ny))) u.y = ny;
  else { u.path = null; u.stuckT += 1; }
  face(u, wp[0], wp[1]); u.moving = true; return false;
}
function fight(u, t) {
  if (!alive(t) || (t.k === 'u' && (t.inTunnel || t.garr)) || (t.k === 'b' && !isEnemy(u.owner, t.owner)) || hiddenFrom(t, u.owner)) { return false; }
  const d = u.def, r = attackRange(u, t), dd = distE(u, t);
  if (dd <= r) {
    u.path = null; u.moving = false; face(u, ecx(t), ecy(t));
    if (u.cd <= 0) { u.cd = d.cd * (0.9 + SR() * 0.2) * (u.stance ? 1.15 : 1); u.atkAnim = Math.min(0.45, d.cd * 0.6); u.hitT = u.atkAnim * 0.5; u.hitTgt = t; u.lastAtk = G.time; }
    return true;
  }
  if (u.stance || u.rootT > 0 || (u.hold && !u.order)) return u.rootT > 0;
  u.repathT -= TICK;
  const tx = ecx(t), ty = ecy(t);
  if (!u.path || u.repathT <= 0 || (u.goal && hyp(u.goal[0] - tx, u.goal[1] - ty) > 1.5)) {
    u.repathT = 0.8 + SR() * 0.4;
    if (t.k === 'u') setPathTo(u, tx, ty, true); else { const a = approachTile(u, t); setPathTo(u, a[0] + 0.5, a[1] + 0.5, true); }
  }
  moveStep(u); if (!u.path && !u.needPath && u.repathT > 0.3) u.repathT = 0.3;
  return true;
}
function baseHP(P, d) { return d.hp * (P.up.mastery ? 1.2 : 1) * (P.tech.d1 ? 1.1 : 1); }
function gainXP(P, n) {
  if (!P || n <= 0) return; P.xp += n;
  while (P.lvl < CMD_XP.length && P.xp >= CMD_XP[P.lvl]) {
    P.lvl++; P.pts++;
    if (P.id === G.human) { msg('PROMOTED TO ' + rankName(P) + '!  +1 TECH POINT (PRESS G)', '#ffe060'); sfx('upgrade', 0.8, 0.5); sfx('horn', 0.5, 0.5); }
  }
}
function rankName(P) { return CMD_RANKS[P.F.side === 'evil' ? 'evil' : 'good'][P.lvl - 1]; }
function techAvail(P, k) { const T0 = TECH[k]; if (!T0 || P.tech[k] || P.pts <= 0 || P.lvl < T0.tier) return false; const prev = TECH_ORDER.find(q => TECH[q].br === T0.br && TECH[q].tier === T0.tier - 1); return !prev || !!P.tech[prev]; }
function buyTech(P, k) {
  if (!techAvail(P, k)) return; P.tech[k] = 1; P.pts--;
  if (k === 'd1') for (const u of G.units) if (alive(u) && u.owner === P.id) { u.maxhp *= 1.1; u.hp *= 1.1; }
  if (k === 'd2') for (const b of G.blds) if (alive(b) && b.owner === P.id) { b.maxhp *= 1.25; b.hp *= 1.25; }
  if (TECH[k].power) P.pw[TECH[k].power] = G.time;
  if (P.id === G.human) { msg('TECH LEARNED: ' + TECH[k].name, '#a0e080'); sfx('upgrade', 0.7); }
}
function powerReady(P, k) { return P.pw[k] !== undefined && G.time >= P.pw[k]; }
function usePower(P, k, x, y) {
  const T0 = TECH_ORDER.map(q => TECH[q]).find(t => t.power === k); if (!T0 || !powerReady(P, k)) return;
  P.pw[k] = G.time + T0.cd; const me = P.id === G.human;
  if (k === 'rally') { P.rallyT = G.time + 20; if (me) { msg('RALLY BANNER RAISED!', '#ff9060'); sfx('horn', 0.8, 0.5); } for (const u of G.units) if (alive(u) && u.owner === P.id && Math.random() < 0.3) sparks(u.x, u.y, 3, '#ffc060', 14); }
  else if (k === 'fire') {
    x = clamp(x, 0, G.w - 1); y = clamp(y, 0, G.h - 1);
    for (let i = 0; i < 14; i++) { const a = SR() * 6.283, r = SR() * 3, tx = x + dcos(a) * r, ty = y + dsin(a) * r;
      G.projs.push({ kind: 'fire', x: tx - 3, y: ty - 3, z: 240, sx: tx - 3, sy: ty - 3, tx, ty, t: 0, dur: 0.9, delay: 0.6 + i * 0.12, tgt: null, att: null, owner: P.id, dmg: 70, splash: 1.1, arc: 0, z0: 240 }); }
    G.marks.push({ x, y, t: 2.5, col: '#ff4020' }); playAt('roar', x, y); if (me) msg('RAIN OF FIRE INCOMING!', '#ff9060');
  }
  else if (k === 'wall') { let n = 0; for (const u of G.units) if (alive(u) && u.owner === P.id && hyp(u.x - x, u.y - y) <= 6) { u.wallT = 15; n++; sparks(u.x, u.y, 4, '#90c8ff', 16); } G.marks.push({ x, y, t: 1.5, col: '#60a0ff' }); if (me) { msg('SHIELD WALL! ' + n + ' UNITS PROTECTED', '#90c8ff'); sfx('magic', 0.8); } }
  else if (k === 'muster') {
    const hq = G.blds.find(b => alive(b) && b.owner === P.id && b.B.hall && b.built >= 1) || G.blds.find(b => alive(b) && b.owner === P.id);
    if (!hq) { P.pw[k] = G.time; return; } const d = UDEF[P.f + '_' + P.F.basic];
    for (let i = 0; i < 6; i++) { const sp = nearestFree(hq.tx + hq.n, hq.ty + hq.n - 1 + (i % 3), hq.tx + hq.n + 3, hq.ty + hq.n); if (sp) { const u = spawnUnit(P.id, d.id, sp[0] + 0.5, sp[1] + 0.5); if (hq.rally) cmdMove([u], hq.rally.x, hq.rally.y, true); } }
    if (me) { msg('THE CALL TO ARMS IS ANSWERED!', '#ffe060'); sfx('horn', 0.8, 0.5); } recalcPop();
  }
}
function attackPower(u, tg) {
  const d = u.def, P = G.players[u.owner], t = tg || u.hitTgt; const hd = t ? lvlAt(u.x, u.y) - (t.k === 'u' ? lvlAt(t.x, t.y) : t.lvl || 0) : 0; let m = (hd > 0 ? 1.2 : hd < 0 && d.rng > 0 ? 0.85 : 1) * (1 + (P.up.blades ? 0.2 : 0)) * (1 + 0.15 * u.rank) * (P.tech.w1 ? 1.1 : 1) * (G.time < P.rallyT ? 1.3 : 1); if (u.buffT > 0) m *= 1.2; if (u.fearT > 0) m *= 0.8; if (u.drumT > 0) m *= 1.2; if (u.chargeT > 0 && !d.rng) m *= 1.5; if (d.mounted && G.time < P.hornT) m *= 1.4;
  if (P.F.enrage) m *= 1 + P.F.enrage * clamp((0.6 - u.hp / u.maxhp) / 0.6, 0, 1);
  return d.dmg * m * wxDmg(u);
}
function doHit(u) {
  const t = u.hitTgt; u.hitTgt = null; if (!alive(t)) return; const d = u.def;
  if (d.rng > 0 && d.proj) {
    const z0 = d.big ? 16 : d.mounted ? 12 : 8; const tx = ecx(t), ty = ecy(t), dd = hyp(tx - u.x, ty - u.y);
    const speed = { arrow: 11, bolt: 13, star: 9, hex: 9, rock: 7, fire: 7, boulder: 7 }[d.proj] || 10;
    G.projs.push({ e0: elevAt(u.x, u.y), e1: elevAt(tx, ty), kind: d.proj, x: u.x, y: u.y, z: z0, sx: u.x, sy: u.y, tx, ty, t: 0, dur: Math.max(0.15, dd / speed), tgt: t, att: u, owner: u.owner, dmg: attackPower(u, t), splash: d.splash || 0, arc: d.proj === 'arrow' ? dd * 2 : d.proj === 'bolt' ? dd * 0.8 : d.proj === 'star' || d.proj === 'hex' ? dd * 1.2 : dd * 5 + 10, z0 });
    playAt(d.proj === 'arrow' ? 'arrow' : d.proj === 'star' || d.proj === 'hex' ? 'magic' : d.proj === 'bolt' ? 'arrow' : 'launch', u.x, u.y);
  } else {
    dealDamage(u, t, attackPower(u, t));
    playAt(meleeSfx(d), u.x, u.y);
    const tx = ecx(t), ty = ecy(t); sparks(lerp(u.x, tx, 0.7), lerp(u.y, ty, 0.7), 6, t.k === 'b' ? '#c8b090' : '#ffe8a0');
    if (d.smash || d.role === 'siege') shake(2);
  }
}
function dealDamage(att, t, base) {
  if (!alive(t)) return; const ad = att ? att.def : null; let dmg = base;
  if (t.k === 'b' && ad && ad.clear && t.gar && t.gar.length && att) clearHit(att, t, dmg);
  if (t.k === 'b') { dmg *= ad ? (ad.bld || (ad.role === 'hero' ? 1 : ad.smash ? 1.2 : t.B.soft ? 0.75 : 0.35)) : 1;
    if (att && ad && ad.mounted && isEnemy(att.owner, t.owner)) { const AF = G.players[att.owner].F; if (AF.raid) { const VP = G.players[t.owner], st = Math.min(VP.gold, dmg * AF.raid); if (st > 0) { VP.gold -= st; const AP = G.players[att.owner]; AP.gold += st; AP.stats.gold += st; att.raidG = (att.raidG || 0) + st; if (att.raidG >= 10 && att.owner === G.human) { att.raidG = 0; G.parts.push({ x: att.x, y: att.y, z: 18, vx: 0, vy: 0, vz: 16, g: 0, life: 1, max: 1, col: '#ffe060', sz: 1, txt: '+10' }); } } } } }
  else if (t.k === 'u') {
    if (t.garr) return; const td = t.def;
    if (ad && ad.rng > 0 && ad.proj !== 'fire' && ad.proj !== 'rock') { dmg *= 1 - (td.resistR || 0); if (t.stance) dmg *= 0.5; }
    if (ad) { if (ad.spear && td.mounted) dmg *= 1.8; if ((ad.role === 'cav' || (ad.mounted && ad.role === 'heavy')) && td.role === 'rng') dmg *= 1.4; if (ad.role === 'siege' && ad.rng > 0) dmg *= 0.6; if (ad.role === 'rng' && td.big) dmg *= 0.85; }
    const arm = (td.arm || 0) + (G.players[t.owner].up.armour ? 2 : 0) + t.rank + (t.stance ? 6 : 0) + (t.runeT > 0 ? 3 : 0) + (t.stoneT > 0 ? 4 : 0);
    dmg *= Math.max(0.4, 1 - arm * 0.04); if (t.wallT > 0) dmg *= 0.5; if (t.wardT > 0) dmg *= 0.6;
    if (!t.order && !t.target && td.role !== 'worker' && att && att.k === 'u' && att.id && alive(att)) t.target = att.garr && alive(att.garr) ? att.garr : att;
  } else return;
  t.hp -= dmg; t.flash = 0.1; t.hurtT = 3;
  if (t.owner === G.human && G.time - G.lastAlert > 14 && (!att || att.owner !== G.human)) {
    const [sx, sy] = toScreen(ecx(t), ecy(t));
    if (sx < 0 || sy < 0 || sx > VW / ZOOM || sy > VIEW_H / ZOOM || t.k === 'b') { G.lastAlert = G.time; msg(t.k === 'b' ? 'OUR BASE IS UNDER ATTACK!' : 'OUR FORCES ARE UNDER ATTACK!', '#ff7050'); sfx('alert', 0.8, 1); G.pings.push({ x: ecx(t), y: ecy(t), t: 4 }); G.alertPos = [ecx(t), ecy(t)]; }
  }
  if (t.hp <= 0) { if (t.k === 'b' && t.B.nt) clearPost(t, att); else kill(t, att); }
}
function kill(e, att) {
  if (e.dead) return; e.hp = 0; e.dead = true; if (e.inTunnel) { e.inTunnel = false; e.hidden = false; e.remove = true; }
  if (e.garr) { const b = e.garr; e.garr = null; e.hidden = false; e.remove = true; if (b.gar) b.gar = b.gar.filter(q => q !== e); if (b.B.nt && b.gar && !b.gar.length) releasePost(b); }
  if (e.k === 'b' && e.gar && e.gar.length) ejectAll(e, true);
  if (e.k === 'u' && e.def.bounty && att && att.owner >= 0) { const AP = G.players[att.owner]; AP.gold += e.def.bounty; AP.stats.gold += e.def.bounty; if (att.owner === G.human) G.parts.push({ x: e.x, y: e.y, z: 16, vx: 0, vy: 0, vz: 16, g: 0, life: 1.4, max: 1.4, col: '#ffe060', sz: 1, txt: '+' + e.def.bounty }); }
  const P = G.players[e.owner];
  const worth = e.k === 'u' ? (e.def.summon ? 40 : e.def.cost) : (e.B.wall ? 10 : (e.B && e.B.cost) || 500);
  if (att && att.k === 'u' && alive(att) && att.id) { att.kills++; att.xp = (att.xp || 0) + Math.max(5, worth / (e.k === 'u' ? 5 : 10)); const nr = att.xp >= UNIT_XP[2] ? 3 : att.xp >= UNIT_XP[1] ? 2 : att.xp >= UNIT_XP[0] ? 1 : 0; if (nr > att.rank) { att.rank = nr; att.maxhp = baseHP(G.players[att.owner], att.def) * (1 + 0.1 * nr); att.hp = Math.min(att.maxhp, att.hp + att.def.hp * 0.25); if (att.owner === G.human) { sparks(att.x, att.y, 10, '#ffe060', 20); msg((att.nick || att.def.name) + ' IS NOW ' + ['', 'A VETERAN', 'ELITE', 'HEROIC'][nr], '#ffe060'); } } }
  if (att && isEnemy(att.owner, e.owner)) { gainXP(G.players[att.owner], worth * (e.k === 'u' ? 0.5 : 0.35));
    const AP = G.players[att.owner];
    if (AP.F.plunder) { const loot = Math.round(worth * AP.F.plunder * (e.k === 'u' ? 1 : 0.5)); AP.gold += loot; AP.stats.gold += loot; if (att.owner === G.human && loot > 0) G.parts.push({ x: ecx(e), y: ecy(e), z: 14, vx: 0, vy: 0, vz: 18, g: 0, life: 1.2, max: 1.2, col: '#ffe060', sz: 1, txt: '+' + loot }); }
    if (AP.F.devour && e.k === 'u' && att.k === 'u' && alive(att) && att.id && att.hp < att.maxhp) { att.hp = Math.min(att.maxhp, att.hp + att.maxhp * AP.F.devour); blood(att.x, att.y, 4, '#8a1a12'); } }
  if (e.k === 'u' ? !e.inTunnel : !e.B.wall) for (const SP of G.players) if (SP.F.salvage && SP.alive && isEnemy(SP.id, e.owner)) { const g = Math.round(worth * SP.F.salvage * (e.k === 'u' ? 1 : 0.3)); if (g >= 4) G.scrap.push({ x: ecx(e) + (SR() - 0.5) * 0.6, y: ecy(e) + (SR() - 0.5) * 0.6, g, t: 50, seed: e.id }); break; }
  if (att) { const AP = G.players[att.owner]; if (e.k === 'u') AP.stats.kills++; else AP.stats.bkills++;
    if (AP.up.spoils && isEnemy(att.owner, e.owner)) { const loot = e.k === 'u' ? Math.round(e.def.cost * 0.25) : Math.round((e.B.cost || 500) * 0.1); AP.gold += loot; AP.stats.gold += loot; if (att.owner === G.human) G.parts.push({ x: ecx(e), y: ecy(e), z: 14, vx: 0, vy: 0, vz: 18, g: 0, life: 1, max: 1, col: '#ffe060', sz: 1, txt: '+' }); } }
  if (e.k === 'u') {
    e.deadT = 0; e.order = null; e.path = null; P.stats.lost++;
    playAt(e.def.big ? 'bigdie' : e.def.f === 'goblins' ? 'squeal' : 'die', e.x, e.y);
    blood(e.x, e.y, e.def.big ? 14 : 7, e.def.f === 'trolls' ? '#5a3a2a' : e.def.s.kind === 'siege' ? '#7a5a34' : '#8a1a12');
    if (e.def.role === 'hero') msg((e.owner === G.human ? 'YOUR HERO HAS FALLEN: ' : 'ENEMY HERO SLAIN: ') + e.def.name, e.owner === G.human ? '#ff7050' : '#70e070');
  } else if (e.k === 'b') {
    markFoot(e, 0); unlinkBld(e); P.stats.blost++; e.remove = true;
    playAt('collapse', ecx(e), ecy(e)); shake(e.n * 2);
    for (let i = 0; i < 26 * e.n; i++) G.parts.push({ x: e.tx + Math.random() * e.n, y: e.ty + Math.random() * e.n, z: Math.random() * 20, vx: (Math.random() - 0.5) * 2, vy: (Math.random() - 0.5) * 2, vz: 20 + Math.random() * 50, g: 120, life: 1 + Math.random(), max: 2, col: pick([STYLES[FACTIONS[e.fk].style].wc, '#5a5a5a', '#8a6a40', '#3a3a3a'], Math.random), sz: 2 });
    smoke(ecx(e), ecy(e), 16 * e.n, 2.5);
    if (!e.B.trap) G.ruins.push({ fk: e.fk, type: e.type, col: e.col, tx: e.tx, ty: e.ty, n: e.n, lvl: e.lvl || 0, built: e.built, t: 0, seed: e.id });
    if (e.owner === G.human && !e.B.wall && !e.B.trap) msg(e.B.name + ' DESTROYED', '#ff7050');
  }
}
function updUnit(u) {
  const d = u.def;
  if (u.dead) { u.deadT += TICK; if (u.deadT > 7) u.remove = true; return; }
  if (u.inTunnel) { if (d.regen && u.hp < u.maxhp) u.hp = Math.min(u.maxhp, u.hp + d.regen * TICK); return; }
  if (u.garr) { updGarr(u); return; }
  if (u.home) creepThink(u);
  if (u.drumT > 0) u.drumT -= TICK; if (u.runeT > 0) u.runeT -= TICK; if (u.stoneT > 0) u.stoneT -= TICK; if (u.wardT > 0) u.wardT -= TICK; if (u.rootT > 0) u.rootT -= TICK; if (u.abCD > 0) u.abCD -= TICK;
  if (u.chargeT > 0) { u.chargeT -= TICK; if ((G.tick + u.id) % 8 === 0) unitsNear(u.x, u.y, 1.2, o => { if (alive(o) && isEnemy(u.owner, o.owner) && !o.def.big && !o.def.mounted && hyp(o.x - u.x, o.y - u.y) < d.size + o.def.size + 0.25) { dealDamage(u, o, 14); o.x += (o.x - u.x) * 0.25; o.y += (o.y - u.y) * 0.25; if (!walkable(Math.floor(o.x), Math.floor(o.y))) { o.x = Math.floor(o.x) + 0.5; o.y = Math.floor(o.y) + 0.5; } } }); if (u.moving && (G.tick & 1)) G.parts.push({ x: u.x, y: u.y, z: 1, vx: (Math.random() - 0.5) * 0.4, vy: (Math.random() - 0.5) * 0.4, vz: 6, g: -2, life: 0.7, max: 0.7, col: '#b8a078', sz: 2, smoke: 1 }); }
  if (d.healer && (G.tick + u.id) % 15 === 0) { let best = null, bh = 0.98; unitsNear(u.x, u.y, 7, o => { if (!alive(o) || !isAlly(o.owner, u.owner) || o.def.big && o.def.s.kind === 'siege') return; const f = o.hp / o.maxhp; if (f < bh && hyp(o.x - u.x, o.y - u.y) <= 7) { bh = f; best = o; } }); if (best) { const P0 = G.players[u.owner]; best.hp = Math.min(best.maxhp, best.hp + d.healer * 0.5 * (P0.up.light ? 2 : 1)); u.healTgt = best; u.healT = 0.45; for (let k = 0; k < 3; k++) { const f = Math.random(); G.parts.push({ x: lerp(u.x, best.x, f), y: lerp(u.y, best.y, f), z: 10, vx: 0, vy: 0, vz: 6, g: 0, life: 0.4, max: 0.4, col: pick(['#a0ffb0', '#e0ffe8', '#80e0ff'], Math.random), sz: 1 }); } } }
  if (d.buffer && (u.abCD || 0) <= 0 && (G.tick + u.id) % 10 === 0) { const allies = []; unitsNear(u.x, u.y, 6, o => { if (alive(o) && isAlly(o.owner, u.owner) && (o.hurtT > 0 || o.target) && !(o.stoneT > 0) && hyp(o.x - u.x, o.y - u.y) <= 6) allies.push(o); }); if (allies.length) { u.abCD = 10; for (const o of allies.slice(0, 6)) { o.stoneT = 8; sparks(o.x, o.y, 4, '#ffd060', 14); } playAt('magic', u.x, u.y, 0.6); } }
  if (d.mounted && G.time < G.players[u.owner].hornT && (G.tick + u.id) % 15 === 0) unitsNear(u.x, u.y, 5, o => { if (alive(o) && isEnemy(o.owner, u.owner)) o.fearT = 0.8; });
  if (G.scrap.length && G.players[u.owner].F.salvage && (G.tick + u.id) % 5 === 0) for (const sc of G.scrap) { if (!sc.taken && hyp(sc.x - u.x, sc.y - u.y) < d.size + 0.7) { sc.taken = true; const P0 = G.players[u.owner], g = Math.round(sc.g * (P0.up.scav ? 1.6 : 1)); P0.gold += g; P0.stats.gold += g; if (u.owner === G.human) { playAt('gold', u.x, u.y, 0.6); G.parts.push({ x: sc.x, y: sc.y, z: 10, vx: 0, vy: 0, vz: 16, g: 0, life: 1, max: 1, col: '#ffe060', sz: 1, txt: '+' + g }); } } }
  while (!u.order && u.oq && u.oq.length) runQueued(u, u.oq.shift());
  if (u.cd > 0) u.cd -= TICK; if (u.flash > 0) u.flash -= TICK; if (u.hurtT > 0) u.hurtT -= TICK; if (u.buffT > 0) u.buffT -= TICK; if (u.fearT > 0) u.fearT -= TICK;
  if (u.atkAnim > 0) { u.atkAnim -= TICK; if (u.hitT > 0) { u.hitT -= TICK; if (u.hitT <= 0) doHit(u); } }
  if (d.regen && u.hp < u.maxhp) u.hp = Math.min(u.maxhp, u.hp + d.regen * TICK);
  if (u.wallT > 0) u.wallT -= TICK;
  if (u.hp < u.maxhp && !(u.hurtT > 0) && !(u.atkAnim > 0) && G.players[u.owner].tech.d3) u.hp = Math.min(u.maxhp, u.hp + 2 * TICK);
  u.anim += TICK;
  if (d.role === 'hero' && d.aura && (G.tick + u.id) % 15 === 0) {
    unitsNear(u.x, u.y, 6, o => { if (!alive(o) || o === u) return; const dd = hyp(o.x - u.x, o.y - u.y); if (dd > 6) return;
      if (d.aura === 'dmg' && isAlly(o.owner, u.owner)) o.buffT = 0.8; if (d.aura === 'heal' && isAlly(o.owner, u.owner) && o.hp < o.maxhp) { o.hp = Math.min(o.maxhp, o.hp + 3 * (G.players[u.owner].up.light ? 2 : 1)); if (Math.random() < 0.3) G.parts.push({ x: o.x, y: o.y, z: 6, vx: 0, vy: 0, vz: 14, g: 0, life: 0.6, max: 0.6, col: '#a0ffb0', sz: 1 }); }
      if (d.aura === 'fear' && isEnemy(o.owner, u.owner)) o.fearT = 0.8; });
  }
  const o = u.order;
  u.scanT -= TICK;
  if (!o) {
    if (u.target) { if (!alive(u.target) || distE(u, u.target) > d.sight + 4 || ((u.stance || u.hold) && distE(u, u.target) > attackRange(u, u.target))) u.target = null; else { if (!fight(u, u.target) && !(u.rootT > 0)) u.target = null; return; } }
    if (d.role !== 'worker' && u.scanT <= 0) { u.scanT = 0.5; const t = findTarget(u, u.stance || u.hold ? Math.max(d.rng, 1.2) + 0.5 : u.home ? Math.max(d.rng, 4.5) : d.sight); if (t && (!u.home || hyp(ecx(t) - u.home[0], ecy(t) - u.home[1]) < 7)) u.target = t; }
    if (d.forage && !u.idleT) u.idleT = 0; 
    u.moving = false;
    return;
  }
  switch (o.t) {
    case 'move':
      if (o.amove) {
        if (u.target) { if (!alive(u.target) || distE(u, u.target) > d.sight + 3) { u.target = null; setPathTo(u, o.x, o.y, true); } else { fight(u, u.target); return; } }
        if (u.scanT <= 0) { u.scanT = 0.4; const t = findTarget(u, d.sight); if (t) { u.target = t; return; } }
      }
      if (!u.path && !u.needPath) { const dd = hyp(u.x - o.x, u.y - o.y); if (dd < 0.6 || u.stuckT > 3) { endMove(u, o); return; } if (o.lastD !== undefined && o.lastD - dd < 1) u.stuckT += 0.5; else u.stuckT = 0; o.lastD = dd; setPathTo(u, o.x, o.y, true); }
      if (d.moveShoot && u.cd <= 0 && u.scanT <= 0.25) { const t = findTarget(u, d.rng); if (t && distE(u, t) <= attackRange(u, t)) { u.cd = d.cd * (0.9 + SR() * 0.2); u.atkAnim = Math.min(0.45, d.cd * 0.6); u.hitT = u.atkAnim * 0.5; u.hitTgt = t; u.lastAtk = G.time; } }
      if (moveStep(u)) { if (hyp(u.x - o.x, u.y - o.y) < 1.2) endMove(u, o); }
      break;
    case 'attack':
      if (!fight(u, o.tgt)) { u.order = null; }
      break;
    case 'gather': updGather(u, o); break;
    case 'forage': updForage(u, o); break;
    case 'garr': { const b = o.b; if (!alive(b) || !garrOk(u.owner, b)) { u.order = null; break; }
      if (distE(u, b) <= 0.9) enterGarr(u, b);
      else { if (!u.path || u.repathT <= 0) { u.repathT = 1.2; const a = approachTile(u, b); setPathTo(u, a[0] + 0.5, a[1] + 0.5, true); } u.repathT -= TICK; moveStep(u); }
      break; }
    case 'tunnel': { const b = o.b; if (!alive(b) || b.built < 1) { u.order = null; break; }
      if (distE(u, b) <= 0.9) { const P0 = G.players[u.owner]; if (G.units.filter(q => alive(q) && q.owner === u.owner && q.inTunnel).length >= 30) { u.order = null; if (u.owner === G.human) msg('THE TUNNELS ARE FULL (30)', '#ff9060'); break; } u.inTunnel = true; u.hidden = true; u.order = null; u.target = null; u.path = null; u.moving = false; u.x = b.tx + b.n / 2; u.y = b.ty + b.n / 2; if (u.owner === G.human) playAt('order', u.x, u.y, 0.4); }
      else { if (!u.path || u.repathT <= 0) { u.repathT = 1.2; const a = approachTile(u, b); setPathTo(u, a[0] + 0.5, a[1] + 0.5, true); } u.repathT -= TICK; moveStep(u); }
      break; }
    case 'build': {
      const b = o.b;
      const rep = b.built >= 1 && d.repair && alive(b) && b.hp < b.maxhp;
      if (!alive(b) || (b.built >= 1 && !rep) || b.sellT != null) { const nb = G.blds.filter(x => alive(x) && x.owner === u.owner && x.built < 1 && x.sellT == null && distE(u, x) < 8).sort((p, q) => distE(u, p) - distE(u, q))[0]; if (nb) { o.b = nb; u.path = null; u.repathT = 0; return; } u.order = null; if (u.prevGather && alive(u.prevGather)) cmdGather([u], u.prevGather); else { const m = nearestMine(u.x, u.y, 12); if (m && !G.players[u.owner].human) cmdGather([u], m); } return; }
      if (distE(u, b) <= 0.75) {
        u.path = null; u.moving = false; face(u, ecx(b), ecy(b));
        if (u.cd <= 0) { u.cd = 0.7; u.atkAnim = 0.4; if (Math.random() < 0.5) playAt('hammer', u.x, u.y); if (Math.random() < 0.3) G.parts.push({ x: u.x + u.fx * 0.3, y: u.y, z: 4, vx: (Math.random() - 0.5), vy: (Math.random() - 0.5), vz: 20, g: 80, life: 0.5, max: 0.5, col: '#c8a868', sz: 1 }); }
        const P = G.players[u.owner]; const rate = TICK / b.B.time * (P.ai ? AI_DIFF[P.diff].build : 1) * (P.tech.e2 ? 1.3 : 1) * (P.up.whips ? 1.4 : 1) * (P.f === 'rohan' ? 1.25 : 1);
        if (rep) { b.hp = Math.min(b.maxhp, b.hp + b.maxhp * rate * 0.5); if (Math.random() < 0.1) sparks(ecx(b), ecy(b), 2, '#e0d0a0', 12); }
        else { b.built = Math.min(1, b.built + rate); b.hp = Math.min(b.maxhp, b.hp + b.maxhp * 0.9 * rate); if (b.built >= 1) completeBld(b); }
      } else { if (!u.path || u.repathT <= 0) { u.repathT = 1.5; const a = approachTile(u, b); setPathTo(u, a[0] + 0.5, a[1] + 0.5, true); } u.repathT -= TICK; moveStep(u); }
      break;
    }
  }
}
function completeBld(b) {
  b.built = 1; recalcPop(); gainXP(G.players[b.owner], (b.B.cost || 0) * 0.1);
  if (b.owner === G.human && !b.B.wall) { msg('CONSTRUCTION COMPLETE: ' + b.B.name, '#a0e080'); sfx('complete', 0.7, 0.3); fsfx(b.fk, 'built'); }
}
function nearestMine(x, y, r = 99) { let best = null, bd = r; for (const m of G.minesL) { if (m.gold <= 0) continue; const d = distPE(x, y, m); if (d < bd) { bd = d; best = m; } } return best; }
function nearestDrop(u) { let best = null, bd = 1e9; for (const b of G.blds) { if (!alive(b) || b.owner !== u.owner || !b.B.drop || b.built < 1) continue; const d = distE(u, b); if (d < bd) { bd = d; best = b; } } return best; }
function updGather(u, o) {
  const d = u.def;
  if (o.ph === 'go') {
    let m = o.mine;
    if (!m || m.gold <= 0) { m = nearestMine(m ? m.tx + 1 : u.x, m ? m.ty + 1 : u.y, 16); if (!m) { u.order = null; if (u.owner === G.human) msg('MINE EXHAUSTED', '#e0c060'); return; } o.mine = m; }
    if (u.carry >= (d.carry || 10)) { o.ph = 'ret'; u.path = null; return; }
    if (distE(u, m) <= 0.7) {
      u.path = null; u.moving = false; face(u, ecx(m), ecy(m)); o.mt = (o.mt || 0) + TICK * gatherRate(u);
      if (u.cd <= 0) { u.cd = 0.6; u.atkAnim = 0.4; if (Math.random() < 0.3) { playAt('hammer', u.x, u.y); G.parts.push({ x: u.x + 0.2 * u.fx, y: u.y, z: 4, vx: (Math.random() - 0.5) * 0.6, vy: (Math.random() - 0.5) * 0.6, vz: 18, g: 80, life: 0.5, max: 0.5, col: '#e8c040', sz: 1 }); } }
      if (o.mt >= 1.7) { o.mt = 0; const P = G.players[u.owner]; const amt = Math.min(m.gold, (d.carry || 10) + (P.up.delving ? 6 : 0)); m.gold -= amt; u.carry = amt * (P.ai ? AI_DIFF[P.diff].gather : 1); u.lastMine = m; o.ph = 'ret'; u.path = null; if (m.gold <= 0 && u.owner === G.human) msg('A MINE HAS RUN DRY', '#e0c060'); }
    } else { u.repathT -= TICK; if ((!u.path && !u.needPath) || u.repathT <= -3) { u.repathT = 0; const a = approachTile(u, m); setPathTo(u, a[0] + 0.5, a[1] + 0.5, true); } if (moveStep(u) && distE(u, m) > 0.7) { u.stuckT += TICK * 10; if (u.stuckT > 20) { u.stuckT = 0; const a = approachTile(u, m); u.x = a[0] + 0.5; u.y = a[1] + 0.5; } } }
  } else {
    const b = nearestDrop(u); if (!b) { u.moving = false; return; }
    if (distE(u, b) <= 0.75) {
      const P = G.players[u.owner]; P.gold += Math.round(u.carry); P.stats.gold += Math.round(u.carry); u.carry = 0; o.ph = 'go'; u.path = null;
      if (u.owner === G.human) { playAt('gold', u.x, u.y, 0.5); G.parts.push({ x: u.x, y: u.y, z: 10, vx: 0, vy: 0, vz: 16, g: 0, life: 0.8, max: 0.8, col: '#ffe060', sz: 1, txt: '+' }); }
      if (!o.mine || o.mine.gold <= 0) o.mine = nearestMine(u.x, u.y, 18);
    } else { if (!u.path && !u.needPath) { const a = approachTile(u, b); setPathTo(u, a[0] + 0.5, a[1] + 0.5, true); } moveStep(u); }
  }
}
function updBld(b) {
  if (b.flash > 0) b.flash -= TICK; if (b.hurtT > 0) b.hurtT -= TICK;
  if (b.sellT != null) { b.sellT += TICK; b.built = Math.max(0.02, 1 - b.sellT / SELL_TIME); if ((G.tick & 3) === 0) G.parts.push({ x: b.tx + 0.2 + Math.random() * (b.n - 0.4), y: b.ty + 0.2 + Math.random() * (b.n - 0.4), z: 6 + Math.random() * 16, vx: (Math.random() - 0.5) * 0.6, vy: (Math.random() - 0.5) * 0.6, vz: 10, g: 60, life: 0.7, max: 0.7, col: pick([STYLES[FACTIONS[b.fk].style].wc, '#8a6a40'], Math.random), sz: 2 }); if (b.sellT >= SELL_TIME) finishSale(b); return; }
  if (b.built < 1) return;
  const P = G.players[b.owner];
  if (b.queue.length) {
    const q = b.queue[0];
    if (q.kind === 'unit') {
      const d = UDEF[q.id];
      if (!q.started) { recalcPop(); const pp = d.pop * (d.batch || 1); if (P.pop + pp <= P.popCap) { q.started = true; q.blocked = false; P.pop += pp; } else if (!q.blocked) { q.blocked = true; if (P.id === G.human) { msg((P.popCap >= (P.F.popMax || 150) ? 'POPULATION AT ITS LIMIT' : 'POPULATION LIMIT REACHED - BUILD MORE ' + P.F.popWord + 'S'), '#ff9060'); sfx('error', 0.5, 2); } } }
      if (q.started) { q.t += TICK * (P.ai ? AI_DIFF[P.diff].train : 1) * (P.tech.w2 ? 1.25 : 1); if (q.t >= d.time) { b.queue.shift(); for (let k = 0; k < (d.batch || 1); k++) spawnFrom(b, d, k > 0); } }
    } else { q.t += TICK; if (q.t >= UPGRADES[q.id].time) { b.queue.shift(); P.up[q.id] = 1; gainXP(P, UPGRADES[q.id].cost * 0.15); if (q.id === 'mastery') for (const u of G.units) if (alive(u) && u.owner === P.id) { u.maxhp *= 1.2; u.hp *= 1.2; } if (P.id === G.human) { msg('RESEARCH COMPLETE: ' + UPGRADES[q.id].name, '#a0e080'); sfx('upgrade', 0.7); } } }
  }
  if (b.B.income) { const g = b.B.income * (P.tech.e3 && b.B.income > 1 ? 1.5 : 1) * TICK; P.gold += g; P.stats.gold += g; b.incT = (b.incT || 0) + TICK; if (b.incT >= 4) { b.incT = 0; if (b.owner === G.human) G.parts.push({ x: b.tx + 1, y: b.ty + 1, z: 26, vx: 0, vy: 0, vz: 14, g: 0, life: 1.2, max: 1.2, col: '#ffe060', sz: 1, txt: '+' }); } }
  bldMech(b, P);
  const A = b.B.atk;
  if (A) { b.cd -= TICK; if (b.cd <= 0) { const rngA = A.rng + (P.tech.d2 ? 1 : 0); let best = null, bd = rngA; unitsNear(b.tx + b.n / 2, b.ty + b.n / 2, rngA + 2, u => { if (!alive(u) || !isEnemy(b.owner, u.owner) || hiddenFrom(u, b.owner)) return; const d = distPE(u.x, u.y, b); if (d < bd) { bd = d; best = u; } });
    if (best) { b.cd = A.cd; const cx = b.tx + b.n / 2, cy = b.ty + b.n / 2, dd = hyp(best.x - cx, best.y - cy); const pk = A.proj || 'arrow', zz = b.B.look === 'tower' ? 34 : 30; G.projs.push({ e0: (b.lvl || 0) * LP, e1: elevAt(best.x, best.y), kind: pk, x: cx, y: cy, z: zz, sx: cx, sy: cy, tx: best.x, ty: best.y, t: 0, dur: dd / (pk === 'boulder' ? 7 : pk === 'star' ? 9 : 11), tgt: best, att: null, owner: b.owner, dmg: A.dmg * (P.up.blades ? 1.2 : 1), splash: A.splash || 0, arc: pk === 'boulder' ? dd * 5 + 10 : dd * 1.5, z0: zz }); playAt(pk === 'boulder' ? 'launch' : pk === 'star' ? 'magic' : 'arrow', cx, cy, 0.6); b.lastAtk = G.time; } else b.cd = 0.3; } }
  if (b.hp < b.maxhp * 0.5) { b.fireT -= TICK; if (b.fireT <= 0) { b.fireT = 0.12; const x = b.tx + 0.3 + Math.random() * (b.n - 0.6), y = b.ty + 0.3 + Math.random() * (b.n - 0.6); G.parts.push({ x, y, z: 10 + Math.random() * 14, vx: 0, vy: 0, vz: 14, g: -4, life: 1.6, max: 1.6, col: '#3a3a3a', sz: 3, smoke: 1 }); if (b.hp < b.maxhp * 0.3) G.parts.push({ x, y, z: 8 + Math.random() * 10, vx: 0, vy: 0, vz: 18, g: 0, life: 0.5, max: 0.5, col: pick(['#ff8020', '#ffc040', '#ff4010'], Math.random), sz: 2 }); } }
}
function spawnFrom(b, d, quiet) {
  const P = G.players[b.owner];
  let sp = null; for (let rr = 0; rr < 4 && !sp; rr++) for (let k = -rr; k <= b.n + rr && !sp; k++) for (const [x, y] of [[b.tx + b.n + rr, b.ty + k], [b.tx + k, b.ty + b.n + rr]]) if (walkable(x, y) && G.hgt[y * G.w + x] === b.lvl) { sp = [x, y]; break; }
  sp = sp || nearestFree(b.tx + b.n, b.ty + b.n, b.tx + b.n + 2, b.ty + b.n + 2) || [b.tx + b.n, b.ty + b.n];
  const u = spawnUnit(b.owner, d.id, sp[0] + 0.5, sp[1] + 0.5); P.stats.trained++;
  if (b.owner === G.human && !quiet) { msg(d.name + ((d.batch || 1) > 1 ? ' x' + d.batch : '') + ' READY', '#c8e0ff'); sfx('ready', 0.6, 0.2); fsfx(d.f, 'ready'); voiceLine(u, 'rdy'); }
  if (b.rally) {
    if (b.rally.mine && d.role === 'worker' && !d.forage) cmdGather([u], b.rally.mine);
    else if (d.role === 'worker' && d.forage && b.rally.tree) cmdForage([u], b.rally.tree[0], b.rally.tree[1]);
    else cmdMove([u], b.rally.x, b.rally.y, false);
  } else if (d.role === 'worker' && P.human) autoGather([u], u.x, u.y);
  recalcPop(); return u;
}
function updProj(p) {
  if (p.delay > 0) { p.delay -= TICK; return; }
  p.t += TICK; let f = Math.min(1, p.t / p.dur);
  if (alive(p.tgt) && p.kind !== 'rock' && p.kind !== 'fire' && p.kind !== 'boulder' && p.kind !== 'hex') { p.tx = ecx(p.tgt); p.ty = ecy(p.tgt); }
  const px = p.x, py = p.y; p.x = lerp(p.sx, p.tx, f); p.y = lerp(p.sy, p.ty, f); p.z = lerp(p.z0, 4, f) + p.arc * 4 * f * (1 - f) * 0.5;
  p.vx = p.x - px; p.vy = p.y - py;
  const fx = PROJ_FX[p.kind]; if (fx && Math.random() < fx.trail) G.parts.push({ x: p.x, y: p.y, z: p.z, vx: (Math.random() - 0.5) * 0.4, vy: (Math.random() - 0.5) * 0.4, vz: fx.vz, g: 0, life: fx.life, max: fx.life, col: pick(fx.cols, Math.random), sz: fx.sz, smoke: fx.smoke });
  if (p.kind === 'fire' || p.kind === 'star' || p.kind === 'hex') if (Math.random() < 0.6) G.parts.push({ x: p.x, y: p.y, z: p.z, vx: 0, vy: 0, vz: 4, g: 0, life: 0.35, max: 0.35, col: p.kind === 'hex' ? pick(['#a0ff60', '#60c030', '#e0ff90'], Math.random) : p.kind === 'star' ? pick(['#a0d0ff', '#ffffff', '#70a0ff'], Math.random) : pick(['#ff8020', '#ffc040', '#7a7a7a'], Math.random), sz: 1 });
  if (f >= 1) {
    p.done = true; const att = alive(p.att) ? p.att : (p.att ? { k: 'u', def: p.att.def, owner: p.owner } : null);
    if (p.splash > 0) {
      const r = p.splash; unitsNear(p.tx, p.ty, r + 1, u => { if (!alive(u) || !isEnemy(p.owner, u.owner)) return; const dd = hyp(u.x - p.tx, u.y - p.ty); if (dd <= r + u.def.size) dealDamage(att, u, p.dmg * (1 - 0.5 * dd / (r + 0.5))); });
      for (const b of G.blds) if (alive(b) && isEnemy(p.owner, b.owner) && distPE(p.tx, p.ty, b) <= r * 0.6) dealDamage(att, b, p.dmg);
      if (fx) { playAt(fx.snd, p.tx, p.ty, 0.6); for (let i = 0; i < fx.burst; i++) G.parts.push({ x: p.tx + (Math.random() - 0.5) * p.splash, y: p.ty + (Math.random() - 0.5) * p.splash, z: 2 + Math.random() * 6, vx: (Math.random() - 0.5) * 1.2, vy: (Math.random() - 0.5) * 1.2, vz: fx.vz * 2 + Math.random() * 10, g: fx.smoke ? -2 : 30, life: fx.life * 2, max: fx.life * 2, col: pick(fx.cols, Math.random), sz: fx.sz + 1, smoke: fx.smoke }); }
      else { playAt(p.kind === 'star' || p.kind === 'hex' ? 'magic' : 'boom', p.tx, p.ty, 0.8); if (p.kind !== 'star' && p.kind !== 'hex') shake(2);
      sparks(p.tx, p.ty, 12, p.kind === 'star' ? '#a0d0ff' : p.kind === 'hex' ? '#a0ff60' : '#ffb040', 30); smoke(p.tx, p.ty, 6, 1); }
      if (p.kind === 'fire') for (let i = 0; i < 8; i++) G.parts.push({ x: p.tx, y: p.ty, z: 2, vx: (Math.random() - 0.5) * 2, vy: (Math.random() - 0.5) * 2, vz: 30, g: 60, life: 0.6, max: 0.6, col: pick(['#ff6010', '#ffc040'], Math.random), sz: 2 });
    } else if (alive(p.tgt) && distPE(p.tx, p.ty, p.tgt) < 1.5) { dealDamage(att, p.tgt, p.dmg); if (p.tgt.k === 'u') sparks(p.tx, p.ty, 3, '#ffffff', 10); }
  }
}
// ---- particles ----
function sparks(x, y, n, col, sp = 22) { for (let i = 0; i < n; i++) G.parts.push({ x, y, z: 6 + Math.random() * 4, vx: (Math.random() - 0.5) * 1.6, vy: (Math.random() - 0.5) * 1.6, vz: sp * (0.5 + Math.random()), g: 90, life: 0.35 + Math.random() * 0.2, max: 0.55, col, sz: 1 }); }
function blood(x, y, n, col) { for (let i = 0; i < n; i++) G.parts.push({ x, y, z: 6, vx: (Math.random() - 0.5) * 1.4, vy: (Math.random() - 0.5) * 1.4, vz: 14 + Math.random() * 18, g: 80, life: 0.6, max: 0.6, col, sz: 1, stick: 1 }); }
function smoke(x, y, n, spread) { for (let i = 0; i < n; i++) G.parts.push({ x: x + (Math.random() - 0.5) * spread, y: y + (Math.random() - 0.5) * spread, z: Math.random() * 10, vx: (Math.random() - 0.5) * 0.3, vy: (Math.random() - 0.5) * 0.3, vz: 8 + Math.random() * 10, g: -2, life: 1.2 + Math.random(), max: 2.2, col: pick(['#4a4a4a', '#6a6a6a', '#3a3a3a'], Math.random), sz: 3, smoke: 1 }); }
let SHAKE = 0; function shake(a) { SHAKE = Math.max(SHAKE, a); }
function playAt(name, x, y, v = 1) { if (!G) return; const [sx, sy] = toScreen(x, y); if (sx < -60 || sy < -60 || sx > VW / ZOOM + 60 || sy > VIEW_H / ZOOM + 60) return; const i = Math.floor(y) * G.w + Math.floor(x); if (!G.cfg.reveal && !G.vis[i]) return; sfx(name, v, name === 'sword' || name === 'hit' ? 0.06 : 0.09); }

// ---- fog of war ----
const CIRC = {}; function circ(r) { r = Math.round(r); if (CIRC[r]) return CIRC[r]; const o = []; for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + r * 0.5) o.push(x, y); return CIRC[r] = o; }
function computeFog() {
  updCamo();
  const vis = G.vis, w = G.w, h = G.h; vis.fill(0); const H = G.human;
  const hg = G.hgt, wsp = wxSight(); const mark = (cx, cy, r, L) => { r = Math.max(2, r - wsp); const c = circ(r); for (let k = 0; k < c.length; k += 2) { const dx = c[k], dy = c[k + 1], x = cx + dx, y = cy + dy; if (x >= 0 && y >= 0 && x < w && y < h && (hg[y * w + x] <= L || dx * dx + dy * dy <= 2)) vis[y * w + x] = 1; } };
  for (const e of G.ents) { if (e.k === 'm' || !alive(e) || !isAlly(e.owner, H)) continue; if (e.k === 'u') { const L = lvlAt(e.x, e.y) + (G.ramp[Math.floor(e.y) * w + Math.floor(e.x)] ? 1 : 0); mark(Math.floor(e.x), Math.floor(e.y), e.def.sight, L); } else mark(Math.floor(e.tx + e.n / 2), Math.floor(e.ty + e.n / 2), e.built >= 1 ? e.B.sight : 3, (e.lvl || 0) + (e.B.look === 'tower' || e.B.look === 'beacon' ? 1 : 0)); }
  for (const b of G.blds) if (alive(b) && b.B.nt && b.hold >= 0 && isAlly(b.hold, H)) mark(Math.floor(b.tx + 1), Math.floor(b.ty + 1), b.B.sight, (b.lvl || 0) + 1);
  if (G.cfg.reveal) vis.fill(1);
  for (let i = 0; i < w * h; i++) if (vis[i]) G.exp[i] = 1;
  for (const b of G.blds) if (alive(b) && !b.seen && !hiddenFrom(b, H)) { if (vis[Math.floor(b.ty + b.n / 2) * w + Math.floor(b.tx + b.n / 2)]) b.seen = true; }
}
function visibleTo(e) { if (hiddenFrom(e, G.human)) return false; if (G.cfg.reveal) return true; if (e.k === 'u') return G.vis[Math.floor(e.y) * G.w + Math.floor(e.x)] === 1; for (let y = e.ty; y < e.ty + e.n; y++) for (let x = e.tx; x < e.tx + e.n; x++) if (G.vis[y * G.w + x]) return true; return false; }

// ---- separation ----
function separate() {
  for (const u of G.units) {
    if (!alive(u) || u.inTunnel) continue; const ru = u.def.size;
    unitsNear(u.x, u.y, 1.4, o => {
      if (o === u || !alive(o) || o.id < u.id) return; const rr = (ru + o.def.size) * 0.9; const dx = o.x - u.x, dy = o.y - u.y; const d2 = dx * dx + dy * dy; if (d2 >= rr * rr) return;
      const d = Math.sqrt(d2) || 0.01, push = (rr - d) * 0.35; const nx = d2 > 0.0001 ? dx / d : SR() - 0.5, ny = d2 > 0.0001 ? dy / d : SR() - 0.5;
      const wu = u.moving && !o.moving ? 0.25 : o.moving && !u.moving ? 0.75 : 0.5; const bigU = u.def.big ? 0.4 : 1, bigO = o.def.big ? 0.4 : 1;
      const ux = u.x - nx * push * wu * bigU, uy = u.y - ny * push * wu * bigU, ox = o.x + nx * push * (1 - wu) * bigO, oy = o.y + ny * push * (1 - wu) * bigO;
      if (walkable(Math.floor(ux), Math.floor(uy))) { u.x = ux; u.y = uy; } if (walkable(Math.floor(ox), Math.floor(oy))) { o.x = ox; o.y = oy; }
    });
  }
}
function stepGame() {
  G.tick++; G.time += TICK; G.pathBudget = 14; weatherTick(); if (G.tick % 300 === 1) recordHist();
  rebuildHash();
  for (const u of G.units) updUnit(u);
  for (const b of G.blds) if (alive(b)) { if (b.B.nt) updNeutral(b); if (b.owner >= 0) updBld(b); }
  separate();
  for (const p of G.projs) updProj(p);
  G.projs = G.projs.filter(p => !p.done);
  for (const p of G.parts) { p.life -= TICK; p.x += p.vx * TICK; p.y += p.vy * TICK; p.z += p.vz * TICK; p.vz -= p.g * TICK; if (p.z < 0) { p.z = 0; p.vz = 0; p.vx *= 0.5; p.vy *= 0.5; } }
  G.parts = G.parts.filter(p => p.life > 0); if (G.parts.length > 1400) G.parts.splice(0, G.parts.length - 1400);
  for (const d of G.decals) d.t -= TICK; G.decals = G.decals.filter(d => d.t > 0);
  if (G.roots) { for (const r of G.roots) r.t -= TICK; G.roots = G.roots.filter(r => r.t > 0); }
  for (const sc of G.scrap) sc.t -= TICK; if (G.tick % 15 === 0) G.scrap = G.scrap.filter(sc => sc.t > 0 && !sc.taken);
  for (const m of G.marks) m.t -= TICK; G.marks = G.marks.filter(m => m.t > 0);
  for (const m of G.pings) m.t -= TICK; G.pings = G.pings.filter(m => m.t > 0);
  for (const m of G.msgs) m.life -= TICK; G.msgs = G.msgs.filter(m => m.life > 0);
  if (G.tick % 6 === 0) computeFog();
  if (G.tick % 15 === 0) recalcPop();
  for (const P of G.players) if (P.ai && P.alive && (G.tick + P.id * 7) % 15 === 0) aiThink(P);
  if (G.tick % 30 === 0) checkEnd();
  // cleanup
  if (G.tick % 30 === 0) {
    G.ents = G.ents.filter(e => !e.remove); G.units = G.units.filter(e => !e.remove); G.blds = G.blds.filter(e => !e.remove);
    for (const id of [...G.byId.keys()]) if (G.byId.get(id).remove) G.byId.delete(id);
    G.sel = G.sel.filter(e => alive(e) && !e.inTunnel && !e.garr);
  }
}
function checkEnd() {
  for (const P of G.players) {
    if (!P.alive) continue;
    const hasB = G.blds.some(b => alive(b) && b.owner === P.id && !b.B.nt), hasW = G.units.some(u => alive(u) && u.owner === P.id && u.def.role === 'worker');
    const hasArmy = G.units.some(u => alive(u) && u.owner === P.id);
    if (!hasB && (!hasW || !hasArmy)) {
      P.alive = false; for (const u of G.units) if (alive(u) && u.owner === P.id) kill(u, null);
      msg(P.F.short + ' (' + P.cname + ') HAS BEEN DEFEATED', P.id === G.human ? '#ff6050' : '#a0e080'); sfx('horn', 0.7, 1);
    }
  }
  if (G.over) return;
  const H = G.players[G.human];
  if (!H.alive) { G.over = { win: false, t: 0 }; playSong('defeat'); if (!MP.on) { clearSave(); TITLE_SAVE = undefined; } return; }
  if (!G.players.some(P => P.alive && isEnemy(P.id, G.human))) { G.over = { win: true, t: 0 }; playSong('victory'); if (!MP.on) { clearSave(); TITLE_SAVE = undefined; } }
}

// ===================== faction mechanics =====================
const TREE_SET = {}; for (const k of TREE_KINDS) TREE_SET[DECOR_KINDS.indexOf(k)] = 1;
const PLANT_KIND = { shire: 'oak', trollshaws: 'pine', rivendell: 'birch', misty: 'snowpine', mirkwood: 'dark', erebor: 'pine', rohan: 'oak', gondor: 'oak', deadmarsh: 'birch', mordor: 'pine' };
function unitSpd(u) {
  const d = u.def, P = G.players[u.owner]; let m = 1;
  if (u.drumT > 0) m *= 1.2; if (u.chargeT > 0) m *= 1.7; if (d.mounted && G.time < P.hornT) m *= 1.4;
  if (d.mounted && P.up.shoes) m *= 1.15; if (P.up.fleet && (d.s.body === 'elf')) m *= 1.15; if (P.up.whips && d.orc) m *= 1.1;
  return m * wxSpd(u);
}
function gatherRate(u) { const d = u.def, P = G.players[u.owner]; return (d.gather || 1) * (P.tech.e1 ? 1.15 : 1) * (P.up.whips && d.role === 'worker' ? 1.4 : 1) * (P.up.delving ? 1.15 : 1) * (P.up.scav && d.role === 'worker' ? 1.2 : 1); }
function hiddenFrom(e, pid) { return !!(e && e.hid && !(e.det & (1 << pid)) && !isAlly(e.owner, pid)); }
// camouflage: concealed units/buildings stay invisible to a player until one of their units comes within 2.5 tiles or a detector (talan, hero) is in range
function updCamo() {
  const np = G.players.length;
  for (const u of G.units) {
    if (!alive(u) || u.inTunnel || u.garr) { u.hid = 0; continue; }
    const c = u.def.camo; if (!c) { u.hid = 0; continue; }
    if (u.moving || u.atkAnim > 0) u.stillT = 0; else u.stillT = (u.stillT || 0) + TICK * 6;
    const recent = u.lastAtk !== undefined && G.time - u.lastAtk < 2.5;
    let forest = false; const tx = Math.floor(u.x), ty = Math.floor(u.y); for (let dy = -1; dy <= 1 && !forest; dy++) for (let dx = -1; dx <= 1; dx++) { const x = tx + dx, y = ty + dy; if (x >= 0 && y >= 0 && x < G.w && y < G.h && isTree(y * G.w + x)) { forest = true; break; } }
    u.hid = !recent && (c === 2 || forest || u.stillT >= 1.5) ? 1 : 0;
  }
  for (const b of G.blds) b.hid = alive(b) && (b.B.trap || (b.B.camo && !(b.lastAtk !== undefined && G.time - b.lastAtk < 2))) ? 1 : 0;
  const ents = G.units.filter(u => u.hid).concat(G.blds.filter(b => b.hid));
  if (!ents.length) return;
  const dets = []; for (const u of G.units) if (alive(u) && !u.inTunnel && u.def.detect) dets.push([u.x, u.y, u.def.detect, u.owner]); for (const b of G.blds) if (alive(b) && b.built >= 1 && b.B.detect) dets.push([b.tx + b.n / 2, b.ty + b.n / 2, b.B.detect, b.owner]);
  for (const e of ents) {
    let det = 0; const ex = ecx(e), ey = ecy(e);
    unitsNear(ex, ey, 2.6, o => { if (alive(o) && isEnemy(o.owner, e.owner) && hyp(o.x - ex, o.y - ey) <= 2.5 + (e.k === 'b' ? e.n / 2 : 0)) for (let p = 0; p < np; p++) if (isAlly(p, o.owner)) det |= 1 << p; });
    for (const D of dets) if (isEnemy(D[3], e.owner) && hyp(D[0] - ex, D[1] - ey) <= D[2]) for (let p = 0; p < np; p++) if (isAlly(p, D[3])) det |= 1 << p;
    e.det = det;
  }
}
function unlinkBld(b) {
  if (b.gar && b.gar.length) ejectAll(b, false);
  if (b.mine) { b.mine.pit = null; markFoot(b.mine, 2); }
  if (b.B.tunnel) { const P = G.players[b.owner]; if (!G.blds.some(o => o !== b && alive(o) && o.owner === b.owner && o.B.tunnel && o.built >= 1)) { let n = 0; for (const u of G.units) if (alive(u) && u.owner === b.owner && u.inTunnel) { kill(u, null); n++; } if (n && b.owner === G.human) msg('THE TUNNELS COLLAPSE! ' + n + ' LOST INSIDE', '#ff7050'); } }
}
function emerge(P, b) {
  const inside = G.units.filter(u => alive(u) && u.owner === P.id && u.inTunnel); if (!inside.length) { if (P.id === G.human) msg('NOBODY IS IN THE TUNNELS', '#ff9060'); return; }
  let k = 0; for (const u of inside) { const sp = nearestFree(b.tx + b.n + (k % 3), b.ty + b.n - 1 + Math.floor(k / 3) % 4, b.tx + b.n + 3, b.ty + b.n) || [b.tx + b.n, b.ty + b.n]; u.x = sp[0] + 0.5; u.y = sp[1] + 0.5; u.inTunnel = false; u.hidden = false; u.order = null; u.path = null; if (b.rally) cmdMove([u], b.rally.x, b.rally.y, true); k++; }
  smoke(ecx(b), ecy(b), 10, 1.5); if (P.id === G.human) { msg(inside.length + ' GOBLINS BURST FROM THE HOLE!', '#d8e060'); sfx('order', 0.8); }
}
function useAbility(P, units, k, x, y) {
  const me = P.id === G.human;
  if (k === 'stance') { const us = units.filter(u => u.k === 'u' && u.def.ab === 'stance'); const on = !us.every(u => u.stance); for (const u of us) { u.stance = on; if (on) { u.order = null; u.path = null; u.moving = false; } } if (me && us.length) { msg(on ? 'SHIELD WALL! THEY WILL NOT MOVE UNTIL ORDERED' : 'SHIELD WALL BROKEN', '#c8d8ff'); sfx(on ? 'hammer' : 'click', 0.7); } }
  else if (k === 'charge') { let n = 0; for (const u of units) if (u.k === 'u' && u.def.ab === 'charge' && !(u.chgCD > G.time)) { u.chargeT = 4; u.chgCD = G.time + 25; n++; } if (n) { if (me) { msg('CHARGE!', '#ffd870'); sfx('horn', 0.6, 0.5); } } else if (me) msg('THE HORSES ARE STILL WINDED', '#ff9060'); }
  else if (k === 'entangle') { const c = units.find(u => u.k === 'u' && u.def.ab === 'entangle' && !(u.entCD > G.time)); if (!c) { if (me) msg('THE ROOTS ARE NOT YET READY', '#ff9060'); return; } if (hyp(c.x - x, c.y - y) > 11) { if (me) msg('TOO FAR AWAY (11 TILES)', '#ff9060'); return; } c.entCD = G.time + 40; let n = 0; unitsNear(x, y, 3.5, o => { if (alive(o) && isEnemy(o.owner, P.id) && hyp(o.x - x, o.y - y) <= 3.2) { o.rootT = 6; o.path = null; n++; } }); G.marks.push({ x, y, t: 1.2, col: '#70d040' }); G.roots = (G.roots || []).concat([{ x, y, t: 6 }]); playAt('magic', x, y); if (me) msg('THE FOREST SEIZES ' + n + ' FOES!', '#9ae070'); }
}
function bldAct(b) {
  const A = b.B.act, P = G.players[b.owner], me = b.owner === G.human; if (!A || b.built < 1 || b.sellT != null) return;
  if ((b.actCD || 0) > G.time) { if (me) msg('NOT READY: ' + Math.ceil(b.actCD - G.time) + 's', '#ff9060'); return; }
  b.actCD = G.time + A.cd;
  if (A.k === 'beacon') { for (let i = 0; i < 4; i++) { const sp = nearestFree(b.tx + 1 + (i % 2), b.ty + 1 + (i >> 1), b.tx + 2, b.ty + 2); if (sp) { const u = spawnUnit(P.id, P.f + '_fief', sp[0] + 0.5, sp[1] + 0.5); if (b.rally) cmdMove([u], b.rally.x, b.rally.y, true); } } for (let i = 0; i < 20; i++) G.parts.push({ x: b.tx + 0.5, y: b.ty + 0.5, z: 30 + Math.random() * 6, vx: (Math.random() - 0.5) * 0.4, vy: (Math.random() - 0.5) * 0.4, vz: 20, g: -4, life: 1.2, max: 1.2, col: pick(['#ff8020', '#ffd040', '#ff4010'], Math.random), sz: 2 }); recalcPop(); if (me) { msg('THE BEACON IS LIT! RIDERS ANSWER THE CALL', '#ffd060'); sfx('horn', 0.8, 0.5); } }
  else if (A.k === 'horn') { P.hornT = G.time + 15; if (me) { msg('THE GREAT HORN SOUNDS!', '#ffd870'); } sfx('horn', 0.9, 0.5); }
  else if (A.k === 'eldar') { for (const u of G.units) if (alive(u) && u.owner === P.id && !u.inTunnel) { u.hp = u.maxhp; u.wardT = 10; if (Math.random() < 0.5) sparks(u.x, u.y, 5, '#d0e8ff', 18); } if (me) { msg('THE LIGHT OF THE ELDAR SHINES!', '#d0e8ff'); sfx('magic', 0.9); sfx('upgrade', 0.6); } }
}
function bldMech(b, P) {
  const B = b.B, cx = b.tx + b.n / 2, cy = b.ty + b.n / 2;
  if (B.pit && b.mine) { const m = b.mine; if (m.gold > 0) { const amt = Math.min(m.gold, B.rate * TICK * (P.ai ? AI_DIFF[P.diff].gather : 1) * (P.up.whips ? 1.25 : 1)); m.gold -= amt; P.gold += amt; P.stats.gold += amt; b.incT = (b.incT || 0) + TICK; if (b.incT >= 4) { b.incT = 0; if (b.owner === G.human) G.parts.push({ x: cx, y: cy, z: 22, vx: 0, vy: 0, vz: 14, g: 0, life: 1.2, max: 1.2, col: '#ffe060', sz: 1, txt: '+' }); } if (m.gold <= 0 && b.owner === G.human) msg('A SLAVE MINE HAS RUN DRY', '#e0c060'); } }
  if (B.interest) { b.intT = (b.intT || 0) + TICK; if (b.intT >= 10) { b.intT = 0; const g = Math.min(25, Math.floor(P.gold * 0.01)); if (g > 0) { P.gold += g; P.stats.gold += g; if (b.owner === G.human) G.parts.push({ x: cx, y: cy, z: 24, vx: 0, vy: 0, vz: 14, g: 0, life: 1.4, max: 1.4, col: '#ffe060', sz: 1, txt: '+' + g }); } } }
  if (B.aura && (G.tick + b.id) % 10 === 0) unitsNear(cx, cy, B.aura.r, u => { if (!alive(u) || !isAlly(u.owner, b.owner) || hyp(u.x - cx, u.y - cy) > B.aura.r) return; if (B.aura.k === 'drums' && u.def.orc) u.drumT = 0.5; if (B.aura.k === 'rune') u.runeT = 0.5; });
  if (B.heal && (G.tick + b.id) % 15 === 0) unitsNear(cx, cy, B.heal.r, u => { if (!alive(u) || !isAlly(u.owner, b.owner) || u.hp >= u.maxhp || hyp(u.x - cx, u.y - cy) > B.heal.r) return; u.hp = Math.min(u.maxhp, u.hp + B.heal.amt * 0.5 * (P.up.light ? 2 : 1)); if (Math.random() < 0.25) G.parts.push({ x: u.x, y: u.y, z: 6, vx: 0, vy: 0, vz: 14, g: 0, life: 0.6, max: 0.6, col: '#a0ffb0', sz: 1 }); });
  if (P.F.bregen && b.hp < b.maxhp && !(b.hurtT > 0)) b.hp = Math.min(b.maxhp, b.hp + P.F.bregen * TICK);
  if (B.trap && (G.tick + b.id) % 8 === 0) { let hit = false; unitsNear(cx, cy, 1.6, u => { if (!hit && alive(u) && isEnemy(u.owner, b.owner) && !u.def.mounted && hyp(u.x - cx, u.y - cy) < 1.4) hit = true; }); if (hit) { unitsNear(cx, cy, 2, u => { if (alive(u) && isEnemy(u.owner, b.owner) && hyp(u.x - cx, u.y - cy) < 1.7) dealDamage(null, u, B.trap); }); sparks(cx, cy, 14, '#c8b090', 26); playAt('boom', cx, cy, 0.7); if (b.owner === G.human) msg('A TRAP SPRINGS!', '#d8e060'); kill(b, null); return; } }
  if (B.plant && (G.tick + b.id) % 120 === 0) plantTree(b);
}
function plantTree(b) {
  const B = b.B, cx = b.tx + b.n / 2, cy = b.ty + b.n / 2; let n = 0;
  for (let y = b.ty - 4; y < b.ty + b.n + 4; y++) for (let x = b.tx - 4; x < b.tx + b.n + 4; x++) if (x >= 0 && y >= 0 && x < G.w && y < G.h && isTree(y * G.w + x)) n++;
  if (n >= B.plant) return;
  for (let tries = 0; tries < 12; tries++) {
    const a = SR() * 6.283, rr = 1.8 + SR() * 2.8, x = Math.floor(cx + dcos(a) * rr), y = Math.floor(cy + dsin(a) * rr);
    if (x < 2 || y < 2 || x >= G.w - 2 || y >= G.h - 2) continue; const i = y * G.w + x;
    if (G.block[i] || G.ramp[i] || G.cliff[i] || G.t[i] === T.BRIDGE || G.t[i] === T.SBRIDGE || G.t[i] === T.PATH || G.t[i] === T.PAVED || G.t[i] === T.FARM) continue;
    let ok = true; for (let dy = -1; dy <= 1 && ok; dy++) for (let dx = -1; dx <= 1; dx++) { const j = (y + dy) * G.w + x + dx; if (G.block[j] || G.M.dec[j] >= 0) { ok = false; break; } }
    if (!ok) continue; let occ = false; unitsNear(x + 0.5, y + 0.5, 1.2, u => { if (alive(u) && hyp(u.x - x - 0.5, u.y - y - 0.5) < 0.9) occ = true; }); if (occ) continue;
    G.M.dec[i] = DECOR_KINDS.indexOf(PLANT_KIND[G.cfg.region] || 'oak'); G.M.decv[i] = Math.floor(SR() * 3); G.block[i] = 1; (G.planted = G.planted || []).push([i, G.M.dec[i], G.M.decv[i]]);
    for (let k = 0; k < 8; k++) G.parts.push({ x: x + 0.5, y: y + 0.5, z: 2, vx: (Math.random() - 0.5) * 0.8, vy: (Math.random() - 0.5) * 0.8, vz: 14, g: 40, life: 0.6, max: 0.6, col: pick(['#7ab040', '#a0d060', '#4e8a2c'], Math.random), sz: 1 });
    return;
  }
}
function updForage(u, o) {
  const d = u.def, P = G.players[u.owner];
  if (o.ph === 'go') {
    if (u.carry >= (d.carry || 8)) { o.ph = 'ret'; u.path = null; return; }
    if (o.tx < 0 || !isTree(o.ty * G.w + o.tx)) { const t = nearestTree(o.tx >= 0 ? o.tx : u.x, o.tx >= 0 ? o.ty : u.y, 12, u.id); if (!t) { u.order = null; if (u.owner === G.human) msg('NO TREES NEARBY - BUILD A SAPLING GROVE', '#e0c060'); return; } o.tx = t[0]; o.ty = t[1]; }
    const tree = { tx: o.tx, ty: o.ty, n: 1, k: 'm' };
    if (distE(u, tree) <= 0.75) {
      u.path = null; u.moving = false; face(u, o.tx + 0.5, o.ty + 0.5); o.mt = (o.mt || 0) + TICK * gatherRate(u);
      if (u.cd <= 0) { u.cd = 0.7; u.atkAnim = 0.4; if (Math.random() < 0.35) G.parts.push({ x: o.tx + 0.5, y: o.ty + 0.5, z: 10 + Math.random() * 10, vx: (Math.random() - 0.5) * 0.6, vy: (Math.random() - 0.5) * 0.6, vz: 4, g: 20, life: 0.9, max: 0.9, col: pick(['#6ab040', '#a0d060', '#d8b040'], Math.random), sz: 1 }); }
      if (o.mt >= 1.8) { o.mt = 0; u.carry = (d.carry || 8) * (P.ai ? AI_DIFF[P.diff].gather : 1); u.lastTree = [o.tx, o.ty]; o.ph = 'ret'; u.path = null; }
    } else { u.repathT -= TICK; if ((!u.path && !u.needPath) || u.repathT <= -3) { u.repathT = 0; const a = approachTile(u, tree); setPathTo(u, a[0] + 0.5, a[1] + 0.5, true); } if (moveStep(u) && distE(u, tree) > 0.75) { u.stuckT += TICK * 10; if (u.stuckT > 20) { u.stuckT = 0; o.tx = -1; } } }
  } else {
    const b = nearestDrop(u); if (!b) { u.moving = false; return; }
    if (distE(u, b) <= 0.75) {
      P.gold += Math.round(u.carry); P.stats.gold += Math.round(u.carry); u.carry = 0; o.ph = 'go'; u.path = null;
      if (u.owner === G.human) { playAt('gold', u.x, u.y, 0.5); G.parts.push({ x: u.x, y: u.y, z: 10, vx: 0, vy: 0, vz: 16, g: 0, life: 0.8, max: 0.8, col: '#ffe060', sz: 1, txt: '+' }); }
      if (o.tx < 0 || !isTree(o.ty * G.w + o.tx) || distPE(o.tx, o.ty, b) > 9) { const t = nearestTree(ecx(b), ecy(b), 12, u.id + G.tick); if (t) { o.tx = t[0]; o.ty = t[1]; } }
    } else { if (!u.path && !u.needPath) { const a = approachTile(u, b); setPathTo(u, a[0] + 0.5, a[1] + 0.5, true); } moveStep(u); }
  }
}
function meleeSfx(d) { const w = d.s.wpn; if (d.f === 'trolls' || d.big) return 'club'; if (w === 'club' || w === 'hammer') return d.f === 'erebor' ? 'clang' : 'club'; if (w === 'axe') return d.f === 'erebor' ? 'clang' : 'sword'; if (d.f === 'goblins') return 'stab'; if (d.s.body === 'elf') return 'swish'; return 'sword'; }

// ---- order queue, patrol ----
const ORDER_CMDS = { mv: 1, at: 1, ga: 1, hb: 1, fg: 1, tn: 1, pt: 1, bd: 1, st: 1, rt: 1, hp: 1, gr: 1 };
function endMove(u, o) { u.stuckT = 0; if (o.pat && !(u.oq && u.oq.length)) { const p = o.pat; o.pat = [o.x, o.y]; o.x = p[0]; o.y = p[1]; o.lastD = undefined; u.path = null; u.repathT = 0; } else u.order = null; }
function startPatrol(u, x, y) { cmdMove([u], x, y, true); if (u.order) u.order.pat = [u.x, u.y]; }
function runQueued(u, q) {
  const E = id => { const e = G.byId.get(id); return e && alive(e) ? e : null; };
  switch (q.t) {
    case 'mv': cmdMove([u], q.x, q.y, !!q.a); break;
    case 'pt': startPatrol(u, q.x, q.y); break;
    case 'at': { const t = E(q.g); if (t && t.k !== 'm' && isEnemy(u.owner, t.owner)) cmdAttack([u], t); break; }
    case 'ga': { const m = E(q.g); if (m && m.k === 'm') { if (u.def.role === 'worker' && !u.def.forage) cmdGather([u], m); else cmdMove([u], m.tx + 1, m.ty + 3, false); } break; }
    case 'hb': { const b = E(q.g); if (b && b.k === 'b' && b.owner === u.owner && b.sellT == null && (b.built < 1 || (u.def.repair && b.hp < b.maxhp))) cmdBuild([u], b); break; }
    case 'fg': if (typeof q.x === 'number' && isTree((q.y | 0) * G.w + (q.x | 0))) cmdForage([u], q.x | 0, q.y | 0); break;
    case 'tn': { const b = E(q.g); if (b && b.B.tunnel && b.owner === u.owner && !u.def.big) { u.order = { t: 'tunnel', b }; u.path = null; u.target = null; } break; }
    case 'gr': { const b = E(q.g); if (b && b.k === 'b' && garrOk(u.owner, b) && canGarr(u)) { u.order = { t: 'garr', b }; u.path = null; u.target = null; } break; }
  }
}

// ---- history for the post-game graphs (not part of the simulation state used by play) ----
function recordHist() {
  if (!G.hist) G.hist = { t: [], p: G.players.map(() => ({ g: [], a: [], k: [] })) }; if (G.over) return;
  G.hist.t.push(Math.round(G.time));
  G.players.forEach((P, i) => { const h = G.hist.p[i]; h.g.push(Math.round(P.stats.gold)); h.a.push(G.units.reduce((s, u) => s + (alive(u) && u.owner === P.id && u.def.role !== 'worker' ? (u.def.summon ? 100 : u.def.cost) : 0), 0)); h.k.push(P.stats.kills + P.stats.bkills); });
}

// ===================== GARRISONS, CREEPS AND CAPTURE POINTS =====================
// who may garrison: any foot soldier (no riders, siege, trolls or craftsmen)
function canGarr(u) { const d = u.def; return !u.garr && !d.mounted && !d.big && d.role !== 'worker' && d.role !== 'siege' && d.role !== 'titan'; }
function garrOk(pid, b) { return !!(b.B.garr && b.built >= 1 && b.sellT == null && (b.owner === pid || (b.B.nt && b.owner === -2))); }
function garrRange(u) { return u.def.rng > 0 ? u.def.rng + 2 : 4; }
function enterGarr(u, b) {
  if ((b.gar || []).length >= b.B.garr) { u.order = null; if (u.owner === G.human) msg(b.B.name + ' IS FULL (' + b.B.garr + ')', '#ff9060'); return; }
  if (b.owner === -2) { b.owner = u.owner; b.col = G.players[u.owner].col; b.seen = true; if (u.owner === G.human) { msg('YOUR TROOPS HOLD THE ' + b.B.name, '#a0e080'); sfx('complete', 0.6, 0.3); } else if (isEnemy(G.human, u.owner) && visibleTo(b)) msg('THE ENEMY HAS TAKEN A ' + b.B.name, '#ff9060'); }
  (b.gar = b.gar || []).push(u); u.garr = b; u.hidden = true; u.order = null; u.oq = null; u.target = null; u.path = null; u.moving = false; u.stance = false; u.hold = false; u.x = ecx(b); u.y = ecy(b);
  if (u.owner === G.human) playAt('order', u.x, u.y, 0.5);
}
function ejectAll(b, hurt) {
  const list = (b.gar || []).slice(); b.gar = []; let k = 0;
  for (const u of list) {
    if (!alive(u)) continue; u.garr = null; u.hidden = false;
    const sp = nearestFree(b.tx + b.n + (k % 3), b.ty + b.n - 1 + Math.floor(k / 3) % 4, b.tx + b.n + 3, b.ty + b.n) || [b.tx + b.n, b.ty + b.n];
    u.x = sp[0] + 0.5; u.y = sp[1] + 0.5; u.order = null; u.path = null; u.target = null; u.moving = false; k++; if (u.home) u.home = [u.x, u.y];
    if (hurt) dealDamage(null, u, u.maxhp * 0.2);
  }
  if (list.length) smoke(ecx(b), ecy(b), 6, 1.5);
  if (b.B.nt) releasePost(b);
}
function releasePost(b) { b.owner = -2; b.col = NT_COL; b.gar = []; }
// a held watchtower battered to nothing: the garrison is thrown out and the tower stands empty again
function clearPost(b, att) {
  const was = b.owner; ejectAll(b, true); b.hp = b.maxhp * 0.5; b.flash = 0.3; smoke(ecx(b), ecy(b), 14, 2); playAt('collapse', ecx(b), ecy(b), 0.6); shake(3);
  if (was === G.human) msg('YOUR GARRISON IS DRIVEN FROM THE ' + b.B.name, '#ff7050'); else if (att && att.owner === G.human) msg('THE ' + b.B.name + ' IS CLEARED - SEND TROOPS IN TO HOLD IT', '#a0e080');
}
// troops inside shoot from the walls with extra reach; foot soldiers throw spears
function updGarr(u) {
  const b = u.garr, d = u.def; if (!alive(b)) { u.garr = null; u.hidden = false; return; }
  if (u.cd > 0) u.cd -= TICK; if (u.atkAnim > 0) u.atkAnim -= TICK; if (u.flash > 0) u.flash -= TICK;
  if (d.regen && u.hp < u.maxhp) u.hp = Math.min(u.maxhp, u.hp + d.regen * TICK);
  if (u.cd > 0 || (G.tick + u.id) % 5) return;
  const r = garrRange(u), cx = ecx(b), cy = ecy(b); let best = null, bd = r + 0.01;
  unitsNear(cx, cy, r + 1.5, e => { if (!alive(e) || !isEnemy(u.owner, e.owner) || hiddenFrom(e, u.owner)) return; const dd = distPE(e.x, e.y, b); if (dd < bd) { bd = dd; best = e; } });
  if (!best) return;
  const melee = !(d.rng > 0), dd = hyp(best.x - cx, best.y - cy), pk = melee ? 'arrow' : (d.proj || 'arrow');
  u.cd = d.cd * (melee ? 1.3 : 1) * (0.9 + SR() * 0.2); u.atkAnim = 0.3; u.lastAtk = G.time; b.lastAtk = G.time;
  G.projs.push({ e0: (b.lvl || 0) * LP, e1: elevAt(best.x, best.y), kind: pk, x: cx, y: cy, z: 30, sx: cx, sy: cy, tx: best.x, ty: best.y, t: 0, dur: Math.max(0.15, dd / (pk === 'star' || pk === 'hex' ? 9 : 11)), tgt: best, att: u, owner: u.owner, dmg: attackPower(u, best) * (melee ? 0.5 : 1), splash: melee ? 0 : (d.splash || 0), arc: dd * 1.5, z0: 30 });
  playAt(pk === 'star' || pk === 'hex' ? 'magic' : 'arrow', cx, cy, 0.5);
}
// creeps guard a home spot: they attack what comes close, never chase far, and walk back to heal
function creepThink(u) {
  const hx = u.home[0], hy = u.home[1], dh = hyp(u.x - hx, u.y - hy);
  if (u.order && u.order.ret) { u.target = null; if (dh < 1.4) u.order = null; u.hp = Math.min(u.maxhp, u.hp + u.maxhp * 0.05 * TICK); return; }
  if (u.target && alive(u.target) && (dh > 10 || hyp(ecx(u.target) - hx, ecy(u.target) - hy) > 11)) { u.target = null; cmdMove([u], hx + (SR() - 0.5) * 1.5, hy + (SR() - 0.5) * 1.5, false); if (u.order) u.order.ret = 1; return; }
  if (!u.order && !u.target && (G.tick + u.id) % 6 === 0) {
    let foe = null; unitsNear(u.x, u.y, 6, o => { if (!foe && o !== u && alive(o) && o.camp === u.camp && o.target && alive(o.target)) foe = o.target; });
    if (foe) u.target = foe; else if (dh > 2.5) { cmdMove([u], hx + (SR() - 0.5), hy + (SR() - 0.5), false); if (u.order) u.order.ret = 1; }
    else if (u.hp < u.maxhp && !(u.hurtT > 0)) u.hp = Math.min(u.maxhp, u.hp + u.maxhp * 0.03 * 6 * TICK);
  }
}
const REGION_CREEPS = {
  shire: { s: ['boar', 'boar', 'boar'], g: ['poacher', 'poacher', 'outlaw'], b: ['troll', 'boar', 'boar'] },
  trollshaws: { s: ['wolf', 'wolf', 'wolf'], g: ['poacher', 'poacher', 'outlaw'], b: ['troll', 'troll'] },
  rivendell: { s: ['wolf', 'wolf', 'wolf'], g: ['poacher', 'outlaw', 'outlaw'], b: ['troll', 'wolf', 'wolf'] },
  misty: { s: ['warg', 'wolf', 'wolf'], g: ['poacher', 'poacher', 'outlaw'], b: ['troll', 'warg', 'warg'] },
  mirkwood: { s: ['spider', 'spider', 'spider'], g: ['poacher', 'poacher', 'outlaw'], b: ['brood', 'spider', 'spider'] },
  erebor: { s: ['wolf', 'wolf', 'wolf'], g: ['poacher', 'poacher', 'outlaw'], b: ['troll', 'wolf', 'wolf'] },
  rohan: { s: ['warg', 'wolf', 'wolf'], g: ['poacher', 'poacher', 'outlaw'], b: ['troll', 'warg', 'warg'] },
  gondor: { s: ['outlaw', 'outlaw', 'poacher'], g: ['poacher', 'poacher', 'outlaw'], b: ['troll', 'boar', 'boar'] },
  deadmarsh: { s: ['ghoul', 'ghoul', 'ghoul'], g: ['ghoul', 'poacher', 'poacher'], b: ['brood', 'ghoul', 'ghoul'] },
  mordor: { s: ['spider', 'spider', 'warg'], g: ['poacher', 'poacher', 'outlaw'], b: ['troll', 'spider', 'spider'] }
};
function placeNeutral(type, tx, ty) {
  const B = FACTIONS.wild.blds[type];
  const b = { id: G.nid++, k: 'b', owner: -2, type, tx, ty, lvl: G.hgt[ty * G.w + tx], n: B.sz, B, hp: B.hp, maxhp: B.hp, built: 1, queue: [], rally: null, cd: 0, flash: 0, col: NT_COL, fk: 'wild', seen: false, fireT: 0, hold: -1, cp: -1, cv: 0, gar: [] };
  addEnt(b); markFoot(b, 2); return b;
}
function spawnNeutrals() {
  const C = REGION_CREEPS[G.cfg.region] || REGION_CREEPS.shire;
  for (const q of G.M.sites || []) {
    const b = placeNeutral(q.k, q.x, q.y), cx = q.x + 1, cy = q.y + 1;
    const camp = list => list.forEach((k, i) => { const sp = nearestFree(cx - 1 + (i % 2) * 2, cy + 2 + (i >> 1), cx, cy); if (!sp) return; const u = spawnUnit(-1, 'wild_' + k, sp[0] + 0.5, sp[1] + 0.5); u.home = [sp[0] + 0.5, sp[1] + 0.5]; u.camp = b.id; u.fx = SR() < 0.5 ? -1 : 1; });
    if (q.k === 'ruin') { b.owner = -1; for (const k of C.g) { const u = spawnUnit(-1, 'wild_' + k, cx, cy); u.home = [cx, cy]; u.camp = b.id; b.gar.push(u); u.garr = b; u.hidden = true; } }
    else if (q.k === 'treasury') camp(C.s);
    else camp(C.b);
  }
}
// capture: stand beside a shrine with no rivals (and no creeps) nearby. Taking a held shrine first drains it back to neutral.
function updNeutral(b) {
  if (b.B.nt === 'post') { if (b.owner === -2 && b.hp < b.maxhp) b.hp = Math.min(b.maxhp, b.hp + 8 * TICK); return; }
  if ((G.tick + b.id) % 10) return;
  const STEP = 10 * TICK / 8; let creep = false, tm = null, multi = false; const cnt = {};
  unitsNear(ecx(b), ecy(b), 4.5, u => { if (!alive(u) || u.hidden || distPE(u.x, u.y, b) > 2.6) return; if (u.owner < 0) { creep = true; return; } const t = G.players[u.owner].team; if (tm === null) tm = t; else if (t !== tm) multi = true; cnt[u.owner] = (cnt[u.owner] || 0) + 1; });
  const holdT = b.hold >= 0 ? G.players[b.hold].team : null, me = G.human;
  if (tm === null || creep || multi) { if (tm === null && !creep) { if (b.hold >= 0) b.cv = Math.min(1, b.cv + STEP); else b.cv = Math.max(0, b.cv - STEP * 0.5); } b.contest = multi || (creep && tm !== null); }
  else {
    b.contest = false; let cap = -1, cn = 0; for (const k in cnt) if (cnt[k] > cn || (cnt[k] === cn && +k < cap)) { cn = cnt[k]; cap = +k; }
    const sp = STEP * Math.min(2, 1 + (cn - 1) * 0.2);
    if (holdT === tm) b.cv = Math.min(1, b.cv + sp);
    else if (b.hold >= 0) { b.cv -= sp; if (b.cv <= 0) { const was = b.hold; b.hold = -1; b.cp = -1; b.cv = 0; b.col = NT_COL; recalcPop(); if (was === me) { msg('YOU HAVE LOST THE ' + b.B.name, '#ff7050'); sfx('alert', 0.6, 1); } } }
    else { if (b.cp >= 0 && G.players[b.cp].team !== tm) b.cv = 0; b.cp = cap; b.cv += sp;
      if (b.cv >= 1) { b.cv = 1; b.hold = cap; b.col = G.players[cap].col; b.seen = true; recalcPop(); gainXP(G.players[cap], 60);
        if (cap === me) { msg('CAPTURED: ' + b.B.name + ' - ' + b.B.desc.toUpperCase(), '#a0e080'); sfx('complete', 0.7); sfx('horn', 0.4, 0.5); }
        else if (isEnemy(me, cap) && G.exp[Math.floor(ecy(b)) * G.w + Math.floor(ecx(b))]) msg('THE ENEMY HAS CAPTURED THE ' + b.B.name, '#ff9060'); } }
  }
  if (b.hold < 0) return; const P = G.players[b.hold];
  if (b.B.nt === 'gold') { const g = 1.2 * 10 * TICK; P.gold += g; P.stats.gold += g; b.incT = (b.incT || 0) + 10 * TICK; if (b.incT >= 4) { b.incT = 0; if (b.hold === me) G.parts.push({ x: b.tx + 1, y: b.ty + 1, z: 26, vx: 0, vy: 0, vz: 14, g: 0, life: 1.2, max: 1.2, col: '#ffe060', sz: 1, txt: '+' }); } }
  if (b.B.nt === 'heal') unitsNear(ecx(b), ecy(b), 7.5, u => { if (!alive(u) || u.hidden || !isAlly(u.owner, b.hold) || u.hp >= u.maxhp || hyp(u.x - ecx(b), u.y - ecy(b)) > 7) return; u.hp = Math.min(u.maxhp, u.hp + 5 * 10 * TICK); if (Math.random() < 0.3) G.parts.push({ x: u.x, y: u.y, z: 6, vx: 0, vy: 0, vz: 14, g: 0, life: 0.6, max: 0.6, col: '#a0e0ff', sz: 1 }); });
}

// ===================== GARRISON CLEARERS =====================
const PROJ_FX = {
  flame: { trail: 0.9, cols: ['#ff5010', '#ffa030', '#ffe070'], vz: 6, life: 0.3, sz: 2, burst: 10, snd: 'boom' },
  smoke: { trail: 0.7, cols: ['#5a5a5a', '#7a7a7a', '#9a9a9a'], vz: 4, life: 0.6, sz: 2, smoke: 1, burst: 12, snd: 'boom' },
  gas: { trail: 0.7, cols: ['#8aa030', '#b0c840', '#5a7020'], vz: 4, life: 0.6, sz: 2, smoke: 1, burst: 12, snd: 'magic' },
  swarm: { trail: 0.9, cols: ['#2a2010', '#e0c040', '#1a1408'], vz: 2, life: 0.35, sz: 1, burst: 14, snd: 'arrow' },
  dawn: { trail: 0.8, cols: ['#fff4c0', '#ffffff', '#ffd870'], vz: 5, life: 0.4, sz: 1, burst: 14, snd: 'magic' }
};
// a clearer's hit on a garrisoned building: 'burn' strikes everyone inside, 'flush' drives them all out
function clearHit(att, b, dmg) {
  const cx = ecx(b), cy = ecy(b), d = att.def;
  if (d.clear === 'flush') {
    b.flushV = (b.flushV || 0) + dmg; if (b.flushV < 60) return; b.flushV = 0;
    const list = b.gar.slice(), was = b.owner; ejectAll(b, false);
    for (const u of list) if (alive(u)) { dealDamage(att, u, dmg * 0.4); u.rootT = Math.max(u.rootT || 0, 1.2); }
    sparks(cx, cy, 16, d.proj === 'dawn' ? '#fff4c0' : '#c8b898', 30); if (!d.proj) shake(3);
    if (was === G.human) msg('YOUR GARRISON IS DRIVEN OUT OF THE ' + b.B.name + '!', '#ff7050');
    return;
  }
  let died = 0;
  for (const u of b.gar.slice()) { if (!alive(u)) continue; u.hp -= dmg * 1.1 * Math.max(0.4, 1 - u.def.arm * 0.04); u.flash = 0.15; u.hurtT = 2; if (u.hp <= 0) { kill(u, att); died++; } }
  const fx = PROJ_FX[d.proj] || { cols: ['#ff6010', '#ffc040'], smoke: 0 };
  for (let i = 0; i < 6; i++) G.parts.push({ x: cx + (Math.random() - 0.5) * b.n, y: cy + (Math.random() - 0.5) * b.n, z: 14 + Math.random() * 16, vx: 0, vy: 0, vz: 10, g: -2, life: 0.8, max: 0.8, col: pick(fx.cols, Math.random), sz: 2, smoke: fx.smoke });
  if (b.owner === G.human && !(b.clearMsgT > G.time)) { b.clearMsgT = G.time + 8; msg('YOUR GARRISON IN THE ' + b.B.name + ' IS UNDER ATTACK FROM WITHIN!', '#ff7050'); sfx('alert', 0.6, 1); }
}
