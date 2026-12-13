// ===================== ART: procedural 16-bit sprites =====================
const BODY = {
  human: { hw: 4, hh: 4, tw: 5, th: 6, lh: 5 }, elf: { hw: 4, hh: 4, tw: 4, th: 6, lh: 6 }, dwarf: { hw: 5, hh: 4, tw: 6, th: 5, lh: 3 },
  orc: { hw: 5, hh: 4, tw: 6, th: 5, lh: 4, hunch: 1 }, goblin: { hw: 4, hh: 4, tw: 4, th: 4, lh: 3, hunch: 1, ears: 1 },
  uruk: { hw: 5, hh: 5, tw: 7, th: 7, lh: 5 }, brute: { hw: 5, hh: 4, tw: 8, th: 7, lh: 4, hunch: 1, ears: 1 }
};
const OUTLINE = '#120e0c';

function drawHelm(pb, s, x, y, w, h, team) {
  const hc = s.hc || '#9a9aa4', hl = shade(hc, 1.35), hd = shade(hc, 0.7), hair = s.hair || '#3a2a1a';
  switch (s.helm) {
    case 'hair': pb.rect(x, y, w, 1, hair); pb.rect(x, y, 1, h, hair); if (s.body === 'elf') pb.rect(x - 1, y + 1, 1, h + 2, hair); break;
    case 'circlet': pb.rect(x, y, w, 1, hair); pb.rect(x, y, 1, h, hair); pb.rect(x - 1, y + 1, 1, h + 3, hair); pb.rect(x, y + 1, w, 1, hc); pb.set(x + w - 1, y + 1, '#ffffff'); break;
    case 'hood': { const c = s.cloak || '#3a3a2a'; pb.rect(x - 1, y - 1, w + 1, 2, c); pb.rect(x - 1, y, 2, h + 1, c); pb.set(x + w - 1, y, shade(c, 1.2)); break; }
    case 'helm': pb.rect(x, y - 1, w, 2, hc); pb.rect(x, y - 1, w, 1, hl); pb.rect(x, y, 1, h - 1, hd); pb.set(x + w - 1, y + 1, hc); break;
    case 'crest': pb.rect(x, y - 1, w, 2, hc); pb.rect(x, y - 1, w, 1, hl); pb.rect(x, y, 1, h - 1, hd); pb.rect(x + 1, y - 3, 2, 2, team); pb.rect(x - 1, y - 2, 2, 1, team); pb.set(x - 2, y - 1, team); break;
    case 'winged': pb.rect(x, y - 1, w, 2, hc); pb.rect(x, y - 1, w, 1, hl); pb.rect(x, y, 1, h - 1, hd); pb.set(x + w - 1, y + 1, hc);
      pb.set(x - 1, y - 2, '#f4f4f4'); pb.set(x - 1, y - 1, '#d8d8d8'); pb.set(x - 2, y - 3, '#f4f4f4'); pb.set(x + w, y - 2, '#f4f4f4'); pb.set(x + w + 1, y - 3, '#ffffff'); break;
    case 'spike': pb.rect(x, y - 1, w, 2, hc); pb.rect(x, y, 1, h - 1, hd); pb.set(x + (w >> 1), y - 2, hc); pb.set(x + (w >> 1), y - 3, hl); pb.set(x + w - 1, y + 1, hd); break;
    case 'dhelm': pb.rect(x, y - 1, w, 2, hc); pb.rect(x + 1, y - 2, w - 2, 1, hl); pb.rect(x, y, 1, h, hd); pb.set(x + w - 1, y + 1, hc); break;
    case 'cap': pb.rect(x, y - 1, w, 2, hc); pb.rect(x - 1, y, 2, 2, hc); pb.set(x + w - 2, y - 2, shade(hc, 1.2)); break;
    case 'mask': pb.rect(x, y - 1, w, h, hc); pb.rect(x, y - 1, w, 1, hl); pb.rect(x + w - 3, y + 1, 3, 1, '#101010'); pb.rect(x + (w >> 1), y - 3, 1, 2, team); break;
    case 'crown': pb.rect(x, y - 1, w, 1, hc); pb.set(x, y - 2, hc); pb.set(x + (w >> 1), y - 2, hc); pb.set(x + w - 1, y - 2, hc); pb.set(x + (w >> 1), y - 3, shade(hc, 1.4)); if (s.hair && s.helm === 'crown' && !s.faceless) pb.rect(x, y, 1, h, s.hair); break;
  }
}
function wline(pb, x0, y0, x1, y1, c, c2) { pb.line(x0, y0, x1, y1, (x, y, n) => (c2 && n % 3 === 1) ? c2 : c); }
function drawArm(pb, s, pose, sx, sy, team, B) {
  const sleeve = shade(s.top, 0.88), hand = s.faceless ? '#2a2a2a' : s.skin, wc = s.wc || '#c0c0c8', wd = shade(wc, 0.65), wl = shade(wc, 1.3), wood = '#6a4a2a';
  let hx, hy;
  const P = pose.arm;
  if (P === 'wind') { hx = sx; hy = sy - 3; } else if (P === 'strike' || P === 'draw' || P === 'loose') { hx = sx + 3; hy = sy + 1; } else { hx = sx + 1; hy = sy + 3; }
  const w = s.wpn;
  // weapon behind hand
  if (w === 'sword') {
    if (P === 'wind') { pb.line(hx - 1, hy - 1, hx - 4, hy - 5, wc); pb.set(hx - 4, hy - 5, wl); pb.set(hx, hy, '#6a4a20'); }
    else if (P === 'strike') { pb.line(hx + 1, hy, hx + 6, hy + 2, wc); pb.set(hx + 6, hy + 2, wl); pb.set(hx + 1, hy - 1, '#8a6a30'); pb.set(hx + 1, hy + 1, '#8a6a30'); }
    else { pb.line(hx + 1, hy - 1, hx + 1, hy - 6, wc); pb.set(hx + 1, hy - 6, wl); pb.set(hx, hy - 1, '#8a6a30'); pb.set(hx + 2, hy - 1, '#8a6a30'); }
  } else if (w === 'spear' || w === 'glaive') {
    if (P === 'wind') { pb.line(hx - 6, hy, hx + 3, hy, wood); pb.rect(hx + 4, hy, 2, 1, wc); if (w === 'glaive') { pb.rect(hx + 4, hy - 1, 3, 1, wl); } pb.set(hx - 4, hy - 1, team); }
    else if (P === 'strike') { pb.line(hx - 3, hy, hx + 7, hy, wood); pb.rect(hx + 8, hy, 2, 1, wl); if (w === 'glaive') { pb.rect(hx + 7, hy - 1, 3, 1, wc); pb.set(hx + 10, hy, wl); } }
    else { pb.line(hx + 1, hy + 3, hx + 1, hy - 10, wood); pb.rect(hx + 1, hy - 12, 1, 2, wl); if (w === 'glaive') { pb.rect(hx + 2, hy - 12, 1, 3, wc); pb.set(hx + 1, hy - 13, wl); } else { pb.set(hx + 2, hy - 9, team); pb.set(hx + 3, hy - 9, team); pb.set(hx + 2, hy - 8, team); } }
  } else if (w === 'axe' || w === 'hammer' || w === 'club' || w === 'pick') {
    const head = (bx, by, dx, dy) => {
      if (w === 'axe') { pb.rect(bx, by - 1, 2, 3, wc); pb.set(bx + (dx > 0 ? 2 : -1), by, wl); }
      else if (w === 'hammer') { pb.rect(bx - 1, by - 1, 3, 2, wc); pb.set(bx - 1, by - 1, wl); }
      else if (w === 'club') { pb.rect(bx - 1, by - 1, 3, 3, wc); pb.set(bx, by - 1, shade(wc, 1.3)); }
      else { pb.line(bx - 2, by + 1, bx + 2, by - 1, wc); }
    };
    const sh = w === 'club' ? wc : wood;
    if (P === 'wind') { pb.line(hx, hy, hx - 3, hy - 4, sh); head(hx - 4, hy - 5, -1, -1); }
    else if (P === 'strike') { pb.line(hx, hy, hx + 4, hy + 1, sh); head(hx + 5, hy + 1, 1, 0); }
    else { pb.line(hx + 1, hy + 1, hx + 1, hy - 4, sh); head(hx + 1, hy - 5, 0, -1); }
  } else if (w === 'staff') {
    if (P === 'strike' || P === 'wind') { pb.line(hx - 2, hy + 4, hx + 3, hy - 6, wood); pb.rect(hx + 3, hy - 8, 2, 2, wc); pb.set(hx + 5, hy - 9, '#ffffff'); pb.set(hx + 2, hy - 9, wl); }
    else { pb.line(hx + 1, hy + 5, hx + 1, hy - 9, wood); pb.rect(hx, hy - 11, 2, 2, wc); pb.set(hx + 1, hy - 12, wl); }
  } else if (w === 'pot' || w === 'hive') {
    // a clay or iron pot with a lit rag (or a woven hive buzzing with hornets); thrown away on the strike
    if (P !== 'strike') { const px = hx + 1, py = P === 'wind' ? hy - 3 : hy - 1;
      pb.circle(px, py, 2.4, (x, y, dx, dy) => dy < -0.3 && dx < 0.3 ? wl : (dx > 0.3 || dy > 0.4) ? wd : wc);
      if (w === 'hive') { pb.set(px - 1, py, wd); pb.set(px + 1, py - 1, wd); pb.set(px + 3, py - 3, '#1a1408'); pb.set(px - 2, py - 3, '#e0c040'); }
      else { pb.set(px, py - 3, '#ffa030'); pb.set(px, py - 4, '#ffe070'); pb.set(px + 1, py - 3, '#ff6010'); } }
  } else if (w === 'torch' || w === 'lamp') {
    const tip = w === 'torch' ? ['#ff5010', '#ffa030', '#ffe070'] : ['#d8c070', '#fff4c0', '#ffffff'];
    let ex, ey; if (P === 'strike' || P === 'wind') { pb.line(hx - 1, hy + 3, hx + 3, hy - 5, wood); ex = hx + 3; ey = hy - 6; } else { pb.line(hx + 1, hy + 4, hx + 1, hy - 7, wood); ex = hx + 1; ey = hy - 8; }
    if (w === 'lamp') { pb.rect(ex - 1, ey - 1, 3, 3, '#a08a50'); pb.set(ex, ey, '#ffffff'); pb.set(ex, ey - 2, tip[1]); }
    else { pb.set(ex, ey, tip[0]); pb.set(ex - 1, ey - 1, tip[1]); pb.set(ex, ey - 1, tip[2]); pb.set(ex + 1, ey - 1, tip[1]); pb.set(ex, ey - 2, tip[1]); }
  } else if (w === 'bow') {
    const bc = wc, bd = shade(wc, 0.7);
    if (P === 'draw' || P === 'loose' || P === 'strike') {
      const bx = hx + 1; pb.set(bx, hy - 4, bd); pb.set(bx + 1, hy - 3, bc); pb.set(bx + 1, hy - 2, bc); pb.set(bx + 2, hy - 1, bc); pb.set(bx + 2, hy, bc); pb.set(bx + 2, hy + 1, bc); pb.set(bx + 1, hy + 2, bc); pb.set(bx + 1, hy + 3, bc); pb.set(bx, hy + 4, bd);
      if (P === 'draw') { pb.line(bx, hy - 4, sx - 1, hy, '#e8e0c8'); pb.line(sx - 1, hy, bx, hy + 4, '#e8e0c8'); pb.line(sx - 1, hy, bx + 4, hy, '#c8a070'); pb.set(bx + 5, hy, '#e0e0e8'); }
      else pb.line(bx, hy - 4, bx, hy + 4, '#e8e0c8');
    } else {
      const bx = hx + 1; pb.set(bx, hy - 5, bd); pb.set(bx + 1, hy - 4, bc); pb.set(bx + 1, hy - 3, bc); pb.set(bx + 2, hy - 2, bc); pb.set(bx + 2, hy - 1, bc); pb.set(bx + 2, hy, bc); pb.set(bx + 1, hy + 1, bc); pb.set(bx + 1, hy + 2, bc); pb.set(bx, hy + 3, bd);
      pb.line(bx, hy - 5, bx, hy + 3, '#d8d0b8');
    }
  }
  // arm
  pb.line(sx, sy, hx, hy, sleeve); pb.set(hx, hy, hand);
  if (P === 'draw') { pb.set(sx - 1, hy, hand); }
}
function drawHumanoid(pb, s, team, pose, ax, ay, mounted) {
  const B = BODY[s.body] || BODY.human; const lh = mounted ? 0 : B.lh;
  const low = (!mounted && pose.leg) ? 1 : 0;
  const legTop = ay - lh + 1;
  const tTop = (mounted ? ay - B.th + 1 : legTop - B.th) + low;
  const tx0 = ax - (B.tw >> 1), hunch = B.hunch || 0;
  const hx0 = ax - (B.hw >> 1) + hunch, hTop = tTop - B.hh + hunch;
  const top = s.top, topD = shade(top, 0.7), topL = shade(top, 1.2);
  if (s.cloak) { const cl = s.cloak, ch = B.th + (mounted ? 2 : Math.ceil(lh * 0.75)); pb.rect(tx0 - 1, tTop + 1, 2, ch, shade(cl, 0.8)); pb.rect(tx0 - 2, tTop + 3, 1, ch - 3, cl); pb.set(tx0 - 2 - (pose.leg ? 1 : 0), tTop + ch, cl); }
  if (!mounted) {
    if (s.robe) {
      for (let r = 0; r < lh; r++) { const wr = B.tw + Math.floor((r + 1) / 2); const x0 = ax - (wr >> 1) - 1; pb.rect(x0, legTop + r, wr + 1, 1, r === lh - 1 ? (s.trim || topD) : (r % 3 === 2 ? topD : top)); pb.set(x0, legTop + r, topD); }
      pb.rect(ax - 1 + pose.leg, ay + 1, 2, 1, s.boots || '#222');
    } else {
      const legs = s.legs, legD = shade(legs, 0.68), boots = s.boots || shade(legs, 0.5);
      const drawLeg = (x, off, c) => { for (let r = 0; r < lh; r++) { const xo = Math.round(off * (r + 1) / lh); pb.rect(x + xo, legTop + r, 2, 1, r >= lh - 1 ? boots : c); } };
      const sw = lh >= 5 ? 2 : 1; drawLeg(ax - 2, -pose.leg * sw, legD); drawLeg(ax, pose.leg * sw, legs); if (!pose.leg) pb.rect(ax - 1, legTop + 1, 1, lh - 2, shade(legs, 0.5));
    }
  } else { pb.rect(ax - 1, ay + 1, 2, 3, s.legs); pb.rect(ax - 1, ay + 4, 3, 1, s.boots || '#222'); }
  pb.rect(tx0, tTop, B.tw, B.th, top); pb.rect(tx0, tTop, 1, B.th, topD); pb.rect(tx0 + 1, tTop, B.tw - 1, 1, topL);
  if (s.trim) pb.rect(tx0, tTop + B.th - 2, B.tw, 1, s.trim);
  pb.rect(ax + (B.tw > 4 ? 1 : 0), tTop + 1, 1, Math.max(1, B.th - 3), team);
  const skin = s.faceless ? '#0c0a0c' : s.skin;
  pb.rect(hx0, hTop, B.hw, B.hh, skin); pb.rect(hx0, hTop + B.hh - 1, B.hw, 1, s.faceless ? '#0c0a0c' : shade(s.skin, 0.8));
  if (s.faceless) { pb.set(hx0 + B.hw - 1, hTop + 1, s.eye || '#ff3010'); pb.set(hx0 + B.hw - 2, hTop + 1, s.eye || '#ff3010'); }
  else pb.set(hx0 + B.hw - 2, hTop + 1, s.body === 'goblin' || s.body === 'brute' ? '#e8d040' : '#1a1010');
  if (s.body === 'orc' || s.body === 'uruk') pb.set(hx0 + B.hw - 1, hTop + B.hh - 1, '#ece4cc');
  if (B.ears) { pb.set(hx0 - 1, hTop + 1, skin); pb.set(hx0 - 2, hTop, skin); }
  if (s.body === 'goblin' || s.body === 'brute') pb.set(hx0 + B.hw, hTop + 2, skin);
  drawHelm(pb, s, hx0, hTop, B.hw, B.hh, team);
  if (s.beard) { pb.rect(hx0 + 1, hTop + B.hh - 1, B.hw - 1, 2, s.hair); pb.rect(hx0 + 2, hTop + B.hh + 1, B.hw - 2, 2, s.hair); pb.set(hx0 + B.hw - 1, hTop + B.hh + 3, shade(s.hair, 0.8)); }
  if (s.shield) {
    const sx = tx0 - 1, sy = tTop + 1, sh = Math.min(5, B.th); const sc = s.shield;
    pb.rect(sx, sy, 4, sh, sc); pb.rect(sx, sy, 1, sh, shade(sc, 0.65)); pb.rect(sx + 1, sy, 3, 1, shade(sc, 1.3)); pb.set(sx + 2, sy + (sh >> 1), team); pb.set(sx, sy, null);
  }
  drawArm(pb, s, pose, tx0 + B.tw - 1, tTop + 1, team, B);
  return { headY: hTop };
}
// ---------- mounts ----------
function drawMount(pb, s, team, leg, ax, ay) {
  const c = s.mc, cd = shade(c, 0.7), cl = shade(c, 1.18), mane = s.mane || shade(c, 0.45), hoof = '#2a2420';
  const legsAt = (xs, len, top) => xs.forEach(([x, o], i) => { const col = i < 2 ? cd : c; for (let r = 0; r < len; r++) { const xo = Math.round(o * (r + 1) / len); pb.set(x + xo, top + r, r === len - 1 ? hoof : col); } });
  if (s.mount === 'horse' || s.mount === 'elk') {
    legsAt([[ax - 6, -leg], [ax + 3, leg], [ax - 4, leg], [ax + 5, -leg]], 6, ay - 5);
    pb.rect(ax - 7, ay - 10, 13, 5, c); pb.rect(ax - 6, ay - 11, 11, 1, cl); pb.rect(ax - 6, ay - 5, 11, 1, cd); pb.rect(ax - 7, ay - 10, 1, 5, cd);
    if (s.mount === 'elk') pb.rect(ax - 5, ay - 6, 9, 1, shade(c, 1.5));
    pb.poly([[ax + 3, ay - 10], [ax + 6, ay - 16], [ax + 9, ay - 15], [ax + 7, ay - 8]], c);
    pb.rect(ax + 7, ay - 17, 4, 3, c); pb.rect(ax + 10, ay - 16, 2, 2, cd); pb.set(ax + 8, ay - 18, c); pb.set(ax + 9, ay - 16, '#100c0c');
    if (s.eye) pb.set(ax + 9, ay - 16, s.eye);
    if (s.mount === 'horse') { pb.line(ax + 4, ay - 11, ax + 7, ay - 17, mane); pb.line(ax + 3, ay - 11, ax + 6, ay - 17, mane); pb.line(ax - 8, ay - 10, ax - 9, ay - 4, mane); pb.set(ax - 8, ay - 5, mane); }
    else { const an = '#e8dcc0'; pb.line(ax + 8, ay - 18, ax + 6, ay - 23, an); pb.line(ax + 7, ay - 21, ax + 4, ay - 22, an); pb.line(ax + 9, ay - 18, ax + 11, ay - 23, an); pb.line(ax + 10, ay - 21, ax + 13, ay - 22, an); pb.set(ax - 8, ay - 10, cl); }
    pb.rect(ax - 3, ay - 11, 6, 4, team); pb.rect(ax - 3, ay - 8, 6, 1, shade(team, 0.6)); pb.rect(ax - 2, ay - 12, 4, 1, '#4a3020');
    return { x: ax - 1, y: ay - 12 };
  }
  if (s.mount === 'warg') {
    legsAt([[ax - 5, -leg], [ax + 3, leg], [ax - 3, leg], [ax + 5, -leg]], 5, ay - 4);
    pb.rect(ax - 6, ay - 9, 12, 5, c); pb.rect(ax - 5, ay - 10, 9, 1, cd); pb.rect(ax - 6, ay - 5, 11, 1, cd); pb.rect(ax - 3, ay - 10, 4, 1, mane);
    pb.rect(ax + 5, ay - 11, 4, 4, c); pb.rect(ax + 9, ay - 9, 3, 2, c); pb.set(ax + 11, ay - 9, '#100c0c'); pb.set(ax + 6, ay - 12, cd); pb.set(ax + 6, ay - 13, cd);
    pb.set(ax + 7, ay - 10, '#ffd020'); pb.set(ax + 10, ay - 7, '#f0f0e0'); pb.set(ax + 9, ay - 7, '#f0f0e0');
    pb.line(ax - 7, ay - 9, ax - 9, ay - 12, c); pb.set(ax - 10, ay - 12, cl);
    pb.rect(ax - 3, ay - 10, 5, 2, team);
    return { x: ax - 1, y: ay - 11 };
  }
  // boar
  legsAt([[ax - 4, -leg], [ax + 3, leg], [ax - 2, leg], [ax + 4, -leg]], 3, ay - 2);
  pb.ellipse(ax, ay - 6, 7, 4, (x, y, dx, dy) => dy < -0.5 ? cl : dy > 0.5 ? cd : c);
  pb.rect(ax + 5, ay - 8, 4, 4, c); pb.set(ax + 9, ay - 6, cd); pb.set(ax + 9, ay - 5, cd); pb.set(ax + 9, ay - 7, '#f0ecd8'); pb.set(ax + 10, ay - 8, '#f0ecd8'); pb.set(ax + 7, ay - 7, '#100c0c');
  for (let i = -5; i < 4; i += 2) pb.set(ax + i, ay - 11, shade(c, 0.4));
  pb.rect(ax - 3, ay - 10, 5, 3, team);
  return { x: ax - 1, y: ay - 10 };
}
// ---------- wild beasts (neutral creeps) ----------
function drawBeast(pb, s, pose, ax, ay) {
  const z = s.bz || 1, S = v => Math.round(v * z), c = s.mc;
  if (s.beast === 'boar') { drawMount(pb, s, shade(c, 0.82), pose.leg, ax, ay); if (pose.arm === 'strike') pb.set(ax + 10, ay - 9, '#f0ecd8'); return; }
  if (s.beast === 'warg') {
    const cd = shade(c, 0.66), cl = shade(c, 1.28), mane = s.mane || shade(c, 0.5), lg = pose.leg, st = pose.arm === 'strike', wd = pose.arm === 'wind';
    const leg = (x, off, col) => { const L = S(5); for (let r = 0; r < L; r++) pb.set(x + Math.round(off * (r + 1) / L), ay - L + 1 + r, r === L - 1 ? '#2a2420' : col); };
    leg(ax - S(6), -lg, cd); leg(ax + S(4), lg, cd);
    pb.line(ax - S(9), ay - S(8), ax - S(13), ay - S(10), c); pb.line(ax - S(13), ay - S(10), ax - S(15), ay - S(9), cl); pb.set(ax - S(10), ay - S(7), cd);
    pb.rect(ax - S(9), ay - S(9), S(16), S(5), c); pb.rect(ax - S(8), ay - S(10), S(13), 1, cl); pb.rect(ax - S(9), ay - S(5), S(15), 1, cd); pb.rect(ax - S(2), ay - S(10), S(8), S(2), mane);
    leg(ax - S(4), lg, c); leg(ax + S(6), -lg, c);
    const hx = ax + S(7) + (st ? S(2) : 0), hy = ay - S(12) + (st ? S(2) : wd ? -1 : 0);
    pb.rect(ax + S(5), ay - S(11), S(4), S(4), c); pb.rect(ax + S(5), ay - S(11), S(4), 1, mane);
    pb.rect(hx, hy, S(5), S(4), c); pb.rect(hx, hy, S(5), 1, cl); pb.rect(hx + S(5), hy + S(1), S(3), S(2), c); pb.set(hx + S(8) - 1, hy + S(1), '#100c0c');
    pb.set(hx + S(1), hy - 1, cd); pb.set(hx + S(1), hy - 2, cd); pb.set(hx + S(2), hy - 1, cd); pb.set(hx + S(3), hy - 1, cd); pb.set(hx + S(3), hy - 2, cd);
    pb.set(hx + S(3), hy + S(1), s.eye || '#ffd020');
    if (st || wd) { pb.rect(hx + S(5), hy + S(3), S(3), 1, '#5a1010'); pb.set(hx + S(6), hy + S(3), '#f0f0e0'); pb.set(hx + S(7) - 1, hy + S(3) + 1, '#f0f0e0'); }
    return;
  }
  // spider: abdomen behind, high-kneed legs in a lighter shade so they read against the dark body
  const cd = shade(c, 0.6), cl = shade(c, 1.5), lc = shade(c, 1.55), lcd = shade(c, 1.15);
  const tx = ax + S(5), ty = ay - S(6), bx = ax - S(3), by = ay - S(8);
  const leg = (i, far) => {
    const col = far ? lcd : lc, lift = pose.leg && ((i + (far ? 1 : 0)) % 2 === (pose.leg > 0 ? 0 : 1)) ? S(2) : 0, dx = far ? S(2) : 0;
    let kx = tx - S(6) + i * S(4.5) + dx, ky = ty - S(7) - lift, fx = tx - S(12) + i * S(7) + dx, fy = ay - (far ? 1 : 0) - (lift ? 1 : 0);
    if (i === 3 && pose.arm === 'wind') { kx = tx + S(4); ky = ty - S(11); fx = tx + S(9); fy = ty - S(7); }
    if (i === 3 && pose.arm === 'strike') { kx = tx + S(6); ky = ty - S(5); fx = tx + S(12); fy = ty + S(1); }
    const w = z >= 1.5 ? 2 : 1; pb.thick(tx + i - 1, ty, kx, ky, col, w); pb.thick(kx, ky, fx, fy, col, w); pb.set(kx, ky, shade(col, 1.3));
  };
  for (let i = 0; i < 4; i++) leg(i, true);
  pb.ellipse(bx, by, S(5.8), S(4.4), (x, y, dx, dy) => dy < -0.45 && dx < 0.3 ? cl : dy > 0.5 || dx < -0.75 ? cd : hash2(x, y, 5) < 0.08 ? cd : c);
  pb.rect(bx - S(1), by - S(2), S(2), 1, '#c83018'); pb.rect(bx, by - S(1), 1, S(2), '#c83018');
  pb.ellipse(tx, ty, S(3), S(2.4), (x, y, dx, dy) => dy < -0.4 ? cl : c);
  for (let i = 0; i < 4; i++) leg(i, false);
  const eye = s.eye || '#e04020'; pb.set(tx + S(2), ty - S(1), eye); pb.set(tx + S(1), ty - S(1), eye); pb.set(tx + S(2), ty - S(2), shade(eye, 0.7));
  pb.set(tx + S(3), ty + S(1), '#e8e0c8'); pb.set(tx + S(3), ty + S(2), '#e8e0c8');
}
// ---------- trolls ----------
function drawTroll(pb, s, team, pose, ax, ay) {
  const z = s.tsz || 1, S = v => Math.max(1, Math.round(v * z));
  const sk = s.skin, skD = shade(sk, 0.68), skL = shade(sk, 1.22), skDD = shade(sk, 0.48), hide = s.hide;
  const leg = pose.leg, lh = S(9), lw = S(4);
  const hipY = ay - lh, th = S(12), tTop = hipY - th + 2 + (leg ? 1 : 0);
  // far arm (hangs behind, darker)
  const bsx = ax - S(4), bsy = tTop + S(3);
  pb.thick(bsx, bsy, bsx - S(3), hipY + S(2), skDD, S(3)); pb.rect(bsx - S(5), hipY + S(2), S(4), S(3), skDD);
  // legs with a gap between them
  const drawLeg = (x, off, c) => { for (let r = 0; r < lh; r++) { const xo = Math.round(off * (r + 1) / lh); pb.rect(x + xo, hipY + r, lw, 1, r < 2 ? shade(c, 0.85) : c); } const fx = x + Math.round(off); pb.rect(fx - 1, ay, lw + 2, 1, skDD); pb.set(fx + lw + 1, ay, skDD); };
  drawLeg(ax - lw - 1, -leg * S(2), skD); drawLeg(ax + 1, leg * S(2), sk);
  // hunched torso: broad shoulders, rounded back
  const L = ax - S(7), R = ax + S(6);
  pb.poly([[L, tTop + S(5)], [L + S(2), tTop + S(1)], [ax - S(2), tTop - S(1)], [R - S(2), tTop], [R, tTop + S(5)], [ax + S(4), hipY + 1], [ax - S(5), hipY + 1]],
    (x, y) => { if (x < L + S(2)) return skD; if (y < tTop + S(2) && x < R - S(2)) return skL; if (x > R - S(2)) return skD; return hash2(x, y, 7) < 0.07 ? skD : sk; });
  pb.line(ax - S(3), tTop + S(6), ax + S(2), tTop + S(7), skD); pb.line(ax - S(1), tTop + S(4), ax + S(3), tTop + S(4), skD);
  if (s.armour) { const a = s.armour; pb.rect(L + S(1), tTop + S(1), S(5), S(4), a); pb.rect(L + S(1), tTop + S(1), S(5), 1, shade(a, 1.4)); pb.rect(ax - S(2), tTop + S(3), S(6), S(5), a); pb.rect(ax - S(2), tTop + S(3), S(6), 1, shade(a, 1.35)); pb.set(ax, tTop + S(5), shade(a, 0.6)); }
  // belt + loincloth in team colour
  pb.rect(ax - S(5), hipY - S(1), S(10), S(2), hide); pb.rect(ax - S(5), hipY - S(1), S(10), 1, shade(hide, 1.3));
  pb.poly([[ax - S(3), hipY + 1], [ax + S(3), hipY + 1], [ax + S(2), hipY + S(5)], [ax - S(2), hipY + S(5)]], team); pb.rect(ax - S(3), hipY + 1, 1, S(3), shade(team, 0.6));
  // head: forward and low, heavy brow, jaw and tusks
  const hx = ax + S(2), hy = tTop - S(2), hw = S(6), hh = S(6);
  pb.rect(hx, hy, hw, hh, sk); pb.rect(hx, hy, hw, 1, skL); pb.rect(hx, hy, 1, hh, skD);
  pb.rect(hx + 1, hy + S(2), hw, 1, skDD);
  pb.set(hx + hw - S(2), hy + S(3), s.glow || '#ffd040'); pb.set(hx + hw - S(2) - 1, hy + S(3), s.glow ? shade(s.glow, 0.6) : '#1a1008');
  pb.rect(hx + hw, hy + S(2), S(2), S(2), skD);
  pb.rect(hx + 1, hy + hh - S(1), hw, S(2), skD); if (!s.golem && !s.leafy) { pb.set(hx + hw - 1, hy + hh - S(1), '#f0e8d0'); pb.set(hx + S(2), hy + hh - S(1), '#f0e8d0'); }
  if (s.golem) { for (let i = 0; i < 4; i++) pb.set(ax - S(3) + i * S(2), tTop + S(6) + (i % 2), s.glow); pb.line(L + S(2), tTop + S(3), ax - S(2), tTop + S(8), skD); }
  if (s.leafy) { const pal = ['#2a4a1c', '#3a6a26', '#4e8a30', '#6aaa40']; for (let i = 0; i < 7; i++) { const cx = hx + S(2) + (hash2(i, 1, 9) - 0.5) * S(14), cy = hy - S(2) + (hash2(i, 2, 9) - 0.6) * S(8), rr = S(3) + hash2(i, 3, 9) * S(3); pb.ellipse(cx, cy, rr, rr * 0.8, (x, y, dx, dy) => pal[clamp(Math.floor((0.6 - dy * 0.5 - dx * 0.2 + (hash2(x, y, 4) - 0.5) * 0.4) * 4), 0, 3)]); } pb.line(L + S(1), tTop + S(2), L - S(3), tTop - S(4), skD); pb.line(R - S(1), tTop + S(1), R + S(2), tTop - S(5), skD); for (let i = 0; i < 4; i++) pb.set(ax - S(4) + i * S(3), tTop + S(4) + (i % 3), '#2a1c10'); }
  pb.set(hx - 1, hy + S(2), skD); pb.set(hx - 2, hy + S(1), skD);
  if (s.crown) { const g = '#d8b040'; pb.rect(hx, hy - 1, hw, 1, g); pb.set(hx, hy - 2, g); pb.set(hx + S(2), hy - 2, g); pb.set(hx + S(4), hy - 2, g); pb.set(hx + hw - 1, hy - 3, '#fff0a0'); pb.set(hx + hw - 1, hy - 2, g); }
  // near arm with weapon
  const sx = ax + S(3), sy = tTop + S(3); let hx2, hy2;
  if (pose.arm === 'wind') { hx2 = sx - S(1); hy2 = tTop - S(7); } else if (pose.arm === 'strike') { hx2 = sx + S(9); hy2 = tTop + S(6); } else { hx2 = sx + S(3); hy2 = hipY + S(3); }
  const wc = s.wc, wd = shade(wc, 0.65);
  if (s.wpn === 'club' || s.wpn === 'log' || s.wpn === 'hammer') {
    const Lw = S(s.wpn === 'log' ? 14 : 10); let ex, ey;
    if (pose.arm === 'wind') { ex = hx2 - S(4); ey = hy2 - Lw + S(2); } else if (pose.arm === 'strike') { ex = hx2 + Lw; ey = hy2 + S(3); } else { ex = hx2 + S(3); ey = hy2 - Lw + S(3); }
    if (s.wpn === 'hammer') { pb.thick(hx2, hy2, ex, ey, '#5a3a20', 2); pb.rect(ex - S(3), ey - S(2), S(6), S(4), wc); pb.rect(ex - S(3), ey - S(2), S(6), 1, shade(wc, 1.35)); pb.rect(ex - S(3), ey + S(2) - 1, S(6), 1, wd); }
    else { const t = s.wpn === 'log' ? S(4) : S(3); pb.thick(hx2, hy2, ex, ey, wd, t); pb.thick(hx2, hy2, ex, ey, wc, Math.max(1, t - 1)); pb.set(ex, ey, shade(wc, 1.3)); if (s.wpn === 'log') { pb.set((hx2 + ex) / 2, (hy2 + ey) / 2, wd); } }
  } else if (s.wpn === 'rock') {
    if (pose.arm !== 'strike') { const ry = pose.arm === 'wind' ? hy2 - S(4) : hy2 - S(1); pb.circle(hx2 + 1, ry, S(4), (x, y, dx, dy) => dy < -0.3 && dx < 0.3 ? shade(wc, 1.3) : (dx > 0.3 || dy > 0.4) ? shade(wc, 0.7) : wc); }
  } else if (s.wpn === 'claws') { pb.set(hx2 + 3, hy2 - 1, wc); pb.set(hx2 + 3, hy2 + 1, wc); pb.set(hx2 + 4, hy2, wc); }
  pb.thick(sx, sy, hx2, hy2, sk, S(3)); pb.line(sx, sy - 1, hx2, hy2 - 1, skL); pb.rect(hx2 - 1, hy2 - 1, S(4), S(3), skD);
}
// ---------- siege ----------
function drawSiege(pb, s, team, pose, ax, ay) {
  const wood = s.wood, wd = shade(wood, 0.65), wl = shade(wood, 1.25), tr = s.trim, iron = '#4a4a52';
  const wheel = (cx, cy, r) => { pb.circle(cx, cy, r, wd); pb.circle(cx, cy, r - 1, null); for (let a = 0; a < 4; a++) { const an = a * Math.PI / 4 + pose.spin; pb.line(cx - Math.cos(an) * (r - 1), cy - Math.sin(an) * (r - 1), cx + Math.cos(an) * (r - 1), cy + Math.sin(an) * (r - 1), wood); } pb.set(cx, cy, iron); };
  const fired = pose.arm === 'strike';
  if (s.engine === 'catapult') {
    pb.rect(ax - 13, ay - 9, 26, 3, wood); pb.rect(ax - 13, ay - 9, 26, 1, wl); pb.rect(ax - 13, ay - 7, 26, 1, wd);
    pb.rect(ax - 3, ay - 18, 2, 10, wood); pb.rect(ax + 2, ay - 18, 2, 10, wd); pb.rect(ax - 4, ay - 19, 9, 2, wl); pb.rect(ax - 4, ay - 17, 9, 1, tr);
    const px = ax, py = ay - 13; const ex = fired ? ax + 5 : ax - 13, ey = fired ? ay - 29 : ay - 10;
    pb.thick(px, py, ex, ey, wl, 2); pb.rect(ex - 2, ey - 2, 4, 3, wd); if (!fired) { pb.rect(ex - 1, ey - 3, 3, 2, '#8a8478'); }
    pb.rect(ax + 4, ay - 25, 1, 7, wd); pb.rect(ax + 5, ay - 25, 3, 2, team);
    if (tr) { pb.set(ax - 13, ay - 9, tr); pb.set(ax + 12, ay - 9, tr); }
    wheel(ax - 8, ay - 4, 4); wheel(ax + 8, ay - 4, 4);
  } else if (s.engine === 'trebuchet') {
    pb.rect(ax - 15, ay - 8, 30, 3, wood); pb.rect(ax - 15, ay - 8, 30, 1, wl);
    pb.thick(ax - 9, ay - 7, ax - 1, ay - 30, wood, 2); pb.thick(ax + 9, ay - 7, ax + 1, ay - 30, wd, 2); pb.rect(ax - 2, ay - 31, 5, 2, wl);
    const px = ax, py = ay - 29;
    const lx = fired ? ax + 14 : ax - 18, ly = fired ? ay - 40 : ay - 10, cx = fired ? ax - 6 : ax + 6, cy = fired ? ay - 24 : ay - 36;
    pb.thick(px, py, lx, ly, wl, 2); pb.thick(px, py, cx, cy, wl, 2); pb.rect(cx - 3, cy - 2, 7, 6, '#5a5a60'); pb.rect(cx - 3, cy - 2, 7, 1, '#8a8a90');
    pb.line(lx, ly, lx + (fired ? 4 : -3), ly + (fired ? -2 : 4), '#c8b890'); if (!fired) pb.rect(lx - 4, ly + 4, 3, 3, '#8a8478');
    pb.rect(ax - 1, ay - 37, 1, 6, wd); pb.rect(ax, ay - 37, 4, 3, team); pb.set(ax + 1, ay - 36, tr);
    wheel(ax - 11, ay - 3, 3); wheel(ax + 11, ay - 3, 3);
  } else if (s.engine === 'tower') {
    pb.rect(ax - 13, ay - 9, 26, 3, wood); pb.rect(ax - 13, ay - 9, 26, 1, wl);
    pb.poly([[ax - 11, ay - 9], [ax - 8, ay - 40], [ax + 8, ay - 40], [ax + 11, ay - 9]], (x, y) => (x % 3 === 0) ? wd : x > ax + 1 ? shade(wood, 0.82) : wood);
    for (const yy of [ay - 18, ay - 29]) pb.rect(ax - 10, yy, 21, 1, tr);
    pb.rect(ax - 11, ay - 43, 23, 3, wl); for (let i = 0; i < 6; i++) pb.rect(ax - 11 + i * 4, ay - 46, 2, 3, wood);
    for (const [x, y] of [[ax - 4, ay - 25], [ax + 3, ay - 25], [ax - 1, ay - 35]]) { pb.rect(x, y, 2, 4, '#140e0a'); if (fired) pb.set(x, y + 1, '#ffd060'); }
    pb.rect(ax - 1, ay - 52, 1, 7, wd); pb.rect(ax, ay - 52, 5, 3, team);
    wheel(ax - 9, ay - 4, 4); wheel(ax + 9, ay - 4, 4);
  } else if (s.engine === 'wagon') {
    pb.rect(ax - 15, ay - 22, 30, 14, (x, y) => (x % 4 === 0) ? wd : y < ay - 19 ? wl : wood); pb.rect(ax - 16, ay - 24, 32, 2, shade(wood, 0.6));
    pb.poly([[ax - 16, ay - 24], [ax - 10, ay - 30], [ax + 10, ay - 30], [ax + 16, ay - 24]], (x, y) => (y % 2) ? tr : shade(tr, 0.8));
    for (let i = 0; i < 4; i++) { pb.circle(ax - 11 + i * 7, ay - 15, 3, team); pb.set(ax - 11 + i * 7, ay - 15, tr); }
    for (let i = 0; i < 3; i++) pb.line(ax + 15, ay - 20 + i * 4, ax + 19, ay - 21 + i * 4, '#c8c8d0');
    if (fired) { pb.set(ax - 4, ay - 28, '#ffd060'); pb.set(ax + 5, ay - 28, '#ffd060'); }
    pb.rect(ax - 14, ay - 36, 1, 6, wd); pb.rect(ax - 13, ay - 36, 4, 3, team);
    wheel(ax - 10, ay - 6, 5); wheel(ax + 10, ay - 6, 5);
  } else if (s.engine === 'ram') {
    const lx = fired ? 6 : 0;
    pb.thick(ax - 12 + lx, ay - 13, ax + 18 + lx, ay - 13, '#5a3a20', 3); pb.rect(ax + 17 + lx, ay - 16, 5, 6, tr); pb.rect(ax + 17 + lx, ay - 16, 5, 1, shade(tr, 1.4)); pb.set(ax + 21 + lx, ay - 15, '#ff4020');
    pb.poly([[ax - 16, ay - 8], [ax - 2, ay - 28], [ax + 14, ay - 8]], (x, y) => ((y + Math.floor(x / 3)) % 3 === 0) ? wd : (x > ax ? shade(wood, 0.8) : wood));
    pb.line(ax - 16, ay - 8, ax - 2, ay - 28, wl); pb.rect(ax - 16, ay - 9, 31, 2, shade(wood, 0.6));
    for (let i = 0; i < 3; i++) pb.rect(ax - 10 + i * 8, ay - 20 + i * 3, 3, 3, '#7a7a82');
    pb.rect(ax - 3, ay - 35, 1, 7, wd); pb.rect(ax - 2, ay - 35, 5, 3, team);
    wheel(ax - 10, ay - 4, 4); wheel(ax, ay - 4, 4); wheel(ax + 10, ay - 4, 4);
  } else {
    pb.rect(ax - 11, ay - 9, 22, 3, wood); pb.rect(ax - 11, ay - 9, 22, 1, wl);
    pb.rect(ax - 2, ay - 14, 4, 6, wd); pb.rect(ax - 10, ay - 15, 22, 2, wood); pb.rect(ax - 10, ay - 15, 22, 1, wl);
    const bx = ax + 7, bend = fired ? 1 : 0;
    pb.line(bx, ay - 14, bx + 2 - bend, ay - 22, wl); pb.line(bx + 2 - bend, ay - 22, bx + 1, ay - 25, wd);
    pb.line(bx, ay - 14, bx + 2 - bend, ay - 7, wl);
    const sxp = fired ? bx + 1 : ax - 6; pb.line(bx + 1, ay - 25, sxp, ay - 15, '#e8e0c8'); pb.line(sxp, ay - 15, bx + 2 - bend, ay - 7, '#e8e0c8');
    if (!fired) { pb.line(ax - 6, ay - 16, ax + 13, ay - 16, '#c8a070'); pb.rect(ax + 13, ay - 17, 2, 3, '#d0d0d8'); }
    if (tr) { pb.rect(ax - 10, ay - 13, 3, 1, tr); }
    pb.rect(ax - 9, ay - 22, 1, 7, wd); pb.rect(ax - 8, ay - 22, 3, 2, team);
    wheel(ax - 7, ay - 4, 4); wheel(ax + 7, ay - 4, 4);
  }
}
function drawWreck(pb, s, ax, ay) {
  const wood = s.wood || '#6a4a2a';
  pb.line(ax - 12, ay - 2, ax + 6, ay - 5, wood); pb.line(ax - 4, ay - 1, ax + 12, ay - 3, shade(wood, 0.7)); pb.line(ax - 6, ay - 6, ax + 2, ay - 1, shade(wood, 1.2));
  pb.circle(ax + 8, ay - 3, 3, shade(wood, 0.6)); pb.circle(ax + 8, ay - 3, 2, null);
}

// ---------- unit sprite cache ----------
const SPR = new Map();
const POSES = {
  idle: { leg: 0, arm: 'idle', spin: 0 }, w1: { leg: 1, arm: 'idle', spin: 0.4 }, w2: { leg: -1, arm: 'idle', spin: 0.8 },
  a1: { leg: 0, arm: 'wind', spin: 0 }, a2: { leg: 0, arm: 'strike', spin: 0 }
};
function unitSprite(def, team) {
  const key = def.id + team; let S = SPR.get(key); if (S) return S;
  const s = def.s; let w = 26, h = 30, ax = 12, ay = 27;
  if (s.kind === 'mount') { w = 34; h = 36; ax = 16; ay = 33; }
  if (s.kind === 'troll') { const z = s.tsz || 1; w = Math.ceil(46 * z); h = Math.ceil(50 * z); ax = w >> 1; ay = h - 3; }
  if (s.kind === 'siege') { w = 50; h = 56; ax = 24; ay = 52; }
  if (s.kind === 'beast') { const z = s.bz || 1; if (s.beast === 'boar') { w = 32; h = 26; ax = 14; ay = 23; } else { w = Math.ceil(36 * z); h = Math.ceil(28 * z); ax = w >> 1; ay = h - 3; } }
  S = { w, h, ax, ay, fr: {}, fl: {} };
  const bow = s.wpn === 'bow';
  for (const k of ['idle', 'w1', 'w2', 'a1', 'a2', 'dead']) {
    const pb = new PB(w, h);
    let pose = Object.assign({}, POSES[k] || POSES.idle);
    if (bow && k === 'a1') pose.arm = 'draw'; if (bow && k === 'a2') pose.arm = 'loose';
    if (s.kind === 'siege' && k === 'a1') pose.arm = 'idle';
    if (k === 'dead') {
      if (s.kind === 'siege') { drawWreck(pb, s, ax, ay); }
      else if (s.kind === 'beast') {
        const t = new PB(w, h); drawBeast(t, s, POSES.idle, ax, ay);
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const c = t.get(x, y); if (c >>> 24) pb.set(x, ay - Math.round((ay - y) * 0.4), c); }
        for (let i = 0; i < pb.d.length; i++) if (pb.d[i] >>> 24) { const c = pb.d[i]; const r = (c & 255) * 0.6, g = (c >> 8 & 255) * 0.55, b = (c >> 16 & 255) * 0.55; pb.d[i] = (255 << 24 | (b | 0) << 16 | (g | 0) << 8 | (r | 0)) >>> 0; }
      } else {
        const t = new PB(w, h); const p0 = POSES.idle;
        if (s.kind === 'foot') drawHumanoid(t, s, team, p0, ax, ay, false);
        else if (s.kind === 'mount') { const seat = drawMount(t, s, team, 0, ax, ay); drawHumanoid(t, s, team, p0, seat.x, seat.y, true); }
        else drawTroll(t, s, team, p0, ax, ay);
        // rotate 90deg (lying) — copy pixels
        const span = s.kind === 'foot' ? 22 : s.kind === 'mount' ? 30 : Math.round(40 * (s.tsz || 1));
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const c = t.get(x, y); if (c >>> 24) { const nx = ax - (span >> 1) + (ay - y), ny = ay - 2 + Math.round((x - ax) * 0.55); pb.set(nx, ny, c); } }
        // darken corpse
        for (let i = 0; i < pb.d.length; i++) if (pb.d[i] >>> 24) { const c = pb.d[i]; const r = (c & 255) * 0.6, g = (c >> 8 & 255) * 0.55, b = (c >> 16 & 255) * 0.55; pb.d[i] = (255 << 24 | (b | 0) << 16 | (g | 0) << 8 | (r | 0)) >>> 0; }
      }
    } else {
      if (s.kind === 'foot') drawHumanoid(pb, s, team, pose, ax, ay, false);
      else if (s.kind === 'mount') { const seat = drawMount(pb, s, team, pose.leg, ax, ay); drawHumanoid(pb, s, team, pose, seat.x, seat.y, true); }
      else if (s.kind === 'troll') drawTroll(pb, s, team, pose, ax, ay);
      else if (s.kind === 'beast') drawBeast(pb, s, pose, ax, ay);
      else drawSiege(pb, s, team, pose, ax, ay);
    }
    pb.outline(OUTLINE);
    const c = pb.canvas(); S.fr[k] = c; S.fl[k] = flipC(c);
  }
  S.white = silhouette(S.fr.idle, '#ffffff'); S.whiteF = flipC(S.white);
  SPR.set(key, S); return S;
}

// ===================== BUILDINGS =====================
const STYLES = {
  gondor: { wall: 'brick', wc: '#d6d2c6', roof: 'gable', rc: '#5a6478', rtex: 'tile', tower: 'cren', ground: '#9a968a', door: '#3a2c22', win: '#2a3040', accent: '#e8e8f0', crop: '#c8b050' },
  rohan: { wall: 'log', wc: '#8a5a32', roof: 'gable', rc: '#c8a444', rtex: 'thatch', tower: 'post', ground: '#8a7048', door: '#3a2414', win: '#e8b048', accent: '#e0b848', crop: '#d8c060', steep: 1 },
  woodelves: { wall: 'bark', wc: '#7a5a3a', roof: 'leaf', rc: '#4a8a36', rtex: 'leaf', tower: 'leaf', ground: '#5a4a30', door: '#2a1e12', win: '#c8e070', accent: '#b4c878', crop: '#7ab040' },
  imladris: { wall: 'plaster', wc: '#e6dcc6', roof: 'gable', rc: '#9a5a36', rtex: 'tile', tower: 'cone', ground: '#a8a090', door: '#5a3a22', win: '#f0d890', accent: '#d0b878', crop: '#90b850', curve: 1 },
  mordor: { wall: 'brick', wc: '#3a3432', roof: 'spike', rc: '#2a2424', rtex: 'iron', tower: 'spike', ground: '#3a302a', door: '#100808', win: '#ff5020', accent: '#c83818', crop: '#6a5a3a' },
  erebor: { wall: 'block', wc: '#7a746c', roof: 'step', rc: '#5e5852', rtex: 'stone', tower: 'cren', ground: '#6a645c', door: '#2a2018', win: '#ffc850', accent: '#e0a830', crop: '#c8b8a0' },
  goblins: { wall: 'plank', wc: '#6a5236', roof: 'tent', rc: '#8a7656', rtex: 'hide', tower: 'stilt', ground: '#4a3e2c', door: '#120e08', win: '#e0d040', accent: '#b4a04a', crop: '#7a6a4a' },
  wild: { wall: 'block', wc: '#8e8a7c', roof: 'step', rc: '#6a6658', rtex: 'stone', tower: 'cren', ground: '#6a6656', door: '#1a1612', win: '#24201a', accent: '#c8b878', crop: '#8a8a6a' },
  trolls: { wall: 'rock', wc: '#7a7468', roof: 'mound', rc: '#6a6458', rtex: 'rock', tower: 'rockpile', ground: '#5a5246', door: '#0e0c0a', win: '#e08030', accent: '#a8946a', crop: '#6a5a4a' }
};
function wallTex(kind, base, face, seed) {
  const b = C(base), d = C(shade(base, 0.72)), l = C(shade(base, 1.15)), dd = C(shade(base, 0.55));
  const f = face === 'R' ? 0.78 : 1;
  const pal = [b, d, l, dd].map(c => { if (f === 1) return c; const r = (c & 255) * f, g = (c >> 8 & 255) * f, bb = (c >> 16 & 255) * f; return (255 << 24 | (bb | 0) << 16 | (g | 0) << 8 | (r | 0)) >>> 0; });
  const sl = face === 'R' ? 0.5 : -0.5;
  return (x, y) => {
    const k = y + sl * x; const hn = hash2(x, y, seed);
    switch (kind) {
      case 'brick': { const row = Math.floor(k / 3); if (((k % 3) + 3) % 3 < 1) return pal[1]; if (((x + row * 3) % 6 + 6) % 6 === 0) return pal[1]; return hn < 0.12 ? pal[2] : hn > 0.92 ? pal[3] : pal[0]; }
      case 'block': { const row = Math.floor(k / 5); if (((k % 5) + 5) % 5 < 1) return pal[3]; if (((x + row * 5) % 10 + 10) % 10 === 0) return pal[3]; return hn < 0.15 ? pal[2] : hn > 0.88 ? pal[1] : pal[0]; }
      case 'log': { const m = ((Math.floor(k) % 3) + 3) % 3; return m === 0 ? pal[1] : m === 1 ? (hn < 0.2 ? pal[2] : pal[0]) : pal[2]; }
      case 'plank': { const col = Math.floor(x / 3); const v = hash2(col, 0, seed); if (x % 3 === 0) return pal[3]; return v < 0.33 ? pal[1] : v < 0.66 ? pal[0] : pal[2]; }
      case 'bark': { const v = vnoise(x * 0.9, y * 0.12, seed); return v < 0.35 ? pal[1] : v > 0.7 ? pal[2] : pal[0]; }
      case 'plaster': { if (((Math.floor(k) % 9) + 9) % 9 === 0) return C('#7a5a3a'); return hn < 0.08 ? pal[1] : pal[0]; }
      case 'rock': { const v = vnoise(x * 0.35, y * 0.35, seed); return v < 0.3 ? pal[1] : v < 0.38 ? pal[3] : v > 0.72 ? pal[2] : pal[0]; }
    }
    return pal[0];
  };
}
function roofTex(kind, base, front) {
  const b = shade(base, front ? 1 : 0.8), p = [C(b), C(shade(b, 0.72)), C(shade(b, 1.2)), C(shade(b, 0.55))];
  return (x, y) => {
    const hn = hash2(x, y, 77);
    switch (kind) {
      case 'tile': { const k = y + (front ? -0.5 : 0.5) * x; const row = Math.floor(k / 3); if (((k % 3) + 3) % 3 < 1) return p[1]; if (((x + row * 2) % 4 + 4) % 4 === 0) return p[3]; return hn < 0.1 ? p[2] : p[0]; }
      case 'thatch': { const v = vnoise(x * 0.8, y * 0.15, 9); return v < 0.3 ? p[1] : v > 0.72 ? p[2] : (hn < 0.05 ? p[3] : p[0]); }
      case 'iron': { if ((x % 5) === 0) return p[3]; return hn < 0.08 ? C('#6a2a1a') : (y % 4 === 0 ? p[1] : p[0]); }
      case 'hide': { if ((x + y) % 9 === 0) return p[1]; return hn < 0.1 ? p[2] : p[0]; }
      case 'stone': return hn < 0.15 ? p[1] : hn > 0.9 ? p[2] : p[0];
      default: return p[0];
    }
  };
}
function bldSprite(fk, type, team) {
  const key = 'B' + fk + type + team; let S = SPR.get(key); if (S) return S;
  const BD = bdef(fk, type), st = STYLES[FACTIONS[fk].style], n = BD.sz; type = BD.look;
  const E = ({ hq: 74, tower: 64, barracks: 44, stable: 40, workshop: 52, farm: 30, store: 34, forge: 62, sanctum: 104, trade: 40, wall: 24, beacon: 60, pit: 30, drums: 40, runestone: 36, hole: 22, trap: 10, grove: 40, fountain: 44, camp: 34, shaft: 56, ruintower: 74, treasury: 46, spring: 30, stones: 40 })[type] + (fk === 'woodelves' && type === 'hq' ? 16 : 0);
  const W = n * 32, H = n * 16 + E, pb = new PB(W, H);
  const P = (u, v) => [W / 2 + (u - v) * 16, E + (u + v) * 8];
  const seed = fk.length * 13 + type.length;
  // ground pad
  const gcol = st.ground;
  pb.poly([P(0.04, 0.04), P(n - 0.04, 0.04), P(n - 0.04, n - 0.04), P(0.04, n - 0.04)], (x, y) => { const h = hash2(x, y, seed); return h < 0.2 ? shade(gcol, 0.85) : h > 0.9 ? shade(gcol, 1.15) : gcol; });
  if (st.wall === 'brick' && fk === 'gondor') pb.poly([P(0.1, 0.1), P(n - 0.1, 0.1), P(n - 0.1, n - 0.1), P(0.1, n - 0.1)], (x, y) => ((y + 0.5 * x) % 4 < 1 || (y - 0.5 * x) % 8 < 1) ? '#8a867a' : '#a8a498');
  const box = (u0, v0, u1, v1, h, wall = st.wall, wc = st.wc) => {
    const A = P(u0, v0), B = P(u1, v0), Cc = P(u1, v1), D = P(u0, v1), up = p => [p[0], p[1] - h];
    pb.poly([D, Cc, up(Cc), up(D)], wallTex(wall, wc, 'L', seed));
    pb.poly([Cc, B, up(B), up(Cc)], wallTex(wall, wc, 'R', seed));
    pb.line(Cc[0], Cc[1] - h, Cc[0], Cc[1] - 1, shade(wc, 1.25));
    return { A: up(A), B: up(B), C: up(Cc), D: up(D), gA: A, gB: B, gC: Cc, gD: D, h, u0, v0, u1, v1 };
  };
  const top = (b, col) => pb.poly([b.A, b.B, b.C, b.D], col);
  const mid = (a, b, t = 0.5) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
  const roof = (b, kind = st.roof, rc = st.rc, rh = 10) => {
    const { A, B, C: Cc, D } = b;
    if (kind === 'gable') {
      rh = st.steep ? rh * 1.5 : rh;
      const r0 = mid(A, D), r1 = mid(B, Cc); const R0 = [r0[0] - 3, r0[1] - rh - 1.5], R1 = [r1[0] + 3, r1[1] - rh + 1.5];
      pb.poly([A, B, R1, R0], roofTex(st.rtex, rc, false));
      pb.poly([Cc, B, R1], wallTex(st.wall, st.wc, 'R', seed));
      const D2 = [D[0] - 3, D[1] + 2], C2 = [Cc[0] + 1, Cc[1] + 3];
      pb.poly([D2, C2, R1, R0], roofTex(st.rtex, rc, true));
      pb.line(R0[0], R0[1], R1[0], R1[1], shade(rc, 1.35)); pb.line(D2[0], D2[1], C2[0], C2[1], shade(rc, 0.5));
      if (st.curve) { pb.set(R0[0] - 1, R0[1] - 1, shade(rc, 1.3)); pb.set(R1[0] + 1, R1[1] - 1, shade(rc, 1.3)); }
      if (fk === 'rohan') { pb.line(R1[0], R1[1], R1[0] + 3, R1[1] - 4, '#d8b040'); pb.line(R1[0], R1[1], R1[0] - 2, R1[1] - 4, '#d8b040'); }
    } else if (kind === 'cone' || kind === 'spike' || kind === 'tent') {
      const c = mid(A, Cc); const ap = [c[0], c[1] - rh * (kind === 'tent' ? 1.6 : 2.2)];
      const D2 = [D[0] - 2, D[1] + 1], C2 = [Cc[0], Cc[1] + 2], B2 = [B[0] + 2, B[1] + 1];
      const rt = kind === 'cone' ? st.rtex : kind === 'tent' ? 'hide' : 'iron';
      pb.poly([D2, C2, ap], roofTex(rt, rc, true)); pb.poly([C2, B2, ap], roofTex(rt, rc, false));
      if (kind === 'spike') { pb.line(ap[0], ap[1], ap[0], ap[1] - 6, '#5a5250'); pb.line(D2[0], D2[1], D2[0] - 3, D2[1] - 4, '#4a4240'); pb.line(B2[0], B2[1], B2[0] + 3, B2[1] - 4, '#4a4240'); pb.line(C2[0], C2[1], C2[0], C2[1] + 3, '#4a4240'); }
      if (kind === 'tent') { pb.line(ap[0], ap[1], ap[0] - 3, ap[1] - 5, '#5a4228'); pb.line(ap[0], ap[1], ap[0] + 3, ap[1] - 4, '#5a4228'); }
      if (kind === 'cone') { pb.line(ap[0], ap[1], ap[0], ap[1] - 4, st.accent); pb.rect(ap[0] + 1, ap[1] - 4, 3, 2, team); }
    } else if (kind === 'cren' || kind === 'step') {
      top(b, roofTex('stone', rc, true));
      const merl = (p, q) => { const L = Math.hypot(q[0] - p[0], q[1] - p[1]); for (let t = 0; t <= L; t += 5) { const x = p[0] + (q[0] - p[0]) * t / L, y = p[1] + (q[1] - p[1]) * t / L; pb.rect(x - 1, y - 3, 3, 3, kind === 'step' ? shade(st.wc, 1.1) : shade(st.wc, 1.05)); pb.set(x - 1, y - 3, shade(st.wc, 1.3)); } };
      merl(D, Cc); merl(Cc, B);
      if (kind === 'step') { pb.line(D[0], D[1], Cc[0], Cc[1], st.accent); pb.line(Cc[0], Cc[1], B[0], B[1], shade(st.accent, 0.8)); }
    } else if (kind === 'leaf') {
      const c = mid(A, Cc); const rx = (B[0] - D[0]) / 2 + 4, ry = rh + 6;
      const pal = ['#2a5a22', '#3a7a2c', '#4e9636', '#6ab448', '#8acc5a'];
      for (let i = 0; i < 6; i++) { const ox = (hash2(i, 1, seed) - 0.5) * rx * 0.9, oy = (hash2(i, 2, seed) - 0.6) * ry * 0.7; const r = rx * (0.45 + hash2(i, 3, seed) * 0.25);
        pb.ellipse(c[0] + ox, c[1] - ry * 0.4 + oy, r, r * 0.62, (x, y, dx, dy) => { const v = -dy * 0.5 - dx * 0.3 + (hash2(x, y, 5) - 0.5) * 0.5; return pal[clamp(Math.floor((v + 0.6) * 3), 0, 4)]; }); }
    } else if (kind === 'mound') {
      const c = mid(A, Cc);
      for (let i = 0; i < 7; i++) { const ox = (hash2(i, 4, seed) - 0.5) * (B[0] - D[0]) * 0.8, oy = (hash2(i, 5, seed) - 0.7) * rh * 1.6, r = 5 + hash2(i, 6, seed) * (B[0] - D[0]) * 0.18;
        pb.ellipse(c[0] + ox, c[1] + oy, r, r * 0.8, (x, y, dx, dy) => dy < -0.4 && dx < 0.3 ? shade(rc, 1.25) : dx > 0.4 || dy > 0.5 ? shade(rc, 0.7) : (hash2(x, y, 3) < 0.1 ? shade(rc, 0.85) : rc)); }
    }
  };
  const door = (b, t = 0.5, dw = 6, dh = 9, col = st.door) => {
    const g = mid(b.gD, b.gC, t); const pts = [[g[0] - dw / 2, g[1] - dw / 4], [g[0] + dw / 2, g[1] + dw / 4], [g[0] + dw / 2, g[1] + dw / 4 - dh], [g[0] - dw / 2, g[1] - dw / 4 - dh]];
    pb.poly([[pts[0][0] - 1, pts[0][1] + 0.5], [pts[1][0] + 1, pts[1][1] + 0.5], [pts[2][0] + 1, pts[2][1] - 1.5], [pts[3][0] - 1, pts[3][1] - 1.5]], shade(st.wc, 0.55));
    pb.poly(pts, col); pb.set(g[0], g[1] - dh - 1, shade(st.wc, 1.3));
  };
  const win = (b, face, t, yo, col = st.win) => {
    const g = face === 'L' ? mid(b.gD, b.gC, t) : mid(b.gC, b.gB, t); const s = face === 'L' ? 0.5 : -0.5;
    for (let i = 0; i < 2; i++) for (let j = 0; j < 3; j++) pb.set(g[0] + i, g[1] - yo + j + s * i, j === 0 ? shade(col, 1.25) : col);
  };
  const banner = (x, y, hgt = 9) => { pb.rect(x, y - hgt - 3, 1, hgt + 3, '#4a3a2a'); pb.rect(x + 1, y - hgt - 2, 3, hgt - 2, team); pb.rect(x + 1, y - hgt - 2, 1, hgt - 2, shade(team, 0.7)); pb.set(x + 2, y - 5, shade(team, 0.6)); pb.set(x + 2, y - hgt, st.accent); };
  const crates = (u, v) => { const g = P(u, v); pb.rect(g[0] - 3, g[1] - 5, 5, 5, '#8a6a3a'); pb.rect(g[0] - 3, g[1] - 5, 5, 1, '#b08a50'); pb.line(g[0] - 3, g[1] - 5, g[0] + 1, g[1] - 1, '#5a4224'); pb.rect(g[0] + 2, g[1] - 4, 3, 4, '#6a4a2a'); pb.rect(g[0] + 2, g[1] - 4, 3, 1, '#8a6a3a'); };
  const goldpile = (u, v) => { const g = P(u, v); pb.ellipse(g[0], g[1] - 1, 4, 2.5, (x, y) => hash2(x, y, 1) < 0.25 ? '#fff0a0' : hash2(x, y, 2) < 0.4 ? '#c89020' : '#e8b830'); };

  // ---- compositions ----
  if (type === 'hq') {
    if (fk === 'woodelves') {
      const c = P(0.9, 0.9); pb.rect(c[0] - 3, c[1] - 60, 7, 60, (x, y) => vnoise(x, y * 0.2, 3) < 0.4 ? '#4a3420' : '#6a4a2c');
      pb.line(c[0] - 3, c[1], c[0] - 8, c[1] + 2, '#4a3420'); pb.line(c[0] + 3, c[1], c[0] + 8, c[1] + 3, '#4a3420');
      roof({ A: [c[0] - 30, c[1] - 66], B: [c[0] + 30, c[1] - 66], C: [c[0] + 30, c[1] - 56], D: [c[0] - 30, c[1] - 56] }, 'leaf', st.rc, 16);
    } else if (fk === 'erebor') {
      const c = P(0.8, 0.8); pb.poly([[c[0] - 44, c[1] + 6], [c[0] - 14, c[1] - 58], [c[0] + 2, c[1] - 66], [c[0] + 26, c[1] - 40], [c[0] + 44, c[1] + 2]], wallTex('rock', '#6a6460', 'L', 5));
      pb.poly([[c[0] - 14, c[1] - 58], [c[0] + 2, c[1] - 66], [c[0] + 10, c[1] - 56], [c[0] - 6, c[1] - 52]], '#e8ecf0');
    } else if (fk === 'trolls') {
      const rocks = []; for (let i = 0; i < 22; i++) rocks.push([0.35 + hash2(i, 1, 11) * 2.3, 0.35 + hash2(i, 2, 11) * 2.3, i]);
      rocks.sort((a, b) => (a[0] + a[1]) - (b[0] + b[1]));
      const rc = st.rc;
      for (const [u, v, i] of rocks) { const p = P(u, v); const r = 7 + hash2(i, 3, 5) * 8; const lift = Math.max(0, 2.6 - (Math.abs(u - 1.4) + Math.abs(v - 1.4))) * 14;
        pb.ellipse(p[0], p[1] - lift - r * 0.35, r, r * 0.78, (x, y, dx, dy) => dy < -0.4 && dx < 0.35 ? shade(rc, 1.28) : (dx > 0.45 || dy > 0.5) ? shade(rc, 0.66) : (hash2(x, y, 3) < 0.1 ? shade(rc, 0.84) : rc)); }
      const g = P(1.75, 2.85); pb.ellipse(g[0] - 2, g[1] - 9, 10, 10, '#1a1612'); pb.ellipse(g[0] - 2, g[1] - 8, 8, 8, (x, y) => hash2(x, y, 9) < 0.06 ? '#6a2a10' : '#050403');
      pb.rect(g[0] - 7, g[1] - 4, 2, 2, '#ff8020'); pb.set(g[0] - 6, g[1] - 5, '#ffe080');
      for (let i = 0; i < 7; i++) { const b = P(0.2 + i * 0.4, 2.95); pb.rect(b[0], b[1] - 6, 1, 6, '#e8e0c8'); pb.set(b[0] - 1, b[1] - 7, '#e8e0c8'); pb.set(b[0] + 1, b[1] - 7, '#e8e0c8'); }
      const t1 = P(2.9, 1.0); pb.rect(t1[0] - 3, t1[1] - 20, 2, 20, '#5a4228'); pb.rect(t1[0] - 5, t1[1] - 24, 6, 5, '#e8e0c8'); pb.set(t1[0] - 4, t1[1] - 22, '#100c08'); pb.set(t1[0] - 2, t1[1] - 22, '#100c08');
      banner(P(0.4, 2.7)[0] + 2, P(0.4, 2.7)[1] - 4, 14); banner(P(2.8, 2.2)[0] - 4, P(2.8, 2.2)[1] - 6, 14);
    } else {
      const tw = box(0.25, 0.25, 1.3, 1.3, fk === 'mordor' ? 58 : 44);
      if (fk === 'mordor') { roof(tw, 'spike', st.rc, 9); const a = mid(tw.A, tw.C); pb.circle(a[0], a[1] - 22, 3, '#ff7020'); pb.circle(a[0], a[1] - 22, 1.5, '#ffe080'); }
      else roof(tw, st.tower === 'leaf' ? 'leaf' : st.tower === 'post' ? 'gable' : st.tower === 'stilt' ? 'tent' : st.tower === 'rockpile' ? 'mound' : st.tower, st.rc, 8);
      win(tw, 'L', 0.5, 30); win(tw, 'R', 0.5, 30);
    }
    if (fk !== 'trolls') {
      const m = box(0.55, 0.9, 2.75, 2.75, fk === 'erebor' ? 22 : 20);
      roof(m, fk === 'erebor' ? 'step' : fk === 'mordor' ? 'spike' : fk === 'goblins' ? 'tent' : fk === 'woodelves' ? 'leaf' : 'gable', st.rc, 11);
      door(m, 0.5, 7, 11); win(m, 'L', 0.18, 13); win(m, 'L', 0.82, 13); win(m, 'R', 0.3, 13); win(m, 'R', 0.7, 13);
      const b1 = P(0.55, 2.85), b2 = P(2.85, 0.95); banner(b1[0] + 4, b1[1] - 2, 12); banner(b2[0] - 6, b2[1] - 2, 12);
      if (fk === 'goblins') for (let i = 0; i < 4; i++) { const p = P(0.3 + i * 0.75, 2.9); pb.rect(p[0], p[1] - 5, 1, 5, '#5a4228'); pb.set(p[0], p[1] - 6, '#e8e0c8'); }
    }
  } else if (type === 'barracks') {
    const m = box(0.35, 0.65, 2.7, 2.3, 16); roof(m, st.roof === 'leaf' ? 'leaf' : st.roof === 'cren' ? 'gable' : st.roof, st.rc, 9);
    door(m, 0.35, 6, 9); win(m, 'L', 0.75, 10); win(m, 'R', 0.5, 10);
    const r = P(2.75, 2.75); for (let i = 0; i < 3; i++) { pb.rect(r[0] - 14 + i * 3, r[1] - 14, 1, 12, '#6a4a2a'); pb.rect(r[0] - 14 + i * 3, r[1] - 16, 1, 2, '#d0d0d8'); }
    pb.rect(r[0] - 16, r[1] - 8, 10, 1, '#4a3420');
    const dm = P(0.6, 2.8); pb.rect(dm[0], dm[1] - 10, 1, 10, '#6a4a2a'); pb.rect(dm[0] - 2, dm[1] - 9, 5, 4, '#c8a868'); pb.circle(dm[0], dm[1] - 11, 2, '#c8a868');
    banner(P(2.7, 0.7)[0] - 4, P(2.7, 0.7)[1] - 2, 10);
  } else if (type === 'stable') {
    const m = box(0.25, 0.3, 2.75, 1.45, 13); roof(m, st.roof === 'leaf' ? 'leaf' : st.roof, st.rc, 8);
    door(m, 0.25, 7, 8); door(m, 0.6, 7, 8); win(m, 'R', 0.5, 9);
    const f0 = P(0.3, 2.75), f1 = P(2.75, 2.75), f2 = P(2.75, 1.6);
    const fence = (a, b) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]); for (let t = 0; t <= L; t += 6) { const x = a[0] + (b[0] - a[0]) * t / L, y = a[1] + (b[1] - a[1]) * t / L; pb.rect(x, y - 6, 1, 6, '#5a3e22'); } pb.line(a[0], a[1] - 5, b[0], b[1] - 5, '#7a5a34'); pb.line(a[0], a[1] - 3, b[0], b[1] - 3, '#7a5a34'); };
    fence(f0, f1); fence(f1, f2);
    const hb = P(1.0, 2.0); pb.ellipse(hb[0], hb[1] - 3, 4, 3, (x, y) => hash2(x, y, 4) < 0.3 ? '#a88a30' : '#d8b84a');
    banner(P(2.7, 0.35)[0] - 4, P(2.7, 0.35)[1] - 2, 9);
  } else if (type === 'workshop') {
    const m = box(0.3, 0.3, 2.0, 2.05, 17); roof(m, st.roof, st.rc, 10); door(m, 0.5, 8, 10); win(m, 'R', 0.5, 12);
    const c = P(2.45, 2.45); pb.rect(c[0], c[1] - 40, 2, 40, '#6a4a2a'); pb.rect(c[0], c[1] - 40, 1, 40, '#8a6a40'); pb.line(c[0] + 1, c[1] - 38, c[0] - 16, c[1] - 30, '#7a5a34'); pb.line(c[0] - 14, c[1] - 31, c[0] - 14, c[1] - 18, '#c8b890'); pb.rect(c[0] - 16, c[1] - 18, 4, 3, '#7a7a80');
    const g = P(2.6, 1.0); pb.circle(g[0] - 4, g[1] - 6, 5, '#5a4a3a'); pb.circle(g[0] - 4, g[1] - 6, 3, '#8a7a5a'); pb.circle(g[0] - 4, g[1] - 6, 1, '#3a2a1a');
    const lg = P(0.6, 2.7); for (let i = 0; i < 3; i++) pb.line(lg[0] - 6, lg[1] - 2 - i * 2, lg[0] + 6, lg[1] + 2 - i * 2, i % 2 ? '#8a6a40' : '#6a4a2a');
    banner(P(0.3, 2.05)[0] + 2, P(0.3, 2.05)[1] - 2, 10);
  } else if (type === 'farm') {
    pb.poly([P(0.15, 0.15), P(1.9, 0.15), P(1.9, 1.9), P(0.15, 1.9)], (x, y) => ((Math.floor(y + 0.5 * x) % 3) === 0 ? shade(st.crop, 0.7) : hash2(x, y, 2) < 0.3 ? shade(st.crop, 1.15) : ((Math.floor(y + 0.5 * x) % 3) === 1 ? st.crop : shade(st.ground, 0.8))));
    if (fk === 'erebor' || fk === 'goblins' || fk === 'trolls') for (let i = 0; i < 9; i++) { const p = P(0.4 + (i % 3) * 0.55, 0.9 + Math.floor(i / 3) * 0.35); pb.rect(p[0] - 1, p[1] - 3, 3, 2, fk === 'trolls' ? '#e8e0c8' : '#b05030'); pb.set(p[0], p[1] - 1, '#e0d8c0'); }
    const m = box(0.15, 0.15, 1.0, 0.95, 10); roof(m, st.roof === 'cren' ? 'gable' : st.roof, st.rc, 6); door(m, 0.5, 4, 6);
    banner(P(1.9, 0.2)[0] - 2, P(1.9, 0.2)[1], 7);
  } else if (type === 'store') {
    const m = box(0.25, 0.25, 1.7, 1.25, 12); roof(m, st.roof, st.rc, 7); door(m, 0.6, 6, 8);
    crates(0.6, 1.75); goldpile(1.35, 1.7); crates(1.8, 1.45);
    banner(P(1.7, 0.3)[0] - 3, P(1.7, 0.3)[1], 8);
  } else if (type === 'forge') {
    if (fk === 'trolls') roof({ A: P(0.4, 0.3), B: P(2.6, 0.3), C: P(2.6, 2.2), D: P(0.4, 2.2) }, 'mound', st.rc, 16);
    const ch = box(1.95, 0.35, 2.6, 1.0, fk === 'trolls' ? 30 : 42, fk === 'woodelves' ? 'brick' : st.wall === 'plank' ? 'rock' : st.wall, fk === 'woodelves' ? '#6a6460' : st.wc);
    pb.poly([ch.A, ch.B, ch.C, ch.D], '#1a1412'); const cc = mid(ch.A, ch.C); pb.set(cc[0], cc[1], '#ff7020'); pb.set(cc[0] + 1, cc[1], '#ffc040');
    if (fk !== 'trolls') { const m = box(0.35, 0.8, 2.4, 2.65, 18); roof(m, st.roof === 'leaf' ? 'leaf' : st.roof, st.rc, 10); door(m, 0.45, 9, 11, '#ff6a18'); const g = mid(m.gD, m.gC, 0.45); pb.rect(g[0] - 2, g[1] - 8, 4, 3, '#ffc040'); win(m, 'R', 0.5, 12, '#ff8030'); }
    else { const g = P(1.6, 2.4); pb.ellipse(g[0], g[1] - 6, 7, 6, '#ff6a18'); pb.ellipse(g[0], g[1] - 6, 4, 3, '#ffd060'); }
    const a = P(2.75, 2.5); pb.rect(a[0] - 8, a[1] - 5, 8, 3, '#4a4a52'); pb.rect(a[0] - 9, a[1] - 6, 10, 2, '#6a6a74'); pb.rect(a[0] - 6, a[1] - 3, 4, 3, '#3a3a42');
    banner(P(0.4, 2.7)[0] + 3, P(0.4, 2.7)[1] - 3, 11);
  } else if (type === 'sanctum') {
    if (fk === 'woodelves') {
      const c = P(1.2, 1.2); pb.rect(c[0] - 4, c[1] - 74, 9, 74, (x, y) => vnoise(x, y * 0.2, 3) < 0.4 ? '#4a3420' : '#6a4a2c');
      roof({ A: [c[0] - 40, c[1] - 92], B: [c[0] + 40, c[1] - 92], C: [c[0] + 40, c[1] - 78], D: [c[0] - 40, c[1] - 78] }, 'leaf', st.rc, 22);
      pb.poly([[c[0] - 18, c[1] - 40], [c[0] + 18, c[1] - 40], [c[0] + 18, c[1] - 36], [c[0] - 18, c[1] - 36]], '#8a6a40');
      for (let i = 0; i < 6; i++) pb.set(c[0] - 30 + i * 12, c[1] - 70 + (i % 2) * 6, '#e8ffa0');
    } else if (fk === 'trolls') {
      roof({ A: P(0.2, 0.2), B: P(2.8, 0.2), C: P(2.8, 2.8), D: P(0.2, 2.8) }, 'mound', st.rc, 26);
      const c = P(1.3, 1.3); pb.rect(c[0] - 5, c[1] - 76, 11, 56, wallTex('rock', st.wc, 'L', 3)); pb.rect(c[0] - 5, c[1] - 76, 11, 2, shade(st.wc, 1.3));
      pb.circle(c[0], c[1] - 80, 5, '#ff7020'); pb.circle(c[0], c[1] - 81, 2.5, '#ffe080'); for (let i = 0; i < 5; i++) pb.set(c[0] - 4 + i * 2, c[1] - 60 + i * 6, '#e8e0c8');
    } else {
      const sp = box(0.95, 0.35, 2.05, 1.45, fk === 'mordor' ? 76 : 64);
      roof(sp, fk === 'mordor' ? 'spike' : fk === 'erebor' ? 'step' : fk === 'goblins' ? 'tent' : fk === 'rohan' ? 'gable' : 'cone', st.rc, 12);
      for (const yy of [24, 40, 56]) { win(sp, 'L', 0.5, yy); win(sp, 'R', 0.5, yy); }
      if (fk === 'mordor') { const a = mid(sp.A, sp.C); pb.circle(a[0], a[1] - 30, 3, '#ff5010'); pb.circle(a[0], a[1] - 30, 1.5, '#ffd080'); }
      const w1 = box(0.25, 1.6, 2.75, 2.75, 20); roof(w1, st.roof === 'cren' ? 'gable' : st.roof, st.rc, 10); door(w1, 0.5, 9, 12); win(w1, 'L', 0.2, 14); win(w1, 'L', 0.8, 14); win(w1, 'R', 0.5, 14);
    }
    banner(P(0.3, 2.85)[0] + 4, P(0.3, 2.85)[1] - 3, 14); banner(P(2.85, 0.4)[0] - 6, P(2.85, 0.4)[1] - 3, 14);
  } else if (type === 'trade') {
    const m = box(0.2, 0.2, 1.15, 1.05, 13); roof(m, st.roof, st.rc, 7); door(m, 0.5, 5, 8);
    const stall = (u, v) => { const g = P(u, v); pb.rect(g[0] - 7, g[1] - 10, 1, 10, '#5a3e22'); pb.rect(g[0] + 6, g[1] - 10, 1, 10, '#5a3e22'); for (let i = 0; i < 14; i++) pb.rect(g[0] - 7 + i, g[1] - 13 + (i % 2), 1, 3, Math.floor(i / 2) % 2 ? '#ece4d4' : team); pb.rect(g[0] - 6, g[1] - 5, 12, 2, '#8a6a3a'); pb.set(g[0] - 3, g[1] - 6, '#e8b830'); pb.set(g[0] + 2, g[1] - 6, '#c84030'); pb.set(g[0], g[1] - 6, '#70b040'); };
    stall(1.55, 0.75); stall(0.75, 1.6); goldpile(1.5, 1.6); crates(1.85, 1.3);
  } else if (type === 'tower') {
    const T = st.tower;
    if (T === 'post' || T === 'stilt') {
      const a = P(0.2, 0.2), b = P(0.8, 0.2), c = P(0.8, 0.8), d = P(0.2, 0.8);
      for (const p of [b, c, d]) pb.rect(p[0], p[1] - 34, 2, 34, T === 'stilt' ? '#5a4228' : '#6a4a2a');
      pb.line(d[0], d[1] - 6, c[0], c[1] - 26, '#5a3e22'); pb.line(c[0], c[1] - 6, b[0], b[1] - 26, '#5a3e22');
      const pl = box(0.15, 0.15, 0.85, 0.85, 6, st.wall, st.wc); for (const k of ['A', 'B', 'C', 'D', 'gA', 'gB', 'gC', 'gD']) { }
      // raise platform: redraw at height
      const off = 30; const pp = (p) => [p[0], p[1] - off];
      pb.poly([pp(P(0.1, 0.8)), pp(P(0.8, 0.8)), pp(P(0.8, 0.1)), [P(0.8, 0.1)[0], P(0.8, 0.1)[1] - off - 6], [P(0.8, 0.8)[0], P(0.8, 0.8)[1] - off - 6], [P(0.1, 0.8)[0], P(0.1, 0.8)[1] - off - 6]], wallTex(st.wall, st.wc, 'L', seed));
      roof({ A: pp([P(0.1, 0.1)[0], P(0.1, 0.1)[1] - 6]), B: pp([P(0.8, 0.1)[0], P(0.8, 0.1)[1] - 6]), C: pp([P(0.8, 0.8)[0], P(0.8, 0.8)[1] - 6]), D: pp([P(0.1, 0.8)[0], P(0.1, 0.8)[1] - 6]) }, T === 'stilt' ? 'tent' : 'cone', st.rc, 6);
      // clear the ground-level box we drew (cover with posts look) - simply overdraw posts
      for (const p of [b, c, d]) pb.rect(p[0], p[1] - 30, 2, 30, T === 'stilt' ? '#5a4228' : '#6a4a2a');
    } else if (T === 'leaf') {
      const c = P(0.5, 0.5); pb.rect(c[0] - 2, c[1] - 44, 5, 44, (x, y) => vnoise(x, y * 0.2, 3) < 0.4 ? '#4a3420' : '#6a4a2c');
      pb.poly([[c[0] - 13, c[1] - 30], [c[0] + 13, c[1] - 30], [c[0] + 13, c[1] - 27], [c[0] - 13, c[1] - 27]], '#8a6a40'); pb.rect(c[0] - 13, c[1] - 30, 26, 1, '#b08a50');
      roof({ A: [c[0] - 14, c[1] - 52], B: [c[0] + 14, c[1] - 52], C: [c[0] + 14, c[1] - 44], D: [c[0] - 14, c[1] - 44] }, 'leaf', st.rc, 8);
      pb.rect(c[0] + 8, c[1] - 36, 1, 6, '#5a4228'); pb.rect(c[0] + 9, c[1] - 36, 3, 2, team);
    } else if (T === 'rockpile') {
      roof({ A: P(0.1, 0.1), B: P(0.9, 0.1), C: P(0.9, 0.9), D: P(0.1, 0.9) }, 'mound', st.rc, 8);
      const c = P(0.5, 0.5); pb.rect(c[0] - 3, c[1] - 36, 7, 26, wallTex('rock', st.wc, 'L', 3)); pb.circle(c[0], c[1] - 38, 3, '#ff8020'); pb.set(c[0], c[1] - 41, '#ffe080'); pb.rect(c[0] - 4, c[1] - 30, 9, 2, team);
      pb.set(c[0] - 2, c[1] - 26, '#e8e0c8'); pb.set(c[0] + 2, c[1] - 24, '#e8e0c8');
    } else {
      const m = box(0.18, 0.18, 0.84, 0.84, 36);
      roof(m, T, st.rc, 7); win(m, 'L', 0.5, 26); win(m, 'R', 0.5, 20);
      const g = mid(m.gD, m.gC, 0.5); pb.rect(g[0] - 1, g[1] - 16, 2, 4, team);
      if (fk === 'mordor') { const a = mid(m.A, m.C); pb.circle(a[0], a[1] - 18, 2, '#ff6020'); }
    }
  } else if (type === 'wall') {
    const m = box(0.02, 0.02, 0.98, 0.98, 14, st.wall, st.wc); top(m, shade(st.wc, 1.1));
    const merl = (p, q) => { for (let t = 0.15; t < 1; t += 0.35) { const x = lerp(p[0], q[0], t), y = lerp(p[1], q[1], t); pb.rect(x - 1, y - 3, 3, 3, shade(st.wc, 1.05)); pb.set(x - 1, y - 3, shade(st.wc, 1.3)); } };
    merl(m.D, m.C); merl(m.C, m.B); merl(m.A, m.B); merl(m.A, m.D);
  } else if (type === 'beacon') {
    const m = box(0.15, 0.15, 0.85, 0.85, 40, st.wall, st.wc); top(m, shade(st.wc, 0.9));
    const c = mid(m.A, m.C); for (let i = 0; i < 9; i++) pb.line(c[0] - 6 + i * 1.5, c[1] + 1, c[0] - 2 + i, c[1] - 5, i % 2 ? '#6a4a2a' : '#8a6a40');
    pb.ellipse(c[0], c[1] - 6, 5, 3, '#3a2a1a'); win(m, 'L', 0.5, 28); win(m, 'R', 0.5, 22); banner(mid(m.gD, m.gC)[0] - 2, mid(m.gD, m.gC)[1] - 8, 8);
  } else if (type === 'pit') {
    // slave mine: scaffold, chains and a winch over the mine's mouth
    pb.poly([P(0.15, 0.15), P(1.85, 0.15), P(1.85, 1.85), P(0.15, 1.85)], (x, y) => hash2(x, y, 4) < 0.2 ? '#1a1412' : '#2e2622');
    pb.ellipse(P(1, 1)[0], P(1, 1)[1], 18, 8, (x, y, dx, dy) => (dx * dx + dy * dy < 0.45 ? (hash2(x, y, 6) < 0.08 ? '#e8b830' : '#080605') : '#4a3a30'));
    const posts = [P(0.3, 0.3), P(1.7, 0.3), P(1.7, 1.7), P(0.3, 1.7)]; for (const q of posts) pb.thick(q[0], q[1], q[0], q[1] - 24, st.wall === 'brick' ? '#3a2e24' : '#5a4228', 2);
    pb.line(posts[0][0], posts[0][1] - 24, posts[2][0], posts[2][1] - 24, '#4a3a2a'); pb.line(posts[1][0], posts[1][1] - 24, posts[3][0], posts[3][1] - 24, '#4a3a2a');
    const w = P(1, 1); pb.rect(w[0] - 6, w[1] - 28, 12, 4, '#3a3432'); pb.circle(w[0], w[1] - 26, 3, '#6a6a72'); for (let i = 0; i < 6; i++) pb.set(w[0] + (i % 2), w[1] - 22 + i * 3, '#8a8a92');
    pb.rect(P(1.8, 1.3)[0] - 5, P(1.8, 1.3)[1] - 6, 6, 5, '#5a4a3a'); goldpile(1.75, 1.25); banner(posts[3][0] + 2, posts[3][1] - 2, 10); if (fk === 'mordor') { pb.circle(posts[1][0], posts[1][1] - 27, 2, '#ff5010'); }
  } else if (type === 'drums') {
    const c = P(1, 1); pb.ellipse(c[0], c[1] - 2, 18, 8, shade(st.ground, 0.8));
    const drum = (u, v, r, h) => { const g = P(u, v); pb.rect(g[0] - r, g[1] - h, r * 2, h, (x, y) => (x + y) % 5 === 0 ? '#3a2418' : '#6a3e22'); pb.ellipse(g[0], g[1] - h, r, r * 0.5, '#c8b090'); pb.ellipse(g[0], g[1] - h, r - 1, r * 0.5 - 1, (x, y) => hash2(x, y, 2) < 0.15 ? '#a8906a' : '#d8c4a0'); pb.line(g[0] - r, g[1] - h * 0.5, g[0] + r, g[1] - h * 0.5, '#2a1a10'); };
    drum(0.6, 0.9, 7, 12); drum(1.4, 0.7, 5, 9); drum(1.2, 1.5, 9, 16);
    const p0 = P(0.3, 1.6); pb.thick(p0[0], p0[1], p0[0], p0[1] - 30, '#3a2a1a', 2); pb.rect(p0[0] + 1, p0[1] - 30, 6, 10, team); pb.line(p0[0] - 3, p0[1] - 32, p0[0] + 3, p0[1] - 32, '#e8e0c8');
    for (let i = 0; i < 4; i++) { const q = P(0.2 + i * 0.5, 1.95); pb.rect(q[0], q[1] - 7, 1, 7, '#4a3a2a'); pb.set(q[0], q[1] - 8, '#e8e0c8'); }
  } else if (type === 'runestone') {
    const c = P(0.5, 0.5); pb.ellipse(c[0], c[1], 9, 4, shade(st.ground, 0.85));
    pb.poly([[c[0] - 5, c[1]], [c[0] + 5, c[1] + 1], [c[0] + 4, c[1] - 26], [c[0], c[1] - 31], [c[0] - 4, c[1] - 26]], wallTex('rock', '#7a7a80', 'L', 3));
    for (let i = 0; i < 5; i++) { pb.rect(c[0] - 2 + (i % 2) * 2, c[1] - 24 + i * 4, 2, 2, '#ffc850'); pb.set(c[0] - 1 + (i % 2) * 2, c[1] - 24 + i * 4, '#fff0a0'); }
  } else if (type === 'hole') {
    pb.ellipse(P(1, 1)[0], P(1, 1)[1], 22, 10, (x, y) => hash2(x, y, 3) < 0.25 ? '#3a3226' : '#4a3e2c');
    const c = P(1, 1); pb.ellipse(c[0], c[1] - 2, 12, 6, '#1a140e'); pb.ellipse(c[0], c[1] - 1, 9, 4, '#050403');
    for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283, x = c[0] + Math.cos(a) * 15, y = c[1] - 2 + Math.sin(a) * 7; pb.rect(x - 2, y - 3, 4, 3, hash2(i, 1, 4) < 0.5 ? '#6a5e4a' : '#5a4e3c'); }
    pb.thick(c[0] - 13, c[1] - 1, c[0] - 15, c[1] - 14, '#5a4228', 2); pb.thick(c[0] + 13, c[1] - 1, c[0] + 15, c[1] - 14, '#5a4228', 2); pb.line(c[0] - 16, c[1] - 14, c[0] + 16, c[1] - 14, '#6a5030');
    pb.rect(c[0] + 15, c[1] - 20, 4, 6, team); pb.set(c[0] - 15, c[1] - 16, '#e8e0c8');
  } else if (type === 'trap') {
    const c = P(0.5, 0.5); pb.ellipse(c[0], c[1], 10, 4, '#3a3024'); for (let i = 0; i < 7; i++) { const x = c[0] - 7 + i * 2.3, y = c[1] - 1 + (i % 2); pb.line(x, y, x + (i % 3 - 1), y - 5, '#8a8270'); pb.set(x + (i % 3 - 1), y - 6, '#d8d0c0'); }
  } else if (type === 'grove') {
    pb.poly([P(0.1, 0.1), P(1.9, 0.1), P(1.9, 1.9), P(0.1, 1.9)], (x, y) => hash2(x, y, 5) < 0.3 ? '#4a6a2a' : hash2(x, y, 6) < 0.5 ? '#5a7a32' : '#3e5a24');
    const sap = (u, v, h) => { const g = P(u, v); pb.rect(g[0], g[1] - h, 1, h, '#5a3e22'); pb.ellipse(g[0], g[1] - h - 2, 3 + h / 6, 3, (x, y) => hash2(x, y, 7) < 0.4 ? '#8acc5a' : '#5aa040'); };
    sap(0.5, 0.5, 8); sap(1.4, 0.6, 12); sap(0.7, 1.4, 10); sap(1.5, 1.5, 6);
    const c = P(1, 1); pb.ellipse(c[0], c[1] - 4, 6, 3, '#6a5034'); pb.rect(c[0] - 1, c[1] - 26, 3, 22, '#7a5a3a'); pb.ellipse(c[0], c[1] - 30, 9, 6, (x, y, dx, dy) => dy < 0 ? '#9ad868' : '#6ab040'); for (let i = 0; i < 4; i++) pb.set(c[0] - 6 + i * 4, c[1] - 34 + (i % 2) * 6, '#e8ffa0');
    banner(P(1.85, 0.2)[0] - 3, P(1.85, 0.2)[1], 8);
  } else if (type === 'fountain') {
    const m = box(0.2, 0.2, 1.1, 1.8, 18); roof(m, 'gable', st.rc, 8); door(m, 0.5, 5, 8); win(m, 'R', 0.3, 12); win(m, 'R', 0.75, 12);
    const f = P(1.5, 1.3); pb.ellipse(f[0], f[1], 9, 4, '#c8c4b8'); pb.ellipse(f[0], f[1] - 1, 7, 3, '#5aa0e0'); pb.rect(f[0] - 1, f[1] - 12, 3, 11, '#d8d4c8'); pb.ellipse(f[0], f[1] - 13, 3, 2, '#a0d8ff'); for (let i = 0; i < 5; i++) pb.set(f[0] - 3 + i * 1.5, f[1] - 8 + (i % 2) * 3, '#e0f4ff');
  } else if (type === 'camp') {
    const tent = (u, v, w, h, col) => { const g = P(u, v); pb.poly([[g[0] - w, g[1]], [g[0], g[1] - h], [g[0] + w, g[1]]], (x, y) => x < g[0] ? shade(col, 1.1) : shade(col, 0.8)); pb.line(g[0], g[1] - h, g[0], g[1] - h - 4, '#5a3e22'); pb.rect(g[0] - 2, g[1] - 5, 4, 5, '#2a1a10'); };
    tent(0.6, 0.8, 10, 16, '#d8c898'); tent(1.5, 0.8, 8, 13, '#c8b480'); tent(1.0, 1.6, 9, 14, '#e0d0a0');
    const f = P(1.7, 1.7); pb.ellipse(f[0], f[1] - 1, 3, 2, '#ff8020'); pb.set(f[0], f[1] - 3, '#ffe080'); const b = P(0.3, 1.8); banner(b[0] + 2, b[1] - 2, 14);
  } else if (type === 'ruintower') {
    for (let i = 0; i < 12; i++) { const g = P(0.15 + hash2(i, 1, 5) * 1.7, 0.15 + hash2(i, 2, 5) * 1.7); pb.rect(g[0] - 2, g[1] - 2, 4, 2, i % 2 ? shade(st.wc, 0.75) : st.wc); pb.set(g[0] - 2, g[1] - 2, shade(st.wc, 1.25)); }
    const m = box(0.45, 0.45, 1.55, 1.55, 50, 'block', st.wc); top(m, shade(st.wc, 1.05));
    const merl = (p, q, sd) => { for (let t = 0.08; t < 1; t += 0.21) { if (hash2(Math.round(t * 20), sd, 9) < 0.3) continue; const x = lerp(p[0], q[0], t), y = lerp(p[1], q[1], t); pb.rect(x - 1, y - 4, 3, 4, shade(st.wc, 1.05)); pb.set(x - 1, y - 4, shade(st.wc, 1.3)); } };
    merl(m.D, m.C, 1); merl(m.C, m.B, 2); merl(m.A, m.D, 3); merl(m.A, m.B, 4);
    for (let i = 0; i < 18; i++) { const L = hash2(i, 6, 4) < 0.5, g = L ? mid(m.gD, m.gC, 0.1 + hash2(i, 3, 4) * 0.8) : mid(m.gC, m.gB, 0.1 + hash2(i, 3, 4) * 0.8); pb.set(g[0], g[1] - 3 - Math.floor(hash2(i, 4, 4) * 44), hash2(i, 5, 4) < 0.5 ? '#5a6a3a' : '#4a5a30'); }
    const cr = mid(m.gC, m.gB, 0.45); pb.line(cr[0], cr[1] - 44, cr[0] + 2, cr[1] - 34, '#3a362e'); pb.line(cr[0] + 2, cr[1] - 34, cr[0], cr[1] - 24, '#3a362e');
    win(m, 'L', 0.5, 38); win(m, 'R', 0.5, 30); win(m, 'L', 0.3, 20); door(m, 0.5, 6, 10);
    const fl = mid(m.A, m.C); pb.rect(fl[0], fl[1] - 18, 1, 16, '#5a4228'); pb.rect(fl[0] + 1, fl[1] - 18, 7, 5, team); pb.rect(fl[0] + 1, fl[1] - 18, 7, 1, shade(team, 1.3));
  } else if (type === 'treasury') {
    pb.poly([P(0.15, 0.15), P(1.85, 0.15), P(1.85, 1.85), P(0.15, 1.85)], (x, y) => hash2(x, y, 7) < 0.3 ? shade(st.wc, 0.7) : shade(st.wc, 0.82));
    const m = box(0.35, 0.35, 1.65, 1.65, 18, 'block', st.wc); roof(m, 'step', st.rc, 9);
    for (const t of [0.15, 0.85]) { const g = mid(m.gD, m.gC, t); pb.rect(g[0] - 1, g[1] - 20, 3, 20, shade(st.wc, 1.15)); pb.rect(g[0] - 2, g[1] - 21, 5, 2, shade(st.wc, 1.25)); }
    door(m, 0.5, 7, 11, '#2a2016'); const d0 = mid(m.gD, m.gC, 0.5); pb.set(d0[0] + 1, d0[1] - 6, '#e8b830');
    goldpile(1.75, 0.9); goldpile(0.9, 1.8); crates(1.8, 1.5);
    const fl = mid(m.A, m.C); pb.rect(fl[0], fl[1] - 22, 1, 14, '#5a4228'); pb.rect(fl[0] + 1, fl[1] - 22, 6, 4, team);
  } else if (type === 'spring') {
    const c = P(1, 1); pb.ellipse(c[0], c[1], 24, 11, (x, y) => hash2(x, y, 3) < 0.25 ? shade(st.wc, 0.7) : shade(st.wc, 0.9));
    pb.ellipse(c[0], c[1] - 1, 19, 8, (x, y, dx, dy) => dy < -0.3 ? '#a8d8f0' : hash2(x, y, 4) < 0.12 ? '#e0f4ff' : '#4a90d0');
    for (const [u, v] of [[0.35, 0.35], [1.65, 0.35], [0.35, 1.65], [1.65, 1.65]]) { const g = P(u, v); pb.rect(g[0] - 2, g[1] - 18, 4, 18, (x, y) => (y % 4 === 0) ? shade(st.wc, 0.8) : st.wc); pb.rect(g[0] - 3, g[1] - 20, 6, 2, shade(st.wc, 1.2)); }
    const a = P(0.35, 0.35), b2 = P(1.65, 0.35); pb.line(a[0], a[1] - 20, b2[0], b2[1] - 20, shade(st.wc, 1.1)); pb.line(a[0], a[1] - 21, b2[0], b2[1] - 21, shade(st.wc, 1.3));
    pb.rect(c[0] - 1, c[1] - 12, 3, 10, shade(st.wc, 1.1)); pb.ellipse(c[0], c[1] - 13, 3, 2, '#a0e0ff'); for (let i = 0; i < 5; i++) pb.set(c[0] - 4 + i * 2, c[1] - 9 + (i % 2) * 3, '#e0f8ff');
    banner(P(1.65, 1.65)[0] + 3, P(1.65, 1.65)[1] - 2, 10);
  } else if (type === 'stones') {
    const c = P(1, 1); pb.ellipse(c[0], c[1], 26, 12, (x, y) => hash2(x, y, 3) < 0.3 ? shade(st.ground, 0.8) : st.ground);
    const stone = (u, v, h, w2) => { const g = P(u, v); pb.poly([[g[0] - w2, g[1]], [g[0] + w2, g[1] + 1], [g[0] + w2 - 1, g[1] - h], [g[0] - w2 + 1, g[1] - h - 2]], wallTex('rock', '#7e7c80', 'L', Math.round(u * 10 + v))); pb.line(g[0] - w2 + 1, g[1] - h - 2, g[0] + w2 - 1, g[1] - h, '#a8a6aa'); };
    stone(0.35, 0.55, 20, 3); stone(1.0, 0.25, 24, 3); stone(1.65, 0.55, 19, 3); stone(1.0, 1.0, 30, 4); stone(0.45, 1.5, 18, 3); stone(1.55, 1.5, 21, 3);
    for (let i = 0; i < 5; i++) { pb.set(c[0] - 1 + (i % 2), c[1] - 26 + i * 4, '#90e0ff'); pb.set(c[0] + (i % 2), c[1] - 25 + i * 4, '#d0f4ff'); }
    banner(P(1.85, 1.0)[0] + 2, P(1.85, 1.0)[1], 10);
  } else if (type === 'shaft') {
    pb.poly([P(0.2, 0.2), P(1.8, 0.2), P(1.8, 1.8), P(0.2, 1.8)], (x, y) => hash2(x, y, 8) < 0.25 ? '#4a443c' : '#5a544a');
    const c = P(1, 1); pb.ellipse(c[0], c[1], 9, 4, '#0a0806');
    const L = P(0.4, 1), R = P(1.6, 1), T0 = [c[0], c[1] - 44]; pb.thick(L[0], L[1], T0[0], T0[1], '#6a4a2a', 2); pb.thick(R[0], R[1], T0[0], T0[1], '#6a4a2a', 2); pb.line(lerp(L[0], T0[0], 0.5), lerp(L[1], T0[1], 0.5), lerp(R[0], T0[0], 0.5), lerp(R[1], T0[1], 0.5), '#5a3e22');
    pb.circle(T0[0], T0[1] + 2, 5, '#4a4a52'); pb.circle(T0[0], T0[1] + 2, 3, '#8a8a92'); pb.line(T0[0], T0[1] + 5, c[0], c[1] - 2, '#9a9aa2');
    const m = box(1.3, 1.2, 1.85, 1.85, 12); roof(m, st.roof === 'step' ? 'step' : 'gable', st.rc, 6); goldpile(0.5, 1.6); banner(P(0.3, 0.3)[0] + 2, P(0.3, 0.3)[1], 10);
  }
  pb.outline(OUTLINE);
  const c = pb.canvas(); S = { c, w: W, h: H, n, E }; SPR.set(key, S); return S;
}

// ===================== MINES & DECOR =====================
function mineSprite(biome, depleted) {
  const key = 'M' + biome + depleted; let S = SPR.get(key); if (S) return S;
  const W = 64, E = 30, H = 32 + E, pb = new PB(W, H), P = (u, v) => [W / 2 + (u - v) * 16, E + (u + v) * 8];
  const rock = biome === 'mordor' ? '#3e3836' : biome === 'misty' ? '#7a7c84' : biome === 'rohan' ? '#8a7e6a' : '#7a7062';
  const c = P(1, 1);
  for (let i = 0; i < 8; i++) {
    const ox = (hash2(i, 1, 7) - 0.5) * 40, oy = (hash2(i, 2, 7) - 0.75) * 22, r = 7 + hash2(i, 3, 7) * 8;
    pb.ellipse(c[0] + ox, c[1] + oy, r, r * 0.75, (x, y, dx, dy) => { if (biome === 'misty' && dy < -0.5) return '#eef2f6'; return dy < -0.35 && dx < 0.3 ? shade(rock, 1.25) : (dx > 0.45 || dy > 0.5) ? shade(rock, 0.68) : (hash2(x, y, 2) < 0.08 ? shade(rock, 0.8) : rock); });
  }
  const e = P(1.3, 1.95); // entrance on front-left face
  pb.poly([[e[0] - 8, e[1] + 1], [e[0] + 4, e[1] + 6], [e[0] + 4, e[1] - 8], [e[0] - 8, e[1] - 13]], '#0a0806');
  pb.thick(e[0] - 9, e[1] + 1, e[0] - 9, e[1] - 14, '#6a4a2a', 2); pb.thick(e[0] + 5, e[1] + 6, e[0] + 5, e[1] - 8, '#6a4a2a', 2); pb.thick(e[0] - 10, e[1] - 15, e[0] + 6, e[1] - 8, '#8a6a40', 2);
  pb.rect(e[0] - 2, e[1] - 10, 2, 2, '#ffb040'); pb.set(e[0] - 1, e[1] - 11, '#ffe090');
  if (!depleted) {
    for (let i = 0; i < 22; i++) { const x = c[0] + (hash2(i, 5, 3) - 0.5) * 44, y = c[1] + (hash2(i, 6, 3) - 0.7) * 22; if (pb.has(x, y)) { pb.set(x, y, '#e8b830'); pb.set(x + 1, y, '#c89020'); if (i % 3 === 0) pb.set(x, y - 1, '#fff6c0'); } }
    const k = P(1.9, 1.6); pb.rect(k[0] - 5, k[1] - 6, 10, 5, '#5a4a3a'); pb.rect(k[0] - 5, k[1] - 6, 10, 1, '#7a6a5a'); pb.ellipse(k[0], k[1] - 7, 5, 2, (x, y) => hash2(x, y, 1) < 0.3 ? '#fff0a0' : '#e8b830');
    pb.circle(k[0] - 3, k[1] - 1, 1.5, '#2a2a2a'); pb.circle(k[0] + 3, k[1] - 1, 1.5, '#2a2a2a');
  }
  pb.outline(OUTLINE);
  S = { c: pb.canvas(), w: W, h: H }; SPR.set(key, S); return S;
}
const DECOR_KINDS = ['oak', 'pine', 'snowpine', 'dark', 'dead', 'birch', 'bush', 'gbush', 'rock', 'cliff', 'ruin', 'statue', 'lavarock', 'snag', 'snowrock', 'ashrock'];
function decorSprite(kind, v) {
  const key = 'D' + kind + v; let S = SPR.get(key); if (S) return S;
  const r = mulberry32(v * 7919 + kind.length * 104729 + 3);
  let W = 32, H = 48; if (kind === 'dark') { W = 44; H = 60; } if (kind === 'cliff') { W = 40; H = 52; } if (kind === 'bush' || kind === 'gbush' || kind === 'rock' || kind === 'lavarock' || kind === 'snowrock' || kind === 'ashrock') H = 26;
  const pb = new PB(W, H), cx = W >> 1, by = H - 7;
  const canopy = (cx0, cy0, R, pal, n = 5, sq = 0.85) => {
    for (let i = 0; i < n; i++) { const ox = (r() - 0.5) * R * 1.2, oy = (r() - 0.5) * R * 0.9, rr = R * (0.55 + r() * 0.35);
      pb.ellipse(cx0 + ox, cy0 + oy, rr, rr * sq, (x, y) => { const v2 = (y - (cy0 - R)) / (2 * R) * 0.75 + (x - (cx0 - R)) / (2 * R) * 0.35 + (hash2(x, y, v) - 0.5) * 0.35; return pal[clamp(Math.floor((1 - v2) * pal.length), 0, pal.length - 1)]; }); }
  };
  const trunk = (x, y, w, h, c) => { pb.rect(x - (w >> 1), y - h, w, h, (xx, yy) => xx === x - (w >> 1) ? shade(c, 0.7) : (hash2(xx, yy, 3) < 0.2 ? shade(c, 0.8) : c)); pb.set(x - (w >> 1) - 1, y - 1, shade(c, 0.7)); pb.set(x + (w >> 1) + 1, y - 1, shade(c, 0.7)); };
  switch (kind) {
    case 'oak': trunk(cx, by, 3, 12, '#5a3e24'); canopy(cx, by - 22, 11, ['#1e4a1c', '#2e6224', '#3e7a2c', '#58963a', '#7ab04c']); break;
    case 'birch': trunk(cx, by, 2, 16, '#e8e4dc'); for (let i = 0; i < 4; i++) pb.set(cx - 1 + (i % 2), by - 3 - i * 4, '#2a2a2a'); canopy(cx, by - 24, 8, ['#4a6a24', '#6a8a30', '#8aaa3c', '#b0c858'], 4); break;
    case 'pine': case 'snowpine': {
      trunk(cx, by, 2, 6, '#4a3420'); const tiers = 4;
      for (let t = 0; t < tiers; t++) { const yt = by - 36 + t * 7, wb = 5 + t * 3; pb.poly([[cx, yt - 6], [cx + wb, yt + 4], [cx - wb, yt + 4]], (x, y) => x < cx - 1 ? '#2a5a30' : (hash2(x, y, v) < 0.25 ? '#1a3e22' : '#234a28'));
        if (kind === 'snowpine') pb.poly([[cx, yt - 6], [cx + wb * 0.6, yt], [cx - wb * 0.7, yt + 1]], (x, y) => hash2(x, y, 1) < 0.2 ? '#c8d4e0' : '#f0f4f8'); }
      break; }
    case 'dark': {
      pb.poly([[cx - 4, by], [cx + 4, by], [cx + 2, by - 26], [cx - 3, by - 26]], (x, y) => vnoise(x * 0.8, y * 0.15, v) < 0.45 ? '#1e1a14' : '#2e261c');
      pb.line(cx - 4, by, cx - 9, by + 2, '#1e1a14'); pb.line(cx + 4, by, cx + 10, by + 3, '#1e1a14');
      canopy(cx, by - 36, 17, ['#0a1a14', '#10261a', '#183222', '#22402a', '#30502e'], 7, 0.7);
      for (let i = 0; i < 6; i++) { const x = cx - 12 + r() * 24, y0 = by - 26 + r() * 6; pb.line(x, y0, x, y0 + 4 + r() * 8, '#1a3a22'); }
      break; }
    case 'dead': case 'snag': {
      const c = kind === 'snag' ? '#5a5a4a' : '#5a4a3a'; trunk(cx, by, 3, 22, c);
      const br = (x, y, a, l, d) => { if (d > 3 || l < 2) return; const x2 = x + Math.cos(a) * l, y2 = y + Math.sin(a) * l; pb.line(x, y, x2, y2, c); br(x2, y2, a - 0.5 - r() * 0.3, l * 0.7, d + 1); br(x2, y2, a + 0.4 + r() * 0.3, l * 0.65, d + 1); };
      br(cx, by - 20, -Math.PI / 2 - 0.4, 8, 0); br(cx, by - 14, -0.6, 7, 1); br(cx, by - 12, -Math.PI + 0.5, 6, 1); break; }
    case 'bush': canopy(cx, by - 5, 7, ['#1e4a1c', '#2e6224', '#3e7a2c', '#58963a', '#7ab04c'], 4, 0.7); if (r() < 0.5) for (let i = 0; i < 4; i++) pb.set(cx - 5 + r() * 10, by - 8 + r() * 6, '#e04040'); break;
    case 'gbush': canopy(cx, by - 4, 6, ['#6a6020', '#8a7a2a', '#a89434', '#c8b04a', '#e0c860'], 4, 0.7); break;
    case 'rock': case 'snowrock': case 'ashrock': case 'lavarock': {
      const base = kind === 'ashrock' || kind === 'lavarock' ? '#3a3432' : kind === 'snowrock' ? '#7a7c84' : '#7a766c';
      pb.ellipse(cx, by - 5, 8 + r() * 4, 6 + r() * 2, (x, y, dx, dy) => { if (kind === 'snowrock' && dy < -0.3) return '#eef2f6'; return dy < -0.35 && dx < 0.3 ? shade(base, 1.3) : (dx > 0.4 || dy > 0.45) ? shade(base, 0.65) : base; });
      if (r() < 0.6) pb.ellipse(cx + 7, by - 2, 4, 3, (x, y, dx, dy) => dy < -0.3 ? shade(base, 1.2) : shade(base, 0.8));
      if (kind === 'lavarock') { for (let i = 0; i < 3; i++) { const x = cx - 5 + r() * 10, y = by - 8 + r() * 5; pb.line(x, y, x + 3, y + 2, '#ff6018'); pb.set(x + 1, y + 1, '#ffd060'); } }
      if (kind === 'rock' && r() < 0.5) for (let i = 0; i < 5; i++) pb.set(cx - 6 + r() * 8, by - 9 + r() * 3, '#5a7a3a');
      break; }
    case 'cliff': {
      const base = v % 2 ? '#6e6a62' : '#7a7468';
      for (let i = 0; i < 4; i++) { const w = 10 + r() * 8, h = 12 + r() * 22, x = cx - 14 + r() * 18, y = by;
        pb.poly([[x, y], [x + w, y + 2], [x + w + 2, y - h * 0.8], [x + w * 0.5, y - h], [x - 2, y - h * 0.7]], (xx, yy) => { const t = (xx - x) / w; return t > 0.6 ? shade(base, 0.7) : (hash2(xx, yy, v) < 0.1 ? shade(base, 0.85) : (t < 0.2 ? shade(base, 1.2) : base)); });
        pb.line(x + w * 0.5, y - h, x + w + 2, y - h * 0.8, shade(base, 1.35)); }
      break; }
    case 'ruin': {
      const s = '#d8d4c8'; pb.rect(cx - 3, by - 20 + (v % 3) * 4, 6, 20 - (v % 3) * 4, (x, y) => x === cx - 3 ? shade(s, 0.75) : x === cx + 2 ? shade(s, 0.85) : (y % 5 === 0 ? shade(s, 0.9) : s));
      pb.rect(cx - 4, by - 1, 8, 2, shade(s, 0.8)); pb.rect(cx + 5, by - 2, 5, 3, shade(s, 0.9)); pb.set(cx - 2, by - 20 + (v % 3) * 4, null); break; }
    case 'statue': {
      const s = '#b8b4a8'; pb.rect(cx - 5, by - 6, 10, 6, shade(s, 0.85)); pb.rect(cx - 5, by - 6, 10, 1, shade(s, 1.1));
      pb.poly([[cx - 4, by - 6], [cx + 4, by - 6], [cx + 2, by - 24], [cx - 2, by - 24]], (x) => x < cx ? s : shade(s, 0.8)); pb.rect(cx - 2, by - 29, 4, 5, s); pb.rect(cx - 2, by - 29, 4, 1, shade(s, 1.2));
      pb.line(cx + 2, by - 22, cx + 5, by - 30, shade(s, 0.9)); break; }
  }
  pb.outline(OUTLINE);
  S = { c: pb.canvas(), w: W, h: H, ax: cx, ay: by }; SPR.set(key, S); return S;
}

// ===================== EMBLEMS, ICONS, CURSORS =====================
function emblem(fk, size = 24) {
  const key = 'E' + fk + size; let S = SPR.get(key); if (S) return S;
  const pb = new PB(24, 26), F = FACTIONS[fk], th = F.theme;
  pb.poly([[2, 1], [22, 1], [22, 13], [12, 25], [2, 13]], (x, y) => y < 3 ? th.light : (x < 4 ? th.dark : shade(th.base, 1.15)));
  pb.poly([[4, 3], [20, 3], [20, 12], [12, 22], [4, 12]], th.base);
  const g = th.trim, gl = shade(th.trim, 1.3), gd = shade(th.trim, 0.7);
  switch (fk) {
    case 'woodelves': pb.poly([[12, 4], [17, 10], [12, 20], [7, 10]], '#5ab040'); pb.line(12, 5, 12, 19, '#2a5a20'); for (let i = 0; i < 4; i++) { pb.line(12, 8 + i * 3, 9, 6 + i * 3, '#2a5a20'); pb.line(12, 8 + i * 3, 15, 6 + i * 3, '#2a5a20'); } break;
    case 'imladris': pb.poly([[12, 4], [14, 10], [20, 12], [14, 14], [12, 20], [10, 14], [4, 12], [10, 10]], '#e8ecf4'); pb.line(7, 7, 17, 17, '#a8b8d8'); pb.line(17, 7, 7, 17, '#a8b8d8'); pb.rect(11, 11, 3, 3, '#ffffff'); break;
    case 'gondor': pb.rect(10, 7, 5, 12, '#ecece8'); pb.rect(9, 6, 7, 2, '#ffffff'); pb.set(9, 5, '#fff'); pb.set(11, 5, '#fff'); pb.set(13, 5, '#fff'); pb.set(15, 5, '#fff'); pb.rect(11, 12, 2, 3, '#20242c'); pb.rect(8, 18, 9, 2, '#c8c8c8'); pb.set(12, 3, '#ffffff'); break;
    case 'rohan': pb.poly([[8, 19], [9, 11], [13, 6], [17, 7], [18, 10], [15, 11], [13, 13], [13, 19]], g); pb.line(9, 11, 13, 6, gl); pb.set(16, 8, '#2a1a0a'); pb.line(10, 9, 8, 7, gd); pb.line(11, 8, 10, 5, gd); break;
    case 'mordor': pb.poly([[12, 4], [16, 11], [14, 10], [15, 16], [12, 20], [9, 16], [10, 10], [8, 11]], '#e04018'); pb.poly([[12, 9], [14, 13], [12, 18], [10, 13]], '#ffb030'); pb.set(12, 13, '#fff0a0'); break;
    case 'erebor': pb.poly([[4, 17], [12, 5], [20, 17]], '#9a9aa4'); pb.poly([[12, 5], [14, 8], [10, 8]], '#ffffff'); pb.rect(11, 11, 3, 8, '#6a4a2a'); pb.rect(8, 10, 9, 3, g); pb.rect(8, 10, 9, 1, gl); break;
    case 'goblins': pb.ellipse(12, 11, 6, 6, '#d8d0b0'); pb.rect(9, 9, 2, 3, '#1a140a'); pb.rect(14, 9, 2, 3, '#1a140a'); pb.set(12, 13, '#1a140a'); for (let i = 0; i < 4; i++) pb.set(9 + i * 2, 16, '#d8d0b0'); pb.rect(9, 17, 7, 1, '#1a140a'); pb.set(5, 7, '#d8d0b0'); pb.set(19, 7, '#d8d0b0'); break;
    case 'trolls': pb.thick(8, 18, 15, 6, '#6a4a2a', 3); pb.ellipse(16, 7, 4, 3, '#8a6a40'); pb.ellipse(9, 17, 4, 3, '#8a8478'); pb.set(16, 6, '#b08a50'); break;
  }
  pb.outline(OUTLINE);
  S = pb.canvas(); SPR.set(key, S); return S;
}
function iconSprite(kind) {
  const key = 'I' + kind; let S = SPR.get(key); if (S) return S; const pb = new PB(24, 24);
  switch (kind) {
    case 'blades': pb.line(5, 19, 18, 6, '#e0e0ec'); pb.line(6, 19, 19, 6, '#9a9aa8'); pb.line(4, 15, 9, 20, '#c8a040'); pb.rect(3, 19, 3, 3, '#6a4a2a'); pb.set(19, 5, '#ffffff'); break;
    case 'armour': pb.poly([[5, 4], [19, 4], [19, 12], [12, 21], [5, 12]], '#9aa0b0'); pb.poly([[7, 6], [17, 6], [17, 12], [12, 18], [7, 12]], '#c8ccd8'); pb.line(12, 6, 12, 18, '#6a6a7a'); pb.rect(5, 4, 14, 1, '#e8ecf4'); break;
    case 'stop': pb.poly([[8, 3], [16, 3], [21, 8], [21, 16], [16, 21], [8, 21], [3, 16], [3, 8]], '#c02818'); pb.poly([[9, 5], [15, 5], [19, 9], [19, 15], [15, 19], [9, 19], [5, 15], [5, 9]], '#e04028'); pb.rect(7, 11, 10, 3, '#ffffff'); break;
    case 'amove': pb.line(4, 20, 16, 8, '#e0e0ec'); pb.line(5, 20, 17, 8, '#a0a0b0'); pb.line(3, 16, 8, 21, '#c8a040'); pb.poly([[14, 4], [21, 4], [21, 11]], '#ff4030'); break;
    case 'build': pb.rect(10, 9, 3, 13, '#7a5a34'); pb.rect(5, 4, 13, 6, '#9a9aa4'); pb.rect(5, 4, 13, 1, '#d0d0d8'); pb.rect(5, 9, 13, 1, '#5a5a64'); break;
    case 'back': pb.poly([[4, 12], [12, 4], [12, 9], [20, 9], [20, 15], [12, 15], [12, 20]], '#e8c040'); break;
    case 'sell': { // coin pile with a hammer
      for (const [cx, cy] of [[9, 17], [15, 17], [12, 14], [9, 11], [15, 11]]) { pb.rect(cx - 4, cy - 2, 8, 4, '#8a6418'); pb.rect(cx - 3, cy - 3, 6, 5, '#e8b830'); pb.rect(cx - 2, cy - 2, 3, 1, '#fff0a0'); pb.set(cx + 2, cy + 1, '#a87818'); }
      pb.thick(4, 3, 10, 9, '#7a5a34', 2); pb.rect(2, 2, 5, 3, '#c8ccd8'); pb.set(2, 2, '#ffffff'); break; }
    case 'cancel': pb.thick(6, 6, 18, 18, '#e03020', 3); pb.thick(18, 6, 6, 18, '#e03020', 3); break;
    case 'spoils': for (const [x, y] of [[8, 16], [14, 16], [11, 12], [6, 11], [16, 11], [11, 7]]) { pb.ellipse(x, y, 4, 2.5, '#e8b830'); pb.rect(x - 2, y - 1, 3, 1, '#fff0a0'); } pb.line(4, 20, 20, 20, '#8a6020'); break;
    case 'drill': pb.poly([[6, 3], [18, 3], [12, 12]], '#c8a060'); pb.poly([[12, 12], [6, 21], [18, 21]], '#c8a060'); pb.rect(5, 2, 14, 2, '#6a4a2a'); pb.rect(5, 21, 14, 2, '#6a4a2a'); pb.poly([[9, 18], [15, 18], [12, 14]], '#f0e0a0'); break;
    case 'rally': pb.rect(6, 2, 2, 20, '#6a4a2a'); pb.poly([[8, 3], [20, 5], [16, 9], [20, 13], [8, 13]], '#d83a2a'); pb.rect(9, 6, 5, 4, '#ffd040'); break;
    case 'pitch': case 'mfire': case 'brands': { const pot = kind === 'mfire' ? '#3a2e26' : '#9a6a3a'; pb.circle(12, 15, 6, pot); pb.circle(11, 13, 3, shade(pot, 1.3)); pb.rect(10, 7, 4, 3, shade(pot, 0.8)); pb.circle(13, 5, 3, '#ff6010'); pb.circle(13, 4, 1.6, '#ffe070'); if (kind === 'brands') { pb.line(4, 21, 18, 5, '#6a4a2a'); } break; }
    case 'smoke': case 'stink': { const c = kind === 'smoke' ? ['#5a5a5a', '#8a8a8a', '#b0b0b0'] : ['#5a7020', '#8aa030', '#c0d850']; pb.circle(9, 15, 6, c[0]); pb.circle(15, 12, 6, c[1]); pb.circle(12, 8, 4, c[2]); pb.circle(16, 17, 4, c[1]); break; }
    case 'shake': pb.rect(3, 14, 18, 7, '#7a7468'); pb.rect(3, 14, 18, 1, '#a8a294'); pb.line(11, 14, 9, 17, '#2a2620'); pb.line(9, 17, 13, 20, '#2a2620'); pb.line(4, 8, 8, 4, '#c8b898'); pb.line(16, 4, 20, 8, '#c8b898'); pb.line(10, 3, 14, 3, '#c8b898'); break;
    case 'hives': pb.circle(12, 13, 7, '#b08a40'); for (let y = 8; y < 20; y += 3) pb.line(6, y, 18, y, '#806020'); pb.rect(11, 17, 3, 2, '#1a1408'); for (const [x, y] of [[4, 5], [19, 6], [20, 16], [3, 18]]) { pb.set(x, y, '#1a1408'); pb.set(x + 1, y, '#e0c040'); } break;
    case 'dawnlight': pb.circle(12, 12, 6, '#ffd870'); pb.circle(12, 12, 4, '#fff4c0'); pb.circle(12, 12, 2, '#ffffff'); for (const [x, y] of [[12, 2], [12, 22], [2, 12], [22, 12], [5, 5], [19, 19], [5, 19], [19, 5]]) pb.line(12 + (x - 12) * 0.65, 12 + (y - 12) * 0.65, x, y, '#ffe8a0'); break;
    case 'fire': pb.circle(14, 14, 7, '#e05010'); pb.circle(15, 13, 4.5, '#ff9a20'); pb.circle(16, 12, 2.2, '#fff0a0'); pb.line(4, 3, 9, 9, '#ff6020'); pb.line(2, 7, 7, 11, '#ffa040'); break;
    case 'stout': pb.circle(8, 9, 4, '#d83a3a'); pb.circle(15, 9, 4, '#d83a3a'); pb.poly([[4, 10], [19, 10], [12, 20]], '#d83a3a'); pb.rect(7, 7, 2, 2, '#ff9090'); break;
    case 'masonry': for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) pb.rect(3 + c * 6 + (r % 2) * 3, 4 + r * 5, 5, 4, r % 2 ? '#a8a49a' : '#c8c4b8'); break;
    case 'dressing': pb.rect(9, 3, 6, 18, '#f0f0f0'); pb.rect(3, 9, 18, 6, '#f0f0f0'); pb.rect(10, 4, 4, 16, '#d83a3a'); pb.rect(4, 10, 16, 4, '#d83a3a'); break;
    case 'wall': pb.poly([[5, 3], [19, 3], [19, 12], [12, 21], [5, 12]], '#4a8ad8'); pb.poly([[7, 5], [17, 5], [17, 12], [12, 18], [7, 12]], '#90c8ff'); pb.rect(11, 5, 2, 13, '#4a8ad8'); break;
    case 'veins': pb.line(4, 20, 14, 8, '#8a6a40'); pb.line(9, 4, 20, 12, '#c8c8d0'); for (const [x, y] of [[16, 18], [19, 16], [14, 20]]) { pb.rect(x, y, 3, 2, '#e8b830'); pb.set(x, y, '#fff0a0'); } break;
    case 'muster': for (let i = 0; i < 3; i++) { const x = 4 + i * 6; pb.rect(x, 9, 5, 6, '#9aa0b0'); pb.rect(x, 8, 5, 2, '#d8dce4'); pb.rect(x + 1, 15, 3, 6, '#6a4a2a'); pb.line(x + 4, 4, x + 4, 14, '#d8d8e0'); } break;
    case 'mastery': pb.poly([[12, 2], [15, 9], [22, 9], [16, 14], [18, 21], [12, 17], [6, 21], [8, 14], [2, 9], [9, 9]], '#ffd040'); pb.poly([[12, 6], [14, 10], [12, 14], [10, 10]], '#fff4b0'); break;
  }
  pb.outline(OUTLINE); S = pb.canvas(); SPR.set(key, S); return S;
}
const CURSORS = {};
function initCursors() {
  const mk = (w, h, fn) => { const pb = new PB(w, h); fn(pb); pb.outline('#000'); return pb.canvas(); };
  CURSORS.arrow = mk(14, 16, pb => { pb.poly([[1, 1], [11, 9], [7, 9], [9, 14], [7, 15], [5, 10], [1, 13]], '#f0d878'); pb.line(1, 1, 1, 12, '#ffffff'); pb.line(2, 2, 9, 8, '#fff6c0'); pb.poly([[5, 10], [7, 15], [9, 14], [7, 9]], '#c89830'); });
  CURSORS.move = mk(16, 12, pb => { pb.ellipse(8, 6, 7, 4, '#50e060'); pb.ellipse(8, 6, 5, 2.5, null); pb.rect(7, 1, 3, 3, '#a0ffa0'); });
  CURSORS.attack = mk(16, 16, pb => { pb.circle(8, 8, 6.5, '#ff4030'); pb.circle(8, 8, 4.5, null); pb.rect(7, 0, 3, 5, '#ff4030'); pb.rect(7, 11, 3, 5, '#ff4030'); pb.rect(0, 7, 5, 3, '#ff4030'); pb.rect(11, 7, 5, 3, '#ff4030'); pb.rect(7, 7, 3, 3, '#ffd0c0'); });
  CURSORS.gather = mk(16, 16, pb => { pb.line(3, 14, 11, 6, '#8a6a40'); pb.line(4, 14, 12, 6, '#6a4a2a'); pb.line(7, 3, 15, 9, '#c8c8d0'); pb.line(7, 4, 14, 9, '#8a8a94'); pb.rect(1, 11, 4, 4, '#e8b830'); });
  CURSORS.build = mk(16, 16, pb => { pb.rect(7, 6, 3, 9, '#8a6a40'); pb.rect(3, 2, 11, 5, '#b0b0bc'); pb.rect(3, 2, 11, 1, '#e8e8f0'); });
  CURSORS.no = mk(14, 14, pb => { pb.circle(7, 7, 6, '#e03020'); pb.circle(7, 7, 4, null); pb.thick(3, 3, 11, 11, '#e03020', 2); });
  CURSORS.select = mk(16, 16, pb => { const c = '#f0e080'; pb.rect(0, 0, 5, 2, c); pb.rect(0, 0, 2, 5, c); pb.rect(11, 0, 5, 2, c); pb.rect(14, 0, 2, 5, c); pb.rect(0, 14, 5, 2, c); pb.rect(0, 11, 2, 5, c); pb.rect(11, 14, 5, 2, c); pb.rect(14, 11, 2, 5, c); });
}
