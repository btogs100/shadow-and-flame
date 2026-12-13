'use strict';
// ===================== CORE: constants, rng, noise, colour, pixel buffer, font =====================
const VW = 640, VH = 360, HUD_H = 92, VIEW_H = VH - HUD_H;
const TICK = 1 / 30;
let cv, ctx;
function mkC(w, h) { const c = document.createElement('canvas'); c.width = Math.max(1, w | 0); c.height = Math.max(1, h | 0); return c; }
function gctx(c) { const x = c.getContext('2d'); x.imageSmoothingEnabled = false; return x; }
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const dist = (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by);

function mulberry32(a) { const f = function () { let a = f.s | 0; a = a + 0x6D2B79F5 | 0; f.s = a; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; f.s = a | 0; return f; }
let GR = mulberry32(1);
let SR = mulberry32(1); // simulation rng (deterministic, reseeded per game)
const hyp = (a, b) => Math.sqrt(a * a + b * b);
function dsin(x) { x = x % 6.283185307179586; if (x < 0) x += 6.283185307179586; let sg = 1; if (x > 3.141592653589793) { x -= 3.141592653589793; sg = -1; } const y = 16 * x * (3.141592653589793 - x) / (49.34802200544679 - 4 * x * (3.141592653589793 - x)); return sg * y; }
const dcos = x => dsin(x + 1.5707963267948966);
const rnd = () => GR();
const rint = (a, b) => a + Math.floor(GR() * (b - a + 1));
const pick = (arr, r = GR) => arr[Math.floor(r() * arr.length)];
function hash2(x, y, s) { let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s | 0, 982451653)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return (h >>> 0) / 4294967296; }
function vnoise(x, y, s) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const a = hash2(xi, yi, s), b = hash2(xi + 1, yi, s), c = hash2(xi, yi + 1, s), d = hash2(xi + 1, yi + 1, s);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
function fbm(x, y, s, o = 4) { let t = 0, a = 0.5, f = 1, n = 0; for (let i = 0; i < o; i++) { t += vnoise(x * f, y * f, s + i * 17) * a; n += a; a *= 0.5; f *= 2; } return t / n; }

// ---- colour helpers ----
function hexRGB(h) { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
function rgbHex(r, g, b) { return '#' + ((1 << 24) | (clamp(Math.round(r), 0, 255) << 16) | (clamp(Math.round(g), 0, 255) << 8) | clamp(Math.round(b), 0, 255)).toString(16).slice(1); }
const _shc = new Map();
function shade(h, f) {
  const k = h + f; let v = _shc.get(k); if (v) return v;
  let [r, g, b] = hexRGB(h);
  if (f < 1) { r *= f; g *= f; b *= f; } else { const q = f - 1; r += (255 - r) * q; g += (255 - g) * q; b += (255 - b) * q; }
  v = rgbHex(r, g, b); _shc.set(k, v); return v;
}
function mixc(a, b, t) { const A = hexRGB(a), B = hexRGB(b); return rgbHex(lerp(A[0], B[0], t), lerp(A[1], B[1], t), lerp(A[2], B[2], t)); }
const _cc = new Map();
function C(h) { let v = _cc.get(h); if (v === undefined) { const [r, g, b] = hexRGB(h); v = (255 << 24 | b << 16 | g << 8 | r) >>> 0; _cc.set(h, v); } return v; }
function mulC(c, f) { const r = Math.min(255, (c & 255) * f) | 0, g = Math.min(255, (c >> 8 & 255) * f) | 0, b = Math.min(255, (c >> 16 & 255) * f) | 0; return (255 << 24 | b << 16 | g << 8 | r) >>> 0; }
function rgba(h, a) { const [r, g, b] = hexRGB(h); return `rgba(${r},${g},${b},${a})`; }

// ---- pixel buffer for crisp procedural pixel art ----
class PB {
  constructor(w, h) { this.w = w | 0; this.h = h | 0; this.d = new Uint32Array(this.w * this.h); }
  set(x, y, c) { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= this.w || y >= this.h || c == null) return; this.d[y * this.w + x] = typeof c === 'string' ? C(c) : c; }
  get(x, y) { if (x < 0 || y < 0 || x >= this.w || y >= this.h) return 0; return this.d[y * this.w + x]; }
  has(x, y) { return (this.get(x, y) >>> 24) > 0; }
  rect(x, y, w, h, c) { x = Math.round(x); y = Math.round(y); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.set(x + i, y + j, typeof c === 'function' ? c(x + i, y + j) : c); }
  line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1; let e = dx + dy, n = 0;
    for (; ;) { this.set(x0, y0, typeof c === 'function' ? c(x0, y0, n++) : c); if (x0 === x1 && y0 === y1) break; const e2 = 2 * e; if (e2 >= dy) { e += dy; x0 += sx; } if (e2 <= dx) { e += dx; y0 += sy; } }
  }
  thick(x0, y0, x1, y1, c, w = 2) { for (let i = 0; i < w; i++) for (let j = 0; j < w; j++) this.line(x0 + i - (w >> 1), y0 + j - (w >> 1), x1 + i - (w >> 1), y1 + j - (w >> 1), c); }
  poly(pts, c) {
    let minY = 1e9, maxY = -1e9; for (const p of pts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    const y0 = Math.max(0, Math.floor(minY)), y1 = Math.min(this.h - 1, Math.ceil(maxY)); const n = pts.length; const fn = typeof c === 'function';
    const cc = fn ? 0 : (typeof c === 'string' ? C(c) : c);
    for (let y = y0; y <= y1; y++) {
      const sy = y + 0.5, xs = [];
      for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % n]; if ((a[1] <= sy && b[1] > sy) || (b[1] <= sy && a[1] > sy)) xs.push(a[0] + (sy - a[1]) / (b[1] - a[1]) * (b[0] - a[0])); }
      xs.sort((p, q) => p - q);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(0, Math.ceil(xs[k] - 0.5)), xb = Math.min(this.w - 1, Math.ceil(xs[k + 1] - 0.5) - 1);
        for (let x = xa; x <= xb; x++) { if (fn) { const v = c(x, y); if (v != null) this.d[y * this.w + x] = typeof v === 'string' ? C(v) : v; } else this.d[y * this.w + x] = cc; }
      }
    }
  }
  ellipse(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
      const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry; if (dx * dx + dy * dy <= 1) this.set(x, y, typeof c === 'function' ? c(x, y, dx, dy) : c);
    }
  }
  circle(cx, cy, r, c) { this.ellipse(cx, cy, r, r, c); }
  outline(col, diag = false) {
    const o = typeof col === 'string' ? C(col) : col, w = this.w, h = this.h, d = this.d, s = d.slice();
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x; if (s[i] >>> 24) continue;
      if ((x > 0 && s[i - 1] >>> 24) || (x < w - 1 && s[i + 1] >>> 24) || (y > 0 && s[i - w] >>> 24) || (y < h - 1 && s[i + w] >>> 24) ||
        (diag && ((x > 0 && y > 0 && s[i - w - 1] >>> 24) || (x < w - 1 && y < h - 1 && s[i + w + 1] >>> 24) || (x > 0 && y < h - 1 && s[i + w - 1] >>> 24) || (x < w - 1 && y > 0 && s[i - w + 1] >>> 24)))) d[i] = o;
    }
  }
  canvas() { const c = mkC(this.w, this.h), x = c.getContext('2d'); const id = x.createImageData(this.w, this.h); new Uint32Array(id.data.buffer).set(this.d); x.putImageData(id, 0, 0); return c; }
}
function flipC(c) { const o = mkC(c.width, c.height), x = gctx(o); x.translate(c.width, 0); x.scale(-1, 1); x.drawImage(c, 0, 0); return o; }
function silhouette(c, col) { const o = mkC(c.width, c.height), x = gctx(o); x.drawImage(c, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = col; x.fillRect(0, 0, c.width, c.height); return o; }

// ===================== bitmap font (5x7, variable width) =====================
const FONT_SRC = {
  'A': 'ehhvhhh', 'B': 'uhhuhhu', 'C': 'ehggghe', 'D': 'sihhhis', 'E': 'vgguggv', 'F': 'vgguggg', 'G': 'ehgnhhf', 'H': 'hhhvhhh', 'I': 'e44444e', 'J': '72222ic',
  'K': 'hikokih', 'L': 'ggggggv', 'M': 'hrllhhh', 'N': 'hhpljhh', 'O': 'ehhhhhe', 'P': 'uhhuggg', 'Q': 'ehhhlid', 'R': 'uhhukih', 'S': 'fgge11u', 'T': 'v444444',
  'U': 'hhhhhhe', 'V': 'hhhhha4', 'W': 'hhhllla', 'X': 'hha4ahh', 'Y': 'hha4444', 'Z': 'v1248gv',
  '0': 'ehjlphe', '1': '4c4444e', '2': 'eh1248v', '3': 'v2421he', '4': '26aiv22', '5': 'vgu11he', '6': '68guhhe', '7': 'v124888', '8': 'ehhehhe', '9': 'ehhf12c',
  ' ': '0000000', '.': '0000004', ',': '0000048', ':': '0040040', '!': '4444404', '?': 'eh12404', "'": '4480000', '-': '000e000', '+': '044v440', '/': '11248gg',
  '(': '2488842', ')': '8422248', '%': 'op248j3', '<': '248g842', '>': '8421248', '=': '00v0v00', '#': 'aavavaa', '"': 'aa00000', '&': 'cik8lid', '*': '04lel40',
  '[': 'e88888e', ']': 'e22222e', '_': '000000v', '|': '4444444', '@': 'ehlnngf', '^': '4ah0000', '~': '008l200'
};
const GLYPH = {}; let FONT_ATLAS = null; const FONT_TINT = new Map();
function initFont() {
  const keys = Object.keys(FONT_SRC); const pb = new PB(keys.length * 6, 7);
  keys.forEach((k, gi) => {
    const s = FONT_SRC[k]; let maxc = -1, minc = 5;
    for (let r = 0; r < 7; r++) { const v = parseInt(s[r], 32); for (let c = 0; c < 5; c++) if (v >> (4 - c) & 1) { pb.set(gi * 6 + c, r, '#ffffff'); if (c > maxc) maxc = c; if (c < minc) minc = c; } }
    let w = maxc < 0 ? 3 : maxc + 1; if ('.,:!\'|'.includes(k)) { w = maxc + 1; }
    GLYPH[k] = { gi, w, x0: 0 };
  });
  FONT_ATLAS = pb.canvas();
}
function fontTint(col) {
  let c = FONT_TINT.get(col); if (c) return c;
  c = silhouette(FONT_ATLAS, col); FONT_TINT.set(col, c); return c;
}
function normTxt(s) { return String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase(); }
function tw(s, sc = 1) { s = normTxt(s); let w = 0; for (const ch of s) { const g = GLYPH[ch] || GLYPH['?']; w += (g.w + 1) * sc; } return Math.max(0, w - sc); }
function drawStr(s, x, y, col, sc, c2 = ctx) {
  const at = fontTint(col);
  for (const ch of s) { const g = GLYPH[ch] || GLYPH['?']; if (ch !== ' ') c2.drawImage(at, g.gi * 6, 0, 5, 7, x, y, 5 * sc, 7 * sc); x += (g.w + 1) * sc; }
}
// txt(str,x,y,colour,align,scale,shadow)
function txt(s, x, y, col = '#f0e2b8', a = 'l', sc = 1, sh = '#000', c2 = ctx) {
  s = normTxt(s); const w = tw(s, sc); if (a === 'c') x -= w >> 1; else if (a === 'r') x -= w; x = Math.round(x); y = Math.round(y);
  if (sh) drawStr(s, x + sc, y + sc, sh, sc, c2);
  drawStr(s, x, y, col, sc, c2); return w;
}
function wrapTxt(s, maxW, sc = 1) {
  const out = []; for (const para of String(s).split('\n')) {
    let line = ''; for (const w of para.split(' ')) { const t = line ? line + ' ' + w : w; if (tw(t, sc) > maxW && line) { out.push(line); line = w; } else line = t; }
    out.push(line);
  } return out;
}
// big metallic title text rendered once to a canvas
function metalText(s, sc, top, mid, bot, outline = '#000') {
  s = normTxt(s); const w = tw(s, sc) + 4, h = 7 * sc + 4; const c = mkC(w, h), x = gctx(c);
  for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1], [1, 1], [2, 2], [-1, -1], [1, -1], [-1, 1]]) drawStr(s, 2 + dx, 2 + dy, outline, sc, x);
  const g = mkC(w, h), gx = gctx(g);
  for (let yy = 0; yy < h; yy++) { const t = yy / h; let col = t < 0.45 ? mixc(top, mid, t / 0.45) : mixc(mid, bot, (t - 0.45) / 0.55); if ((yy % 2 === 0) && t > 0.5) col = shade(col, 0.9); gx.fillStyle = col; gx.fillRect(0, yy, w, 1); }
  gx.fillStyle = 'rgba(255,255,255,0.55)'; gx.fillRect(0, 2 + Math.round(sc * 1.5), w, 1);
  const m = mkC(w, h); drawStr(s, 2, 2, '#ffffff', sc, gctx(m)); gx.globalCompositeOperation = 'destination-in'; gx.drawImage(m, 0, 0);
  x.drawImage(g, 0, 0); return c;
}

// ---- immediate drawing helpers on main ctx ----
function fr(x, y, w, h, c) { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }
function sr(x, y, w, h, c) { ctx.fillStyle = c; x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h); ctx.fillRect(x, y, w, 1); ctx.fillRect(x, y + h - 1, w, 1); ctx.fillRect(x, y, 1, h); ctx.fillRect(x + w - 1, y, 1, h); }
const DITHER = (() => { const c = mkC(4, 4), x = c.getContext('2d'); x.fillStyle = '#000'; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2 === 0) x.fillRect(i, j, 1, 1); return c; })();
let DITHER_PAT = null;
function ditherRect(x, y, w, h) { if (!DITHER_PAT) DITHER_PAT = ctx.createPattern(DITHER, 'repeat'); ctx.fillStyle = DITHER_PAT; ctx.fillRect(x, y, w, h); }

// ---- persistent storage (wrapped) ----
const store = {
  get(k, d) { try { const v = localStorage.getItem('sf3_' + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('sf3_' + k, JSON.stringify(v)); } catch (e) { } }
};

let ZOOM = 1, WVW = 640, WVH = 268; const ZOOMS = [0.6, 0.75, 1, 1.5, 2];
