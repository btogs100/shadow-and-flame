// ===================== NET: online multiplayer over the artifact "room" capability =====================
// Deterministic lockstep: every client runs the same simulation; only player orders travel.
// Orders for turn T are published in each player's presence (latest-wins, re-sent until everyone has executed T).
const TURN = 4, DELAY = 3, WIN_BYTES = 3200;
const MP = {
  avail: null, room: null, user: null, names: {}, gr: null, gpeers: [], code: null, isHost: false, lob: null, lobJSON: '',
  me: { f: 'gondor', team: 0, col: 0 }, meJSON: '', chat: [], chatOpen: false, chatBuf: '', sayN: 0, lastSay: {}, on: false, g: null,
  err: '', startedGid: null, syncT: 0, hostSeen: 0, advT: 0, unsubs: [], mode: null, busy: false, edit: null, editBuf: '',
  name: store.get('name', 'COMMANDER ' + (10 + Math.floor(Math.random() * 90)))
};
function mpInit() {
  if (MP.avail !== null) return; MP.avail = 'checking';
  (async () => {
    try {
      if (!window.claude || typeof window.claude.use !== 'function') { MP.mode = 'peer'; MP.avail = true; return; }
      const [room, user] = await Promise.all([window.claude.use('room'), window.claude.use('user')]);
      MP.room = room; MP.user = user;
      if (room) { MP.mode = 'claude'; MP.avail = true; room.onPeers(() => { }, () => { MP.mode = 'peer'; }); } else { MP.mode = 'peer'; MP.avail = true; }
      setInterval(mpNames, 2500); mpNames();
    } catch (e) { MP.mode = 'peer'; MP.avail = true; }
  })();
}
async function mpNames() {
  if (!MP.user || typeof MP.user.profiles !== 'function') return;
  const want = new Set(); for (const p of (MP.room && MP.mode === 'claude' ? MP.room.peers() : []).concat(MP.gr ? MP.gr.peers() : [])) if (p.by && !MP.names[p.by]) want.add(p.by);
  if (!want.size) return;
  try { const ps = await MP.user.profiles([...want]); for (const id of want) { const n = ps && ps[id] && ps[id].name; if (n) MP.names[id] = cleanTxt(n).slice(0, 18); } } catch (e) { }
}
const FONT_OK = new Set(Object.keys(FONT_SRC));
function cleanTxt(s) { return normTxt(String(s || '')).split('').filter(ch => FONT_OK.has(ch)).join('').trim(); }
function peerName(p, slotIdx) { if (!p) return 'PLAYER ' + ((slotIdx || 0) + 1); const nm = p.presence && typeof p.presence.nm === 'string' ? cleanTxt(p.presence.nm).slice(0, 14) : ''; if (p.sameTab) return 'YOU'; return nm || (p.by && MP.names[p.by]) || (p.sameTab ? 'YOU' : 'PLAYER ' + ((slotIdx || 0) + 1)); }
function myPeerId() { const me = (MP.gr ? MP.gr.peers() : []).find(p => p.sameTab); return me ? me.peer : null; }
function rcode() { const a = 'abcdefghjkmnpqrstuvwxyz23456789'; let s = ''; for (let i = 0; i < 4; i++) s += a[Math.floor(Math.random() * a.length)]; return s; }

// ---------- lobby / war council ----------
async function mpOpen(code, asHost) {
  if (MP.mode === 'claude') return MP.room.join('sf-' + code);
  const ok = await loadPeerJS(); if (!ok) throw { code: 'nolib' };
  return peerRoom(code, asHost);
}
function mpErrText(e, joining) {
  const c = e && e.code; if (c === 'nolib') return 'COULD NOT LOAD THE NETWORK LIBRARY. CHECK YOUR INTERNET.';
  if (c === 'nogame') return 'NO BATTLE FOUND WITH THAT CODE.'; if (c === 'taken') return 'THAT CODE IS IN USE. TRY AGAIN.';
  if (c === 'network' || c === 'server-error' || c === 'socket-error' || c === 'timeout') return 'COULD NOT REACH THE MATCHMAKING SERVER.';
  if (c === 'browser-incompatible' || c === 'webrtc') return 'THIS BROWSER BLOCKS DIRECT CONNECTIONS.';
  return joining ? 'COULD NOT JOIN THAT BATTLE.' : 'COULD NOT OPEN A BATTLE. TRY AGAIN.';
}
async function mpHost() {
  if (MP.busy) return; MP.busy = true; MP.err = ''; let code, lastE;
  for (let k = 0; k < 3 && !MP.gr; k++) { code = rcode(); try { MP.gr = await mpOpen(code, true); } catch (e) { lastE = e; if (!e || e.code !== 'taken') break; } }
  MP.busy = false; if (!MP.gr) { MP.err = mpErrText(lastE, false); return; }
  MP.gr.presence({ nm: MP.name }).catch(() => { });
  MP.code = code; MP.isHost = true; MP.startedGid = null; MP.chat = [];
  MP.lob = { code, region: 'rohan', gold: 600, speed: 1, go: null, slots: [{ k: 'h', peer: null, f: MP.me.f, team: 0, col: 0 }, { k: 'open' }, { k: 'open' }, { k: 'x' }] };
  mpListen(); SCREEN = 'mpgame';
}
async function mpJoin(code) {
  code = String(code || '').toLowerCase(); MP.err = ''; if (!/^[a-z0-9]{4}$/.test(code)) { MP.err = 'BATTLE CODES ARE 4 LETTERS OR DIGITS.'; return; } if (MP.busy) return;
  MP.busy = true; try { MP.gr = await mpOpen(code, false); } catch (e) { MP.busy = false; MP.err = mpErrText(e, true); return; } MP.busy = false;
  MP.gr.presence({ nm: MP.name }).catch(() => { });
  MP.code = code; MP.isHost = false; MP.startedGid = null; MP.lob = null; MP.chat = []; MP.hostSeen = performance.now();
  mpListen(); MP.meJSON = ''; SCREEN = 'mpgame';
}
function mpListen() {
  MP.unsubs.forEach(f => { try { f(); } catch (e) { } }); MP.unsubs = [];
  MP.unsubs.push(MP.gr.onPeers(ch => { MP.gpeers = ch.peers; mpOnPeers(ch.peers); }, () => { MP.err = 'CONNECTION LOST'; }));
}
async function mpLeave() {
  const gr = MP.gr; MP.gr = null; MP.on = false; MP.g = null; MP.isHost = false; MP.lob = null; MP.chatOpen = false;
  MP.unsubs.forEach(f => { try { f(); } catch (e) { } }); MP.unsubs = [];
  try { if (MP.room && MP.mode === 'claude') await MP.room.presence({ host: null }); } catch (e) { }
  try { if (gr) await gr.leave(); } catch (e) { }
}
function hostPeer() { return MP.gpeers.find(p => p.presence && p.presence.lob && p.presence.lob.code === MP.code && !p.sameTab); }
function validLob(l) { return l && typeof l === 'object' && Array.isArray(l.slots) && l.slots.length === 4 && REGION[l.region] ? l : null; }
function curLob() { if (MP.isHost) return MP.lob; const h = hostPeer(); return h ? validLob(h.presence.lob) : null; }
function mpSync() {
  if (!MP.gr) return; const now = performance.now(); if (now - MP.syncT < 200) return; MP.syncT = now;
  const peers = MP.gr.peers(), mine = myPeerId();
  if (MP.isHost) {
    const L = MP.lob; if (mine) L.slots[0].peer = mine; L.slots[0].f = MP.me.f; L.slots[0].team = MP.me.team; L.slots[0].col = MP.me.col;
    for (let i = 1; i < 4; i++) { const s = L.slots[i]; if (s.k === 'h' && !peers.some(p => p.peer === s.peer)) L.slots[i] = { k: 'open' }; }
    for (const p of peers) {
      if (p.sameTab || !p.presence || !p.presence.me) continue; let i = L.slots.findIndex(s => s.k === 'h' && s.peer === p.peer);
      if (i < 0 && !L.go) { i = L.slots.findIndex(s => s.k === 'open'); if (i >= 0) L.slots[i] = { k: 'h', peer: p.peer, f: 'rohan', team: 0, col: i }; }
      if (i >= 0) { const m = p.presence.me; const s = L.slots[i]; if (FACTION_KEYS.includes(m.f)) s.f = m.f; if (Number.isInteger(m.team) && m.team >= 0 && m.team <= 4) s.team = m.team; if (Number.isInteger(m.col) && m.col >= 0 && m.col < 8) s.col = m.col; }
    }
    const j = JSON.stringify(L); if (j !== MP.lobJSON) { MP.lobJSON = j; MP.gr.presence({ lob: L }).catch(() => { }); }
    const open = L.slots.filter(s => s.k === 'open').length, n = L.slots.filter(s => s.k === 'h').length;
    if (MP.mode === 'claude') MP.room.presence({ host: L.go ? null : { code: L.code, n, open, map: L.region } }).catch(() => { });
  } else {
    const j = JSON.stringify(MP.me); if (j !== MP.meJSON) { MP.meJSON = j; MP.gr.presence({ me: MP.me }).catch(() => { }); }
    if (hostPeer()) MP.hostSeen = now;
    const L = curLob(); if (L && L.go && L.go.gid !== MP.startedGid && mine && L.slots.some(s => s.k === 'h' && s.peer === mine)) mpStart(L, mine);
  }
}
function mpCanStart(L) { const act = L.slots.filter(s => s.k === 'h' || s.k === 'ai'); const teams = new Set(act.map((s, i) => s.team ? 't' + s.team : 'f' + L.slots.indexOf(s))); return act.length >= 2 && teams.size >= 2; }
function mpHostStart() {
  const L = MP.lob; if (!mpCanStart(L)) return; const mine = myPeerId(); if (!mine) { MP.err = 'STILL CONNECTING...'; return; }
  L.slots[0].peer = mine; L.go = { gid: rcode() + rcode(), seed: 1 + Math.floor(Math.random() * 99999) };
  MP.lobJSON = JSON.stringify(L); MP.gr.presence({ lob: L }).catch(() => { }); if (MP.mode === 'claude') MP.room.presence({ host: null }).catch(() => { });
  mpStart(L, mine);
}
function mpStart(L, mine) {
  MP.startedGid = L.go.gid;
  const act = L.slots.map((s, i) => [s, i]).filter(([s]) => s.k === 'h' || s.k === 'ai');
  const slots = act.map(([s]) => ({ type: s.k === 'h' ? 'human' : 'ai', diff: s.d || 'normal', faction: s.f, team: s.team | 0, color: s.col | 0 }));
  const me = act.findIndex(([s]) => s.k === 'h' && s.peer === mine);
  const peerOf = {}, humans = []; act.forEach(([s], i) => { if (s.k === 'h') { peerOf[i] = s.peer; humans.push(i); } });
  MP.g = { gid: L.go.gid, me, humans, peerOf, ct: DELAY - 1, et: -1, my: new Map(), recv: {}, rct: {}, ret: {}, heard: {}, dropAt: {}, drops: [], pending: [], hashes: {}, myHash: null, waitT: 0, acc: 0, desync: false, pubT: 0, pubJSON: '' };
  for (const s of humans) { MP.g.recv[s] = new Map(); MP.g.rct[s] = DELAY - 1; MP.g.ret[s] = -1; MP.g.heard[s] = performance.now(); }
  MP.on = true;
  startLoading({ region: L.region, gold: L.gold, reveal: false, speed: L.speed || 1, seed: L.go.seed, slots, title: 'ONLINE BATTLE', mode: 'mp', mp: { me, code: L.code } });
}
function mpSay(text) {
  text = cleanTxt(text).slice(0, 60); if (!text || !MP.gr) return; MP.sayN++;
  MP.gr.presence({ say: { n: MP.sayN, t: text } }).catch(() => { });
  mpChatLine('YOU', text, '#ffffff');
}
function mpChatLine(who, t, col) { MP.chat.push({ who, t, col, at: performance.now() }); if (MP.chat.length > 30) MP.chat.shift(); if (SCREEN === 'game' && G) msg(who + ': ' + t, col); sfx('select', 0.4, 0.05); }
function mpOnPeers(peers) {
  for (const p of peers) {
    if (p.sameTab || !p.presence) continue; const pr = p.presence;
    const say = pr.say; if (say && Number.isInteger(say.n) && typeof say.t === 'string' && say.n > (MP.lastSay[p.peer] || 0)) {
      MP.lastSay[p.peer] = say.n; let col = '#c8e0ff', who = peerName(p);
      const g = MP.g; if (g && G) for (const s of g.humans) if (g.peerOf[s] === p.peer) { col = G.players[s].col; who = peerName(p, s); }
      mpChatLine(who, cleanTxt(say.t).slice(0, 60), col);
    }
    const g = MP.g; const m = pr.mp; if (!g || !m || m.gid !== g.gid) continue;
    const s = m.s; if (!g.humans.includes(s) || g.peerOf[s] !== p.peer || s === g.me) continue;
    g.heard[s] = performance.now();
    if (Number.isFinite(m.pt)) { g.echo = g.echo || {}; g.echo[s] = m.pt; }
    if (m.pe && Number.isFinite(m.pe[g.me])) { g.lastEcho = g.lastEcho || {}; if (m.pe[g.me] !== g.lastEcho[s]) { g.lastEcho[s] = m.pe[g.me]; const rtt = performance.now() - m.pe[g.me]; if (rtt >= 0 && rtt < 10000) { g.ping = g.ping || {}; g.ping[s] = g.ping[s] == null ? rtt : g.ping[s] * 0.7 + rtt * 0.3; } } }
    if (Number.isInteger(m.ct) && m.ct > g.rct[s]) {
      if (Array.isArray(m.c)) for (const e of m.c) if (Array.isArray(e) && Number.isInteger(e[0]) && e[0] > g.et && Array.isArray(e[1]) && !g.recv[s].has(e[0])) g.recv[s].set(e[0], e[1]);
      g.rct[s] = m.ct;
    }
    if (Number.isInteger(m.et)) g.ret[s] = Math.max(g.ret[s], m.et);
    if (Array.isArray(m.h) && g.hashes[m.h[0]] !== undefined && g.hashes[m.h[0]] !== m.h[1] && !g.desync) { g.desync = true; msg('WARNING: GAME OUT OF SYNC WITH ' + peerName(p, s), '#ff5040'); }
    if (Array.isArray(m.drop)) for (const d of m.drop) mpApplyDrop(d);
  }
}
function mpApplyDrop(d) {
  const g = MP.g; if (!d || !g.humans.includes(d.s) || d.s === g.me || g.dropAt[d.s] !== undefined || !Number.isInteger(d.u)) return;
  if (Array.isArray(d.c)) for (const e of d.c) if (Array.isArray(e) && Number.isInteger(e[0]) && e[0] > g.et && Array.isArray(e[1]) && !g.recv[d.s].has(e[0])) g.recv[d.s].set(e[0], e[1]);
  g.rct[d.s] = Math.max(g.rct[d.s], d.u); g.dropAt[d.s] = d.u; if (!g.drops.some(x => x.s === d.s)) g.drops.push(d);
}
// ---------- in-game lockstep ----------
function mpQueue(c) { const g = MP.g; if (g && g.pending.length < 40) g.pending.push(c); }
function mpActive(s, T) { const g = MP.g; return s !== g.me && !(g.dropAt[s] !== undefined && T > g.dropAt[s]); }
function mpBlocker(T) { const g = MP.g; for (const s of g.humans) if (mpActive(s, T) && T >= DELAY && g.rct[s] < T) return s; return -1; }
function mpMinPeerEt() { const g = MP.g; let m = g.et; for (const s of g.humans) if (s !== g.me && g.dropAt[s] === undefined) m = Math.min(m, g.ret[s]); return m; }
function mpCommit(T) {
  const g = MP.g, minE = mpMinPeerEt(); let bytes = 0; for (const [t, c] of g.my) { if (t <= minE) g.my.delete(t); else bytes += JSON.stringify(c).length + 8; }
  const out = []; while (g.pending.length) { const c = g.pending[0], b = JSON.stringify(c).length + 2; if (bytes + b > WIN_BYTES) break; bytes += b; out.push(g.pending.shift()); }
  g.my.set(T, out); g.ct = T;
}
function simHash() {
  let h = 7; for (const u of G.units) if (!u.dead) h = (Math.imul(h, 31) + u.id * 7 + Math.round(u.x * 64) * 13 + Math.round(u.y * 64) * 17 + Math.round(u.hp)) | 0;
  for (const b of G.blds) if (!b.dead) h = (Math.imul(h, 31) + b.id + Math.round(b.hp) + (b.owner + 3) * 101 + (b.hold || 0) * 7) | 0; for (const P of G.players) h = (Math.imul(h, 31) + Math.round(P.gold)) | 0; return h;
}
function mpAdvance(dt, maxTurns = 4) {
  const g = MP.g; if (!g || !G) return;
  g.acc = Math.min(g.acc + dt * G.speed, TURN * TICK * maxTurns);
  // catch up if peers are ahead of us
  let peerMax = g.et; for (const s of g.humans) if (s !== g.me && g.dropAt[s] === undefined) peerMax = Math.max(peerMax, g.ret[s]);
  if (peerMax - g.et > 2) g.acc = Math.max(g.acc, TURN * TICK * Math.min(maxTurns, peerMax - g.et));
  let n = 0, blocked = false;
  while (g.acc >= TURN * TICK && n < maxTurns) {
    const T = g.et + 1;
    if (mpBlocker(T) >= 0) { blocked = true; break; }
    mpCommit(T + DELAY);
    for (let s = 0; s < G.players.length; s++) {
      if (g.dropAt[s] !== undefined && T === g.dropAt[s] + 1) { const P = G.players[s]; P.human = false; P.ai = aiNew(P); msg(P.F.short + ' (' + P.cname + ') LEFT - THE AI TAKES COMMAND', '#e0c060'); }
      const cmds = s === g.me ? g.my.get(T) : (g.recv[s] ? g.recv[s].get(T) : null);
      if (cmds) for (const c of cmds) { try { execCmd(s, c); } catch (e) { } }
      if (g.recv[s]) g.recv[s].delete(T);
    }
    for (let i = 0; i < TURN; i++) stepGame();
    g.et = T; g.acc -= TURN * TICK; n++;
    if (T % 30 === 0) { const h = simHash(); g.hashes[T] = h; g.myHash = [T, h]; for (const k in g.hashes) if (+k < T - 300) delete g.hashes[k]; }
  }
  g.waitT = blocked ? g.waitT + dt : 0;
  if (blocked) { const s = mpBlocker(g.et + 1); if (s >= 0 && mpAuthority()) { const gone = !MP.gpeers.some(q => q.peer === g.peerOf[s]); g.goneT = gone ? (g.goneT || 0) + dt : 0;
    if ((gone && g.goneT > 5 && g.waitT > 5) || (g.waitT > 20 && performance.now() - g.heard[s] > 15000)) mpDrop(s); } }
  mpPublish();
}
function mpAuthority() { const g = MP.g; for (const s of g.humans) { if (g.dropAt[s] !== undefined) continue; if (s === g.me) return true; if (performance.now() - g.heard[s] < 6000) return false; } return false; }
function mpDrop(s) {
  const g = MP.g; if (g.dropAt[s] !== undefined) return; const minE = mpMinPeerEt();
  const c = []; for (const [t, v] of g.recv[s]) if (t > minE && v.length) c.push([t, v]);
  const d = { s, u: g.rct[s], c }; if (JSON.stringify(d).length > 2000) d.c = c.slice(-4);
  mpApplyDrop(d);
}
function mpPublish(force) {
  const g = MP.g; if (!g || !MP.gr) return; const now = performance.now(); if (!force && now - g.pubT < 60) return;
  const minE = mpMinPeerEt(); const c = []; for (const [t, v] of g.my) if (t > minE && v.length) c.push([t, v]);
  if (!g.pingT || now - g.pingT > 1000) { g.pingT = now; g.pt = Math.round(now); }
  const m = { gid: g.gid, s: g.me, ct: g.ct, et: g.et, c, h: g.myHash, drop: g.drops.length ? g.drops : undefined, pt: g.pt, pe: g.echo || undefined };
  const j = JSON.stringify(m); if (j === g.pubJSON && now - g.pubT < 1500) return; g.pubJSON = j; g.pubT = now;
  MP.gr.presence({ mp: m }).catch(() => { });
}
// keep the lockstep alive while the tab is in the background (rAF stops there)
let MP_BG_T = performance.now();
setInterval(() => { const now = performance.now(), dt = (now - MP_BG_T) / 1000; MP_BG_T = now; if (document.hidden && MP.on && SCREEN === 'game' && G) mpAdvance(Math.min(dt, 2), 12); }, 200);
function mpWaitingBanner() {
  const g = MP.g; if (!g || g.waitT < 0.6) return; const s = mpBlocker(g.et + 1); if (s < 0) return;
  const p = MP.gpeers.find(q => q.peer === g.peerOf[s]); const nm = p ? peerName(p, s) : 'PLAYER ' + (s + 1);
  uiPanel(170, 40, 300, 46, MTH); txt('WAITING FOR ' + nm + '...', 320, 50, '#ffe890', 'c'); txt(Math.floor(g.waitT) + 'S', 320, 62, '#c8c0b0', 'c');
  if (g.waitT > 8 && mpAuthority()) { if (uiButton(260, 70, 120, 13, 'GIVE ARMY TO AI', MTH, { id: 'drop' })) mpDrop(s); }
}

// ---------- screens ----------
function screenMP(dt) {
  drawTitleBG(dt); ctx.globalAlpha = 0.55; fr(0, 0, VW, VH, '#000'); ctx.globalAlpha = 1;
  txt('MULTIPLAYER', VW / 2, 8, MTH.glow, 'c', 2); mpInit();
  const x = 110, y = 40, w = 420, h = 260; uiPanel(x, y, w, h, MTH, 'THE WAR ROOM');
  if (MP.mode === 'peer') { screenMPPeer(x, y, w, h); }
  else if (MP.avail === 'checking' || MP.avail === null) { txt('CONNECTING TO THE WAR ROOM' + '...'.slice(0, 1 + Math.floor(ST * 3) % 3), VW / 2, y + 110, MTH.text, 'c'); }
  else if (!MP.avail) {
    const lines = ['ONLINE PLAY NEEDS THE SHARED CLAUDE VERSION OF THIS GAME.', '', 'OPEN THE GAME FROM ITS CLAUDE ARTIFACT LINK, SHARE IT WITH YOUR FRIENDS, AND HAVE THEM OPEN IT TOO. EVERYONE ON THE PAGE CAN HOST OR JOIN BATTLES HERE.', '', 'THE DOWNLOADED HTML FILE CANNOT CONNECT TO OTHER PLAYERS, BUT SKIRMISH AND CAMPAIGN WORK EVERYWHERE.'];
    let yy = y + 30; for (const l of lines) { for (const q of wrapTxt(l, w - 40)) { txt(q, VW / 2, yy, l.startsWith('ONLINE') ? MTH.glow : '#d8d0c0', 'c'); yy += 10; } if (!l) yy += 2; }
  } else {
    const peers = MP.room.peers(); txt('COMMANDERS ON THIS PAGE: ' + peers.length, x + 16, y + 14, '#c8c0b0');
    const games = peers.filter(p => !p.sameTab && p.presence && p.presence.host && typeof p.presence.host.code === 'string' && /^[a-z0-9]{4}$/.test(p.presence.host.code));
    txt('OPEN BATTLES', x + 16, y + 30, MTH.glow);
    if (!games.length) txt('NO OPEN BATTLES YET. HOST ONE AND INVITE YOUR FRIENDS!', VW / 2, y + 90, '#a89c88', 'c');
    games.slice(0, 7).forEach((p, i) => {
      const H = p.presence.host, yy = y + 42 + i * 26; fr(x + 14, yy, w - 28, 22, shade(MTH.base, 0.7)); sr(x + 14, yy, w - 28, 22, MTH.dark);
      txt(peerName(p) + "'S BATTLE", x + 22, yy + 4, '#ffe890'); txt((REGION[H.map] ? REGION[H.map].name : '?') + '   ' + (H.n | 0) + ' PLAYER(S)   ' + (H.open | 0) + ' SEAT(S) FREE', x + 22, yy + 13, '#c8c0b0');
      if (uiButton(x + w - 84, yy + 3, 62, 16, (H.open | 0) > 0 ? 'JOIN' : 'FULL', MTH, { id: 'j' + p.peer, disabled: (H.open | 0) <= 0 })) mpJoin(H.code);
    });
    if (uiButton(x + w / 2 - 70, y + h - 54, 140, 22, 'HOST NEW BATTLE', MTH, { col: '#ffe890' })) mpHost();
  }
  if (MP.err) txt(MP.err, VW / 2, y + h - 22, '#ff7050', 'c');
  if (uiButton(x + 16, y + h - 28, 80, 18, 'BACK', MTH) || (KP.Escape && !MP.chatOpen)) { SCREEN = 'title'; MP.err = ''; }
}
function screenMPGame(dt) {
  drawTitleBG(dt); ctx.globalAlpha = 0.6; fr(0, 0, VW, VH, '#000'); ctx.globalAlpha = 1;
  mpSync(); const L = curLob(); const mine = myPeerId();
  txt('WAR COUNCIL  -  BATTLE CODE ' + (MP.code || '').toUpperCase(), VW / 2, 8, MTH.glow, 'c', 2);
  const leave = () => { mpLeave(); SCREEN = 'mp'; };
  if (!L) {
    const lost = performance.now() - MP.hostSeen > 6000; uiPanel(170, 120, 300, 70, MTH);
    txt(lost ? 'THE HOST HAS LEFT THIS BATTLE' : 'WAITING FOR THE HOST...', 320, 145, lost ? '#ff7050' : MTH.text, 'c');
    if (uiButton(270, 162, 100, 18, 'LEAVE', MTH) || KP.Escape) leave(); return;
  }
  const px = 10, py = 36, pw = 392, ph = 184; uiPanel(px, py, pw, ph, MTH, 'ARMIES');
  txt('COMMANDER', px + 38, py + 12, shade(MTH.text, 0.7)); txt('FACTION', px + 150, py + 12, shade(MTH.text, 0.7)); txt('TEAM', px + 302, py + 12, shade(MTH.text, 0.7)); txt('COLOUR', px + 342, py + 12, shade(MTH.text, 0.7));
  const H = MP.isHost;
  L.slots.forEach((s, i) => {
    const y = py + 24 + i * 38; fr(px + 8, y, pw - 16, 34, shade(MTH.base, 0.7)); sr(px + 8, y, pw - 16, 34, MTH.dark); txt(i + 1, px + 18, y + 13, MTH.trim, 'c');
    const isMine = s.k === 'h' && s.peer && s.peer === mine; const peer = s.k === 'h' ? MP.gpeers.find(p => p.peer === s.peer) : null;
    const label = s.k === 'h' ? (isMine ? 'YOU' : peerName(peer, i)) + (i === 0 ? ' *' : '') : s.k === 'open' ? 'OPEN SEAT' : s.k === 'x' ? 'CLOSED' : 'AI ' + String(s.d || 'normal').toUpperCase();
    if (H && i > 0 && s.k !== 'h') { if (uiButton(px + 28, y + 7, 94, 20, label, MTH, { id: 'mt' + i, col: s.k === 'open' ? '#90e090' : s.k === 'x' ? '#8a8078' : '#c8e0ff' })) { const o = ['open', 'ai:easy', 'ai:normal', 'ai:hard', 'x']; const cur = s.k === 'ai' ? 'ai:' + s.d : s.k; const nx = cycle(o, cur, 1); L.slots[i] = nx.startsWith('ai') ? { k: 'ai', d: nx.split(':')[1], f: s.f || pick(FACTION_KEYS, Math.random), team: s.team | 0, col: s.col !== undefined ? s.col : i } : { k: nx }; } }
    else { fr(px + 28, y + 7, 94, 20, MTH.dark); txt(label.slice(0, 15), px + 75, y + 13, s.k === 'h' ? '#ffe890' : s.k === 'open' ? '#90e090' : '#8a8078', 'c'); }
    if (s.k === 'h' || s.k === 'ai') {
      const canEdit = isMine || (H && s.k === 'ai'); const fk = isMine ? MP.me.f : s.f, team = isMine ? MP.me.team : s.team, col = isMine ? MP.me.col : s.col;
      if (FACTIONS[fk]) ctx.drawImage(emblem(fk), px + 128, y + 4);
      const set = (k, v) => { if (isMine) MP.me[k] = v; else s[k === 'f' ? 'f' : k === 'team' ? 'team' : 'col'] = v; };
      if (canEdit) {
        if (uiButton(px + 154, y + 7, 142, 20, FACTIONS[fk].short, MTH, { id: 'mf' + i })) set('f', cycle(FACTION_KEYS, fk, 1));
        if (uiButton(px + 300, y + 7, 34, 20, team ? String(team) : '-', MTH, { id: 'mtm' + i })) set('team', ((team | 0) + 1) % 5);
        if (uiButton(px + 340, y + 7, 40, 20, '', MTH, { id: 'mc' + i })) { let c = col | 0; do { c = (c + 1) % 8; } while (L.slots.some((o, j) => j !== i && (o.k === 'h' || o.k === 'ai') && o.col === c)); set('col', c); }
      } else { txt(FACTIONS[fk] ? FACTIONS[fk].short : '?', px + 225, y + 13, '#d8d0c0', 'c'); txt(team ? String(team) : '-', px + 317, y + 13, '#d8d0c0', 'c'); }
      fr(px + 346, y + 12, 28, 10, '#000'); fr(px + 347, y + 13, 26, 8, TEAM_COLORS[(col | 0) % 8].c);
    }
  });
  // map + settings
  const mx = 410, my = 36, mw = 222, mh = 184; uiPanel(mx, my, mw, mh, MTH, 'BATTLEFIELD');
  if (H) REGIONS.forEach((r, i) => { if (uiButton(mx + 8, my + 12 + i * 13, 98, 12, regionLabel(r), MTH, { id: 'mr' + r.id, sel: L.region === r.id })) L.region = r.id; });
  else REGIONS.forEach((r, i) => { if (r.id === L.region) fr(mx + 8, my + 12 + i * 13, 98, 12, shade(MTH.base, 1.6)); txt(regionLabel(r), mx + 57, my + 15 + i * 13, r.id === L.region ? '#ffe890' : '#8a8078', 'c'); });
  ctx.drawImage(regionPreview(L.region).c, mx + 110, my + 18, 104, 53);
  txt(REGION[L.region].sub, mx + 162, my + 78, MTH.glow, 'c'); wrapTxt(REGION[L.region].desc, 102).forEach((l, i) => txt(l, mx + 112, my + 90 + i * 9, '#c8c0b0'));
  const sy = my + 140; txt('GOLD', mx + 112, sy + 6, MTH.text); txt('SPEED', mx + 112, sy + 26, MTH.text);
  if (H) { if (uiButton(mx + 150, sy, 64, 16, String(L.gold), MTH, { id: 'mg' })) L.gold = cycle([600, 1500, 3000, 10000], L.gold, 1); if (uiButton(mx + 150, sy + 20, 64, 16, L.speed > 1 ? 'FAST' : 'NORMAL', MTH, { id: 'ms' })) L.speed = L.speed > 1 ? 1 : 1.5; }
  else { txt(L.gold, mx + 182, sy + 6, '#d8d0c0', 'c'); txt(L.speed > 1 ? 'FAST' : 'NORMAL', mx + 182, sy + 26, '#d8d0c0', 'c'); }
  // chat
  const cx = 10, cy = 228, cw = 392, chh = 98; uiPanel(cx, cy, cw, chh, MTH, 'CHAT');
  MP.chat.slice(-7).forEach((c, i) => txt(c.who + ': ' + c.t, cx + 10, cy + 10 + i * 10, c.col));
  txt(MP.chatOpen ? '> ' + MP.chatBuf + (Math.floor(ST * 3) % 2 ? '_' : '') : 'PRESS ENTER TO CHAT', cx + 10, cy + chh - 14, MP.chatOpen ? '#ffffff' : '#7a7068');
  // footer
  wrapTxt(MP.mode === 'peer' ? 'INVITE FRIENDS: SEND THEM THE CODE ' + (MP.code || '').toUpperCase() + '. THEY PICK MULTIPLAYER AND TYPE IT IN.' : 'INVITE FRIENDS: SHARE THIS PAGE WITH THEM, THEN THEY PICK MULTIPLAYER AND JOIN.', 210).forEach((l, i) => txt(l, 521, 230 + i * 9, '#a89c88', 'c'));
  if (H) { const ok = mpCanStart(L); if (!ok) txt('NEED 2+ ARMIES ON 2+ TEAMS', 520, 262, '#ff7050', 'c'); if (uiButton(514, 300, 118, 26, 'START BATTLE', MTH, { disabled: !ok, col: '#ffe890' })) mpHostStart(); }
  else txt('WAITING FOR THE HOST TO START...', 520, 262, MTH.text, 'c');
  if (MP.err) txt(MP.err, 520, 282, '#ff7050', 'c');
  if (uiButton(410, 300, 96, 26, 'LEAVE', MTH) || (KP.Escape && !MP.chatOpen)) leave();
}

function editField(x, y, w, kind, val, ph) {
  const on = MP.edit === kind; fr(x, y, w, 16, '#000'); sr(x, y, w, 16, on ? '#ffe890' : MTH.light);
  const shown = on ? MP.editBuf + (Math.floor(ST * 3) % 2 ? '_' : '') : (val || ph); txt(shown, x + 5, y + 5, on ? '#ffffff' : val ? '#e8e0c8' : '#6a6070');
  if (MOUSE.lr && MOUSE.x >= x && MOUSE.x < x + w && MOUSE.y >= y && MOUSE.y < y + 16) { MP.edit = kind; MP.editBuf = kind === 'name' ? MP.name : ''; sfx('click', 0.5); }
}
function mpEditKey(e) {
  const k = MP.edit;
  if (e.key === 'Enter') { const v = MP.editBuf; MP.edit = null; if (k === 'name') { MP.name = cleanTxt(v).slice(0, 14) || MP.name; store.set('name', MP.name); } else if (k === 'code') { MP.codeBuf = v; mpJoin(v); } }
  else if (e.key === 'Escape') MP.edit = null;
  else if (e.key === 'Backspace') MP.editBuf = MP.editBuf.slice(0, -1);
  else if (e.key.length === 1) { if (k === 'code') { if (/[a-z0-9]/i.test(e.key) && MP.editBuf.length < 4) MP.editBuf += e.key.toUpperCase(); } else if (MP.editBuf.length < 14) MP.editBuf += e.key.toUpperCase(); }
}
function screenMPPeer(x, y, w, h) {
  txt('PLAY ONLINE WITH A BATTLE CODE', VW / 2, y + 16, MTH.glow, 'c');
  wrapTxt('ONE PLAYER HOSTS AND GETS A 4-CHARACTER CODE. FRIENDS TYPE THE CODE TO JOIN. NO ACCOUNT NEEDED, JUST AN INTERNET CONNECTION.', w - 40).forEach((l, i) => txt(l, VW / 2, y + 30 + i * 9, '#c8c0b0', 'c'));
  txt('YOUR NAME', x + 40, y + 74, MTH.text); editField(x + 140, y + 69, 160, 'name', MP.name, 'COMMANDER');
  if (MP.edit !== 'name') txt('CLICK TO CHANGE', x + 310, y + 74, '#6a6070');
  fr(x + 30, y + 96, w - 60, 1, MTH.light);
  if (uiButton(x + 40, y + 110, 150, 26, MP.busy ? 'CONNECTING...' : 'HOST NEW BATTLE', MTH, { col: '#ffe890', disabled: MP.busy })) mpHost();
  txt('OR JOIN WITH A CODE', x + 236, y + 106, MTH.text);
  editField(x + 236, y + 118, 70, 'code', MP.codeBuf ? MP.codeBuf.toUpperCase() : '', 'CODE');
  if (uiButton(x + 312, y + 116, 70, 20, 'JOIN', MTH, { disabled: MP.busy })) { const v = MP.edit === 'code' ? MP.editBuf : (MP.codeBuf || ''); MP.edit = null; MP.codeBuf = v; mpJoin(v); }
  wrapTxt('TIP: IF A FRIEND CANNOT CONNECT, STRICT SCHOOL OR WORK NETWORKS MAY BLOCK DIRECT CONNECTIONS. TRY A HOME OR PHONE HOTSPOT.', w - 40).forEach((l, i) => txt(l, VW / 2, y + 160 + i * 9, '#8a8078', 'c'));
  if (MP.busy) txt('CONTACTING THE MATCHMAKING SERVER' + '...'.slice(0, 1 + Math.floor(ST * 3) % 3), VW / 2, y + 196, '#ffe890', 'c');
}

function mpPing() { const g = MP.g; if (!MP.on || !g || !G || !g.ping) return null; let mx = null; for (const s of g.humans) if (s !== g.me && g.ping[s] != null && !(g.drops || []).includes(s)) mx = Math.max(mx || 0, g.ping[s]); return mx == null ? null : Math.round(mx); }
