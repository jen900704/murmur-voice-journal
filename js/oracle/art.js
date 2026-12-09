// 五詞心籤 / Five-word card: the drawing (2026-12-08). One card is a 5:7 printed object, 310 by
// 434: an ivory stock with an 8px mat, an art plate (294 by 298: a 28px header strip over a
// 294 by 270 illustration) and a title plate (294 by 120). The picture is built from five
// layers, each chosen by the caller (js/oracle/card.js):
//
//   time     dawn, day, dusk, night: the sky, the ground and the sun or moon
//   horizon  hill, peaks, water, arch, terrace: the shape of the ground
//   hero     the main motif, a 120 box standing on the ground or floating over it
//   comp     a small companion motif, or a tiny Mumu
//   frame    the plate's ornament: a second hairline, corner brackets, registration marks or
//            a scalloped canopy
//
// Flat fills from the frozen palette and one 1.75px line. Every colour is written into the
// drawing because the card is also exported as a PNG, and because it is a printed thing: it
// keeps its daylight paper in the dark theme, like the postcards. No gradients, shadows or
// see-through paint, and nothing is turned by a transform (the paths are drawn where they
// stand), so the same markup is safe inside the next-step cards (tests/paths.test.mjs).
// Pure functions; runs in Node.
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

// sky, ground, far (a second ground tone), mid (a tone for a motif that must not vanish into
// the ground), sun (the celestial colour), line (the line where it faces the sky)
export const TIMES = ['dawn', 'day', 'dusk', 'night'];
const PALETTE = {
  dawn: { sky: FIELD, ground: HILL, far: BLOSSOM, mid: SAGE, sun: MARIGOLD, line: INK, pane: SAGE },
  day: { sky: SAGE, ground: JADE, far: HILL, mid: HILL, sun: MARIGOLD, line: INK, pane: FIELD },
  dusk: { sky: BUTTER, ground: JADE, far: BLOSSOM, mid: HILL, sun: PERSIMMON, line: INK, pane: SAGE },
  night: { sky: INK, ground: JADE, far: MUTED, mid: HILL, sun: BUTTER, line: BUTTER, pane: BUTTER },
};
export const HORIZONS = ['hill', 'peaks', 'water', 'arch', 'terrace'];
export const FRAMES = ['hairline', 'brackets', 'marks', 'scallop'];

const SW = 1.75;
const n = (x) => Math.round(x * 100) / 100;

// ---------- motifs ----------
// Each is drawn in a 120 box. `c` carries the colours: o (the outline against the sky), d (a
// detail line on a light fill, always ink), k (an open stroke in the air), and the palette.
// base: where it touches the ground (y in the box); float: it hangs in the air instead.
// sink: how far the base goes below the ground line (a hull sits in the water).
const P = (d, fill, stroke, w = '') => `<path d="${d}" fill="${fill}" stroke="${stroke}"${w}/>`;
const star = (x, y, r, fill, stroke) => {
  const q = r * 0.3;
  return P(`M${n(x)} ${n(y - r)}L${n(x + q)} ${n(y - q)}L${n(x + r)} ${n(y)}L${n(x + q)} ${n(y + q)}L${n(x)} ${n(y + r)}L${n(x - q)} ${n(y + q)}L${n(x - r)} ${n(y)}L${n(x - q)} ${n(y - q)}Z`, fill, stroke);
};

const MOTIFS = {
  moon: {
    float: true,
    draw: (c) =>
      P('M72 16A40 40 0 1 0 104 78A31 31 0 1 1 72 16Z', c.time === 'night' ? BUTTER : MARIGOLD, c.o) +
      star(92, 36, 8, c.time === 'night' ? MARIGOLD : IVORY, c.o) +
      star(24, 92, 6, c.time === 'night' ? IVORY : MARIGOLD, c.o),
  },
  boat: {
    base: 106,
    sink: 5,
    draw: (c) =>
      P('M60 88V22', 'none', c.o) +
      P('M65 30V80H100Z', BLOSSOM, c.o) +
      P('M55 42V80H30Z', IVORY, c.o) +
      P('M60 22l13 4.5l-13 4.5z', MARIGOLD, c.o) +
      P('M18 88H102L90 106H32Z', IVORY, c.o) +
      P('M28 96H94', 'none', c.d),
  },
  window: {
    base: 114,
    draw: (c) =>
      P('M28 106V52A32 32 0 0 1 92 52V106Z', IVORY, c.o) +
      P('M37 106V53A23 23 0 0 1 83 53V106Z', c.pane, c.d) +
      P('M60 30V106M37 70H83', 'none', c.d) +
      P('M69 106l1.5-9h9l1.5 9z', PERSIMMON, c.d) +
      P('M74.5 97c-1-6-5-9-9-9c0 5 4 8 9 9zM75 96c0-6 3-10 8-11c1 6-3 10-8 11z', HILL, c.d) +
      P('M22 106H98V114H22Z', IVORY, c.o),
  },
  key: {
    float: true,
    draw: (c) =>
      P('M56 52H64V108H56Z', IVORY, c.o) +
      P('M64 84H76V91H64ZM64 96H72V103H64Z', MARIGOLD, c.o) +
      P('M60 16A18 18 0 1 1 60 52A18 18 0 1 1 60 16Z', BUTTER, c.o) +
      P('M60 26A8 8 0 1 1 60 42A8 8 0 1 1 60 26Z', c.sky, c.o) +
      P('M46 22C36 14 28 18 24 28', 'none', c.k) +
      P('M24 28l-7 9l11 3z', BLOSSOM, c.o),
  },
  bird: {
    base: 110,
    draw: (c) =>
      P('M50 92V110M62 93V110M45 110H55M57 110H67', 'none', c.k) +
      P('M20 82C14 86 8 86 4 82C14 78 20 70 24 62C28 44 46 36 62 40C68 30 80 26 90 30C98 33 100 42 98 48C98 72 82 94 56 94C42 94 28 90 20 82Z', IVORY, c.o) +
      P('M98 42L110 46L98 51Z', MARIGOLD, c.o) +
      P('M32 62C42 52 60 52 70 62C64 78 44 80 32 62Z', c.time === 'day' ? FIELD : SAGE, c.d) +
      P('M40 64C46 60 54 60 60 64', 'none', c.d) +
      `<circle cx="86" cy="42" r="2.2" fill="${INK}"/>`,
  },
  lantern: {
    float: true,
    draw: (c) =>
      P('M60 6V20M60 100V112', 'none', c.k) +
      P('M38 54A22 22 0 0 1 82 54V68A22 22 0 0 1 38 68Z', BUTTER, c.o) +
      P('M51 34Q44 61 51 88M69 34Q76 61 69 88', 'none', c.d) +
      P('M60 50A11 11 0 1 1 60 72A11 11 0 1 1 60 50Z', MARIGOLD, c.d) +
      P('M46 22H74V33H46ZM46 89H74V100H46Z', JADE, c.o) +
      `<circle cx="60" cy="114" r="3.6" fill="${PERSIMMON}" stroke="${c.o}"/>`,
  },
  sprout: {
    base: 112,
    draw: (c) =>
      P('M60 92V50', 'none', c.o) +
      P('M60 64C42 66 28 54 26 36C44 32 58 44 60 64Z', HILL, c.o) +
      P('M60 54C74 54 88 42 90 24C74 22 60 34 60 54Z', c.time === 'dawn' ? IVORY : HILL, c.o) +
      P('M36 43C44 46 52 54 60 64M82 30C74 34 66 44 60 54', 'none', c.d) +
      P('M20 112A40 26 0 0 1 100 112Z', c.ground === JADE ? IVORY : JADE, c.o),
  },
  bridge: {
    base: 110,
    sink: 3,
    draw: (c) =>
      P('M10 86V104M110 86V104M38 67V80M82 67V80M60 62V76', 'none', c.o) +
      P('M8 88C34 54 86 54 112 88', 'none', c.o) +
      P('M4 110V102C36 66 84 66 116 102V110H94A34 26 0 0 0 26 110Z', IVORY, c.o) +
      P('M12 100C40 74 80 74 108 100', 'none', c.d),
  },
  stairs: {
    base: 112,
    draw: (c) =>
      `<circle cx="93" cy="22" r="11" fill="${c.sun === MARIGOLD ? MARIGOLD : c.time === 'night' ? MARIGOLD : MARIGOLD}" stroke="${c.o}"/>` +
      P('M12 112V94H34V76H56V58H78V40H106V112Z', IVORY, c.o) +
      P('M34 94H106M56 76H106M78 58H106', 'none', c.d),
  },
  teacup: {
    base: 112,
    draw: (c) =>
      P('M50 50C43 43 57 35 50 26M70 50C63 43 77 35 70 26', 'none', c.k) +
      P('M34 60H86L81 100Q60 108 39 100Z', IVORY, c.o) +
      P('M34 60H86L84.2 75H35.8Z', HILL, c.d) +
      P('M46 103H74V112H46Z', IVORY, c.o) +
      P('M24 112H96', 'none', c.o),
  },
  kite: {
    float: true,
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
    base: 110,
    draw: (c) =>
      P('M22 18l-3 8M100 14l-3 8M110 34l-3 8', 'none', c.k) +
      P('M60 62V98A7.5 7.5 0 0 1 45 98', 'none', c.o) +
      P('M12 64A48 46 0 0 1 108 64Q92 53 76 64Q60 53 44 64Q28 53 12 64Z', BLOSSOM, c.o) +
      P('M60 18Q47 38 44 64M60 18Q73 38 76 64', 'none', c.d) +
      P('M60 18V11', 'none', c.o),
  },
  door: {
    base: 112,
    draw: (c) =>
      P('M28 112V48A32 32 0 0 1 92 48V112Z', IVORY, c.o) +
      P('M37 112V49A23 23 0 0 1 83 49V112Z', c.time === 'dusk' ? BLOSSOM : c.time === 'night' ? MARIGOLD : BUTTER, c.d) +
      P('M37 112V49A23 23 0 0 1 60 26L70 34V112Z', JADE, c.d) +
      `<circle cx="62" cy="76" r="2.8" fill="${MARIGOLD}" stroke="${c.d}"/>` +
      P('M20 112H100', 'none', c.o),
  },
  mountain: {
    base: 112,
    draw: (c) =>
      P('M66 112L92 62Q97 55 102 62L120 100V112Z', c.far === c.sky ? c.mid : c.far, c.o) +
      P('M2 112L48 28Q56 18 64 28L110 112Z', c.mid, c.o) +
      P('M34.3 53L48 28Q56 18 64 28L77.7 53L68 46L57 58L46 46Z', IVORY, c.d),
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
      P('M50 50C66 62 30 70 44 86C58 100 18 108 14 132H112C108 112 80 104 86 86C92 70 60 62 72 50Z', IVORY, c.d) +
      P('M52 72h12M56 96h16M40 116h18M74 122h14', 'none', c.d),
  },
  cat: {
    base: 112,
    draw: (c) =>
      P('M84 104C102 104 108 90 100 80', 'none', c.o, ' stroke-width="5"') +
      P('M34 112C26 90 30 68 44 60L40 36L56 48Q60 47 64 48L80 36L76 60C90 68 94 90 86 112Z', IVORY, c.o) +
      P('M44.5 44.5L52 50L46 55ZM75.5 44.5L68 50L74 55Z', BLOSSOM, c.d) +
      P('M48 68q4 -4 8 0M64 68q4 -4 8 0M57 76q3 3 6 0', 'none', c.d) +
      P('M58.3 73h3.4l-1.7 2z', PERSIMMON, PERSIMMON) +
      P('M50 112V98M70 112V98', 'none', c.d),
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
    float: true,
    draw: (c) =>
      P('M22 102C16 58 52 22 102 18C104 66 68 104 22 102Z', HILL, c.o) +
      P('M22 102L88 32M44 80H70M44 80V54M62 62H84M62 62V40', 'none', c.d) +
      P('M22 102L12 112', 'none', c.o),
  },
  compass: {
    float: true,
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
};
export const MOTIF_NAMES = Object.keys(MOTIFS);
// the sixteen that can lead a five-word card (each has names, lines, readings and steps)
export const HERO_NAMES = MOTIF_NAMES.slice(0, 16);
export const isFloat = (name) => !!(MOTIFS[name] && MOTIFS[name].float);

function motif(name, c, { x, y, scale }) {
  const m = MOTIFS[name];
  if (!m) return '';
  // the line keeps its 1.75px at any size
  return `<g transform="translate(${n(x)} ${n(y)}) scale(${n(scale)})" fill="none" stroke-width="${n(SW / scale)}" stroke-linecap="round" stroke-linejoin="round">${m.draw(c)}</g>`;
}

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

// ---------- the ground ----------
// Each horizon gives: back (drawn before the hero), front (after it), where the hero and a
// standing companion rest, and where things in the air may go.
const W = 294;
const H = 270;
function horizon(kind, c, { heroName, compStands }) {
  const g = c.ground;
  const top = (d) => P(d, 'none', c.line);
  const air = { sunR: [238, 60], sunL: [56, 60], float: [62, 70], floatScale: 0.4, stars: [[112, 36], [190, 30], [28, 118], [268, 110], [150, 54], [268, 34]] };
  if (kind === 'peaks') {
    return {
      ...air,
      back:
        P('M-30 200L50 116Q60 106 70 116L150 200Z', c.far, c.line) +
        P('M120 200L220 92Q231 81 242 92L330 200Z', c.far, c.line) +
        (c.time === 'night' ? '' : P('M205.6 108L220 92Q231 81 242 92L255.5 108L243 103L231 114L219 103Z', IVORY, c.line)) +
        P(`M0 196H${W}V${H}H0Z`, g, 'none') +
        top(`M0 196H${W}`),
      hero: 196,
      comp: 203,
      low: null,
      stars: [[112, 36], [24, 60], [28, 118], [150, 30], [270, 150], [100, 70]],
    };
  }
  if (kind === 'water') {
    // open water for what floats on it; a low sandbar for what has to stand
    const onWater = ['boat', 'bridge', 'river'].includes(heroName) || isFloat(heroName);
    const bar = !onWater ? P('M30 200C70 186 236 186 280 200Z', c.far, c.line) : compStands ? P('M198 200C212 190 264 190 282 200Z', c.far, c.line) : '';
    return {
      ...air,
      back: P(`M0 198H${W}V${H}H0Z`, g, 'none') + top(`M0 198H${W}`) + bar + P('M20 220H76M150 234H250M52 252H150', 'none', g === JADE ? HILL : IVORY),
      hero: onWater ? 198 : 191,
      comp: !onWater ? 193 : 194,
      low: [44, 198],
    };
  }
  if (kind === 'arch') {
    return {
      ...air,
      back: P(`M0 200H${W}V${H}H0Z`, g, 'none') + top(`M0 200H${W}`) + P('M60 226H112M176 244H240', 'none', g === JADE ? HILL : IVORY),
      // the wall, drawn last: the picture is seen through its arch
      wall:
        P(`M-10 -40H${W + 10}V${H + 10}H-10ZM31 ${H + 10}V132A116 116 0 0 1 263 132V${H + 10}Z`, IVORY, 'none', ' fill-rule="evenodd"') +
        P(`M31 ${H}V132A116 116 0 0 1 263 132V${H}`, 'none', INK) +
        P(`M23 ${H}V132A124 124 0 0 1 271 132V${H}`, 'none', INK, ' stroke-width="1"') +
        P('M139 8L147 0L155 8L147 16Z', c.sun, INK),
      hero: 200,
      comp: 206,
      compX: 224,
      low: null,
      sunR: [200, 76],
      sunL: [94, 76],
      float: [228, 160],
      floatScale: 0.32,
      stars: [[120, 40], [176, 36], [72, 110], [226, 108], [147, 58], [60, 150]],
      walled: true,
    };
  }
  if (kind === 'terrace') {
    return {
      ...air,
      back:
        P(`M0 184H96V177H${W}V${H}H0Z`, c.far, 'none') +
        top(`M0 184H96V177H${W}`) +
        P(`M0 206H52V200H${W}V${H}H0Z`, g, 'none') +
        top(`M0 206H52V200H${W}`) +
        P(`M0 242H132V233H${W}`, 'none', g === JADE ? HILL : INK) +
        P('M24 224H52M166 252H250M30 258H96', 'none', g === JADE ? HILL : IVORY),
      hero: 200,
      comp: 207,
      low: [44, 182],
    };
  }
  // hill
  return {
    ...air,
    back: P(`M0 204C70 186 200 186 ${W} 202V${H}H0Z`, g, 'none') + top(`M0 204C70 186 200 186 ${W} 202`) + P('M36 232q10 -6 20 0M208 246q10 -6 20 0M120 256q10 -6 20 0', 'none', g === JADE ? HILL : IVORY),
    hero: 192.5,
    comp: 196,
    low: [44, 199],
  };
}

function sunOrMoon(c, at, { stars, heroName, compName, floatAt }) {
  const [x, y] = at;
  let out = '';
  if (c.time === 'night') {
    const near = (p, q, r) => Math.abs(p[0] - q[0]) < r && Math.abs(p[1] - q[1]) < r;
    const free = stars.filter((s) => !near(s, at, 34) && !(floatAt && near(s, floatAt, 40)));
    free.slice(0, 3).forEach(([sx, sy], i) => (out += star(sx, sy, i === 0 ? 6 : 4.5, i === 1 ? MARIGOLD : IVORY, 'none')));
    // one moon in a picture: when the moon is the motif, the sky keeps only its stars
    if (heroName !== 'moon' && compName !== 'moon') out += P(`M${n(x + 5)} ${n(y - 17)}A18 18 0 1 0 ${n(x + 18)} ${n(y + 6)}A14 14 0 1 1 ${n(x + 5)} ${n(y - 17)}Z`, BUTTER, 'none');
    return out;
  }
  // the steps already climb to their own sun
  if (heroName === 'stairs') return '';
  return `<circle cx="${n(x)}" cy="${n(y)}" r="16" fill="${c.sun}" stroke="${c.line}"/>`;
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
// spec: { time, horizon, hero, comp (a motif name, 'mumu' or null), frame, sunSide (0 or 1), low (bool) }
// Returns the picture alone, in the plate's own 294 by 298 box (the header strip is its top 28).
let uid = 0;
function plate(spec) {
  const time = TIMES.includes(spec.time) ? spec.time : 'day';
  const pal = PALETTE[time];
  const c = { ...pal, time, o: pal.line, d: INK, k: pal.line };
  const heroName = MOTIFS[spec.hero] ? spec.hero : 'sprout';
  let compName = spec.comp === 'mumu' || MOTIFS[spec.comp] ? spec.comp : null;
  if (compName === heroName) compName = null;
  const compFloats = !!compName && compName !== 'mumu' && isFloat(compName);
  const hz = horizon(HORIZONS.includes(spec.horizon) ? spec.horizon : 'hill', c, { heroName, compStands: !!compName && !compFloats });
  const hero = MOTIFS[heroName];
  const cWall = hz.walled ? { ...c, o: INK, k: INK } : c;
  // the sun or moon: low on the left at dawn and dusk when the ground allows, else high on the
  // side that is free
  const side = compFloats && !hz.walled ? 1 : spec.sunSide ? 1 : 0;
  const lowOk = hz.low && spec.low && (time === 'dawn' || time === 'dusk');
  // inside the arch a hanging motif leaves room only at the top
  const sunAt = hz.walled && hero.float ? [147, 48] : lowOk ? hz.low : side ? hz.sunR : hz.sunL;
  const floatAt = compFloats ? hz.float : null;
  let art = sunOrMoon(c, sunAt, { stars: hz.stars, heroName, compName, floatAt });
  art += hz.back;
  // the hero: a 120 box, standing on the ground or hanging over it
  const hs = hero.float && hz.walled ? 1 : hero.float || heroName === 'river' || hz.walled ? 1.1 : 1.2;
  const hx = 147 - 60 * hs;
  const hy = hero.float ? (hz.walled ? 136 : 112) - 60 * hs : hz.hero - ((hero.base || 112) - (hero.sink || 0)) * hs;
  art += motif(heroName, c, { x: hx, y: hy, scale: hs });
  if (compName === 'mumu') art += mumu(hz.compX || 240, hz.comp + 2, 54, c);
  else if (compName) {
    const m = MOTIFS[compName];
    const s = compFloats ? hz.floatScale : 0.42;
    if (compFloats) art += motif(compName, c, { x: floatAt[0] - 60 * s, y: floatAt[1] - 60 * s, scale: s });
    else art += motif(compName, c, { x: (hz.compX || 242) - 60 * s, y: hz.comp - ((m.base || 112) - (m.sink || 0) * 0.4) * s, scale: s });
  }
  if (hz.wall) art += hz.wall;
  return { art, sky: pal.sky, time, walled: !!hz.walled, cWall, line: pal.line };
}

function ornament(kind, x, y, w, h, line) {
  if (kind === 'hairline') return `<rect x="${x + 5}" y="${y + 5}" width="${w - 10}" height="${h - 10}" fill="none" stroke="${line}" stroke-width="1"/>`;
  if (kind === 'brackets') {
    const i = 7;
    const l = 10;
    const a = x + i;
    const b = y + i;
    const r = x + w - i;
    const t = y + h - i;
    return `<path fill="none" stroke="${line}" stroke-width="${SW}" stroke-linecap="square" d="M${a} ${b + l}V${b}H${a + l}M${r - l} ${b}H${r}V${b + l}M${r} ${t - l}V${t}H${r - l}M${a + l} ${t}H${a}V${t - l}"/>`;
  }
  if (kind === 'marks') {
    let out = '';
    for (const [cx, cy] of [[x, y], [x + w, y], [x, y + h], [x + w, y + h]]) out += `<circle cx="${cx}" cy="${cy}" r="4.2" fill="${IVORY}" stroke="${INK}" stroke-width="1.2"/><path d="M${cx - 7.5} ${cy}h15M${cx} ${cy - 7.5}v15" fill="none" stroke="${INK}" stroke-width="1.2"/>`;
    return out;
  }
  if (kind === 'scallop') {
    const k = 14;
    const step = w / k;
    let d = `M${x} ${y}`;
    for (let i = 0; i < k; i++) d += `a${n(step / 2)} 7 0 0 0 ${n(step)} 0`;
    return `<path d="${d}Z" fill="${IVORY}" stroke="${INK}" stroke-width="${SW}" stroke-linejoin="round"/>`;
  }
  return '';
}

// The picture alone, without words (the next-step cards' small pictures and their grid).
const frameFor = (spec, walled) => (walled && spec.frame === 'hairline' ? 'brackets' : spec.frame);
export function artSvg(spec, { size = 132 } = {}) {
  const id = `oc${++uid}`;
  const p = plate(spec);
  const h = n((size * 298) / 294);
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 294 298" width="${size}" height="${h}" class="oc-art" aria-hidden="true" focusable="false">` +
    `<clipPath id="${id}"><rect width="294" height="298"/></clipPath>` +
    `<g clip-path="url(#${id})"><rect width="294" height="298" fill="${p.sky}"/><g transform="translate(0 28)">${p.art}</g></g>` +
    ornament(frameFor(spec, p.walled) === 'marks' ? 'brackets' : frameFor(spec, p.walled), 0, 0, 294, 298, p.walled ? INK : p.line) +
    `<rect x="0.9" y="0.9" width="292.2" height="296.2" fill="none" stroke="${INK}" stroke-width="${SW}"/>` +
    '</svg>'
  );
}

// ---------- words on the card ----------
const esc = (s) => String(s).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
const CJK = /[⺀-鿿豈-﫿＀-￯]/;
// rough width in ems: a CJK character is one, Latin letters by their shape
export function ems(str) {
  let sum = 0;
  for (const ch of String(str)) sum += CJK.test(ch) ? 1 : /[MW@%mw]/.test(ch) ? 0.9 : /[A-Z0-9ñ]/.test(ch) ? 0.66 : /[\s.,:;'|!¡iljtfí]/.test(ch) ? 0.32 : 0.56;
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
export const FONTS = { F_NAME, F_BODY, F_NUM };
const DOTS = [JADE, HILL, BLOSSOM, MARIGOLD, PERSIMMON, MUTED];

// The hanko: a persimmon square with two characters set upright, or a sprout where the
// language has no such pair.
function hanko(x, y, seal) {
  const box = `<rect x="${x}" y="${y}" width="20" height="20" rx="2" fill="${IVORY}" stroke="${PERSIMMON}" stroke-width="1.5"/>`;
  const chars = [...String(seal || '')];
  if (chars.length === 2 && CJK.test(seal)) {
    return `<g class="oc-hanko">${box}<text x="${x + 10}" y="${y + 8.6}" text-anchor="middle" font-family="${F_NAME}" font-weight="700" font-size="7.6" fill="${PERSIMMON}">${esc(chars[0])}</text><text x="${x + 10}" y="${y + 17}" text-anchor="middle" font-family="${F_NAME}" font-weight="700" font-size="7.6" fill="${PERSIMMON}">${esc(chars[1])}</text></g>`;
  }
  return `<g class="oc-hanko">${box}<path fill="none" stroke="${PERSIMMON}" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" d="M${x + 10} ${y + 16}v-6.5M${x + 10} ${y + 11}c-3.4 .2-5.6-1.8-6-5c3.4-.2 5.6 1.8 6 5zM${x + 10} ${y + 9.5}c.3-3 2.4-4.8 5.6-4.6c-.3 3-2.4 4.8-5.6 4.6z"/></g>`;
}

// The whole card.
//   spec: the picture (see plate) plus { no (1 to 365), dots: [0..5 colour indices] }
//   text: { name, line, seal, label } (label: the accessible name, already escaped by this function)
export function faceSvg(spec, text = {}, { width = CARD_W, idPrefix = '' } = {}) {
  const id = `${idPrefix}oc${++uid}`;
  const p = plate(spec);
  const X = 8;
  const Y = 8;
  const numColor = p.walled || p.time !== 'night' ? INK : BUTTER;
  const no = String(Math.max(1, Math.min(999, spec.no || 1))).padStart(3, '0');
  // the name: 22px, set wider apart in CJK; made smaller only when it would not fit
  const name = String(text.name || '');
  const cjk = CJK.test(name);
  const track = cjk ? 0.14 : 0.03;
  const count = [...name].length;
  const nameEms = ems(name) + track * Math.max(0, count - 1);
  const nameSize = Math.min(22, Math.floor((250 / Math.max(nameEms, 1)) * 10) / 10);
  const lines = wrapLine(text.line || '', 226 / 13).slice(0, 3);
  const many = lines.length > 2;
  const nameY = lines.length ? (many ? 340 : lines.length === 2 ? 345 : 352) : 372;
  const lineY = nameY + (many ? 21 : 24);
  const lh = many ? 17.5 : 19;
  const dots = (spec.dots || [0, 1, 2, 3, 4]).slice(0, 5).map((d, i) => `<circle cx="${22 + i * 9}" cy="414" r="2" fill="${DOTS[d % DOTS.length]}"/>`).join('');
  const height = n((width * CARD_H) / CARD_W);
  const label = text.label ? ` role="img" aria-label="${esc(text.label)}"` : ' aria-hidden="true"';
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${CARD_W} ${CARD_H}" width="${width}" height="${height}" class="oc-face-svg"${label} focusable="false">` +
    `<rect x="0.9" y="0.9" width="${CARD_W - 1.8}" height="${CARD_H - 1.8}" rx="6" fill="${IVORY}" stroke="${INK}" stroke-width="${SW}"/>` +
    `<clipPath id="${id}"><rect x="${X}" y="${Y}" width="294" height="298"/></clipPath>` +
    `<g clip-path="url(#${id})"><rect x="${X}" y="${Y}" width="294" height="298" fill="${p.sky}"/><g transform="translate(${X} ${Y + 28})">${p.art}</g></g>` +
    ornament(frameFor(spec, p.walled) === 'marks' ? '' : frameFor(spec, p.walled), X, Y, 294, 298, p.walled ? INK : p.line) +
    `<rect x="${X}" y="${Y}" width="294" height="298" fill="none" stroke="${INK}" stroke-width="${SW}"/>` +
    (spec.frame === 'marks' ? ornament('marks', X, Y, 294, 298, INK) : '') +
    `<text x="${spec.frame === 'brackets' || spec.frame === 'hairline' ? 26 : 22}" y="${spec.frame === 'scallop' ? 33 : 30}" font-family="${F_NUM}" font-weight="800" font-size="13" letter-spacing="1.04" fill="${numColor}">No. ${no}</text>` +
    timeGlyph(p.time, spec.frame === 'brackets' || spec.frame === 'hairline' ? 270 : 274, spec.frame === 'scallop' ? 21 : 18, numColor) +
    (name ? `<text class="oc-name" x="${n(155 + (track * nameSize) / 2)}" y="${nameY}" text-anchor="middle" font-family="${F_NAME}" font-weight="700" font-size="${nameSize}" letter-spacing="${n(track * nameSize)}" fill="${INK}">${esc(name)}</text>` : '') +
    lines.map((l, i) => `<text class="oc-line" x="155" y="${n(lineY + i * lh)}" text-anchor="middle" font-family="${F_BODY}" font-size="13" fill="${MUTED}">${esc(l)}</text>`).join('') +
    dots +
    hanko(270, 398, text.seal) +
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
// The card on paper with the reading under it. Only fixed text goes in: the person's own
// words are never drawn here.
export function shareSvg(spec, text, { tall = true, reading = '', stepLabel = '', step = '', footer = '', note = '' } = {}) {
  const Wd = 1080;
  const Hd = tall ? 1920 : 1440;
  const cw = tall ? 780 : 560;
  const ch = (cw * CARD_H) / CARD_W;
  const cx = (Wd - cw) / 2;
  const cy = tall ? 120 : 56;
  const face = faceSvg(spec, { ...text, label: '' }, { width: cw, idPrefix: 's' }).replace('<svg ', `<svg x="${cx}" y="${cy}" `);
  const slipW = tall ? 780 : 860;
  const sx = (Wd - slipW) / 2;
  const sy = cy + ch + (tall ? 44 : 30);
  const pad = tall ? 44 : 34;
  const room = Hd - sy - (tall ? 150 : 96);
  let size = tall ? 34 : 30;
  let rl = [];
  let sl = [];
  let lh = 0;
  let need = 0;
  for (; size >= 18; size -= 2) {
    lh = Math.round(size * 1.62);
    rl = wrapLine(reading, (slipW - pad * 2) / size);
    sl = wrapLine(step, (slipW - pad * 2) / size);
    need = pad + rl.length * lh + 26 + lh + sl.length * lh + pad - 10;
    if (need <= room) break;
  }
  let y = sy + pad + size * 0.9;
  let body = '';
  for (const l of rl) {
    body += `<text x="${sx + pad}" y="${y}" font-family="${F_BODY}" font-size="${size}" fill="${INK}">${esc(l)}</text>`;
    y += lh;
  }
  const rule = y - lh + size * 0.9;
  body += `<path d="M${sx + pad} ${rule}H${sx + slipW - pad}" stroke="${SAGE}" stroke-width="2"/>`;
  y = rule + 26 + size * 0.75;
  body += `<text x="${sx + pad}" y="${y}" font-family="${F_NAME}" font-weight="700" font-size="${Math.round(size * 0.86)}" fill="${JADE}">${esc(stepLabel)}</text>`;
  y += lh;
  for (const l of sl) {
    body += `<text x="${sx + pad}" y="${y}" font-family="${F_BODY}" font-size="${size}" fill="${INK}">${esc(l)}</text>`;
    y += lh;
  }
  const slipH = need;
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${Wd} ${Hd}" width="${Wd}" height="${Hd}">` +
    `<rect width="${Wd}" height="${Hd}" fill="${PAPER}"/>` +
    face +
    `<rect x="${sx}" y="${sy}" width="${slipW}" height="${slipH}" fill="${IVORY}" stroke="${HILL}" stroke-width="2"/>` +
    `<path d="M${sx} ${sy}H${sx + slipW}" stroke="${JADE}" stroke-width="4" stroke-dasharray="14 10"/>` +
    body +
    `<text x="${Wd / 2}" y="${Hd - (tall ? 92 : 58)}" text-anchor="middle" font-family="${F_BODY}" font-size="${tall ? 26 : 22}" fill="${MUTED}">${esc(note)}</text>` +
    `<text x="${Wd / 2}" y="${Hd - (tall ? 50 : 24)}" text-anchor="middle" font-family="${F_BODY}" font-size="${tall ? 26 : 22}" fill="${MUTED}">${esc(footer)}</text>` +
    '</svg>'
  );
}
