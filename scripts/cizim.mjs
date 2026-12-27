/* Ağaç baskı çizimlerini üretir: node cizim.mjs
   Her biçim düz bıçak kesikleriyle, eşit olmayan aralıklarla oyulur. */
import { writeFileSync } from "node:fs";
let s = 7;
const seed = (n) => (s = n);
const r = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
const j = (a) => (r() - 0.5) * 2 * a;
const n = (v) => +v.toFixed(1);
const P = (pts) => "M" + pts.map(([x, y]) => n(x) + " " + n(y)).join("L") + "z";
/** Kenarı bıçakla kesilmiş çokgen. */
const cut = (pts, amp = 1, step = 9) => {
  const out = [];
  pts.forEach(([x, y], i) => {
    const [X, Y] = pts[(i + 1) % pts.length];
    const k = Math.max(1, Math.round(Math.hypot(X - x, Y - y) / step));
    out.push([x + j(amp / 2), y + j(amp / 2)]);
    for (let q = 1; q < k; q++) {
      const t = (q + j(0.3)) / k;
      out.push([x + (X - x) * t + j(amp), y + (Y - y) * t + j(amp)]);
    }
  });
  return P(out);
};
/** Oyma kesiği: iki ucu sivri, ortası dolgun. */
const gouge = (x, y, X, Y, w) => {
  const a = Math.atan2(Y - y, X - x) + Math.PI / 2, t = 0.35 + r() * 0.3;
  const mx = x + (X - x) * t + j(w), my = y + (Y - y) * t + j(w);
  return P([[x, y], [mx + Math.cos(a) * w, my + Math.sin(a) * w], [X, Y], [mx - Math.cos(a) * w * 0.6, my - Math.sin(a) * w * 0.6]]);
};
/** Post tutamı: kökü geniş, ucu kıvrık ve sivri. */
const lock = (x, y, len, a, w) => {
  const c = Math.cos(a), q = Math.sin(a), b = j(len * 0.28);
  const at = (u, v) => n(x + c * u - q * v) + " " + n(y + q * u + c * v);
  return "M" + at(0, -w) + "Q" + at(len * 0.6, b - w) + " " + at(len, b) + "Q" + at(len * 0.5, b + w * 0.7) + " " + at(0, w) + "z";
};

/* Karakonçilo: kambur, koyu, dağınık post. Işık sağdan, kapıdan gelir. */
const HW = [[44, 6], [50, 14], [60, 19], [74, 21], [84, 26], [94, 29], [110, 28], [124, 26]];
const hw = (y) => {
  for (let i = 1; i < HW.length; i++) if (y <= HW[i][0]) {
    const [a, b] = HW[i - 1], [c, d] = HW[i];
    return b + ((d - b) * (y - a)) / (c - a);
  }
  return 26;
};
const post = (sd, dy, dx, len, w, y0, y1) => {
  seed(sd);
  let base = "", mid = "", lit = "";
  const edge = [];
  for (let y = 44; y <= y1; y += 5) edge.push([307 + hw(y) * 0.9, y]);
  for (let y = y1; y >= 44; y -= 5) edge.push([307 - hw(y) * 0.9, y]);
  base += cut(edge.filter((p) => p[1] >= y0), 1.5, 6);
  for (let y = Math.max(y0, 46); y <= y1; y += dy) for (let x = -hw(y); x <= hw(y); x += dx) {
    const X = 307 + x + j(dx * 0.4), Y = y + j(dy * 0.4), t = x / hw(y);
    const a = Math.PI / 2 - t * 0.55 + j(0.28), l = len * (0.7 + r() * 0.7);
    const face = Math.hypot((X + Math.cos(a) * l * 0.5 - 307) / 12, (Y + l * 0.5 - 72) / 15) < 1;
    if (Math.abs(t) > 0.72) base += lock(X, Y, l * 1.25, a - Math.sign(t) * 0.25, w * 1.5);
    if (face) continue;
    const k = r();
    if (t > 0.3 && k < 0.35 + t * 0.55) lit += lock(X, Y, l, a, w);
    else if (k < 0.62) mid += lock(X, Y, l * 0.9, a, w * 0.8);
  }
  // Tepede dik duran, alna düşen tutamlar.
  if (y0 < 50) for (const [x, y, a, l] of [[-9, 50, -2.2, 12], [-3, 47, -1.8, 14], [4, 47, -1.3, 11], [10, 51, -0.8, 12]])
    base += lock(307 + x, y, l, a, w * 1.8);
  return { base, mid, lit };
};
const arm = (sd, x, y, X, Y, w) => {
  seed(sd);
  let base = cut([[x - w, y - w], [X - w * 0.5, Y - w * 0.6], [X + w * 0.6, Y + w * 0.5], [x + w, y + w]], 1.2, 5), mid = "";
  for (let i = 0; i < 9; i++) {
    const t = i / 8, a = Math.PI / 2 + j(0.4);
    base += lock(x + (X - x) * t, y + (Y - y) * t, 13 + j(3), a, 3);
    if (i % 2) mid += lock(x + (X - x) * t + j(2), y + (Y - y) * t - 2, 10, a, 1.6);
  }
  return { base, mid };
};
seed(21);
const face = cut([[299, 60], [307, 57], [315, 60], [318, 71], [315, 82], [308, 88], [300, 83], [296, 72]], 0.7, 5);
// İs elle sürülmüş: kenarda ve göz altında ten kalır.
const soot = cut([[299, 59], [307, 56], [315, 59], [316, 66], [311, 68], [316, 73], [313, 81], [308, 86], [301, 82], [299, 75], [303, 72], [298, 67]], 1, 4);
let fringe = "";
for (const [x, a, l] of [[297, 1.35, 9], [301, 1.7, 7], [306, 1.45, 8], [311, 1.75, 6], [316, 1.6, 10]]) fringe += lock(x, 57 + j(1), l, a, 2);
const bell = (x, y) => cut([[x - 2, y - 8], [x + 2, y - 8], [x + 3.4, y - 2], [x + 5, y + 2], [x - 5, y + 2], [x - 3.6, y - 2]], 0.4, 5);

/* Kadın kılığındaki oyuncu: bordo-siyah peştamal, koyu örtü, bıyık. */
seed(45);
const skirt = cut([[362, 99], [383, 99], [392, 116], [397, 134], [349, 134], [355, 115]], 1, 7);
let stripes = "";
for (let i = 0; i < 6; i++) stripes += gouge(364 + i * 3.4, 101, 353 + i * 8 + j(1), 133, 1.7);
const shawl = cut([[359, 72], [365, 60], [375, 56], [385, 61], [389, 73], [388, 86], [393, 100], [383, 107], [372, 102], [358, 107], [354, 98], [359, 86]], 1, 6);
let shawlCuts = gouge(386, 68, 389, 86, 0.9) + gouge(389, 88, 391, 101, 1);
for (let i = 0; i < 5; i++) shawlCuts += gouge(361 + i * 5, 90 + j(2), 359 + i * 6, 101 + j(2), 0.7);

/* Uzungöl evi: ahşap iskelet, gözleri taş dolu; kapıdan ışık vurur. */
seed(58);
const wall = cut([[846, 420], [1128, 420], [1128, 548], [846, 548]], 1.5, 20);
let stones = "", beams = "";
for (let c = 0; c < 6; c++) for (let q = 0; q < 3; q++) {
  const x = 951 + c * 29, y = 430 + q * 38;
  if (c > 0 && c < 4 && q === 0) continue;
  if (c > 0 && c < 4 && q === 1) continue;
  stones += cut([[x + 3, y + 3], [x + 13, y + 2], [x + 12, y + 15], [x + 4, y + 17]], 1.6, 9) + cut([[x + 15, y + 4], [x + 25, y + 3], [x + 24, y + 19], [x + 16, y + 16]], 1.6, 9) + cut([[x + 4, y + 20], [x + 14, y + 19], [x + 24, y + 22], [x + 23, y + 34], [x + 5, y + 34]], 1.6, 9);
}
for (let i = 0; i < 6; i++) beams += gouge(948, 428 + i * 23 + j(2), 850 + j(3), 429 + i * 23, 0.9);
const roof = cut([[812, 424], [985, 340], [1160, 424], [1156, 434], [816, 434]], 1.5, 16);
const roofSnow = cut([[804, 420], [860, 382], [930, 345], [985, 322], [1040, 344], [1110, 384], [1168, 420], [1150, 426], [1128, 416], [1096, 422], [1060, 411], [1020, 418], [985, 409], [940, 419], [905, 412], [868, 424], [840, 416]], 2.2, 15);
let roofCuts = "";
for (let i = 0; i < 9; i++) roofCuts += gouge(972 - i * 17 + j(4), 350 + i * 7, 950 - i * 16 + j(8), 384 + i * 4, 1.8);
const door = cut([[872, 446], [928, 444], [929, 548], [871, 548]], 1, 14);
const frame = cut([[864, 438], [936, 437], [937, 549], [863, 549]], 1, 16);
const win = cut([[990, 446], [1054, 445], [1055, 492], [989, 492]], 1, 14);
let beam = cut([[871, 548], [929, 548], [905, 566], [820, 600], [560, 600], [700, 575]], 3, 22);
for (let i = 0; i < 9; i++) beam += gouge(800 - i * 26, 560 + i * 3.5, 690 - i * 30 + j(12), 571 + i * 3.4, 2.2);
let shadows = gouge(748, 551, 590, 561, 6) + gouge(640, 550, 500, 558, 4);

const vals = {
  POST: post(101, 6, 5, 14, 1.5, 78, 122), BAS: post(77, 5, 4.4, 12, 1.4, 44, 80),
  KUCUK: post(12, 9, 9, 18, 3, 44, 122),
  KOL_SAG: arm(5, 326, 88, 344, 70, 5), KOL_SOL: arm(9, 290, 92, 277, 102, 5),
  YUZ: face, PERCEM: fringe, CAN: [bell(290, 112), bell(306, 117), bell(322, 111)],
  IS: soot,
  ETEK: skirt, SERIT: stripes, ORTU: shawl, ORTU_KESIK: shawlCuts,
  DUVAR: wall, TAS: stones, KIRIS: beams, CATI: roof, CATI_KAR: roofSnow, CATI_KESIK: roofCuts, KAPI: door, KASA: frame, CAM: win, HUZME: beam, GOLGE: shadows,
};
seed(64);
vals.ALEV = cut([[184, 142], [177, 122], [183, 104], [190, 114], [195, 92], [206, 66], [211, 90], [221, 80], [222, 100], [232, 96], [238, 120], [230, 142]], 1.6, 9);
vals.ALEV_IC = cut([[195, 142], [191, 126], [199, 112], [203, 120], [210, 94], [215, 116], [222, 112], [225, 130], [219, 142]], 1.2, 8);
vals.KOR = cut([[92, 146], [150, 137], [210, 134], [280, 137], [328, 146], [280, 156], [200, 160], [140, 156]], 2, 12);
vals.ZEMIN = cut([[4, 148], [70, 134], [210, 129], [350, 134], [416, 148], [340, 163], [210, 169], [80, 163]], 2.4, 14);

/* Karşı kıyının evleri ve kapıdaki soba. */
seed(131);
vals.EV_DUVAR = cut([[-26, -27], [26, -27], [26, 0], [-26, 0]], 0.8, 9);
vals.EV_CATI = cut([[-34, -23], [-17, -37], [0, -48], [17, -37], [34, -23], [27, -20], [12, -26], [-3, -21], [-16, -26], [-27, -19]], 0.8, 9);
vals.EV_BACA = cut([[9, -56], [18, -56], [18, -34], [9, -36]], 0.5, 8);
vals.EV_CAM = cut([[-19, -18], [-3, -18], [-3, -5], [-19, -5]], 0.5, 9);
vals.EV_KAPI = cut([[6, -19], [18, -19], [18, 0], [6, 0]], 0.5, 9);
vals.EV_KESIK = gouge(-25, -22, 25, -22, 0.7) + gouge(-25, -2, 4, -3, 0.7);
vals.BACA = cut([[1015, 312], [1035, 312], [1035, 366], [1015, 350]], 0.8, 9);
vals.BACA_KAR = cut([[1011, 306], [1025, 302], [1039, 306], [1038, 314], [1012, 314]], 0.7, 7);
vals.KAPI_SOBA = cut([[883, 494], [919, 494], [919, 500], [916, 501], [916, 536], [918, 547], [912, 547], [911, 538], [892, 538], [890, 547], [884, 547], [886, 536], [886, 501], [883, 500]], 0.5, 9) + cut([[905, 494], [911, 494], [911, 447], [905, 447]], 0.4, 12);
vals.KAPI_KOR = cut([[891, 520], [897, 508], [901, 514], [905, 506], [911, 520], [911, 527], [891, 527]], 0.6, 6);
writeFileSync("src/components/menu/cizim.ts", "// cizim.mjs üretir, elle değiştirilmez.\n" + Object.entries(vals).map(([k, v]) => "export const " + k + " = " + JSON.stringify(v) + ";\n").join(""));

/* Vadi: iki dik yamaç, arada göl. Ağaç tek tek değil, oyma kesikleriyle. */
seed(90);
const ridge = (pts, lo, hi) => {
  const o = [];
  for (let i = 1; i < pts.length; i++) {
    const [x, y] = pts[i - 1], [X, Y] = pts[i];
    for (let q = x; q < X; q += 5 + r() * 9) o.push([q, y + ((Y - y) * (q - x)) / (X - x) - (o.length % 2 ? lo + r() * (hi - lo) : j(2))]);
  }
  return [...o, pts.at(-1)];
};
const L = [[0, 70], [170, 128], [330, 226], [520, 322], [690, 388], [800, 420]];
const R = [[820, 420], [930, 372], [1090, 262], [1260, 160], [1420, 96], [1600, 24]];
const yAt = (pts, x) => { for (let i = 1; i < pts.length; i++) if (x <= pts[i][0]) { const [a, b] = pts[i - 1], [c, d] = pts[i]; return b + ((d - b) * (x - a)) / (c - a); } return 420; };
let hatch = "", snowCuts = "";
for (const [pts, dir] of [[L, 1], [R, -1]]) for (let i = 0; i < 210; i++) {
  const x = pts[0][0] + r() * (pts.at(-1)[0] - pts[0][0]), top = yAt(pts, x), d = r() * r() * (415 - top);
  if (top + d > 405) continue;
  const l = 12 + r() * 30;
  hatch += gouge(x, top + d + 8, x + dir * l * 0.35, Math.min(416, top + d + 8 + l), 0.9 + r() * 1.5);
}
for (const [x, y, X, Y, w] of [[1330, 140, 1236, 300, 7], [1310, 190, 1262, 262, 4], [1500, 82, 1440, 214, 6], [250, 184, 322, 330, 6], [100, 112, 150, 250, 5], [1130, 246, 1080, 330, 4]]) snowCuts += gouge(x, y, X, Y, w) + gouge(x + 9, y + 26, X - 3, Y - 30, w * 0.5);
const far = cut([[380, 420], [560, 262], [660, 214], [742, 150], [800, 196], [868, 168], [980, 270], [1120, 420]], 5, 26);
let farSnow = "";
for (let i = 0; i < 15; i++) { const x = 640 + r() * 250, y = 215 + r() * 90; farSnow += gouge(x, y, x + (x < 760 ? -1 : 1) * (18 + r() * 26), y + 36 + r() * 40, 3 + r() * 4); }
farSnow += gouge(742, 153, 700, 232, 8) + gouge(744, 156, 770, 226, 6) + gouge(868, 171, 896, 240, 7);
let lake = "";
for (let i = 0; i < 26; i++) { const x = r() * 1600, y = 428 + r() * 32, l = 40 + r() * 120; lake += gouge(x, y, x + l, y + j(2), 1.1); }
let ground = cut([[-20, 474], [260, 462], [560, 470], [900, 460], [1250, 468], [1620, 456], [1620, 610], [-20, 610]], 2.5, 30), gcuts = "";
for (let i = 0; i < 46; i++) { const x = r() * 1560, y = 480 + r() * r() * 110, l = 40 + r() * 110; const cutLine = gouge(x, y, x + l, y + 3 + j(5), 1.4 + r() * 1.8);
  // En altta ipucu yazısı durur; orada kar düz kalır.
  if (y < 556) gcuts += cutLine; }
const p = (f, d) => '<path fill="' + f + '" d="' + d + '"/>';
writeFileSync("src/assets/kalandar-vadi.svg", '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 600" preserveAspectRatio="xMidYMax slice">' +
  p("#1c435c", "M0 0h1600v600H0z") + p("#143247", far) + p("#33586e", farSnow) +
  p("#091620", P([...ridge(L, 3, 17), [800, 440], [0, 440]])) + p("#091620", P([...ridge(R, 3, 17), [1600, 440], [820, 440]])) +
  p("#1d3e52", hatch) + p("#3f667c", snowCuts) + p("#0d2230", "M0 416h1600v70H0z") + p("#2f5a72", lake) +
  p("#7f9cac", ground) + p("#55778a", gcuts) + "</svg>");
seed(17);
const fr = [[0, 14]]; for (let x = 11; x < 232; x += 8 + r() * 11) fr.push([x, 11 + r() * 13]); fr.push([240, 14]);
writeFileSync("src/assets/kar-sacak.svg", '<svg xmlns="http://www.w3.org/2000/svg" width="240" height="30" viewBox="0 0 240 30"><path fill="#8fabb9" d="M0 0h240v17L' + [...fr].reverse().map(([x, y]) => n(x) + " " + n(y + 3)).join("L") + 'z"/><path fill="#e6eef1" d="M0 0h240v14L' + [...fr].reverse().map(([x, y]) => n(x) + " " + n(y)).join("L") + 'z"/></svg>');

/* Yükleme sahnesi: aynı evin kesiti, içinde kuzine. İlerleme ocaktaki odundur. */
seed(203);
{
  const g = (attr, ...x) => "<g " + attr + ">" + x.join("") + "</g>";
  let planks = "", bark = "", cracks = "", iron = "", roofC = "";
  for (let i = 0; i < 11; i++) planks += gouge(38, 256 + i * 22 + j(2), 322, 256 + i * 22 + j(2), 1.1);
  for (let i = 0; i < 4; i++) planks += gouge(150 - i * 34, 170 + i * 21, 212 + i * 34, 170 + i * 21, 1);
  for (let i = 0; i < 9; i++) bark += gouge(92 + i * 20 + j(4), 383 + r() * 14, 112 + i * 20 + j(6), 384 + r() * 14, 1.2);
  for (let i = 0; i < 13; i++) cracks += gouge(88 + i * 14.6 + j(3), 380 + j(2), 93 + i * 14.6 + j(5), 399 + j(2), 1.5);
  for (const [x, y, X, Y] of [[62, 340, 64, 456], [298, 340, 295, 456], [70, 337, 200, 338], [80, 458, 270, 458]]) iron += gouge(x, y, X, Y, 1.5);
  for (let i = 0; i < 8; i++) { const s = i % 2 ? 1 : -1, k = 20 + i * 17; roofC += gouge(180 + s * k, 106 + k * 0.72, 180 + s * (k + 22), 118 + k * 0.76, 2); }
  const log = cut([[84, 382], [130, 379], [190, 381], [240, 378], [276, 381], [278, 392], [275, 402], [220, 401], [150, 403], [86, 401], [82, 392]], 1.3, 11);
  const flame = (x, h, w) => cut([[x - w, 384], [x - w * 1.1, 384 - h * 0.35], [x - w * 0.4, 384 - h * 0.55], [x, 384 - h], [x + w * 0.45, 384 - h * 0.6], [x + w * 0.8, 384 - h * 0.7], [x + w, 384 - h * 0.2], [x + w * 0.9, 384]], 1, 8);
  const F = [[104, 24, 11], [138, 31, 13], [174, 27, 12], [212, 33, 14], [252, 26, 12]];
  const flames = F.map(([x, h, w]) => g('class="s-alev"', p("#d9622b", flame(x, h, w)), p("#f2c766", flame(x + 1, h * 0.58, w * 0.55)))).join("");
  const puff = (x, y, w) => cut([[x - w, y], [x - w * 0.6, y - w * 0.6], [x, y - w * 0.9], [x + w * 0.7, y - w * 0.5], [x + w, y + w * 0.1], [x + w * 0.4, y + w * 0.6], [x - w * 0.5, y + w * 0.5]], 1.4, 8);
  // Sabit sekiz duman: --sira kaçıncı seviyede açıldığı, --yer döngüdeki yeri.
  const puffs = [0, 3, 6, 1, 4, 7, 2, 5].map((slot, i) => '<g class="s-duman-yeri" style="--sira:' + i + ";--yer:" + slot + '"><path class="s-duman" fill="' + (i % 2 ? "#8fa6b2" : "#a9bdc7") + '" d="' + puff(218 + (i % 3 - 1) * 3, 57, 12 + i % 3) + '"/></g>');
  const ground = [[-1500, 506], [-700, 494], [-200, 503], [20, 496], [180, 501], [340, 495], [600, 504], [1100, 493], [1860, 506], [1860, 1700], [-1500, 1700]];
  let gc = "";
  for (let i = 0; i < 16; i++) { const x = -260 + r() * 800, y = 512 + r() * 30; gc += gouge(x, y, x + 40 + r() * 80, y + j(3), 1.6); }
  const svg = '<svg id="soba-cizim" viewBox="0 0 360 560" aria-hidden="true" focusable="false">' +
    g('class="s-yer"', p("#7f9cac", cut(ground, 2, 60)), p("#55778a", gc)) +
    g('class="s-ev"',
      p("#120d0a", cut([[180, 118], [340, 236], [334, 500], [26, 500], [20, 236]], 1.5, 22)),
      p("#4a2e1a", cut([[180, 136], [322, 242], [322, 490], [38, 490], [38, 242]], 1.2, 22)),
      '<g class="s-isi">' + p("#7d4c26", cut([[60, 490], [52, 380], [92, 296], [176, 262], [262, 290], [310, 372], [304, 490]], 4, 20)) + "</g>",
      '<g class="s-har-isi">' + p("#b87432", cut([[74, 490], [68, 386], [104, 312], [178, 280], [250, 304], [294, 376], [290, 490]], 4, 20)) + "</g>",
      p("#2c1b10", planks),
      p("#120d0a", cut([[180, 106], [360, 238], [348, 252], [180, 134], [12, 252], [0, 238]], 1.4, 18)),
      p("#dfe8ec", cut([[180, 88], [240, 128], [300, 174], [364, 226], [354, 240], [300, 204], [236, 158], [180, 117], [122, 160], [62, 203], [6, 240], [-4, 226], [60, 174], [120, 128]], 2, 15)),
      p("#7f9cac", roofC)) +
    g('class="s-dumanlar"', ...puffs) +
    g('class="s-soba"',
      p("#23282c", cut([[208, 78], [228, 78], [229, 320], [207, 320]], 0.7, 24)), p("#4d5a62", gouge(212, 84, 211, 312, 1.5)),
      p("#23282c", cut([[201, 68], [235, 68], [232, 80], [204, 80]], 0.7, 9)), p("#dfe8ec", cut([[202, 64], [218, 60], [234, 64], [234, 70], [202, 70]], 0.8, 8)),
      p("#23282c", cut([[204, 206], [232, 206], [232, 213], [204, 213]], 0.5, 10)),
      // çaydanlık
      p("#120d0a", cut([[84, 316], [79, 300], [86, 288], [98, 284], [114, 284], [125, 289], [131, 301], [127, 316]], 0.8, 8) + cut([[127, 306], [140, 292], [147, 290], [143, 297], [131, 313]], 0.5, 7) + cut([[95, 284], [100, 278], [112, 278], [117, 284]], 0.5, 6) + cut([[103, 278], [109, 278], [108, 272], [104, 272]], 0.4, 6)),
      '<path fill="none" stroke="#120d0a" stroke-width="3.5" d="M86 290C84 262 128 260 126 290"/>', p("#4d5a62", gouge(88, 294, 86, 310, 1.5)),
      p("#17191c", cut([[70, 460], [84, 460], [80, 494], [70, 494]], 0.8, 10) + cut([[276, 460], [290, 460], [290, 494], [280, 494]], 0.8, 10)),
      p("#23282c", cut([[56, 330], [304, 330], [300, 464], [60, 464]], 1, 18)),
      '<g class="s-isi">' + p("#7c3420", cut([[66, 338], [294, 338], [291, 416], [69, 416]], 1.2, 16)) + "</g>",
      '<g class="s-har-isi">' + p("#b8431c", cut([[62, 334], [298, 334], [295, 458], [65, 458]], 1.2, 16)) + "</g>",
      p("#2f373c", cut([[42, 316], [318, 316], [315, 332], [45, 332]], 0.8, 16)),
      '<g class="s-isi">' + p("#c4532a", gouge(60, 331, 300, 331, 2)) + "</g>",
      p("#0b0706", cut([[74, 344], [286, 344], [286, 408], [74, 408]], 1, 18)),
      p("#6b4528", log), p("#3a2414", bark),
      '<clipPath id="s-kes"><rect id="s-dolu" x="80" y="372" width="0" height="36"/></clipPath>',
      '<g clip-path="url(#s-kes)">' + p("#e2682c", log) + p("#f7cf73", cracks) + "</g>",
      '<g id="s-parla"><g class="s-har">' + flames + "</g></g>",
      p("#4d5a62", iron),
      p("#17191c", cut([[76, 418], [168, 418], [168, 454], [76, 454]], 0.8, 14) + cut([[182, 418], [284, 418], [284, 454], [182, 454]], 0.8, 14)),
      p("#8a9aa3", cut([[108, 431], [136, 431], [136, 436], [108, 436]], 0.5, 8) + cut([[219, 431], [247, 431], [247, 436], [219, 436]], 0.5, 8))) +
    [0, 1, 2].map(() => '<g class="s-odun">' + p("#8a5a32", cut([[146, 380], [212, 378], [213, 393], [147, 395]], 1, 10)) + p("#d9b27c", cut([[208, 377], [215, 379], [216, 391], [209, 394]], 0.6, 6)) + p("#4a2e1a", gouge(150, 386, 204, 385, 1.2)) + "</g>").join("") +
    Array.from({ length: 14 }, () => { const x = 180 + j(60), w = 2.6 + r() * 2; return '<path class="s-kivilcim" fill="#f7cf73" d="' + P([[x - w, 372], [x, 372 - w * 1.5], [x + w, 372], [x, 372 + w]]) + '"/>'; }).join("") +
    "</svg>";
  writeFileSync("soba/soba.svg", svg);
}

/* Kategori geçişindeki kor çubuğu. */
seed(311);
{
  let cr = "";
  for (let i = 0; i < 17; i++) { const x = 4 + i * 14 + j(4); cr += gouge(x, 1 + r(), x + 5 + j(4), 6, 1); }
  const e = [[0, 1]];
  for (let x = 9; x < 236; x += 7 + r() * 9) e.push([x, r() * 1.8]);
  e.push([240, 1], [240, 5.6]);
  for (let x = 231; x > 6; x -= 8 + r() * 10) e.push([x, 5 + r() * 2]);
  e.push([0, 5.6]);
  writeFileSync("src/assets/kor-cubugu.svg", '<svg xmlns="http://www.w3.org/2000/svg" width="240" height="7" viewBox="0 0 240 7">' + p("#e2682c", P(e)) + p("#f7cf73", cr) + "</svg>");
}
