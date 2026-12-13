// ===================== MAIN: boot, input, loop =====================
function fitCanvas() {
  const s = Math.min(window.innerWidth / VW, window.innerHeight / VH); const si = s >= 2 ? Math.floor(s * 4) / 4 : s;
  cv.style.width = Math.round(VW * si) + 'px'; cv.style.height = Math.round(VH * si) + 'px';
  const sc = document.getElementById('scan'); if (sc) { sc.style.width = cv.style.width; sc.style.height = cv.style.height; sc.style.backgroundSize = '100% ' + (si * 2).toFixed(2) + 'px'; }
}
function mpos(e) { const r = cv.getBoundingClientRect(); MOUSE.x = clamp(Math.floor((e.clientX - r.left) / r.width * VW), 0, VW - 1); MOUSE.y = clamp(Math.floor((e.clientY - r.top) / r.height * VH), 0, VH - 1); }
function boot() {
  cv = document.getElementById('c'); ctx = gctx(cv); cv.width = VW; cv.height = VH;
  initFont(); initCursors(); fitCanvas(); window.addEventListener('resize', fitCanvas);
  cv.addEventListener('mousemove', e => { mpos(e); MOUSE.in = true; });
  cv.addEventListener('mouseenter', e => { MOUSE.in = true; });
  cv.addEventListener('mouseleave', () => { MOUSE.in = false; });
  cv.addEventListener('mousedown', e => { mpos(e); MOUSE.in = true; auInit(); if (e.button === 0) { MOUSE.l = true; MOUSE.lp = true; MOUSE.lpx = MOUSE.x; MOUSE.lpy = MOUSE.y; } if (e.button === 2) { MOUSE.r = true; MOUSE.rp = true; } if (e.button === 1) { MOUSE.m = true; e.preventDefault(); } });
  window.addEventListener('mouseup', e => { if (e.button === 0 && MOUSE.l) { MOUSE.l = false; MOUSE.lr = true; } if (e.button === 2 && MOUSE.r) { MOUSE.r = false; MOUSE.rr = true; } if (e.button === 1) MOUSE.m = false; });
  cv.addEventListener('contextmenu', e => e.preventDefault());
  cv.addEventListener('wheel', e => { if (SCREEN === 'news') MOUSE.wheel += e.deltaY * 0.5; if (SCREEN === 'game' && G) { if (e.shiftKey) { G.cam.y += Math.sign(e.deltaY) * 40 / ZOOM; clampCam(); } else if (MOUSE.y < VIEW_H && !HUD.bigmap) { MOUSE.zacc = (MOUSE.zacc || 0) + e.deltaY; if (Math.abs(MOUSE.zacc) >= 80) { setZoom(MOUSE.zacc < 0 ? 1 : -1); MOUSE.zacc = 0; } } if (e.deltaX) { G.cam.x += Math.sign(e.deltaX) * 40 / ZOOM; clampCam(); } } e.preventDefault(); }, { passive: false });
  window.addEventListener('keydown', e => {
    if (TEXTIN && SCREEN === 'game') { textKey(e); e.preventDefault(); return; }
    if (MP.edit) { mpEditKey(e); e.preventDefault(); return; }
    if (MP.chatOpen) { if (e.key === 'Enter') { mpSay(MP.chatBuf); MP.chatOpen = false; } else if (e.key === 'Escape') MP.chatOpen = false; else if (e.key === 'Backspace') MP.chatBuf = MP.chatBuf.slice(0, -1); else if (e.key.length === 1 && MP.chatBuf.length < 60) MP.chatBuf += e.key; e.preventDefault(); return; }
    if (e.key === 'Enter' && MP.gr && (SCREEN === 'mpgame' || (SCREEN === 'game' && MP.on))) { MP.chatOpen = true; MP.chatBuf = ''; e.preventDefault(); return; }
    const k = e.key.length === 1 ? e.key.toLowerCase() : e.key; if (!KEYS[k]) KP[k] = true; KEYS[k] = true;
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' ', 'F10', 'Tab'].includes(e.key) || (e.ctrlKey && /^[0-9]$/.test(e.key))) e.preventDefault();
    auInit();
  });
  window.addEventListener('keyup', e => { const k = e.key.length === 1 ? e.key.toLowerCase() : e.key; KEYS[k] = false; if (e.key === 'Shift') KEYS.Shift = false; });
  window.addEventListener('blur', () => { for (const k in KEYS) KEYS[k] = false; MOUSE.l = MOUSE.r = MOUSE.m = false; });
  saveOpts(); mpInit();
  requestAnimationFrame(frame);
}
let LAST = performance.now(), ACC = 0, FPS = 60;
function frame(now) {
  if (SCREEN !== 'game' && WXSND) weatherStop();
  const dt = Math.min(0.1, (now - LAST) / 1000); LAST = now; ST += dt; FPS = FPS * 0.95 + (1 / Math.max(dt, 0.001)) * 0.05;
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.imageSmoothingEnabled = false;
  try {
    switch (SCREEN) {
      case 'splash': screenSplash(dt); break;
      case 'title': screenTitle(dt); break;
      case 'skirmish': screenSkirmish(dt); break;
      case 'campaign': screenCampaign(dt); break;
      case 'options': screenOptions(dt); break;
      case 'manual': screenManual(dt); break;
      case 'loading': screenLoading(dt); break;
      case 'mp': screenMP(dt); break;
      case 'news': screenNews(dt); break;
      case 'mpgame': screenMPGame(dt); break;
      case 'game': gameFrame(dt); break;
    }
  } catch (err) { console.error(err); window.__err = (window.__err || []).concat(String(err && err.stack || err)); }
  drawCursor();
  uiAfterFrame();
  MOUSE.lp = MOUSE.lr = MOUSE.rp = MOUSE.rr = false; KP = {};
  requestAnimationFrame(frame);
}
function gameFrame(dt) {
  if (!G) { SCREEN = 'title'; return; }
  const overlay = HUD.menu || (G.over && G.over.t > 2.2 && !G.over.watch);
  if (!overlay && !TEXTIN) { if (HUD.tech) { if (KP.g || KP.Escape) HUD.tech = false; } else gameInput(dt); }
  if (!G) return;
  if (MP.on && MP.g) mpAdvance(dt);
  else if (!G.paused) { ACC += dt * G.speed; let n = 0; while (ACC >= TICK && n < 8) { stepGame(); ACC -= TICK; n++; } if (n >= 8) ACC = 0; autosaveTick(); }
  ambientUpdate(dt);
  renderWorld(dt);
  weatherDraw(dt);
  drawHUD();
  if (HUD.bigmap && G && !HUD.menu) drawBigMap();
  if (HUD.tech && G && !HUD.menu) drawTechTree(G.players[G.human], G.players[G.human].F.theme);
  if (TEXTIN && G) drawTextIn(G.players[G.human].F.theme);
  if (MP.on && MP.g) { mpWaitingBanner(); if (MP.chatOpen) { uiPanel(6, VIEW_H - 26, 320, 16, MTH); txt('SAY: ' + MP.chatBuf + (Math.floor(ST * 3) % 2 ? '_' : ''), 12, VIEW_H - 21, '#ffffff'); } }
  if (HUD.menu) drawPauseMenu();
  else if (G && G.over && !G.over.watch) drawEndScreen(dt);
  else if (G && G.over && G.over.watch) { txt(G.over.win ? 'VICTORY' : 'DEFEAT', VW / 2, 22, '#ffe060', 'c', 2); if (uiButton(VW / 2 - 50, 40, 100, 16, 'REPORT', MTH)) G.over.watch = false; }
}
function drawCursor() {
  if (!MOUSE.in) return; let c = CURSORS.arrow, ox = 1, oy = 1;
  if (SCREEN === 'game' && G && !HUD.menu && !(G.over && !G.over.watch)) {
    if (HUD.edge) {
      const [mx, my] = HUD.edge; const x = MOUSE.x, y = MOUSE.y; ctx.fillStyle = '#ffd040';
      const a = Math.atan2(my, mx); ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.fillStyle = '#000'; ctx.fillRect(-7, -5, 12, 10); ctx.fillStyle = '#ffd040'; for (let i = 0; i < 6; i++) ctx.fillRect(-6 + i, -4 + i * 0.7, 1, 8 - i * 1.4); ctx.restore(); return;
    }
    const inView = MOUSE.y < VIEW_H && MOUSE.y > 13; const own = selOwn(); const units = own.filter(e => e.k === 'u'); const h = HUD.hoverE;
    if (inView) {
      if (HUD.place) { c = CURSORS.build; ox = 7; oy = 7; }
      else if (HUD.amode || HUD.power) { c = CURSORS.attack; ox = 8; oy = 8; }
      else if (h && units.length && h.k !== 'm' && isEnemy(G.human, h.owner)) { c = CURSORS.attack; ox = 8; oy = 8; }
      else if (h && h.k === 'm' && units.some(u => u.def.role === 'worker')) { c = CURSORS.gather; ox = 8; oy = 8; }
      else if (h && h.k === 'b' && h.owner === G.human && h.built < 1 && units.some(u => u.def.role === 'worker')) { c = CURSORS.build; ox = 7; oy = 7; }
      else if (h) { c = CURSORS.select; ox = 8; oy = 8; }
      else if (units.length) { c = CURSORS.move; ox = 8; oy = 6; }
    }
  }
  ctx.drawImage(c, MOUSE.x - ox, MOUSE.y - oy);
}
window.addEventListener('load', boot);
