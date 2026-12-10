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
    return { far, near, deco, at, dry, wy, water: true, tags };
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
  if (farPts) {
    const fr2 = ridge(farPts);
    far = P(`${fr2.d}V${H}H${farPts[0][0]}Z`, c.far, c.land);
  }
  let deco = '';
  const tags = ['hill'];
  const mode = plain ? fg % 2 : fg % 4;
  if (mode === 0) {
    const xs = [[40, 226], [70, 250], [28, 196], [222, 262]][k];
    deco = P(xs.map((x) => tuft(x, nearR.at(x) + 1)).join(''), 'none', c.land) + P(`M110 ${H - 16}q10 -6 20 0M196 ${H - 28}q10 -6 20 0`, 'none', tone === JADE ? IVORY : tone);
  } else if (mode === 1) deco = P(`M36 ${H - 36}q10 -6 20 0M208 ${H - 22}q10 -6 20 0M120 ${H - 12}q10 -6 20 0`, 'none', tone === JADE ? IVORY : tone);
  else if (mode === 2) {
    // a few stones by the way
    const sx = k === 1 ? 52 : 232;
    const sy = nearR.at(sx) + 26;
    deco = P(`M${sx - 16} ${sy}c0-8 6-12 13-12s13 4 13 12zM${sx + 6} ${sy}c0-5 4-8 9-8s9 3 9 8z`, IVORY, c.land) + P(tuft(sx - 28, sy), 'none', c.land) + P(`M130 ${H - 14}q10 -6 20 0`, 'none', tone === JADE ? IVORY : tone);
  } else {
    // a path that winds up to the crest
    const px = k === 2 ? 196 : 92;
    const py = nearR.at(px) + 0.5;
    deco = P(`M${px - 5} ${py}C${px - 12} ${py + 20} ${px + 26} ${py + 30} ${px + 14} ${H + 6}H${px + 62}C${px + 66} ${py + 34} ${px + 4} ${py + 22} ${px + 5} ${py}Z`, c.mid, c.land);
    tags.push('path');
  }
  return { far, near: fill(nearR, g), deco, at: nearR.at, dry: () => true, tags };
}

// ---------- the scene ----------
const HANG = ['lantern'];
const BRANCH = ['bird', 'leaf'];
const ON_SILL = ['teacup', 'cat', 'key', 'compass', 'mirror'];
// companions: what can be set down on the ground, what needs a sill or a table, what belongs in the sky
const GROUND_COMPS = ['stone', 'sprout', 'bird', 'cat', 'shoes', 'chair', 'umbrella', 'lantern'];
const TABLE_COMPS = ['teacup', 'mirror', 'compass', 'key'];
const COMP_SCALE = { stone: 0.42, sprout: 0.46, bird: 0.42, cat: 0.46, shoes: 0.4, chair: 0.44, umbrella: 0.42, lantern: 0.4, teacup: 0.5, mirror: 0.44, compass: 0.4, key: 0.42 };
const COMP_FALL = ['stone', 'sprout', 'bird', 'leaf'];

// What is drawn for a spec, settled before a line is drawn. Returns the resolved layers (the
// horizon and the companion may have had to change so that everything stands on something),
// the surfaces, and `tags`: every element that is in the picture, for the card's name
// (js/oracle/card.js picks only a name whose nouns are all drawn; tests/oracle.test.mjs checks).
//   spec: { time, horizon, hero, comp ('mumu', a motif or null), v (any whole number: which
//           silhouettes), accent (0 to 3), sunSide (0 or 1), low (bool), frame (optional) }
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
  else if (hero === 'umbrella') stage = 'lean';
  else if (hero === 'door') stage = 'house';
  else if (hero === 'stairs') stage = 'stairs';
  else if (hero === 'mountain') stage = 'embed';
  const arch = horizon === 'arch' && stage !== 'room' && stage !== 'facade';
  const walled = arch || stage === 'room';
  // the land seen through an arch or a window
  const kind = horizon !== 'arch' ? horizon : stage === 'water' || (['sky', 'sill', 'hang', 'branch'].includes(stage) && (v >> 1) % 3 === 0) ? 'water' : 'hill';
  const via = stage !== 'hang' ? null : v % 2 ? 'eave' : 'branch';
  const eave = via === 'eave' || (!walled && ['sill', 'lean', 'step'].includes(stage) && (v >> 2) % 2 === 1);
  const flip = (eave || via === 'branch' || stage === 'branch' || stage === 'stairs') && (v >> 3) % 2 === 1;
  const need = kind === 'water' && ['ground', 'lean', 'house', 'stairs', 'step', 'kite'].includes(stage);

  // the companion: it stays only where it can stand, sit or fly
  let comp = spec.comp === 'mumu' ? 'mumu' : MOTIFS[spec.comp] && !MOTIFS[spec.comp].scene ? spec.comp : spec.comp ? '?' : null;
  if (comp === hero) comp = null;
  const table = stage === 'sill' || stage === 'room' || arch;
  const afloat = kind === 'water' && !need && stage !== 'bridge' && stage !== 'facade';
  const fits = (m) =>
    m === 'mumu' || (GROUND_COMPS.includes(m) && !(m === 'bird' && stage === 'branch')) || (TABLE_COMPS.includes(m) && table) || m === 'moon' || (m === 'leaf' && stage !== 'branch') || (m === 'kite' && !walled && stage !== 'facade' && stage !== 'kite' && !eave && stage !== 'lean') || (m === 'boat' && afloat && hero !== 'boat');
  if (comp && !fits(comp)) comp = COMP_FALL.map((_, i) => COMP_FALL[(i + v) % COMP_FALL.length]).find((m) => m !== hero && fits(m)) || null;
  const compWhere = !comp ? null : ['moon', 'leaf', 'kite'].includes(comp) ? 'sky' : comp === 'boat' ? 'water' : stage === 'sill' || stage === 'room' || (arch && TABLE_COMPS.includes(comp)) ? 'table' : 'ground';
  // which side the companion takes: away from the stairs and from the kite's string
  let side = stage === 'stairs' ? (flip ? 'right' : 'left') : stage === 'kite' && comp !== 'mumu' ? 'left' : stage === 'branch' && flip ? 'left' : 'right';
  if (stage === 'facade') side = 'right';
  const small = kind === 'water' && !need && compWhere === 'ground' && stage !== 'bridge' && stage !== 'facade' ? side : false;
  const lift = stage === 'room' ? 40 : stage === 'sill' && !arch ? 16 : arch ? 4 : 0;
  const lnd = stage === 'facade' ? null : land(kind, v, c, { need, small, plain: ['bridge', 'river', 'house', 'stairs', 'embed', 'step'].includes(stage) || walled || stage === 'sill', fg: v >> 4 });
  const G = (x) => (lnd ? lnd.at(x) - lift : 236);
  const mist = time === 'dawn' && (hero === 'boat' || hero === 'bridge');

  const tags = new Set([time, hero]);
  if (night) ['moon', 'stars'].forEach((t) => tags.add(t));
  else tags.add('sun');
  if (hero === 'moon' || comp === 'moon') tags.add('moon');
  if (comp) tags.add(comp);
  if (lnd) lnd.tags.forEach((t) => tags.add(t));
  if (arch || stage === 'room' || stage === 'facade') ['window', 'sill', 'wall'].forEach((t) => tags.add(t));
  if (stage === 'room') tags.add('open');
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
  return { time, night, c, hero, comp, compWhere, side, horizon, kind, v, stage, via, eave, flip, arch, walled, need, lift, lnd, G, mist, tags: [...tags], frame: spec.frame && FRAMES.includes(spec.frame) && !(night && spec.frame === 'scallop') ? spec.frame : frameOf(time), accent: Math.abs(spec.accent | 0) % 4 };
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

function celestial(L, at, r, stars) {
  const { c } = L;
  const [x, y] = at;
  if (!L.night) return `<circle cx="${n(x)}" cy="${n(y)}" r="${r}" fill="${c.sun}" stroke="${c.land}"/>`;
  let out = '';
  stars.slice(0, 4).forEach(([sx, sy], i) => (out += star(sx, sy, [6, 4.5, 4.5, 3.5][i], [IVORY, MARIGOLD, IVORY, BUTTER][i], 'none')));
  // one moon in a picture: when the moon is the motif, the sky keeps only its stars
  if (L.hero !== 'moon' && L.comp !== 'moon') {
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
// Returns the picture alone, in the plate's own 294 by 292 box (the header strip is its top 28).
let uid = 0;
function plate(spec) {
  const L = compose(spec);
  const { c, hero, stage, v, flip, lnd, G, lift, arch } = L;
  const X = flip ? (x) => W - x : (x) => x;
  const near = (p, q, r) => Math.abs(p[0] - q[0]) < r && Math.abs(p[1] - q[1]) < r;
  const lifted = (svg) => (lift ? `<g transform="translate(0 ${-lift})">${svg}</g>` : svg);
  const compX = L.side === 'left' ? (arch ? 82 : 54) : arch ? 214 : 240;

  // --- the sun or the moon, and the stars ---
  // which side of the sky is taken
  const taken = L.eave ? (flip ? 'R' : 'L') : stage === 'kite' ? 'L' : null;
  let sside = stage === 'stairs' ? (flip ? 'L' : 'R') : taken ? (taken === 'L' ? 'R' : 'L') : spec.sunSide ? 'R' : 'L';
  if (stage === 'branch' || L.via === 'branch') sside = flip ? 'L' : 'R';
  const cside = L.side === 'left' ? 'L' : 'R';
  const lowOk = !L.walled && !L.night && (L.time === 'dawn' || L.time === 'dusk') && spec.low && stage !== 'facade' && stage !== 'sill' && stage !== 'stairs' && stage !== 'lean' && (L.kind === 'water' ? v % 3 !== 1 && !L.need : L.kind === 'hill' && v % 4 === 0) && !(L.comp && L.compWhere !== 'sky' && cside === sside) && stage !== 'bridge';
  let sunAt = sside === 'R' ? [240, 50] : [54, 50];
  let sunR = 16;
  if (lowOk) sunAt = sside === 'R' ? [250, G(250) + 3] : [44, G(44) + 3];
  if (arch) {
    sunAt = sside === 'R' ? [198, 74] : [96, 74];
    sunR = 14;
  }
  if (stage === 'room') {
    sunAt = sside === 'R' ? [180, 72] : [114, 72];
    sunR = 13;
  }
  if (stage === 'facade') {
    sunAt = [236, 26];
    sunR = 14;
  }
  if (stage === 'stairs' && !arch) sunAt = [flip ? 44 : 250, 44];
  // where a small thing in the sky goes: the side the sun did not take
  const floatAt = arch ? (sside === 'R' ? [92, 96] : [202, 96]) : stage === 'room' ? (sside === 'R' ? [116, 76] : [178, 76]) : stage === 'facade' ? [70, 26] : sside === 'R' ? [54, 62] : [240, 62];
  const busy = [];
  if (stage === 'sky') busy.push([96, 40, 200, 152]);
  if (stage === 'hang') busy.push([108, 50, 186, 176]);
  if (stage === 'kite') busy.push([88, 26, 176, 150], [150, 60, 250, 200]);
  if (stage === 'house') busy.push([68, 76, 226, 200]);
  if (stage === 'embed') busy.push([62, 66, 236, 200]);
  if (stage === 'sill' || stage === 'step') busy.push([98, 104, 198, 220]);
  if (stage === 'stairs') busy.push(flip ? [0, 96, 100, 210] : [194, 96, 294, 210]);
  if (stage === 'branch') busy.push([0, 96, 294, 200]);
  if (stage === 'bridge') busy.push([50, 110, 244, 210]);
  if (L.eave) busy.push(flip ? [130, -10, 300, 74] : [-10, -10, 164, 74]);
  if (L.via === 'branch') busy.push([0, 20, 294, 110]);
  if (L.compWhere === 'sky') busy.push([floatAt[0] - 30, floatAt[1] - 30, floatAt[0] + 30, floatAt[1] + 30]);
  const inBusy = (p) => busy.some(([a, b, d, e]) => p[0] > a - 6 && p[0] < d + 6 && p[1] > b - 6 && p[1] < e + 6);
  const starSpots = arch
    ? [[120, 42], [176, 38], [72, 112], [226, 108], [147, 60], [62, 150], [232, 150], [147, 30]]
    : stage === 'facade'
      ? [[44, 22], [112, 36], [170, 14], [268, 44], [200, 42], [18, 46]]
      : [[112, 34], [190, 26], [28, 112], [268, 104], [150, 14], [268, 30], [24, 58], [214, 76], [70, 20], [248, 150], [36, 150], [100, 80]];
  const stars = starSpots.filter((s) => !near(s, sunAt, 34) && !inBusy(s) && s[1] < G(s[0]) - 14);
  let art = celestial(L, sunAt, sunR, stars);

  // --- the land, with what stands in it ---
  const span = (xs) => Math.max(...xs.map((x) => G(x)));
  let behind = '';
  let front = '';
  if (stage === 'embed') behind = stand('mountain', c, 147, span([60, 147, 234]) + 2, 1.3);
  else if (stage === 'house') {
    const B = n(span([87, 147, 207]) + 1.5);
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
        P(`M177 ${B - 38}h16v12h-16z`, PERSIMMON, c.d) +
        P(`M179 ${B - 38}c1-7 5-10 9-10c0 6-3 9-9 10zM188 ${B - 39}c0-5 3-8 7-8c0 5-3 8-7 8z`, HILL, c.d)
    );
    const gy = n(G(147) + 0.5);
    front = group(P(`M131 ${gy}C128 ${gy + 22} 100 ${gy + 34} 88 ${H + 6}H164C162 ${gy + 38} 164 ${gy + 20} 163 ${gy}Z`, c.mid, c.land));
  } else if (stage === 'stairs') {
    const B = n(span([108, 200, 290].map(X)) + 2);
    // a flight that climbs out of the frame: five treads and a landing that runs on past the edge
    let d = `M106 ${B}`;
    let nose = '';
    for (let i = 1; i <= 5; i++) {
      d += `V${B - 16 * i}H${106 + 23 * i}`;
      nose += `M${106 + 23 * (i - 1)} ${B - 16 * i + 5}h${i === 5 ? 23 : 23}`;
    }
    nose += `M${106 + 23 * 5} ${B - 75}H${W + 10}`;
    const flight = group(
        P(`${d}H${W + 10}V${B + 4}Z`, IVORY, c.o) +
        P(nose, 'none', c.d, ' stroke-width="1"') +
        // a small pot on the first step; no rail and no post
        P(`M${n(111)} ${B - 16}l2-10h11l2 10z`, PERSIMMON, c.o) +
        P(`M118.5 ${B - 26}c-1-7-5-10-10-10c0 6 4 9 10 10zM119.5 ${B - 27}c0-7 4-11 9-12c1 7-3 11-9 12z`, HILL, c.o)
    );
    behind = flip ? mirrored(flight) : flight;
  }
  if (lnd) art += lifted(group(lnd.far)) + behind + lifted(group(lnd.near + lnd.deco)) + front;
  if (L.mist) art += `<rect x="12" y="${n(G(40) - 17)}" width="62" height="7" rx="3.5" fill="${IVORY}"/><rect x="222" y="${n(G(250) - 24)}" width="58" height="7" rx="3.5" fill="${IVORY}"/><rect x="34" y="${n(G(60) - 30)}" width="34" height="6" rx="3" fill="${IVORY}"/>`;

  // --- the hero, on what holds it ---
  let hx = 147;
  let top = '';
  const sillY = arch ? 232 : 212;
  if (stage === 'sky') art += motif('moon', c, arch ? { x: 147 - 54, y: 50, scale: 0.9 } : { x: 147 - 63, y: 30, scale: 1.05 });
  else if (stage === 'water') art += stand('boat', c, 147, G(147) + 5, arch ? 1 : 1.15) + group(P(`M${n(96)} ${n(G(147) + 12)}h22M${n(170)} ${n(G(147) + 12)}h30`, 'none', c.ground === JADE ? HILL : IVORY));
  else if (stage === 'hang') {
    // from the tip of a house's eave, or from a leafy branch that enters at the frame's edge;
    // the cord is short and the lantern is plainly a lantern
    let y0 = 70;
    if (L.via === 'eave') art += group(eaveSvg(c, X) + P('M147 58V70', 'none', c.s));
    else {
      const by = 52 + (v % 3) * 4;
      y0 = by + 16;
      art += group(branchSvg(c, X, by) + P(`M${X(150)} ${by + 9}V${y0}`, 'none', c.s));
      hx = X(150);
    }
    art += motif(hero, c, { x: hx - 60 * 0.8, y: y0, scale: 0.8 });
  } else if (stage === 'branch') {
    const by = 144 + (v % 3) * 8 - (arch ? 6 : 0);
    art += group(branchSvg(c, X, by));
    const one = hero === 'bird' ? stand('bird', c, 150, by + 4.5, 0.68) : motif('leaf', c, { x: 150 - 12 * 0.86, y: by + 5 - 112 * 0.86, scale: 0.86 });
    art += flip ? mirrored(one) : one;
  } else if (stage === 'bridge') {
    let by;
    if (L.kind === 'water') {
      const wy = lnd.wy - lift;
      by = wy + 4;
      art += group(P(`M-10 ${wy - 8}C24 ${wy - 15} 68 ${wy - 11} 94 ${wy + 4}C72 ${wy + 13} 30 ${wy + 17} -10 ${wy + 19}Z`, c.far, c.land) + P(`M304 ${wy - 8}C270 ${wy - 15} 226 ${wy - 11} 200 ${wy + 4}C222 ${wy + 13} 264 ${wy + 17} 304 ${wy + 19}Z`, c.far, c.land) + P(`M120 ${wy + 26}h54M106 ${wy + 40}h30`, 'none', c.ground === JADE ? HILL : IVORY));
    } else {
      // a river comes down from the horizon and passes under the bridge
      const y0 = n(Math.max(G(133), G(161)) + 0.5);
      by = y0 + 27;
      art += group(P(`M133 ${y0}C128 ${y0 + 20} 82 ${y0 + 34} 54 ${H + 6}H240C212 ${y0 + 34} 166 ${y0 + 20} 161 ${y0}Z`, c.water, c.land) + P(`M132 ${y0 + 42}h30M120 ${y0 + 56}h54M150 ${y0 + 12}h8`, 'none', L.night ? HILL : INK));
    }
    art += stand('bridge', c, 147, by, 1.45);
  } else if (stage === 'kite') {
    // the string runs to a spool pegged in the ground, or to Mumu when Mumu is there
    const gx = L.comp === 'mumu' ? 216 : 234;
    const gy = L.comp === 'mumu' ? G(240) - 22 : G(234) - 9;
    art += group(P(`M126 76Q196 ${n((76 + gy) / 2 + 26)} ${gx} ${n(gy)}`, 'none', c.k));
    if (L.comp !== 'mumu') art += group(P(`M${gx - 5} ${n(gy - 4)}h10v9h-10z`, IVORY, c.o) + P(`M${gx} ${n(gy + 5)}V${n(G(234) + 1)}M${gx - 5} ${n(gy + 0.5)}h10`, 'none', c.o));
    art += motif('kite', c, { x: 62, y: 30, scale: 1 });
  } else if (stage === 'river') art += motif('river', c, { x: 147 - 60 * 1.15, y: G(147) - 50 * 1.15 + 1, scale: 1.15 });
  else if (stage === 'lean') {
    if (L.eave) art += group(eaveSvg(c, (x) => X(x - 26)));
    const rain = [[196, 20], [236, 44], [172, 62], [264, 86], [214, 100], [60, 96], [28, 128], [250, 140], [100, 60], [128, 26]].filter((p) => !near(p, sunAt, 28) && !inBusy(p) && p[1] < G(p[0]) - 20);
    art += group(P(rain.map(([x, y]) => `M${x} ${y}l-4 10`).join(''), 'none', c.k));
    art += stand('umbrella', c, 150, G(147) + 1, 1.2);
  } else if (stage === 'step') {
    if (L.eave) art += group(eaveSvg(c, (x) => X(x - 26)));
    const B = n(span([86, 147, 208]) + 1);
    art += group(P(`M82 ${B - 11}H212V${B + 2}H82Z`, IVORY, c.o) + P(`M100 ${B - 22}H194V${B - 11}H100Z`, IVORY, c.o) + P(`M92 ${B - 4}h14M184 ${B - 4}h16`, 'none', c.d));
    art += stand(hero, c, 147, B - 22, 0.95);
  } else if (stage === 'ground') art += stand(hero, c, 147, G(147) + 1, hero === 'sprout' ? 1.05 : 1.1);

  // --- the companion ---
  let compSvg = '';
  if (L.comp === 'mumu') {
    const base = L.compWhere === 'table' ? (stage === 'room' ? 236 : sillY) : G(compX);
    compSvg = mumu(stage === 'room' ? 244 : stage === 'facade' ? 250 : compX, base + 2, stage === 'room' || stage === 'facade' ? 46 : 54, c);
  } else if (L.compWhere === 'sky') {
    const s = arch || stage === 'room' ? 0.3 : 0.38;
    if (L.comp === 'kite') {
      const fx = floatAt[0];
      const gx2 = fx < 147 ? 26 : 268;
      compSvg = group(P(`M${n(fx - 2)} ${n(floatAt[1] - 4)}Q${n((fx + gx2) / 2 + (fx < 147 ? 10 : -10))} ${n(G(gx2) - 40)} ${gx2} ${n(G(gx2))}`, 'none', c.k)) + motif('kite', c, { x: fx - 68 * s, y: floatAt[1] - 46 * s, scale: s });
    } else compSvg = motif(L.comp, c, { x: floatAt[0] - 60 * s, y: floatAt[1] - 60 * s, scale: s });
  } else if (L.compWhere === 'water') compSvg = stand('boat', c, L.side === 'left' ? 52 : 244, G(240) + 2, 0.32);
  else if (L.comp) {
    const s = COMP_SCALE[L.comp] || 0.42;
    const cc = L.comp === 'lantern' ? { ...c, stand: true } : c;
    const base = L.compWhere === 'table' ? (stage === 'room' ? 236 : sillY) : stage === 'facade' ? 236 : arch && stage === 'sill' ? sillY : G(compX);
    const x = stage === 'room' ? 240 : stage === 'facade' ? 250 : L.compWhere === 'table' || (arch && stage === 'sill') ? (arch ? (L.side === 'left' ? 76 : 220) : L.side === 'left' ? 52 : 242) : compX;
    compSvg = stand(L.comp, cc, x, base + (L.compWhere === 'table' ? 0 : 1), s);
  }

  // --- a sill in front, or the wall the picture is seen through ---
  if (stage === 'sill' && !arch) {
    if (L.eave) art += group(eaveSvg(c, (x) => X(x - 26)));
    art += group(P(`M-10 ${sillY}H${W + 10}V${H + 6}H-10Z`, IVORY, 'none') + P(`M-10 ${sillY + 11}H${W + 10}V${H + 6}H-10Z`, c.face, 'none') + P(`M-10 ${sillY}H${W + 10}`, 'none', c.land) + P(`M-10 ${sillY + 11}H${W + 10}`, 'none', INK, ' stroke-width="1"'));
    art += stand(hero, hero === 'lantern' ? { ...c, stand: true } : c, hero === 'key' ? 152 : 147, sillY, hero === 'teacup' ? 1.15 : hero === 'cat' || hero === 'key' ? 1 : 0.92) + compSvg;
  } else if (arch) {
    if (L.compWhere !== 'table') art += compSvg;
    // the wall, drawn last: the picture is seen through its arched window, which has a sill
    top =
      P(`M-10 -40H${W + 10}V${H + 10}H-10ZM31 ${sillY}V132A116 116 0 0 1 263 132V${sillY}Z`, IVORY, 'none', ' fill-rule="evenodd"') +
      group(P(`M31 ${sillY}V132A116 116 0 0 1 263 132V${sillY}`, 'none', INK) + P(`M23 ${sillY}V132A124 124 0 0 1 271 132V${sillY}`, 'none', INK, ' stroke-width="1"') + P('M139 8L147 0L155 8L147 16Z', c.sun, INK) + P(`M15 ${sillY}H279V${sillY + 10}H15Z`, IVORY, INK) + P(`M40 ${sillY + 21}h36M214 ${sillY + 21}h40`, 'none', INK, ' stroke-width="1"'));
    if (stage === 'sill') top += stand(hero, { ...c, ...(L.night ? { o: HILL } : {}), stand: true }, hero === 'key' ? 151 : 147, sillY, hero === 'teacup' ? 1.05 : hero === 'lantern' ? 1 : 0.92);
    if (L.compWhere === 'table') top += L.comp === 'mumu' ? mumu(L.side === 'left' ? 74 : 222, sillY + 2, 50, { ...c, o: INK }) : compSvg;
  } else if (stage === 'room') {
    // a room: the land is seen through an arched window with a sill, one sash standing open
    const wall = c.pane;
    top =
      P(`M-10 -40H${W + 10}V${H + 10}H-10ZM81 198V92A66 66 0 0 1 213 92V198Z`, wall, 'none', ' fill-rule="evenodd"') +
      group(
        P('M73 198V92A74 74 0 0 1 221 92V198ZM81 198V92A66 66 0 0 1 213 92V198Z', IVORY, INK, ' fill-rule="evenodd"') +
          P('M147 26V198M81 92H213M81 146H147', 'none', INK) +
          P('M213 98L233 106V208L213 198Z', IVORY, INK) +
          P('M217 108L229 113V199L217 193Z', c.sky, INK, ' stroke-width="1"') +
          P('M65 198H229V208H65Z', IVORY, INK) +
          P('M104 198l2-12h13l2 12z', PERSIMMON, INK) +
          P('M112 186c-1-8-6-12-12-12c0 7 5 11 12 12zM113 185c0-8 4-13 11-14c1 8-4 13-11 14z', HILL, INK) +
          P(`M-10 236H${W + 10}V${H + 6}H-10Z`, c.far, 'none') +
          P(`M-10 236H${W + 10}`, 'none', INK) +
          P('M24 250h40M196 252h30', 'none', INK, ' stroke-width="1"')
      ) +
      compSvg;
  } else if (stage === 'facade') {
    // the front of a house at night, with one window lit from inside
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
        P('M172 214l2-11h12l2 11z', PERSIMMON, INK) +
        P('M180 203c-1-7-5-11-11-11c0 6 4 10 11 11zM181 202c0-7 4-12 10-13c1 7-3 12-10 13z', HILL, INK) +
        P(`M-10 236H${W + 10}V${H + 6}H-10Z`, JADE, 'none') +
        P(`M-10 236H${W + 10}`, 'none', HILL) +
        P('M30 250h36M120 254h44', 'none', HILL, ' stroke-width="1"')
    );
    art += compSvg;
  } else art += compSvg;
  art += top;
  // the header strip takes the wall's colour where there is a wall
  const strip = arch ? IVORY : stage === 'room' ? c.pane : c.sky;
  return { art, sky: c.sky, strip, time: L.time, night: L.night, onSky: !arch && stage !== 'room', frame: L.frame, accent: L.accent, L };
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
// The card on paper inside one hill-green hairline, the reading beside or under it as one
// printed slip, and a small hanko and wordmark at the foot. Only fixed text goes in; the
// person's own words appear only when they ask for the colophon (text.words).
export function shareSvg(spec, text, { tall = true, reading = '', readingLabel = '', stepLabel = '', step = '', footer = '', note = '', brand = '' } = {}) {
  const Wd = 1080;
  const Hd = tall ? 1920 : 1440;
  const cw = tall ? 700 : 500;
  const ch = (cw * CARD_H) / CARD_W;
  const cx = tall ? (Wd - cw) / 2 : 84;
  const cy = tall ? 118 : (Hd - 150 - ch) / 2 + 30;
  const face = faceSvg(spec, { ...text, label: '' }, { width: cw, idPrefix: 's' }).replace('<svg ', `<svg x="${cx}" y="${cy}" `);
  // the slip: under the card in the story, in the column beside it in the post
  const slipW = tall ? 620 : 380;
  const sx = tall ? (Wd - slipW) / 2 : cx + cw + 62;
  const pad = tall ? 40 : 0;
  const room = tall ? Hd - (cy + ch) - 250 : ch - 20;
  let size = tall ? 32 : 30;
  let rl = [];
  let sl = [];
  let lh = 0;
  let need = 0;
  const label = Math.round(size * 0.8);
  for (; size >= 18; size -= 2) {
    lh = Math.round(size * 1.62);
    rl = wrapLine(reading, (slipW - pad * 2) / size);
    sl = wrapLine(step, (slipW - pad * 2) / size);
    need = (readingLabel ? lh : 0) + rl.length * lh + 30 + lh + sl.length * lh + (tall ? pad + 26 : 0);
    if (need <= room) break;
  }
  const sy = tall ? cy + ch : cy + (ch - need) / 2;
  let y = sy + (tall ? 30 : 0) + size * 0.9;
  let body = '';
  if (readingLabel) {
    body += `<text x="${sx + pad}" y="${y}" font-family="${F_NAME}" font-weight="700" font-size="${label}" fill="${JADE}">${esc(readingLabel)}</text>`;
    y += lh;
  }
  for (const l of rl) {
    body += `<text x="${sx + pad}" y="${y}" font-family="${F_BODY}" font-size="${size}" fill="${INK}">${esc(l)}</text>`;
    y += lh;
  }
  const rule = y - lh + size * 0.95;
  body += `<path d="M${sx + pad} ${rule}H${sx + slipW - pad}" stroke="${HILL}" stroke-width="2" stroke-dasharray="2 10" stroke-linecap="round"/>`;
  y = rule + 30 + size * 0.75;
  body += `<text x="${sx + pad}" y="${y}" font-family="${F_NAME}" font-weight="700" font-size="${label}" fill="${JADE}">${esc(stepLabel)}</text>`;
  y += lh;
  for (const l of sl) {
    body += `<text x="${sx + pad}" y="${y}" font-family="${F_BODY}" font-size="${size}" fill="${INK}">${esc(l)}</text>`;
    y += lh;
  }
  // the story's slip hangs from the card: one ivory strip, no line where they meet
  const slip = tall ? `<path d="M${sx} ${sy - 2}V${sy + need}H${sx + slipW}V${sy - 2}" fill="${IVORY}" stroke="${HILL}" stroke-width="2"/>` : '';
  // the foot: a small hanko, the wordmark, then one quiet line
  const fy = Hd - (tall ? 150 : 112);
  const mark = `<text x="${Wd / 2 + 24}" y="${fy + 30}" text-anchor="middle" font-family="${F_NUM}" font-weight="800" font-size="34" letter-spacing="-0.6" fill="${INK}">Murmur${brand ? `<tspan font-family="${F_NAME}" font-weight="700" font-size="22" letter-spacing="1.3" dx="14">${esc(brand)}</tspan>` : ''}</text>`;
  const markW = 34 * 3.65 + (brand ? 14 + ems(brand) * 23.5 : 0);
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${Wd} ${Hd}" width="${Wd}" height="${Hd}">` +
    `<rect width="${Wd}" height="${Hd}" fill="${PAPER}"/>` +
    `<rect x="28.5" y="28.5" width="${Wd - 57}" height="${Hd - 57}" fill="none" stroke="${HILL}" stroke-width="1"/>` +
    slip +
    face +
    body +
    hanko(n(Wd / 2 + 24 - markW / 2 - 50), fy + 2, text.seal, 36) +
    mark +
    `<text x="${Wd / 2}" y="${fy + 74}" text-anchor="middle" font-family="${F_BODY}" font-size="22" fill="${MUTED}">${esc([note.replace(/[。.]$/, ''), footer].filter(Boolean).join('  ·  '))}</text>` +
    '</svg>'
  );
}
