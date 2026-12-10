// 五詞心籤 / Five-word card: the drawing (2026-12-08, redrawn 2026-12-09). One card is a 5:7
// printed object, 310 by 434: an ivory stock with an 8px mat, an art plate (294 by 292: a 28px
// header strip over a 294 by 264 illustration) and a title plate (294 by 126).
//
// The picture is a small scene, not stickers on a backdrop. `compose(spec)` settles what is
// drawn and returns its tags; `plate` draws it. The rules (docs/design-system.md, "Five-word
// card: the scene"):
//
//   time     dawn, day, dusk, night: the sky, the ground and the sun or moon
//   horizon  hill, peaks, water, arch, terrace: the land, each with several silhouettes
//   hero     the main motif, always standing on, hanging from or growing out of something:
//              on a sill or table band     teacup, cat, key, compass, mirror
//              from a house's eave or a leafy branch         lantern (set down on the sill in an arch)
//              on a branch from the frame's edge             bird, leaf
//              over water                  bridge (a river runs under it), boat
//              in the open sky             moon; kite (with a string to a spool or to Mumu)
//              in a wall                   window (a room by day, a lit house front at night),
//                                          door (a small house and its path)
//              on the ground               sprout, mountain, stairs, river, umbrella, stone...
//   comp     a small companion that can stand there too, or a tiny Mumu
//   frame    follows the time of day: a scalloped canopy at dawn, corner brackets by day, a
//            double hairline at dusk and corner stars at night; the fifth word colours its
//            small details
//
// Flat fills from the frozen palette and one 1.75px line. Every colour is written into the
// drawing because the card is also exported as a PNG, and because it is a printed thing: it
// keeps its daylight paper in the dark theme, like the postcards. At night every line that
// faces the sky is butter (the motif) or hill green (the land and what is built), never ink.
// No gradients, shadows or see-through paint, and nothing is turned by a transform (a leaning
// umbrella is drawn where it leans: `turn` moves the path's own points), so the same markup is
// safe inside the next-step cards (tests/paths.test.mjs). Pure functions; runs in Node.
import { mascotGroup } from '../mascot.js';

export const CARD_W = 310;
export const CARD_H = 434;
const INK = '#252B28';
const IVORY = '#FFFCF7';
const PAPER = '#F7F4ED';
const MUTED = '#626B64';
const JADE = '#356B59';
const SAGE = '#DFE9E0';
const HILL = '#A6BFA8';
const FIELD = '#F3E1E2';
const BLOSSOM = '#E9C2C5';
const BUTTER = '#F3E8CA';
const MARIGOLD = '#EDC04D';
const PERSIMMON = '#E36B50';
export const COLORS = { INK, IVORY, PAPER, MUTED, JADE, SAGE, HILL, FIELD, BLOSSOM, BUTTER, MARIGOLD, PERSIMMON };

// sky, ground, far (a second land tone), mid (a tone that does not vanish into the ground),
// sun (the celestial colour), pane (a wall or a glass), water (a river on the land), face (the
// front of a sill)
export const TIMES = ['dawn', 'day', 'dusk', 'night'];
const PALETTE = {
  dawn: { sky: FIELD, ground: HILL, far: BLOSSOM, mid: SAGE, sun: MARIGOLD, pane: SAGE, water: SAGE, face: BUTTER },
  day: { sky: SAGE, ground: JADE, far: HILL, mid: HILL, sun: MARIGOLD, pane: FIELD, water: SAGE, face: BUTTER },
  dusk: { sky: BUTTER, ground: JADE, far: BLOSSOM, mid: HILL, sun: PERSIMMON, pane: SAGE, water: SAGE, face: FIELD },
  night: { sky: INK, ground: JADE, far: MUTED, mid: HILL, sun: BUTTER, pane: BUTTER, water: MUTED, face: BUTTER },
};
export const HORIZONS = ['hill', 'peaks', 'water', 'arch', 'terrace'];
// the frame follows the time of day (frameOf); 'marks' is kept for the next-step deck
export const FRAMES = ['hairline', 'brackets', 'marks', 'scallop', 'stars'];
const FRAME_OF = { dawn: 'scallop', day: 'brackets', dusk: 'hairline', night: 'stars' };
export const frameOf = (time) => FRAME_OF[time] || 'brackets';
const ACCENTS = [MARIGOLD, PERSIMMON, BLOSSOM, HILL];

const SW = 1.75;
const W = 294;
const H = 264;
const STRIP = 28;
export const PLATE_H = H + STRIP;
const n = (x) => Math.round(x * 100) / 100;

const P = (d, fill, stroke, w = '') => `<path d="${d}" fill="${fill}" stroke="${stroke}"${w}/>`;
const star = (x, y, r, fill, stroke) => {
  const q = r * 0.3;
  return P(`M${n(x)} ${n(y - r)}L${n(x + q)} ${n(y - q)}L${n(x + r)} ${n(y)}L${n(x + q)} ${n(y + q)}L${n(x)} ${n(y + r)}L${n(x - q)} ${n(y + q)}L${n(x - r)} ${n(y)}L${n(x - q)} ${n(y - q)}Z`, fill, stroke);
};
// Turns a path about a point by moving its own points (absolute M, L, C, Q, A and Z only), so
// nothing in the drawing carries a rotation.
export function turn(d, deg, cx, cy) {
  const a = (deg * Math.PI) / 180;
  const co = Math.cos(a);
  const si = Math.sin(a);
  const pt = (x, y) => `${n(cx + (x - cx) * co - (y - cy) * si)} ${n(cy + (x - cx) * si + (y - cy) * co)}`;
  return d.replace(/([MLCQAZ])([^MLCQAZ]*)/g, (_, cmd, rest) => {
    if (cmd === 'Z') return 'Z';
    const v = rest.trim().split(/[\s,]+/).filter(Boolean).map(Number);
    let out = '';
    if (cmd === 'A') {
      for (let i = 0; i < v.length; i += 7) out += `A${v[i]} ${v[i + 1]} ${n(v[i + 2] + deg)} ${v[i + 3]} ${v[i + 4]} ${pt(v[i + 5], v[i + 6])}`;
      return out;
    }
    for (let i = 0; i < v.length; i += 2) out += `${i ? ' ' : cmd}${pt(v[i], v[i + 1])}`;
    return out;
  });
}

// ---------- motifs ----------
// Each is drawn in a 120 box. `c` carries the colours: o (the outline where it faces the sky),
// d (a detail on a light fill, always ink), k (an open stroke in the air), s (what is built:
// eaves, branches) and the palette. base: the y of the box that rests on its surface.
// Each has one outline, one or two inner details that give it a hierarchy (a wing, a glaze
// line, a mullion) and at most one small bright accent.
const UMB = 38; // how far the umbrella leans
const umb = (d) => turn(d, UMB, 60, 64);
const MOTIFS = {
  moon: {
    draw: (c) =>
      P('M72 16A40 40 0 1 0 104 78A31 31 0 1 1 72 16Z', c.time === 'night' ? BUTTER : MARIGOLD, c.o) +
      P('M52 40A26 26 0 0 0 60 82', 'none', c.d) +
      star(94, 34, 8, c.time === 'night' ? MARIGOLD : IVORY, c.o) +
      star(22, 30, 5, IVORY, c.o) +
      // a low bank of cloud for the moon to rest over
      P('M14 100C14 93 22 90 28 93C31 85 44 84 48 92C56 88 66 92 66 100Z', c.time === 'night' ? MUTED : IVORY, c.o),
  },
  boat: {
    base: 106,
    draw: (c) =>
      P('M60 88V22', 'none', c.o) +
      P('M65 30V80H100Z', BLOSSOM, c.o) +
      P('M65 62H88', 'none', c.d) +
      P('M55 42V80H30Z', IVORY, c.o) +
      P('M60 22l13 4.5l-13 4.5z', MARIGOLD, c.o) +
      P('M18 88H102L90 106H32Z', IVORY, c.o) +
      P('M26 96H96', 'none', c.d),
  },
  key: {
    // lies on a sill or a table, resting on its bow and one tooth, its ribbon beside it.
    // A key is never hung up (see "what is never drawn" in docs/design-system.md).
    base: 100,
    draw: (c) =>
      P('M20 68C10 70 6 80 8 90', 'none', c.k) +
      P('M8 90l-6 10h13z', BLOSSOM, c.o) +
      P('M53 77H108V85H53Z', IVORY, c.o) +
      P('M88 85H95V100H88ZM100 85H107V95H100Z', MARIGOLD, c.o) +
      P('M34 62A19 19 0 1 1 34 100A19 19 0 1 1 34 62ZM34 72A9 9 0 1 0 34 90A9 9 0 1 0 34 72Z', BUTTER, c.o, ' fill-rule="evenodd"') +
      P('M60 81H80', 'none', c.d),
  },
  bird: {
    base: 104,
    draw: (c) =>
      P('M52 94V104M63 93V104M47 104H57M58 104H68', 'none', c.k) +
      P('M26 76L6 82L22 90Z', IVORY, c.o) +
      P('M24 78C24 56 42 44 62 46C66 34 78 28 88 32C96 35 99 44 96 52C98 74 80 96 54 96C40 96 28 90 24 78Z', IVORY, c.o) +
      P('M96 42L108 46L96 50Z', MARIGOLD, c.o) +
      P('M36 66C46 55 66 57 76 68C68 86 46 88 36 66Z', c.time === 'day' ? FIELD : SAGE, c.d) +
      P('M46 70C52 66 60 66 67 70M51 77C55 75 59 75 63 77', 'none', c.d) +
      (c.time === 'night' ? P('M82 42q3.5 3 7 0', 'none', c.d) : `<circle cx="86" cy="42" r="2.2" fill="${INK}"/>`),
  },
  lantern: {
    // hangs by a short cord from an eave or a leafy branch; set down (c.stand) it has no cord or tassel
    base: 97,
    draw: (c) =>
      (c.stand ? '' : P('M60 0V16M60 96V104', 'none', c.k)) +
      P('M44 24C28 36 28 76 44 88H76C92 76 92 36 76 24Z', BUTTER, c.o) +
      P('M52 24C45 40 45 72 52 88M68 24C75 40 75 72 68 88', 'none', c.d) +
      P('M60 46A10 10 0 1 1 60 66A10 10 0 1 1 60 46Z', MARIGOLD, c.d) +
      P('M47 16H73V24H47ZM47 88H73V96H47Z', JADE, c.o) +
      (c.stand ? '' : P('M56 104H64L62.5 117H57.5Z', PERSIMMON, c.o)),
  },
  sprout: {
    base: 111,
    draw: (c) =>
      P('M60 94V50', 'none', c.o) +
      P('M60 64C42 66 28 54 26 36C44 32 58 44 60 64Z', HILL, c.o) +
      P('M60 54C74 54 88 42 90 24C74 22 60 34 60 54Z', c.time === 'dawn' ? IVORY : HILL, c.o) +
      P('M36 43C44 46 52 54 60 64M82 30C74 34 66 44 60 54', 'none', c.d) +
      P('M22 112C24 98 40 90 60 90C80 90 96 98 98 112Z', c.sky === BUTTER ? FIELD : BUTTER, c.o) +
      P('M40 104h8M66 100h10', 'none', c.d),
  },
  bridge: {
    base: 104,
    draw: (c) =>
      P('M6 84V98M114 84V98M30 66V79M60 57V71M90 66V79', 'none', c.o) +
      P('M6 84C32 54 88 54 114 84', 'none', c.o) +
      P('M2 104V96C30 66 90 66 118 96V104H100C84 82 36 82 20 104Z', IVORY, c.o) +
      P('M11 98C37 73 83 73 109 98', 'none', c.d) +
      `<circle cx="6" cy="82" r="3" fill="${MARIGOLD}" stroke="${c.o}"/><circle cx="114" cy="82" r="3" fill="${MARIGOLD}" stroke="${c.o}"/>`,
  },
  teacup: {
    // a yunomi on its saucer; the steam belongs to the cup and is drawn only with it
    base: 110,
    draw: (c) =>
      P('M52 44C46 37 58 31 52 22M68 46C62 39 74 33 68 24', 'none', c.k) +
      P('M38 56H82L78 92Q76 100 66 100H54Q44 100 42 92Z', IVORY, c.o) +
      P('M38 56H82L80.4 70Q74 77 68 71Q62 65 56 71Q49 77 39.6 70Z', HILL, c.d) +
      `<circle cx="60" cy="87" r="2.6" fill="${MARIGOLD}" stroke="${c.d}"/>` +
      P('M52 100H68V105H52Z', IVORY, c.o) +
      P('M27 105H93Q91 110 83 110H37Q29 110 27 105Z', c.sky === BUTTER ? FIELD : BUTTER, c.o),
  },
  kite: {
    draw: (c) =>
      P('M54 84C46 96 54 100 44 110', 'none', c.k) +
      P('M50 94l-9-3l1 9zM50 94l9 2l-4 7z', BLOSSOM, c.o) +
      P('M74 8L66 44L100 44Z', PERSIMMON, c.d) +
      P('M100 44L66 44L54 84Z', MARIGOLD, c.d) +
      P('M54 84L66 44L36 40Z', PERSIMMON, c.d) +
      P('M36 40L66 44L74 8Z', MARIGOLD, c.d) +
      P('M74 8L100 44L54 84L36 40Z', 'none', c.o),
  },
  umbrella: {
    // open, set down to dry: it rests on its rim and its handle
    base: 94.5,
    draw: (c) =>
      P(umb('M60 60 L60 100 A7 7 0 0 1 46 100'), 'none', c.o) +
      P(umb('M12 64 A48 46 0 0 1 108 64 Q92 53 76 64 Q60 53 44 64 Q28 53 12 64 Z'), BLOSSOM, c.o) +
      P(umb('M60 18 Q47 38 44 64 M60 18 Q73 38 76 64'), 'none', c.d) +
      P(umb('M60 18 L60 10'), 'none', c.o),
  },
  mountain: {
    base: 112,
    draw: (c) =>
      P('M66 112L92 62Q97 55 102 62L122 100V112Z', c.far === c.sky ? c.mid : c.far, c.o) +
      P('M0 112L48 28Q56 18 64 28L112 112Z', c.mid, c.o) +
      P('M34.3 53L48 28Q56 18 64 28L77.7 53L68 46L57 58L46 46Z', IVORY, c.d) +
      P('M57 58L52 80L62 96', 'none', c.d) +
      P('M20 112l7-15l7 15zM31 112l5-11l5 11z', JADE, c.o),
  },
  river: {
    base: 50,
    draw: (c) =>
      // the water comes down from the horizon and widens toward us; reeds stand on its bank
      P('M92 50V8M104 50V20M82 50V28', 'none', c.o) +
      P('M88.5 -6h7v17h-7zM100.5 8h7v15h-7z', PERSIMMON, c.o) +
      P('M82 30C74 26 70 16 70 8C78 12 82 20 82 30Z', HILL, c.o) +
      P('M24 50V34M16 50V40', 'none', c.o) +
      P('M24 36C18 34 14 28 14 22C20 24 24 30 24 36Z', HILL, c.o) +
      P('M50 50C66 62 30 70 44 86C58 100 18 108 14 132H112C108 112 80 104 86 86C92 70 60 62 72 50Z', c.water, c.s) +
      P('M52 72h12M56 96h16M40 116h18M74 122h14', 'none', c.time === 'night' ? HILL : INK),
  },
  cat: {
    base: 112,
    draw: (c) =>
      P('M84 105C102 105 108 91 100 81', 'none', c.o, ' stroke-width="5"') +
      P('M34 112C26 90 30 68 44 60L40 36L56 48Q60 47 64 48L80 36L76 60C90 68 94 90 86 112Z', IVORY, c.o) +
      P('M44.5 44.5L52 50L46 55ZM75.5 44.5L68 50L74 55Z', BLOSSOM, c.d) +
      P('M48 68q4 -4 8 0M64 68q4 -4 8 0M57 76q3 3 6 0', 'none', c.d) +
      P('M58.3 73h3.4l-1.7 2z', PERSIMMON, PERSIMMON) +
      P('M50 112V99M70 112V99M36 80h7M77 80h7', 'none', c.d),
  },
  // six more, for the next-step cards and as companions
  stone: {
    base: 112,
    draw: (c) =>
      P('M18 112C16 96 30 84 58 84C88 84 104 96 102 112Z', c.mid, c.o) +
      P('M32 84C30 72 42 62 60 62C78 62 88 72 86 84Z', IVORY, c.o) +
      P('M44 62C44 52 52 46 62 46C72 46 78 52 76 62Z', BLOSSOM, c.o),
  },
  leaf: {
    // grows from its stalk at the lower left of the box
    draw: (c) =>
      P('M22 102C16 58 52 22 102 18C104 66 68 104 22 102Z', HILL, c.o) +
      P('M22 102L88 32M44 80H70M44 80V54M62 62H84M62 62V40', 'none', c.d) +
      P('M22 102L12 112', 'none', c.o),
  },
  compass: {
    base: 104,
    draw: (c) =>
      P('M60 8A7 7 0 1 1 60 22', 'none', c.o) +
      P('M60 20A42 42 0 1 1 60 104A42 42 0 1 1 60 20Z', IVORY, c.o) +
      P('M60 30A32 32 0 1 1 60 94A32 32 0 1 1 60 30Z', c.pane, c.d) +
      P('M60 36L68 62H52Z', PERSIMMON, c.d) +
      P('M60 88L52 62H68Z', JADE, c.d) +
      `<circle cx="60" cy="62" r="3.4" fill="${MARIGOLD}" stroke="${c.d}"/>`,
  },
  chair: {
    base: 112,
    draw: (c) =>
      P('M38 82V112M84 82V112M38 98H84', 'none', c.o) +
      P('M32 22H44V70H32Z', IVORY, c.o) +
      P('M32 70H88V82H32Z', IVORY, c.o) +
      P('M40 60H84Q88 60 88 64V70H40Z', BLOSSOM, c.d) +
      P('M44 36h14M44 48h14', 'none', c.d),
  },
  shoes: {
    base: 112,
    draw: (c) =>
      P('M10 104V80Q10 74 16 74H30L36 86Q52 88 56 100V104Z', IVORY, c.o) +
      P('M10 104H56V112H10Z', JADE, c.o) +
      P('M30 78l6 4M27 84l7 3', 'none', c.d) +
      P('M62 104V80Q62 74 68 74H82L88 86Q104 88 108 100V104Z', IVORY, c.o) +
      P('M62 104H108V112H62Z', JADE, c.o) +
      P('M82 78l6 4M79 84l7 3', 'none', c.d),
  },
  mirror: {
    base: 112,
    draw: (c) =>
      P('M56 86H64V104H56Z', IVORY, c.o) +
      P('M38 104H82V112H38Z', IVORY, c.o) +
      P('M60 12A38 38 0 1 1 60 88A38 38 0 1 1 60 12Z', IVORY, c.o) +
      P('M60 21A29 29 0 1 1 60 79A29 29 0 1 1 60 21Z', c.pane === BUTTER ? FIELD : c.pane, c.d) +
      P('M44 40Q50 30 62 28M40 50Q41 46 43 43', 'none', c.d),
  },
  // drawn as whole scenes (window: a room or a house front; door: a house; stairs: a flight
  // that climbs out of the frame), so they have no box of their own
  window: { scene: true },
  door: { scene: true },
  stairs: { scene: true },
};
// the sixteen that can lead a five-word card (each has names, lines, readings and steps)
export const HERO_NAMES = ['moon', 'boat', 'window', 'key', 'bird', 'lantern', 'sprout', 'bridge', 'stairs', 'teacup', 'kite', 'umbrella', 'door', 'mountain', 'river', 'cat'];
export const MOTIF_NAMES = [...HERO_NAMES, 'stone', 'leaf', 'compass', 'chair', 'shoes', 'mirror'];

function motif(name, c, { x, y, scale }) {
  const m = MOTIFS[name];
  if (!m || !m.draw) return '';
  // the line keeps its 1.75px at any size
  return `<g transform="translate(${n(x)} ${n(y)}) scale(${n(scale)})" fill="none" stroke-width="${n(SW / scale)}" stroke-linecap="round" stroke-linejoin="round">${m.draw(c)}</g>`;
}
// a motif standing on a surface: cx is its middle, base the surface's y
const stand = (name, c, cx, base, scale) => motif(name, c, { x: cx - 60 * scale, y: base - (MOTIFS[name].base || 112) * scale, scale });

// Mumu from the one model sheet (js/mascot.js), colours written in: a light body with ink
// features on every sky, as in the dark theme.
function mumu(x, base, width, c) {
  const s = width / 116;
  const line = n(1.6 / s);
  const g = mascotGroup('idle', { prop: false })
    .replace(/<g class="mumu-z[^>]*>[\s\S]*?<\/g>/, '')
    .replace(/ transform="[^"]*"/g, '')
    .replace(/class="mumu-sprout mm-stroke"/g, `fill="none" stroke="${c.o}" stroke-width="${line}" stroke-linecap="round" stroke-linejoin="round"`)
    .replace(/class="mumu-leaf"/g, `fill="${HILL}" stroke="${c.o}"`)
    .replace(/class="mm-body mm-stroke"/g, `fill="${IVORY}" stroke="${c.o}" stroke-width="${line}" stroke-linejoin="round"`)
    .replace(/class="mumu-eyes mm-stroke"/g, `fill="none" stroke="${INK}" stroke-width="${line}" stroke-linecap="round"`)
    .replace(/class="mumu-eyes"/g, `fill="${INK}"`)
    .replace(/class="mm-ink mm-stroke"/g, `fill="${INK}" stroke="${INK}" stroke-width="${line}" stroke-linejoin="round"`)
    .replace(/class="mm-stroke"/g, `fill="none" stroke="${INK}" stroke-width="${line}" stroke-linecap="round"`)
    .replace(/class="mm-ink"/g, `fill="${INK}"`)
    .replace(/class="mm-cheek"/g, `fill="${PERSIMMON}"`)
    .replace(/ class="[^"]*"/g, '')
    .replace(/\s*\n\s*/g, '');
  // the body's base is at y 84 of the sheet and its middle at x 61
  return `<g transform="translate(${n(x - 61 * s)} ${n(base - 82 * s)}) scale(${n(s)})">${g}</g>`;
}

// ---------- the land ----------
// A smooth line through points (Catmull-Rom as cubic curves), with its height at any x.
function ridge(pts) {
  const q = [pts[0], ...pts, pts[pts.length - 1]];
  let d = `M${n(pts[0][0])} ${n(pts[0][1])}`;
  const sm = [];
  for (let i = 1; i < q.length - 2; i++) {
    const [p0, p1, p2, p3] = [q[i - 1], q[i], q[i + 1], q[i + 2]];
    const a = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const b = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += `C${n(a[0])} ${n(a[1])} ${n(b[0])} ${n(b[1])} ${n(p2[0])} ${n(p2[1])}`;
    for (let k = 0; k <= 16; k++) {
      const t = k / 16;
      const u = 1 - t;
      sm.push([u * u * u * p1[0] + 3 * u * u * t * a[0] + 3 * u * t * t * b[0] + t * t * t * p2[0], u * u * u * p1[1] + 3 * u * u * t * a[1] + 3 * u * t * t * b[1] + t * t * t * p2[1]]);
    }
  }
  const at = (x) => {
    if (x <= sm[0][0]) return sm[0][1];
    for (let i = 1; i < sm.length; i++) {
      if (sm[i][0] >= x) {
        const [x0, y0] = sm[i - 1];
        const [x1, y1] = sm[i];
        return x1 === x0 ? y1 : y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
      }
    }
    return sm[sm.length - 1][1];
  };
  return { d, at };
}
// Level treads: [[from x, y], ...] left to right.
function treads(rows) {
  let d = `M-10 ${rows[0][1]}`;
  for (let i = 1; i < rows.length; i++) d += `H${rows[i][0]}V${rows[i][1]}`;
  d += `H${W + 10}`;
  const at = (x) => {
    let y = rows[0][1];
    for (const [x0, y0] of rows) if (x >= x0) y = y0;
    return y;
  };
  return { d, at };
}
const mirrorPts = (pts) => pts.map(([x, y]) => [W - x, y]).reverse();
const peak = (ax, ay, hw, by) => `M${ax - hw} ${by}L${ax - 8} ${ay + 9}Q${ax} ${ay} ${ax + 8} ${ay + 9}L${ax + hw} ${by}Z`;
const snow = (ax, ay) => `M${n(ax - 20.5)} ${ay + 26}L${ax - 8} ${ay + 9}Q${ax} ${ay} ${ax + 8} ${ay + 9}L${n(ax + 20.5)} ${ay + 26}L${ax + 10} ${ay + 20}L${ax} ${ay + 31}L${ax - 10} ${ay + 20}Z`;
const tuft = (x, y) => `M${n(x - 4)} ${n(y)}l-2-7M${n(x)} ${n(y)}v-9M${n(x + 4)} ${n(y)}l2-7`;

// Each land gives: far (drawn first), near (the ground or the water and its line), deco (the
// small things on it), at(x) (where something at x stands), and its tags.
//   v: which silhouette; need: something has to stand on dry land; plain: no path or stones
function land(kind, v, c, { need = false, small = false, plain = false, fg = 0 } = {}) {
  const g = c.ground;
  const tone = g === JADE ? HILL : JADE;
  const fill = (r, col) => P(`${r.d}V${H + 70}H-10Z`, col, 'none') + P(r.d, 'none', c.land);
  if (kind === 'water') {
    const wy = [196, 201, 192][v % 3];
    let far = '';
    const tags = ['water', 'sea'];
    if (v % 3 === 0) far = P(`M170 ${wy}C192 ${wy - 17} 236 ${wy - 20} 268 ${wy}Z`, c.far, c.land) + P(`M236 ${wy}C246 ${wy - 8} 262 ${wy - 9} 276 ${wy}Z`, c.mid === c.far ? IVORY : c.mid, c.land);
    else if (v % 3 === 1) {
      far = P(`${ridge([[-10, wy - 9], [44, wy - 19], [112, wy - 8], [190, wy - 17], [256, wy - 9], [304, wy - 13]]).d}V${wy}H-10Z`, c.far, c.land);
      tags.push('shore');
    } else far = P(`M22 ${wy}C36 ${wy - 12} 70 ${wy - 14} 92 ${wy}Z`, c.far, c.land);
    let near = P(`M-10 ${wy}H${W + 10}V${H + 70}H-10Z`, g, 'none') + P(`M-10 ${wy}H${W + 10}`, 'none', c.land);
    const rip = [`M22 ${wy + 20}H74M152 ${wy + 34}H248M54 ${wy + 52}H146`, `M176 ${wy + 16}H246M30 ${wy + 30}H112M150 ${wy + 50}H226`, `M96 ${wy + 18}H170M196 ${wy + 36}H262M26 ${wy + 44}H88`][(v >> 2) % 3];
    let deco = P(rip, 'none', tone === JADE ? IVORY : tone);
    let at = () => wy;
    let dry = () => false;
    if (need) {
      // a spit of land in front of the water, wide enough to stand on
      const top = ridge([[-10, wy - 3], [40, wy - 10], [120, wy - 13], [200, wy - 9], [254, wy + 1], [284, wy + 12]]);
      near += P(`${top.d}C250 ${wy + 26} 120 ${wy + 34} -10 ${wy + 28}Z`, c.far, c.land);
      deco = P(`M196 ${wy + 40}H262M26 ${wy + 50}H112`, 'none', tone === JADE ? IVORY : tone) + P(tuft(44 + (v % 4) * 8, wy + 4), 'none', c.land);
      at = (x) => (x < 270 ? top.at(x) : wy);
      dry = (x) => x < 268;
      tags.push('shore');
    } else if (small) {
      const sx = small === 'left' ? 54 : 240;
      near += P(`M${sx - 42} ${wy + 2}C${sx - 26} ${wy - 9} ${sx + 26} ${wy - 9} ${sx + 42} ${wy + 2}C${sx + 20} ${wy + 9} ${sx - 20} ${wy + 9} ${sx - 42} ${wy + 2}Z`, c.far, c.land);
      at = (x) => (Math.abs(x - sx) < 36 ? wy - 5 : wy);
      dry = (x) => Math.abs(x - sx) < 36;
      tags.push('shore');
    }
    return { far, near, deco, at, dry, wy, water: true, tags, farAt: () => 999 };
  }
  if (kind === 'terrace') {
    const [fr, nr, low] = [
      [[[-10, 182], [96, 175]], [[-10, 204], [52, 197]], `M-10 240H132V231H${W + 10}`],
      [[[-10, 172], [168, 180]], [[-10, 194], [226, 202]], `M-10 228H86V238H${W + 10}`],
      [[[-10, 186], [70, 178], [214, 170]], [[-10, 206], [38, 198], [250, 190]], `M-10 244H190V234H${W + 10}`],
    ][v % 3];
    const farR = treads(fr);
    const nearR = treads(nr);
    const mark = [`M24 222H52M166 250H250`, `M150 216H212M28 252H70`, `M60 220H118M214 252H262`][(v >> 2) % 3];
    return {
      far: fill(farR, c.far),
      near: fill(nearR, g),
      deco: P(low, 'none', tone) + P(mark, 'none', tone === JADE ? IVORY : tone) + (fg % 2 ? P(tuft(nr[1][0] + 16, nearR.at(nr[1][0] + 16)), 'none', c.land) : ''),
      at: nearR.at,
      farAt: farR.at,
      dry: () => true,
      tags: ['steps', 'stone'],
    };
  }
  if (kind === 'peaks') {
    const sets = [
      [[60, 112, 84, c.far, 0], [231, 84, 112, c.far, 1]],
      [[214, 118, 86, c.far, 0], [150, 134, 60, c.mid === c.far ? IVORY : c.mid, 0], [80, 80, 118, c.far, 1]],
      [[36, 126, 70, c.far, 0], [240, 110, 92, c.far, 1], [132, 96, 96, c.mid === c.far ? c.far : c.mid, 1]],
    ][v % 3];
    let far = '';
    for (const [ax, ay, hw, col, cap] of sets) far += P(peak(ax, ay, hw, 214), col, c.land) + (cap ? P(snow(ax, ay), IVORY, c.land) : '');
    const nearR = ridge([[[-10, 199], [90, 194], [190, 198], [304, 191]], [[-10, 192], [100, 198], [210, 194], [304, 200]], [[-10, 198], [70, 200], [170, 193], [304, 197]]][(v >> 2) % 3]);
    const tx = [38, 214, 250][fg % 3];
    return {
      far,
      near: fill(nearR, g),
      deco: P(`M30 ${H - 34}q10 -6 20 0M204 ${H - 22}q10 -6 20 0M118 ${H - 12}q10 -6 20 0`, 'none', tone === JADE ? IVORY : tone) + P(tuft(tx, nearR.at(tx) + 1), 'none', c.land),
      at: nearR.at,
      farAt: (x) => Math.min(...sets.map(([ax, ay, hw]) => (Math.abs(x - ax) < hw ? ay + (Math.abs(x - ax) / hw) * (214 - ay) : 999))),
      dry: () => true,
      tags: ['mountain'],
    };
  }
  // hill: four silhouettes; the taller ones keep a second hill behind them
  const k = v % 4;
  const nearPts = [
    [[-10, 208], [60, 193], [150, 187], [240, 194], [304, 206]],
    [[-10, 214], [70, 209], [160, 196], [240, 183], [304, 178]],
    mirrorPts([[-10, 214], [70, 209], [160, 196], [240, 183], [304, 178]]),
    [[-10, 198], [50, 188], [112, 199], [182, 203], [250, 192], [304, 188]],
  ][k];
  const farPts = [null, [[-10, 190], [50, 178], [120, 188], [196, 210]], mirrorPts([[-10, 190], [50, 178], [120, 188], [196, 210]]), [[78, 208], [150, 174], [216, 170], [304, 194]]][k];
  const nearR = ridge(nearPts);
  let far = '';
  let farAt = () => 999;
  if (farPts) {
    const fr2 = ridge(farPts);
    far = P(`${fr2.d}V${H}H${farPts[0][0]}Z`, c.far, c.land);
    farAt = (x) => (x >= farPts[0][0] && x <= farPts[farPts.length - 1][0] ? fr2.at(x) : 999);
  }
  let deco = '';
  const tags = ['hill'];
  const mode = plain ? fg % 2 : fg % 4;
  if (mode === 0) {
    const xs = [[40, 226], [70, 250], [28, 196], [222, 262]][k];
    deco = P(xs.map((x) => tuft(x, nearR.at(x) + 1)).join(''), 'none', c.land) + P(`M110 ${H - 16}q10 -6 20 0M196 ${H - 28}q10 -6 20 0`, 'none', tone === JADE ? IVORY : tone);
  } else if (mode === 1) deco = P(`M36 ${H - 36}q10 -6 20 0M208 ${H - 22}q10 -6 20 0M120 ${H - 12}q10 -6 20 0`, 'none', tone === JADE ? IVORY : tone);
  else if (mode === 2) {
    // one tuft of grass near the viewer (round 3: no stones by the way; the ground stays quiet)
    const sx = k === 1 ? 52 : 232;
    deco = P(tuft(sx, nearR.at(sx) + 28), 'none', tone === JADE ? IVORY : tone) + P(`M130 ${H - 14}q10 -6 20 0`, 'none', tone === JADE ? IVORY : tone);
  } else {
    // a path that winds up to the crest
    const px = k === 2 ? 196 : 92;
    const py = nearR.at(px) + 0.5;
    deco = P(`M${px - 5} ${py}C${px - 12} ${py + 20} ${px + 26} ${py + 30} ${px + 14} ${H + 6}H${px + 62}C${px + 66} ${py + 34} ${px + 4} ${py + 22} ${px + 5} ${py}Z`, c.mid, c.land);
    tags.push('path');
  }
  return { far, near: fill(nearR, g), deco, at: nearR.at, farAt, dry: () => true, tags };
}

// ---------- the scene ----------
const HANG = ['lantern'];
const BRANCH = ['bird', 'leaf'];
const ON_SILL = ['teacup', 'cat', 'key', 'compass', 'mirror'];
// companions: what can be set down on the ground, what needs a sill or a table, what belongs in the sky
const GROUND_COMPS = ['stone', 'sprout', 'bird', 'cat', 'shoes', 'chair', 'umbrella', 'lantern'];
const TABLE_COMPS = ['teacup', 'mirror', 'compass', 'key'];
const COMP_SCALE = { stone: 0.36, sprout: 0.4, bird: 0.38, cat: 0.4, shoes: 0.36, chair: 0.4, umbrella: 0.38, lantern: 0.38, teacup: 0.42, mirror: 0.38, compass: 0.36, key: 0.38 };
const COMP_FALL = ['stone', 'sprout', 'bird', 'leaf'];
// The composition budget (round 3): one hero, one thing that holds it, and at most one small
// accent. The accent is the sun or the moon, or the companion (a small motif or Mumu), never
// both. At night the moon stays unless the hero is itself a warm light.
const WARM_HEROES = ['moon', 'lantern', 'window', 'door'];
// by day these are drawn in the sun (their daytime names say so), so the sun is their accent
const SUNNY = ['sprout', 'stairs', 'cat'];
// a daytime window is one of seven rooms
export const ROOMS = ['casement', 'cup', 'plant', 'shadow', 'desk', 'seat', 'sunbeam'];
const ROOM_TAGS = { casement: ['open'], cup: ['open', 'cup'], plant: ['open', 'plant'], shadow: ['shadow'], desk: ['table'], seat: ['seat'], sunbeam: ['sunbeam'] };
// where each motif's ink is inside its 120 box (for the layout the tests measure)
const EXT = {
  moon: [14, 14, 106, 104], boat: [18, 22, 102, 106], key: [2, 62, 108, 100], bird: [6, 30, 108, 104], lantern: [30, 0, 90, 117], lanternStand: [30, 16, 90, 96],
  sprout: [22, 22, 98, 112], bridge: [2, 54, 118, 104], teacup: [27, 22, 93, 110], kite: [36, 8, 100, 110], umbrella: [14, 14, 112, 96], mountain: [0, 20, 122, 112],
  river: [14, -6, 112, 132], cat: [30, 36, 106, 112], stone: [18, 46, 102, 112], leaf: [12, 18, 104, 112], compass: [18, 8, 102, 104], chair: [32, 22, 88, 112], shoes: [10, 74, 108, 112], mirror: [22, 12, 98, 112],
};

// What is drawn for a spec, settled before a line is drawn. Returns the resolved layers (the
// horizon and the companion may have had to change so that everything stands on something and
// the picture keeps its budget), the surfaces, and `tags`: every element that is in the
// picture, for the card's name (js/oracle/card.js picks only a name whose nouns are all drawn;
// tests/oracle.test.mjs checks).
//   spec: { time, horizon, hero, comp ('mumu', a motif or null), v (any whole number: which
//           silhouettes), accent (0 to 3), sunSide (0 or 1), low (bool), frame (optional) }
//   acc:  what the one accent is: 'sun', 'moon', 'comp' (the companion), 'own' (a cup or a
//         plant that belongs to the window) or null
export function compose(spec) {
  const time = TIMES.includes(spec.time) ? spec.time : 'day';
  const night = time === 'night';
  const pal = PALETTE[time];
  const c = { ...pal, time, o: night ? BUTTER : INK, k: night ? BUTTER : INK, s: night ? HILL : INK, land: night ? HILL : INK, d: INK };
  const hero = MOTIFS[spec.hero] ? spec.hero : 'sprout';
  const v = Math.abs(spec.v | 0);
  let horizon = HORIZONS.includes(spec.horizon) ? spec.horizon : 'hill';
  let stage = 'ground';
  if (hero === 'moon') stage = 'sky';
  else if (hero === 'boat') {
    stage = 'water';
    if (horizon !== 'water' && horizon !== 'arch') horizon = 'water';
  } else if (hero === 'window') stage = night ? 'facade' : 'room';
  // a lantern hangs from a house's eave or a leafy branch; seen through an arch it is set down on the sill
  else if (HANG.includes(hero)) stage = horizon === 'arch' ? 'sill' : 'hang';
  else if (BRANCH.includes(hero)) stage = 'branch';
  else if (hero === 'bridge') stage = 'bridge';
  else if (hero === 'kite') {
    // a kite flies in open sky only
    stage = 'kite';
    if (horizon === 'arch') horizon = 'hill';
  } else if (hero === 'river') {
    stage = 'river';
    if (horizon === 'water' || horizon === 'terrace') horizon = 'hill';
  } else if (hero === 'cat') stage = horizon !== 'arch' && v % 3 === 0 ? 'step' : 'sill';
  else if (ON_SILL.includes(hero)) stage = 'sill';
  else if (hero === 'umbrella') {
    // rain and a leaning umbrella want a low horizon behind them
    stage = 'lean';
    if (horizon === 'peaks') horizon = 'hill';
  }
  else if (hero === 'door') stage = 'house';
  else if (hero === 'stairs') stage = 'stairs';
  else if (hero === 'mountain') {
    // one mountain in a picture: it stands on low hills, not among other peaks
    stage = 'embed';
    if (horizon === 'peaks') horizon = 'hill';
  }
  const arch = horizon === 'arch' && stage !== 'room' && stage !== 'facade';
  const walled = arch || stage === 'room';
  // the land seen through an arch or a window
  const kind = horizon !== 'arch' ? horizon : stage === 'water' || (['sky', 'sill', 'hang', 'branch'].includes(stage) && (v >> 1) % 3 === 0) ? 'water' : 'hill';
  const via = stage !== 'hang' ? null : v % 2 ? 'eave' : 'branch';
  const eave = via === 'eave' || (!walled && ['sill', 'lean', 'step'].includes(stage) && (v >> 2) % 3 === 1);
  const flip = (eave || via === 'branch' || stage === 'branch' || stage === 'stairs') && (v >> 3) % 2 === 1;
  const need = kind === 'water' && ['ground', 'lean', 'house', 'stairs', 'step', 'kite'].includes(stage);

  // the companion: it stays only where it can stand, sit or fly
  let comp = spec.comp === 'mumu' ? 'mumu' : MOTIFS[spec.comp] && !MOTIFS[spec.comp].scene ? spec.comp : spec.comp ? '?' : null;
  if (comp === hero) comp = null;
  const table = stage === 'sill' || arch;
  const afloat = kind === 'water' && !need && stage !== 'bridge' && stage !== 'facade';
  const fits = (m) =>
    m === 'mumu' || (GROUND_COMPS.includes(m) && !(m === 'bird' && stage === 'branch')) || (TABLE_COMPS.includes(m) && table) || m === 'moon' || (m === 'leaf' && stage !== 'branch') || (m === 'kite' && !walled && stage !== 'facade' && stage !== 'kite' && !eave && stage !== 'lean') || (m === 'boat' && afloat && hero !== 'boat');
  if (comp && !fits(comp)) comp = COMP_FALL.map((_, i) => COMP_FALL[(i + v) % COMP_FALL.length]).find((m) => m !== hero && fits(m)) || null;

  // which room a daytime window is
  let room = null;
  if (stage === 'room') {
    room = ROOMS[v % ROOMS.length];
    // a long shadow belongs to the afternoon; at dawn and dusk the light lies on the sill
    if (room === 'shadow' && time !== 'day') room = 'sunbeam';
  }
  // the budget: one accent
  let acc;
  if (stage === 'room') {
    if (room === 'cup' || room === 'plant') {
      comp = null;
      acc = 'own';
    } else if (comp === 'mumu') acc = 'comp';
    else {
      comp = null;
      acc = 'sun';
    }
  } else if (hero === 'moon') acc = comp ? 'comp' : null;
  else if (night) {
    // a night picture keeps a warm light: the moon, unless the hero is itself one
    if (comp && WARM_HEROES.includes(hero)) acc = 'comp';
    else {
      comp = null;
      acc = 'moon';
    }
  } else if (comp && !(time === 'day' && SUNNY.includes(hero))) acc = 'comp';
  else {
    comp = null;
    acc = 'sun';
  }

  const compWhere = !comp ? null : ['moon', 'leaf', 'kite'].includes(comp) ? 'sky' : comp === 'boat' ? 'water' : stage === 'sill' || stage === 'room' || (arch && TABLE_COMPS.includes(comp)) ? 'table' : 'ground';
  // which side the companion takes: away from the stairs and from the kite's string
  let side = stage === 'stairs' ? (flip ? 'right' : 'left') : stage === 'kite' && comp !== 'mumu' ? 'left' : stage === 'branch' && flip ? 'left' : 'right';
  if (stage === 'facade') side = 'right';
  // where the cup is taken: a sill at dawn and dusk, a garden table in the afternoon, a small
  // round table before bed; under an eave it is the sill again
  const tea = hero === 'teacup' && stage === 'sill' && !arch ? (eave ? 'eave' : { dawn: 'sillLeft', day: 'garden', dusk: 'sillRight', night: 'side' }[time]) : null;
  if (tea === 'sillRight' || tea === 'garden') side = 'left';
  const small = kind === 'water' && !need && compWhere === 'ground' && stage !== 'bridge' && stage !== 'facade' ? side : false;
  const lift = stage === 'room' ? 40 : stage === 'sill' && !arch ? 16 : arch ? 12 : 0;
  const lnd = stage === 'facade' ? null : land(kind, v, c, { need, small, plain: ['bridge', 'river', 'house', 'stairs', 'embed', 'step', 'kite'].includes(stage) || walled || stage === 'sill', fg: v >> 4 });
  const G = (x) => (lnd ? lnd.at(x) - lift : 236);
  const mist = time === 'dawn' && (hero === 'boat' || hero === 'bridge');

  const tags = new Set([time, hero]);
  if (night) tags.add('stars');
  if (acc === 'sun') tags.add('sun');
  if (acc === 'moon' || hero === 'moon' || comp === 'moon') tags.add('moon');
  if (comp) tags.add(comp);
  if (lnd) lnd.tags.forEach((t) => tags.add(t));
  if (arch || stage === 'room' || stage === 'facade') ['window', 'sill', 'wall'].forEach((t) => tags.add(t));
  if (room) ['glass', ...ROOM_TAGS[room]].forEach((t) => tags.add(t));
  if (stage === 'room' || stage === 'facade' || stage === 'house' || eave) tags.add('home');
  if (stage === 'facade' || stage === 'house' || eave) ['roof', 'eave'].forEach((t) => tags.add(t));
  if (stage === 'facade' || (stage === 'house' && night) || hero === 'lantern' || comp === 'lantern') tags.add('lit');
  if (stage === 'branch' || via === 'branch') tags.add('branch');
  if (stage === 'bridge' || stage === 'river') ['river', 'water'].forEach((t) => tags.add(t));
  if (stage === 'sill') ['sill', 'table'].forEach((t) => tags.add(t));
  if (stage === 'step' || stage === 'stairs') ['steps', 'stone'].forEach((t) => tags.add(t));
  if (stage === 'lean') tags.add('rain');
  if (stage === 'house') ['door', 'path'].forEach((t) => tags.add(t));
  if (stage === 'kite') tags.add('string');
  if (stage === 'embed' || comp === 'mountain') tags.add('mountain');
  if (mist) tags.add('mist');
  if (hero === 'bird' && night) tags.add('asleep');
  return { time, night, c, hero, comp, acc, compWhere, side, horizon, kind, v, stage, via, eave, flip, arch, walled, room, tea, need, lift, lnd, G, mist, tags: [...tags], frame: spec.frame && FRAMES.includes(spec.frame) && !(night && spec.frame === 'scallop') ? spec.frame : frameOf(time), accent: Math.abs(spec.accent | 0) % 4 };
}

// what is built, mirrored by `flip` (the points themselves move; no transform)
const eaveSvg = (c, X, dy = 0) =>
  P(`M${X(-6)} ${25 + dy}C${X(40)} ${31 + dy} ${X(80)} ${44 + dy} ${X(112)} ${60 + dy}`, 'none', c.s) +
  P(`M${X(-6)} ${-2 + dy}C${X(46)} ${6 + dy} ${X(96)} ${22 + dy} ${X(139)} ${48 + dy}L${X(153)} ${38 + dy}L${X(156)} ${45 + dy}L${X(144)} ${63 + dy}C${X(103)} ${40 + dy} ${X(48)} ${22 + dy} ${X(-6)} ${14 + dy}Z`, JADE, c.s) +
  P(`M${X(22)} ${3 + dy}L${X(20)} ${16 + dy}M${X(52)} ${10 + dy}L${X(49)} ${23 + dy}M${X(82)} ${20 + dy}L${X(78)} ${33 + dy}M${X(112)} ${33 + dy}L${X(107)} ${46 + dy}`, 'none', HILL);
const branchSvg = (c, X, by) =>
  P(`M${X(92)} ${by + 4}C${X(100)} ${by - 10} ${X(110)} ${by - 18} ${X(124)} ${by - 22}`, 'none', c.s) +
  P(`M${X(-6)} ${by + 26}C${X(40)} ${by + 12} ${X(96)} ${by + 2} ${X(150)} ${by + 4}C${X(182)} ${by + 5} ${X(204)} ${by - 2} ${X(232)} ${by - 10}L${X(233)} ${by - 6}C${X(206)} ${by + 3} ${X(184)} ${by + 9} ${X(150)} ${by + 9}C${X(98)} ${by + 8} ${X(44)} ${by + 21} ${X(-6)} ${by + 37}Z`, JADE, c.s) +
  P(`M${X(124)} ${by - 22}C${X(126)} ${by - 34} ${X(136)} ${by - 40} ${X(148)} ${by - 40}C${X(148)} ${by - 28} ${X(138)} ${by - 20} ${X(124)} ${by - 22}Z`, HILL, c.s) +
  P(`M${X(232)} ${by - 9}C${X(238)} ${by - 19} ${X(248)} ${by - 22} ${X(258)} ${by - 19}C${X(255)} ${by - 9} ${X(245)} ${by - 4} ${X(232)} ${by - 9}Z`, HILL, c.s) +
  P(`M${X(58)} ${by + 17}C${X(56)} ${by + 27} ${X(48)} ${by + 33} ${X(38)} ${by + 33}C${X(38)} ${by + 23} ${X(46)} ${by + 16} ${X(58)} ${by + 17}Z`, HILL, c.s) +
  `<circle cx="${X(192)}" cy="${by}" r="3.4" fill="${BLOSSOM}" stroke="${c.s}"/>`;
const mirrored = (svg) => `<g transform="translate(${W} 0) scale(-1 1)">${svg}</g>`;
const group = (svg) => `<g fill="none" stroke-width="${SW}" stroke-linecap="round" stroke-linejoin="round">${svg}</g>`;

function celestial(L, at, r, stars, disc) {
  const { c } = L;
  const [x, y] = at;
  if (!L.night) return disc ? `<circle cx="${n(x)}" cy="${n(y)}" r="${r}" fill="${c.sun}" stroke="${c.land}"/>` : '';
  let out = '';
  // the first star is always the warm one
  stars.slice(0, 4).forEach(([sx, sy], i) => (out += star(sx, sy, [5.5, 4.5, 4.5, 3.5][i], [MARIGOLD, IVORY, IVORY, BUTTER][i], 'none')));
  // one moon in a picture: when the moon is the motif, the sky keeps only its stars
  if (disc) {
    const k = r / 16;
    out += P(`M${n(x + 5 * k)} ${n(y - 17 * k)}A${n(18 * k)} ${n(18 * k)} 0 1 0 ${n(x + 18 * k)} ${n(y + 6 * k)}A${n(14 * k)} ${n(14 * k)} 0 1 1 ${n(x + 5 * k)} ${n(y - 17 * k)}Z`, BUTTER, 'none');
  }
  return out;
}

// The small mark in the header for the time of day.
function timeGlyph(time, x, y, color) {
  const a = `fill="none" stroke="${color}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"`;
  if (time === 'night') return `<path ${a} d="M${x + 9} ${y + 1.5}A6 6 0 1 0 ${x + 12.5} ${y + 10.5}A4.8 4.8 0 1 1 ${x + 9} ${y + 1.5}Z"/>`;
  if (time === 'day') return `<g ${a}><circle cx="${x + 7}" cy="${y + 7}" r="3"/><path d="M${x + 7} ${y}v1.6M${x + 7} ${y + 12.4}v1.6M${x} ${y + 7}h1.6M${x + 12.4} ${y + 7}h1.6M${x + 2.1} ${y + 2.1}l1.1 1.1M${x + 10.8} ${y + 10.8}l1.1 1.1M${x + 2.1} ${y + 11.9}l1.1-1.1M${x + 10.8} ${y + 3.2}l1.1-1.1"/></g>`;
  // dawn: a half sun over a line with rays; dusk: a half sun under one short ray
  const rays = time === 'dawn' ? `M${x + 7} ${y + 1}v1.8M${x + 1.6} ${y + 4.4}l1.3 1.2M${x + 12.4} ${y + 4.4}l-1.3 1.2` : `M${x + 3} ${y + 13.5}h8`;
  return `<g ${a}><path d="M${x + 3} ${y + 10.5}a4 4 0 0 1 8 0M${x} ${y + 10.5}h14${rays}"/></g>`;
}

// ---------- the art plate ----------
// Returns the picture alone, in the plate's own 294 by 292 box (the header strip is its top 28),
// and its layout: a box for the hero, for what holds it and for the accent, the warm lights
// of a night picture, and how much of the plate is left quiet.
let uid = 0;
function plate(spec) {
  const L = compose(spec);
  const { c, hero, stage, v, flip, lnd, G, lift, arch, room } = L;
  const X = flip ? (x) => W - x : (x) => x;
  const near = (p, q, r) => Math.abs(p[0] - q[0]) < r && Math.abs(p[1] - q[1]) < r;
  const lifted = (svg) => (lift ? `<g transform="translate(0 ${-lift})">${svg}</g>` : svg);
  const wide = (stage === 'bridge' || stage === 'house') && !arch;
  const compX = L.side === 'left' ? (arch ? 82 : wide ? 40 : 54) : arch ? 214 : wide ? 254 : 240;
  // the layout: role is 'hero', 'anchor' or 'accent'; free: it stands clear of the frame
  // (land, branches, eaves, sills and stairs run off the plate; they are not free)
  const boxes = [];
  const warm = [];
  const add = (role, x0, y0, x1, y1, free = true) => boxes.push({ role, x0: n(Math.min(x0, x1)), y0: n(y0), x1: n(Math.max(x0, x1)), y1: n(y1), free });
  const put = (role, name, cc, at, mir = false) => {
    const e = EXT[name === 'lantern' && cc.stand ? 'lanternStand' : name] || [0, 0, 120, 120];
    const a = at.x + e[0] * at.scale;
    const b = at.x + e[2] * at.scale;
    add(role, mir ? W - a : a, at.y + e[1] * at.scale, mir ? W - b : b, at.y + e[3] * at.scale);
    const svg = motif(name, cc, at);
    return mir ? mirrored(svg) : svg;
  };
  const set = (role, name, cc, cx, base, scale, mir = false) => put(role, name, cc, { x: cx - 60 * scale, y: base - (MOTIFS[name].base || 112) * scale, scale }, mir);
  const eaveAt = (shift = 0) => {
    const Xe = (x) => X(x - shift);
    add('anchor', Xe(-6), -2, Xe(70), 34, false);
    add('anchor', Xe(70), 12, Xe(156), 63, false);
    return group(eaveSvg(c, Xe));
  };
  const branchAt = (by) => {
    add('anchor', X(-6), by + 6, X(96), by + 37, false);
    add('anchor', X(96), by - 12, X(234), by + 10, false);
    add('anchor', X(122), by - 40, X(150), by - 20, false);
    add('anchor', X(232), by - 22, X(258), by - 4, false);
    return group(branchSvg(c, X, by));
  };

  // --- the sun or the moon, and the stars ---
  const disc = L.acc === 'sun' || L.acc === 'moon';
  // which side of the sky is taken
  const taken = L.eave ? (flip ? 'R' : 'L') : stage === 'kite' ? 'R' : null;
  let sside = stage === 'stairs' ? (flip ? 'L' : 'R') : taken ? (taken === 'L' ? 'R' : 'L') : spec.sunSide ? 'R' : 'L';
  if (stage === 'branch' || L.via === 'branch') sside = flip ? 'L' : 'R';
  if (L.tea === 'sillLeft' || L.tea === 'side') sside = 'R';
  if (L.tea === 'sillRight' || L.tea === 'garden') sside = 'L';
  const openLand = L.kind === 'water' ? v % 3 !== 1 && !L.need : L.kind === 'hill' && v % 4 === 0;
  const lowOk = disc && !L.walled && !L.night && (L.time === 'dawn' || L.time === 'dusk') && ((spec.low && stage !== 'sill' && stage !== 'stairs' && stage !== 'lean' && stage !== 'bridge') || L.tea === 'sillLeft' || L.tea === 'sillRight') && openLand;
  let sunAt = sside === 'R' ? [240, 50] : [54, 50];
  let sunR = 16;
  if (lowOk) sunAt = sside === 'R' ? [238, G(238) + 3] : [56, G(56) + 3];
  if (arch) {
    sunAt = sside === 'R' ? [198, 78] : [96, 78];
    sunR = 13;
  }
  if (stage === 'room') {
    sunAt = sside === 'R' ? [178, 84] : [116, 84];
    sunR = 12;
  }
  if (stage === 'facade') {
    sunAt = [236, 28];
    sunR = 13;
  }
  if (stage === 'stairs' && !arch) sunAt = [flip ? 50 : 244, 48];
  // under a leafy branch the sun sits lower, clear of the leaf at the branch's tip
  if (L.via === 'branch' && !arch) sunAt = [flip ? 48 : 246, 108];
  // where a small thing in the sky goes
  const floatAt = arch ? (sside === 'R' ? [98, 100] : [196, 100]) : stage === 'facade' ? [66, 30] : sside === 'R' ? [58, 62] : [236, 62];
  const busy = [];
  if (stage === 'sky') busy.push([84, 30, 210, 160]);
  if (stage === 'hang') busy.push([108, 50, 186, 176]);
  if (stage === 'kite') busy.push([106, 0, 240, 210]);
  if (stage === 'house') busy.push([68, 76, 226, 200]);
  if (stage === 'embed') busy.push([70, 76, 228, 200]);
  if (stage === 'sill' || stage === 'step') busy.push([84, 100, 210, 220]);
  if (stage === 'stairs') busy.push(flip ? [0, 96, 100, 210] : [194, 96, 294, 210]);
  if (stage === 'branch') busy.push([0, 60, 294, 170]);
  if (stage === 'bridge') busy.push([50, 110, 244, 210]);
  if (L.eave) busy.push(flip ? [130, -10, 300, 74] : [-10, -10, 164, 74]);
  if (L.via === 'branch') busy.push([0, 20, 294, 110]);
  if (L.compWhere === 'sky') busy.push([floatAt[0] - 30, floatAt[1] - 30, floatAt[0] + 30, floatAt[1] + 30]);
  const inBusy = (p) => busy.some(([a, b, d, e]) => p[0] > a - 6 && p[0] < d + 6 && p[1] > b - 6 && p[1] < e + 6);
  const starSpots = arch
    ? [[120, 46], [176, 42], [72, 116], [226, 112], [147, 64], [62, 150], [232, 150], [147, 34]]
    : stage === 'facade'
      ? [[44, 24], [112, 38], [170, 16], [268, 46], [200, 44], [20, 46]]
      : [[112, 34], [190, 26], [28, 112], [266, 104], [150, 16], [264, 30], [26, 58], [214, 76], [70, 20], [248, 150], [36, 150], [100, 80]];
  const stars = starSpots.filter((s) => !(disc && near(s, sunAt, 34)) && !inBusy(s) && s[1] < G(s[0]) - 14);
  let art = celestial(L, sunAt, sunR, stars, disc && stage !== 'room');
  if (disc && stage !== 'room') add('accent', sunAt[0] - sunR, sunAt[1] - sunR, sunAt[0] + sunR, Math.min(sunAt[1] + sunR, lowOk ? G(sunAt[0]) : 999));
  if (L.night && stars.length) warm.push('star');
  if (L.acc === 'moon' || hero === 'moon' || L.comp === 'moon') warm.push('moon');

  // --- the land, with what stands in it ---
  const span = (xs) => Math.max(...xs.map((x) => G(x)));
  let behind = '';
  let front = '';
  if (stage === 'embed') behind = set('hero', 'mountain', c, 147, span([78, 147, 216]) + 2, 1.12);
  else if (stage === 'house') {
    const B = n(span([87, 147, 207]) + 1.5);
    add('hero', 71, B - 108, 223, B + 2);
    if (L.night) warm.push('lit');
    behind = group(
      P(`M87 ${B - 60}H207V${B + 2}H87Z`, IVORY, c.o) +
        P(`M71 ${B - 58}L147 ${B - 108}L223 ${B - 58}Z`, JADE, c.s) +
        P(`M96 ${B - 74}h12M186 ${B - 74}h12M121 ${B - 90}h10M163 ${B - 90}h10`, 'none', HILL) +
        `<circle cx="147" cy="${B - 76}" r="7.5" fill="${L.night ? MARIGOLD : c.pane}" stroke="${c.d}"/>` +
        P(`M147 ${n(B - 83.5)}v15M${n(139.5)} ${B - 76}h15`, 'none', c.d) +
        // a small square window, and the door standing ajar with the light behind it
        P(`M97 ${B - 44}h18v18h-18z`, L.night ? BUTTER : c.pane, c.d) +
        P(`M106 ${B - 44}v18M97 ${B - 35}h18`, 'none', c.d) +
        P(`M127 ${B}V${B - 34}A20 20 0 0 1 167 ${B - 34}V${B}Z`, L.night ? MARIGOLD : L.time === 'dusk' ? BLOSSOM : BUTTER, c.d) +
        P(`M127 ${B}V${B - 34}A20 20 0 0 1 147 ${B - 54}L155 ${B - 48}V${B}Z`, JADE, c.d) +
        `<circle cx="149" cy="${B - 24}" r="2.6" fill="${MARIGOLD}" stroke="${c.d}"/>` +
        P(`M177 ${B - 38}h16v12h-16z`, L.night ? BUTTER : c.pane, c.d) +
        P(`M185 ${B - 38}v12`, 'none', c.d)
    );
    const gy = n(G(147) + 0.5);
    front = group(P(`M131 ${gy}C128 ${gy + 22} 100 ${gy + 34} 88 ${H + 6}H164C162 ${gy + 38} 164 ${gy + 20} 163 ${gy}Z`, c.mid, c.land));
  } else if (stage === 'stairs') {
    const B = n(span([108, 200, 290].map(X)) + 2);
    // a flight that climbs out of the frame: five treads and a landing that runs on past the
    // edge; no rail, no post and nothing set on it
    let d = `M106 ${B}`;
    let nose = '';
    for (let i = 1; i <= 5; i++) {
      d += `V${B - 16 * i}H${106 + 23 * i}`;
      nose += `M${106 + 23 * (i - 1)} ${B - 16 * i + 5}h23`;
    }
    nose += `M${106 + 23 * 5} ${B - 75}H${W + 10}`;
    const flight = group(P(`${d}H${W + 10}V${B + 4}Z`, IVORY, c.o) + P(nose, 'none', c.d, ' stroke-width="1"'));
    for (let i = 1; i <= 5; i++) add('hero', X(106 + 23 * (i - 1)), B - 16 * i, X(W + 10), B - 16 * (i - 1) + (i === 1 ? 4 : 0), false);
    behind = flip ? mirrored(flight) : flight;
  }
  if (lnd) art += lifted(group(lnd.far)) + behind + lifted(group(lnd.near + lnd.deco)) + front;
  if (L.mist) art += `<rect x="16" y="${n(G(40) - 17)}" width="58" height="7" rx="3.5" fill="${IVORY}"/><rect x="222" y="${n(G(250) - 24)}" width="56" height="7" rx="3.5" fill="${IVORY}"/><rect x="34" y="${n(G(60) - 30)}" width="34" height="6" rx="3" fill="${IVORY}"/>`;

  // --- the hero, on what holds it ---
  let hx = 147;
  let top = '';
  let cord = null; // the kite's string: where it starts and where it is held
  let floor = null; // the y below which the plate is a sill, a table or a floor
  const sillY = arch ? 218 : 206;
  if (stage === 'sky') art += put('hero', 'moon', c, arch ? { x: 147 - 51, y: 56, scale: 0.85 } : { x: 147 - 59, y: 34, scale: 0.98 });
  else if (stage === 'water') art += set('hero', 'boat', c, 147, G(147) + 5, arch ? 0.86 : 1) + group(P(`M${n(100)} ${n(G(147) + 12)}h20M${n(172)} ${n(G(147) + 12)}h26`, 'none', c.ground === JADE ? HILL : IVORY));
  else if (stage === 'hang') {
    // from the tip of a house's eave, or from a leafy branch that enters at the frame's edge;
    // the cord is short and the lantern is plainly a lantern
    let y0 = 70;
    if (L.via === 'eave') art += eaveAt() + group(P('M147 58V70', 'none', c.s));
    else {
      const by = 52 + (v % 3) * 4;
      y0 = by + 16;
      art += branchAt(by) + group(P(`M${X(150)} ${by + 9}V${y0}`, 'none', c.s));
      hx = X(150);
    }
    art += put('hero', hero, c, { x: hx - 60 * 0.72, y: y0, scale: 0.72 });
    warm.push('lit');
  } else if (stage === 'branch') {
    const by = 124 + (v % 3) * 8 - (arch ? 4 : 0);
    art += branchAt(by);
    art += hero === 'bird' ? set('hero', 'bird', c, 150, by + 4.5, 0.58, flip) : put('hero', 'leaf', c, { x: 150 - 12 * 0.7, y: by + 5 - 112 * 0.7, scale: 0.7 }, flip);
  } else if (stage === 'bridge') {
    let by;
    if (L.kind === 'water') {
      const wy = lnd.wy - lift;
      by = wy + 4;
      art += group(P(`M-10 ${wy - 8}C24 ${wy - 15} 68 ${wy - 11} 94 ${wy + 4}C72 ${wy + 13} 30 ${wy + 17} -10 ${wy + 19}Z`, c.far, c.land) + P(`M304 ${wy - 8}C270 ${wy - 15} 226 ${wy - 11} 200 ${wy + 4}C222 ${wy + 13} 264 ${wy + 17} 304 ${wy + 19}Z`, c.far, c.land) + P(`M120 ${wy + 26}h54M106 ${wy + 40}h30`, 'none', c.ground === JADE ? HILL : IVORY));
    } else {
      // a river comes down from the horizon and passes under the bridge
      const y0 = n(Math.max(G(133), G(161)) + 0.5);
      by = y0 + 24;
      art += group(P(`M135 ${y0}C130 ${y0 + 20} 90 ${y0 + 34} 64 ${H + 6}H230C204 ${y0 + 34} 164 ${y0 + 20} 159 ${y0}Z`, c.water, c.land) + P(`M132 ${y0 + 42}h30M120 ${y0 + 56}h54M150 ${y0 + 12}h8`, 'none', L.night ? HILL : INK));
    }
    art += set('hero', 'bridge', c, 147, by, 1.14);
  } else if (stage === 'kite') {
    // the kite is the picture: large and near, on a short string that Mumu holds, or that is
    // tied to a small spool lying in the grass near the viewer
    const k = { x: 76, y: 8, scale: 1.3 };
    const tip = [k.x + 54 * k.scale, k.y + 84 * k.scale];
    if (L.comp === 'mumu') {
      const hand = [192, n(G(214) - 13)];
      art += group(P(`M${n(tip[0])} ${n(tip[1])}Q${n(tip[0] + 34)} ${n(hand[1] - 4)} ${hand[0]} ${hand[1]}`, 'none', c.k));
      cord = { from: tip, to: hand, held: 'mumu' };
    } else {
      const sx = 214;
      const sy = n(Math.min(G(sx) + 20, H - 26));
      art += group(P(`M${n(tip[0])} ${n(tip[1])}Q${n(tip[0] + 40)} ${n(sy - 14)} ${sx} ${n(sy - 5)}`, 'none', c.k));
      cord = { from: tip, to: [sx, sy - 5], held: 'spool' };
      art += group(P(`M${sx - 9} ${n(sy - 9)}h18v12h-18z`, IVORY, c.o) + P(`M${sx - 9} ${n(sy - 3)}h18M${sx - 13} ${n(sy - 9)}v12M${sx + 13} ${n(sy - 9)}v12`, 'none', c.o));
      add('hero', sx - 13, sy - 9, sx + 13, sy + 3);
    }
    art += put('hero', 'kite', c, k);
  } else if (stage === 'river') {
    add('hero', 147 - 46, G(147) - 56, 147 + 52, H + 6, false);
    art += motif('river', c, { x: 147 - 60 * 1.05, y: G(147) - 50 * 1.05 + 1, scale: 1.05 });
  } else if (stage === 'lean') {
    if (L.eave) art += eaveAt(26);
    const rain = [[196, 22], [236, 44], [172, 62], [262, 86], [214, 100], [60, 96], [30, 128], [250, 140], [100, 60], [128, 26]].filter((p) => !(disc && near(p, sunAt, 28)) && !inBusy(p) && p[1] < G(p[0]) - 20);
    art += group(P(rain.map(([x, y]) => `M${x} ${y}l-4 10`).join(''), 'none', c.k));
    art += set('hero', 'umbrella', c, 150, G(147) + 1, 1);
  } else if (stage === 'step') {
    if (L.eave) art += eaveAt(26);
    const B = n(span([92, 147, 202]) + 1);
    add('anchor', 88, B - 20, 206, B + 2);
    art += group(P(`M88 ${B - 10}H206V${B + 2}H88Z`, IVORY, c.o) + P(`M104 ${B - 20}H190V${B - 10}H104Z`, IVORY, c.o) + P(`M98 ${B - 4}h14M180 ${B - 4}h16`, 'none', c.d));
    art += set('hero', hero, c, 147, B - 20, 0.78);
  } else if (stage === 'ground') art += set('hero', hero, c, 147, G(147) + 1, hero === 'sprout' ? 0.88 : 0.92);

  // --- the companion ---
  let compSvg = '';
  const compRole = 'accent';
  // beside a garden table the companion stands on the grass
  const offTable = L.tea === 'garden' || L.tea === 'side';
  if (L.comp === 'lantern') warm.push('lit');
  if (L.comp === 'mumu' && stage !== 'room') {
    const onArch = arch && L.compWhere === 'table';
    const mx = onArch ? (L.side === 'left' ? 78 : 218) : stage === 'facade' ? 250 : stage === 'kite' ? 214 : compX;
    const base = L.compWhere === 'table' && !offTable ? sillY : G(mx);
    const mw = onArch ? 46 : stage === 'facade' ? 44 : 50;
    compSvg = mumu(mx, base + 2, mw, onArch ? { ...c, o: INK } : c);
    add(compRole, mx - mw / 2, base - mw * 0.72, mx + mw / 2, base + 2);
  } else if (L.compWhere === 'sky') {
    const s = arch ? 0.28 : 0.34;
    if (L.comp === 'kite') {
      const fx = floatAt[0];
      const gx2 = fx < 147 ? 30 : 264;
      compSvg = group(P(`M${n(fx - 2)} ${n(floatAt[1] - 4)}Q${n((fx + gx2) / 2 + (fx < 147 ? 10 : -10))} ${n(G(gx2) - 40)} ${gx2} ${n(G(gx2))}`, 'none', c.k)) + put(compRole, 'kite', c, { x: fx - 68 * s, y: floatAt[1] - 46 * s, scale: s });
    } else compSvg = put(compRole, L.comp, c, { x: floatAt[0] - 60 * s, y: floatAt[1] - 60 * s, scale: s });
  } else if (L.compWhere === 'water') compSvg = set(compRole, 'boat', c, L.side === 'left' ? 54 : 240, G(240) + 2, 0.3);
  else if (L.comp && stage !== 'room') {
    const s = COMP_SCALE[L.comp] || 0.38;
    const cc = L.comp === 'lantern' ? { ...c, stand: true } : c;
    const onTable = L.compWhere === 'table' && !offTable;
    const base = onTable ? sillY : stage === 'facade' ? 236 : arch && stage === 'sill' ? sillY : G(compX);
    const x = stage === 'facade' ? 250 : onTable || (arch && stage === 'sill') ? (arch ? (L.side === 'left' ? 78 : 218) : L.side === 'left' ? 56 : 238) : compX;
    compSvg = set(compRole, L.comp, cc, x, base + (onTable ? 0 : 1), s);
  }

  // --- a sill or a table in front, or the wall the picture is seen through ---
  if (stage === 'sill' && !arch) {
    if (L.eave) art += eaveAt(26);
    const hs = hero === 'teacup' ? 0.86 : hero === 'cat' ? 0.8 : hero === 'key' ? 0.84 : 0.8;
    const still = { ...c, ...(hero === 'lantern' ? { stand: true } : {}) };
    let cx = hero === 'key' ? 152 : 147;
    if (L.tea === 'garden' || L.tea === 'side') {
      // a table seen from the side: a slab and what carries it, with the land going on under it
      const y = sillY - 8;
      if (L.tea === 'garden') {
        // a garden table that comes in from the right; the afternoon light lies across it and the tea has cooled
        cx = 178;
        add('anchor', 96, y, W + 10, y + 10, false);
        add('anchor', 126, y + 10, 136, H + 6, false);
        art += group(P(`M126 ${y + 10}h10V${H + 6}h-10Z`, IVORY, c.o) + P(`M100 ${y}H${W + 10}V${y + 10}H100Q96 ${y + 10} 96 ${y + 5}Q96 ${y} 100 ${y}Z`, IVORY, c.o) + P(`M214 ${y}h44l-6 10h-44z`, BUTTER, 'none') + P(`M100 ${y}H${W + 10}`, 'none', c.o));
        art += set('hero', hero, { ...still, k: 'none' }, cx, y, hs) + compSvg;
      } else {
        // a small round table by the bed, on one foot
        add('anchor', 92, y, 202, y + 9);
        add('anchor', 141, y + 9, 153, H - 14, false);
        add('anchor', 118, H - 20, 176, H - 12);
        art += group(P(`M142 ${y + 9}h10V${H - 18}h-10Z`, IVORY, c.o) + P(`M118 ${H - 12}q0-8 10-8h38q10 0 10 8Z`, IVORY, c.o) + P(`M96 ${y}H198Q202 ${y} 202 ${n(y + 4.5)}Q202 ${y + 9} 198 ${y + 9}H96Q92 ${y + 9} 92 ${n(y + 4.5)}Q92 ${y} 96 ${y}Z`, BUTTER, c.o));
        art += set('hero', hero, still, cx, y, hs) + compSvg;
      }
    } else {
      if (L.tea === 'sillLeft') cx = 108;
      if (L.tea === 'sillRight') cx = 186;
      floor = sillY;
      art += group(P(`M-10 ${sillY}H${W + 10}V${H + 6}H-10Z`, IVORY, 'none') + P(`M-10 ${sillY + 11}H${W + 10}V${H + 6}H-10Z`, c.face, 'none') + P(`M-10 ${sillY}H${W + 10}`, 'none', c.land) + P(`M-10 ${sillY + 11}H${W + 10}`, 'none', INK, ' stroke-width="1"'));
      art += set('hero', hero, still, cx, sillY, hs) + compSvg;
    }
  } else if (arch) {
    if (L.compWhere !== 'table') art += compSvg;
    // the wall, drawn last: the picture is seen through its arched window, which has a sill
    top =
      P(`M-10 -40H${W + 10}V${H + 10}H-10ZM31 ${sillY}V132A116 116 0 0 1 263 132V${sillY}Z`, IVORY, 'none', ' fill-rule="evenodd"') +
      group(P(`M31 ${sillY}V132A116 116 0 0 1 263 132V${sillY}`, 'none', INK) + P(`M23 ${sillY}V132A124 124 0 0 1 271 132V${sillY}`, 'none', INK, ' stroke-width="1"') + P('M139 8L147 0L155 8L147 16Z', c.sun, INK) + P(`M15 ${sillY}H279V${sillY + 10}H15Z`, IVORY, INK) + P(`M40 ${sillY + 21}h36M214 ${sillY + 21}h40`, 'none', INK, ' stroke-width="1"'));
    add('anchor', 15, sillY, 279, sillY + 10);
    if (stage === 'sill') {
      top += set('hero', hero, { ...c, ...(L.night ? { o: HILL } : {}), stand: true }, hero === 'key' ? 151 : 147, sillY, hero === 'teacup' ? 0.86 : hero === 'lantern' ? 0.86 : 0.8);
      if (hero === 'lantern') warm.push('lit');
    }
    if (L.compWhere === 'table') top += compSvg;
  } else if (stage === 'room') {
    // A room by day: the land is seen through a window in a wall. Seven rooms, so that no two
    // windows in a row are the same: wide-open casements, a cup or a plant on the sill, the
    // afternoon shadow on the floor, a desk, a window seat, and a patch of light on the sill.
    const wall = c.pane;
    const arched = room === 'cup' || room === 'shadow' || room === 'seat';
    const hole = arched ? 'M83 196V98A64 64 0 0 1 211 98V196Z' : 'M86 196V50H208V196Z';
    const outer = arched ? 'M75 196V98A72 72 0 0 1 219 98V196Z' : 'M78 196V42H216V196Z';
    floor = room === 'desk' ? 228 : 238;
    add('hero', 62, arched ? 26 : 42, 232, 208);
    let w = P(`M-10 -40H${W + 10}V${H + 10}H-10Z${hole}`, wall, 'none', ' fill-rule="evenodd"');
    let g = P(`${outer}${hole}`, IVORY, INK, ' fill-rule="evenodd"');
    // the glass and its bars
    if (room === 'casement') {
      // both sashes swung in: nothing between the room and the hills
      g += P('M86 50L64 60V206L86 196Z', IVORY, INK) + P('M82 62L68 68V196L82 190Z', c.sky, INK, ' stroke-width="1"') + P('M208 50L230 60V206L208 196Z', IVORY, INK) + P('M212 62L226 68V196L212 190Z', c.sky, INK, ' stroke-width="1"');
    } else if (arched) {
      g += P('M147 34V196M83 98H211', 'none', INK);
      if (room === 'cup') g += P('M211 104L231 112V206L211 196Z', IVORY, INK) + P('M215 114L227 119V197L215 191Z', c.sky, INK, ' stroke-width="1"');
    } else if (room === 'plant') {
      // pushed open a little: one sash stands a hand's width from the frame
      g += P('M147 50V196', 'none', INK) + P('M208 50L220 55V201L208 196Z', IVORY, INK);
    } else g += P('M147 50V196M86 108H208', 'none', INK);
    // the sill, and what is on it
    const deep = room === 'sunbeam';
    g += P(`M64 196H230V${deep ? 210 : 206}H64Z`, IVORY, INK);
    if (room === 'sunbeam') g += P('M112 197h62l-9 12h-62z', BUTTER, 'none') + P('M64 196H230', 'none', INK);
    if (room === 'plant') {
      g += P('M100 196l3-15h18l3 15z', PERSIMMON, INK) + P('M111 181c-1-11-8-17-17-17c0 10 7 16 17 17zM113 180c0-11 6-18 15-20c2 11-5 18-15 20zM112 181c-6-4-8-12-6-20', HILL, INK);
      add('accent', 92, 158, 130, 196);
    }
    // the floor, a desk or a window seat
    if (room === 'desk') {
      // a desk that faces the window, with one sheet of paper in the light
      g += P(`M-10 228H${W + 10}V${H + 6}H-10Z`, IVORY, 'none') + P(`M-10 240H${W + 10}V${H + 6}H-10Z`, c.face, 'none') + P(`M-10 228H${W + 10}`, 'none', INK) + P(`M-10 240H${W + 10}`, 'none', INK, ' stroke-width="1"') + P('M124 229h44l-6 9h-44z', BUTTER, INK, ' stroke-width="1"');
    } else {
      g += P(`M-10 238H${W + 10}V${H + 6}H-10Z`, c.far, 'none') + P(`M-10 238H${W + 10}`, 'none', INK);
      if (room === 'shadow') g += P('M112 238h76l40 28H140z', BUTTER, 'none') + P('M150 238l40 28M126 252h88', 'none', INK, ' stroke-width="1"') + P(`M-10 238H${W + 10}`, 'none', INK);
      else if (room === 'seat') {
        // a low seat under the window, with a cushion
        g += P('M58 216H236V238H58Z', IVORY, INK) + P('M70 216q0-9 9-9h136q9 0 9 9z', BLOSSOM, INK) + P('M147 216v22', 'none', INK, ' stroke-width="1"');
        add('anchor', 58, 207, 236, 238);
      } else g += P('M26 252h38M200 254h30', 'none', INK, ' stroke-width="1"');
    }
    top = w + group(g);
    if (L.acc === 'sun') {
      // the sun is seen through the glass: it was drawn with the sky, under the wall
      art = `<circle cx="${sunAt[0]}" cy="${sunAt[1]}" r="${sunR}" fill="${c.sun}" stroke="${c.land}"/>` + art;
      add('accent', sunAt[0] - sunR, sunAt[1] - sunR, sunAt[0] + sunR, sunAt[1] + sunR);
    }
    if (room === 'cup') top += set('accent', 'teacup', c, 116, 196, 0.42);
    if (L.comp === 'mumu') {
      // Mumu sits on the window seat, or on the floor by the wall
      const [mx, mb] = room === 'seat' ? [112, 207] : room === 'desk' ? [246, 228] : [246, 238];
      top += mumu(mx, mb + 2, 44, c);
      add('accent', mx - 22, mb - 32, mx + 22, mb + 2);
    }
  } else if (stage === 'facade') {
    // the front of a house at night, with one window lit from inside
    add('hero', 77, 86, 217, 224);
    add('anchor', -10, 56, W + 10, 76, false);
    floor = 236;
    warm.push('lit');
    art += group(
      P(`M-10 76H${W + 10}V${H + 6}H-10Z`, MUTED, 'none') +
        P(`M-10 56H${W + 10}V76H-10Z`, JADE, HILL) +
        P('M22 58v16M62 58v16M102 58v16M142 58v16M182 58v16M222 58v16M262 58v16', 'none', HILL) +
        P('M83 214V150A64 64 0 0 1 211 150V214ZM91 214V150A56 56 0 0 1 203 150V214Z', IVORY, INK, ' fill-rule="evenodd"') +
        P('M91 214V150A56 56 0 0 1 203 150V214Z', BUTTER, INK) +
        P('M147 160A13 13 0 1 1 147 186A13 13 0 1 1 147 160Z', MARIGOLD, INK) +
        P('M140 186h14l3 10h-20z', IVORY, INK) +
        P('M147 94V214M91 150H203', 'none', INK) +
        P('M77 214H217V224H77Z', IVORY, INK) +
        P(`M-10 236H${W + 10}V${H + 6}H-10Z`, JADE, 'none') +
        P(`M-10 236H${W + 10}`, 'none', HILL) +
        P('M30 250h36M120 254h44', 'none', HILL, ' stroke-width="1"')
    );
    art += compSvg;
  } else art += compSvg;
  art += top;
  // the header strip takes the wall's colour where there is a wall
  const strip = arch ? IVORY : stage === 'room' ? c.pane : c.sky;

  // --- how much of the plate is left quiet: open sky, a bare wall or paper ---
  const farAt = (x) => (lnd && lnd.farAt ? lnd.farAt(x) - lift : 999);
  const inArch = (x, y) => x > 31 && x < 263 && y < sillY && (y >= 132 || (x - 147) ** 2 + (y - 132) ** 2 < 116 * 116);
  let quietN = 0;
  let all = 0;
  for (let x = 3; x < W; x += 6) for (let y = 3; y < H; y += 6) {
    all++;
    if (boxes.some((b) => x >= b.x0 && x <= b.x1 && y >= b.y0 && y <= b.y1)) continue;
    if (floor !== null && y >= floor) continue;
    if (stage === 'room' || stage === 'facade') {
      quietN++;
      continue;
    }
    if (arch && !inArch(x, y)) {
      quietN++;
      continue;
    }
    if (y >= Math.min(G(x), farAt(x))) continue;
    quietN++;
  }
  const layout = { boxes, warm, cord, quiet: quietN / all, heroes: 1, accents: (disc ? 1 : 0) + (L.comp ? 1 : 0) + (L.acc === 'own' ? 1 : 0) };
  return { art, sky: c.sky, strip, time: L.time, night: L.night, onSky: !arch && stage !== 'room', frame: L.frame, accent: L.accent, L, layout };
}
// The layout of a picture, for the tests: { boxes: [{ role, x0, y0, x1, y1, free }], warm,
// quiet (0 to 1), accents } in the art's own 294 by 264 box (the header strip is above it).
export function sceneLayout(spec) {
  const p = plate(spec);
  return { ...p.layout, scene: p.L };
}

// The plate's ornament. Its style follows the time of day; the fifth word colours its details.
// On a night sky its lines are butter or hill green, and there is no ivory canopy.
function ornament(kind, x, y, w, h, p) {
  const dark = p.night && p.onSky;
  const line = dark ? HILL : INK;
  const acc = dark ? (p.accent % 2 ? HILL : BUTTER) : ACCENTS[p.accent];
  const corners = [[x + 11, y + 11], [x + w - 11, y + 11], [x + 11, y + h - 11], [x + w - 11, y + h - 11]];
  if (kind === 'hairline') {
    // dusk: a second hairline with a small diamond at the top and at the foot
    const mids = [[x + w / 2, y + 5], [x + w / 2, y + h - 5]];
    return `<rect x="${x + 5}" y="${y + 5}" width="${w - 10}" height="${h - 10}" fill="none" stroke="${line}" stroke-width="1"/>` + mids.map(([cx, cy]) => `<path d="M${cx - 4} ${cy}L${cx} ${cy - 4}L${cx + 4} ${cy}L${cx} ${cy + 4}Z" fill="${acc}" stroke="${line}" stroke-width="1"/>`).join('');
  }
  if (kind === 'brackets') {
    // day: corner brackets, each with a dot
    const i = 7;
    const l = 12;
    const a = x + i;
    const b = y + i;
    const r = x + w - i;
    const t = y + h - i;
    return `<path fill="none" stroke="${line}" stroke-width="${SW}" stroke-linecap="square" d="M${a} ${b + l}V${b}H${a + l}M${r - l} ${b}H${r}V${b + l}M${r} ${t - l}V${t}H${r - l}M${a + l} ${t}H${a}V${t - l}"/>` + [[a + 6, b + 6], [r - 6, b + 6], [a + 6, t - 6], [r - 6, t - 6]].map(([cx, cy]) => `<circle cx="${cx}" cy="${cy}" r="2" fill="${acc}" stroke="${line}" stroke-width="1"/>`).join('');
  }
  if (kind === 'marks') {
    let out = '';
    for (const [cx, cy] of [[x, y], [x + w, y], [x, y + h], [x + w, y + h]]) out += `<circle cx="${cx}" cy="${cy}" r="4.2" fill="${IVORY}" stroke="${INK}" stroke-width="1.2"/><path d="M${cx - 7.5} ${cy}h15M${cx} ${cy - 7.5}v15" fill="none" stroke="${INK}" stroke-width="1.2"/>`;
    return out;
  }
  if (kind === 'scallop') {
    // dawn: a canopy of scallops, with a bead at each end and in the middle
    const k = 14;
    const step = w / k;
    let d = `M${x} ${y}`;
    for (let i = 0; i < k; i++) d += `a${n(step / 2)} 6 0 0 0 ${n(step)} 0`;
    return `<path d="${d}Z" fill="${IVORY}" stroke="${INK}" stroke-width="${SW}" stroke-linejoin="round"/>` + [x + step, x + w / 2, x + w - step].map((cx) => `<circle cx="${n(cx)}" cy="${y + 10}" r="2.2" fill="${acc}" stroke="${INK}" stroke-width="1"/>`).join('');
  }
  if (kind === 'stars') {
    // night: a hairline that stops short of a star in each corner
    const g = 21;
    return `<path fill="none" stroke="${line}" stroke-width="1" d="M${x + g} ${y + 5}H${x + w - g}M${x + g} ${y + h - 5}H${x + w - g}M${x + 5} ${y + g}V${y + h - g}M${x + w - 5} ${y + g}V${y + h - g}"/>` + corners.map(([cx, cy]) => star(cx, cy, 6, dark ? acc : MARIGOLD, dark ? 'none' : INK)).join('');
  }
  return '';
}

// The picture alone, without words (the next-step cards' small pictures and their grid).
export function artSvg(spec, { size = 132 } = {}) {
  const id = `oc${++uid}`;
  const p = plate(spec);
  const h = n((size * PLATE_H) / W);
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${PLATE_H}" width="${size}" height="${h}" class="oc-art" aria-hidden="true" focusable="false">` +
    `<clipPath id="${id}"><rect width="${W}" height="${PLATE_H}"/></clipPath>` +
    `<g clip-path="url(#${id})"><rect width="${W}" height="${PLATE_H}" fill="${p.sky}"/><rect width="${W}" height="${STRIP}" fill="${p.strip}"/><g transform="translate(0 ${STRIP})">${p.art}</g></g>` +
    ornament(p.frame === 'marks' ? 'brackets' : p.frame, 0, 0, W, PLATE_H, p) +
    `<rect x="0.9" y="0.9" width="${W - 1.8}" height="${PLATE_H - 1.8}" fill="none" stroke="${INK}" stroke-width="${SW}"/>` +
    '</svg>'
  );
}

// ---------- words on the card ----------
const esc = (s) => String(s).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
const CJK = /[⺀-鿿豈-﫿＀-￯]/;
// rough width in ems: a CJK character is one, Latin letters by their shape
export function ems(str) {
  let sum = 0;
  for (const ch of String(str)) sum += CJK.test(ch) ? 1 : /[MW@%mw]/.test(ch) ? 0.9 : /[A-Z0-9ñ]/.test(ch) ? 0.66 : /[\s.,:;'|!¡iljtfí·]/.test(ch) ? 0.32 : 0.56;
  return sum;
}
const NO_START = '，。、；：？！）」』〉》,.;:?!)';
export function wrapLine(text, maxEms) {
  const s = String(text || '').trim();
  if (!s) return [];
  if (ems(s) <= maxEms) return [s];
  const lines = [];
  if (CJK.test(s) && !/\s\S+\s/.test(s)) {
    // CJK: even pieces, each ending after punctuation when one is near the even break
    let chars = [...s];
    while (chars.length > maxEms) {
      const pieces = Math.ceil(chars.length / maxEms);
      const per = Math.ceil(chars.length / pieces);
      let end = per;
      for (let k = 0; k <= 5; k++) {
        const a = per + k;
        const b = per - k;
        if (a <= maxEms && a < chars.length - 2 && NO_START.includes(chars[a - 1])) {
          end = a;
          break;
        }
        if (b > 3 && chars.length - b <= maxEms * (pieces - 1) && NO_START.includes(chars[b - 1])) {
          end = b;
          break;
        }
      }
      while (end < chars.length && NO_START.includes(chars[end])) end++;
      lines.push(chars.slice(0, end).join(''));
      chars = chars.slice(end);
    }
    if (chars.length) lines.push(chars.join(''));
    return lines;
  }
  let line = '';
  for (const w of s.split(/\s+/)) {
    if (line && ems(line + ' ' + w) > maxEms) {
      lines.push(line);
      line = w;
    } else line = line ? line + ' ' + w : w;
  }
  if (line) lines.push(line);
  // no last line of one short word
  if (lines.length > 1 && ems(lines[lines.length - 1]) < maxEms * 0.28) {
    const prev = lines[lines.length - 2].split(' ');
    if (prev.length > 2) {
      lines[lines.length - 1] = prev.pop() + ' ' + lines[lines.length - 1];
      lines[lines.length - 2] = prev.join(' ');
    }
  }
  return lines;
}

const F_NAME = "'Murmur Bold','Murmur Black','PingFang TC','Hiragino Sans','Noto Sans TC','Noto Sans CJK TC','Microsoft JhengHei',sans-serif";
const F_BODY = "'Murmur Round','PingFang TC','Hiragino Sans','Noto Sans TC','Noto Sans CJK TC','Microsoft JhengHei',sans-serif";
const F_NUM = "'Bricolage','Murmur Bold',ui-sans-serif,system-ui,sans-serif";
// the person's own words (the colophon) are set in the system font, like everywhere else
const F_OWN = "ui-sans-serif,system-ui,-apple-system,'PingFang TC','Hiragino Sans','Noto Sans TC','Noto Sans CJK TC','Microsoft JhengHei',sans-serif";
export const FONTS = { F_NAME, F_BODY, F_NUM, F_OWN };
const DOTS = [JADE, HILL, BLOSSOM, MARIGOLD, PERSIMMON, MUTED];
// the line under the name: 13px, at most 248px wide
export const LINE_EMS = 248 / 13;

// The hanko: a persimmon square with two characters set upright, or a sprout where the
// language has no such pair.
function hanko(x, y, seal, size = 20) {
  const k = size / 20;
  const box = `<rect x="${x}" y="${y}" width="${size}" height="${size}" rx="${2 * k}" fill="${IVORY}" stroke="${PERSIMMON}" stroke-width="${1.5 * k}"/>`;
  const chars = [...String(seal || '')];
  if (chars.length === 2 && CJK.test(seal)) {
    return `<g class="oc-hanko">${box}<text x="${x + 10 * k}" y="${y + 8.6 * k}" text-anchor="middle" font-family="${F_NAME}" font-weight="700" font-size="${7.6 * k}" fill="${PERSIMMON}">${esc(chars[0])}</text><text x="${x + 10 * k}" y="${y + 17 * k}" text-anchor="middle" font-family="${F_NAME}" font-weight="700" font-size="${7.6 * k}" fill="${PERSIMMON}">${esc(chars[1])}</text></g>`;
  }
  return `<g class="oc-hanko">${box}<path fill="none" stroke="${PERSIMMON}" stroke-width="${1.4 * k}" stroke-linecap="round" stroke-linejoin="round" transform="translate(${x} ${y}) scale(${k})" d="M10 16v-6.5M10 11c-3.4 .2-5.6-1.8-6-5c3.4-.2 5.6 1.8 6 5zM10 9.5c.3-3 2.4-4.8 5.6-4.6c-.3 3-2.4 4.8-5.6 4.6z"/></g>`;
}

// The colophon: the five words in small spaced type, shortened to fit one row.
export function colophonText(words, maxEms = 24) {
  const list = (words || []).map((w) => String(w || '').trim()).filter(Boolean);
  if (!list.length) return '';
  for (const cap of [99, 10, 7, 5, 4, 3, 2]) {
    const s = list.map((w) => ([...w].length > cap ? [...w].slice(0, cap).join('') + '…' : w)).join(' · ');
    if (ems(s) * 1.08 <= maxEms || cap === 2) return s;
  }
  return '';
}

// The whole card.
//   spec: the picture (see compose) plus { no (1 to 365), dots: [0..5 colour indices] }
//   text: { name, line, seal, label (the accessible name), date (a short date for the header,
//           already formatted), words (the five words for the colophon; the caller leaves out
//           any word that may not be shown, and passes none for a picture to share unless the
//           person asked for them) }
export function faceSvg(spec, text = {}, { width = CARD_W, idPrefix = '' } = {}) {
  const id = `${idPrefix}oc${++uid}`;
  const p = plate(spec);
  const X = 8;
  const Y = 8;
  const numColor = p.night && p.onSky ? BUTTER : INK;
  const no = String(Math.max(1, Math.min(999, spec.no || 1))).padStart(3, '0');
  const frame = p.frame;
  const pad = frame === 'stars' ? 32 : frame === 'brackets' ? 31 : frame === 'hairline' ? 27 : 22;
  const headY = frame === 'scallop' ? 34 : frame === 'stars' ? 31 : 30;
  const gx = CARD_W - pad - 14;
  // the name: 22px, set wider apart in CJK; made smaller only when it would not fit
  const name = String(text.name || '');
  const cjk = CJK.test(name);
  const track = cjk ? 0.16 : 0.03;
  const count = [...name].length;
  const nameEms = ems(name) + track * Math.max(0, count - 1);
  const nameSize = Math.min(22, Math.floor((256 / Math.max(nameEms, 1)) * 10) / 10);
  const lines = wrapLine(text.line || '', LINE_EMS).slice(0, 3);
  const rows = lines.length;
  const nameY = rows === 0 ? 352 : rows === 1 ? 338 : rows === 2 ? 331 : 325;
  const lineY = nameY + (rows === 3 ? 20 : 21.5);
  const lh = rows === 3 ? 16.5 : 18;
  const colo = colophonText(text.words);
  const dots = (spec.dots || [0, 1, 2, 3, 4]).slice(0, 5).map((d, i) => `<circle cx="${25 + i * 12}" cy="415" r="3" fill="${DOTS[d % DOTS.length]}" stroke="${INK}" stroke-width="1"/>`).join('');
  const height = n((width * CARD_H) / CARD_W);
  const label = text.label ? ` role="img" aria-label="${esc(text.label)}"` : ' aria-hidden="true"';
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${CARD_W} ${CARD_H}" width="${width}" height="${height}" class="oc-face-svg"${label} focusable="false">` +
    `<rect x="0.9" y="0.9" width="${CARD_W - 1.8}" height="${CARD_H - 1.8}" rx="6" fill="${IVORY}" stroke="${INK}" stroke-width="${SW}"/>` +
    `<clipPath id="${id}"><rect x="${X}" y="${Y}" width="${W}" height="${PLATE_H}"/></clipPath>` +
    `<g clip-path="url(#${id})"><rect x="${X}" y="${Y}" width="${W}" height="${PLATE_H}" fill="${p.sky}"/><rect x="${X}" y="${Y}" width="${W}" height="${STRIP}" fill="${p.strip}"/><g transform="translate(${X} ${Y + STRIP})">${p.art}</g></g>` +
    (frame === 'marks' ? '' : ornament(frame, X, Y, W, PLATE_H, p)) +
    `<rect x="${X}" y="${Y}" width="${W}" height="${PLATE_H}" fill="none" stroke="${INK}" stroke-width="${SW}"/>` +
    (frame === 'marks' ? ornament('marks', X, Y, W, PLATE_H, p) : '') +
    `<text x="${pad}" y="${headY}" font-family="${F_NUM}" font-weight="800" font-size="13" letter-spacing="1.04" fill="${numColor}">No. ${no}</text>` +
    timeGlyph(p.time, gx, headY - 12, numColor) +
    (text.date ? `<text class="oc-date" x="${gx - 6}" y="${headY - 0.5}" text-anchor="end" font-family="${F_NUM}" font-weight="800" font-size="10" letter-spacing="0.6" fill="${numColor}">${esc(text.date)}</text>` : '') +
    (name ? `<text class="oc-name" x="${n(155 + (track * nameSize) / 2)}" y="${nameY}" text-anchor="middle" font-family="${F_NAME}" font-weight="700" font-size="${nameSize}" letter-spacing="${n(track * nameSize)}" fill="${INK}">${esc(name)}</text>` : '') +
    lines.map((l, i) => `<text class="oc-line" x="155" y="${n(lineY + i * lh)}" text-anchor="middle" font-family="${F_BODY}" font-size="13" fill="${MUTED}">${esc(l)}</text>`).join('') +
    (colo ? `<text class="oc-colophon" x="22" y="403" font-family="${F_OWN}" font-size="9" letter-spacing="0.72" fill="${MUTED}">${esc(colo)}</text>` : '') +
    dots +
    hanko(270, 400, text.seal) +
    '</svg>'
  );
}

// The back: the same for every card, sage with one jade sprout.
export function backSvg({ width = CARD_W } = {}) {
  const height = n((width * CARD_H) / CARD_W);
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${CARD_W} ${CARD_H}" width="${width}" height="${height}" class="oc-back-svg" aria-hidden="true" focusable="false">` +
    `<rect x="0.9" y="0.9" width="${CARD_W - 1.8}" height="${CARD_H - 1.8}" rx="6" fill="${SAGE}" stroke="${INK}" stroke-width="${SW}"/>` +
    `<rect x="12" y="12" width="286" height="410" rx="2" fill="none" stroke="${JADE}" stroke-width="1"/>` +
    `<g fill="none" stroke="${JADE}" stroke-width="${SW}" stroke-linecap="round" stroke-linejoin="round"><circle cx="155" cy="217" r="46"/><path d="M155 246v-34M155 220c-15 1-26-8-28-23c15-1 26 8 28 23zM155 212c1-13 11-22 25-21c-1 13-11 22-25 21zM135 246h40"/></g>` +
    star(155, 44, 7, JADE, 'none') +
    star(155, 390, 7, JADE, 'none') +
    '</svg>'
  );
}

// ---------- pictures to share (1080 wide: a 1920 story or a 1440 post) ----------
// Round 3 layouts. Paper, one hill-green hairline 36px in from every edge, the card, the
// reading as one printed slip (beside the card in the post, under it in the story), and a
// small hanko with the wordmark and one quiet line at the foot. Only fixed text goes in; the
// person's own words appear only when they ask for the colophon (text.words).
export const SHARE = {
  // 3:4, 1080 by 1440: the card on the left, the slip on the right
  post: { w: 1080, h: 1440, card: [84, 156, 430, 602], slip: [554, 188, 442], label: 18, read: 22, step: 21, gap: 28, foot: 1296, seal: 28, mark: 26, sub: 16 },
  // 9:16, 1080 by 1920: the card on top, the slip under it
  story: { w: 1080, h: 1920, card: [240, 112, 600, 840], slip: [110, 996, 860], label: 20, read: 24, step: 23, gap: 32, foot: 1748, seal: 30, mark: 28, sub: 17 },
};
const SPROUT_MARK = 'M10 16v-6.5M10 11c-3.4 .2-5.6-1.8-6-5c3.4-.2 5.6 1.8 6 5zM10 9.5c.3-3 2.4-4.8 5.6-4.6c-.3 3-2.4 4.8-5.6 4.6z';
export function shareSvg(spec, text, { tall = true, reading = '', readingLabel = '', stepLabel = '', step = '', footer = '', note = '', brand = '' } = {}) {
  const S = tall ? SHARE.story : SHARE.post;
  const [cx, cy, cw, ch] = S.card;
  const [sx, sy, sw] = S.slip;
  const face = faceSvg(spec, { ...text, label: '' }, { width: cw, idPrefix: 's' }).replace('<svg ', `<svg x="${cx}" y="${cy}" `).replace(/height="[\d.]+"/, `height="${ch}"`);
  // the slip: a dashed jade rule, the reading under its label, a pale divider, the small step
  const rlh = n(S.read * 1.75);
  const slh = n(S.step * 1.65);
  const rl = wrapLine(reading, sw / S.read);
  const sl = wrapLine(step, sw / S.step);
  let body = `<path class="os-rule" d="M${sx} ${sy}H${sx + sw}" stroke="${JADE}" stroke-width="2" stroke-dasharray="8 8"/>`;
  let y = sy + 22 + S.label;
  if (readingLabel) {
    body += `<text class="os-label" x="${sx}" y="${y}" font-family="${F_NAME}" font-weight="700" font-size="${S.label}" letter-spacing="${n(S.label * 0.08)}" fill="${JADE}">${esc(readingLabel)}</text>`;
    y += 14;
  }
  y += S.read;
  for (const l of rl) {
    body += `<text class="os-read" x="${sx}" y="${n(y)}" font-family="${F_BODY}" font-size="${S.read}" fill="${INK}">${esc(l)}</text>`;
    y += rlh;
  }
  y = y - rlh + S.read * 0.35 + S.gap;
  body += `<path class="os-divider" d="M${sx} ${n(y)}H${sx + sw}" stroke="${SAGE}" stroke-width="1.5"/>`;
  y += S.gap + S.label;
  const k = S.label / 16;
  body += `<path d="${SPROUT_MARK}" transform="translate(${sx - 3 * k} ${n(y - 15.5 * k)}) scale(${n(k)})" fill="none" stroke="${JADE}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>`;
  body += `<text class="os-label" x="${n(sx + 20 * k)}" y="${n(y)}" font-family="${F_NAME}" font-weight="700" font-size="${S.label}" letter-spacing="${n(S.label * 0.08)}" fill="${JADE}">${esc(stepLabel)}</text>`;
  y += 14 + S.step;
  for (const l of sl) {
    body += `<text class="os-step" x="${sx}" y="${n(y)}" font-family="${F_BODY}" font-size="${S.step}" fill="${INK}">${esc(l)}</text>`;
    y += slh;
  }
  // the foot: a small hanko and the wordmark in one centred row, then one quiet line
  const local = brand ? n(S.mark * 0.72) : 0;
  const markW = S.mark * 3.62 + (brand ? 12 + ems(brand) * local * 1.06 : 0);
  const rowW = S.seal + 12 + markW;
  const x0 = n((S.w - rowW) / 2);
  const base = S.foot + S.seal - 5;
  const mark = `<text class="os-mark" x="${n(x0 + S.seal + 12)}" y="${base}" font-family="${F_NUM}" font-weight="800" font-size="${S.mark}" letter-spacing="-0.5" fill="${INK}">Murmur${brand ? `<tspan font-family="${F_NAME}" font-weight="700" font-size="${local}" letter-spacing="${n(local * 0.06)}" dx="12">${esc(brand)}</tspan>` : ''}</text>`;
  const sub = [note.replace(/[。.]$/, ''), footer].filter(Boolean).join(' · ');
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${S.w} ${S.h}" width="${S.w}" height="${S.h}">` +
    `<rect width="${S.w}" height="${S.h}" fill="${PAPER}"/>` +
    `<rect class="os-frame" x="36" y="36" width="${S.w - 72}" height="${S.h - 72}" fill="none" stroke="${HILL}" stroke-width="1.75"/>` +
    face +
    body +
    hanko(x0, S.foot, text.seal, S.seal) +
    mark +
    `<text class="os-sub" x="${S.w / 2}" y="${S.foot + S.seal + 8 + S.sub}" text-anchor="middle" font-family="${F_BODY}" font-size="${S.sub}" fill="${MUTED}">${esc(sub)}</text>` +
    '</svg>'
  );
}
