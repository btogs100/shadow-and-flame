// ===================== RENDER: world view =====================
const RINGS = new Map();
function ringSprite(rx, col, dash) {
  const k = rx + col + dash; let c = RINGS.get(k); if (c) return c;
  const w = rx * 2 + 3, h = rx + 3, pb = new PB(w, h), cx = w / 2, cy = h / 2, ry = rx / 2;
  for (let a = 0; a < 360; a += 2) { if (dash && Math.floor(a / 20) % 2) continue; const t = a * Math.PI / 180; pb.set(cx + Math.cos(t) * rx - 0.5, cy + Math.sin(t) * ry - 0.5, col); }
  c = pb.canvas(); RINGS.set(k, c); return c;
}
const DIAM = {};
function diamondSprite(kind) {
  if (DIAM[kind]) return DIAM[kind];
  const pb = new PB(34, 18);
  pb.poly([[17, 0], [34, 9], [17, 18], [0, 9]], (x, y) => kind === 'black' ? '#000000' : ((x + y) % 2 === 0 ? '#000000' : null));
  return DIAM[kind] = pb.canvas();
}
function footDiamond(n, col) {
  const k = 'F' + n + col; let c = RINGS.get(k); if (c) return c; const pb = new PB(n * 32 + 1, n * 16 + 1);
  pb.poly([[n * 16, 0], [n * 32, n * 8], [n * 16, n * 16], [0, n * 8]], (x, y) => ((x + y) % 2 === 0) ? col : null);
  for (let i = 0; i <= n * 16; i++) { pb.set(n * 16 + i, i / 2, col); pb.set(n * 16 - i, i / 2, col); pb.set(i, n * 8 + i / 2, col); pb.set(n * 32 - i, n * 8 + i / 2, col); }
  c = pb.canvas(); RINGS.set(k, c); return c;
}
let AMB = [];
function ambientUpdate(dt) {
  const kind = G.region.amb; if (!kind) return;
  const want = kind === 'snow' ? 90 : kind === 'ash' ? 70 : kind === 'fireflies' ? 26 : kind === 'wisps' ? 14 : kind === 'embers' ? 30 : 24;
  while (AMB.length < want) AMB.push({ x: Math.random() * VW, y: Math.random() * VIEW_H, p: Math.random() * 6.28, v: 0.5 + Math.random() });
  for (const a of AMB) {
    a.p += dt;
    if (kind === 'snow') { a.y += (14 + a.v * 14) * dt; a.x += Math.sin(a.p) * 8 * dt - 6 * dt; }
    else if (kind === 'ash') { a.y += (8 + a.v * 6) * dt; a.x += Math.sin(a.p * 0.7) * 10 * dt + 4 * dt; }
    else if (kind === 'embers') { a.y -= (10 + a.v * 10) * dt; a.x += Math.sin(a.p * 1.5) * 10 * dt; }
    else if (kind === 'leaves') { a.y += (10 + a.v * 8) * dt; a.x += Math.sin(a.p * 1.3) * 18 * dt + 8 * dt; }
    else { a.x += Math.cos(a.p * 0.6 + a.v) * 6 * dt; a.y += Math.sin(a.p * 0.8) * 4 * dt; }
    if (a.y > WVH + 4) { a.y = -4; a.x = Math.random() * WVW; } if (a.y < -6) { a.y = WVH + 2; a.x = Math.random() * WVW; }
    if (a.x > WVW + 4) a.x = -4; if (a.x < -6) a.x = WVW + 2;
  }
}
function ambientDraw() {
  const kind = G.region.amb; if (!kind) return;
  for (const a of AMB) {
    const x = Math.round(a.x), y = Math.round(a.y);
    if (kind === 'snow') fr(x, y, a.v > 1.1 ? 2 : 1, a.v > 1.1 ? 2 : 1, '#f4f8ff');
    else if (kind === 'ash') fr(x, y, 1, 1, a.v > 1 ? '#8a8480' : '#5a5450');
    else if (kind === 'embers') { fr(x, y, 1, 1, Math.sin(a.p * 5) > 0 ? '#ffb040' : '#ff6020'); }
    else if (kind === 'leaves') fr(x, y, 2, 1, a.v > 1 ? '#c89a30' : '#7aa040');
    else if (kind === 'fireflies') { const b = Math.sin(a.p * 2 + a.v * 9); if (b > 0.2) { ctx.globalAlpha = b; fr(x, y, 1, 1, '#e8ff90'); ctx.globalAlpha = b * 0.3; fr(x - 1, y - 1, 3, 3, '#c8ff60'); ctx.globalAlpha = 1; } }
    else if (kind === 'wisps') { const b = 0.4 + 0.4 * Math.sin(a.p * 1.4 + a.v * 7); ctx.globalAlpha = b * 0.4; fr(x - 2, y - 2, 5, 5, '#90ffd0'); ctx.globalAlpha = b; fr(x, y, 1, 1, '#e0fff0'); ctx.globalAlpha = 1; }
  }
}
function hpBar(x, y, w, f, col) {
  x = Math.round(x - w / 2); y = Math.round(y);
  fr(x - 1, y - 1, w + 2, 4, '#000'); fr(x, y, w, 2, '#3a1010');
  const c = col || (f > 0.6 ? '#40d040' : f > 0.3 ? '#e0c030' : '#e03020');
  fr(x, y, Math.max(1, Math.round(w * f)), 2, c); fr(x, y, Math.max(1, Math.round(w * f)), 1, shade(c, 1.3));
}
function viewTileRange() {
  const pts = [toWorldFlat(0, 0), toWorldFlat(WVW, 0), toWorldFlat(0, WVH + 3 * LP + 8), toWorldFlat(WVW, WVH + 3 * LP + 8)];
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const p of pts) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
  return [clamp(Math.floor(x0) - 2, 0, G.w - 1), clamp(Math.ceil(x1) + 3, 0, G.w - 1), clamp(Math.floor(y0) - 2, 0, G.h - 1), clamp(Math.ceil(y1) + 3, 0, G.h - 1)];
}
let RT = 0;
function renderWorld(dt) {
  RT += dt;
  let sxo = 0, syo = 0; if (SHAKE > 0) { sxo = Math.round((Math.random() - 0.5) * SHAKE); syo = Math.round((Math.random() - 0.5) * SHAKE); SHAKE = Math.max(0, SHAKE - dt * 12); }
  const camx = Math.round(G.cam.x) + sxo, camy = Math.round(G.cam.y) + syo; const oc = G.cam.x, ocy = G.cam.y; G.cam.x = camx; G.cam.y = camy;
  ctx.save(); ctx.beginPath(); ctx.rect(0, 0, VW, VIEW_H); ctx.clip();
  fr(0, 0, VW, VIEW_H, '#08080a');
  WVW = VW / ZOOM; WVH = VIEW_H / ZOOM; ctx.scale(ZOOM, ZOOM); if (ZOOM < 1) ctx.imageSmoothingEnabled = true;
  // terrain
  const MT = G.ter.MT || 0, sx0 = Math.max(0, camx), sy0 = Math.max(-MT, camy), sx1 = Math.min(G.ter.WW, camx + WVW), sy1 = Math.min(G.ter.HH, camy + WVH);
  if (sx1 > sx0 && sy1 > sy0) ctx.drawImage(G.ter.c, sx0, sy0 + MT, sx1 - sx0, sy1 - sy0, sx0 - camx, sy0 - camy, sx1 - sx0, sy1 - sy0);
  const [tx0, tx1, ty0, ty1] = viewTileRange();
  // animated water / lava
  const tk = Math.floor(RT * 6);
  for (let y = ty0; y <= ty1; y++) for (let x = tx0; x <= tx1; x++) {
    const a = T_ANIM[G.t[y * G.w + x]]; if (!a) continue; const sx = isoX(x, y) - camx, sy = isoY(x, y) - camy - G.hgt[y * G.w + x] * LP; if (sx < -32 || sy < -16 || sx > WVW + 32 || sy > WVH + 16) continue;
    for (let k = 0; k < 2; k++) { const h = hash2(x * 7 + k, y * 13 + tk, 5); if (h < 0.55) continue; const px = sx + (hash2(x, y + k, tk) - 0.5) * 22, py = sy + 8 + (hash2(y, x + k, tk) - 0.5) * 8;
      if (a === 1) { fr(px, py, 3, 1, '#7ab0e0'); fr(px + 1, py, 1, 1, '#d0e8ff'); } else if (a === 2) { fr(px, py, 2, 1, h > 0.8 ? '#fff0a0' : '#ffa030'); } else { fr(px, py, 2, 1, '#4a5a44'); } }
  }
  // rubble decals
  for (const rr of G.ruins) if (rr.t > 45) rr.dead = true; G.ruins = G.ruins.filter(rr => !rr.dead);
  for (const d of G.decals) { const [sx, sy] = toScreen(d.x + d.n, d.y + d.n, (d.lvl || 0) * LP); ctx.globalAlpha = Math.min(1, d.t / 6) * 0.85; ctx.drawImage(footDiamond(d.n, '#1a1612'), Math.round(sx - d.n * 16), Math.round(sy - d.n * 16)); ctx.globalAlpha = 1; }
  // footprints of own selected buildings / ground rings
  const selSet = new Set(G.sel);
  const H = G.human;
  for (const e of G.sel) {
    if (!alive(e)) continue;
    const own = e.owner === H, col = own ? '#50f060' : isEnemy(H, e.owner) ? '#ff4030' : e.owner < 0 ? '#f0e060' : '#60c0ff';
    if (e.k === 'u') { const [sx, sy] = toScreen(e.x, e.y); const rx = Math.round(4 + e.def.size * 14); const r = ringSprite(rx, col); ctx.drawImage(r, Math.round(sx - r.width / 2), Math.round(sy - r.height / 2)); }
    else { const [sx, sy] = toScreen(e.tx + e.n, e.ty + e.n, (e.lvl || 0) * LP); ctx.drawImage(footDiamond(e.n, col), Math.round(sx - e.n * 16), Math.round(sy - e.n * 16)); }
  }
  // move markers
  drawWaypoints();
  for (const m of G.marks) { const [sx, sy] = toScreen(m.x, m.y); const f = m.t / 0.8; const r = ringSprite(Math.max(2, Math.round(3 + 8 * f)), m.col); ctx.drawImage(r, Math.round(sx - r.width / 2), Math.round(sy - r.height / 2)); }
  // rally
  for (const e of G.sel) if (e.k === 'b' && e.owner === H && e.rally) { const [sx, sy] = toScreen(e.rally.x, e.rally.y); fr(sx, sy - 12, 1, 12, '#c8c8c8'); fr(sx + 1, sy - 12, 5, 4, e.col); fr(sx + 1, sy - 12, 5, 1, shade(e.col, 1.3)); const [bx, by] = toScreen(ecx(e), ecy(e)); const L = Math.hypot(sx - bx, sy - by); for (let t = 0; t < L; t += 6) fr(bx + (sx - bx) * t / L, by + (sy - by) * t / L, 2, 1, 'rgba(200,255,200,0.6)'); }
  // sprites
  for (const sc of G.scrap) { if (sc.taken || !G.vis[Math.floor(sc.y) * G.w + Math.floor(sc.x)] && !G.cfg.reveal) continue; const [qx, qy] = toScreen(sc.x, sc.y); if (qx < -10 || qx > WVW + 10 || qy < -10 || qy > WVH + 10) continue; ctx.globalAlpha = Math.min(1, sc.t / 4); ctx.drawImage(scrapSprite(sc.seed % 3), Math.round(qx - 6), Math.round(qy - 6)); ctx.globalAlpha = 1; }
  if (G.roots) for (const rt of G.roots) { const [qx, qy] = toScreen(rt.x, rt.y); ctx.globalAlpha = Math.min(1, rt.t); for (let k = 0; k < 18; k++) { const a = hash2(k, 1, rt.x | 0) * 6.283, rr = hash2(k, 2, rt.y | 0) * 3.1, x = qx + Math.cos(a) * rr * 16, y = qy + Math.sin(a) * rr * 8; fr(x, y - 6, 1, 6, '#4a7a2a'); fr(x - 1, y - 7, 1, 2, '#7ab040'); fr(x + 1, y - 4, 1, 2, '#3a5a1a'); } ctx.globalAlpha = 1; }
  const list = [];
  for (let y = ty0; y <= ty1; y++) for (let x = tx0; x <= tx1; x++) {
    const i = y * G.w + x, d = G.M.dec[i]; if (d < 0) continue; if (!G.exp[i]) continue;
    list.push({ z: x + y + 1, k: 0, x, y, d, v: G.M.decv[i] });
  }
  for (const m of G.minesL) { const i = (m.ty + 1) * G.w + m.tx + 1; if (!G.exp[i]) continue; list.push({ z: m.tx + m.ty + 2, k: 1, e: m }); }
  for (const rr of G.ruins) list.push({ z: rr.tx + rr.ty + rr.n - 0.01, k: 5, e: rr });
  for (const b of G.blds) { if (!alive(b)) continue; const own = isAlly(b.owner, H); if (!own && (hiddenFrom(b, H) || (!b.seen && !visibleTo(b)))) continue; list.push({ z: b.tx + b.ty + b.n, k: 2, e: b }); }
  for (const u of G.units) { if (u.remove || u.hidden) continue; if (!isAlly(u.owner, H) && !visibleTo(u)) continue; list.push({ z: u.x + u.y - (u.dead ? 0.6 : 0), k: 3, e: u }); }
  list.sort((a, b) => a.z - b.z);
  const hover = HUD.hoverE;
  for (const it of list) {
    if (it.k === 0) { const S = decorSprite(DECOR_KINDS[it.d], it.v); const sx = isoX(it.x + 0.5, it.y + 0.5) - camx, sy = isoY(it.x + 0.5, it.y + 0.5) - camy - G.hgt[it.y * G.w + it.x] * LP; if (sx < -50 || sx > WVW + 50 || sy < -10 || sy > WVH + 70) continue; ctx.drawImage(S.c, Math.round(sx - S.ax), Math.round(sy - S.ay)); }
    else if (it.k === 1) { const m = it.e, S = mineSprite(G.region.id, m.gold <= 0); const [sx, sy] = toScreen(m.tx + 2, m.ty + 2, (m.lvl || 0) * LP); ctx.drawImage(S.c, Math.round(sx - 32), Math.round(sy - S.h)); m.sx = sx; m.sy = sy; }
    else if (it.k === 2) drawBld(it.e, hover === it.e || selSet.has(it.e));
    else if (it.k === 5) drawRuin(it.e, dt);
    else drawUnit(it.e, hover === it.e || selSet.has(it.e));
  }
  // projectiles
  for (const p of G.projs) {
    if (p.delay > 0) continue;
    const [sx, sy0] = toScreen(p.x, p.y, p.e0 !== undefined ? lerp(p.e0, p.e1, Math.min(1, p.t / p.dur)) : undefined); const sy = sy0 - p.z; if (!G.cfg.reveal && !G.vis[Math.floor(p.y) * G.w + Math.floor(p.x)]) continue;
    if (p.kind === 'arrow' || p.kind === 'bolt') {
      const dxs = (p.vx - p.vy) * 16, dys = (p.vx + p.vy) * 8 - (p.arc * 4 * (1 - 2 * Math.min(1, p.t / p.dur)) * 0.5 / p.dur) * TICK; const L = Math.hypot(dxs, dys) || 1; const len = p.kind === 'bolt' ? 7 : 4;
      for (let i = 0; i < len; i++) fr(sx - dxs / L * i, sy - dys / L * i, 1, 1, i === 0 ? '#e8e8f0' : '#a88a5a');
    } else if (PROJ_FX[p.kind]) { const fx = PROJ_FX[p.kind], c0 = fx.cols[0], c1 = fx.cols[1];
      if (p.kind === 'swarm') { for (let i = 0; i < 6; i++) fr(sx + Math.round(Math.sin(RT * 30 + i * 2.1) * 3), sy + Math.round(Math.cos(RT * 27 + i * 1.7) * 2), 1, 1, i % 2 ? '#e0c040' : '#1a1408'); }
      else if (p.kind === 'dawn') { ctx.globalAlpha = 0.3; fr(sx - 4, sy - 4, 9, 9, '#fff0b0'); ctx.globalAlpha = 1; fr(sx - 1, sy - 1, 3, 3, '#ffffff'); }
      else { const shx = Math.round(sx), shy = Math.round(sy0); ctx.globalAlpha = 0.3; fr(shx - 2, shy - 1, 5, 2, '#000'); ctx.globalAlpha = 1; fr(sx - 2, sy - 2, 4, 4, c0); fr(sx - 1, sy - 2, 2, 1, c1); }
    } else if (p.kind === 'star' || p.kind === 'hex') { const hx = p.kind === 'hex'; ctx.globalAlpha = 0.35; fr(sx - 3, sy - 3, 7, 7, hx ? '#70e040' : '#80b0ff'); ctx.globalAlpha = 1; fr(sx - 1, sy - 1, 3, 3, hx ? '#c8ff80' : '#e0f0ff'); fr(sx, sy, 1, 1, '#ffffff'); }
    else { const shx = Math.round(sx), shy = Math.round(sy0); ctx.globalAlpha = 0.35; fr(shx - 2, shy - 1, 5, 2, '#000'); ctx.globalAlpha = 1; const big = p.kind === 'boulder' ? 2 : 1; fr(sx - big, sy - big, 2 + big, 2 + big, p.kind === 'fire' ? '#ff7020' : '#6a6660'); fr(sx - big, sy - big, 1 + big, 1, p.kind === 'fire' ? '#ffe080' : '#9a968e'); }
  }
  // particles
  for (const p of G.parts) {
    if (!G.cfg.reveal && !G.vis[clamp(Math.floor(p.y), 0, G.h - 1) * G.w + clamp(Math.floor(p.x), 0, G.w - 1)]) continue;
    const [sx, sy] = toScreen(p.x, p.y); const y = sy - p.z;
    if (p.smoke) { ctx.globalAlpha = Math.min(0.55, p.life / p.max); const s = Math.round(p.sz + (1 - p.life / p.max) * 4); fr(sx - s / 2, y - s / 2, s, s, p.col); ctx.globalAlpha = 1; }
    else if (p.txt && p.txt.length > 1) { ctx.globalAlpha = Math.min(1, p.life * 2); txt(p.txt, sx, y - 3, '#ffe060', 'c'); ctx.globalAlpha = 1; }
    else if (p.txt) { ctx.globalAlpha = Math.min(1, p.life * 2); fr(sx - 1, y - 1, 3, 3, '#e8b830'); fr(sx, y - 1, 1, 1, '#fff0a0'); ctx.globalAlpha = 1; }
    else fr(sx, y, p.sz, p.sz, p.col);
  }
  // overlays: hp bars / ranks
  for (const it of list) {
    if (it.k < 2) continue; const e = it.e; if (!alive(e)) continue;
    const show = selSet.has(e) || hover === e || (e.hurtT > 0) || (e.k === 'b' && e.built < 1);
    if (e.k === 'u') {
      if (!show && e.rank === 0 && !e.nick && !(e.wallT > 0)) continue;
      const S = unitSprite(e.def, e.col); const [sx, sy] = toScreen(e.x, e.y); const top = sy - S.ay + (e.def.big ? 6 : 4); const w = e.def.big ? 22 : e.def.mounted ? 18 : 14;
      if (show) hpBar(sx, top - 4, w, e.hp / e.maxhp, isEnemy(H, e.owner) ? null : null);
      if (e.nick) txt(e.nick, sx, top - (show ? 14 : 10), isAlly(e.owner, H) ? shade(G.players[e.owner].col, 1.45) : '#ffb0a0', 'c', 1, '#000');
      if (e.wallT > 0 && Math.floor(RT * 6) % 2) { const r2 = ringSprite(Math.round(5 + e.def.size * 14), '#90c8ff', true); ctx.drawImage(r2, Math.round(sx - r2.width / 2), Math.round(sy - r2.height / 2) - 2); }
      if (e.rank) for (let i = 0; i < e.rank; i++) { const rx = Math.round(sx - w / 2 - 4), ry = Math.round(top - 5 + i * -3); fr(rx, ry, 3, 1, '#ffd040'); fr(rx + 1, ry + 1, 1, 1, '#ffd040'); }
      if (e.carry > 0 && e.owner === H && show) { }
    } else if (e.k === 'b') {
      if (!show) continue; const S = bldSprite(e.fk, e.type, e.col); const [sx, sy] = toScreen(e.tx + e.n, e.ty + e.n, (e.lvl || 0) * LP);
      const top = sy - S.h + (e.built < 1 ? S.h - e.n * 16 - 6 : 8);
      hpBar(sx, top, e.n * 14, e.hp / e.maxhp);
      if (e.built < 1) { const w = e.n * 14; fr(sx - w / 2, top + 4, w, 2, '#000'); fr(sx - w / 2, top + 4, Math.round(w * e.built), 2, e.sellT != null ? '#ffd040' : '#60a0ff'); }
      else if (e.queue.length && e.owner === H) { const q = e.queue[0]; const tot = q.kind === 'unit' ? UDEF[q.id].time : UPGRADES[q.id].time; const w = e.n * 14; fr(sx - w / 2, top + 4, w, 2, '#000'); fr(sx - w / 2, top + 4, Math.round(w * q.t / tot), 2, q.blocked ? '#e05030' : '#e0c040'); }
    }
  }
  // placement ghost
  if (HUD.place) {
    const p = HUD.place; const [wx, wy] = toWorld(MOUSE.x / ZOOM, MOUSE.y / ZOOM); const PB0 = bdef(G.players[H].f, p.type), n = PB0.sz; let tx = Math.floor(wx - n / 2 + 0.5), ty = Math.floor(wy - n / 2 + 0.5);
    if (PB0.pit) { const m = G.minesL.filter(m => !m.pit && m.gold > 0).sort((a, b) => distPE(wx, wy, a) - distPE(wx, wy, b))[0]; if (m && distPE(wx, wy, m) < 2.5) { tx = m.tx; ty = m.ty; } }
    p.tx = tx; p.ty = ty;
    if (PB0.wall && p.line) { for (const [qx, qy] of wallLine(p.line[0], p.line[1], tx, ty)) { const okQ = canPlace(H, p.type, qx, qy); const [zx, zy] = toScreen(qx + 1, qy + 1, G.hgt[clamp(qy, 0, G.h - 1) * G.w + clamp(qx, 0, G.w - 1)] * LP); const SQ = bldSprite(G.players[H].f, p.type, G.players[H].col); ctx.globalAlpha = okQ ? 0.55 : 0.3; ctx.drawImage(SQ.c, Math.round(zx - 16), Math.round(zy - SQ.h)); ctx.globalAlpha = 1; ctx.drawImage(footDiamond(1, okQ ? '#40f040' : '#f04040'), Math.round(zx - 16), Math.round(zy - 16)); } }
    const ok = canPlace(H, p.type, tx, ty); p.ok = ok;
    const S = bldSprite(G.players[H].f, p.type, G.players[H].col); const gl = G.hgt[clamp(ty, 0, G.h - 1) * G.w + clamp(tx, 0, G.w - 1)]; const [sx, sy] = toScreen(tx + n, ty + n, gl * LP);
    ctx.globalAlpha = 0.55; ctx.drawImage(S.c, Math.round(sx - n * 16), Math.round(sy - S.h)); ctx.globalAlpha = 1;
    for (let y = ty; y < ty + n; y++) for (let x = tx; x < tx + n; x++) { const okT = x >= 1 && y >= 1 && x < G.w - 1 && y < G.h - 1 && !G.block[y * G.w + x] && G.exp[y * G.w + x]; const [qx, qy] = toScreen(x + 1, y + 1, G.hgt[clamp(y, 0, G.h - 1) * G.w + clamp(x, 0, G.w - 1)] * LP); ctx.drawImage(footDiamond(1, okT ? '#40f040' : '#ff3020'), Math.round(qx - 16), Math.round(qy - 16)); }
  }
  // fog
  if (!G.cfg.reveal) {
    const blk = diamondSprite('black'), dth = diamondSprite('dither');
    for (let y = ty0; y <= ty1; y++) for (let x = tx0; x <= tx1; x++) {
      const i = y * G.w + x; if (G.vis[i]) continue; const e = G.hgt[i] * LP + (G.ramp[i] ? LP / 2 : 0); const sx = isoX(x, y) - camx - 17, sy = isoY(x, y) - camy - 1; if (sx < -34 || sy < -18 - e || sx > WVW || sy > WVH) continue;
      const im = G.exp[i] ? dth : blk; for (let o = 0; o < e; o += 4) ctx.drawImage(im, Math.round(sx + 16), Math.round(sy - o)); ctx.drawImage(im, Math.round(sx + 16), Math.round(sy - e));
    }
  }
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = false;
  // tint & ambience
  if (G.region.tint) { ctx.fillStyle = G.region.tint; ctx.fillRect(0, 0, VW, VIEW_H); }
  ambientDraw();
  // vignette corners
  ctx.globalAlpha = 0.25; ctx.drawImage(VIGNETTE(), 0, 0); ctx.globalAlpha = 1;
  ctx.restore();
  G.cam.x = oc; G.cam.y = ocy;
}
let _vig = null; function VIGNETTE() { if (_vig) return _vig; _vig = mkC(VW, VIEW_H); const x = _vig.getContext('2d'); const g = x.createRadialGradient(VW / 2, VIEW_H / 2, VIEW_H * 0.45, VW / 2, VIEW_H / 2, VW * 0.65); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,1)'); x.fillStyle = g; x.fillRect(0, 0, VW, VIEW_H); return _vig; }
function drawUnit(u, hl) {
  const S = unitSprite(u.def, u.col); const [sx, sy] = toScreen(u.x, u.y);
  if (sx < -40 || sx > WVW + 40 || sy < -10 || sy > WVH + 60) return;
  let f = 'idle';
  if (u.dead) f = 'dead';
  else if (u.atkAnim > 0) f = u.atkAnim > Math.min(0.45, u.def.cd * 0.6) * 0.5 ? 'a1' : 'a2';
  else if (u.moving) { const ph = Math.floor(u.anim * (u.def.mounted ? 11 : 8)) % 4; f = ph === 0 ? 'w1' : ph === 2 ? 'w2' : 'idle'; }
  const flip = u.fx < 0; const img = flip ? S.fl[f] : S.fr[f]; const ax = flip ? S.w - 1 - S.ax : S.ax;
  const dx = Math.round(sx - ax), dy = Math.round(sy - S.ay);
  // shadow
  if (!u.dead) { ctx.globalAlpha = 0.28; const rw = Math.round(5 + u.def.size * 12); fr(sx - rw / 2, sy - 1, rw, 2, '#000'); fr(sx - rw / 2 + 1, sy - 2, rw - 2, 4, '#000'); ctx.globalAlpha = 1; }
  if (u.dead) { ctx.globalAlpha = clamp((7 - u.deadT) / 2, 0, 1); } else if (u.hid) ctx.globalAlpha = 0.45 + Math.sin(ST * 3 + u.id) * 0.08;
  ctx.drawImage(img, dx, dy);
  if (u.flash > 0 && !u.dead) { ctx.globalAlpha = 0.6; ctx.drawImage(flip ? S.whiteF : S.white, dx, dy); }
  ctx.globalAlpha = 1;
  if (!u.dead) {
    if (u.stance) { const bx = Math.round(sx - 4), by = Math.round(dy - 4); fr(bx, by, 8, 6, '#c8d8ff'); fr(bx + 1, by + 1, 6, 4, '#3a4a8a'); fr(bx + 3, by + 1, 2, 4, '#c8d8ff'); }
    if (u.rootT > 0) { for (let k = 0; k < 5; k++) fr(sx - 5 + k * 2.5, sy - 3 - (k % 2) * 3, 1, 4 + (k % 2) * 2, '#5a9a32'); }
    if (u.stoneT > 0 && (G.tick & 7) === 0) G.parts.push({ x: u.x, y: u.y, z: 8, vx: 0, vy: 0, vz: 6, g: 0, life: 0.4, max: 0.4, col: '#ffd060', sz: 1 });
    if (u.wardT > 0) { ctx.globalAlpha = 0.25 + Math.sin(ST * 6) * 0.1; ctx.strokeStyle = '#c8e0ff'; ctx.beginPath(); ctx.ellipse(sx, sy - 6, 6 + u.def.size * 8, 9 + u.def.size * 8, 0, 0, 6.283); ctx.stroke(); ctx.globalAlpha = 1; }
  }
  if (u.carry > 0 && !u.dead) { const bx = Math.round(sx - u.fx * 5), by = Math.round(sy - 12); fr(bx - 2, by, 4, 4, '#1a1208'); fr(bx - 1, by + 1, 2, 2, '#e8b830'); fr(bx - 1, by + 1, 1, 1, '#fff0a0'); }
}
function drawBld(b, hl) { if (b.hid) ctx.globalAlpha = 0.6; drawBld0(b, hl); ctx.globalAlpha = 1; }
function drawBld0(b, hl) {
  const S = bldSprite(b.fk, b.type, b.col); const [sx, sy] = toScreen(b.tx + b.n, b.ty + b.n, (b.lvl || 0) * LP);
  const dx = Math.round(sx - b.n * 16), dy = Math.round(sy - S.h);
  if (dx > WVW || dy > WVH || dx + S.w < 0 || dy + S.h < 0) return;
  if (b.built < 1) {
    ctx.drawImage(footDiamond(b.n, '#8a6a40'), dx, Math.round(sy - b.n * 16));
    const vis = Math.max(0.12, b.built); const sh = Math.round(S.h * vis); ctx.drawImage(S.c, 0, S.h - sh, S.w, sh, dx, dy + S.h - sh, S.w, sh);
    // scaffold
    ctx.fillStyle = '#7a5a34'; const top = dy + S.h - sh - 2;
    for (let i = 0; i <= b.n; i++) { const px = dx + 4 + i * (S.w - 8) / b.n; ctx.fillRect(Math.round(px), top, 1, S.h - (S.h - sh) - b.n * 8 + 2); }
    ctx.fillRect(dx + 2, top, S.w - 4, 1); ctx.fillRect(dx + 2, top + Math.round(sh / 2), S.w - 4, 1);
  } else ctx.drawImage(S.c, dx, dy);
  if (b.B.garr && b.built >= 1) { const cap = b.B.garr, n0 = (b.gar || []).length; if (n0 || b.B.nt || b.owner === G.human) { const px0 = Math.round(sx - cap * 2.5), py0 = Math.round(sy - 4); for (let i = 0; i < cap; i++) { fr(px0 + i * 5, py0, 4, 4, '#000'); fr(px0 + i * 5 + 1, py0 + 1, 2, 2, i < n0 ? (b.owner >= 0 ? G.players[b.owner].col : '#d0c8b0') : '#3a3632'); } } }
  if (b.B.nt && b.B.nt !== 'post' && (b.cv > 0 || b.contest)) { const w = 28, x0 = Math.round(sx - w / 2), y0 = Math.round(sy + 2), col = b.hold >= 0 ? G.players[b.hold].col : b.cp >= 0 ? G.players[b.cp].col : '#888'; fr(x0 - 1, y0 - 1, w + 2, 4, b.contest && Math.floor(RT * 4) % 2 ? '#ff4030' : '#000'); fr(x0, y0, Math.round(w * b.cv), 2, col); }
  if (b.flash > 0) { ctx.globalAlpha = 0.25; ctx.fillStyle = '#fff'; ctx.globalCompositeOperation = 'source-atop'; ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; }
  b.sx = sx; b.sy = sy;
}

// ---------- collapsing buildings ----------
function rubbleSprite(fk, n) {
  const key = 'RB' + fk + n; let S = SPR.get(key); if (S) return S;
  const st = STYLES[FACTIONS[fk].style], W = n * 32 + 8, E = 14 + n * 4, H = n * 16 + E, pb = new PB(W, H), R = mulberry32(n * 31 + fk.length);
  const P = (u, v) => [W / 2 + (u - v) * 16, E + (u + v) * 8];
  pb.poly([P(0.1, 0.1), P(n - 0.1, 0.1), P(n - 0.1, n - 0.1), P(0.1, n - 0.1)], (x, y) => hash2(x, y, 3) < 0.3 ? '#1a1410' : hash2(x, y, 4) < 0.5 ? '#2a221a' : '#3a3026');
  const cols = [st.wc, shade(st.wc, 0.7), shade(st.wc, 1.15), st.rc, shade(st.rc, 0.7), '#5a3e22', '#3a3a3a'];
  for (let i = 0; i < 26 * n; i++) {
    const u = 0.3 + R() * (n - 0.6), v = 0.3 + R() * (n - 0.6), [x, y] = P(u, v), lift = Math.max(0, (n * 0.5 - Math.abs(u - n / 2) - Math.abs(v - n / 2))) * 7, c = cols[Math.floor(R() * cols.length)];
    const ww = 2 + R() * 5, hh = 2 + R() * 3; pb.rect(x - ww / 2, y - hh - lift * R(), ww, hh, c); pb.set(x - ww / 2, y - hh - lift, shade(c, 1.3));
  }
  for (let i = 0; i < 3 * n; i++) { const [x, y] = P(0.4 + R() * (n - 0.8), 0.4 + R() * (n - 0.8)); pb.line(x - 6, y - 2 - R() * 6, x + 6, y - R() * 4, '#4a3018'); }
  pb.outline(OUTLINE); S = { c: pb.canvas(), w: W, h: H }; SPR.set(key, S); return S;
}
function drawRuin(r, dt) {
  r.t += dt; const S = bldSprite(r.fk, r.type, r.col), n = r.n, [sx, sy] = toScreen(r.tx + n, r.ty + n, r.lvl * LP);
  if (sx < -n * 40 || sx > WVW + n * 40 || sy < -20 || sy > WVH + S.h + 40) return;
  const RB = rubbleSprite(r.fk, n), T1 = 1.9, fade = r.t > 38 ? clamp((45 - r.t) / 7, 0, 1) : 1;
  ctx.globalAlpha = Math.min(1, r.t / 0.6) * fade; ctx.drawImage(RB.c, Math.round(sx - RB.w / 2), Math.round(sy - RB.h + 4)); ctx.globalAlpha = 1;
  if (r.t < T1) {
    const f = r.t / T1, sink = Math.pow(f, 1.7) * (S.h - n * 8), shake = Math.round(Math.sin(r.t * 55) * 2 * (1 - f)), tilt = Math.round(f * f * 4) * ((r.seed & 1) ? 1 : -1);
    const dx = Math.round(sx - n * 16) + shake + tilt, dy = Math.round(sy - S.h + sink);
    ctx.save(); ctx.beginPath(); ctx.moveTo(sx - n * 16 - 6, sy - n * 8 - 400); ctx.lineTo(sx + n * 16 + 6, sy - n * 8 - 400); ctx.lineTo(sx + n * 16 + 6, sy - n * 8); ctx.lineTo(sx, sy); ctx.lineTo(sx - n * 16 - 6, sy - n * 8); ctx.closePath(); ctx.clip();
    if (r.built >= 1) ctx.drawImage(S.c, dx, dy); else { const vis = Math.max(0.12, r.built), shh = Math.round(S.h * vis); ctx.drawImage(S.c, 0, S.h - shh, S.w, shh, dx, dy + S.h - shh, S.w, shh); }
    if (!S.dark) S.dark = silhouette(S.c, '#140c08'); ctx.globalAlpha = 0.15 + f * 0.5; ctx.drawImage(S.dark, dx, dy); ctx.globalAlpha = 1;
    // cracks spreading across the walls
    ctx.fillStyle = '#0a0606'; const R = mulberry32(r.seed); for (let i = 0; i < Math.floor(f * 14 * n); i++) { let x = dx + 8 + R() * (S.w - 16), y = dy + S.h * 0.35 + R() * S.h * 0.5; for (let k = 0; k < 6; k++) { ctx.fillRect(Math.round(x), Math.round(y), 1, 1); x += R() < 0.5 ? 1 : -1; y += 1; } }
    ctx.restore();
    if (Math.random() < 0.9) for (let i = 0; i < n; i++) { const u = r.tx + Math.random() * n, v = r.ty + Math.random() * n; G.parts.push({ x: u, y: v, z: Math.random() * 6, vx: (Math.random() - 0.5) * 0.8, vy: (Math.random() - 0.5) * 0.8, vz: 6 + Math.random() * 10, g: -2, life: 1.4, max: 1.4, col: pick(['#8a7a68', '#a09080', '#6a5e52'], Math.random), sz: 3, smoke: 1 }); }
    if (Math.random() < 0.3) G.parts.push({ x: r.tx + Math.random() * n, y: r.ty + Math.random() * n, z: 10 + Math.random() * 20, vx: (Math.random() - 0.5) * 1.5, vy: (Math.random() - 0.5) * 1.5, vz: 10, g: 90, life: 0.8, max: 0.8, col: pick([STYLES[FACTIONS[r.fk].style].wc, STYLES[FACTIONS[r.fk].style].rc], Math.random), sz: 2 });
  } else if (r.t < 14 && Math.random() < 0.18 * n) G.parts.push({ x: r.tx + 0.3 + Math.random() * (n - 0.6), y: r.ty + 0.3 + Math.random() * (n - 0.6), z: 4, vx: 0, vy: 0, vz: 8, g: -2, life: 2, max: 2, col: '#4a4440', sz: 2, smoke: 1 });
}

function wallLine(x0, y0, x1, y1) { const out = [], n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)); for (let i = 0; i <= Math.min(n, 30); i++) { const t = n ? i / n : 0; const x = Math.round(lerp(x0, x1, t)), y = Math.round(lerp(y0, y1, t)); if (!out.some(q => q[0] === x && q[1] === y)) out.push([x, y]); } return out; }
const _scrap = []; function scrapSprite(v) { if (_scrap[v]) return _scrap[v]; const pb = new PB(12, 10), R = mulberry32(v * 31 + 7); for (let i = 0; i < 9; i++) { const x = 1 + R() * 9, y = 3 + R() * 5; pb.rect(x, y, 2 + R() * 2, 1 + R() * 2, pick(['#8a8a92', '#6a5a4a', '#5a5a62', '#a08050'], R)); } for (let i = 0; i < 3; i++) pb.set(2 + R() * 8, 3 + R() * 5, '#e8b830'); pb.outline(OUTLINE); return _scrap[v] = pb.canvas(); }

function drawWaypoints() {
  const sel = G.sel.filter(e => e.k === 'u' && e.owner === G.human && alive(e)).slice(0, 40); if (!sel.length) return;
  const dot = (x0, y0, x1, y1, col) => { const n = Math.max(1, Math.floor(hyp(x1 - x0, y1 - y0) / 5)); for (let i = 1; i < n; i++) { const t = i / n, x = Math.round(lerp(x0, x1, t)), y = Math.round(lerp(y0, y1, t)); fr(x, y + 1, 2, 1, '#000'); fr(x, y, 2, 1, col); } };
  for (const u of sel) {
    const pts = []; const o = u.order;
    if (o && o.t === 'move') { pts.push([o.x, o.y, o.pat ? '#60c0ff' : o.amove ? '#ff7050' : '#70e070']); if (o.pat) pts.push([o.pat[0], o.pat[1], '#60c0ff']); }
    else if (o && o.t === 'attack' && alive(o.tgt)) pts.push([ecx(o.tgt), ecy(o.tgt), '#ff4030']);
    else if (o && o.t === 'build' && alive(o.b)) pts.push([ecx(o.b), ecy(o.b), '#e0d060']);
    for (const q of u.oq || []) { if (typeof q.x === 'number' && (q.t === 'mv' || q.t === 'pt' || q.t === 'fg')) pts.push([q.x, q.y, q.t === 'pt' ? '#60c0ff' : q.a ? '#ff7050' : '#70e070']); else if (q.g) { const e = G.byId.get(q.g); if (e && alive(e)) pts.push([ecx(e), ecy(e), q.t === 'at' ? '#ff4030' : q.t === 'hb' ? '#e0d060' : '#ffe060']); } }
    if (!pts.length) continue;
    let [px, py] = toScreen(u.x, u.y);
    for (const [x, y, col] of pts) { const [sx, sy] = toScreen(x, y); dot(px, py, sx, sy, col); const X = Math.round(sx), Y = Math.round(sy); fr(X - 3, Y - 1, 7, 3, '#000'); fr(X - 1, Y - 2, 3, 5, '#000'); fr(X - 2, Y, 5, 1, col); fr(X, Y - 1, 1, 3, col); px = sx; py = sy; }
  }
}
