// ===================== VOICES: retro babble speech with subtitles, plus faction stingers =====================
const VOX = { last: 0, lastLine: '', sub: null };
function voiceOn() { return (OPTS.voice | 0) > 0; }
function voiceTest() { const F = G ? G.players[G.human].F : FACTIONS[(typeof LOBBY !== 'undefined' && LOBBY.slots && LOBBY.slots[0].faction) || 'gondor']; babble(F, pickLine(F.lines.sel) || 'READY', 1); }
// Synthesizes "speech" as a string of formant-filtered syllables. Each faction has its own pitch, speed,
// vowel colour, waveform and roughness, and the same line always babbles the same way.
function babble(F, text, vol = 1) {
  if (!AU.ctx || AU.ctx.state !== 'running' || !voiceOn()) return;
  const V = F.voice, a = AU.ctx, t0 = a.currentTime + 0.01;
  const words = text.split(/\s+/).filter(Boolean).length; const n = clamp(Math.round(words * 1.6 + text.length / 14), 3, 12);
  const q = text.includes('?'), ex = text.includes('!');
  let h = 7; for (const ch of text) h = (h * 31 + ch.charCodeAt(0)) | 0; const R = mulberry32(h);
  const out = a.createGain(); out.gain.value = 1.6 * vol * (OPTS.voice / 8); out.connect(AU.sfx);
  const lp = a.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 3400; lp.connect(out);
  const sd = 0.1 / V.speed; let t = t0;
  for (let i = 0; i < n; i++) {
    const last = i === n - 1, dur = sd * (0.7 + R() * 0.7) * (last ? 1.7 : 1), prog = i / Math.max(1, n - 1);
    let p = V.pitch * (1 + 0.13 * Math.sin(i * 1.7 + R() * 2)) * (ex ? 1.12 : 1);
    p *= q ? 1 + 0.4 * prog * prog : 1 - 0.2 * prog * prog;
    const o = a.createOscillator(); if (V.wave === 'tri') o.type = 'triangle'; else o.setPeriodicWave(AU.waves[V.wave] || AU.waves.p50);
    o.frequency.setValueAtTime(p, t); o.frequency.linearRampToValueAtTime(p * (0.9 + R() * 0.18), t + dur);
    if (V.rough) for (let k = 1; k < 4; k++) o.detune.setValueAtTime((R() - 0.5) * 260 * V.rough, t + dur * k / 4);
    const vw = [0.7, 1, 1.4, 0.85, 1.7][Math.floor(R() * 5)];
    const f1 = a.createBiquadFilter(); f1.type = 'bandpass'; f1.frequency.value = V.form * vw; f1.Q.value = 3.5;
    const f2 = a.createBiquadFilter(); f2.type = 'bandpass'; f2.frequency.value = V.form * vw * 2.7; f2.Q.value = 5;
    const g2 = a.createGain(); g2.gain.value = 0.45;
    const g = a.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.55, t + 0.014); g.gain.setValueAtTime(0.55, t + dur * 0.55); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(f1); o.connect(f2); f2.connect(g2); f1.connect(g); g2.connect(g); g.connect(lp);
    if (V.rough > 0.3) { const s = a.createOscillator(); s.type = 'sawtooth'; s.frequency.setValueAtTime(p * 0.5, t); s.connect(f1); s.start(t); s.stop(t + dur + 0.02); }
    o.start(t); o.stop(t + dur + 0.02);
    if (R() < 0.55) noiseHit(t, 0.02 + V.rough * 0.03, (0.07 + V.rough * 0.08) * vol, out, 'bandpass', 2400 + R() * 3500, 1.5);
    t += dur + (R() < 0.22 ? sd * 0.45 : sd * 0.06);
  }
}
function pickLine(list) { if (!list || !list.length) return null; let l = list[Math.floor(Math.random() * list.length)]; if (l === VOX.lastLine && list.length > 1) l = list[(list.indexOf(l) + 1) % list.length]; VOX.lastLine = l; return l; }
function voiceLine(u, kind) {
  if (!u || !u.def || u.owner !== G.human) return; const F = FACTIONS[u.def.f];
  const now = performance.now() / 1000; if (now - VOX.last < (kind === 'rdy' ? 2.2 : kind === 'sel' ? 0.7 : 1.0)) return; VOX.last = now;
  const L = u.def.role === 'worker' ? F.lines.worker : F.lines; const line = pickLine(L[kind === 'rdy' ? 'sel' : kind] || F.lines[kind === 'rdy' ? 'sel' : kind]); if (!line) return;
  const big = u.def.role === 'titan' || u.def.big && u.def.s.kind === 'troll';
  babble(big ? Object.assign({}, F, { voice: Object.assign({}, F.voice, { pitch: F.voice.pitch * 0.7, speed: F.voice.speed * 0.8 }) }) : F, line, kind === 'rdy' ? 0.7 : 1);
  if (OPTS.subs) VOX.sub = { who: u.nick || u.def.name, text: line, col: F.theme.glow, until: now + 2.6 };
}
function voiceSel(units, kind) {
  const us = (units || []).filter(e => e && e.k === 'u' && e.owner === G.human && alive(e) && e.def.s.kind !== 'siege'); if (!us.length) return;
  const u = us.find(e => e.def.role === 'hero') || us.find(e => e.def.role === 'titan') || us[0]; voiceLine(u, kind);
}
function drawSubtitle() {
  const s = VOX.sub; if (!s) return; const now = performance.now() / 1000; if (now > s.until) { VOX.sub = null; return; }
  const a = clamp((s.until - now) * 2, 0, 1), str = s.who + ':  ' + s.text, w = str.length * 6 + 12;
  ctx.globalAlpha = 0.65 * a; fr(VW / 2 - w / 2, VIEW_H - 40, w, 13, '#000'); ctx.globalAlpha = a;
  txt(s.who + ':', VW / 2 - w / 2 + 6, VIEW_H - 37, s.col); txt(s.text, VW / 2 - w / 2 + 6 + (s.who.length + 2) * 6, VIEW_H - 37, '#f4f0e0'); ctx.globalAlpha = 1;
}
// short faction stingers for "unit ready" and "building complete", in each people's own instrument and key
const STING = {
  gondor: { w: 'p25', n: ['C5', 'G5', 'C6'], d: [0.09, 0.09, 0.22] }, rohan: { w: 'p25', n: ['D5', 'A5', 'D6'], d: [0.07, 0.07, 0.2] },
  mordor: { w: 'p50', n: ['C3', 'Db3', 'C3'], d: [0.12, 0.12, 0.3], drum: 1 }, erebor: { w: 'p25', n: ['A3', 'E4', 'A4'], d: [0.1, 0.1, 0.25], anvil: 1 },
  goblins: { w: 'p12', n: ['B5', 'F6', 'B5', 'F6'], d: [0.05, 0.05, 0.05, 0.1] }, trolls: { w: 'p50', n: ['E2', 'F2', 'E2'], d: [0.16, 0.16, 0.4], drum: 1 },
  woodelves: { w: 'tri', n: ['E5', 'B5', 'E6'], d: [0.08, 0.08, 0.28] }, imladris: { w: 'tri', n: ['D5', 'F#5', 'A5', 'D6'], d: [0.07, 0.07, 0.07, 0.3] }
};
function fsfx(fk, kind) {
  if (!AU.ctx || AU.ctx.state !== 'running') return; const S = STING[fk]; if (!S) return;
  const now = AU.ctx.currentTime; if (AU.last['st' + kind] && now - AU.last['st' + kind] < 0.6) return; AU.last['st' + kind] = now;
  let t = now + 0.02; const v = kind === 'built' ? 0.09 : 0.06, up = kind === 'built' ? 1 : 0.5;
  S.n.forEach((nn, i) => { tone(t, nfreq(nn) * (kind === 'built' ? 1 : up * 2), S.d[i] * 1.1, S.w, v, AU.sfx); t += S.d[i]; });
  if (S.drum) { tone(now + 0.02, 70, 0.3, 'sine', 0.3, AU.sfx, 0.45); }
  if (S.anvil) { tone(now + 0.02, 1250, 0.2, 'sine', 0.06, AU.sfx); tone(now + 0.02, 1890, 0.12, 'sine', 0.04, AU.sfx); }
}
