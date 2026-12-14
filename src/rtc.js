// ===================== RTC: native WebRTC data channels, no outside library =====================
// Players find each other through a signaling server that speaks the PeerJS server protocol (the free public one by
// default). It only passes the opening handshake along; after that, game traffic goes straight between browsers.
// RtcPeer / RtcConn copy the small slice of the PeerJS API that peer.js uses:
//   peer: on('open'|'error'|'connection'|'disconnected'), connect(id), reconnect(), destroy()
//   conn: on('open'|'data'|'close'|'error'), send(obj), close(), .open, .peer
const RTC_SIGNAL = 'wss://0.peerjs.com:443/peerjs';
const RTC_ICE = [
  { urls: 'stun:stun.l.google.com:19302' },
  { urls: ['turn:eu-0.turn.peerjs.com:3478', 'turn:us-0.turn.peerjs.com:3478'], username: 'peerjs', credential: 'peerjsp' }
];
function rtcLog(...a) { if (typeof window !== 'undefined' && window.SF_RTC_LOG) console.log('[rtc ' + (performance.now() / 1000).toFixed(2) + ']', ...a); }
function rtcRand(n) { const a = 'abcdefghijklmnopqrstuvwxyz0123456789'; let s = ''; for (let i = 0; i < n; i++) s += a[Math.floor(Math.random() * a.length)]; return s; }
function rtcEmitter(o) {
  const ev = {};
  o.on = (e, f) => { (ev[e] = ev[e] || []).push(f); return o; };
  o._emit = (e, ...a) => { for (const f of (ev[e] || []).slice()) { try { f(...a); } catch (x) { console.error('rtc ' + e, x); } } };
}

function RtcPeer(id) {
  const P = this; rtcEmitter(P);
  P.id = id || 'sf-' + rtcRand(12); P.open = false; P.destroyed = false;
  const conns = {}; let ws = null, beat = 0, opened = false;
  P._send = m => { if (m.type !== 'HEARTBEAT' && m.type !== 'CANDIDATE') rtcLog(P.id, '->', m.type, m.dst || '', (m.payload || {}).cid || ''); if (ws && ws.readyState === 1) { try { ws.send(JSON.stringify(m)); return true; } catch (e) { } } return false; };
  P._drop = cid => { delete conns[cid]; };
  function connectSocket() {
    if (typeof RTCPeerConnection === 'undefined') { setTimeout(() => P._emit('error', { type: 'browser-incompatible' }), 0); return; }
    const base = (typeof window !== 'undefined' && (window.SF_SIGNAL || new URLSearchParams(location.search).get('signal'))) || RTC_SIGNAL;
    try { ws = new WebSocket(base + '?key=peerjs&id=' + encodeURIComponent(P.id) + '&token=' + rtcRand(10) + '&version=1.5.4'); }
    catch (e) { setTimeout(() => P._emit('error', { type: 'network' }), 0); return; }
    ws.onmessage = ev => { let m; try { m = JSON.parse(ev.data); } catch (e) { return; } onSignal(m); };
    ws.onerror = () => { if (!opened && !P.destroyed) P._emit('error', { type: 'network' }); };
    ws.onclose = () => { clearInterval(beat); P.open = false; if (!P.destroyed && opened) P._emit('disconnected'); };
    clearInterval(beat); beat = setInterval(() => P._send({ type: 'HEARTBEAT' }), 5000);
  }
  function onSignal(m) {
    const pl = m.payload || {}; rtcLog(P.id, '<-', m.type, m.src || '', pl.cid || '');
    switch (m.type) {
      case 'OPEN': opened = true; P.open = true; P._emit('open', P.id); break;
      case 'ID-TAKEN': P._emit('error', { type: 'unavailable-id' }); break;
      case 'INVALID-KEY': case 'ERROR': P._emit('error', { type: 'server-error' }); break;
      case 'EXPIRE': { // an offer sat unclaimed on the server for a few seconds: nobody holds that id.
        // It names no connection, so only fail attempts old enough to be the one it means, never a fresh retry.
        let hit = false; const now = Date.now();
        for (const cid in conns) { const c = conns[cid]; if (c.peer === m.src && !c.open && c._sentAt && now - c._sentAt > 4000) { c._fail(); hit = true; } }
        if (hit) P._emit('error', { type: 'peer-unavailable' }); break; }
      case 'OFFER': {
        if (typeof pl.cid !== 'string' || !pl.sdp || conns[pl.cid] || m.src === P.id) break;
        const c = new RtcConn(P, m.src, pl.cid, false); conns[pl.cid] = c; P._emit('connection', c); c._answer(pl.sdp); break; }
      case 'ANSWER': { const c = conns[pl.cid]; if (c) c._remote(pl.sdp); break; }
      case 'CANDIDATE': { const c = conns[pl.cid]; if (c) c._candidate(pl.c); break; }
      case 'LEAVE': { if (pl.cid) { const c = conns[pl.cid]; if (c) c._closed(); } else for (const cid in conns) if (conns[cid].peer === m.src) conns[cid]._closed(); break; }
    }
  }
  P.connect = to => { const cid = 'c' + rtcRand(10), c = new RtcConn(P, to, cid, true); conns[cid] = c; c._offer(); return c; };
  P.reconnect = () => { if (P.destroyed || (ws && ws.readyState <= 1)) return; connectSocket(); };
  P.destroy = () => {
    if (P.destroyed) return; P.destroyed = true; P.open = false; clearInterval(beat);
    for (const cid in conns) conns[cid].close();
    try { ws && ws.close(); } catch (e) { }
  };
  connectSocket();
}

function RtcConn(P, remote, cid, initiator) {
  const C = this; rtcEmitter(C);
  C.peer = remote; C.open = false; let dc = null, done = false, haveRemote = false; const pendingIce = [];
  const pc = new RTCPeerConnection({ iceServers: RTC_ICE });
  pc.onicecandidate = e => { if (e.candidate) P._send({ type: 'CANDIDATE', dst: remote, payload: { cid, c: e.candidate.toJSON ? e.candidate.toJSON() : e.candidate } }); };
  pc.onconnectionstatechange = () => { if (pc.connectionState === 'failed') { if (C.open) C._closed(); else C._fail(); } };
  const wire = ch => {
    dc = ch;
    ch.onopen = () => { rtcLog(P.id, 'open', remote, cid, done ? '(late)' : ''); if (done) return; C.open = true; C._emit('open'); };
    ch.onmessage = e => { let d; try { d = JSON.parse(e.data); } catch (x) { return; } C._emit('data', d); };
    ch.onclose = () => C._closed();
    ch.onerror = () => C._emit('error', { type: 'webrtc' });
  };
  setTimeout(() => { if (!C.open && !done) C._fail(); }, 15000);   // a handshake nobody finished (a stale or abandoned offer)
  if (initiator) wire(pc.createDataChannel('sf', { ordered: true }));
  else pc.ondatachannel = e => wire(e.channel);
  const flushIce = () => { haveRemote = true; while (pendingIce.length) pc.addIceCandidate(pendingIce.shift()).catch(() => { }); };
  C._offer = async () => {
    try { await pc.setLocalDescription(await pc.createOffer()); C._sentAt = Date.now(); P._send({ type: 'OFFER', dst: remote, payload: { cid, sdp: pc.localDescription } }); }
    catch (e) { C._fail(); }
  };
  C._answer = async sdp => {
    try { await pc.setRemoteDescription(sdp); flushIce(); await pc.setLocalDescription(await pc.createAnswer()); P._send({ type: 'ANSWER', dst: remote, payload: { cid, sdp: pc.localDescription } }); }
    catch (e) { C._fail(); }
  };
  C._remote = async sdp => { if (haveRemote) return; try { await pc.setRemoteDescription(sdp); flushIce(); } catch (e) { C._fail(); } };
  C._candidate = c => { if (!c || done) return; if (haveRemote) pc.addIceCandidate(c).catch(() => { }); else pendingIce.push(c); };
  C._fail = () => { if (done) return; rtcLog(P.id, 'fail', remote, cid); C._emit('error', { type: 'webrtc' }); shut(); };
  C._closed = () => { if (done) return; const was = C.open; shut(); if (was) C._emit('close'); };
  function shut() { done = true; C.open = false; P._drop(cid); try { dc && dc.close(); } catch (e) { } try { pc.close(); } catch (e) { } }
  C.send = d => { if (!C.open || !dc || dc.readyState !== 'open') throw new Error('closed'); dc.send(JSON.stringify(d)); };
  C.close = () => { if (done) return; rtcLog(P.id, 'close', remote, cid); P._send({ type: 'LEAVE', dst: remote, payload: { cid } }); C._closed(); };
}
