// ===================== MENUS & SCREENS =====================
let SCREEN = 'splash', ST = 0;
const OPTS = Object.assign({ music: 6, sfx: 7, voice: 8, subs: true, fps: true, scroll: 1, scan: true }, store.get('opts', {}));
function saveOpts() { store.set('opts', OPTS); AU.musicVol = OPTS.music / 10 * 0.9; AU.sfxVol = OPTS.sfx / 10; setVolumes(); const s = document.getElementById('scan'); if (s) s.style.display = OPTS.scan ? 'block' : 'none'; }
const LOBBY = {
  slots: [{ type: 'human', faction: 'gondor', team: 0, color: 0 }, { type: 'ai', diff: 'normal', faction: 'mordor', team: 0, color: 1 }, { type: 'closed', diff: 'normal', faction: 'rohan', team: 0, color: 2 }, { type: 'closed', diff: 'normal', faction: 'goblins', team: 0, color: 3 }],
  region: 'rohan', gold: 600, reveal: false, speed: 1, weather: true
};
Object.assign(LOBBY, store.get('lobby', {}));
const PROG = Object.assign({ free: 1, shadow: 1, diff: 'normal' }, store.get('prog', {}));
let CAMP = { key: 'free', idx: 0 };

// ---------- title background ----------
let TITLE_BG = null, TITLE_LOGO = null, TITLE_SUB = null;
function titleBG() {
  if (TITLE_BG) return TITLE_BG;
  const pb = new PB(VW, VH);
  for (let y = 0; y < VH; y++) for (let x = 0; x < VW; x++) {
    const t = y / VH; const bands = ['#0a0814', '#120c22', '#1e1030', '#30142e', '#4a1a26', '#6a2418', '#8a3414'];
    const f = t * (bands.length - 1) + ((x + y) % 2 ? 0.25 : -0.25) * ((t * 7) % 1 > 0.6 ? 1 : 0); pb.d[y * VW + x] = C(bands[clamp(Math.floor(f), 0, bands.length - 1)]);
  }
  for (let i = 0; i < 160; i++) { const x = hash2(i, 1, 3) * VW, y = hash2(i, 2, 3) * VH * 0.5; pb.set(x, y, hash2(i, 3, 3) < 0.2 ? '#ffffff' : '#8a8aa8'); }
  // moon
  pb.circle(64, 46, 16, (x, y, dx, dy) => (dx + 0.3) ** 2 + (dy - 0.1) ** 2 < 0.5 ? '#e8e4d0' : '#c8c4b0'); pb.circle(58, 42, 3, '#b8b4a0'); pb.circle(70, 52, 2, '#b8b4a0');
  const ridge = (base, amp, fq, col, colTop, seed, snow) => { for (let x = 0; x < VW; x++) { const h = base - fbm(x * fq, seed, seed, 4) * amp; for (let y = Math.floor(h); y < VH; y++) { const top = y - h < 2; pb.set(x, y, snow && y - h < 4 + hash2(x, 0, seed) * 3 && h < base - amp * 0.55 ? '#c8c8d8' : top ? colTop : col); } } };
  ridge(240, 150, 0.012, '#1a1424', '#2a2034', 3, true);
  // volcano
  pb.poly([[430, 240], [500, 128], [520, 126], [600, 240]], (x, y) => y < 140 ? '#5a1a10' : '#1e1018'); pb.rect(500, 124, 20, 4, '#ff7020'); pb.rect(504, 122, 12, 2, '#ffd060');
  ridge(285, 90, 0.02, '#120e18', '#221a28', 7, false);
  ridge(330, 60, 0.03, '#08060a', '#140e14', 11, false);
  // fortress silhouette
  const fx = 70; pb.rect(fx, 230, 70, 100, '#08060a'); for (let i = 0; i < 6; i++) pb.rect(fx + 2 + i * 12, 224, 6, 6, '#08060a'); pb.rect(fx + 24, 180, 22, 60, '#08060a'); pb.poly([[fx + 22, 182], [fx + 35, 150], [fx + 48, 182]], '#08060a'); pb.rect(fx + 34, 140, 1, 12, '#08060a');
  for (let i = 0; i < 7; i++) pb.rect(fx + 8 + (i % 4) * 14, 245 + Math.floor(i / 4) * 18, 2, 3, '#ffb040');
  TITLE_BG = pb.canvas();
  TITLE_LOGO = metalText('SHADOW & FLAME', 5, '#fff8d8', '#e0b048', '#6a3a10');
  TITLE_SUB = metalText('WAR IN THE THIRD AGE', 2, '#e8e8f0', '#a8a8b8', '#4a4a58');
  return TITLE_BG;
}
let EMBERS = [];
function drawTitleBG(dt) {
  ctx.drawImage(titleBG(), 0, 0);
  const g = 0.5 + 0.5 * Math.sin(ST * 1.7); const rg = ctx.createRadialGradient(510, 124, 2, 510, 124, 60 + g * 10); rg.addColorStop(0, 'rgba(255,140,40,0.55)'); rg.addColorStop(0.4, 'rgba(255,70,10,0.18)'); rg.addColorStop(1, 'rgba(255,40,0,0)'); ctx.fillStyle = rg; ctx.fillRect(430, 50, 160, 150);
  while (EMBERS.length < 60) EMBERS.push({ x: 440 + Math.random() * 160, y: 240 + Math.random() * 120, v: 10 + Math.random() * 25, p: Math.random() * 6 });
  for (const e of EMBERS) { e.y -= e.v * dt; e.x += Math.sin(ST * 2 + e.p) * 8 * dt - 6 * dt; if (e.y < 40) { e.y = 250 + Math.random() * 100; e.x = 440 + Math.random() * 160; } fr(e.x, e.y, 1, 1, e.y < 120 ? '#ff6020' : '#ffc040'); }
  // fog band
  ctx.globalAlpha = 0.12; for (let i = 0; i < 4; i++) { const x = ((ST * (8 + i * 4) + i * 200) % (VW + 300)) - 300; fr(x, 270 + i * 12, 300, 10, '#a8a0c0'); } ctx.globalAlpha = 1;
}
function screenSplash(dt) {
  drawTitleBG(dt);
  ctx.drawImage(TITLE_LOGO, Math.round((VW - TITLE_LOGO.width) / 2), 70);
  ctx.drawImage(TITLE_SUB, Math.round((VW - TITLE_SUB.width) / 2), 116);
  if (Math.floor(ST * 2) % 2 === 0) txt('CLICK OR PRESS ANY KEY TO BEGIN', VW / 2, 250, '#f0e2b8', 'c', 1);
  txt('AN ORIGINAL FAN-MADE STRATEGY GAME', VW / 2, 340, '#8a8098', 'c');
  if (MOUSE.lr || Object.keys(KP).length) { auInit(); saveOpts(); playSong('title'); SCREEN = 'title'; ST = 0; }
}
function screenTitle(dt) {
  if (AU.ctx) playSong('title');
  drawTitleBG(dt);
  const ly = 40 + Math.max(0, 30 - ST * 60); ctx.drawImage(TITLE_LOGO, Math.round((VW - TITLE_LOGO.width) / 2), Math.round(ly));
  ctx.drawImage(TITLE_SUB, Math.round((VW - TITLE_SUB.width) / 2), Math.round(ly + 46));
  const bx = 230, bw = 180; const SV = TITLE_SAVE === undefined ? (TITLE_SAVE = savedInfo()) : TITLE_SAVE; let by = SV ? 130 : 140;
  const items = (SV ? [['RESUME: ' + FACTIONS[SV.info.f].short + '  ' + Math.floor(SV.info.time / 60) + 'M', () => { resumeGame(); TITLE_SAVE = undefined; }]] : []).concat([['CAMPAIGN', () => { SCREEN = 'campaign'; }], ['SKIRMISH', () => { SCREEN = 'skirmish'; }], ['MULTIPLAYER', () => { SCREEN = 'mp'; mpInit(); }], ['FIELD MANUAL', () => { SCREEN = 'manual'; }], [NEWS_SEEN() ? "WHAT'S NEW" : "WHAT'S NEW  *NEW*", () => { SCREEN = 'news'; NEWS.y = 0; store.set('newsSeen', NEWS_LOG[0].v); }], ['OPTIONS', () => { SCREEN = 'options'; OPTBACK = 'title'; }]]);
  const gap = SV ? 24 : 26; uiPanel(bx - 14, by - 12, bw + 28, items.length * gap + 18, MTH);
  for (const [l, fn] of items) { if (uiButton(bx, by, bw, gap - 4, l, MTH, { sc: 1, col: l.includes('*NEW*') || l.startsWith('RESUME') ? '#ffe060' : undefined })) { fn(); ST = 0; } by += gap; }
  // faction parade
  FACTION_KEYS.forEach((fk, i) => { const x = 128 + i * 48, y = 312 + Math.round(Math.sin(ST * 2 + i) * 2); ctx.drawImage(emblem(fk), x, y); });
  txt('V2.4  -  ORIGINAL FAN GAME. NOT AFFILIATED WITH ANY STUDIO OR ESTATE.', VW / 2, 348, '#6a6078', 'c');
}
let OPTBACK = 'title';
function screenOptions(dt, overlay) {
  if (!overlay) drawTitleBG(dt);
  const x = 170, y = 28, w = 300, h = 304; uiPanel(x, y, w, h, MTH, 'OPTIONS');
  const row = (i, label, val, dec, inc) => { const yy = y + 24 + i * 28; txt(label, x + 16, yy + 6, MTH.text); if (uiButton(x + 170, yy, 20, 18, '<', MTH, { id: label + '<' })) dec(); txt(val, x + 225, yy + 6, '#ffffff', 'c'); if (uiButton(x + 262, yy, 20, 18, '>', MTH, { id: label + '>' })) inc(); };
  row(0, 'MUSIC VOLUME', OPTS.music, () => { OPTS.music = Math.max(0, OPTS.music - 1); saveOpts(); }, () => { OPTS.music = Math.min(10, OPTS.music + 1); saveOpts(); });
  row(1, 'EFFECTS VOLUME', OPTS.sfx, () => { OPTS.sfx = Math.max(0, OPTS.sfx - 1); saveOpts(); sfx('ready'); }, () => { OPTS.sfx = Math.min(10, OPTS.sfx + 1); saveOpts(); sfx('ready'); });
  row(2, 'VOICE VOLUME', OPTS.voice ? OPTS.voice : 'OFF', () => { OPTS.voice = Math.max(0, OPTS.voice - 1); saveOpts(); voiceTest(); }, () => { OPTS.voice = Math.min(10, OPTS.voice + 1); saveOpts(); voiceTest(); });
  row(3, 'SUBTITLES', OPTS.subs ? 'ON' : 'OFF', () => { OPTS.subs = !OPTS.subs; saveOpts(); }, () => { OPTS.subs = !OPTS.subs; saveOpts(); });
  row(4, 'FPS / PING', OPTS.fps ? 'ON' : 'OFF', () => { OPTS.fps = !OPTS.fps; saveOpts(); }, () => { OPTS.fps = !OPTS.fps; saveOpts(); });
  row(5, 'SCROLL SPEED', ['', 'SLOW', 'NORMAL', 'FAST', 'V.FAST'][Math.round(OPTS.scroll * 2)] || 'NORMAL', () => { OPTS.scroll = Math.max(0.5, OPTS.scroll - 0.5); saveOpts(); }, () => { OPTS.scroll = Math.min(2, OPTS.scroll + 0.5); saveOpts(); });
  row(6, 'CRT SCANLINES', OPTS.scan ? 'ON' : 'OFF', () => { OPTS.scan = !OPTS.scan; saveOpts(); }, () => { OPTS.scan = !OPTS.scan; saveOpts(); });
  row(7, 'FULLSCREEN', document.fullscreenElement ? 'ON' : 'OFF', toggleFS, toggleFS);
  if (uiButton(x + w / 2 - 50, y + h - 30, 100, 20, 'BACK', MTH) || (!overlay && KP.Escape)) { SCREEN = OPTBACK; if (overlay) HUD.opts = false; }
}
function toggleFS() { try { const p = document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen(); if (p && p.catch) p.catch(() => msgFS()); } catch (e) { msgFS(); } }
function msgFS() { if (G) msg('FULLSCREEN IS NOT AVAILABLE HERE', '#ff9060'); }
function screenManual(dt) {
  drawTitleBG(dt); ctx.globalAlpha = 0.6; fr(0, 0, VW, VH, '#000'); ctx.globalAlpha = 1;
  const x = 40, y = 10, w = 560, h = 342; uiPanel(x, y, w, h, MTH, 'FIELD MANUAL');
  const L = [
    ['THE GOAL', 'DESTROY EVERY ENEMY BUILDING AND CRAFTSMAN. KEEP YOUR OWN BASE ALIVE.'],
    ['ECONOMY', 'TRAIN WORKERS AT YOUR HALL AND RIGHT CLICK A MINE (ELVES: A TREE). EACH PEOPLE ALSO EARNS ITS OWN WAY: SLAVE MINES, INTEREST, SALVAGE, PLUNDER, RAIDS, TAXES. SEE THE LOBBY PANEL.'],
    ['BUILDING', 'SELECT A CRAFTSMAN, PICK A BUILDING ON THE COMMAND BAR, THEN LEFT CLICK THE GROUND. PRESS DELETE ON A BUILDING TO SELL IT FOR HALF ITS COST.'],
    ['ARMY', 'LEFT CLICK OR DRAG TO SELECT. RIGHT CLICK TO MOVE OR ATTACK. DOUBLE CLICK SELECTS ALL OF A KIND ON SCREEN.'],
    ['HOTKEYS', 'A ATTACK-MOVE   S STOP   X HOLD   R PATROL   V EVACUATE A GARRISON   SHIFT QUEUE ORDERS   TAB WAR MAP   F2 WHOLE ARMY   KEY LEFT OF 1: CYCLE TYPES   WHEEL/+/- ZOOM   H HOME   . IDLE CRAFTSMAN   SPACE LAST ALERT   CTRL+1-9 GROUPS   ESC MENU'],
    ['PEOPLES', 'EVERY FACTION HAS ITS OWN BUILDINGS, UNITS AND TRICKS: WALLS, TUNNELS, TRAPS, CAMOUFLAGE, CHARGES, SHIELD WALLS, HEALERS. UNIT ABILITIES SIT ON Q W E. BUILDING POWERS ON F.'],
    ['COUNTERS', 'SPEARS BEAT CAVALRY. CAVALRY BEATS ARCHERS. ARCHERS THIN INFANTRY. SIEGE CRUSHES BUILDINGS.'],
    ['HIGH GROUND', 'CLIFFS BLOCK MOVEMENT, SO USE RAMPS. UNITS ON HIGHER GROUND GET +1 RANGE AND +20% DAMAGE, AND CANNOT BE SEEN FROM BELOW UNTIL YOU REACH THE EDGE.'],
    ['TIERS', 'TIER 2 UNLOCKS ELITES, TRADE AND MORE HALLS. TIER 3 RAISES TITANS.'],
    ['THE WILD', 'CREEPS GUARD TREASURIES, SPRINGS, STONES AND RUINED TOWERS. CLEAR THEM AND STAND BESIDE A POINT TO TAKE IT. RIGHT CLICK A HALL, TOWER OR RUIN WITH FOOT SOLDIERS TO GARRISON IT. RESEARCHED CLEARERS BURN GARRISONS OUT.']
  ];
  let yy = y + 16; for (const [h2, b] of L) { txt(h2, x + 14, yy, MTH.glow); yy += 10; for (const l of wrapTxt(b, w - 40)) { txt(l, x + 24, yy, '#d8d0c0'); yy += 9; } yy += 3; }
  if (uiButton(x + w / 2 - 50, y + h - 24, 100, 18, 'BACK', MTH) || KP.Escape) SCREEN = 'title';
}
// ---------- skirmish lobby ----------
const PREVIEW = {};
function regionPreview(id, size) {
  const key = id + (size || ''); if (PREVIEW[key]) return PREVIEW[key];
  const M = genMap(id, 1, size), sc = 128 / (M.w + M.h); const tc = mkC(M.w, M.h), tx = tc.getContext('2d'), im = tx.createImageData(M.w, M.h), d = new Uint32Array(im.data.buffer);
  for (let i = 0; i < M.w * M.h; i++) { let col = TPAL[M.t[i]][2]; if (M.dec[i] >= 0) col = shade(col, 0.55); d[i] = C(col); }
  tx.putImageData(im, 0, 0);
  const c = mkC(128, 64), x = c.getContext('2d'); isoBlit(x, tc, M.w, M.h, sc);
  const P = (a, b) => [(a - b + M.h) * sc, (a + b) * sc / 2];
  for (const m of M.mines) { const [px, py] = P(m.x + 1, m.y + 1); x.fillStyle = '#ffe040'; x.fillRect(Math.round(px) - 1, Math.round(py) - 1, 3, 2); }
  M.starts.forEach(s => { const [px, py] = P(s[0], s[1]); x.fillStyle = '#000'; x.fillRect(Math.round(px) - 3, Math.round(py) - 3, 7, 7); x.fillStyle = '#fff'; x.fillRect(Math.round(px) - 2, Math.round(py) - 2, 5, 5); });
  return PREVIEW[key] = { c, w: M.w, h: M.h };
}
function cycle(arr, v, d) { const i = arr.indexOf(v); return arr[(i + d + arr.length) % arr.length]; }
function screenSkirmish(dt) {
  drawTitleBG(dt); ctx.globalAlpha = 0.55; fr(0, 0, VW, VH, '#000'); ctx.globalAlpha = 1;
  txt('SKIRMISH', VW / 2, 8, MTH.glow, 'c', 2);
  const L = LOBBY; const px = 10, py = 36, pw = 392, ph = 184; uiPanel(px, py, pw, ph, MTH, 'ARMIES (UP TO 4)');
  txt('PLAYER', px + 38, py + 12, shade(MTH.text, 0.7)); txt('FACTION', px + 150, py + 12, shade(MTH.text, 0.7)); txt('TEAM', px + 302, py + 12, shade(MTH.text, 0.7)); txt('COLOUR', px + 342, py + 12, shade(MTH.text, 0.7));
  let infoF = L.slots[0].faction;
  L.slots.forEach((s, i) => {
    const y = py + 24 + i * 38; fr(px + 8, y, pw - 16, 34, shade(MTH.base, 0.7)); sr(px + 8, y, pw - 16, 34, MTH.dark);
    txt(i + 1, px + 18, y + 13, MTH.trim, 'c', 1);
    const tLabel = s.type === 'human' ? 'YOU' : s.type === 'closed' ? 'CLOSED' : 'AI ' + s.diff.toUpperCase();
    if (i > 0) { if (uiButton(px + 28, y + 7, 94, 20, tLabel, MTH, { id: 'type' + i, col: s.type === 'closed' ? '#8a8078' : '#c8e0ff' })) { const opts = ['ai:easy', 'ai:normal', 'ai:hard', 'closed']; const cur = s.type === 'closed' ? 'closed' : 'ai:' + s.diff; const nx = cycle(opts, cur, 1); if (nx === 'closed') s.type = 'closed'; else { s.type = 'ai'; s.diff = nx.split(':')[1]; } } }
    else { fr(px + 28, y + 7, 94, 20, MTH.dark); txt('YOU', px + 75, y + 13, '#ffe890', 'c'); }
    if (s.type !== 'closed') {
      ctx.drawImage(emblem(s.faction), px + 128, y + 4);
      if (uiButton(px + 154, y + 7, 142, 20, FACTIONS[s.faction].short, MTH, { id: 'fac' + i })) s.faction = cycle(FACTION_KEYS, s.faction, 1);
      if (MOUSE.x >= px + 128 && MOUSE.x < px + 296 && MOUSE.y >= y && MOUSE.y < y + 34) infoF = s.faction;
      if (uiButton(px + 300, y + 7, 34, 20, s.team ? String(s.team) : '-', MTH, { id: 'team' + i })) s.team = (s.team + 1) % 5;
      if (uiButton(px + 340, y + 7, 40, 20, '', MTH, { id: 'col' + i })) { let c = s.color; do { c = (c + 1) % TEAM_COLORS.length; } while (L.slots.some((o, j) => j !== i && o.type !== 'closed' && o.color === c)); s.color = c; }
      fr(px + 346, y + 12, 28, 10, '#000'); fr(px + 347, y + 13, 26, 8, TEAM_COLORS[s.color].c);
    }
  });
  // faction info
  const F = FACTIONS[infoF]; const iy = py + ph + 8; uiPanel(px, iy, pw, 92, F.theme, F.name);
  { const mf = L.slots[0].faction; if (AU.ctx) playSong(FACTIONS[mf].song); const sg = SONGS[FACTIONS[mf].song]; noteGlyph(px + 10, iy + 97, FACTIONS[mf].theme.glow); txt('NOW PLAYING: ' + sg.title + '  (' + FACTIONS[mf].short + ' THEME)', px + 20, iy + 97, shade(FACTIONS[mf].theme.text, 0.8)); }
  ctx.drawImage(emblem(infoF), px + 10, iy + 12, 24 * 1.5, 26 * 1.5);
  wrapTxt(F.desc, pw - 64).forEach((l, i) => txt(l, px + 52, iy + 12 + i * 9, F.theme.text));
  { const k = Math.floor(ST / 2.6) % F.style2.length; txt('* ' + F.style2[k], px + 52, iy + 32, F.theme.glow); }
  const roles = factionShowcase(infoF); roles.forEach((r, i) => { const d = UDEF[infoF + '_' + r]; const ic = unitIcon(d, TEAM_COLORS[0].c); const x = px + 52 + i * 56; const s2 = Math.min(26 / ic.width, 26 / ic.height, 1.5); ctx.drawImage(ic, x + Math.round((24 - ic.width * s2) / 2), iy + 44 + Math.round((26 - ic.height * s2)), Math.round(ic.width * s2), Math.round(ic.height * s2)); });
  roles.forEach((r, i) => { const d = UDEF[infoF + '_' + r]; const ws = wrapTxt(d.name, 54); ws.slice(0, 2).forEach((w, j) => txt(w, px + 64 + i * 56, iy + 73 + j * 8, '#b8b0a0', 'c')); });
  // map select
  const mx = 410, my = 36, mw = 222, mh = 248; uiPanel(mx, my, mw, mh, MTH, 'BATTLEFIELD');
  REGIONS.forEach((r, i) => { if (uiButton(mx + 8, my + 12 + i * 13, 98, 12, regionLabel(r), MTH, { id: 'reg' + r.id, sel: L.region === r.id })) L.region = r.id; });
  const pv = regionPreview(L.region); fr(mx + 108, my + 14, 108, 2, MTH.dark);
  ctx.drawImage(pv.c, mx + 110, my + 30, 104, 53);
  const R = REGION[L.region]; txt(R.sub, mx + 162, my + 90, MTH.glow, 'c');
  wrapTxt(R.desc, 102).forEach((l, i) => txt(l, mx + 112, my + 102 + i * 9, '#c8c0b0'));
  txt(sizeLabel(L.region), mx + 162, my + 16, '#8a8078', 'c');
  // settings
  const sy = my + 148; txt('STARTING GOLD', mx + 12, sy + 5, MTH.text); if (uiButton(mx + 120, sy, 92, 16, String(L.gold), MTH, { id: 'gold' })) L.gold = cycle([600, 1500, 3000, 10000], L.gold, 1);
  txt('REVEAL MAP', mx + 12, sy + 23, MTH.text); if (uiButton(mx + 120, sy + 18, 92, 16, L.reveal ? 'YES' : 'NO', MTH, { id: 'rev' })) L.reveal = !L.reveal;
  txt('GAME SPEED', mx + 12, sy + 41, MTH.text); if (uiButton(mx + 120, sy + 36, 92, 16, L.speed > 1 ? 'FAST' : 'NORMAL', MTH, { id: 'spd' })) L.speed = L.speed > 1 ? 1 : 1.5;
  txt('WEATHER', mx + 12, sy + 59, MTH.text); if (uiButton(mx + 120, sy + 54, 92, 16, L.weather !== false ? 'ON' : 'OFF', MTH, { id: 'wx' })) L.weather = L.weather === false;
  txt('CREEPS & SHRINES', mx + 12, sy + 77, MTH.text); if (uiButton(mx + 120, sy + 72, 92, 16, L.neutrals !== false ? 'ON' : 'OFF', MTH, { id: 'nt' })) L.neutrals = L.neutrals === false;
  // validate
  const act = L.slots.filter(s => s.type !== 'closed'); const teams = new Set(act.map((s, i) => s.team ? 't' + s.team : 'f' + L.slots.indexOf(s)));
  const ok = act.length >= 2 && teams.size >= 2;
  if (!ok) txt(act.length < 2 ? 'ADD AT LEAST ONE AI OPPONENT' : 'ALL ARMIES ARE ON ONE TEAM', 520, 290, '#ff7050', 'c');
  if (uiButton(410, 300, 96, 26, 'BACK', MTH) || KP.Escape) { store.set('lobby', L); SCREEN = 'title'; }
  if (uiButton(514, 300, 118, 26, 'START BATTLE', MTH, { disabled: !ok, col: '#ffe890' })) {
    store.set('lobby', L);
    startLoading({ region: L.region, gold: L.gold, reveal: L.reveal, speed: L.speed, weather: L.weather !== false, neutrals: L.neutrals !== false, seed: 1 + Math.floor(Math.random() * 999), slots: act.map(s => ({ type: s.type, diff: s.diff, faction: s.faction, team: s.team, color: s.color })), title: REGION[L.region].name, mode: 'skirmish' });
  }
}
function regionLabel(r) { return r.name.replace('THE ', '').replace('MISTY MOUNTAINS', 'MISTY MTNS') + (r.size === 'L' ? ' (L)' : r.size === 'XL' ? ' (XL)' : ''); }
function sizeLabel(id) { const [w, h] = mapDims(id); const z = REGION[id].size; return (z === 'XL' ? 'EXTRA LARGE ' : z === 'L' ? 'LARGE ' : 'STANDARD ') + w + 'X' + h; }
// ---------- campaign ----------
let ME_MAP = null;
function middleEarthMap() {
  if (ME_MAP) return ME_MAP;
  const W = 360, H = 240, pb = new PB(W, H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const coast = 26 + fbm(x * 0.03, y * 0.04, 3) * 30 + (y > 190 ? (y - 190) * 0.9 : 0) + (y < 30 ? (30 - y) * 0.4 : 0);
    const southSea = y > 228 - fbm(x * 0.05, 1, 5) * 14 && x < 240;
    if (x < coast || southSea) { pb.d[y * W + x] = C(((x + y) % 2 && hash2(x, y, 2) < 0.4) ? '#1c3450' : '#18304a'); continue; }
    const n = fbm(x * 0.05, y * 0.05, 9); let c = n < 0.4 ? '#4a5a34' : n < 0.55 ? '#566a3a' : '#5e6e40';
    if (y > 125 && y < 165 && x > 120 && x < 200) c = n < 0.5 ? '#8a7e44' : '#9a8a4a';
    if (x > 236 && x < 345 && y > 140 && y < 226) c = n < 0.5 ? '#2e2624' : '#3a302c';
    if (Math.hypot((x - 245) / 18, (y - 125) / 10) < 1) c = '#3e4434';
    pb.d[y * W + x] = C(c); if (hash2(x, y, 1) < 0.08) pb.d[y * W + x] = C(shade(c, 0.85));
  }
  // forest
  for (let y = 18; y < 125; y++) for (let x = 198; x < 256; x++) { const d = Math.hypot((x - 226) / 28, (y - 70) / 55) + (fbm(x * 0.1, y * 0.1, 4) - 0.5) * 0.4; if (d < 1 && (x + y) % 3 !== 0) pb.set(x, y, hash2(x, y, 7) < 0.5 ? '#1a3420' : '#24402a'); }
  for (let i = 0; i < 40; i++) { const x = 50 + hash2(i, 1, 1) * 120, y = 40 + hash2(i, 2, 1) * 120; pb.set(x, y, '#2e4a26'); pb.set(x + 1, y, '#2e4a26'); }
  const mtn = (x, y, s = 1) => { pb.poly([[x - 4 * s, y + 3 * s], [x, y - 4 * s], [x + 4 * s, y + 3 * s]], (xx) => xx < x ? '#9a9488' : '#6a645c'); pb.set(x, y - 4 * s, '#f0f0f0'); pb.set(x - 1, y - 3 * s, '#e0e0e0'); };
  for (let y = 12; y < 150; y += 6) mtn(160 + Math.sin(y * 0.1) * 5, y, 1);
  for (let x = 106; x < 206; x += 7) mtn(x, 168 + Math.sin(x * 0.2) * 2, 1);
  for (let x = 240; x < 344; x += 7) { mtn(x, 141, 1); mtn(x, 225, 1); } for (let y = 145; y < 226; y += 7) { mtn(238, y, 1); mtn(345, y, 1); }
  mtn(262, 36, 2);
  pb.circle(296, 182, 5, '#4a1a10'); pb.rect(295, 176, 3, 2, '#ff6020'); pb.set(296, 175, '#ffd060');
  // river
  let rx = 186; for (let y = 6; y < 232; y++) { if (y < 150) rx += Math.sin(y * 0.15) * 0.4; else rx += (y < 195 ? 0.35 : -0.6); pb.set(rx, y, '#3a6aa0'); pb.set(rx + 1, y, '#2a5a90'); }
  pb.outline('#0e0c0a');
  return ME_MAP = pb.canvas();
}
function campaignCfg(key, idx) {
  const m = CAMPAIGNS[key].missions[idx], dshift = PROG.diff === 'easy' ? -1 : PROG.diff === 'hard' ? 1 : 0, dl = ['easy', 'normal', 'hard'];
  const sh = d => dl[clamp(dl.indexOf(d) + dshift, 0, 2)];
  const slots = [{ type: 'human', faction: m.you, team: 1, color: 0 }]; let col = 1; const cols = [2, 7, 4];
  m.allies.forEach(a => slots.push({ type: 'ai', faction: a[0], diff: a[1], team: 1, color: cols.shift() }));
  const foeCols = [1, 6, 3]; m.foes.forEach(f => slots.push({ type: 'ai', faction: f[0], diff: sh(f[1]), team: 2, color: foeCols.shift() }));
  return { region: m.region, mapSize: 'N', gold: m.gold, reveal: false, speed: 1, seed: 7 + idx * 3, slots: slots.slice(0, 4), title: m.name, mode: 'campaign', camp: { key, idx } };
}
function screenCampaign(dt) {
  drawTitleBG(dt); ctx.globalAlpha = 0.55; fr(0, 0, VW, VH, '#000'); ctx.globalAlpha = 1;
  txt('CAMPAIGN', VW / 2, 8, MTH.glow, 'c', 2);
  const K = CAMP.key, CP = CAMPAIGNS[K], unlocked = PROG[K];
  if (uiButton(10, 24, 120, 18, 'THE FREE PEOPLES', MTH, { sel: K === 'free', id: 'cf' })) { CAMP = { key: 'free', idx: Math.min(PROG.free, CAMPAIGNS.free.missions.length) - 1 }; }
  if (uiButton(136, 24, 120, 18, 'THE SHADOW', MTH, { sel: K === 'shadow', id: 'cs' })) { CAMP = { key: 'shadow', idx: Math.min(PROG.shadow, CAMPAIGNS.shadow.missions.length) - 1 }; }
  const mx = 10, my = 48; uiPanel(mx, my, 376, 256, MTH); const map = middleEarthMap(); ctx.drawImage(map, mx + 8, my + 8);
  txt(CP.sub, mx + 188, my + 240, MTH.glow, 'c');
  // path lines + nodes
  const pos = CP.missions.map(m => { const r = REGION[m.region]; return [mx + 8 + Math.round(r.mx * 360), my + 8 + Math.round(r.my * 240)]; });
  for (let i = 1; i < pos.length; i++) { const [ax, ay] = pos[i - 1], [bx, by] = pos[i]; const L = Math.hypot(bx - ax, by - ay); for (let t = 0; t < L; t += 4) fr(ax + (bx - ax) * t / L, ay + (by - ay) * t / L, 2, 2, i < unlocked ? '#e0c060' : '#5a5048'); }
  CP.missions.forEach((m, i) => {
    const [x, y] = pos[i]; const lock = i >= unlocked, done = i < unlocked - 1, cur = i === CAMP.idx;
    const r = cur ? 6 + Math.sin(ST * 6) : 5; ctx.fillStyle = '#000'; ctx.fillRect(x - r - 1, y - r - 1, r * 2 + 2, r * 2 + 2);
    fr(x - r, y - r, r * 2, r * 2, lock ? '#4a4440' : done ? '#40a040' : (FACTIONS[m.you].side === 'evil' ? '#c03018' : '#e0b040')); txt(i + 1, x, y - 3, '#000', 'c', 1, null);
    if (!lock && MOUSE.lr && Math.abs(MOUSE.x - x) < 9 && Math.abs(MOUSE.y - y) < 9) { CAMP.idx = i; sfx('click'); }
    if (Math.abs(MOUSE.x - x) < 9 && Math.abs(MOUSE.y - y) < 9) txt(REGION[m.region].name, x, y + 9, '#ffffff', 'c');
  });
  // briefing
  const m = CP.missions[CAMP.idx], F = FACTIONS[m.you]; const bx = 392, by = 48, bw = 240, bh = 256; uiPanel(bx, by, bw, bh, F.theme, 'MISSION ' + (CAMP.idx + 1));
  if (AU.ctx) playSong(F.song);
  txt(m.name, bx + bw / 2, by + 12, F.theme.glow, 'c'); txt(REGION[m.region].name, bx + bw / 2, by + 22, shade(F.theme.text, 0.7), 'c');
  ctx.drawImage(emblem(m.you), bx + 10, by + 34); txt('YOU COMMAND', bx + 40, by + 36, '#a8a098'); txt(F.short, bx + 40, by + 46, F.theme.text);
  let yy = by + 64; wrapTxt(m.brief, bw - 22).forEach(l => { txt(l, bx + 11, yy, '#e0d8c8'); yy += 9; });
  yy += 6; if (m.allies.length) { txt('ALLIES:', bx + 11, yy, '#80d080'); m.allies.forEach((a, i) => ctx.drawImage(emblem(a[0]), 0, 0, 24, 26, bx + 60 + i * 18, yy - 3, 15, 16)); yy += 16; }
  txt('ENEMIES:', bx + 11, yy, '#ff8060'); m.foes.forEach((a, i) => ctx.drawImage(emblem(a[0]), 0, 0, 24, 26, bx + 60 + i * 18, yy - 3, 15, 16));
  txt('DIFFICULTY', bx + 11, by + bh - 50, MTH.text); ['easy', 'normal', 'hard'].forEach((d, i) => { if (uiButton(bx + 80 + i * 52, by + bh - 55, 50, 16, d.toUpperCase(), F.theme, { sel: PROG.diff === d, id: 'd' + d })) { PROG.diff = d; store.set('prog', PROG); } });
  if (uiButton(bx + 10, by + bh - 30, 80, 22, 'BACK', F.theme) || KP.Escape) SCREEN = 'title';
  if (uiButton(bx + 96, by + bh - 30, 134, 22, 'BEGIN MISSION', F.theme, { col: '#ffe890' })) startLoading(campaignCfg(CAMP.key, CAMP.idx));
}
// ---------- loading ----------
let LOAD = null;
function startLoading(cfg) { LOAD = { cfg, t: 0, stage: 0, tip: pick(TIPS, Math.random) }; SCREEN = 'loading'; stopSong(); sfx('horn', 0.8); }
function screenLoading(dt) {
  LOAD.t += dt; const cfg = LOAD.cfg; const you = cfg.slots[0].faction, F = FACTIONS[you];
  fr(0, 0, VW, VH, '#060508');
  const th = F.theme; for (let y = 0; y < VH; y += 2) { ctx.globalAlpha = 0.05; fr(0, y, VW, 1, th.light); } ctx.globalAlpha = 1;
  ctx.globalAlpha = 0.25 + 0.1 * Math.sin(ST * 3); ctx.fillStyle = th.glow; ctx.beginPath(); ctx.arc(VW / 2, 86, 46, 0, 7); ctx.fill(); ctx.globalAlpha = 1; ctx.drawImage(emblem(you), 0, 0, 24, 26, VW / 2 - 36, 48, 72, 78);
  txt(cfg.title, VW / 2, 160, th.glow, 'c', 2);
  txt(REGION[cfg.region].name + '  -  ' + REGION[cfg.region].sub, VW / 2, 182, th.text, 'c');
  // combatants
  const n = cfg.slots.length; cfg.slots.forEach((s, i) => { const x = VW / 2 - (n - 1) * 60 + i * 120; ctx.drawImage(emblem(s.faction), x - 12, 204); txt(FACTIONS[s.faction].short, x, 234, TEAM_COLORS[s.color].c, 'c'); txt(s.type === 'human' ? 'YOU' : 'AI ' + (s.diff || '').toUpperCase(), x, 244, '#8a8078', 'c'); if (i < n - 1) txt(cfg.slots[i + 1].team && s.team === cfg.slots[i + 1].team ? '&' : 'VS', x + 60, 216, '#c8c8c8', 'c'); });
  wrapTxt('TIP: ' + LOAD.tip, 420).forEach((l, i) => txt(l, VW / 2, 272 + i * 10, '#c8c0b0', 'c'));
  const prog = clamp(LOAD.t / 1.6, 0, LOAD.stage >= 2 ? 1 : 0.85);
  uiPanel(170, 310, 300, 18, th); fr(175, 315, Math.round(290 * prog), 8, th.trim); fr(175, 315, Math.round(290 * prog), 2, shade(th.trim, 1.4));
  txt(prog < 1 ? 'FORGING THE BATTLEFIELD...' : 'READY', VW / 2, 332, '#a8a098', 'c');
  if (LOAD.stage === 0 && LOAD.t > 0.15) { LOAD.stage = 1; }
  else if (LOAD.stage === 1) {
    if (LOAD.resume) { restore(LOAD.resume); AUTOSAVE_T = G.time; } else { newGame(cfg); AUTOSAVE_T = 0; } ZOOM = 1; AMB = []; HUD.place = null; HUD.amode = false; HUD.menu = false; HUD.opts = false; MMOV = null; HUD.barKey = '';
    for (const P of G.players) { for (const r of Object.keys(P.F.units)) unitSprite(UDEF[P.f + '_' + r], P.col); for (const t of Object.keys(P.F.blds)) bldSprite(P.f, t, P.col); }
    LOAD.stage = 2;
  } else if (LOAD.stage === 2 && LOAD.t > 1.6) { SCREEN = 'game'; const yf = G.players[G.human].f; playSong(FACTIONS[yf].song, factionPlaylist(yf)); }
}
// ---------- in-game overlays ----------
function drawPauseMenu() {
  ctx.globalAlpha = 0.55; fr(0, 0, VW, VH, '#000'); ctx.globalAlpha = 1;
  const th = G.players[G.human].F.theme;
  if (HUD.opts) { screenOptions(0, true); return; }
  const x = 240, y = 76, w = 160, h = MP.on ? 150 : 178; uiPanel(x, y, w, h, th, 'PAUSED');
  if (uiButton(x + 16, y + 18, w - 32, 22, 'RESUME', th) || KP.Escape) { HUD.menu = false; G.paused = false; }
  if (uiButton(x + 16, y + 46, w - 32, 22, 'OPTIONS', th)) { HUD.opts = true; OPTBACK = 'game'; }
  if (MP.on) { txt('THE BATTLE CONTINUES ONLINE', x + w / 2, y + 80, '#c8c0b0', 'c'); if (uiButton(x + 16, y + 102, w - 32, 22, 'SURRENDER & LEAVE', th)) { issue({ t: 'gg' }); mpPublish(true); setTimeout(() => mpLeave(), 800); SCREEN = 'mp'; G = null; HUD.menu = false; playSong('title'); } return; }
  if (uiButton(x + 16, y + 74, w - 32, 22, 'SAVE GAME', th)) { saveGame(); TITLE_SAVE = undefined; HUD.menu = false; G.paused = false; }
  if (uiButton(x + 16, y + 102, w - 32, 22, 'RESTART', th)) { startLoading(G.cfg); }
  if (uiButton(x + 16, y + 130, w - 32, 22, 'SAVE & QUIT', th)) { saveGame(true); TITLE_SAVE = undefined; SCREEN = G.cfg.mode === 'campaign' ? 'campaign' : 'title'; G = null; playSong('title'); }
}
function drawEndScreen(dt) {
  G.over.t += dt; if (G.over.t < 2.2) { if (G.over.t < 2.2) { ctx.globalAlpha = G.over.t / 2.2 * 0.5; fr(0, 0, VW, VH, '#000'); ctx.globalAlpha = 1; } return; }
  ctx.globalAlpha = 0.6; fr(0, 0, VW, VH, '#000'); ctx.globalAlpha = 1;
  const win = G.over.win; if (!G.over.logo) G.over.logo = win ? metalText('VICTORY', 6, '#fffbe0', '#f0c040', '#7a4a10') : metalText('DEFEAT', 6, '#ffe0d8', '#d04030', '#4a0a08');
  const lg = G.over.logo; ctx.drawImage(lg, Math.round((VW - lg.width) / 2), 34);
  const th = G.players[G.human].F.theme; const x = 70, y = 92, w = 500, h = 222; uiPanel(x, y, w, h, th, 'BATTLE REPORT');
  if (!G.over.histDone) { G.over.histDone = true; const o = G.over; G.over = null; recordHist(); G.over = o; }
  const tab = G.over.tab || 'sum'; if (uiButton(x + 12, y + 8, 70, 14, 'SUMMARY', th, { id: 'tsum', col: tab === 'sum' ? '#ffe890' : undefined })) G.over.tab = 'sum'; if (uiButton(x + 86, y + 8, 70, 14, 'GRAPHS', th, { id: 'tgr', col: tab === 'gr' ? '#ffe890' : undefined })) G.over.tab = 'gr';
  if (tab === 'gr') drawGraphs(x, y, w, h, th); else {
  const t = Math.floor(G.time); txt('DURATION ' + Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0'), x + w / 2, y + 12, '#c8c0b0', 'c');
  const cols = ['ARMY', 'TRAINED', 'LOST', 'KILLS', 'BLDG KILLS', 'GOLD MINED'];
  cols.forEach((c, i) => txt(c, x + 20 + (i === 0 ? 0 : 110 + (i - 1) * 66), y + 28, th.glow));
  G.players.forEach((P, i) => { const yy = y + 42 + i * 16; ctx.drawImage(emblem(P.f), 0, 0, 24, 26, x + 16, yy - 4, 12, 13); txt(P.F.short + (P.human ? ' (YOU)' : ''), x + 32, yy, P.col);
    [P.stats.trained, P.stats.lost, P.stats.kills, P.stats.bkills, P.stats.gold].forEach((v, j) => txt(v, x + 130 + j * 66, yy, '#e0d8c8', 'c')); if (!P.alive) txt('X', x + w - 14, yy, '#ff5040'); }); }
  const camp = G.cfg.camp;
  if (win && camp && !G.over.saved) { G.over.saved = true; PROG[camp.key] = Math.max(PROG[camp.key], camp.idx + 2); store.set('prog', PROG); }
  const by = y + h - 32;
  if (camp) {
    const last = camp.idx >= CAMPAIGNS[camp.key].missions.length - 1;
    if (win && !last) { if (uiButton(x + w - 160, by, 140, 22, 'NEXT MISSION', th, { col: '#ffe890' })) { CAMP = { key: camp.key, idx: camp.idx + 1 }; SCREEN = 'campaign'; G = null; playSong('title'); return; } }
    else if (!win) { if (uiButton(x + w - 160, by, 140, 22, 'TRY AGAIN', th)) { startLoading(G.cfg); return; } }
    else txt('CAMPAIGN COMPLETE!', x + w - 90, by + 7, '#ffe060', 'c');
  } else if (MP.on) { txt('STAY TO WATCH THE OTHERS FIGHT ON', x + w - 90, by + 7, '#c8c0b0', 'c'); }
  else if (uiButton(x + w - 160, by, 140, 22, 'REMATCH', th)) { const c = Object.assign({}, G.cfg, { seed: 1 + Math.floor(Math.random() * 999) }); startLoading(c); return; }
  if (uiButton(x + 20, by, 140, 22, 'MAIN MENU', th)) { const wasMP = MP.on; if (wasMP) mpLeave(); SCREEN = wasMP ? 'mp' : camp ? 'campaign' : 'title'; G = null; playSong('title'); return; }
  if (uiButton(x + 170, by, 120, 22, 'KEEP WATCHING', th)) { G.over.watch = true; }
}

// ---------- WHAT'S NEW: a scroll of parchment ----------
const NEWS_LOG = [
  { v: '2.4', name: 'DIRECT LINES', items: [
    ['H', 'MULTIPLAYER WITHOUT EXTRA DOWNLOADS'],
    ['P', 'Online battles now use your browser\'s own WebRTC. The game no longer downloads a networking library when you open the multiplayer menu, so everything is in the one file.'],
    ['B', 'Room codes work as before. A free public server only introduces the players; after that, the battle runs directly between your browsers.'],
    ['B', 'Fixed a rare case where, after the player relaying a battle left, the others could get stuck reconnecting.'],
  ] },
  { v: '2.3', name: 'SMOKE AND FIRE', items: [
    ['H', 'GARRISON CLEARERS'],
    ['P', 'Every people can now research a special unit made for digging troops out of buildings. Research it at the building that trains it, once your tier 2 forge is up.'],
    ['B', 'GONDOR - PITCH SAPPER (barracks): throws pots of burning pitch.'],
    ['B', 'ROHAN - BRAND RIDER (stables): a rider who hurls flaming brands, even at the gallop.'],
    ['B', 'MORDOR - ORC BURNER (orc pit): short-range jets of fire.'],
    ['B', 'EREBOR - SMOKE SAPPER (iron hall): armoured dwarves with pots of choking smoke.'],
    ['B', 'GOBLINS - STINK-POT GOBLIN (warren): cheap, fragile, and foul cave-gas.'],
    ['B', 'TROLLS - WALL-SHAKER (troll den): batters a building until everyone inside is shaken out.'],
    ['B', 'WOOD-ELVES - HORNET-CALLER (warden lodge): flings hives of angry hornets.'],
    ['B', 'IMLADRIS - DAWN-BEARER (hall of arms): a blinding light that drives everyone out.'],
    ['P', 'Most clearers strike every soldier inside a garrisoned building with each hit. The Wall-Shaker and Dawn-Bearer throw the whole garrison out instead, dazed. All of them hit buildings hard and splash clumped infantry, and they are the quickest way to clear a ruined watchtower full of outlaws.'],
    ['P', 'Computer opponents research them too, and send them at your garrisons.'],
  ] },
  { v: '2.2', name: 'THE WILD LANDS', items: [
    ['H', 'GARRISONS'],
    ['P', 'Foot soldiers can now take cover inside buildings. Select them and right-click your hall, one of your towers, or an empty ruined watchtower. Riders, siege engines and trolls cannot fit.'],
    ['B', 'Troops inside cannot be hurt. They shoot from the walls with 2 more range, and foot soldiers throw spears. Small pips at the base of the building show how full it is.'],
    ['B', 'Press V (EVACUATE) with the building selected to bring everyone out. If the building falls, the garrison spills out hurt.'],
    ['H', 'CREEP CAMPS'],
    ['P', 'Every map now has camps of wild creatures and outlaws, and they are different in each region: wolves and wargs, boars, giant spiders and their brood-mother, mire ghouls, and wild trolls.'],
    ['B', 'Creeps guard their ground. They attack anything that comes close but never chase far, and they go home to heal. Each one killed pays a gold bounty.'],
    ['H', 'CAPTURE POINTS'],
    ['B', 'OLD TREASURY: whoever holds it earns 1.2 gold a second.'],
    ['B', 'HEALING SPRING: heals the holder\'s troops nearby.'],
    ['B', 'STANDING STONES: +10 population, even past the normal limit.'],
    ['P', 'Clear the guards, then keep troops beside a point to capture it. Enemies nearby stop the capture. To take a point someone else holds, you must first drain it back to neutral.'],
    ['B', 'RUINED WATCHTOWERS start full of outlaw archers. Batter the tower to drive them out, then garrison it yourself for long sight over the field.'],
    ['P', 'Computer opponents clear camps and take points too. You can switch creeps and points off in the skirmish lobby.'],
    ['H', 'FAIRER MAPS'],
    ['P', 'Gold mines, halls and starting craftsmen are now laid out the same way for every corner. Before, the second army\'s mines sat a little closer to its hall, which gave it a faster start.'],
    ['H', 'BALANCE'],
    ['P', 'With the maps fair at last, the peoples were rebalanced over hundreds of computer battles.'],
    ['B', 'MORDOR: orcs are tougher (+armour, +health). Archers, uruks, warg riders, ologs, catapults and war drums cost less. Slave mines drain 8 gold a second.'],
    ['B', 'GONDOR: soldiers, spearmen, rangers and knights are stronger or cheaper. Citadel guards and trebuchets cost less.'],
    ['B', 'IMLADRIS: loremasters heal and hit less and cost more. Archers, knights and blademasters cost a little more.'],
    ['B', 'TROLLS: plunder, rage and regeneration are lower. Most trolls have a little less health or damage.'],
    ['B', 'WOOD-ELVES: foragers gather 15% slower. ROHAN and EREBOR: core troops are slightly tougher or cheaper.'],
    ['H', 'SMARTER COMPUTER GENERALS'],
    ['P', 'Computer armies now fall back once a wave is badly beaten, and fresh troops gather at home before marching, instead of trickling into your defences one at a time.'],
  ] },
  { v: '2.1', name: 'THE FIELD COMMANDER', items: [
    ['H', 'WAR MAP'],
    ['P', 'Press TAB to open a large map of the whole battlefield. Left-click jumps the camera there, right-click sends your selected troops, and SHIFT+right-click queues the order.'],
    ['H', 'QUEUED ORDERS AND WAYPOINTS'],
    ['B', 'Hold SHIFT to chain orders: moves, attack-moves, patrols and building plots. The routes show as bold dotted lines while your troops are selected.'],
    ['B', 'HOLD POSITION (X) keeps troops on the spot. They fight what comes into range but never chase.'],
    ['B', 'PATROL (R) then click a spot. Troops march back and forth and attack anything they meet.'],
    ['H', 'WEATHER'],
    ['P', 'Every region has its own weather, and each kind changes the battle. The top bar shows the current weather; hover over it for the details. You can turn weather off in the skirmish lobby.'],
    ['B', 'Rain and thunderstorms weaken arrows and other ranged attacks, and storms also cut sight. Snow and blizzards slow everyone except dwarves and snow trolls. Thick fog cuts sight for everyone. Ash-fall dims sight and makes the shadow factions fight harder.'],
    ['H', 'SAVE AND RESUME'],
    ['P', 'Skirmish and campaign battles can be saved from the ESC menu with SAVE GAME or SAVE & QUIT. The game also autosaves every minute and whenever you close the tab. Pick RESUME on the title screen to carry on where you left off. Multiplayer games cannot be saved.'],
    ['H', 'MORE CONTROLS'],
    ['B', 'Zoom: mouse wheel, + and -, 0 to reset.  F2: select your whole army.  The key left of 1: cycle through the unit types in your selection.  SPACE: jump to the last alert.'],
    ['H', 'AFTER THE BATTLE'],
    ['P', 'The end screen now has a GRAPHS tab that charts gold earned, army value and kills for every player across the whole game.'],
    ['H', 'OPTIONS'],
    ['B', 'New settings for voice volume, subtitles and an FPS counter. In multiplayer the counter also shows your ping.'],
  ] },
  { v: '2.0', name: 'THE EIGHT PEOPLES', items: [
    ['H', 'NO MORE RESKINS'],
    ['P', 'Every faction now has its own buildings, its own units, its own way of earning gold and its own tricks. Pick a people in the skirmish lobby to see how it plays.'],
    ['H', 'GONDOR - THE BASTION'],
    ['B', 'Drag to build stone walls. Soldiers and spearmen form a SHIELD WALL (+6 armour, half damage from arrows). Masons repair buildings. Beacon towers summon free riders. Trebuchets outrange everything. Farms pay a small tax.'],
    ['H', 'ROHAN - RIDERS OF THE MARK'],
    ['B', 'Horse archers shoot while galloping. Riders CHARGE, trampling foes on foot. Mounted units steal gold whenever they hit enemy buildings. Cheap timber buildings go up fast, war camps train riders near the front, and the Horn Tower sounds the great horn.'],
    ['H', 'MORDOR - THE BLACK HOST'],
    ['B', 'Build SLAVE MINES on top of gold mines for income with no workers. Orc pits spawn orcs three at a time. War Drums make nearby orcs faster and fiercer. The Dark Spire sees 22 tiles around it.'],
    ['H', 'EREBOR - THE IRON HOLD'],
    ['B', 'Treasuries pay interest on banked gold. Dwarf infantry shrug off 30% of arrow damage. Runestones armour nearby allies, and Runecasters turn their skin to stone in battle. Miners dig fast and repair buildings.'],
    ['H', 'GOBLINS - THE SWARM BELOW'],
    ['B', 'Dig a TUNNEL NETWORK: right-click a hole to send units in, then select any hole and press EMERGE. Pick up scrap from fallen foes for gold. Hidden spike traps. Rabble and archers hatch in pairs, and fire-pot throwers burn buildings.'],
    ['H', 'TROLLS - STONE AND HUNGER'],
    ['B', 'Every kill pays gold (PLUNDER) and heals the troll that made it (DEVOUR). Trolls hit harder as they get hurt, all regenerate, and stone trolls shrug off arrows. Few units, each worth a dozen.'],
    ['H', 'WOOD-ELVES - SHADOWS OF THE GREENWOOD'],
    ['B', 'Foragers gather from TREES, not mines, and Sapling Groves plant new ones. Units that stand still (or move through forest) are CAMOUFLAGED until a foe comes close. Watch-talans are hidden and reveal camouflaged foes. The captain can entangle enemies in roots.'],
    ['H', 'IMLADRIS - THE LAST HOMELY HOUSE'],
    ['B', 'A small, splendid host (population cap 90). Houses of Healing mend nearby troops, buildings repair themselves, and Loremasters heal the wounded in battle. Houses of Gifts earn gold from the very start. The Starlit Sanctum calls down the LIGHT OF THE ELDAR to heal your whole army.'],
    ['H', 'VOICES AND SOUND'],
    ['B', 'Units now talk back when selected and ordered, each people in its own retro babble voice (deep dwarf rumbles, shrill goblin chatter, slow troll grunts), with subtitles. New faction jingles for units ready and buildings complete, and new weapon sounds.'],
    ['H', 'BALANCE'],
    ['B', 'Armour now reduces damage by 4% a point instead of a flat amount, so swarms are no longer useless against heavy armour. AI attacks are sized by army value, not head count, and the AI plays each faction to its strengths.'],
  ] },
  { v: '1.7', name: 'SONGS OF THE PEOPLES', items: [
    ['H', 'A THEME FOR EVERY FACTION'],
    ['P', 'Each of the eight factions now marches to its own original chiptune theme, with its own instruments, scale and rhythm.'],
    ['B', 'WOOD-ELVES - SONG OF THE GREENWOOD: a lilting forest dance with flute, harp and hand drums.'],
    ['B', 'IMLADRIS - THE LAST HOMELY HOUSE: a serene hymn of rolling harp and soft choir.'],
    ['B', 'GONDOR - THE WHITE TOWER STANDS: a noble march of brass horns and rolling snares.'],
    ['B', 'ROHAN - RIDERS OF THE PLAINS: a galloping ride with fiddle and hoofbeat drums.'],
    ['B', 'EREBOR - UNDER THE MOUNTAIN: a deep work-chant over a drone and ringing anvils.'],
    ['B', 'MORDOR - THE BLACK FORGES: a grinding dirge of war drums and hammer blows.'],
    ['B', 'GOBLINS - DOWN IN THE DEEP TUNNELS: a frantic, chattering scamper.'],
    ['B', 'TROLLS - STONE AND STOMP: a slow, lumbering stomp that shakes the ground.'],
    ['H', 'WHERE YOU HEAR THEM'],
    ['B', 'In battle your faction theme plays twice, then the classic Free Peoples or Shadow theme once, so the music never gets stale.'],
    ['B', 'Pick a faction in the skirmish lobby to preview its theme. The campaign plays the theme of the side you command.'],
    ['B', 'New instruments in the sound chip: vibrato, chorus, octave doubling, plucked harp, anvils, toms, war drums, hand drums, shakers and a gong.'],
  ] },
  { v: '1.6', name: 'SALVAGE', items: [
    ['H', 'SELL YOUR BUILDINGS'],
    ['P', 'Any finished building can now be sold. Select it and press the SELL button (coins and hammer) or the DELETE key. Your craftsmen take it down plank by plank over a few seconds and you get the gold back.'],
    ['B', 'A sale refunds half the building cost, scaled down if the building is damaged (never less than a quarter of the half). The button shows the exact amount before you click.'],
    ['B', 'Anything waiting in the building queue is refunded in full.'],
    ['B', 'Selling your stronghold asks you to click twice, so you cannot sell it by accident.'],
    ['B', 'If enemies destroy a building while it is being dismantled, you get nothing back.'],
    ['B', 'On normal and hard, computer opponents sell buildings that are about to fall, so you get less loot from them.'],
  ] },
  { v: '1.5', name: 'HIGH GROUND', items: [
    ['H', 'RAISED TERRAIN'],
    ['P', 'Every map now has plateaus up to three levels high, walled by rock cliffs. Cliffs cannot be crossed, so armies climb up and down by ramps, and roads always find a way through.'],
    ['B', 'Each region has its own stone: snow-capped crags in the Misty Mountains, lava-cracked basalt in Mordor, grassy downs in the Shire and Rohan.'],
    ['B', 'Buildings need a level footprint, so build on a flat plateau top or on the lowland, never across a ramp.'],
    ['H', 'THE HIGH GROUND BONUS'],
    ['B', 'Units on higher ground get +1 range and deal 20% more damage to targets below them.'],
    ['B', 'Archers and siege engines shooting uphill lose 15% of their damage.'],
    ['B', 'You cannot see up onto a plateau from below unless you are right at its edge, so scout the heights before you climb. Towers on a plateau can see one level higher still.'],
    ['H', 'COLLAPSING BUILDINGS'],
    ['P', 'Destroyed buildings no longer just vanish. They shudder, crack and blacken, then sink into a billowing cloud of dust, leaving a smoking pile of rubble that slowly clears over the next 45 seconds.'],
  ] },
  { v: '1.4', name: 'RISE OF COMMANDERS', items: [
    ['H', 'COMMANDER RANKS'],
    ['P', 'Your side now earns XP for defeating enemies, raising buildings and finishing research. XP promotes you through 5 ranks, from Captain to Lord of Hosts (or Chieftain to Lord of Ruin for the Shadow). Each promotion gives 1 tech point.'],
    ['B', 'Your rank and XP bar sit in the top bar. The TECH button flashes when you have points to spend.'],
    ['H', 'THE TECH TREE (PRESS G)'],
    ['P', 'Three branches of four techs each. Every tier needs the one above it and a high enough rank, and with only 5 points you cannot learn everything, so choose a path.'],
    ['B', 'WAR: Sharpened Steel, Battle Drill, Rally Banner (power), Rain of Fire (power).'],
    ['B', 'DEFENCE: Stout Hearts, Masonry, Field Dressing, Shield Wall (power).'],
    ['B', 'WEALTH: Deep Veins, Master Builders, Tithes, Call to Arms (power).'],
    ['B', 'Powers appear as buttons at the bottom left. Rain of Fire and Shield Wall ask you to pick a spot. Each power has a cooldown.'],
    ['B', 'Computer opponents rank up, learn techs and use their powers too.'],
    ['H', 'UNIT XP'],
    ['B', 'Every unit earns XP for each kill, worth more for tougher foes. An XP bar in the unit panel shows progress to Veteran, Elite and Heroic.'],
    ['H', 'NAME YOUR TROOPS'],
    ['B', 'Select one of your units and press N (or click NAME in the unit panel) to give it a name of up to 14 letters. The name floats over its head for everyone to see, online too, and promotions announce it by name. Leave it empty to clear it.'] ] },
  { v: '1.3', name: 'THE LONG WAR', items: [
    ['H', 'TECH TIERS'],
    ['P', 'Battles now have three tiers, so the mid and late game feel different from the opening.'],
    ['B', 'TIER 2 FORGE: needs a stable. Unlocks elite units, trade buildings, Spoils of War and more strongholds.'],
    ['B', 'TIER 3 SANCTUM: needs a forge. Raises titans, the biggest units in the game, and researches Legendary Arms. Only 2 titans may walk at once.'],
    ['H', 'MORE STRONGHOLDS'],
    ['P', 'Once you own a forge, craftsmen can raise up to 3 main bases: a second Citadel, Golden Mead-Hall, Dark Fortress or Troll Lair. Each one trains craftsmen, takes gold, adds 10 population and shoots at raiders. Build one beside a distant mine to claim it.'],
    ['H', 'NEW WAYS TO EARN GOLD'],
    ['P', 'Trade buildings earn gold on their own, with no mine needed (up to 3 each):'],
    ['F', 'erebor', 'DEEP SHAFT - 4 gold a second. A shaft into the mountain\'s heart.'],
    ['F', 'gondor', 'MERCHANT QUARTER - 3.5 a second from river trade.'],
    ['F', 'woodelves', 'SILVAN EXCHANGE - 3 a second.'],
    ['F', 'imladris', 'HOUSE OF GIFTS - 3 a second.'],
    ['F', 'rohan', 'HORSE FAIR - 3 a second.'],
    ['F', 'trolls', 'TOLL BRIDGE - 3 a second. Nobody crosses for free.'],
    ['F', 'mordor', 'TRIBUTE PIT - 2.5 a second.'],
    ['F', 'goblins', 'SCAVENGER PIT - 2.5 a second.'],
    ['B', 'SPOILS OF WAR (stronghold research, needs a forge): every enemy you slay pays a quarter of its cost in gold.'],
    ['B', 'LEGENDARY ARMS (sanctum research): all your units gain 20% health.'],
    ['H', '16 NEW UNITS'],
    ['F', 'woodelves', 'WOODLAND SENTINEL (elite archer, longest range in the game) and FOREST COLOSSUS (walking tree titan).'],
    ['F', 'imladris', 'STARLIGHT KNIGHT (elite lancer) and STONE WARDEN (rune-lit golem titan).'],
    ['F', 'gondor', 'TOWER KNIGHT (elite heavy horse) and SIEGE TOWER (rolling fortress that rains bolts).'],
    ['F', 'rohan', 'HORSE-LORD CHAMPION (fastest lancer) and MARK WAR-WAGON (mobile archer wagon).'],
    ['F', 'mordor', 'OLOG BRUTE (armoured troll) and GREAT RAM (gate-breaker titan).'],
    ['F', 'erebor', 'HEARTHGUARD (near-unkillable axemen) and IRON JUGGERNAUT (armoured dwarven ram).'],
    ['F', 'goblins', 'GOBLIN SHAMAN (green hex-fire that hits groups) and TUNNEL BEHEMOTH (cave giant).'],
    ['F', 'trolls', 'IRON-HIDE TROLL (plated troll) and ANCIENT TROLL (the biggest thing on the field).'],
    ['P', 'Elites train at your stable once you have a forge. Titans train at the sanctum.'],
    ['B', 'Computer opponents now climb the tiers too, build trade halls and expand to new mines.'],
    ['B', "Added this WHAT'S NEW scroll."] ] },
  { v: '1.2', name: 'FAR HORIZONS', items: [
    ['B', 'BATTLE CODES: the downloaded game file can now play online. Host to get a 4-character code, friends type it to join. No account needed.'],
    ['B', 'If the player hosting a battle drops, another player takes over and the war goes on.'],
    ['B', 'LARGE MAPS (4x): Rohan and Mirkwood. EXTRA LARGE MAPS (8x, wide): Gondor and Mordor. They have extra mines and roads, and the minimap shows their true shape.'],
    ['B', 'Players who leave now hand their army to the AI within seconds instead of 20.'] ] },
  { v: '1.1', name: 'COUNCIL OF WAR', items: [
    ['B', 'ONLINE MULTIPLAYER on the shared Claude page: host or join battles of up to 4 armies, any mix of players and AI, with teams.'],
    ['B', 'War council lobby, chat (press Enter), AI takeover for dropped players and a warning if games drift out of sync.'] ] },
  { v: '1.0', name: 'FIRST MARCH', items: [
    ['B', '8 factions, 10 regions of Middle-earth, two campaigns, skirmish against the AI, veterancy, heroes and a chiptune soundtrack.'] ] }
];
const NEWS = { y: 0, drag: null, H: 0 };
function NEWS_SEEN() { return store.get('newsSeen', '') === NEWS_LOG[0].v; }
let PARCH = null;
function parchment(w, h) {
  if (PARCH && PARCH.width === w && PARCH.height === h) return PARCH;
  const pb = new PB(w, h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const n = fbm(x * 0.05, y * 0.05, 7, 3), e = Math.min(x, w - 1 - x) / 14, stain = vnoise(x * 0.02, y * 0.03, 11);
    let c = n < 0.42 ? '#cdb07a' : n < 0.55 ? '#d8bc86' : '#e2c896'; if (stain > 0.72) c = shade(c, 0.9);
    if (e < 1) c = shade(c, 0.62 + e * 0.38); if (hash2(x, y, 3) < 0.03) c = shade(c, 0.92);
    pb.set(x, y, c);
  }
  return PARCH = pb.canvas();
}
let ROLLER = null;
function roller(w) {
  if (ROLLER && ROLLER.width === w + 16) return ROLLER;
  const pb = new PB(w + 16, 12);
  pb.rect(8, 1, w, 10, (x, y) => y < 3 ? '#a87a4a' : y < 6 ? '#8a5e34' : y < 9 ? '#6a4626' : '#4a2e18');
  for (const x0 of [0, w + 8]) { pb.rect(x0 + 1, 0, 6, 12, (x, y) => y < 4 ? '#ffe080' : y < 8 ? '#e0b040' : '#a07020'); pb.set(x0 + 2, 1, '#ffffff'); }
  pb.outline('#1a0e06'); return ROLLER = pb.canvas();
}
function newsLayout(w) {
  const out = []; const ink = '#3a2410';
  for (const e of NEWS_LOG) {
    out.push({ k: 'ver', t: 'VERSION ' + e.v + '  -  ' + e.name, latest: e === NEWS_LOG[0], h: 26 });
    for (const it of e.items) {
      if (it[0] === 'H') out.push({ k: 'h', t: it[1], h: 16 });
      else if (it[0] === 'P') wrapTxt(it[1], w).forEach((l, i, a) => out.push({ k: 'p', t: l, h: i === a.length - 1 ? 13 : 9 }));
      else if (it[0] === 'B') wrapTxt(it[1], w - 12).forEach((l, i, a) => out.push({ k: 'b', t: l, first: i === 0, h: i === a.length - 1 ? 13 : 9 }));
      else if (it[0] === 'F') wrapTxt(it[2], w - 22).forEach((l, i, a) => out.push({ k: 'f', fk: it[1], t: l, first: i === 0, h: i === a.length - 1 ? 15 : 9 }));
    }
    out.push({ k: 'rule', h: 18 });
  }
  return out;
}
function screenNews(dt) {
  drawTitleBG(dt); ctx.globalAlpha = 0.6; fr(0, 0, VW, VH, '#000'); ctx.globalAlpha = 1;
  const x = 150, w = 340, top = 26, bot = 322, inner = w - 48;
  const L = newsLayout(inner); NEWS.H = L.reduce((a, b) => a + b.h, 0);
  const viewH = bot - top - 28, maxY = Math.max(0, NEWS.H - viewH + 20);
  // input: wheel, drag, keys
  if (MOUSE.wheel) { NEWS.y += MOUSE.wheel; MOUSE.wheel = 0; }
  if (KEYS.ArrowDown || KEYS.s) NEWS.y += 260 * dt; if (KEYS.ArrowUp || KEYS.w) NEWS.y -= 260 * dt;
  if (KP.PageDown || KP[' ']) NEWS.y += viewH * 0.85; if (KP.PageUp) NEWS.y -= viewH * 0.85; if (KP.Home) NEWS.y = 0; if (KP.End) NEWS.y = maxY;
  if (MOUSE.lp && MOUSE.x > x && MOUSE.x < x + w && MOUSE.y > top && MOUSE.y < bot) NEWS.drag = { my: MOUSE.y, y0: NEWS.y };
  if (NEWS.drag) { if (MOUSE.l) NEWS.y = NEWS.drag.y0 - (MOUSE.y - NEWS.drag.my); else NEWS.drag = null; }
  NEWS.y = clamp(NEWS.y, 0, maxY);
  // scroll body
  ctx.globalAlpha = 0.45; fr(x + 6, top + 10, w, bot - top - 4, '#000'); ctx.globalAlpha = 1;
  const par = parchment(w, bot - top - 8); ctx.drawImage(par, x, top + 4);
  ctx.save(); ctx.beginPath(); ctx.rect(x + 4, top + 12, w - 8, bot - top - 24); ctx.clip();
  let yy = top + 22 - Math.round(NEWS.y); const lx = x + 24;
  txt("WHAT'S NEW", x + w / 2, yy - 4, '#6a1a10', 'c', 2, null); yy += 22;
  txt('A CHRONICLE OF CHANGES TO THE WAR', x + w / 2, yy - 4, '#5a3a20', 'c', 1, null); yy += 16;
  for (const it of L) {
    if (yy > bot + 20) break;
    if (yy + it.h >= top) {
      if (it.k === 'ver') { fr(lx - 6, yy - 3, inner + 12, 14, '#6a1a10'); fr(lx - 6, yy - 3, inner + 12, 1, '#9a3a20'); txt(it.t, lx, yy, '#f4e0b0', 'l', 1, null); if (it.latest) { fr(lx + inner - 40, yy - 1, 44, 10, '#e0b040'); txt('LATEST', lx + inner - 18, yy, '#3a1a08', 'c', 1, null); } }
      else if (it.k === 'h') txt(it.t, lx, yy + 3, '#7a2a14', 'l', 1, null);
      else if (it.k === 'p') txt(it.t, lx, yy, '#3a2410', 'l', 1, null);
      else if (it.k === 'b') { if (it.first) { fr(lx + 2, yy + 2, 3, 3, '#7a2a14'); } txt(it.t, lx + 12, yy, '#3a2410', 'l', 1, null); }
      else if (it.k === 'f') { if (it.first) ctx.drawImage(emblem(it.fk), 0, 0, 24, 26, lx, yy - 2, 12, 13); txt(it.t, lx + 18, yy, '#3a2410', 'l', 1, null); }
      else if (it.k === 'rule') { for (let i = 0; i < inner; i += 4) fr(lx + i, yy + 6, 2, 1, '#9a7a50'); fr(lx + inner / 2 - 3, yy + 4, 6, 5, '#7a2a14'); }
    }
    yy += it.h;
  }
  txt('- END OF THE CHRONICLE -', x + w / 2, yy + 6, '#7a5a38', 'c', 1, null);
  ctx.restore();
  // rollers + scroll knob
  const R = roller(w); ctx.drawImage(R, x - 8, top - 2); ctx.drawImage(R, x - 8, bot - 10);
  if (maxY > 0) { const th = bot - top - 40, ky = top + 16 + Math.round((th - 14) * NEWS.y / maxY); fr(x + w - 9, top + 16, 3, th, 'rgba(90,50,20,0.35)'); fr(x + w - 11, ky, 7, 14, '#8a1a10'); fr(x + w - 10, ky + 1, 5, 2, '#c84030'); }
  txt('SCROLL: MOUSE WHEEL, DRAG OR ARROW KEYS', VW / 2, bot + 12, '#a89c88', 'c');
  if (uiButton(16, VH - 30, 80, 20, 'BACK', MTH) || KP.Escape) SCREEN = 'title';
}

function noteGlyph(x, y, c) { const b = Math.sin(ST * 6) > 0 ? 0 : 1; fr(x, y + 4 + b, 3, 2, c); fr(x + 2, y - 1 + b, 1, 6, c); fr(x + 3, y - 1 + b, 2, 1, c); fr(x + 4, y + b, 1, 1, c); }

function factionShowcase(fk) { const F = FACTIONS[fk]; const ks = Object.keys(F.units).filter(k => { const u = F.units[k]; return u.role !== 'worker' && !u.summon && u.role !== 'titan' && u.role !== 'hero'; }); return ks.slice(0, 5).concat([F.hero]); }

function drawGraphs(x, y, w, h, th) {
  const H = G.hist; if (!H || H.t.length < 2) { txt('NOT ENOUGH HISTORY FOR GRAPHS YET', x + w / 2, y + 90, '#c8c0b0', 'c'); return; }
  const kinds = [['g', 'GOLD EARNED'], ['a', 'ARMY VALUE'], ['k', 'KILLS']]; const sel = G.over.gk || 'a';
  kinds.forEach(([k, lab], i) => { if (uiButton(x + w - 12 - (3 - i) * 92, y + 8, 88, 14, lab, th, { id: 'gk' + k, col: sel === k ? '#ffe890' : undefined })) G.over.gk = k; });
  const gx = x + 46, gy = y + 30, gw = w - 64, gh = h - 98; fr(gx, gy, gw, gh, '#0c0a08'); sr(gx - 1, gy - 1, gw + 2, gh + 2, th.dark);
  let mx = 1; for (const p of H.p) for (const v of p[sel]) mx = Math.max(mx, v); const nice = v => { const e = Math.pow(10, Math.floor(Math.log10(v))); for (const m of [1, 2, 2.5, 5, 10]) if (m * e >= v) return m * e; return v; }; mx = nice(mx);
  const T = H.t[H.t.length - 1] || 1;
  for (let i = 0; i <= 4; i++) { const yy = Math.round(gy + gh - gh * i / 4); ctx.globalAlpha = 0.3; fr(gx, yy, gw, 1, '#5a5048'); ctx.globalAlpha = 1; txt(String(Math.round(mx * i / 4)), gx - 4, yy - 3, '#8a8070', 'r'); }
  const step = T > 1500 ? 300 : T > 600 ? 120 : 60; for (let t = 0; t <= T; t += step) { const xx = Math.round(gx + gw * t / T); txt(Math.floor(t / 60) + 'M', xx, gy + gh + 4, '#8a8070', 'c'); }
  ctx.save(); ctx.beginPath(); ctx.rect(gx, gy, gw, gh); ctx.clip();
  G.players.forEach((P, i) => { const v = H.p[i][sel]; ctx.strokeStyle = '#000'; ctx.lineWidth = P.human ? 4 : 3; const path = () => { ctx.beginPath(); v.forEach((val, j) => { const px = gx + gw * H.t[j] / T, py = gy + gh - gh * val / mx; if (j) ctx.lineTo(px, py); else ctx.moveTo(px, py); }); ctx.stroke(); }; path(); ctx.strokeStyle = P.col; ctx.lineWidth = P.human ? 2 : 1; path(); });
  ctx.restore();
  let lx = gx; G.players.forEach(P => { const lab = P.F.short + (P.human ? ' (YOU)' : ''); fr(lx, gy + gh + 17, 8, 3, P.col); txt(lab, lx + 11, gy + gh + 15, '#d8d0c0'); lx += lab.length * 6 + 24; });
}

let TITLE_SAVE = undefined;
