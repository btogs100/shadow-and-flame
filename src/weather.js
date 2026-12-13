// ===================== WEATHER: deterministic regional weather with gameplay effects =====================
// The schedule is generated from the game seed, so every multiplayer client sees exactly the same storms.
const WEATHER = {
  rain: { name: 'RAIN', desc: 'RANGED UNITS DEAL 8% LESS DAMAGE.', rng: 0.08, sight: 0, slow: 0, tint: '#1a2430', ta: 0.16 },
  storm: { name: 'THUNDERSTORM', desc: 'SIGHT -2, RANGED UNITS DEAL 15% LESS DAMAGE.', rng: 0.15, sight: 2, slow: 0, tint: '#101824', ta: 0.3 },
  snow: { name: 'SNOWFALL', desc: 'UNITS MOVE 12% SLOWER. DWARVES AND SNOW TROLLS DO NOT MIND.', rng: 0, sight: 1, slow: 0.12, tint: '#c8d4e0', ta: 0.1 },
  blizzard: { name: 'BLIZZARD', desc: 'SIGHT -3, UNITS MOVE 25% SLOWER. DWARVES AND SNOW TROLLS DO NOT MIND.', rng: 0.05, sight: 3, slow: 0.25, tint: '#dce4ee', ta: 0.24 },
  fog: { name: 'THICK FOG', desc: 'SIGHT -3 FOR EVERYONE. A GOOD TIME FOR AMBUSHES.', rng: 0, sight: 3, slow: 0, tint: '#8a9488', ta: 0.22 },
  ash: { name: 'ASH-FALL', desc: 'SIGHT -2. THE SHADOW FACTIONS FIGHT 10% HARDER UNDER THE DARK CLOUD.', rng: 0, sight: 2, slow: 0, tint: '#2a1410', ta: 0.3, evil: 0.1 }
};
const REGION_WEATHER = { shire: ['rain'], rivendell: ['rain', 'fog'], trollshaws: ['rain', 'storm'], misty: ['snow', 'blizzard'], erebor: ['snow', 'snow', 'blizzard'], mirkwood: ['fog', 'rain'], rohan: ['rain', 'storm'], gondor: ['rain', 'storm', 'storm'], deadmarsh: ['fog', 'fog', 'rain'], mordor: ['ash'] };
function weatherInit() {
  const kinds = REGION_WEATHER[G.cfg.region] || ['rain'], R = mulberry32((G.cfg.seed | 0) * 7919 + 13), segs = []; let t = 90 + R() * 120;
  if (G.cfg.weather !== false) for (let i = 0; i < 40; i++) { const k = kinds[Math.floor(R() * kinds.length)], d = 55 + R() * 75; segs.push({ k, a: t, b: t + d }); t += d + 100 + R() * 140; }
  G.wx = { segs, k: null, I: 0, cur: null };
}
// called once per tick: intensity ramps up and down over 8 seconds at each end of a weather spell
function weatherTick() {
  const W = G.wx; if (!W) return; const t = G.time; let s = null; for (const q of W.segs) { if (t < q.a - 1) break; if (t <= q.b + 8) { s = q; break; } }
  let I = 0; if (s) I = clamp(Math.min((t - s.a) / 8, (s.b + 8 - t) / 8), 0, 1);
  if (s && s !== W.cur && I > 0) { W.cur = s; W.k = s.k; const D = WEATHER[s.k]; msg('WEATHER: ' + D.name + ' - ' + D.desc, '#b8d0e8'); if (AU.ctx) { if (s.k === 'storm') sfx('boom', 0.4, 0.3); } }
  if (!s && W.cur) { W.cur = null; msg('THE WEATHER CLEARS', '#b8d0e8'); }
  W.I = I; if (!s) W.k = null;
}
function wxD() { const W = G.wx; return W && W.k && W.I > 0 ? WEATHER[W.k] : null; }
function wxSight() { const D = wxD(); return D ? Math.round(D.sight * G.wx.I) : 0; }
function wxSpd(u) { const D = wxD(); if (!D || !D.slow) return 1; if (u.def.f === 'erebor' || u.def.key === 'snow') return 1; return 1 - D.slow * G.wx.I; }
function wxDmg(u) { const D = wxD(); if (!D) return 1; let m = 1; if (D.rng && u.def.rng > 0) m *= 1 - D.rng * G.wx.I; if (D.evil && FACTIONS[u.def.f].side === 'evil') m *= 1 + D.evil * G.wx.I; return m; }
// ---------------- visuals and sound (not part of the simulation) ----------------
const WXP = []; let WXFLASH = 0, WXTHUNDER = 0, WXSND = null, WXFOG = null;
function weatherDraw(dt) {
  const D = wxD(), I = D ? G.wx.I : 0, k = D ? G.wx.k : null;
  weatherSound(k, I, dt);
  if (!D) { WXP.length = 0; return; }
  ctx.globalAlpha = D.ta * I; fr(0, 0, VW, VIEW_H, D.tint); ctx.globalAlpha = 1;
  const want = Math.round(I * ({ rain: 140, storm: 260, snow: 110, blizzard: 320, fog: 0, ash: 120 })[k]);
  while (WXP.length < want) WXP.push({ x: Math.random() * (VW + 80) - 40, y: Math.random() * VIEW_H, v: 0.6 + Math.random() * 0.8, p: Math.random() * 6.28, s: Math.random() });
  if (WXP.length > want) WXP.length = want;
  for (const q of WXP) {
    q.p += dt;
    if (k === 'rain' || k === 'storm') { const sp = (k === 'storm' ? 420 : 320) * q.v; q.y += sp * dt; q.x -= sp * 0.25 * dt; if (q.y > VIEW_H) { if (Math.random() < 0.35) { ctx.globalAlpha = 0.5; fr(q.x - 1, VIEW_H - 2 - Math.random() * (VIEW_H - 20), 3, 1, '#a8c0d8'); ctx.globalAlpha = 1; } q.y = -8; q.x = Math.random() * (VW + 80); } ctx.globalAlpha = 0.45 * I; fr(Math.round(q.x), Math.round(q.y), 1, k === 'storm' ? 6 : 4, '#a8c4e0'); fr(Math.round(q.x) - 1, Math.round(q.y) + (k === 'storm' ? 6 : 4), 1, 2, '#a8c4e0'); ctx.globalAlpha = 1; }
    else if (k === 'snow' || k === 'blizzard') { const wind = k === 'blizzard' ? 160 : 14; q.y += (k === 'blizzard' ? 60 : 22) * q.v * dt; q.x += (Math.sin(q.p * 1.3) * 10 - wind) * dt; if (q.y > VIEW_H) q.y = -4; if (q.x < -10) q.x = VW + 10; if (q.x > VW + 10) q.x = -10; ctx.globalAlpha = 0.85 * I; fr(Math.round(q.x), Math.round(q.y), q.s > 0.6 ? 2 : 1, q.s > 0.6 ? 2 : 1, '#ffffff'); ctx.globalAlpha = 1; }
    else if (k === 'ash') { q.y += 14 * q.v * dt; q.x += (Math.sin(q.p) * 8 - 6) * dt; if (q.y > VIEW_H) q.y = -4; if (q.x < -10) q.x = VW + 10; ctx.globalAlpha = 0.8 * I; if (q.s < 0.12) fr(Math.round(q.x), Math.round(VIEW_H - q.y), 1, 1, '#ff8030'); else fr(Math.round(q.x), Math.round(q.y), q.s > 0.7 ? 2 : 1, 1, q.s > 0.4 ? '#5a504a' : '#2a2422'); ctx.globalAlpha = 1; }
  }
  if (k === 'fog') {
    if (!WXFOG) { WXFOG = mkC(160, 160); const x = WXFOG.getContext('2d'), g = x.createRadialGradient(80, 80, 4, 80, 80, 79); g.addColorStop(0, 'rgba(210,220,210,0.55)'); g.addColorStop(0.6, 'rgba(210,220,210,0.25)'); g.addColorStop(1, 'rgba(210,220,210,0)'); x.fillStyle = g; x.fillRect(0, 0, 160, 160); }
    ctx.globalAlpha = I; for (let i = 0; i < 9; i++) { const x = ((ST * (6 + i * 1.7) + i * 157) % (VW + 200)) - 100 + Math.sin(ST * 0.2 + i) * 30, y = (i * 47 + Math.sin(ST * 0.15 + i * 2) * 20) % VIEW_H - 30; ctx.drawImage(WXFOG, Math.round(x - 40), Math.round(y), 240, 120); } ctx.globalAlpha = 1;
  }
  if (k === 'storm') {
    WXTHUNDER -= dt; if (WXTHUNDER <= 0) { WXTHUNDER = 6 + Math.random() * 12; WXFLASH = 0.35; setTimeout(() => sfx('boom', 0.35 * I, 0.2), 400 + Math.random() * 900); }
    if (WXFLASH > 0) { ctx.globalAlpha = Math.min(0.55, WXFLASH * 1.6) * I; fr(0, 0, VW, VIEW_H, '#e8f0ff'); ctx.globalAlpha = 1; WXFLASH -= dt; }
  }
  if (k === 'ash' && Math.random() < dt * 0.05) { WXFLASH = 0.5; sfx('boom', 0.25, 0.2); }
  if (k === 'ash' && WXFLASH > 0) { ctx.globalAlpha = WXFLASH * 0.35; fr(0, 0, VW, VIEW_H, '#ff5010'); ctx.globalAlpha = 1; WXFLASH -= dt * 0.6; }
}
// a looping noise bed: hiss for rain, low howl for wind
function weatherSound(k, I, dt) {
  if (!AU.ctx || AU.ctx.state !== 'running') return;
  const want = k === 'rain' || k === 'storm' ? 'rain' : k === 'blizzard' || k === 'snow' || k === 'ash' ? 'wind' : null;
  if (WXSND && WXSND.kind !== want) { try { WXSND.g.gain.setTargetAtTime(0, AU.ctx.currentTime, 0.5); const s = WXSND.src; setTimeout(() => { try { s.stop(); } catch (e) { } }, 2000); } catch (e) { } WXSND = null; }
  if (!want) return;
  if (!WXSND) { const a = AU.ctx, src = a.createBufferSource(); src.buffer = AU.noise; src.loop = true; const f = a.createBiquadFilter(); if (want === 'rain') { f.type = 'highpass'; f.frequency.value = 1800; } else { f.type = 'bandpass'; f.frequency.value = 420; f.Q.value = 1.2; } const g = a.createGain(); g.gain.value = 0; src.connect(f); f.connect(g); g.connect(AU.sfx); src.start(); WXSND = { kind: want, src, f, g }; }
  const vol = (want === 'rain' ? (k === 'storm' ? 0.09 : 0.06) : k === 'blizzard' ? 0.12 : 0.05) * I;
  WXSND.g.gain.setTargetAtTime(vol, AU.ctx.currentTime, 0.3);
  if (want === 'wind') WXSND.f.frequency.setTargetAtTime(380 + Math.sin(ST * 0.7) * 140, AU.ctx.currentTime, 0.4);
}
function weatherStop() { if (WXSND) { try { WXSND.src.stop(); } catch (e) { } WXSND = null; } WXP.length = 0; }
// small indicator under the top bar while weather is active
function drawWeatherBadge() {
  const D = wxD(); if (!D) return; const s = D.name, w = s.length * 6 + 18; ctx.globalAlpha = 0.6; fr(VW / 2 - w / 2, 14, w, 10, '#000'); ctx.globalAlpha = 1;
  const k = G.wx.k, c = k === 'ash' ? '#ff8040' : k === 'fog' ? '#c8d0c8' : k === 'snow' || k === 'blizzard' ? '#ffffff' : '#90c0f0';
  fr(VW / 2 - w / 2 + 3, 16, 6, 6, c); txt(s, VW / 2 - w / 2 + 12, 16, c);
  if (MOUSE.y >= 14 && MOUSE.y < 24 && Math.abs(MOUSE.x - VW / 2) < w / 2) { const dw = D.desc.length * 6 + 10; ctx.globalAlpha = 0.85; fr(VW / 2 - dw / 2, 25, dw, 11, '#000'); ctx.globalAlpha = 1; txt(D.desc, VW / 2, 27, '#d8d0c0', 'c'); }
}
