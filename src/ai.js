// ===================== AI: computer opponents (each faction follows its own plan) =====================
const AI_DIFF = {
  easy: { gather: 0.8, train: 0.8, build: 0.85, wave: 7, waveGrow: 2, maxW: 8, delay: 300, rax: 1, ups: 0, step: 48 },
  normal: { gather: 1.0, train: 1.0, build: 1.0, wave: 8, waveGrow: 2, maxW: 12, delay: 200, rax: 2, ups: 1, step: 30 },
  hard: { gather: 1.3, train: 1.25, build: 1.25, wave: 9, waveGrow: 3, maxW: 15, delay: 130, rax: 2, ups: 1, step: 22 }
};
function aiNew(P) { return { wave: 0, thresh: AI_DIFF[P.diff].wave * 125, target: null, attacking: false, lastBuild: 0, rnd: mulberry32(P.id * 777 + 5) }; }
function aiFindSpot(P, type, nearX, nearY, rmin = 3, rmax = 14) {
  const B = bdef(P.f, type), n = B.sz, A = P.ai; const cands = [];
  for (let r = rmin; r <= rmax; r++) {
    for (let k = 0; k < 16; k++) {
      const a = A.rnd() * Math.PI * 2; const tx = Math.round(nearX + dcos(a) * r - n / 2), ty = Math.round(nearY + dsin(a) * r - n / 2);
      if (!canPlace(P.id, type, tx, ty)) continue;
      let ok = true; // keep a margin around for paths
      for (let y = ty - 1; y <= ty + n && ok; y++) for (let x = tx - 1; x <= tx + n; x++) { if (x < 0 || y < 0 || x >= G.w || y >= G.h) { ok = false; break; } if (G.block[y * G.w + x] === 2) { ok = false; break; } }
      if (!ok) continue;
      let nearMine = false; for (const m of G.minesL) if (Math.abs(m.tx + 1 - (tx + n / 2)) < 2.6 + n / 2 && Math.abs(m.ty + 1 - (ty + n / 2)) < 2.6 + n / 2) nearMine = true;
      if (nearMine && !B.drop) continue;
      if (G.units.some(u => u.home && alive(u) && hyp(u.home[0] - tx - n / 2, u.home[1] - ty - n / 2) < 7)) continue;
      cands.push([tx, ty]); if (cands.length > 2) return cands[0];
    }
    if (cands.length) return cands[0];
  }
  return null;
}
function aiPopB(F) { return F.order.find(id => F.blds[id].pop && !F.blds[id].hall && !F.blds[id].trains); }
function aiDropB(F) { return F.order.find(id => F.blds[id].drop && !F.blds[id].hall); }
function aiThink(P) {
  const A = P.ai, D = AI_DIFF[P.diff], id = P.id, F = P.F;
  const myU = G.units.filter(u => alive(u) && u.owner === id && !u.inTunnel && !u.garr), myB = G.blds.filter(b => alive(b) && b.owner === id && !b.B.nt);
  const hq = myB.find(b => b.B.hall) || myB[0]; if (!hq) return;
  const hx = hq.tx + hq.n / 2, hy = hq.ty + hq.n / 2;
  const workers = myU.filter(u => u.def.role === 'worker'), army = myU.filter(u => u.def.role !== 'worker');
  const cnt = t => myB.filter(b => b.type === t).length, done = t => myB.some(b => b.type === t && b.built >= 1);
  if (P.diff !== 'easy') for (const b of myB) if (b.built >= 1 && b.sellT == null && !b.B.hall && !b.B.wall && !b.B.trap && b.hurtT > 0 && b.hp < b.maxhp * 0.12) sellBld(b);
  const unfinished = myB.filter(b => b.built < 1 && b.sellT == null);
  for (const b of unfinished) { const has = workers.some(w => w.order && w.order.t === 'build' && w.order.b === b); if (!has && workers.length) { const w = workers.slice().sort((a, c) => distE(a, b) - distE(c, b))[0]; cmdBuild([w], b); } }
  // repairers (gondor, erebor) mend damaged buildings when safe
  if (workers.some(w => w.def.repair) && !threatNear(id, hx, hy)) { const dmg = myB.find(b => b.built >= 1 && b.hp < b.maxhp * 0.7 && !b.hurtT); if (dmg && !workers.some(w => w.order && w.order.t === 'build' && w.order.b === dmg)) { const w = workers.filter(w => !(w.order && w.order.t === 'build')).sort((a, c) => distE(a, dmg) - distE(c, dmg))[0]; if (w) cmdBuild([w], dmg); } }
  for (const w of workers) if (!w.order) { const drop = nearestDrop(w) || hq; autoGather([w], ecx(drop), ecy(drop), 40); }
  const queued = (b, role) => b.queue.filter(q => q.kind === 'unit' && UDEF[q.id].role === role).length;
  const maxW = D.maxW + (F.start.worker === 'forager' ? 2 : 0) - (myB.filter(b => b.B.pit).length >= 2 ? 2 : 0);
  if (workers.length + queued(hq, 'worker') < maxW && hq.queue.length < 2) trainUnit(hq, F.start.worker);
  // ---- build plan
  const building = unfinished.length, T = G.time; let want = null, spot = null;
  const popB = aiPopB(F), dropB = aiDropB(F), popMax = F.popMax || 150;
  if (popB && P.popCap - P.pop < 6 && P.popCap < popMax && unfinished.every(b => b.type !== popB)) want = popB;
  else if (workers.length >= 4) {
    for (let i = 0; i < F.ai.plan.length; i++) {
      if (T < i * D.step * 0.9 + 20) break; if (i >= 3 && army.length < (i - 2) * 2 && P.gold < 900) break;
      const [k, c] = F.ai.plan[i].split(':'); const need = +(c || 1); const B = F.blds[k];
      if (!B || cnt(k) >= need) continue; if (!reqOk(id, B.req)) continue; if (P.diff === 'easy' && B.tier === 3) continue;
      want = k; break;
    }
    if (!want && P.gold > 500 && T > 300) { const rax = F.order.find(k => F.blds[k].look === 'barracks'); if (cnt(rax) < D.rax) want = rax; }
    if (!want && popB && cnt(popB) < 2 && T > 90) want = popB;
  }
  if (want) {
    const B = F.blds[want];
    if (P.gold >= B.cost && building < (P.diff === 'hard' ? 2 : 1) && workers.length >= 2) {
      if (B.pit) { const m = G.minesL.filter(m => !m.pit && m.gold > 600 && distPE(hx, hy, m) < 26 && canPlace(id, want, m.tx, m.ty)).sort((a, b) => distPE(hx, hy, a) - distPE(hx, hy, b))[0]; if (m) spot = [m.tx, m.ty]; }
      else if (B.drop && !B.hall) { const mines = G.minesL.filter(m => m.gold > 800 && !m.pit && distPE(hx, hy, m) > 6 && distPE(hx, hy, m) < 22).sort((a, b) => distPE(hx, hy, a) - distPE(hx, hy, b)); if (F.start.worker === 'forager') { const t = nearestTree(hx + (A.rnd() - 0.5) * 16, hy + (A.rnd() - 0.5) * 16, 10, id); if (t) spot = aiFindSpot(P, want, t[0], t[1], 2, 5); } else if (mines[0]) spot = aiFindSpot(P, want, mines[0].tx + 1, mines[0].ty + 1, 3, 6); }
      else if (B.trap) { const e = aiEnemyDir(P, hx, hy); spot = aiFindSpot(P, want, hx + e[0] * 9, hy + e[1] * 9, 0, 4); }
      else if (B.tunnel && !B.hall) { const e = aiEnemyDir(P, hx, hy); spot = aiFindSpot(P, want, hx + e[0] * (6 + cnt(want) * 7), hy + e[1] * (6 + cnt(want) * 7), 0, 6); }
      else if (B.look === 'tower' || B.look === 'runestone') { const e = aiEnemyDir(P, hx, hy); spot = aiFindSpot(P, want, hx + e[0] * 6, hy + e[1] * 6, 1, 6); }
      else if (B.look === 'camp') { const e = aiEnemyDir(P, hx, hy); spot = aiFindSpot(P, want, hx + e[0] * 16, hy + e[1] * 16, 0, 8); }
      else spot = aiFindSpot(P, want, hx, hy, B.plant ? 4 : 4, 15);
      if (spot) {
        const builder = workers.filter(w => !(w.order && w.order.t === 'build')).sort((a, b) => hyp(a.x - spot[0], a.y - spot[1]) - hyp(b.x - spot[0], b.y - spot[1]))[0];
        if (builder) { const r = orderBuild(id, [builder], want, spot[0], spot[1]); if (typeof r === 'object' && r && P.diff !== 'easy' && workers.length > 6 && !B.pop) { const helper = workers.find(w => w !== builder && w.order && (w.order.t === 'gather' || w.order.t === 'forage')); if (helper) cmdBuild([helper], r); } }
      }
    }
  }
  // drop-offs beside fresh mines when the near ones run dry
  if (dropB && T > 400 && cnt(dropB) < 3 && !building && P.gold > 300 && F.start.worker !== 'forager' && !myB.some(b => b.B.pit)) {
    const nearDry = !G.minesL.some(m => m.gold > 0 && !m.pit && myB.some(b => b.B.drop && distPE(m.tx + 1, m.ty + 1, b) < 8));
    if (nearDry) { const m = nearestMine(hx, hy, 40); if (m) { const s = aiFindSpot(P, dropB, m.tx + 1, m.ty + 1, 3, 6); if (s && workers[0]) orderBuild(id, [workers[0]], dropB, s[0], s[1]); } }
  }
  // expansion
  const hallId = F.start.hall;
  if (!want && reqOk(id, F.blds[hallId].req) && P.diff !== 'easy' && cnt(hallId) < 2 && T > 520 && P.gold > F.blds[hallId].cost + 300 && !building) {
    const far = G.minesL.filter(m => m.gold > 3000 && !m.pit && !myB.some(b => b.B.drop && distPE(m.tx + 1, m.ty + 1, b) < 12)).sort((a, b) => distPE(hx, hy, a) - distPE(hx, hy, b))[0];
    if (far && distPE(hx, hy, far) < 45) { const sp = aiFindSpot(P, hallId, far.tx + 1, far.ty + 1, 4, 8); if (sp) { const bw = workers.slice(0, 2); if (bw.length) orderBuild(id, bw, hallId, sp[0], sp[1]); } }
  }
  // hero and upgrades
  if (hasBld(id, F.heroReq) && P.gold > UDEF[P.f + '_' + F.hero].cost + 150 && T > 240) trainUnit(hq, F.hero);
  if (D.ups && T > 330 && P.gold > 650) for (const b of myB) { if (b.built < 1 || !b.B.ups || b.queue.length) continue; const k = b.B.ups.find(k => !P.up[k] && k !== 'mastery' && (!UPGRADES[k].req || hasBld(id, UPGRADES[k].req))); if (k) { startUpgrade(b, k); break; } }
  const t3 = myB.find(b => b.B.tier === 3 && b.built >= 1); if (t3 && !P.up.mastery && P.gold > 1100 && t3.queue.length === 0 && (t3.B.ups || []).includes('mastery')) startUpgrade(t3, 'mastery');
  // army
  let reserve = want && (want === popB || army.length >= 6) ? F.blds[want].cost : 0;
  if (t3 && t3.B.trains && !threatNear(id, hx, hy)) { const tk = t3.B.trains.find(k => UDEF[P.f + '_' + k].role === 'titan'), td = tk && UDEF[P.f + '_' + tk]; if (td && G.units.filter(u => alive(u) && u.owner === id && u.def.role === 'titan').length < 2 && !t3.queue.length) { if (P.gold >= unitCost(P, td)) trainUnit(t3, tk); else reserve += unitCost(P, td); } }
  const tot = {}; for (const u of army) tot[u.def.key] = (tot[u.def.key] || 0) + 1;
  for (const b of myB) {
    if (b.built < 1 || !b.B.trains || b.B.hall || b.queue.length >= 2) continue;
    const keys = b.B.trains.filter(k => { const d = UDEF[P.f + '_' + k]; return d && !d.summon && d.role !== 'titan' && reqOk(id, d.req) && (!d.reqUp || P.up[d.reqUp]); }); if (!keys.length) continue;
    let best = null, bs = 1e9; for (const k of keys) { const s = (tot[k] || 0) / ((F.ai.mix[k] || 1)) + A.rnd() * 0.5; if (s < bs) { bs = s; best = k; } }
    const d = UDEF[P.f + '_' + best]; if (d && P.gold - reserve >= unitCost(P, d)) { trainUnit(b, best); tot[best] = (tot[best] || 0) + (d.batch || 1); }
  }
  // commander tech
  if (P.pts > 0) { if (!A.techOrder) { const br = ['w', 'd', 'e']; const f = br[Math.floor(A.rnd() * 3)]; A.techOrder = [f + '1', f + '2', f + '3', f + '4', 'w1', 'd1', 'e1', 'w2', 'd2', 'e2', 'w3', 'd3', 'e3', 'w4', 'd4', 'e4']; }
    for (const k of A.techOrder) if (techAvail(P, k)) { buyTech(P, k); break; } }
  // defence
  let threat = null; unitsNear(hx, hy, 13, u => { if (!threat && alive(u) && isEnemy(id, u.owner) && !hiddenFrom(u, id)) threat = u; });
  if (threat) { for (const u of army) if (!u.target && (!u.order || u.order.t !== 'attack') && hyp(u.x - hx, u.y - hy) < 22) cmdMove([u], threat.x, threat.y, true); }
  if (threat) { if (powerReady(P, 'wall')) usePower(P, 'wall', threat.x, threat.y); if (powerReady(P, 'muster')) usePower(P, 'muster', 0, 0); aiActs(P, myB, true); }
  // faction abilities in the field
  aiAbilities(P, army);
  aiNeutral(P, army, hx, hy, !!threat);
  // attack waves
  const armyV = army.reduce((s, u) => s + (u.def.summon ? 100 : u.def.cost), 0);
  if (!A.attacking && T > D.delay && armyV >= A.thresh && army.length >= 4) { A.attacking = true; A.wave++; A.waveV = armyV; A.thresh = Math.min(4200, A.thresh + D.waveGrow * 160); A.target = null; }
  if (A.attacking) {
    if (!alive(A.target)) A.target = aiPickTarget(P, hx, hy);
    if (!A.target) { A.attacking = false; return; }
    const tx = ecx(A.target), ty = ecy(A.target);
    // reinforcements trained after the wave left wait at home until five can march together, instead of trickling in one by one
    const late = army.filter(u => !(u.order && u.order.wave === A.wave) && !u.target && hyp(u.x - hx, u.y - hy) < 14), hold = late.length < 5 && late.length < army.length;
    for (const u of army) { if (u.order && u.order.t === 'tunnel') continue; if (u.order && u.order.t === 'move' && u.order.amove && u.order.wave === A.wave && alive(A.target) && hyp(u.order.x - tx, u.order.y - ty) < 4) continue; if (u.target) continue; if (hold && late.includes(u)) continue; cmdMove([u], tx, ty, true); if (u.order) u.order.wave = A.wave; }
    if (alive(A.target) && army.some(u => hyp(u.x - tx, u.y - ty) < 9)) {
      if (powerReady(P, 'rally')) usePower(P, 'rally', 0, 0);
      if (powerReady(P, 'fire')) usePower(P, 'fire', tx, ty);
      if (powerReady(P, 'muster')) usePower(P, 'muster', 0, 0);
      aiActs(P, myB, false);
    }
    if (armyV < Math.max(A.thresh * 0.25, (A.waveV || 0) * 0.35) || army.length < 3) { A.attacking = false; for (const u of army) if (u.order && u.order.amove) cmdMove([u], hx + 2, hy + 2, true); }
  }
}
function aiEnemyDir(P, hx, hy) { let best = null, bd = 1e9; for (const Q of G.players) if (Q.alive && isEnemy(P.id, Q.id)) { const d = hyp(Q.start[0] - hx, Q.start[1] - hy); if (d < bd) { bd = d; best = Q; } } if (!best) return [0, 0]; const dx = best.start[0] - hx, dy = best.start[1] - hy, l = hyp(dx, dy) || 1; return [dx / l, dy / l]; }
function aiActs(P, myB, home) { for (const b of myB) if (b.B.act && b.built >= 1 && !((b.actCD || 0) > G.time)) { if (b.B.act.k === 'eldar' && !G.units.some(u => alive(u) && u.owner === P.id && u.hp < u.maxhp * 0.5)) continue; bldAct(b); } }
function aiAbilities(P, army) {
  if ((G.tick + P.id) % 30 !== 0) return;
  const chargers = army.filter(u => u.def.ab === 'charge' && !(u.chgCD > G.time) && u.target && alive(u.target) && distE(u, u.target) > 1.5 && distE(u, u.target) < 7);
  if (chargers.length) useAbility(P, chargers, 'charge', 0, 0);
  const ent = army.find(u => u.def.ab === 'entangle' && !(u.entCD > G.time));
  if (ent) { let best = null, bn = 2; unitsNear(ent.x, ent.y, 10, o => { if (!alive(o) || !isEnemy(o.owner, P.id) || hiddenFrom(o, P.id)) return; let n = 0; unitsNear(o.x, o.y, 3, q => { if (alive(q) && isEnemy(q.owner, P.id) && hyp(q.x - o.x, q.y - o.y) < 3) n++; }); if (n > bn) { bn = n; best = o; } }); if (best) useAbility(P, [ent], 'entangle', best.x, best.y); }
  // goblins: fill the tunnels near home, burst out near the target
  if (P.F.salvage && P.ai.attacking && alive(P.ai.target) && P.ai.tunWave !== P.ai.wave) { const holes = G.blds.filter(b => alive(b) && b.owner === P.id && b.B.tunnel && b.built >= 1), tx = ecx(P.ai.target), ty = ecy(P.ai.target);
    const fwd = holes.slice().sort((a, b) => distPE(tx, ty, a) - distPE(tx, ty, b))[0], home = holes.slice().sort((a, b) => distPE(tx, ty, b) - distPE(tx, ty, a))[0];
    if (fwd && home && fwd !== home && distPE(tx, ty, fwd) < 18 && distPE(tx, ty, home) > distPE(tx, ty, fwd) + 15) { P.ai.tunWave = P.ai.wave; const go = army.filter(u => !u.def.big && distE(u, home) < 14); for (const u of go) { u.order = { t: 'tunnel', b: home }; u.path = null; u.target = null; } } }
  if (P.F.salvage && P.ai.attacking && alive(P.ai.target)) { const holes = G.blds.filter(b => alive(b) && b.owner === P.id && b.B.tunnel && b.built >= 1); const tx = ecx(P.ai.target), ty = ecy(P.ai.target); const nh = holes.sort((a, b) => distPE(tx, ty, a) - distPE(tx, ty, b))[0]; if (nh && distPE(tx, ty, nh) < 16 && G.units.some(u => alive(u) && u.owner === P.id && u.inTunnel)) emerge(P, nh); }
}
function aiPickTarget(P, hx, hy) {
  let best = null, bd = 1e9;
  for (const b of G.blds) { if (!alive(b) || !isEnemy(P.id, b.owner) || hiddenFrom(b, P.id) || b.B.wall || b.B.nt) continue; const d = distPE(hx, hy, b) + (b.B.look === 'tower' ? 6 : 0); if (d < bd) { bd = d; best = b; } }
  if (!best) for (const u of G.units) { if (!alive(u) || !isEnemy(P.id, u.owner) || u.inTunnel || u.garr || u.owner < 0) continue; const d = hyp(u.x - hx, u.y - hy); if (d < bd) { bd = d; best = u; } }
  return best;
}
function threatNear(id, x, y) { let t = false; unitsNear(x, y, 13, u => { if (!t && alive(u) && isEnemy(id, u.owner) && !hiddenFrom(u, id)) t = true; }); return t; }

// neutral map: archers man the walls when the base is attacked; idle armies clear creep camps and take shrines and watchtowers
function aiNeutral(P, army, hx, hy, threat) {
  const A = P.ai, id = P.id, T = G.time;
  if (threat) A.threatT = T;
  for (const b of G.blds) { if (!alive(b) || b.owner !== id || !b.B.garr || b.B.nt || b.built < 1) continue;
    const inside = (b.gar || []).length;
    if (threat && inside < b.B.garr) { const c = army.filter(u => u.def.rng > 0 && canGarr(u) && !(u.order && u.order.t === 'garr') && distE(u, b) < 9).slice(0, b.B.garr - inside); for (const u of c) { u.order = { t: 'garr', b }; u.path = null; u.target = null; } }
    else if (!threat && inside && T - (A.threatT || 0) > 12) ejectAll(b, false);
  }
  // armies passing an empty watchtower leave a few soldiers in it (at most two towers)
  if (T >= (A.postCheck || 0) && P.diff !== 'easy') { A.postCheck = T + 3;
    if (G.blds.filter(b => b.B.nt === 'post' && b.owner === id).length < 2) for (const b of G.blds) { if (!alive(b) || b.B.nt !== 'post' || b.owner !== -2) continue;
      const near = army.filter(u => canGarr(u) && distE(u, b) < 8 && !(u.order && u.order.t === 'garr')).slice(0, 3); if (near.length >= 2) { for (const u of near) { u.order = { t: 'garr', b }; u.path = null; u.target = null; } break; } } }
  if (A.attacking || threat || T < (P.diff === 'easy' ? 360 : P.diff === 'hard' ? 120 : 200) || T < (A.objCheck || 0)) return;
  A.objCheck = T + 2;
  const want = b => alive(b) && b.B.nt && (b.B.nt === 'post' ? b.owner === -2 || b.owner === -1 || isEnemy(id, b.owner) : !(b.hold >= 0 && isAlly(b.hold, id)));
  let obj = A.obj ? G.byId.get(A.obj) : null;
  if (!obj || !want(obj) || T - (A.objT || 0) > 100) { obj = null; let bd = 46; for (const b of G.blds) { if (!want(b)) continue; const d = distPE(hx, hy, b); if (d < bd) { bd = d; obj = b; } } A.obj = obj ? obj.id : 0; A.objT = T; }
  if (!obj) return;
  let foeV = obj.owner === -1 ? 450 : 0; unitsNear(ecx(obj), ecy(obj), 7, o => { if (alive(o) && o.owner === -1) foeV += o.def.cost; });
  const myV = army.reduce((s, u) => s + u.def.cost, 0); if (army.length < 4 || myV < foeV * 1.6 + 250) return;
  const free = army.filter(u => !u.target && !(u.order && (u.order.t === 'attack' || u.order.t === 'garr' || u.order.t === 'tunnel' || (u.order.t === 'move' && u.order.obj === obj.id))));
  if (obj.B.nt === 'post' && obj.owner !== -2) { for (const u of free) cmdAttack([u], obj); return; }
  let rest = free;
  if (obj.B.nt === 'post') { const inf = free.filter(canGarr).slice(0, obj.B.garr - (obj.gar || []).length); for (const u of inf) { u.order = { t: 'garr', b: obj }; u.path = null; } rest = free.filter(u => !inf.includes(u)); }
  for (const u of rest) { cmdMove([u], ecx(obj) + (A.rnd() - 0.5) * 2, ecy(obj) + 1.6 + (A.rnd() - 0.5) * 1.5, true); if (u.order) u.order.obj = obj.id; }
}
