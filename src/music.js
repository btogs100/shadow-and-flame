// ---------- faction themes (original compositions) ----------
// Melodies are hand-written; bass/arpeggio/pad parts are generated from each song's chord chart.
const NN = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
function toMidi(n) { const m = /^([A-G])(#|b)?(\d)$/.exec(n); return (+m[3] + 1) * 12 + NOTE_BASE[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0); }
function mName(m) { return NN[((m % 12) + 12) % 12] + (Math.floor(m / 12) - 1); }
const QUAL = { '': [0, 4, 7], m: [0, 3, 7], dim: [0, 3, 6], sus: [0, 5, 7], '5': [0, 7, 12] };
function chordTones(sym, oct) { const m = /^([A-G](?:#|b)?)(.*)$/.exec(sym); const r = toMidi(m[1] + oct); return QUAL[m[2]].map(i => r + i); }
// pattern tokens: 0-5 chord tones (3+ wrap an octave up), L = root an octave down, '-' hold, '.' rest
function gen(chords, oct, pat) {
  const out = [], P = S(pat);
  for (const sym of S(chords)) { const c = chordTones(sym, oct);
    for (const t of P) { if (t === '-' || t === '.') out.push(t); else if (t === 'L') out.push(mName(c[0] - 12)); else { const i = +t; out.push(mName(c[i % 3] + 12 * Math.floor(i / 3))); } } }
  return out;
}
// drums: one pattern per bar, with a fill on every 4th bar and a bigger fill to close the loop
function drums(bars, beat, fill, end) { const out = []; for (let b = 0; b < bars; b++) out.push(...S(b === bars - 1 && end ? end : (b % 4 === 3 ? fill : beat))); return out; }

const FTHEME = {
  // Wood-elves: a lilting 6/8 forest dance in E dorian. Flute with vibrato, plucked harp, hand drums and shakers.
  woodelves: (() => { const ch = 'Em D Em A Em D C Bm  C D G D Em A Bm Em'; return { title: 'SONG OF THE GREENWOOD', bpm: 74, spb: 3, ch: [
    { w: 'p50', v: 0.065, vib: 0.012, n: S(`E5 - - B4 - D5  F#5 - E5 D5 - -  E5 - G5 F#5 - E5  C#5 - - A4 - -  B4 - E5 G5 - A5  F#5 - - D5 - E5  G5 - F#5 E5 - D5  F#5 - - - . .
      G5 - - E5 - G5  A5 - - F#5 - D5  B5 - A5 G5 - D5  F#5 - - - E5 D5  E5 - - G5 - B5  A5 - E5 C#5 - E5  F#5 - E5 D5 - B4  E5 - - - . .`) },
    { w: 'tri', v: 0.22, n: gen(ch, 2, '0 - - 2 - 1') },
    { w: 'p12', v: 0.035, env: 'pluck', dec: 0.3, n: gen(ch, 4, '0 1 2 3 2 1') },
    { w: 'drum', v: 0.45, n: drums(16, 'c . r t . r', 'c . r c c c', 'c c r t t t') }] }; })(),

  // House of Elrond: a serene D lydian hymn. Rolling harp arpeggios, a soft chorused choir line, almost no drums.
  imladris: (() => { const ch = 'D E Bm G D E G A  Bm F#m G D Em A D D'; return { title: 'THE LAST HOMELY HOUSE', bpm: 84, spb: 2, ch: [
    { w: 'p50', v: 0.05, vib: 0.008, det: 9, att: 0.06, n: S(`F#5 - - - A5 - - -  G#5 - - - B5 - - -  F#5 - - - E5 - D5 -  D5 - - - B4 - - -  A5 - - - F#5 - A5 -  B5 - - - G#5 - E5 -  G5 - - - F#5 - E5 -  E5 - - - - - . .
      D6 - - - C#6 - B5 -  A5 - - - - - C#6 -  B5 - - - A5 - G5 -  F#5 - - - - - A5 -  G5 - - - F#5 - E5 -  E5 - - - C#5 - E5 -  D5 - - - - - - -  . . . . . . . .`) },
    { w: 'tri', v: 0.2, n: gen(ch, 2, '0 - - - 2 - - -') },
    { w: 'p12', v: 0.04, env: 'pluck', dec: 0.5, n: gen(ch, 4, '0 1 2 3 4 3 2 1') },
    { w: 'tri', v: 0.045, det: 12, att: 0.15, n: gen(ch, 3, '1 - - - - - - -') },
    { w: 'drum', v: 0.3, n: drums(16, 'k . . . r . . .', 'k . . . r . r r', 'g . . . . . . .') }] }; })(),

  // Gondor: a noble C minor march that lifts into E-flat major. Doubled brass horns and a rolling military snare.
  gondor: (() => { const ch = 'Cm Ab Eb Bb Cm Ab Bb G  Ab Bb Eb Cm Fm Ab G G'; return { title: 'THE WHITE TOWER STANDS', bpm: 116, spb: 2, ch: [
    { w: 'p25', v: 0.06, det: 7, oct: -1, n: S(`C5 - - - G4 - C5 D5  Eb5 - - - D5 - C5 -  Bb4 - - - G4 - Bb4 -  F5 - - - - - D5 -  Eb5 - - - D5 - C5 -  Ab5 - - - G5 - F5 -  F5 - D5 - Bb4 - D5 -  B4 - - - D5 - G5 -
      C6 - - - Bb5 - Ab5 -  Bb5 - - - F5 - D5 -  G5 - - - - - Bb5 -  G5 - - - Eb5 - C5 -  Ab5 - - - G5 - F5 -  Eb5 - - - C5 - Eb5 -  D5 - - - B4 - D5 -  G5 - - - - - . .`) },
    { w: 'tri', v: 0.24, n: gen(ch, 2, '0 . . 0 2 . 0 .') },
    { w: 'p50', v: 0.028, att: 0.03, n: gen(ch, 4, '1 - - - 2 - - -') },
    { w: 'drum', v: 0.5, n: drums(16, 'k . s . k . s s', 's s s s k s s s', 'k s s s s s s s') }] }; })(),

  // Rohan: a galloping 6/8 ride in D minor. A fiddle lead, strummed rhythm and hoofbeat drums.
  rohan: (() => { const ch = 'Dm C Bb C Dm F C A  F C Bb C F C Bb A'; return { title: 'RIDERS OF THE PLAINS', bpm: 100, spb: 3, ch: [
    { w: 'p25', v: 0.06, vib: 0.01, det: 6, n: S(`D5 - A4 D5 E5 F5  E5 - C5 - G4 -  D5 - - F5 - D5  E5 - - C5 - -  A5 - F5 D5 - F5  A5 - C6 A5 - F5  G5 - E5 C5 - E5  E5 - - C#5 - -
      F5 - - A5 - C6  G5 - - E5 - C5  D5 - F5 Bb5 - A5  G5 - - - E5 -  C6 - A5 F5 - A5  G5 - E5 C5 - E5  F5 - D5 Bb4 - D5  C#5 - - E5 - -`) },
    { w: 'tri', v: 0.24, n: gen(ch, 2, '0 . 0 2 . 2') },
    { w: 'p12', v: 0.03, env: 'pluck', dec: 0.15, n: gen(ch, 4, '1 . 1 2 . 2') },
    { w: 'drum', v: 0.5, n: drums(16, 'k . h k . h', 'k s s k s s', 'k k k s s s') }] }; })(),

  // Mordor: the black forges. A grinding C phrygian dirge over pounding war drums and ringing anvils.
  mordor: (() => { const ch = 'Cm Db Cm Db Cm Db Bbm Cm  Fm Db Cm Cm Fm Db Bdim Bdim'; return { title: 'THE BLACK FORGES', bpm: 96, spb: 2, ch: [
    { w: 'p50', v: 0.055, det: 14, oct: -1, n: S(`C5 - - - - - - -  Db5 - - - C5 - - -  G4 - - - - - Ab4 -  F4 - - - - - - -  C5 - - - Eb5 - - -  F5 - - - Eb5 - Db5 -  Db5 - - - C5 - Bb4 -  C5 - - - - - . .
      Ab5 - - - G5 - - -  F5 - - - Ab5 - - -  G5 - - - Eb5 - - -  C5 - - - - - - -  F5 - - - Ab5 - C6 -  Db6 - - - C6 - Ab5 -  B4 - - - D5 - F5 -  G5 - - - - - . .`) },
    { w: 'p25', v: 0.04, n: gen(ch, 2, '0 0 0 0 0 0 1 0') },
    { w: 'tri', v: 0.25, n: gen(ch, 2, 'L - - - L - - -') },
    { w: 'drum', v: 0.55, n: drums(16, 'b . k . a . k k', 'b k b k a a s s', 'b . b . b b b b') }] }; })(),

  // Erebor: a deep dwarven work-chant in A minor. Low doubled voices, a drone and hammer-on-anvil rhythm.
  erebor: (() => { const ch = 'Am G Am Em Am G F E  F C G Am F C E E'; return { title: 'UNDER THE MOUNTAIN', bpm: 104, spb: 2, ch: [
    { w: 'p25', v: 0.065, oct: -1, det: 8, n: S(`A4 - - A4 C5 - B4 A4  B4 - - - G4 - - -  A4 - - C5 E5 - D5 C5  B4 - - - - - - -  E5 - - E5 D5 - C5 B4  D5 - - - B4 - G4 -  A4 - - - C5 - A4 -  G#4 - - - - - . .
      C5 - - - F5 - - -  E5 - - - C5 - - -  D5 - - - B4 - G4 -  A4 - - - C5 - E5 -  F5 - - - E5 - D5 -  C5 - - - E5 - G5 -  E5 - - - G#4 - B4 -  E4 - - - - - . .`) },
    { w: 'tri', v: 0.24, n: gen(ch, 2, '0 - - 0 2 - 0 -') },
    { w: 'tri', v: 0.05, det: 10, att: 0.2, n: S(Array(16).fill('A3 - - - - - - -').join(' ')) },
    { w: 'drum', v: 0.5, n: drums(16, 'k . a . s . a .', 'k a a . s a s s', 'k . a a a . s s') }] }; })(),

  // Goblins: a frantic, chattering B minor scamper with tritones, a nasal lead and clattering drums.
  goblins: (() => { const ch = 'Bm C Bm F# Bm C G F#  Em C Bm Bm Em C F# F#'; return { title: 'DOWN IN THE DEEP TUNNELS', bpm: 164, spb: 2, ch: [
    { w: 'p12', v: 0.06, n: S(`B4 B4 D5 . F#5 . D5 .  E5 E5 G5 . C5 . E5 .  F#5 . D5 . B4 . F5 .  F#5 - - . C#5 . A#4 .  B4 B4 D5 . F#5 . B5 .  C6 . B5 . G5 . E5 .  D5 . G5 . B5 . G5 .  A#5 - - . F#5 . . .
      E5 . G5 . B5 . G5 .  C6 . G5 . E5 . C5 .  B4 . D5 . F5 . D5 .  B4 B4 B4 . B5 . . .  G5 . F#5 . E5 . D5 .  E5 . D5 . C5 . B4 .  C#5 . D5 . E5 . F5 .  F#5 - - . . . . .`) },
    { w: 'p50', v: 0.035, n: gen(ch, 2, '0 . L . 0 . L .') },
    { w: 'tri', v: 0.2, n: gen(ch, 2, '0 . . . 2 . . .') },
    { w: 'drum', v: 0.45, n: drums(16, 'k h s h k k s h', 's s s s k s s s', 's s s s s s s s') }] }; })(),

  // Trolls: a slow, lumbering E minor stomp. Low growling voices and ground-shaking booms.
  trolls: (() => { const ch = 'Em Em F Em Em C F Em  Am Am F Em Am C B5 B5'; return { title: 'STONE AND STOMP', bpm: 70, spb: 2, ch: [
    { w: 'p50', v: 0.06, det: 18, oct: -1, n: S(`E4 - - - - - - -  G4 - - - F#4 - E4 -  F4 - - - - - - -  E4 - - - - - . .  B4 - - - - - A4 -  G4 - - - E4 - - -  F4 - - - A4 - G4 F4  E4 - - - - - . .
      A4 - - - - - C5 -  B4 - - - A4 - - -  A4 - - - F4 - - -  G4 - - - E4 - - -  C5 - - - B4 - A4 -  G4 - - - E4 - G4 -  F#4 - - - B4 - - -  B3 - - - - - . .`) },
    { w: 'tri', v: 0.26, n: gen(ch, 2, '0 - - - 0 - 2 -') },
    { w: 'sine', v: 0.22, n: gen(ch, 1, '0 - - - - - - -') },
    { w: 'drum', v: 0.6, n: drums(16, 'b . . . k . r .', 'b . k . b . b b', 'b . b . b . g .') }] }; })()
};
const FGAIN = { woodelves: 1.12, imladris: 1.3, gondor: 1.1, rohan: 0.95, mordor: 0.68, erebor: 1.08, goblins: 1.15, trolls: 0.62 };
for (const k in FTHEME) { for (const c of FTHEME[k].ch) c.v *= FGAIN[k] || 1; SONGS['f_' + k] = FTHEME[k]; if (FACTIONS[k]) { FACTIONS[k].classic = FACTIONS[k].song; FACTIONS[k].song = 'f_' + k; } }
// in battle: your faction's theme plays twice, then the classic side theme once, for variety
function factionPlaylist(fk) { const F = FACTIONS[fk]; return [F.song, F.song, F.classic || 'battle']; }
