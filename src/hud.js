// ===================== UI TOOLKIT + IN-GAME HUD & INPUT =====================
const MOUSE = { x: 320, y: 180, l: false, r: false, m: false, lp: false, lr: false, rp: false, rr: false, wheel: 0, dblT: 0, dbl: false, in: false, lpx: 0, lpy: 0 };
const KEYS = {}; let KP = {};
const MTH = { base: '#24222a', light: '#6e6878', dark: '#0b0a0d', trim: '#c8a048', text: '#f0e2b8', glow: '#ffd870' };
let NOISE = null;
function noisePat() { if (NOISE) return NOISE; const pb = new PB(64, 64); for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) { const h = hash2(x, y, 4), v = vnoise(x * 0.2, y * 0.2, 9); if (h < 0.08) pb.set(x, y, '#ffffff'); else if (h > 0.9 || v < 0.3) pb.set(x, y, '#000000'); } const c = pb.canvas(); NOISE = ctx.createPattern(c, 'repeat'); return NOISE; }
function bevel(x, y, w, h, th, inset = false) {
  fr(x, y, w, h, th.dark); fr(x + 1, y + 1, w - 2, h - 2, th.base);
  ctx.globalAlpha = 0.07; ctx.fillStyle = noisePat(); ctx.fillRect(x + 1, y + 1, w - 2, h - 2); ctx.globalAlpha = 1;
  const a = inset ? th.dark : th.light, b = inset ? th.light : shade(th.dark, 1.5);
  fr(x + 1, y + 1, w - 2, 1, a); fr(x + 1, y + 1, 1, h - 2, a); fr(x + 1, y + h - 2, w - 2, 1, b); fr(x + w - 2, y + 1, 1, h - 2, b);
}
function uiPanel(x, y, w, h, th = MTH, title) {
  bevel(x, y, w, h, th);
  ctx.globalAlpha = 0.6; sr(x + 3, y + 3, w - 6, h - 6, th.trim); ctx.globalAlpha = 1;
  for (const [rx, ry] of [[x + 4, y + 4], [x + w - 6, y + 4], [x + 4, y + h - 6], [x + w - 6, y + h - 6]]) { fr(rx, ry, 2, 2, shade(th.trim, 1.2)); fr(rx + 1, ry + 1, 1, 1, th.dark); }
  if (title) { const tw0 = tw(title) + 16; fr(x + (w - tw0) / 2, y - 5, tw0, 11, th.dark); bevel(x + (w - tw0) / 2, y - 5, tw0, 11, th); txt(title, x + w / 2, y - 3, th.glow || th.trim, 'c'); }
}
let UIHOT = null, UIPREV = null;
function uiButton(x, y, w, h, label, th = MTH, o = {}) {
  const hov = MOUSE.in && MOUSE.x >= x && MOUSE.x < x + w && MOUSE.y >= y && MOUSE.y < y + h && !o.disabled;
  const id = o.id || label + x + y; if (hov) UIHOT = id;
  const down = hov && MOUSE.l;
  if (o.sel) bevel(x, y, w, h, { base: shade(th.base, 1.5), light: th.trim, dark: th.dark }, false);
  else bevel(x, y, w, h, down ? { base: shade(th.base, 0.8), light: th.light, dark: th.dark } : hov ? { base: shade(th.base, 1.35), light: shade(th.light, 1.2), dark: th.dark } : th, down);
  if (hov) { ctx.globalAlpha = 0.5 + 0.3 * Math.sin(performance.now() / 150); sr(x + 1, y + 1, w - 2, h - 2, th.glow || th.trim); ctx.globalAlpha = 1; }
  if (o.icon) { const ic = o.icon; const s = Math.min((w - 4) / ic.width, (h - 4) / ic.height, o.iconScale || 9); const iw = Math.round(ic.width * s), ih = Math.round(ic.height * s); ctx.drawImage(ic, Math.round(x + (w - iw) / 2) + (down ? 1 : 0), Math.round(y + (h - ih) / 2) + (down ? 1 : 0), iw, ih); }
  if (label) txt(label, x + w / 2 + (down ? 1 : 0), y + Math.round((h - 7) / 2) + (down ? 1 : 0), o.disabled ? shade(th.text, 0.5) : hov ? '#ffffff' : (o.col || th.text), 'c', o.sc || 1);
  if (o.disabled) { ctx.globalAlpha = 0.45; fr(x + 1, y + 1, w - 2, h - 2, '#000'); ctx.globalAlpha = 1; }
  const clicked = hov && MOUSE.lr && MOUSE.lpx >= x && MOUSE.lpx < x + w && MOUSE.lpy >= y && MOUSE.lpy < y + h;
  if (clicked) sfx('click', 0.8, 0.02);
  return clicked;
}
function uiAfterFrame() { if (UIHOT && UIHOT !== UIPREV) sfx('hover', 0.6, 0.03); UIPREV = UIHOT; UIHOT = null; }

// ---------- icons ----------
const ICONS = new Map();
function unitIcon(def, team) {
  const k = def.id + team; let c = ICONS.get(k); if (c) return c;
  const S = unitSprite(def, team); const img = S.fr.idle;
  // crop to opaque bounds
  const tc = mkC(S.w, S.h), tx = tc.getContext('2d'); tx.drawImage(img, 0, 0); const d = tx.getImageData(0, 0, S.w, S.h).data;
  let x0 = S.w, y0 = S.h, x1 = 0, y1 = 0; for (let y = 0; y < S.h; y++) for (let x = 0; x < S.w; x++) if (d[(y * S.w + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  c = mkC(x1 - x0 + 1, y1 - y0 + 1); gctx(c).drawImage(img, x0, y0, c.width, c.height, 0, 0, c.width, c.height); ICONS.set(k, c); return c;
}
function bldIcon(fk, type, team) { const S = bldSprite(fk, type, team); return S.c; }

// ---------- HUD state ----------
let TEXTIN = null; // { buf, max, done }
const HUD = { tech: false, power: null, place: null, amode: false, drag: null, hoverE: null, tip: null, bar: null, barKey: '', lastClick: 0, lastClickE: null, grpT: {}, menu: false };
const MM = { x: 7, y: VIEW_H + 20, w: 128, h: 64 };
function hudBar(th) {
  const key = th.base + th.trim; if (HUD.barKey === key) return HUD.bar;
  const c = mkC(VW, HUD_H); const save = ctx; ctx = gctx(c);
  bevel(0, 0, VW, HUD_H, th);
  // top gold trim with ornament
  fr(0, 0, VW, 2, th.trim); fr(0, 2, VW, 1, shade(th.trim, 0.5));
  for (let x = 6; x < VW; x += 24) { fr(x, 4, 2, 2, shade(th.trim, 0.9)); }
  // section wells
  const well = (x, y, w, h) => { fr(x, y, w, h, th.dark); fr(x + 1, y + 1, w - 2, h - 2, shade(th.base, 0.6)); ctx.globalAlpha = 0.12; ctx.fillStyle = noisePat(); ctx.fillRect(x + 1, y + 1, w - 2, h - 2); ctx.globalAlpha = 1; sr(x - 1, y - 1, w + 2, h + 2, shade(th.light, 0.8)); };
  well(MM.x - 2, MM.y - 2, MM.w + 4, MM.h + 4);
  well(146, 9, 262, 78); well(414, 9, 220, 78);
  for (const x of [141, 410]) { fr(x, 6, 2, HUD_H - 10, th.dark); fr(x + 1, 6, 1, HUD_H - 10, th.light); }
  ctx = save; HUD.bar = c; HUD.barKey = key; return c;
}
function selOwn() { return G.sel.filter(e => alive(e) && e.owner === G.human); }
function pickAt(sx, sy) {
  sx /= ZOOM; sy /= ZOOM;
  let best = null, bz = -1e9; const H = G.human;
  for (const u of G.units) {
    if (!alive(u) || u.hidden) continue; if (!isAlly(u.owner, H) && !visibleTo(u)) continue;
    const [x, y] = toScreen(u.x, u.y); const w = u.def.big ? 24 : u.def.mounted ? 18 : 12, h = u.def.big ? (u.def.s.kind === 'siege' ? 24 : 32) : u.def.mounted ? 26 : 20;
    if (sx >= x - w / 2 && sx <= x + w / 2 && sy >= y - h && sy <= y + 3) { const z = u.x + u.y + 100; if (z > bz) { bz = z; best = u; } }
  }
  if (best) return best;
  const [wx, wy] = toWorld(sx, sy);
  for (const b of G.blds) {
    if (!alive(b)) continue; if (!isAlly(b.owner, H) && (hiddenFrom(b, H) || (!b.seen && !visibleTo(b)))) continue;
    const S = bldSprite(b.fk, b.type, b.col); const [bx, by] = toScreen(b.tx + b.n, b.ty + b.n, (b.lvl || 0) * LP);
    const inFoot = wx >= b.tx - 0.2 && wx <= b.tx + b.n + 0.2 && wy >= b.ty - 0.2 && wy <= b.ty + b.n + 0.2;
    const inSpr = sx >= bx - b.n * 16 * 0.7 && sx <= bx + b.n * 16 * 0.7 && sy >= by - S.h + 10 && sy <= by - b.n * 8;
    if (inFoot || inSpr) { const z = b.tx + b.ty; if (z > bz) { bz = z; best = b; } }
  }
  if (best) return best;
  for (const m of G.minesL) { if (wx >= m.tx - 0.3 && wx <= m.tx + 2.3 && wy >= m.ty - 0.3 && wy <= m.ty + 2.3 && G.exp[(m.ty + 1) * G.w + m.tx + 1]) return m; const [bx, by] = toScreen(m.tx + 2, m.ty + 2, (m.lvl || 0) * LP); if (sx >= bx - 22 && sx <= bx + 22 && sy >= by - 50 && sy <= by - 16 && G.exp[(m.ty + 1) * G.w + m.tx + 1]) return m; }
  return null;
}
function selectSet(list, add) {
  if (!add) G.sel = []; for (const e of list) if (!G.sel.includes(e)) G.sel.push(e);
  if (G.sel.length) { const e = G.sel[0]; if (e.owner === G.human) { sfx('select', 0.6, 0.05); voiceSel(G.sel, 'sel'); } }
  HUD.place = null; HUD.amode = false; HUD.pmode = false; HUD.abil = null; HUD.bpage = 0;
}
function contextCommand(sx, sy) {
  const own = selOwn(); if (!own.length) return;
  const tgt = HUD.hoverE; const [wx, wy] = toWorld(sx / ZOOM, sy / ZOOM); const units = own.filter(e => e.k === 'u'), blds = own.filter(e => e.k === 'b');
  if (!units.length && blds.length) { issue({ t: 'rl', u: ids(blds), x: wx, y: wy, m: tgt && tgt.k === 'm' ? tgt.id : 0 }); sfx('order', 0.6); G.marks.push({ x: wx, y: wy, t: 0.8, col: '#60ff60' }); return; }
  if (tgt && tgt.k !== 'm' && isEnemy(G.human, tgt.owner)) { voiceSel(units, 'at'); issue({ q: KEYS.Shift ? 1 : 0, t: 'at', u: ids(units), g: tgt.id }); sfx('attackorder', 0.7); G.marks.push({ x: ecx(tgt), y: ecy(tgt), t: 0.8, col: '#ff4030' }); tgt.flash = 0.25; return; }
  const workers = units.filter(u => u.def.role === 'worker'), others = units.filter(u => u.def.role !== 'worker');
  const fw = workers.filter(u => u.def.forage); const ti = Math.floor(wy) * G.w + Math.floor(wx);
  if (fw.length && wx >= 0 && wy >= 0 && wx < G.w && wy < G.h && isTree(ti) && G.exp[ti]) { issue({ q: KEYS.Shift ? 1 : 0, t: 'fg', u: ids(fw), x: Math.floor(wx), y: Math.floor(wy) }); sfx('order', 0.6); G.marks.push({ x: Math.floor(wx) + 0.5, y: Math.floor(wy) + 0.5, t: 0.8, col: '#9ae070' }); voiceSel(units, 'mv'); return; }
  if (tgt && tgt.k === 'm' && fw.length && fw.length === workers.length) { msg('WOOD-ELVES FORAGE FROM TREES, NOT MINES', '#e0c060'); sfx('error', 0.4); return; }
  if (tgt && tgt.k === 'm' && workers.length) { issue({ q: KEYS.Shift ? 1 : 0, t: 'ga', u: ids(units), g: tgt.id }); sfx('order', 0.6); G.marks.push({ x: tgt.tx + 1, y: tgt.ty + 1, t: 0.8, col: '#ffe060' }); voiceSel(units, 'mv'); return; }
  if (tgt && tgt.k === 'b' && garrOk(G.human, tgt) && !tgt.B.tunnel && !workers.length && units.some(canGarr)) { issue({ q: KEYS.Shift ? 1 : 0, t: 'gr', u: ids(units), g: tgt.id }); sfx('order', 0.6); voiceSel(units, 'mv'); G.marks.push({ x: ecx(tgt), y: ecy(tgt), t: 0.8, col: '#60c0ff' }); return; }
  if (tgt && tgt.k === 'b' && tgt.owner === G.human && tgt.B.tunnel && tgt.built >= 1 && units.some(u => !u.def.big)) { issue({ q: KEYS.Shift ? 1 : 0, t: 'tn', u: ids(units), g: tgt.id }); sfx('order', 0.6); voiceSel(units, 'mv'); return; }
  if (tgt && tgt.k === 'b' && tgt.owner === G.human && workers.length) {
    if (tgt.built < 1) { issue({ q: KEYS.Shift ? 1 : 0, t: 'hb', u: ids(workers), g: tgt.id }); sfx('order', 0.6); return; }
    if (tgt.hp < tgt.maxhp && workers.some(w => w.def.repair) && !tgt.B.drop) { issue({ q: KEYS.Shift ? 1 : 0, t: 'hb', u: ids(workers.filter(w => w.def.repair)), g: tgt.id }); sfx('hammer', 0.6); msg('REPAIRING ' + tgt.B.name, '#c8e0ff'); return; }
    if (tgt.B.drop && workers.some(w => w.carry > 0)) { issue({ t: 'rt', u: ids(workers) }); sfx('order', 0.6); return; }
  }
  issue({ q: KEYS.Shift ? 1 : 0, t: 'mv', u: ids(units), x: wx, y: wy, a: 0 }); sfx('order', 0.6); G.marks.push({ x: wx, y: wy, t: 0.8, col: '#60ff60' }); voiceSel(units, 'mv');
}
function commandCard() {
  const P = G.players[G.human], own = selOwn(), btns = [];
  if (!own.length) return btns;
  const first = own[0];
  if (first.k === 'b') {
    const b = first;
    if (b.sellT != null) return btns;
    if (b.built < 1) { btns.push({ slot: 13, icon: iconSprite('cancel'), key: 'ESCAPE', title: 'CANCEL CONSTRUCTION', lines: ['REFUNDS 75% OF THE COST.'], fn: () => { issue({ t: 'cb', g: b.id }); G.sel = []; } }); return btns; }
    (b.B.trains || []).forEach((role, i) => {
      const d = UDEF[P.f + '_' + role]; if (!d) return; const cost = unitCost(P, d); let req = null;
      if (d.role === 'hero' && !hasBld(P.id, P.F.heroReq)) req = 'REQUIRES ' + bname(P.f, P.F.heroReq);
      if (d.req && !hasBld(P.id, d.req)) req = 'REQUIRES ' + bname(P.f, d.req);
      if (!req && d.reqUp && !P.up[d.reqUp]) req = 'RESEARCH ' + UPGRADES[d.reqUp].name + ' (' + 'ZXC'[(b.B.ups || []).indexOf(d.reqUp)] + ')';
      const cnt = b.queue.filter(q => q.id === d.id).length;
      btns.push({ slot: i, icon: unitIcon(d, P.col), key: 'QWERTYU'[i], title: d.name + ((d.batch || 1) > 1 ? '  (x' + d.batch + ')' : ''), cost, lines: [ROLE_NAME[d.role] + '  HP ' + d.hp + '  DMG ' + d.dmg + (d.rng ? '  RNG ' + d.rng : '') + '  POP ' + d.pop * (d.batch || 1), unitBlurb(d)], req, count: cnt, disabled: !!req || P.gold < cost, fn: () => { issue({ t: 'tr', g: b.id, r: role }); sfx('click', 0.5); } });
    });
    if (b.B.act) { const A = b.B.act, cdl = Math.max(0, Math.ceil((b.actCD || 0) - G.time)); btns.push({ slot: 10, icon: iconSprite(A.k === 'beacon' ? 'fire' : A.k === 'horn' ? 'muster' : 'dressing'), key: 'F', title: A.name + (cdl ? '  (' + cdl + 's)' : ''), lines: [A.desc, 'RECHARGES IN ' + A.cd + ' SECONDS.'], disabled: cdl > 0, req: cdl ? 'READY IN ' + cdl + 's' : null, fn: () => { issue({ t: 'ba', g: b.id }); } }); }
    if (b.B.tunnel) { const n = G.units.filter(u => alive(u) && u.owner === P.id && u.inTunnel).length; btns.push({ slot: 11, icon: iconSprite('amove'), key: 'F', title: 'EMERGE HERE (' + n + ' INSIDE)', lines: ['EVERY GOBLIN IN THE TUNNELS POPS OUT OF THIS HOLE.', 'RIGHT-CLICK A HOLE WITH UNITS SELECTED TO SEND THEM IN.'], disabled: !n, req: n ? null : 'THE TUNNELS ARE EMPTY', fn: () => issue({ t: 'em', g: b.id }) }); }
    (b.B.ups || []).forEach((k, i) => {
      const U = UPGRADES[k]; const done = P.up[k], inq = b.queue.some(q => q.id === k); const req = !done && U.req && !hasBld(P.id, U.req) ? 'REQUIRES ' + bname(P.f, U.req) : null;
      btns.push({ slot: 7 + i, icon: iconSprite(k), key: 'ZXC'[i], title: U.name + (done ? ' (DONE)' : ''), cost: done ? null : U.cost, lines: [U.desc], req, disabled: done || inq || !!req || P.gold < U.cost, fn: () => { issue({ t: 'up', g: b.id, k }); sfx('click', 0.5); } });
    });
    if (b.B.garr) { const n = (b.gar || []).length; btns.push({ slot: 11, icon: iconSprite('back'), key: 'V', title: 'EVACUATE (' + n + '/' + b.B.garr + ' INSIDE)', lines: ['EVERYONE INSIDE COMES BACK OUT.', 'RIGHT-CLICK THIS BUILDING WITH FOOT SOLDIERS SELECTED TO SEND THEM IN.'], disabled: !n, req: n ? null : 'NOBODY INSIDE', fn: () => { issue({ t: 'ex', g: b.id }); sfx('order', 0.6); } }); }
    if (!b.B.nt) { const v = sellValue(b), armed = HUD.sellArm && HUD.sellArm.id === b.id && HUD.sellArm.until > ST, needConfirm = !!b.B.hall;
      btns.push({ slot: 12, icon: iconSprite('sell'), key: 'Delete', title: armed ? 'CLICK AGAIN TO SELL ' + b.B.name : 'SELL  (DELETE KEY)', lines: ['DISMANTLE THIS BUILDING FOR ' + v + ' GOLD.', 'REFUNDS HALF THE COST, LESS IF DAMAGED.' + (b.queue.length ? ' QUEUED ORDERS ARE REFUNDED.' : '')], fn: () => { if (needConfirm && !armed) { HUD.sellArm = { id: b.id, until: ST + 3 }; msg('SELL YOUR ' + b.B.name + '? CLICK SELL AGAIN TO CONFIRM', '#ffb060'); sfx('click', 0.5); return; } HUD.sellArm = null; issue({ t: 'sl', g: b.id }); } }); }
    if (b.queue.length) btns.push({ slot: 13, icon: iconSprite('cancel'), key: 'ESCAPE', title: 'CANCEL LAST ORDER', lines: ['REFUNDS THE FULL COST.'], fn: () => issue({ t: 'cq', g: b.id, i: -1 }) });
    return btns;
  }
  const workers = own.filter(e => e.k === 'u' && e.def.role === 'worker'), army = own.filter(e => e.k === 'u' && e.def.role !== 'worker');
  if (workers.length) {
    const ord = P.F.order, paged = ord.length > 10, page = paged ? (HUD.bpage || 0) : 0, list = paged ? (page ? ord.slice(9) : ord.slice(0, 9)) : ord;
    list.forEach((t, i) => {
      const B = bdef(P.f, t); let req = !reqOk(P.id, B.req) ? 'REQUIRES ' + bname(P.f, B.req) : null; if (!req && B.max && bldCount(P.id, t) >= B.max) req = 'LIMIT REACHED (' + B.max + ')';
      if (B.hall && !G.blds.some(b => alive(b) && b.owner === P.id && b.B.hall)) req = null;
      const lines = [B.desc]; if (B.income && B.income > 1) lines.push(P.F.tradeDesc);
      btns.push({ slot: i, icon: bldIcon(P.f, t, P.col), key: 'QWERTYUZXC'[i], title: B.name + (B.tier ? '  (TIER ' + B.tier + ')' : ''), cost: B.cost, lines, req, disabled: !!req || P.gold < B.cost, fn: () => { HUD.place = { type: t }; HUD.amode = false; sfx('click', 0.5); } });
    });
    if (paged) btns.push({ slot: 9, icon: iconSprite(page ? 'back' : 'build'), key: 'C', title: page ? 'BASIC BUILDINGS' : 'MORE BUILDINGS', lines: [page ? 'BACK TO THE FIRST PAGE.' : 'SHOW ADVANCED AND TIER BUILDINGS.'], fn: () => { HUD.bpage = page ? 0 : 1; sfx('click', 0.5); } });
  }
  if (!workers.length) {
    const abs = {}; for (const u of army) if (u.def.ab) abs[u.def.ab] = (abs[u.def.ab] || 0) + 1;
    let sl = 0;
    if (abs.stance) { const on = army.filter(u => u.def.ab === 'stance').every(u => u.stance); btns.push({ slot: sl++, icon: iconSprite('wall'), key: 'Q', title: on ? 'BREAK SHIELD WALL' : 'SHIELD WALL', lines: ['PLANT FEET AND RAISE SHIELDS: +6 ARMOUR, HALF DAMAGE FROM ARROWS.', 'THEY WILL NOT MOVE OR CHASE UNTIL YOU ORDER THEM.'], fn: () => issue({ t: 'ab', u: ids(army), k: 'stance' }) }); }
    if (abs.charge) { const rd = army.filter(u => u.def.ab === 'charge' && !(u.chgCD > G.time)).length; btns.push({ slot: sl++, icon: iconSprite('rally'), key: 'W', title: 'CHARGE (' + rd + ' READY)', lines: ['FOR 4 SECONDS: 70% FASTER, 50% HARDER HITS, AND TRAMPLE FOES ON FOOT.', 'EACH RIDER RECHARGES IN 25 SECONDS.'], disabled: !rd, req: rd ? null : 'THE HORSES ARE WINDED', fn: () => { issue({ t: 'ab', u: ids(army), k: 'charge' }); } }); }
    if (abs.entangle) { const c = army.find(u => u.def.ab === 'entangle'), cdl = Math.max(0, Math.ceil((c.entCD || 0) - G.time)); btns.push({ slot: sl++, icon: iconSprite('veins'), key: 'E', title: 'ENTANGLING ROOTS' + (cdl ? ' (' + cdl + 's)' : ''), lines: ['ROOTS HOLD EVERY FOE IN A SMALL AREA FOR 6 SECONDS.', 'CLICK A SPOT WITHIN 11 TILES. RECHARGES IN 40 SECONDS.'], disabled: cdl > 0, req: cdl ? 'READY IN ' + cdl + 's' : null, fn: () => { HUD.abil = { k: 'entangle' }; HUD.place = null; HUD.amode = false; } }); }
  }
  btns.push({ slot: workers.length ? 11 : 7, icon: iconSprite('amove'), key: 'A', title: 'ATTACK MOVE', lines: ['MOVE AND FIGHT ANY ENEMY MET ON THE WAY.'], fn: () => { HUD.amode = true; HUD.place = null; } });
  if (!workers.length) { btns.push({ slot: 9, icon: iconSprite('wall'), key: 'X', title: 'HOLD POSITION', lines: ['STAND HERE AND FIGHT ANYTHING IN RANGE,', 'BUT NEVER CHASE. ANY NEW ORDER RELEASES THEM.'], fn: () => { issue({ t: 'hp', u: ids(own) }); sfx('order', 0.5); msg('HOLDING POSITION', '#c8e0ff'); } });
    btns.push({ slot: 10, icon: iconSprite('rally'), key: 'R', title: 'PATROL', lines: ['CLICK A POINT: THEY MARCH BACK AND FORTH,', 'FIGHTING ANY ENEMY THEY MEET.'], fn: () => { HUD.pmode = true; HUD.amode = false; HUD.place = null; } }); }
  btns.push({ slot: workers.length ? 12 : 8, icon: iconSprite('stop'), key: 'S', title: 'STOP', lines: ['HALT ALL ORDERS.'], fn: () => issue({ t: 'st', u: ids(own) }) });
  if (workers.some(w => w.carry > 0)) btns.push({ slot: 13, icon: iconSprite('back'), key: 'D', title: 'RETURN GOLD', lines: ['CARRY GOLD TO THE NEAREST STOREHOUSE.'], fn: () => issue({ t: 'rt', u: ids(workers) }) });
  return btns;
}
function unitBlurb(d) {
  const r = d.role; const extra = d.spear ? ' STRONG VS CAVALRY.' : ''; const aura = d.aura === 'heal' ? ' HEALS NEARBY ALLIES.' : d.aura === 'fear' ? ' WEAKENS NEARBY FOES.' : d.aura ? ' INSPIRES NEARBY ALLIES.' : '';
  const sp = (d.forage ? ' FORAGES TREES, NOT MINES.' : '') + (d.repair ? ' CAN REPAIR BUILDINGS.' : '') + (d.ab === 'stance' ? ' SHIELD WALL.' : '') + (d.ab === 'charge' ? ' CAN CHARGE.' : '') + (d.ab === 'entangle' ? ' ENTANGLING ROOTS.' : '') + (d.moveShoot ? ' SHOOTS ON THE MOVE.' : '') + (d.camo ? (d.camo === 2 ? ' ALWAYS CAMOUFLAGED.' : ' CAMOUFLAGED WHEN STILL.') : '') + (d.resistR ? ' RESISTS ARROWS.' : '') + (d.healer ? ' HEALS ALLIES.' : '') + (d.buffer ? ' TURNS ALLIES\' SKIN TO STONE.' : '') + (d.orc ? ' DRUMS EMPOWER IT.' : '') + (d.clear === 'flush' ? ' DRIVES GARRISONS OUT OF BUILDINGS.' : d.clear ? ' BURNS GARRISONS OUT OF BUILDINGS.' : '');
  return (({ support: 'A SUPPORT CASTER.', elite: 'MID-GAME ELITE.', titan: 'A LATE-GAME TITAN.', worker: 'GATHERS GOLD AND RAISES BUILDINGS.', inf: 'LINE INFANTRY.', rng: 'ATTACKS FROM RANGE.', cav: 'FAST. STRONG VS ARCHERS.', heavy: 'TOUGH, HARD-HITTING.', siege: 'DEVASTATING VS BUILDINGS.', hero: 'A MIGHTY CHAMPION.' })[r] || '') + extra + aura + sp;
}
function gameInput(dt) {
  const H = G.human, P = G.players[H];
  // camera
  let sp = 460 * OPTS.scroll * dt / ZOOM, mx = 0, my = 0;
  if (KEYS.ArrowLeft) mx -= 1; if (KEYS.ArrowRight) mx += 1; if (KEYS.ArrowUp) my -= 1; if (KEYS.ArrowDown) my += 1;
  if (MOUSE.in && !MOUSE.l) { if (MOUSE.x <= 3) mx -= 1; if (MOUSE.x >= VW - 4) mx += 1; if (MOUSE.y <= 3) my -= 1; if (MOUSE.y >= VH - 4) my += 1; }
  HUD.edge = (mx || my) ? [mx, my] : null;
  G.cam.x += mx * sp; G.cam.y += my * sp;
  if (MOUSE.m && HUD.mdrag) { G.cam.x -= (MOUSE.x - HUD.mdrag[0]) / ZOOM; G.cam.y -= (MOUSE.y - HUD.mdrag[1]) / ZOOM; }
  HUD.mdrag = MOUSE.m ? [MOUSE.x, MOUSE.y] : null;
  clampCam();
  const inView = MOUSE.y < VIEW_H && MOUSE.y > 13, inMM = MOUSE.x >= MM.x && MOUSE.x < MM.x + MM.w && MOUSE.y >= MM.y && MOUSE.y < MM.y + MM.h;
  HUD.hoverE = inView ? pickAt(MOUSE.x, MOUSE.y) : null;
  // minimap
  if (inMM) {
    const k = 16 / mmS(), wx = (MOUSE.x - MM.x) * k, wy = (MOUSE.y - MM.y) * k;
    if (MOUSE.l && !HUD.drag) { G.cam.x = wx - VW / ZOOM / 2; G.cam.y = wy - VIEW_H / ZOOM / 2; clampCam(); }
    if (MOUSE.rp) { const X = wx - G.h * 16, Y = wy; const tx = (X / 16 + Y / 8) / 2, ty = (Y / 8 - X / 16) / 2; const own = selOwn().filter(e => e.k === 'u'); if (own.length) { issue({ q: KEYS.Shift ? 1 : 0, t: 'mv', u: ids(own), x: tx, y: ty, a: HUD.amode ? 1 : 0 }); sfx('order', 0.6); G.marks.push({ x: tx, y: ty, t: 0.8, col: '#60ff60' }); } }
  }
  // keys
  if (KP.Tab) { HUD.bigmap = !HUD.bigmap; BMT = 0; sfx('click', 0.4); }
  if (KP.Escape) { if (HUD.bigmap) HUD.bigmap = false; else if (HUD.pmode) HUD.pmode = false; else if (HUD.tech) HUD.tech = false; else if (HUD.abil) HUD.abil = null; else if (HUD.power) HUD.power = null; else if (HUD.place || HUD.amode) { HUD.place = null; HUD.amode = false; } else { HUD.menu = true; G.paused = true; } delete KP.Escape; }
  if (KP.F10 || KP.p) { HUD.menu = true; G.paused = true; }
  const own = selOwn();
  if (KP.a && own.some(e => e.k === 'u')) { HUD.amode = true; HUD.place = null; }
  if (KP.s && own.length) issue({ t: 'st', u: ids(own) });
  if (KP.g) { HUD.tech = !HUD.tech; sfx('click', 0.5); }
  if (KP.n) { const u = own.length === 1 && own[0].k === 'u' ? own[0] : null; if (u) startRename(u); }
  if (KP.h) { const hq = G.blds.find(b => alive(b) && b.owner === H && b.B.hall) || G.blds.find(b => alive(b) && b.owner === H); if (hq) { selectSet([hq]); centerCam(ecx(hq), ecy(hq)); } }
  if (KP['.']) { const idle = G.units.filter(u => alive(u) && u.owner === H && u.def.role === 'worker' && !u.order); if (idle.length) { HUD.idleI = ((HUD.idleI || 0) + 1) % idle.length; const u = idle[HUD.idleI]; selectSet([u]); centerCam(u.x, u.y); } else msg('NO IDLE CRAFTSMEN', '#c8c8c8'); }
  if (KP[' '] && G.alertPos) centerCam(G.alertPos[0], G.alertPos[1]);
  if (KP['='] || KP['+']) setZoom(1); if (KP['-'] || KP['_']) setZoom(-1); if (KP['0']) setZoom(0, 1);
  if (KP.F2) { const army = G.units.filter(u => alive(u) && u.owner === H && !u.inTunnel && !u.garr && u.def.role !== 'worker'); if (army.length) { selectSet(army); msg('WHOLE ARMY SELECTED (' + army.length + ')', '#c8e0ff'); } else msg('YOU HAVE NO ARMY', '#c8c8c8'); }
  if (KP['`']) cycleSubgroup(own);
  for (let d = 1; d <= 9; d++) { if (KP[String(d)]) {
    if (KEYS.Control || KEYS.Meta) { G.groups[d] = own.filter(e => e.k === 'u'); msg('GROUP ' + d + ' ASSIGNED', '#c8e0ff'); }
    else if (G.groups[d]) { const g = G.groups[d].filter(alive); if (g.length) { const now = performance.now(); if (HUD.grpT[d] && now - HUD.grpT[d] < 350) centerCam(g[0].x, g[0].y); HUD.grpT[d] = now; G.sel = g.slice(); sfx('select', 0.5); } }
  } }
  // command card hotkeys
  const card = commandCard();
  if (KP.Backspace) KP.Delete = true;
  for (const b of card) { if (!b.key) continue; const k = b.key.length === 1 ? b.key.toLowerCase() : b.key; if (KP[k] && k !== 'a' && k !== 's' && k !== 'Escape') { if (!b.disabled) b.fn(); else { msg(b.req || 'NOT ENOUGH GOLD', '#ff9060'); sfx('error', 0.5, 0.3); } } }
  if (HUD.bigmap) { bigMapInput(own); return; }
  // world mouse
  if (inView && !inMM) {
    if (HUD.abil) {
      if (MOUSE.lp) { const [wx, wy] = toWorld(MOUSE.x / ZOOM, MOUSE.y / ZOOM); issue({ t: 'ab', u: ids(own), k: HUD.abil.k, x: wx, y: wy }); HUD.abil = null; MOUSE.lp = false; }
      if (MOUSE.rp) { HUD.abil = null; MOUSE.rp = false; }
    } else if (HUD.power) {
      if (MOUSE.lp) { const [wx, wy] = toWorld(MOUSE.x / ZOOM, MOUSE.y / ZOOM); issue({ t: 'pw', k: HUD.power, x: wx, y: wy }); HUD.power = null; MOUSE.lp = false; }
      if (MOUSE.rp) { HUD.power = null; MOUSE.rp = false; }
    } else if (HUD.place) {
      const p = HUD.place, PB0 = bdef(P.f, p.type);
      if (PB0.wall) {
        if (MOUSE.lp) { p.line = [p.tx, p.ty]; MOUSE.lp = false; }
        if (p.line && MOUSE.lr) { const ws = own.filter(e => e.k === 'u' && e.def.role === 'worker'); let n = 0, g = P.gold; for (const [qx, qy] of wallLine(p.line[0], p.line[1], p.tx, p.ty)) { if (g < PB0.cost) break; if (!canPlace(H, p.type, qx, qy)) continue; issue({ t: 'bd', u: ids(ws), k: p.type, x: qx, y: qy, q: n > 0 || KEYS.Shift ? 1 : 0 }); g -= PB0.cost; n++; } p.line = null; if (n) { sfx('place', 0.8); msg(n + ' WALL SECTIONS PLACED', '#c8e0ff'); } else { msg('CANNOT BUILD THERE', '#ff9060'); sfx('error', 0.5, 0.2); } if (!KEYS.Shift) HUD.place = null; }
      } else if (MOUSE.lp) { const ws = own.filter(e => e.k === 'u' && e.def.role === 'worker');
        if (!p.ok) { msg(PB0.pit ? 'A SLAVE MINE MUST SIT ON A GOLD MINE' : 'CANNOT BUILD THERE', '#ff9060'); sfx('error', 0.5, 0.2); }
        else if (P.gold < PB0.cost) { msg('NOT ENOUGH GOLD', '#ff9060'); sfx('error', 0.5, 0.2); } else { issue({ q: KEYS.Shift ? 1 : 0, t: 'bd', u: ids(ws), k: p.type, x: p.tx, y: p.ty }); sfx('place', 0.8); if (!KEYS.Shift) HUD.place = null; } MOUSE.lp = false; }
      if (MOUSE.rp) { HUD.place = null; MOUSE.rp = false; }
    } else if (HUD.pmode) {
      if (MOUSE.lp) { const units = own.filter(e => e.k === 'u'); const [wx, wy] = toWorld(MOUSE.x / ZOOM, MOUSE.y / ZOOM); issue({ t: 'pt', u: ids(units), x: wx, y: wy, q: KEYS.Shift ? 1 : 0 }); G.marks.push({ x: wx, y: wy, t: 0.8, col: '#60c0ff' }); sfx('order', 0.7); voiceSel(units, 'mv'); if (!KEYS.Shift) HUD.pmode = false; MOUSE.lp = false; }
      if (MOUSE.rp) { HUD.pmode = false; MOUSE.rp = false; }
    } else if (HUD.amode) {
      if (MOUSE.lp) { const units = own.filter(e => e.k === 'u'); const t = HUD.hoverE; if (t && t.k !== 'm' && isEnemy(H, t.owner)) { issue({ q: KEYS.Shift ? 1 : 0, t: 'at', u: ids(units), g: t.id }); G.marks.push({ x: ecx(t), y: ecy(t), t: 0.8, col: '#ff4030' }); } else { const [wx, wy] = toWorld(MOUSE.x / ZOOM, MOUSE.y / ZOOM); issue({ q: KEYS.Shift ? 1 : 0, t: 'mv', u: ids(units), x: wx, y: wy, a: 1 }); G.marks.push({ x: wx, y: wy, t: 0.8, col: '#ff4030' }); } sfx('attackorder', 0.7); if (!KEYS.Shift) HUD.amode = false; MOUSE.lp = false; }
      if (MOUSE.rp) { HUD.amode = false; MOUSE.rp = false; }
    } else {
      if (MOUSE.lp) HUD.drag = { x0: MOUSE.x, y0: MOUSE.y };
      if (MOUSE.rp) contextCommand(MOUSE.x, MOUSE.y);
    }
  }
  if (HUD.drag && MOUSE.lr) {
    const d = HUD.drag; HUD.drag = null; const x0 = Math.min(d.x0, MOUSE.x), x1 = Math.max(d.x0, MOUSE.x), y0 = Math.min(d.y0, MOUSE.y), y1 = Math.max(d.y0, MOUSE.y);
    if (x1 - x0 < 4 && y1 - y0 < 4) {
      const e = pickAt(MOUSE.x, MOUSE.y); const now = performance.now();
      if (e && e.k === 'u' && e.owner === H && (HUD.lastClickE === e && now - HUD.lastClick < 350 || KEYS.Control)) {
        const same = G.units.filter(u => alive(u) && u.owner === H && u.def.id === e.def.id && (() => { const [sx, sy] = toScreen(u.x, u.y); return sx >= 0 && sx <= VW / ZOOM && sy >= 0 && sy <= VIEW_H / ZOOM; })()); selectSet(same);
      } else if (e) { if (KEYS.Shift && e.owner === H && G.sel.includes(e)) G.sel = G.sel.filter(x => x !== e); else selectSet([e], KEYS.Shift && e.owner === H && G.sel.every(s => s.owner === H)); }
      else if (!KEYS.Shift) G.sel = [];
      HUD.lastClick = now; HUD.lastClickE = e;
    } else {
      const Z = ZOOM, list = G.units.filter(u => { if (!alive(u) || u.owner !== H || u.inTunnel || u.garr) return false; const [sx, sy] = toScreen(u.x, u.y); return sx >= x0 / Z - 3 && sx <= x1 / Z + 3 && sy - 8 >= y0 / Z - 6 && sy - 8 <= y1 / Z + 6; });
      const army = list.filter(u => u.def.role !== 'worker');
      if (list.length) selectSet(army.length && army.length < list.length && !KEYS.Alt ? army : list, KEYS.Shift); else if (!KEYS.Shift) G.sel = [];
    }
  }
  if (!MOUSE.l) HUD.drag = HUD.drag && MOUSE.l ? HUD.drag : (MOUSE.lr ? null : HUD.drag);
}
function drawHUD() {
  const P = G.players[G.human], th = P.F.theme;
  // top bar
  fr(0, 0, VW, 13, 'rgba(8,7,10,0.82)'); fr(0, 13, VW, 1, th.trim); fr(0, 14, VW, 1, 'rgba(0,0,0,0.6)');
  ctx.drawImage(emblem(P.f), 0, 0, 24, 26, 3, 1, 11, 12);
  fr(18, 3, 7, 7, '#c89020'); fr(19, 4, 5, 5, '#f0c040'); fr(20, 4, 2, 2, '#fff0b0');
  txt('GOLD ' + Math.floor(P.gold), 29, 3, '#f0d070');
  const popc = P.pop >= P.popCap ? '#ff7050' : '#c8e0ff';
  fr(100, 3, 6, 7, '#7a9ac8'); fr(101, 2, 4, 3, '#a8c8f0'); txt('POP ' + P.pop + '/' + P.popCap, 110, 3, popc);
  txt(P.F.short + '  -  ' + G.region.name, 262, 3, th.text, 'c');
  const nx = P.lvl < CMD_XP.length ? CMD_XP[P.lvl] : null, px = CMD_XP[P.lvl - 1];
  txt('R' + P.lvl, 360, 3, '#ffd040'); fr(376, 4, 62, 5, '#000'); fr(377, 5, Math.round(60 * (nx ? clamp((P.xp - px) / (nx - px), 0, 1) : 1)), 3, '#e0b040');
  if (uiButton(444, 1, 76, 11, P.pts > 0 ? 'TECH (' + P.pts + ')' : 'TECH TREE', th, { id: 'techb', col: P.pts > 0 && Math.floor(ST * 2) % 2 ? '#ffe060' : undefined })) { HUD.tech = !HUD.tech; MOUSE.lr = false; }
  drawPowers(P, th);
  const t = Math.floor(G.time), ts = String(Math.floor(t / 60)).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0');
  txt(ts, 570, 3, '#c8c8c8', 'r');
  if (uiButton(590, 1, 48, 11, 'MENU', th, { id: 'menu' })) { HUD.menu = true; G.paused = true; MOUSE.lr = false; }
  if (OPTS.fps) drawPerf();
  drawWeatherBadge();
  if (HUD.zoomMsgT > 0) { HUD.zoomMsgT -= 1 / 60; ctx.globalAlpha = Math.min(1, HUD.zoomMsgT * 2); txt('ZOOM ' + Math.round(ZOOM * 100) + '%', VW / 2, 30, '#e8e0d0', 'c'); ctx.globalAlpha = 1; }
  // messages
  let my = 20; for (const m of G.msgs) { ctx.globalAlpha = Math.min(1, m.life); txt(m.t, 6, my, m.col); ctx.globalAlpha = 1; my += 10; }
  if (HUD.power) txt('CHOOSE WHERE TO USE ' + TECH_ORDER.map(q => TECH[q]).find(t => t.power === HUD.power).name + '  (RIGHT CLICK TO CANCEL)', 320, VIEW_H - 12, '#ffb060', 'c');
  if (HUD.amode) txt('ATTACK-MOVE: LEFT CLICK A TARGET  (RIGHT CLICK TO CANCEL)', 320, VIEW_H - 12, '#ff8060', 'c');
  drawSubtitle();
  if (HUD.place) txt('PLACE ' + bname(P.f, HUD.place.type) + (bdef(P.f, HUD.place.type).wall ? ': DRAG TO BUILD A LINE  (RIGHT CLICK: CANCEL)' : ': LEFT CLICK TO BUILD  (SHIFT: MANY  RIGHT CLICK: CANCEL)'), 320, VIEW_H - 12, '#a0ff90', 'c');
  if (HUD.pmode) txt('PATROL: LEFT CLICK THE FAR END  (SHIFT: QUEUE   RIGHT CLICK: CANCEL)', 320, VIEW_H - 12, '#80c8ff', 'c');
  if (HUD.abil) txt('CHOOSE WHERE THE ROOTS RISE  (RIGHT CLICK: CANCEL)', 320, VIEW_H - 12, '#9ae070', 'c');
  // drag box
  if (HUD.drag) { const d = HUD.drag; const x0 = Math.min(d.x0, MOUSE.x), y0 = Math.min(d.y0, MOUSE.y), w = Math.abs(MOUSE.x - d.x0), h = Math.abs(MOUSE.y - d.y0); if (w > 3 || h > 3) { ctx.globalAlpha = 0.12; fr(x0, y0, w, h, '#60ff60'); ctx.globalAlpha = 1; sr(x0, y0, w, h, '#60ff60'); } }
  // bottom panel
  const Y = VIEW_H; ctx.drawImage(hudBar(th), 0, Y);
  // minimap
  drawMinimap();
  txt(G.region.name, MM.x + MM.w / 2, Y + 9, th.trim, 'c');
  // command card
  const card = commandCard(); HUD.tip = null;
  for (let s = 0; s < 14; s++) {
    const cx = 150 + (s % 7) * 36 + 1, cy = Y + 12 + Math.floor(s / 7) * 37; const b = card.find(q => q.slot === s);
    if (!b) { fr(cx, cy, 34, 34, shade(th.base, 0.45)); sr(cx, cy, 34, 34, shade(th.dark, 1.2)); continue; }
    const clicked = uiButton(cx, cy, 34, 34, '', th, { icon: b.icon, id: 'cmd' + s, iconScale: b.icon.width < 20 ? 2 : 1 });
    if (b.disabled) { ctx.globalAlpha = 0.55; fr(cx + 1, cy + 1, 32, 32, '#000'); ctx.globalAlpha = 1; }
    if (b.key && b.key.length === 1) txt(b.key, cx + 3, cy + 2, '#ffe890');
    if (b.count) { fr(cx + 22, cy + 23, 11, 10, '#000'); txt(b.count, cx + 28, cy + 25, '#ffffff', 'c'); }
    if (MOUSE.x >= cx && MOUSE.x < cx + 34 && MOUSE.y >= cy && MOUSE.y < cy + 34) HUD.tip = { b, x: cx, y: cy };
    if (clicked) { if (b.disabled) { msg(b.req || 'NOT ENOUGH GOLD', '#ff9060'); sfx('error', 0.5, 0.3); } else b.fn(); }
  }
  // selection panel
  drawSelPanel(th);
  // tooltip
  if (HUD.tip) {
    const { b, x } = HUD.tip; const lines = []; b.lines.forEach(l => wrapTxt(l, 200).forEach(q => lines.push(q)));
    const w = 214, h = 20 + lines.length * 9 + (b.req ? 10 : 0); const tx0 = clamp(x - 90, 4, VW - w - 4), ty0 = Y - h - 4;
    uiPanel(tx0, ty0, w, h, th); txt(b.title, tx0 + 7, ty0 + 6, th.glow || th.trim);
    if (b.cost != null) { txt(b.cost, tx0 + w - 8, ty0 + 6, P.gold >= b.cost ? '#f0d070' : '#ff6050', 'r'); fr(tx0 + w - 16 - tw(String(b.cost)), ty0 + 6, 6, 6, '#e8b830'); }
    lines.forEach((l, i) => txt(l, tx0 + 7, ty0 + 17 + i * 9, '#d8d0c0'));
    if (b.req) txt(b.req, tx0 + 7, ty0 + 17 + lines.length * 9, '#ff7050');
  }
}
function drawSelPanel(th) {
  const X = 416, Y = VIEW_H + 11, P = G.players[G.human];
  const sel = G.sel.filter(alive);
  if (!sel.length) { txt('NOTHING SELECTED', X + 108, Y + 30, shade(th.text, 0.6), 'c'); txt('DRAG TO SELECT YOUR TROOPS', X + 108, Y + 44, shade(th.text, 0.45), 'c'); txt('RIGHT CLICK TO GIVE ORDERS', X + 108, Y + 54, shade(th.text, 0.45), 'c'); return; }
  if (sel.length === 1) {
    const e = sel[0];
    fr(X, Y, 44, 44, th.dark); fr(X + 1, Y + 1, 42, 42, shade(th.base, 0.75));
    for (let i = 0; i < 42; i += 2) { ctx.globalAlpha = 0.08; fr(X + 1, Y + 1 + i, 42, 1, '#ffffff'); } ctx.globalAlpha = 1;
    let name = '', sub = '', ic = null;
    if (e.k === 'u') { ic = unitIcon(e.def, e.col); name = e.def.name; sub = FACTIONS[e.def.f].short + ' ' + ROLE_NAME[e.def.role]; }
    else if (e.k === 'b') { ic = bldIcon(e.fk, e.type, e.col); name = bname(e.fk, e.type); sub = FACTIONS[e.fk].short; }
    else { ic = mineSprite(G.region.id, e.gold <= 0).c; name = 'GOLD MINE'; sub = 'NEUTRAL'; }
    const s = Math.min(40 / ic.width, 40 / ic.height, 2); const iw = Math.round(ic.width * s), ih = Math.round(ic.height * s);
    ctx.drawImage(ic, X + Math.round((44 - iw) / 2), Y + Math.round((44 - ih) / 2), iw, ih);
    if (e.k === 'u' && e.nick) { txt('"' + e.nick + '"', X + 50, Y + 1, '#ffe890'); name = e.def.name; }
    const nl = wrapTxt(name, e.k === 'u' && e.owner === G.human ? 128 : 168); nl.slice(0, e.nick ? 1 : 2).forEach((l, i) => txt(l, X + 50, Y + 1 + (i + (e.nick ? 1 : 0)) * 9, e.nick ? shade(th.text, 0.8) : (th.glow || th.trim)));
    if (e.k === 'u' && e.owner === G.human && uiButton(X + 178, Y, 38, 10, 'NAME', th, { id: 'ren' })) startRename(e);
    txt(sub, X + 50, Y + 1 + Math.min(2, nl.length) * 9, shade(th.text, 0.75));
    if (e.k === 'm') { txt('GOLD LEFT: ' + Math.max(0, Math.floor(e.gold)), X + 50, Y + 24, '#f0d070'); hpBar(X + 130, Y + 36, 150, e.gold / e.max, '#e8b830'); return; }
    hpBar(X + 22, Y + 48, 44, e.hp / e.maxhp); txt(Math.ceil(e.hp) + '/' + Math.ceil(e.maxhp), X + 22, Y + 53, '#c8c8c8', 'c');
    if (e.k === 'u') {
      const d = e.def, up = G.players[e.owner].up; const dm = Math.round(d.dmg * (up.blades ? 1.2 : 1) * (1 + 0.15 * e.rank)), ar = d.arm + (up.armour ? 2 : 0) + e.rank;
      txt('DMG ' + dm + '   ARM ' + ar, X + 50, Y + 23, '#d8d0c0'); txt((d.rng ? 'RANGE ' + d.rng : 'MELEE') + '   SPD ' + d.spd.toFixed(1), X + 50, Y + 32, '#d8d0c0');
      const xn = e.rank < 3 ? UNIT_XP[e.rank] : null, xp0 = e.rank ? UNIT_XP[e.rank - 1] : 0, xv = e.xp || 0;
      txt(e.rank ? ['', 'VETERAN', 'ELITE', 'HEROIC'][e.rank] : 'XP', X + 50, Y + 41, e.rank ? '#ffd040' : '#a8a098');
      fr(X + 96, Y + 42, 52, 5, '#000'); fr(X + 97, Y + 43, Math.round(50 * (xn ? clamp((xv - xp0) / (xn - xp0), 0, 1) : 1)), 3, '#e0b040'); txt(Math.floor(xv) + (xn ? '/' + xn : ''), X + 152, Y + 41, '#a8a098');
      if (e.carry) txt('CARRYING ' + Math.round(e.carry) + ' GOLD', X + 50, Y + 50, '#f0d070');
      if (e.buffT > 0) txt('INSPIRED', X + 160, Y + 41, '#90ff90'); if (e.fearT > 0) txt('AFRAID', X + 160, Y + 50, '#ff9090');
    } else if (e.k === 'b') {
      if (e.sellT != null) { txt('DISMANTLING  +' + e.sellVal + ' GOLD', X + 50, Y + 24, '#ffe060'); }
      else if (e.built < 1) { txt('UNDER CONSTRUCTION ' + Math.floor(e.built * 100) + '%', X + 50, Y + 24, '#90c0ff'); }
      else if (e.B.nt) { const hd = e.B.nt === 'post' ? (e.owner >= 0 ? G.players[e.owner] : null) : (e.hold >= 0 ? G.players[e.hold] : null);
        txt(e.owner === -1 ? 'OCCUPIED BY THE WILD' : hd ? 'HELD BY ' + (hd.id === G.human ? 'YOU' : hd.F.short + ' (' + hd.cname + ')') : 'UNCLAIMED', X + 50, Y + 22, hd ? shade(hd.col, 1.3) : '#d8d0c0');
        wrapTxt(e.B.desc.toUpperCase(), 168).slice(0, 2).forEach((l, i) => txt(l, X + 50, Y + 31 + i * 9, shade(th.text, 0.7)));
        txt(e.B.nt === 'post' ? (e.owner === -1 ? 'BATTER IT TO DRIVE THEM OUT' : 'INSIDE: ' + (e.gar || []).length + '/' + e.B.garr) : e.contest ? 'CONTESTED!' : e.cv > 0 && e.cv < 1 ? 'CAPTURING ' + Math.floor(e.cv * 100) + '%' : e.hold >= 0 ? 'KEEP TROOPS NEAR TO HOLD IT' : 'STAND BESIDE IT TO CAPTURE IT', X + 50, Y + 50, e.contest ? '#ff9060' : shade(th.text, 0.55));
      }
      else if (e.owner === G.human) {
        if (e.B.garr && e.gar && e.gar.length) txt('GARRISON ' + e.gar.length + '/' + e.B.garr, X + 216, Y + 50, '#a0d0ff', 'r');
        if (e.queue.length) {
          e.queue.forEach((q, i) => { const qx = X + 50 + i * 26, qy = Y + 30; fr(qx, qy, 24, 24, th.dark); fr(qx + 1, qy + 1, 22, 22, shade(th.base, 0.8)); const ic2 = q.kind === 'unit' ? unitIcon(UDEF[q.id], e.col) : iconSprite(q.id); const s2 = Math.min(20 / ic2.width, 20 / ic2.height, 1); ctx.drawImage(ic2, qx + Math.round((24 - ic2.width * s2) / 2), qy + Math.round((24 - ic2.height * s2) / 2), Math.round(ic2.width * s2), Math.round(ic2.height * s2));
            if (i === 0) { const tot = q.kind === 'unit' ? UDEF[q.id].time : UPGRADES[q.id].time; ctx.globalAlpha = 0.5; fr(qx + 1, qy + 1 + Math.round(22 * q.t / tot), 22, 22 - Math.round(22 * q.t / tot), '#000'); ctx.globalAlpha = 1; if (q.blocked) txt('POP', qx + 12, qy + 8, '#ff6050', 'c'); }
            if (MOUSE.lr && MOUSE.x >= qx && MOUSE.x < qx + 24 && MOUSE.y >= qy && MOUSE.y < qy + 24) { issue({ t: 'cq', g: e.id, i }); sfx('click', 0.5); }
          });
          txt('TRAINING - CLICK AN ICON TO CANCEL', X + 50, Y + 21, shade(th.text, 0.7));
        } else txt(e.B.trains ? 'IDLE - SELECT A UNIT TO TRAIN' : (e.B.pop ? '+' + e.B.pop + ' POPULATION' : e.B.drop ? 'GOLD DROP-OFF POINT' : e.B.income ? '+' + FACTIONS[e.fk].tradeRate + ' GOLD PER SECOND' : e.B.tier ? 'TIER ' + e.B.tier + ' UNLOCKED' : e.B.atk ? 'DEFENSIVE TOWER' : ''), X + 50, Y + 24, shade(th.text, 0.7));
        if (e.B.trains && !e.queue.length) txt('RIGHT CLICK: SET RALLY POINT', X + 50, Y + 34, shade(th.text, 0.5));
      }
    }
    return;
  }
  // multi
  const cols = 9; sel.slice(0, 27).forEach((e, i) => {
    const x = X + (i % cols) * 24, y = Y + Math.floor(i / cols) * 25; fr(x, y, 22, 22, th.dark); fr(x + 1, y + 1, 20, 20, shade(th.base, 0.8));
    const ic = e.k === 'u' ? unitIcon(e.def, e.col) : bldIcon(e.fk, e.type, e.col); const s = Math.min(18 / ic.width, 18 / ic.height, 1);
    ctx.drawImage(ic, x + Math.round((22 - ic.width * s) / 2), y + Math.round((20 - ic.height * s) / 2), Math.round(ic.width * s), Math.round(ic.height * s));
    const f = e.hp / e.maxhp; fr(x + 2, y + 19, 18, 2, '#300'); fr(x + 2, y + 19, Math.round(18 * f), 2, f > 0.6 ? '#40d040' : f > 0.3 ? '#e0c030' : '#e03020');
    if (MOUSE.lr && MOUSE.x >= x && MOUSE.x < x + 22 && MOUSE.y >= y && MOUSE.y < y + 22) { if (KEYS.Shift) G.sel = G.sel.filter(q => q !== e); else G.sel = [e]; sfx('select', 0.5); }
  });
  if (sel.length > 27) txt('+' + (sel.length - 27), X + 216, Y + 70, '#c8c8c8', 'r');
}
let MMOV = null, MMT = 0, MMFOG = null;
function mmS() { return 128 / (G.w + G.h); }
function mmPt(x, y) { const s = mmS(); return [MM.x + (x - y + G.h) * s, MM.y + (x + y) * s / 2]; }
function isoBlit(x, src, w, h, s) { x.save(); x.imageSmoothingEnabled = false; x.setTransform(s, s / 2, -s, s / 2, h * s, 0); x.drawImage(src, 0, 0); x.restore(); }
function drawMinimap() {
  if (!MMOV) MMOV = mkC(128, 64);
  MMT -= 1; const s = mmS();
  if (MMT <= 0) {
    MMT = 8; const x = gctx(MMOV); x.clearRect(0, 0, 128, 64);
    x.drawImage(G.ter.mm, 0, 0);
    if (!G.cfg.reveal) {
      if (!MMFOG || MMFOG.width !== G.w || MMFOG.height !== G.h) MMFOG = mkC(G.w, G.h);
      const fx = MMFOG.getContext('2d'), id = fx.createImageData(G.w, G.h), d = new Uint32Array(id.data.buffer);
      for (let i = 0; i < d.length; i++) d[i] = G.vis[i] ? 0 : G.exp[i] ? 0x80000000 : 0xff000000;
      fx.putImageData(id, 0, 0); isoBlit(x, MMFOG, G.w, G.h, s);
    }
    const P = (tx, ty) => [(tx - ty + G.h) * s, (tx + ty) * s / 2];
    for (const m of G.minesL) { if (!G.exp[(m.ty + 1) * G.w + m.tx + 1]) continue; const [px, py] = P(m.tx + 1, m.ty + 1); x.fillStyle = m.gold > 0 ? '#ffe040' : '#806a30'; x.fillRect(Math.round(px) - 1, Math.round(py) - 1, 3, 2); }
    for (const b of G.blds) { if (!alive(b)) continue; if (!isAlly(b.owner, G.human) && (!b.seen || hiddenFrom(b, G.human))) continue; const [px, py] = P(b.tx + b.n / 2, b.ty + b.n / 2); const r = Math.max(2, Math.round(b.n * s)); x.fillStyle = '#000'; x.fillRect(Math.round(px - r) - 1, Math.round(py - r / 2) - 1, r * 2 + 2, r + 2); x.fillStyle = b.col; x.fillRect(Math.round(px - r), Math.round(py - r / 2), r * 2, r); }
    for (const u of G.units) { if (!alive(u) || u.hidden) continue; if (!isAlly(u.owner, G.human) && !visibleTo(u)) continue; const [px, py] = P(u.x, u.y); x.fillStyle = G.players[u.owner].col; x.fillRect(Math.round(px) - 1, Math.round(py), 2, 1); }
  }
  ctx.drawImage(MMOV, MM.x, MM.y);
  const c0 = mmPt(0, 0), c1 = mmPt(G.w, 0), c2 = mmPt(G.w, G.h), c3 = mmPt(0, G.h); ctx.globalAlpha = 0.5; ctx.strokeStyle = '#8a8070'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(c0[0], c0[1] + 0.5); ctx.lineTo(c1[0], c1[1]); ctx.lineTo(c2[0], c2[1] - 0.5); ctx.lineTo(c3[0], c3[1]); ctx.closePath(); ctx.stroke(); ctx.globalAlpha = 1;
  for (const p of G.pings) { const [px, py] = mmPt(p.x, p.y); const r = Math.round(4 + (p.t * 6) % 8); if (Math.floor(p.t * 4) % 2) sr(px - r, py - r / 2, r * 2, r, '#ff4030'); }
  const k = s / 16, cx = MM.x + Math.round(G.cam.x * k), cy = MM.y + Math.round(G.cam.y * k);
  ctx.save(); ctx.beginPath(); ctx.rect(MM.x, MM.y, MM.w, MM.h); ctx.clip(); sr(cx, cy, Math.max(3, Math.round(VW / ZOOM * k)), Math.max(2, Math.round(VIEW_H / ZOOM * k)), '#ffffff'); ctx.restore();
}

// ---------- renaming ----------
function startRename(u) { TEXTIN = { buf: u.nick || '', max: 14, title: 'NAME THIS ' + u.def.name, done: v => { issue({ t: 'nm', g: u.id, n: v }); if (v) msg('THEY WILL BE KNOWN AS ' + cleanName(v), '#ffe890'); } }; sfx('click', 0.5); }
function textKey(e) {
  const T0 = TEXTIN; if (!T0) return false;
  if (e.key === 'Enter') { TEXTIN = null; T0.done(T0.buf.trim()); }
  else if (e.key === 'Escape') TEXTIN = null;
  else if (e.key === 'Backspace') T0.buf = T0.buf.slice(0, -1);
  else if (e.key.length === 1 && T0.buf.length < T0.max && FONT_SRC[e.key.toUpperCase()] !== undefined) T0.buf += e.key.toUpperCase();
  return true;
}
function drawTextIn(th) {
  if (!TEXTIN) return; const w = 260, x = (VW - w) / 2, y = 110; uiPanel(x, y, w, 58, th, 'RENAME');
  txt(TEXTIN.title, x + w / 2, y + 12, shade(th.text, 0.8), 'c'); fr(x + 20, y + 24, w - 40, 14, '#000'); sr(x + 20, y + 24, w - 40, 14, th.trim);
  txt(TEXTIN.buf + (Math.floor(ST * 3) % 2 ? '_' : ''), x + 26, y + 28, '#ffffff'); txt('ENTER: SAVE   ESC: CANCEL   EMPTY: CLEAR NAME', x + w / 2, y + 44, '#8a8078', 'c');
}
// ---------- powers strip ----------
function drawPowers(P, th) {
  const list = TECH_ORDER.filter(k => P.tech[k] && TECH[k].power).map(k => TECH[k]); let x = 6; const y = VIEW_H - 34;
  for (const T0 of list) {
    const ready = powerReady(P, T0.power), left = Math.max(0, Math.ceil(P.pw[T0.power] - G.time));
    if (uiButton(x, y, 28, 28, '', th, { icon: iconSprite(T0.icon), id: 'pw' + T0.power, sel: HUD.power === T0.power })) {
      if (!ready) { msg(T0.name + ' READY IN ' + left + 'S', '#ff9060'); sfx('error', 0.4, 0.3); }
      else if (T0.target) { HUD.power = T0.power; HUD.place = null; HUD.amode = false; } else issue({ t: 'pw', k: T0.power });
      MOUSE.lr = false;
    }
    if (!ready) { ctx.globalAlpha = 0.6; fr(x + 1, y + 1, 26, 26, '#000'); ctx.globalAlpha = 1; txt(left, x + 14, y + 11, '#ffffff', 'c'); }
    else if (Math.floor(ST * 2) % 2) sr(x - 1, y - 1, 30, 30, '#ffe060');
    if (MOUSE.x >= x && MOUSE.x < x + 28 && MOUSE.y >= y && MOUSE.y < y + 28) { uiPanel(x, y - 34, 220, 30, th); txt(T0.name + (ready ? '  - READY' : '  - ' + left + 'S'), x + 6, y - 29, th.glow || th.trim); txt(wrapTxt(T0.desc.replace('POWER: ', ''), 206)[0], x + 6, y - 19, '#d8d0c0'); }
    x += 32;
  }
}
// ---------- tech tree ----------
function drawTechTree(P, th) {
  const x = 16, y = 18, w = 608, h = VIEW_H - 22; ctx.globalAlpha = 0.6; fr(0, 14, VW, VIEW_H - 14, '#000'); ctx.globalAlpha = 1;
  uiPanel(x, y, w, h, th, 'TECH TREE');
  const nx = P.lvl < CMD_XP.length ? CMD_XP[P.lvl] : null, px = CMD_XP[P.lvl - 1];
  txt('RANK ' + P.lvl + ': ' + rankName(P), x + 14, y + 11, th.glow || th.trim);
  fr(x + 14, y + 21, 200, 6, '#000'); fr(x + 15, y + 22, Math.round(198 * (nx ? clamp((P.xp - px) / (nx - px), 0, 1) : 1)), 4, '#e0b040');
  txt(nx ? 'XP ' + Math.floor(P.xp) + ' / ' + nx + '   NEXT: ' + CMD_RANKS[P.F.side === 'evil' ? 'evil' : 'good'][P.lvl] : 'XP ' + Math.floor(P.xp) + '   HIGHEST RANK', x + 222, y + 21, '#c8c0b0');
  txt('POINTS TO SPEND: ' + P.pts, x + w - 14, y + 11, P.pts ? '#ffe060' : '#a8a098', 'r');
  const cw = 188, cx0 = x + 14; let hover = null;
  TECH_BRANCHES.forEach((B, bi) => {
    const cx = cx0 + bi * (cw + 10); fr(cx, y + 34, cw, 11, shade(B.col, 0.45)); txt(B.name, cx + cw / 2, y + 36, B.col, 'c');
    TECH_ORDER.filter(k => TECH[k].br === B.k).forEach((k, ti) => {
      const T0 = TECH[k], ny = y + 50 + ti * 40, owned = !!P.tech[k], av = techAvail(P, k);
      if (ti > 0) fr(cx + 15, ny - 4, 2, 4, owned ? B.col : '#3a3440');
      const col = owned ? shade(B.col, 0.55) : av ? shade(th.base, 1.5) : shade(th.base, 0.7);
      fr(cx, ny, cw, 36, th.dark); fr(cx + 1, ny + 1, cw - 2, 34, col); sr(cx, ny, cw, 36, owned ? B.col : av ? (Math.floor(ST * 3) % 2 ? '#ffe060' : th.trim) : shade(th.light, 0.6));
      ctx.drawImage(iconSprite(T0.icon), cx + 4, ny + 6); if (!owned && !av) { ctx.globalAlpha = 0.55; fr(cx + 4, ny + 6, 24, 24, '#000'); ctx.globalAlpha = 1; }
      txt(T0.name + (T0.power ? ' *' : ''), cx + 32, ny + 4, owned ? '#ffffff' : av ? '#ffe890' : '#8a8078');
      wrapTxt(T0.desc.replace('POWER: ', ''), cw - 36).slice(0, 2).forEach((l, i) => txt(l, cx + 32, ny + 13 + i * 8, owned ? '#e8e0d0' : '#a89c88', 'l', 1, null));
      const tag = owned ? 'LEARNED' : P.lvl < T0.tier ? 'NEEDS RANK ' + T0.tier : av ? 'CLICK TO LEARN' : P.pts <= 0 ? 'NO POINTS' : 'LEARN ABOVE FIRST';
      if (owned) { fr(cx + cw - 9, ny + 3, 6, 6, '#000'); fr(cx + cw - 8, ny + 4, 4, 4, '#ffe060'); } else if (av) { fr(cx + cw - 9, ny + 3, 6, 6, Math.floor(ST * 3) % 2 ? '#ffe060' : th.trim); }
      const hov = MOUSE.x >= cx && MOUSE.x < cx + cw && MOUSE.y >= ny && MOUSE.y < ny + 36; if (hov) hover = Object.assign({ tag }, T0);
      if (av && hov && MOUSE.lr) { issue({ t: 'tech', k }); sfx('click', 0.6); MOUSE.lr = false; }
    });
  });
  const foot = hover ? '[' + hover.tag + ']  ' + hover.name + ': ' + hover.desc : 'EARN XP BY DEFEATING ENEMIES, RAISING BUILDINGS AND RESEARCHING. EACH RANK GIVES 1 POINT.  * = POWER';
  wrapTxt(foot, w - 90).slice(0, 2).forEach((l, i) => txt(l, x + 14, y + h - 22 + i * 9, hover ? '#ffe890' : '#8a8078'));
  if (uiButton(x + w - 62, y + h - 20, 50, 13, 'CLOSE', th, { id: 'tclose' })) HUD.tech = false;
}

function drawPerf() {
  const f = Math.round(FPS), fc = f >= 50 ? '#90e070' : f >= 30 ? '#f0d060' : '#ff7050';
  let s = f + ' FPS', pc = null; const pg = mpPing(); if (pg != null) { s += '   PING ' + pg + 'MS'; pc = pg < 120 ? '#90e070' : pg < 250 ? '#f0d060' : '#ff7050'; }
  const w = s.length * 6 + 6; ctx.globalAlpha = 0.55; fr(VW - w - 2, 14, w, 10, '#000'); ctx.globalAlpha = 1;
  txt(f + ' FPS', VW - w + 1, 16, fc); if (pc) txt('PING ' + pg + 'MS', VW - 4, 16, pc, 'r');
}

// ---------- large map (TAB) ----------
let BMT = 0, BMOV = null;
function bigMapRect() { const s = Math.min((VW - 40) / (G.w + G.h), (VH - 64) * 2 / (G.w + G.h)); const W = Math.round((G.w + G.h) * s), Hh = Math.round(W / 2); return { s, x: Math.round(VW / 2 - W / 2), y: Math.round(26 + (VH - 64 - Hh) / 2), w: W, h: Hh }; }
function bmWorld(R, mx, my) { const a = (mx - R.x) / R.s - G.h, b = (my - R.y) * 2 / R.s; return [(a + b) / 2, (b - a) / 2]; }
function bigMapInput(own) {
  const R = bigMapRect(), inside = MOUSE.x >= R.x && MOUSE.x < R.x + R.w && MOUSE.y >= R.y && MOUSE.y < R.y + R.h;
  if (MOUSE.lp) { if (inside) { const [tx, ty] = bmWorld(R, MOUSE.x, MOUSE.y); centerCam(tx, ty); sfx('click', 0.4); } HUD.bigmap = false; MOUSE.lp = false; }
  if (MOUSE.rp && inside) { const [tx, ty] = bmWorld(R, MOUSE.x, MOUSE.y); const us = own.filter(e => e.k === 'u'); if (us.length && tx >= 0 && ty >= 0 && tx < G.w && ty < G.h) { issue({ t: 'mv', u: ids(us), x: tx, y: ty, a: HUD.amode ? 1 : 0, q: KEYS.Shift ? 1 : 0 }); sfx('order', 0.6); G.marks.push({ x: tx, y: ty, t: 0.8, col: '#60ff60' }); voiceSel(us, 'mv'); } MOUSE.rp = false; }
}
function drawBigMap() {
  const R = bigMapRect(), P = G.players[G.human], th = P.F.theme, s = R.s;
  ctx.globalAlpha = 0.7; fr(0, 0, VW, VH, '#000'); ctx.globalAlpha = 1;
  uiPanel(R.x - 10, R.y - 18, R.w + 20, R.h + 46, th, 'MAP OF ' + G.region.name);
  if (!G.ter.big || G.ter.big.width !== R.w) { const c = mkC(R.w, R.h), x = c.getContext('2d'); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high'; x.drawImage(G.ter.c, 0, G.ter.MT, G.ter.WW, G.ter.HH - 16, 0, 0, R.w, R.h); G.ter.big = c; }
  ctx.drawImage(G.ter.big, R.x, R.y);
  if (!BMOV || BMOV.width !== R.w) BMOV = mkC(R.w, R.h);
  if (--BMT <= 0) {
    BMT = 10; const x = gctx(BMOV); x.clearRect(0, 0, R.w, R.h);
    const Pt = (tx, ty) => [(tx - ty + G.h) * s, (tx + ty) * s / 2];
    x.fillStyle = '#1e3a18'; for (let ty = 0; ty < G.h; ty += 1) for (let tx = 0; tx < G.w; tx += 1) { const i = ty * G.w + tx; if (G.M.dec[i] >= 0 && TREE_SET[G.M.dec[i]] && (G.cfg.reveal || G.exp[i])) { const [px, py] = Pt(tx + 0.5, ty + 0.5); x.fillRect(Math.round(px) - 1, Math.round(py) - 1, 2, 2); } }
    if (!G.cfg.reveal && MMFOG) { x.save(); x.globalAlpha = 0.84; x.imageSmoothingEnabled = false; x.setTransform(s, s / 2, -s, s / 2, G.h * s, 0); x.drawImage(MMFOG, 0, 0); x.restore(); }
    for (const m of G.minesL) { if (!G.cfg.reveal && !G.exp[(m.ty + 1) * G.w + m.tx + 1]) continue; const [px, py] = Pt(m.tx + 1, m.ty + 1); x.fillStyle = '#000'; x.fillRect(Math.round(px) - 3, Math.round(py) - 2, 6, 4); x.fillStyle = m.gold > 0 ? '#ffe040' : '#806a30'; x.fillRect(Math.round(px) - 2, Math.round(py) - 1, 4, 2); }
    for (const b of G.blds) { if (!alive(b)) continue; if (!isAlly(b.owner, G.human) && (!b.seen || hiddenFrom(b, G.human))) continue; const [px, py] = Pt(b.tx + b.n / 2, b.ty + b.n / 2); const r = Math.max(2, Math.round(b.n * s * 0.5)); x.fillStyle = '#000'; x.fillRect(Math.round(px) - r - 1, Math.round(py) - r / 2 - 1, r * 2 + 2, r + 2); x.fillStyle = b.col; x.fillRect(Math.round(px) - r, Math.round(py) - r / 2, r * 2, r); if (b.B.hall) { x.fillStyle = '#fff'; x.fillRect(Math.round(px) - 1, Math.round(py) - 1, 2, 2); } }
    for (const u of G.units) { if (!alive(u) || u.hidden) continue; if (!isAlly(u.owner, G.human) && !visibleTo(u)) continue; const [px, py] = Pt(u.x, u.y); const big = u.def.role === 'hero' || u.def.role === 'titan'; x.fillStyle = '#000'; x.fillRect(Math.round(px) - (big ? 2 : 1), Math.round(py) - (big ? 2 : 1), big ? 5 : 3, big ? 4 : 3); x.fillStyle = big ? '#ffffff' : G.players[u.owner].col; x.fillRect(Math.round(px) - (big ? 1 : 0), Math.round(py) - (big ? 1 : 0), big ? 3 : 1, big ? 2 : 1); if (big) { x.fillStyle = G.players[u.owner].col; x.fillRect(Math.round(px), Math.round(py) - 1, 1, 1); } }
  }
  ctx.drawImage(BMOV, R.x, R.y);
  const Ps = (tx, ty) => [R.x + (tx - ty + G.h) * s, R.y + (tx + ty) * s / 2];
  for (const p of G.pings) { const [px, py] = Ps(p.x, p.y); const r = Math.round(6 + (p.t * 8) % 12); if (Math.floor(p.t * 4) % 2) sr(px - r, py - r / 2, r * 2, r, '#ff4030'); }
  for (const m of G.marks) { const [px, py] = Ps(m.x, m.y); sr(px - 2, py - 1, 4, 3, m.col); }
  const k = s / 16, z = ZOOM; sr(R.x + Math.round(G.cam.x * k), R.y + Math.round(G.cam.y * k), Math.max(3, Math.round(VW / z * k)), Math.max(2, Math.round(VIEW_H / z * k)), '#ffffff');
  // legend
  let lx = R.x; const ly = R.y + R.h + 6;
  for (const Q of G.players) { const lab = Q.F.short + (Q.id === G.human ? ' (YOU)' : '') + (Q.alive ? '' : ' - FALLEN'); fr(lx, ly + 1, 6, 6, '#000'); fr(lx + 1, ly + 2, 4, 4, Q.col); txt(lab, lx + 9, ly, Q.alive ? '#e0d8c8' : '#7a7068'); lx += lab.length * 6 + 20; }
  txt('LEFT CLICK: GO THERE   RIGHT CLICK: SEND SELECTED   TAB: CLOSE', R.x + R.w, ly, '#9a9080', 'r');
  if (MOUSE.x >= R.x && MOUSE.x < R.x + R.w && MOUSE.y >= R.y && MOUSE.y < R.y + R.h) { sr(MOUSE.x - 3, MOUSE.y - 2, 7, 5, '#ffffff'); }
}
function cycleSubgroup(own) {
  const units = own.filter(e => e.k === 'u'); if (!units.length) return;
  if (!HUD.cyc || !HUD.cyc.base.length || !units.every(u => HUD.cyc.base.includes(u))) HUD.cyc = { base: units.slice(), i: -1 };
  const C = HUD.cyc, types = [...new Set(C.base.filter(alive).map(u => u.def.id))]; if (types.length < 2) { msg('ONLY ONE KIND OF UNIT SELECTED', '#c8c8c8'); return; }
  C.i = C.i + 1 >= types.length ? -1 : C.i + 1;
  const pick = C.i < 0 ? C.base.filter(alive) : C.base.filter(u => alive(u) && u.def.id === types[C.i]); G.sel = pick; sfx('select', 0.4);
  msg(C.i < 0 ? 'WHOLE GROUP (' + pick.length + ')' : pick[0].def.name + ' (' + pick.length + ')', '#c8e0ff');
}

function setZoom(dir, abs) {
  if (!G) return; const cx = G.cam.x + VW / ZOOM / 2, cy = G.cam.y + VIEW_H / ZOOM / 2;
  const i = ZOOMS.indexOf(ZOOM), ni = clamp((i < 0 ? 2 : i) + dir, 0, ZOOMS.length - 1); if (!abs && dir && ZOOMS[ni] === ZOOM) return;
  ZOOM = abs || ZOOMS[ni]; G.cam.x = cx - VW / ZOOM / 2; G.cam.y = cy - VIEW_H / ZOOM / 2; clampCam();
  HUD.zoomMsgT = 1.2;
}
