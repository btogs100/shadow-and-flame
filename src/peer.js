// ===================== PEER: room-code multiplayer over PeerJS (WebRTC) for the downloaded file =====================
// Same shape as the Claude "room" API used by net.js: presence(patch), peers(), onPeers(fn), connected(), leave().
// One player holds the room code's id on the PeerJS broker and relays everyone's presence (star). If that player
// drops, the remaining players elect a new relay by rank and carry on.
const PEER_URLS = ['https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js', 'https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js'];
let PJ_LOAD = null;
function loadPeerJS() {
  if (window.Peer) return Promise.resolve(true); if (PJ_LOAD) return PJ_LOAD;
  PJ_LOAD = new Promise(res => {
    let i = 0; const next = () => { if (i >= PEER_URLS.length) { PJ_LOAD = null; return res(false); } const s = document.createElement('script'); s.src = PEER_URLS[i++]; s.onload = () => res(!!window.Peer); s.onerror = () => { s.remove(); next(); }; document.head.appendChild(s); };
    next();
  });
  return PJ_LOAD;
}
function peerRoom(code, asHost) {
  return new Promise((ok, bad) => {
    const hid = 'sflame3-' + code, PO = { debug: 0 }; let done = false;
    const fin = (f, v) => { if (!done) { done = true; f(v); } };
    setTimeout(() => fin(bad, { code: 'timeout' }), 15000);
    const apply = (o, p) => { for (const k in p) { if (p[k] === null) delete o[k]; else o[k] = p[k]; } };
    function net(P, me, isHost, hc0) {
      let S = {}, mine = {}, closed = false, host = isHost, hc = null, HP = isHost ? P : null, hostId = hid, mig = false, rx = Date.now(), pit = 0, hiv = 0, tf = 0, snap = [], curFail = null, queued = {};
      const hs = new Set(), conns = {}, seen = {}; S[me] = mine;
      const list = () => Object.keys(S).map(id => Object.freeze({ peer: id, by: null, isMe: id === me, sameTab: id === me, kind: 'viewer', guest: false, presence: S[id], updatedAt: 0 }));
      snap = list();
      const emit = () => { if (tf) return; tf = setTimeout(() => { tf = 0; if (closed) return; snap = list(); hs.forEach(h => { try { h({ peers: snap, joined: [], left: [], updated: snap }); } catch (e) { } }); }, 0); };
      const bcast = (m, except) => { for (const id in conns) { if (id === except) continue; const c = conns[id]; if (c && c.open) { try { c.send(m); } catch (e) { } } } };
      const keep = Q => Q.on('disconnected', () => { if (!closed) { try { Q.reconnect(); } catch (e) { } } });
      function serve(H2) {
        H2.on('connection', c => {
          c.on('open', () => {
            if (!host || closed) { try { c.close(); } catch (e) { } return; }
            if (Object.keys(S).length >= 8 && !S[c.peer]) { try { c.send({ t: 'full' }); } catch (e) { } setTimeout(() => { try { c.close(); } catch (e) { } }, 300); return; }
            conns[c.peer] = c; seen[c.peer] = Date.now(); if (!S[c.peer]) S[c.peer] = {};
            try { c.send({ t: 's', s: S }); } catch (e) { } bcast({ t: 'u', id: c.peer, d: S[c.peer] }, c.peer); emit();
          });
          c.on('data', m => {
            if (!host || !m || typeof m !== 'object') return; seen[c.peer] = Date.now();
            if (m.t === 'p' && m.d && typeof m.d === 'object' && S[c.peer]) { apply(S[c.peer], m.d); bcast({ t: 'u', id: c.peer, d: m.d }, c.peer); emit(); }
            else if (m.t === 'pi') { try { c.send({ t: 'po' }); } catch (e) { } }
          });
          c.on('close', () => { if (conns[c.peer] === c) { delete conns[c.peer]; delete S[c.peer]; bcast({ t: 'x', id: c.peer }); emit(); } });
          c.on('error', () => { });
        });
      }
      function hostWatch() { clearInterval(hiv); hiv = setInterval(() => { if (!host || closed) return; const n = Date.now(); for (const id in conns) if (n - (seen[id] || n) > 12000) { try { conns[id].close(); } catch (e) { } delete conns[id]; delete S[id]; bcast({ t: 'x', id }); emit(); } }, 2000); }
      function startPing() { clearInterval(pit); rx = Date.now(); pit = setInterval(() => { if (closed || host) return; if (!mig && Date.now() - rx > 9000) { recover(); return; } if (hc && hc.open) { try { hc.send({ t: 'pi' }); } catch (e) { } } }, 2000); }
      function wire(c) {
        hc = c;
        c.on('data', m => {
          rx = Date.now(); if (!m || typeof m !== 'object') return;
          if (m.t === 'full') { MP.err = 'THAT BATTLE IS FULL'; return; }
          if (m.t === 's' && m.s && typeof m.s === 'object') { S = m.s; S[me] = mine; emit(); }
          else if (m.t === 'u' && typeof m.id === 'string' && m.id !== me && m.d && typeof m.d === 'object') { const o = S[m.id] || (S[m.id] = {}); apply(o, m.d); emit(); }
          else if (m.t === 'x' && typeof m.id === 'string' && m.id !== me) { delete S[m.id]; emit(); }
        });
        c.on('close', () => { if (hc === c && !closed && !host) recover(); }); c.on('error', () => { });
        if (Object.keys(queued).length) { try { c.send({ t: 'p', d: queued }); } catch (e) { } queued = {}; }
      }
      P.on('error', e => { if (e && e.type === 'peer-unavailable' && curFail) curFail(); });
      keep(P);
      function recover() {
        if (mig || closed) return; mig = true; try { hc && hc.close(); } catch (e) { } hc = null;
        for (const id of Object.keys(S)) if (id === hostId && id !== me) delete S[id];
        emit(); if (G) msg('LOST THE RELAY - RECONNECTING...', '#e0c060');
        const ids = Object.keys(S).sort(), rank = Math.max(0, ids.indexOf(me)), t0 = Date.now(); let claiming = false;
        const claim = () => {
          claiming = true; const NP = new Peer(hid, PO);
          NP.on('open', () => { if (closed || !mig) { try { NP.destroy(); } catch (e) { } return; } mig = false; claiming = false; host = true; HP = NP; hostId = me; for (const id of Object.keys(S)) if (id !== me) delete S[id]; serve(NP); hostWatch(); keep(NP); emit(); if (G) msg('YOU NOW RELAY THE BATTLE', '#a0e080'); });
          NP.on('error', () => { claiming = false; try { NP.destroy(); } catch (e) { } setTimeout(attempt, 1200); });
        };
        const attempt = () => {
          if (closed || !mig) return; const el = Date.now() - t0;
          if (el > 45000) { mig = false; MP.err = 'LOST CONNECTION TO THE BATTLE'; if (G) msg('LOST CONNECTION TO THE BATTLE', '#ff6050'); return; }
          if (!claiming && el >= 1500 + rank * 2500) { claim(); return; } if (claiming) return;
          let fin2 = false; const c = P.connect(hid, { serialization: 'json', reliable: true });
          const fail = () => { if (fin2) return; fin2 = true; curFail = null; try { c.close(); } catch (e) { } setTimeout(attempt, 700); };
          curFail = fail;
          c.on('open', () => { if (fin2) return; fin2 = true; curFail = null; mig = false; wire(c); try { c.send({ t: 'p', d: Object.assign({}, mine) }); } catch (e) { } startPing(); if (G) msg('RECONNECTED', '#a0e080'); });
          c.on('error', fail); setTimeout(fail, 3500);
        };
        attempt();
      }
      if (host) { serve(P); hostWatch(); } else { wire(hc0); startPing(); }
      return {
        name: code,
        presence(p) { apply(mine, p); S[me] = mine; if (host) bcast({ t: 'u', id: me, d: p }); else if (hc && hc.open) { try { hc.send({ t: 'p', d: p }); } catch (e) { Object.assign(queued, p); } } else Object.assign(queued, p); emit(); return Promise.resolve(); },
        peers() { return snap; },
        onPeers(h, onErr) { hs.add(h); emit(); return () => hs.delete(h); },
        connected() { return !closed && (host || !!(hc && hc.open)); },
        leave() { closed = true; clearInterval(pit); clearInterval(hiv); try { P.destroy(); } catch (e) { } try { if (HP && HP !== P) HP.destroy(); } catch (e) { } return Promise.resolve(); }
      };
    }
    if (asHost) {
      const P1 = new Peer(hid, PO);
      P1.on('open', () => fin(ok, net(P1, hid, true)));
      P1.on('error', e => { if (done) return; try { P1.destroy(); } catch (x) { } fin(bad, { code: e && e.type === 'unavailable-id' ? 'taken' : (e && e.type) || 'error' }); });
    } else {
      const P2 = new Peer(undefined, PO);
      P2.on('error', e => { if (done) return; try { P2.destroy(); } catch (x) { } fin(bad, { code: e && e.type === 'peer-unavailable' ? 'nogame' : (e && e.type) || 'error' }); });
      P2.on('open', id => {
        const c = P2.connect(hid, { serialization: 'json', reliable: true });
        c.on('open', () => fin(ok, net(P2, id, false, c)));
        setTimeout(() => { if (!done) { try { P2.destroy(); } catch (e) { } fin(bad, { code: 'nogame' }); } }, 9000);
      });
    }
  });
}
