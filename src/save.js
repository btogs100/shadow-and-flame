// ===================== SAVE / RESUME: full game-state snapshot in localStorage =====================
// Entities are written with references turned into ids ({$e}), unit definitions into {$d}, RNGs into {$r}.
// Loading rebuilds the map from its seed, then restores every entity, player and counter exactly.
const SAVE_KEY = 'save1';
const ENT_SKIP = { def: 1, B: 1, S: 1, spr: 1 };
function encV(v, depth) {
  if (v === null || v === undefined) return v;
  const t = typeof v; if (t === 'number') return Number.isFinite(v) ? v : null; if (t === 'string' || t === 'boolean') return v;
  if (t === 'function') return v.s !== undefined ? { $r: v.s } : undefined;
  if (depth > 8) return undefined;
  if (Array.isArray(v)) return v.map(x => { const e = encV(x, depth + 1); return e === undefined ? null : e; });
  if (v instanceof Uint8Array || v instanceof Int32Array || v instanceof Float32Array) return undefined;
  if (v instanceof Map || v instanceof Set) return undefined;
  if (typeof HTMLCanvasElement !== 'undefined' && v instanceof HTMLCanvasElement) return undefined;
  if (v.k && (v.k === 'u' || v.k === 'b' || v.k === 'm') && typeof v.id === 'number' && depth > 0) return G.byId.get(v.id) === v ? { $e: v.id } : null;
  if (v.role && v.key && v.f && typeof v.id === 'string' && UDEF[v.id] === v) return { $d: v.id };
  if (v.look && v.sz && v.id && v.name) return undefined; // building definition: rebuilt from type
  const o = {}; for (const k in v) { if (depth === 0 && ENT_SKIP[k]) continue; const e = encV(v[k], depth + 1); if (e !== undefined) o[k] = e; } return o;
}
function decV(v, byId) {
  if (v === null || typeof v !== 'object') return v;
  if (Array.isArray(v)) return v.map(x => decV(x, byId));
  if (v.$e !== undefined) return byId.get(v.$e) || null;
  if (v.$d !== undefined) return UDEF[v.$d] || null;
  if (v.$r !== undefined) { const f = mulberry32(0); f.s = v.$r; return f; }
  const o = {}; for (const k in v) o[k] = decV(v[k], byId); return o;
}
function b64(arr) { let s = ''; for (let i = 0; i < arr.length; i += 0x8000) s += String.fromCharCode.apply(null, arr.subarray(i, i + 0x8000)); return btoa(s); }
function unb64(str, n) { const s = atob(str), a = new Uint8Array(n); for (let i = 0; i < Math.min(n, s.length); i++) a[i] = s.charCodeAt(i); return a; }
function snapshot() {
  const ents = G.ents.filter(e => !e.remove).map(e => { const o = encV(e, 0); if (e.k === 'u') o.$def = e.def.id; return o; });
  const players = G.players.map(P => { const o = {}; for (const k in P) { if (k === 'F') continue; const e = encV(P[k], 1); if (e !== undefined) o[k] = e; } return o; });
  return {
    v: 2, at: Date.now(), cfg: G.cfg, sr: SR.s, time: G.time, tick: G.tick, nid: G.nid, human: G.human, speed: G.speed, lastAlert: G.lastAlert, alertPos: G.alertPos || null,
    cam: G.cam, ents, players, projs: G.projs.map(p => encV(p, 1)), scrap: G.scrap, roots: G.roots || [], planted: G.planted || [], hist: G.hist || null,
    groups: Object.fromEntries(Object.entries(G.groups).map(([k, a]) => [k, a.filter(alive).map(e => e.id)])), exp: b64(G.exp),
    wxCur: G.wx && G.wx.cur ? G.wx.segs.indexOf(G.wx.cur) : -1,
    info: { f: G.players[G.human].f, region: G.cfg.region, title: G.cfg.title, time: Math.floor(G.time) }
  };
}
function restore(S) {
  newGame(S.cfg);
  // wipe the freshly generated entities; keep the baked terrain and map
  G.ents = []; G.byId = new Map(); G.units = []; G.blds = []; G.minesL = []; G.bmap.fill(0);
  for (let i = 0; i < G.w * G.h; i++) G.block[i] = (T_BLOCK[G.M.t[i]] || G.M.dec[i] >= 0 || G.M.cliff[i]) ? 1 : 0;
  for (const [i, d, v] of S.planted || []) { G.M.dec[i] = d; G.M.decv[i] = v; G.block[i] = 1; }
  G.planted = (S.planted || []).slice();
  // pass 1: shells with ids, pass 2: fields with references resolved
  const byId = new Map(), shells = S.ents.map(o => { const e = { id: o.id, k: o.k }; byId.set(o.id, e); return e; });
  S.ents.forEach((o, i) => { const e = shells[i]; const d = decV(o, byId); Object.assign(e, d); delete e.$def; if (e.k === 'u') e.def = UDEF[o.$def]; });
  for (const e of shells) { if (e.k === 'b') e.B = bdef(e.fk, e.type); addEnt(e); }
  for (const m of G.minesL) markFoot(m, 2);
  for (const b of G.blds) if (alive(b)) markFoot(b, 2);
  G.players.forEach((P, i) => { const d = decV(S.players[i], byId); for (const k in d) P[k] = d[k]; P.F = FACTIONS[P.f]; });
  G.projs = (S.projs || []).map(p => decV(p, byId)); G.scrap = S.scrap || []; G.roots = S.roots || []; G.hist = S.hist || null;
  G.time = S.time; G.tick = S.tick; G.nid = S.nid; G.human = S.human; G.speed = S.speed || 1; G.lastAlert = S.lastAlert; G.alertPos = S.alertPos; G.cam = S.cam || G.cam;
  G.groups = {}; for (const k in S.groups || {}) G.groups[k] = S.groups[k].map(id => byId.get(id)).filter(Boolean);
  G.exp = unb64(S.exp, G.w * G.h); G.sel = []; G.msgs = []; G.parts = []; G.decals = []; G.ruins = []; G.marks = []; G.pings = [];
  if (G.wx) { G.wx.cur = S.wxCur >= 0 ? G.wx.segs[S.wxCur] : null; G.wx.k = G.wx.cur ? G.wx.cur.k : null; }
  SR.s = S.sr; recalcPop(); computeFog(); clampCam();
  msg('BATTLE RESUMED - ' + Math.floor(G.time / 60) + ':' + String(Math.floor(G.time % 60)).padStart(2, '0'), '#f0d070');
}
function canSave() { return G && !MP.on && !G.over && SCREEN === 'game'; }
function saveGame(quiet) {
  if (!canSave()) return false;
  try { const j = JSON.stringify(snapshot()); localStorage.setItem('sf_' + SAVE_KEY, j); if (!quiet) { msg('GAME SAVED', '#a0e080'); sfx('complete', 0.5); } return true; }
  catch (e) { if (!quiet) msg('COULD NOT SAVE: ' + String(e.message || e).slice(0, 40).toUpperCase(), '#ff7050'); return false; }
}
function savedInfo() { try { const j = localStorage.getItem('sf_' + SAVE_KEY); if (!j) return null; const S = JSON.parse(j); return S && S.v === 2 ? S : null; } catch (e) { return null; } }
function clearSave() { try { localStorage.removeItem('sf_' + SAVE_KEY); } catch (e) { } }
function resumeGame() {
  const S = savedInfo(); if (!S) return false;
  LOAD = { cfg: S.cfg, t: 0, stage: 0, tip: 'RESUMING YOUR BATTLE...', resume: S }; SCREEN = 'loading'; stopSong(); sfx('horn', 0.8); return true;
}
// autosave every minute of play, and whenever the tab is hidden or closed
let AUTOSAVE_T = 0;
function autosaveTick() { if (!canSave()) return; if (G.time - AUTOSAVE_T >= 60) { AUTOSAVE_T = G.time; saveGame(true); } }
window.addEventListener('pagehide', () => { if (canSave()) saveGame(true); });
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && canSave()) saveGame(true); });
