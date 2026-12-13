// ===================== AUDIO: chiptune sequencer + synthesized SFX (all original) =====================
const AU = { ctx: null, master: null, mus: null, sfx: null, musicVol: 0.55, sfxVol: 0.7, song: null, songName: '', nextT: 0, step: 0, timer: null, noise: null, waves: {}, last: {} };
function auInit() {
  if (AU.ctx) { if (AU.ctx.state === 'suspended') AU.ctx.resume(); return; }
  try { AU.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
  const a = AU.ctx;
  AU.master = a.createGain(); AU.master.gain.value = 0.9; AU.master.connect(a.destination);
  // gentle "cartridge" lowpass for warmth
  const lp = a.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 9000; lp.connect(AU.master);
  AU.mus = a.createGain(); AU.mus.gain.value = AU.musicVol; AU.mus.connect(lp);
  AU.sfx = a.createGain(); AU.sfx.gain.value = AU.sfxVol; AU.sfx.connect(lp);
  const len = a.sampleRate * 1.0, buf = a.createBuffer(1, len, a.sampleRate), d = buf.getChannelData(0);
  let lfsr = 1; for (let i = 0; i < len; i++) { const bit = ((lfsr >> 0) ^ (lfsr >> 1)) & 1; lfsr = (lfsr >> 1) | (bit << 14); d[i] = (lfsr & 1) ? 0.7 : -0.7; }
  AU.noise = buf;
  const mk = duty => { const n = 64, re = new Float32Array(n), im = new Float32Array(n); for (let k = 1; k < n; k++) { im[k] = 0; re[k] = 2 / (k * Math.PI) * Math.sin(k * Math.PI * duty); } return a.createPeriodicWave(re, im); };
  AU.waves.p12 = mk(0.125); AU.waves.p25 = mk(0.25); AU.waves.p50 = mk(0.5);
  if (AU.pending) { const p = AU.pending, l = AU.pendingList; AU.pending = null; AU.pendingList = null; playSong(p, l); }
}
function setVolumes() { if (!AU.ctx) return; AU.mus.gain.value = AU.musicVol; AU.sfx.gain.value = AU.sfxVol; }
const NOTE_BASE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
function nfreq(n) { const m = /^([A-G])(#|b)?(\d)$/.exec(n); if (!m) return 0; let s = NOTE_BASE[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0); const midi = (+m[3] + 1) * 12 + s; return 440 * Math.pow(2, (midi - 69) / 12); }
function tone(t, f, dur, wave, vol, dest, slide = 0, attack = 0.004) {
  const a = AU.ctx, o = a.createOscillator(), g = a.createGain();
  if (wave === 'tri' || wave === 'sine' || wave === 'square' || wave === 'sawtooth') o.type = wave === 'tri' ? 'triangle' : wave; else o.setPeriodicWave(AU.waves[wave] || AU.waves.p50);
  o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, f * slide), t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + attack); g.gain.setValueAtTime(vol, t + Math.max(attack, dur * 0.55)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(dest); o.start(t); o.stop(t + dur + 0.02);
}
// a richer voice for melodic channels: vibrato, chorus detune, octave doubling, plucked envelopes
function voice(t, f, dur, ch) {
  if (!ch.vib && !ch.det && !ch.oct && !ch.env && !ch.att) return tone(t, f, dur, ch.w, ch.v, AU.mus);
  const a = AU.ctx, g = a.createGain(), oscs = [];
  const mk = (fr, dc) => { const o = a.createOscillator(); if (ch.w === 'tri' || ch.w === 'sine' || ch.w === 'square' || ch.w === 'sawtooth') o.type = ch.w === 'tri' ? 'triangle' : ch.w; else o.setPeriodicWave(AU.waves[ch.w] || AU.waves.p50); o.frequency.setValueAtTime(fr, t); if (dc) o.detune.setValueAtTime(dc, t); o.connect(g); oscs.push(o); };
  mk(f, 0); if (ch.det) mk(f, ch.det); if (ch.oct) mk(f * Math.pow(2, ch.oct), ch.det ? -ch.det : 0);
  if (ch.vib && dur > 0.3) { const l = a.createOscillator(), lg = a.createGain(); l.frequency.value = 5.2; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(f * ch.vib, t + Math.min(0.35, dur * 0.5)); l.connect(lg); for (const o of oscs) lg.connect(o.frequency); l.start(t); l.stop(t + dur + 0.05); }
  const vol = ch.v / Math.sqrt(oscs.length) * 1.15, att = ch.att || 0.004;
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + att);
  if (ch.env === 'pluck') g.gain.exponentialRampToValueAtTime(0.0001, t + att + Math.min(dur, ch.dec || 0.35));
  else { g.gain.setValueAtTime(vol, t + Math.max(att, dur * 0.6)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); }
  g.connect(AU.mus); for (const o of oscs) { o.start(t); o.stop(t + dur + 0.05); }
}
function noiseHit(t, dur, vol, dest, ftype = 'lowpass', freq = 2000, q = 1, rate = 1, fslide = 0) {
  const a = AU.ctx, s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
  s.buffer = AU.noise; s.loop = true; s.playbackRate.value = rate; f.type = ftype; f.frequency.setValueAtTime(freq, t); f.Q.value = q;
  if (fslide) f.frequency.exponentialRampToValueAtTime(Math.max(30, freq * fslide), t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(f); f.connect(g); g.connect(dest); s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.02);
}

// ---------- songs (original compositions) ----------
// each channel: string of tokens separated by spaces; one token per step. '-' sustain, '.' rest.
function S(str) { return str.trim().split(/\s+/); }
const SONGS = {
  title: {
    bpm: 84, spb: 2, ch: [
      { w: 'p25', v: 0.09, n: S(`D5 - - - A4 - D5 E5  F5 - E5 D5 C5 - A4 -  Bb4 - - - A4 - G4 -  A4 - - - - - . .  D5 - - - A4 - D5 E5  F5 - G5 F5 E5 - C5 -  D5 - C5 Bb4 A4 - G4 A4  D4 - - - - - . .
        F5 - - - E5 - D5 -  C5 - - - Bb4 - A4 -  Bb4 - C5 - D5 - Bb4 -  A4 - - - - - - -  G4 - A4 - Bb4 - D5 -  C5 - Bb4 - A4 - F4 -  G4 - - - A4 - - -  D5 - - - - - . .`) },
      { w: 'tri', v: 0.22, n: S(`D3 - - - D3 - - -  Bb2 - - - Bb2 - - -  G2 - - - G2 - - -  A2 - - - A2 - - -  D3 - - - D3 - - -  Bb2 - - - Bb2 - - -  C3 - - - C3 - A2 -  D3 - - - D3 - - -
        Bb2 - - - Bb2 - - -  F2 - - - F2 - - -  G2 - - - G2 - - -  A2 - - - A2 - - -  Eb3 - - - Eb3 - - -  F3 - - - F3 - - -  G2 - - - A2 - - -  D3 - - - D3 - - -`) },
      { w: 'p12', v: 0.035, n: S(`D4 F4 A4 F4 D4 F4 A4 F4  Bb3 D4 F4 D4 Bb3 D4 F4 D4  G3 Bb3 D4 Bb3 G3 Bb3 D4 Bb3  A3 C#4 E4 C#4 A3 C#4 E4 C#4  D4 F4 A4 F4 D4 F4 A4 F4  Bb3 D4 F4 D4 Bb3 D4 F4 D4  C4 E4 G4 E4 A3 C#4 E4 C#4  D4 F4 A4 D5 A4 F4 D4 .
        Bb3 D4 F4 D4 Bb3 D4 F4 D4  F3 A3 C4 A3 F3 A3 C4 A3  G3 Bb3 D4 Bb3 G3 Bb3 D4 Bb3  A3 C#4 E4 C#4 A3 C#4 E4 C#4  Eb4 G4 Bb4 G4 Eb4 G4 Bb4 G4  F4 A4 C5 A4 F4 A4 C5 A4  G3 Bb3 D4 Bb3 A3 C#4 E4 C#4  D4 F4 A4 D5 A4 F4 D4 .`) },
      { w: 'drum', v: 0.5, n: S(`k . . . . . . .  . . . . k . . .  k . . . . . . .  k . . . k . s .  k . . . . . . .  . . . . k . . .  k . . . k . . .  k . . . s . s s
        k . . . . . . .  . . . . k . . .  k . . . . . . .  k . . . k . s .  k . . . . . . .  . . . . k . . .  k . . . k . . .  k . s s k s s s`) }]
  },
  battle: {
    bpm: 138, spb: 2, ch: [
      { w: 'p25', v: 0.08, n: S(`D5 - - D5 E5 - F5 -  E5 - - C5 - - G4 -  F5 - - F5 G5 - A5 -  E5 - - - C#5 - - -  D5 - A4 - D5 - F5 -  G5 - F5 - E5 - C5 -  D5 - - Bb4 - - F5 -  E5 - - - A4 - - -
        A5 - - G5 F5 - E5 -  D5 - - C5 - - A4 -  Bb4 - C5 - D5 - E5 -  F5 - - - E5 - - -  A5 - - G5 F5 - E5 -  D5 - - E5 F5 - G5 -  A5 - G5 - F5 - E5 -  D5 - - - - - . .`) },
      { w: 'tri', v: 0.24, n: S(`D2 D2 D3 D2 D2 D2 D3 D2  C2 C2 C3 C2 C2 C2 C3 C2  Bb1 Bb1 Bb2 Bb1 Bb1 Bb1 Bb2 Bb1  A1 A1 A2 A1 A1 A1 A2 A1  D2 D2 D3 D2 D2 D2 D3 D2  C2 C2 C3 C2 C2 C2 C3 C2  Bb1 Bb1 Bb2 Bb1 Bb1 Bb1 Bb2 Bb1  A1 A1 A2 A1 A1 A1 A2 A1
        F2 F2 F3 F2 F2 F2 F3 F2  C2 C2 C3 C2 C2 C2 C3 C2  G1 G1 G2 G1 G1 G1 G2 G1  A1 A1 A2 A1 A1 A1 A2 A1  F2 F2 F3 F2 F2 F2 F3 F2  Bb1 Bb1 Bb2 Bb1 C2 C2 C3 C2  D2 D2 D3 D2 A1 A1 A2 A1  D2 D2 D3 D2 D2 D2 D3 D2`) },
      { w: 'p50', v: 0.03, n: S(`F4 - - - - - - -  E4 - - - - - - -  D4 - - - - - - -  C#4 - - - - - - -  F4 - - - - - - -  E4 - - - - - - -  D4 - - - - - - -  C#4 - - - E4 - - -
        A4 - - - - - - -  G4 - - - - - - -  D4 - - - - - - -  E4 - - - - - - -  A4 - - - - - - -  F4 - - - G4 - - -  F4 - - - E4 - - -  F4 - - - - - - -`) },
      { w: 'drum', v: 0.5, n: S(`k . h . s . h .  k . h k s . h .  k . h . s . h .  k . h k s . s s  k . h . s . h .  k . h k s . h .  k . h . s . h .  k k s . s s s s
        k . h . s . h .  k . h k s . h .  k . h . s . h .  k . h k s . s s  k . h . s . h .  k . h k s . h .  k . h . s . h k  k . s s k s s s`) }]
  },
  shadow: {
    bpm: 112, spb: 2, ch: [
      { w: 'p50', v: 0.07, n: S(`C4 - - - G4 - - -  Ab4 - G4 - F4 - Eb4 -  Db4 - - - C4 - - -  . . . . . . . .  C4 - - - G4 - - -  Ab4 - Bb4 - Ab4 - G4 -  F4 - Eb4 - Db4 - - -  C4 - - - . . . .
        Eb4 - - - F4 - G4 -  Ab4 - - - G4 - - -  F4 - - - Eb4 - Db4 -  C4 - - - - - - -  C5 - - - Bb4 - Ab4 -  G4 - - - Ab4 - - -  Db5 - - - C5 - - -  C4 - - - . . . .`) },
      { w: 'tri', v: 0.26, n: S(`C2 - C2 - C2 C2 Db2 -  C2 - C2 - C2 C2 Bb1 -  Ab1 - Ab1 - Ab1 Ab1 G1 -  C2 - C2 - C2 C2 Db2 -  C2 - C2 - C2 C2 Db2 -  C2 - C2 - C2 C2 Bb1 -  Ab1 - Ab1 - Ab1 Ab1 G1 -  C2 - C2 - C2 C2 G1 -
        Ab1 - Ab1 - Ab1 Ab1 Bb1 -  C2 - C2 - C2 C2 Db2 -  Db2 - Db2 - Db2 Db2 C2 -  C2 - C2 - C2 C2 Db2 -  Ab1 - Ab1 - Ab1 Ab1 Bb1 -  C2 - C2 - C2 C2 Db2 -  Db2 - Db2 - C2 C2 Db2 -  C2 - C2 - C2 C2 C2 -`) },
      { w: 'p12', v: 0.03, n: S(`C5 . Eb5 . G4 . Eb5 .  C5 . Eb5 . G4 . Eb5 .  Ab4 . C5 . Eb4 . C5 .  G4 . B4 . D4 . B4 .  C5 . Eb5 . G4 . Eb5 .  Db5 . F4 . Ab4 . F4 .  Ab4 . C5 . Eb4 . C5 .  G4 . B4 . D4 . B4 .
        Ab4 . C5 . Eb4 . C5 .  C5 . Eb5 . G4 . Eb5 .  Db5 . F4 . Ab4 . F4 .  C5 . Eb5 . G4 . Eb5 .  Ab4 . C5 . Eb4 . C5 .  C5 . Eb5 . G4 . Eb5 .  Db5 . F4 . Ab4 . F4 .  C5 . G4 . Eb4 . C4 .`) },
      { w: 'drum', v: 0.55, n: S(`k . k . s . k k  k . k . s . s .  k . k . s . k k  k . k s s s s s  k . k . s . k k  k . k . s . s .  k . k . s . k k  k k k . s s s s
        k . k . s . k k  k . k . s . s .  k . k . s . k k  k . k s s s s s  k . k . s . k k  k . k . s . s .  k . k . s k k k  k k s s k s s s`) }]
  },
  victory: { bpm: 150, spb: 2, once: true, ch: [
    { w: 'p25', v: 0.1, n: S(`C5 - E5 - G5 - C6 - - - G5 - C6 - - - - - - - . .`) },
    { w: 'tri', v: 0.25, n: S(`C3 - - - G2 - - - C3 - G2 - C3 - - - - - - - . .`) },
    { w: 'drum', v: 0.5, n: S(`k . s . k . s . k . k . k s s s k . . . . .`) }] },
  defeat: { bpm: 90, spb: 2, once: true, ch: [
    { w: 'p25', v: 0.1, n: S(`D5 - C5 - Bb4 - A4 - - - G4 - F4 - E4 - D4 - - - - - . .`) },
    { w: 'tri', v: 0.25, n: S(`D3 - - - G2 - - - A2 - - - Bb2 - A2 - D2 - - - - - . .`) },
    { w: 'drum', v: 0.5, n: S(`k . . . k . . . k . . . k . k . k . . . . . . .`) }] }
};
function playSong(name, list) {
  if (!AU.ctx) { AU.pending = name; AU.pendingList = list; return; }
  if (AU.songName === name && AU.song && (!list || AU.list)) return;
  AU.list = list || null; AU.li = 0;
  AU.songName = name; AU.song = SONGS[name]; AU.step = 0; AU.nextT = AU.ctx.currentTime + 0.1;
  if (!AU.timer) AU.timer = setInterval(schedule, 25);
}
function stopSong() { AU.song = null; AU.songName = ''; }
function schedule() {
  if (!AU.song || !AU.ctx) return;
  const a = AU.ctx, sg = AU.song, sd = 60 / sg.bpm / sg.spb;
  if (AU.nextT < a.currentTime - 0.5) AU.nextT = a.currentTime + 0.05;
  while (AU.nextT < a.currentTime + 0.12) {
    let len = 0;
    for (const ch of sg.ch) {
      len = Math.max(len, ch.n.length); const tok = ch.n[AU.step % ch.n.length];
      if (!tok || tok === '-' || tok === '.') continue;
      if (ch.w === 'drum') {
        if (tok === 'k') { tone(AU.nextT, 110, 0.16, 'sine', ch.v * 0.9, AU.mus, 0.35); noiseHit(AU.nextT, 0.05, ch.v * 0.2, AU.mus, 'lowpass', 400); }
        if (tok === 's') noiseHit(AU.nextT, 0.13, ch.v * 0.32, AU.mus, 'bandpass', 1800, 0.8);
        if (tok === 'h') noiseHit(AU.nextT, 0.03, ch.v * 0.16, AU.mus, 'highpass', 7000);
        if (tok === 'a') { tone(AU.nextT, 1250, 0.22, 'sine', ch.v * 0.18, AU.mus); tone(AU.nextT, 1890, 0.14, 'sine', ch.v * 0.1, AU.mus); tone(AU.nextT, 3110, 0.06, 'sine', ch.v * 0.05, AU.mus); noiseHit(AU.nextT, 0.025, ch.v * 0.14, AU.mus, 'highpass', 5000); }
        if (tok === 't') tone(AU.nextT, 150, 0.22, 'sine', ch.v * 0.7, AU.mus, 0.5);
        if (tok === 'b') { tone(AU.nextT, 72, 0.5, 'sine', ch.v * 1.0, AU.mus, 0.45); noiseHit(AU.nextT, 0.14, ch.v * 0.28, AU.mus, 'lowpass', 260); }
        if (tok === 'c') { tone(AU.nextT, 260, 0.09, 'sine', ch.v * 0.45, AU.mus, 0.7); noiseHit(AU.nextT, 0.035, ch.v * 0.14, AU.mus, 'bandpass', 1300, 1); }
        if (tok === 'r') noiseHit(AU.nextT, 0.06, ch.v * 0.11, AU.mus, 'highpass', 6000);
        if (tok === 'g') { noiseHit(AU.nextT, 1.4, ch.v * 0.1, AU.mus, 'bandpass', 700, 3, 1, 0.5); tone(AU.nextT, 98, 1.4, 'sine', ch.v * 0.22, AU.mus); tone(AU.nextT, 147, 1.0, 'sine', ch.v * 0.08, AU.mus); }
      } else {
        let n = 1; while (ch.n[(AU.step + n) % ch.n.length] === '-' && n < 16) n++;
        voice(AU.nextT, nfreq(tok), sd * n * 0.95, ch);
      }
    }
    AU.step++; AU.nextT += sd;
    if (sg.once && AU.step >= len) { AU.song = null; break; }
    if (AU.list && AU.step >= len) { AU.li = (AU.li + 1) % AU.list.length; const nx = AU.list[AU.li]; if (SONGS[nx] && nx !== AU.songName) { AU.songName = nx; AU.song = SONGS[nx]; } AU.step = 0; break; }
  }
}
// ---------- SFX ----------
function sfx(name, vol = 1, gap = 0.05) {
  if (!AU.ctx || AU.ctx.state !== 'running' || vol <= 0.02) return;
  const t = AU.ctx.currentTime; if (AU.last[name] && t - AU.last[name] < gap) return; AU.last[name] = t;
  const d = AU.sfx, v = vol;
  switch (name) {
    case 'click': tone(t, 880, 0.04, 'p50', 0.12 * v, d); tone(t + 0.03, 1320, 0.05, 'p50', 0.08 * v, d); break;
    case 'hover': tone(t, 1600, 0.02, 'p12', 0.03 * v, d); break;
    case 'select': tone(t, 660, 0.05, 'p25', 0.1 * v, d); tone(t + 0.05, 990, 0.06, 'p25', 0.08 * v, d); break;
    case 'order': tone(t, 520, 0.05, 'p25', 0.1 * v, d); tone(t + 0.06, 780, 0.07, 'p25', 0.09 * v, d); break;
    case 'attackorder': tone(t, 300, 0.06, 'p50', 0.1 * v, d); tone(t + 0.06, 220, 0.09, 'p50', 0.1 * v, d); break;
    case 'error': tone(t, 140, 0.18, 'square', 0.08 * v, d); break;
    case 'sword': noiseHit(t, 0.06, 0.25 * v, d, 'highpass', 3000); tone(t, 1800 + Math.random() * 900, 0.08, 'p12', 0.05 * v, d, 0.7); break;
    case 'clang': tone(t, 900 + Math.random() * 200, 0.12, 'p12', 0.06 * v, d); tone(t, 1340, 0.08, 'sine', 0.06 * v, d); noiseHit(t, 0.05, 0.22 * v, d, 'highpass', 2500); break;
    case 'stab': noiseHit(t, 0.04, 0.2 * v, d, 'highpass', 4000); tone(t, 320, 0.05, 'p12', 0.06 * v, d, 0.6); break;
    case 'swish': noiseHit(t, 0.12, 0.14 * v, d, 'bandpass', 2500, 2, 1, 2.2); tone(t, 2400, 0.05, 'tri', 0.03 * v, d, 0.8); break;
    case 'squeal': tone(t, 1100, 0.14, 'p12', 0.07 * v, d, 1.4); break;
    case 'club': noiseHit(t, 0.12, 0.35 * v, d, 'lowpass', 600); tone(t, 90, 0.12, 'tri', 0.25 * v, d, 0.5); break;
    case 'arrow': noiseHit(t, 0.1, 0.12 * v, d, 'bandpass', 4000, 2, 1, 0.4); tone(t, 420, 0.04, 'tri', 0.08 * v, d, 0.6); break;
    case 'hit': noiseHit(t, 0.05, 0.18 * v, d, 'lowpass', 1200); break;
    case 'die': tone(t, 300, 0.25, 'p25', 0.07 * v, d, 0.35); noiseHit(t, 0.1, 0.1 * v, d, 'lowpass', 800); break;
    case 'bigdie': tone(t, 120, 0.5, 'tri', 0.3 * v, d, 0.4); noiseHit(t, 0.3, 0.25 * v, d, 'lowpass', 500); break;
    case 'launch': noiseHit(t, 0.25, 0.22 * v, d, 'lowpass', 700, 1, 1, 0.3); tone(t, 160, 0.2, 'tri', 0.15 * v, d, 0.5); break;
    case 'boom': noiseHit(t, 0.45, 0.45 * v, d, 'lowpass', 900, 1, 0.6, 0.15); tone(t, 70, 0.35, 'sine', 0.35 * v, d, 0.5); break;
    case 'magic': tone(t, 600, 0.25, 'sine', 0.1 * v, d, 3); tone(t + 0.03, 1200, 0.2, 'p12', 0.04 * v, d, 2); break;
    case 'place': tone(t, 200, 0.08, 'tri', 0.25 * v, d, 0.6); noiseHit(t, 0.08, 0.15 * v, d, 'lowpass', 900); break;
    case 'hammer': noiseHit(t, 0.03, 0.12 * v, d, 'bandpass', 2400, 3); tone(t, 1100, 0.03, 'p12', 0.03 * v, d); break;
    case 'complete': [523, 659, 784, 1046].forEach((f, i) => tone(t + i * 0.07, f, 0.1, 'p25', 0.08 * v, d)); break;
    case 'ready': tone(t, 784, 0.07, 'p25', 0.08 * v, d); tone(t + 0.08, 1046, 0.12, 'p25', 0.08 * v, d); break;
    case 'gold': tone(t, 1318, 0.05, 'p50', 0.06 * v, d); tone(t + 0.05, 1760, 0.1, 'p50', 0.06 * v, d); break;
    case 'alert': for (let i = 0; i < 3; i++) { tone(t + i * 0.16, 880, 0.07, 'square', 0.06 * v, d); tone(t + i * 0.16 + 0.08, 660, 0.07, 'square', 0.06 * v, d); } break;
    case 'collapse': noiseHit(t, 1.0, 0.4 * v, d, 'lowpass', 600, 1, 0.5, 0.2); tone(t, 55, 0.8, 'tri', 0.3 * v, d, 0.6); break;
    case 'horn': tone(t, 147, 0.7, 'sawtooth', 0.05 * v, d); tone(t, 220, 0.7, 'p50', 0.04 * v, d); break;
    case 'roar': noiseHit(t, 0.5, 0.25 * v, d, 'bandpass', 300, 1.5, 0.5); tone(t, 80, 0.5, 'sawtooth', 0.05 * v, d, 0.7); break;
    case 'upgrade': [392, 523, 659, 784, 1046].forEach((f, i) => tone(t + i * 0.06, f, 0.12, 'p12', 0.07 * v, d)); break;
  }
}
