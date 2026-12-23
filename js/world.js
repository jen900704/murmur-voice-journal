// Mumu's hill: the small illustrated scenes behind the feature pages. Quiet on purpose
// (靜圓方, 2026-11-29): a scene has two to four shapes and at most three colours, and the
// colours come from the page's tokens (css/style.css, "world"), so dark mode follows.
//
//   today   layered hills, one sun (a crescent at night), Mumu sitting in front
//   lens    two arched windows on one little landscape: two ways of looking at one thing
//   step    the same two windows, small, behind Mumu on a question's header
//   night, nightcard   the bedtime hill, which keeps its own night colours
//
// world(kind) returns the decorative element placed inside a .cblock. A scene is one or more
// drawn layers plus small parts (the sun, a lantern) placed by percentage; Mumu is added by
// the page after it, so Mumu is in front of the whole scene. worldFront(kind) returns a
// scene's front layer when it has one (none does since round 4). Nothing in a scene may
// sit under the header: the blocks start below it.
//
// Motion: transforms only, one requestAnimationFrame per frame, passive listeners, and
// none of it under prefers-reduced-motion. Twinkle and drift are CSS and only the bedtime
// scenes use them.

const INK = '#252b28';
const WHITE = '#FFFFFF';
const PAPER = '#F7F4ED';
const JADE = '#356B59';
const DEEP = '#2C5A4B'; // 玉 one step down, for a hill behind a hill
const RED = '#C65D46';
const SUN = '#DFB552';
const PINK = '#E9C2C5';
const NAVY = '#12173A';
const DUSKY = '#1D2452'; // the night's far hill
const PITCH = '#0B0F29'; // the night's ground

const n = (v) => Math.round(v * 10) / 10;
const circ = (cx, cy, r, f, extra = '') => `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(r)}" fill="${f}"${extra}/>`;
const box = (x, y, w, hgt, f, extra = '') => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(hgt)}" fill="${f}"${extra}/>`;
// a hill is the top of a big circle
const hill = (cx, top, r, f) => circ(cx, top + r, r, f);
const halfUp = (cx, cy, r, f) => `<path fill="${f}" d="M${n(cx - r)} ${n(cy)}a${r} ${r} 0 0 1 ${2 * r} 0z"/>`;

function cloud(x, y, s, f, drift = '') {
  return `<g transform="translate(${x} ${y})"><g class="w-drift${drift}"><g transform="scale(${s})" fill="${f}"><circle cx="14" cy="14" r="10"/><circle cx="31" cy="11" r="14"/><circle cx="48" cy="16" r="9"/><rect x="4" y="14" width="53" height="11" rx="5.5"/></g></g></g>`;
}

// a four-point glint; i staggers the twinkle
function spark(x, y, r, f, i = 0) {
  return `<path class="w-tw" style="--dl:${n((i * 0.83) % 4)}s" fill="${f}" transform="translate(${x} ${y})" d="M0 ${-r}Q0 0 ${r} 0Q0 0 0 ${r}Q0 0 ${-r} 0Q0 0 0 ${-r}z"/>`;
}
const dot = (x, y, r, f, i = 0) => circ(x, y, r, f, ` class="w-tw" style="--dl:${n((i * 1.37) % 4)}s"`);

function stars(list, f) {
  return list.map(([x, y, r], i) => (r >= 4 ? spark(x, y, r, i % 3 === 1 ? f : PAPER, i) : dot(x, y, r, i % 4 === 2 ? f : PAPER, i))).join('');
}

function tree(x, y, hgt, f, trunk = INK) {
  return box(x - 1.5, y - hgt * 0.5, 3, hgt * 0.5, trunk) + circ(x, y - hgt * 0.72, hgt * 0.36, f);
}

// the little house on the far hill: a block, a half-circle roof, one window
function house(x, y, lit, roof = RED) {
  return box(x - 10, y - 14, 20, 14, lit ? PAPER : WHITE) + halfUp(x, y - 14, 13, roof) + box(x - 3, y - 10, 6, 6, lit ? SUN : INK, lit ? ' class="w-tw" style="--dl:1.1s"' : '');
}

// two leaves, each the meeting of two quarter circles (the same leaf as Mumu's sprout)
function tuft(x, y, f, s = 1) {
  return `<g fill="${f}" transform="translate(${x} ${y}) scale(${s})"><path d="M0 0A9 9 0 0 1 -9 -9A9 9 0 0 1 0 0z"/><path d="M0 0A7 7 0 0 0 7 -7A7 7 0 0 0 0 0z"/></g>`;
}
const flower = (x, y, hgt, f, stem) => box(x - 1, y - hgt, 2, hgt, stem) + circ(x, y - hgt, 4, f);

function lamp(x, base, top, post, globe, lit) {
  return (
    box(x - 3, top, 6, base - top, post) +
    box(x - 9, base - 5, 18, 5, post) +
    box(x - 11, top - 4, 22, 5, post) +
    circ(x, top + 13, 12, globe, lit ? ' class="w-tw w-tw--slow"' : '') +
    box(x - 3, top + 1, 6, 3, post)
  );
}

// a string of lights along one sagging line from a to b (c pulls the sag)
function lights(a, c, b, count, wire, colours, lit) {
  const at = (t) => [(1 - t) * (1 - t) * a[0] + 2 * (1 - t) * t * c[0] + t * t * b[0], (1 - t) * (1 - t) * a[1] + 2 * (1 - t) * t * c[1] + t * t * b[1]];
  let out = `<path d="M${a[0]} ${a[1]}Q${c[0]} ${c[1]} ${b[0]} ${b[1]}" fill="none" stroke="${wire}" stroke-width="1.6"/>`;
  for (let i = 0; i < count; i++) {
    const [x, y] = at((i + 0.7) / (count + 0.4));
    const f = colours[i % colours.length];
    out += box(x - 1.5, y, 3, 4, wire) + circ(x, y + 8, 4.6, f, lit ? ` class="w-bulb" style="--dl:${n((i * 0.47) % 2.8)}s"` : '');
  }
  return out;
}

// ---------- the hours of Today ----------
export function timeOfDay(date = new Date()) {
  // ?tod=dawn|day|dusk|night opens another hour's sky, so each of the four scenes has its own link
  const ask = typeof location !== 'undefined' ? new URLSearchParams(location.search).get('tod') : null;
  if (ask && ['dawn', 'day', 'dusk', 'night'].includes(ask)) return ask;
  const hr = date.getHours();
  if (hr >= 5 && hr < 10) return 'dawn';
  if (hr >= 10 && hr < 17) return 'day';
  if (hr >= 17 && hr < 20) return 'dusk';
  return 'night';
}
// Today's sky follows the hour (round 6 preview): butter at dawn, 玉 soft by day, 粉 soft at dusk, navy at night
export const SKY = { dawn: 'sun', day: 'jade', dusk: 'pink', night: 'night' };

// (shapes are coloured from CSS, css/style.css "round 2": w-hill-far, w-hill, w-sun and w-sprout on
// Today; w-win-a, w-win-b, w-land-* on 換角度)


// Today (round 6 preview, "paper landscape"): a tall band of four hills, stacked like a
// woodblock print, under a sky whose colours follow the hour (css/round6.css). The drawing is
// 375 by 300 and stretches with the band (preserveAspectRatio none: a hill stays a hill); the
// round things (the sun, a cloud, the lantern, Mumu) are parts placed by percentage,
// so they keep their own shape. Each hill is its own layer, so on scroll the far ones stay
// behind a little (depth), and on the first visit of a session they rise one after another. The
// page's sheet rises over the bottom of the band, so nothing that matters sits below y 262.
//
// Round 6b, "a hand, not a machine": the hills are drawn the way a brush would draw them. Each
// crest wavers a little, at two scales, and where the brush ran dry a few thin strokes of the
// same paint sit just past the edge, and a few thin gaps let the hill behind show through. The
// sun and the moon are not true circles, the stars are uneven specks in two loose clusters, and
// the one cloud is a single stroke. The wobble is seeded, so every visit draws the same hand,
// and it is worked out once, when the module loads.
const SUN_AT = { dawn: [256, 146], day: [298, 62], dusk: [330, 136], night: [292, 60] };
// each crest, far to near: a start point, then cubic curves (control, control, end), left to right
const CRESTS = [
  [[0, 170], [38, 154], [92, 130], [150, 128], [204, 126], [226, 146], [262, 146], [302, 146], [334, 124], [375, 116]],
  [[0, 198], [56, 190], [112, 168], [170, 168], [228, 168], [268, 192], [318, 190], [344, 189], [362, 182], [375, 178]],
  [[0, 236], [66, 228], [128, 214], [196, 206], [252, 199], [302, 194], [342, 202], [356, 205], [367, 209], [375, 212]],
  [[0, 248], [40, 238], [84, 232], [128, 234], [204, 238], [282, 254], [375, 266]],
];
function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}
const bez = (a, b, c, d, t) => (1 - t) ** 3 * a + 3 * (1 - t) ** 2 * t * b + 3 * (1 - t) * t * t * c + t ** 3 * d;
// the height of a crest at x; past either end it carries on along its last slope
function crestY(c, x) {
  const last = c.length - 1;
  if (x <= c[0][0]) return c[0][1] + ((x - c[0][0]) * (c[1][1] - c[0][1])) / (c[1][0] - c[0][0]);
  if (x >= c[last][0]) return c[last][1] + ((x - c[last][0]) * (c[last][1] - c[last - 1][1])) / (c[last][0] - c[last - 1][0]);
  for (let i = 0; i + 3 <= last; i += 3) {
    const [a, b, cc, d] = [c[i], c[i + 1], c[i + 2], c[i + 3]];
    if (x > d[0]) continue;
    let lo = 0;
    let hi = 1;
    for (let k = 0; k < 22; k++) {
      const t = (lo + hi) / 2;
      if (bez(a[0], b[0], cc[0], d[0], t) < x) lo = t;
      else hi = t;
    }
    return bez(a[1], b[1], cc[1], d[1], (lo + hi) / 2);
  }
  return c[last][1];
}
// a smooth line through points (Catmull-Rom, written as cubic curves); closed joins the ends
function through(pts, closed = false) {
  const len = pts.length;
  const at = (i) => (closed ? pts[(i + len) % len] : pts[Math.max(0, Math.min(len - 1, i))]);
  let d = '';
  for (let i = 0; i < (closed ? len : len - 1); i++) {
    const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    d += `C${n(p1[0] + (p2[0] - p0[0]) / 6)} ${n(p1[1] + (p2[1] - p0[1]) / 6)} ${n(p2[0] - (p3[0] - p1[0]) / 6)} ${n(p2[1] - (p3[1] - p1[1]) / 6)} ${n(p2[0])} ${n(p2[1])}`;
  }
  return d;
}
// the crest as the brush drew it: a long slow waver, a shorter one, and a little unevenness
function brushCrest(c, seed, amp) {
  const r = seeded(seed);
  const [p1, p2, f1, f2] = [r() * 6.28, r() * 6.28, 0.035 + r() * 0.02, 0.12 + r() * 0.05];
  const pts = [];
  for (let x = -16; x <= 392; x += 6) {
    const xx = x > -16 && x < 391 ? x + (r() - 0.5) * 2.4 : Math.min(x, 391);
    pts.push([xx, crestY(c, xx) + amp * (0.9 * Math.sin(xx * f1 + p1) + 0.45 * Math.sin(xx * f2 + p2) + (r() - 0.5) * 0.5)]);
  }
  return pts;
}
const along = (pts, x) => {
  for (let i = 1; i < pts.length; i++) {
    if (pts[i][0] >= x) {
      const [a, b] = [pts[i - 1], pts[i]];
      return a[1] + ((x - a[0]) * (b[1] - a[1])) / Math.max(0.01, b[0] - a[0]);
    }
  }
  return pts[pts.length - 1][1];
};
// a thin stroke that leaves the crest at x0 and runs along it for len, drifting off it as it goes,
// as a dry brush does: off is how far above the crest it ends (negative: below, a gap in the
// paint), w how thick it gets
function streak(pts, x0, len, off, w) {
  const top = [];
  const bottom = [];
  for (let i = 0; i <= 8; i++) {
    const x = x0 + (len * i) / 8;
    const swell = w * Math.sin((Math.PI * i) / 8) ** 0.7;
    const y = along(pts, x) - off * (0.25 + 0.75 * (i / 8) ** 1.4);
    top.push([x, y - swell / 2]);
    bottom.unshift([x, y + swell / 2]);
  }
  const all = top.concat(bottom);
  return `<path d="M${n(all[0][0])} ${n(all[0][1])}${through(all.slice(1).concat([all[0]]))}z"/>`;
}
// each hill: its crest, then the dry-brush strokes past it (its own paint) and the gaps in it
// (the colour behind). The seeds were picked by eye. Round 6c keeps only four of the twenty
// strokes, one to a hill and spread across the width, so they read as a few deliberate marks
// and not as a texture laid over every edge; the ones kept are drawn exactly as before.
const KEEP_PAST = [[2], [], [1], [0]];
const KEEP_GAPS = [[], [0], [], []];
const HILLS = CRESTS.map((c, i) => {
  const pts = brushCrest(c, [11, 23, 37, 41][i], [1.5, 1.7, 1.9, 2.1][i]);
  const r = seeded([5, 8, 13, 21][i]);
  let past = '';
  let gaps = '';
  for (let k = 0; k < 3; k++) {
    const s = streak(pts, 20 + k * 118 + r() * 60, (k % 2 ? -1 : 1) * (22 + r() * 26), 1.6 + r() * 1.4, 1.1 + r() * 1.2);
    if (KEEP_PAST[i].includes(k)) past += s;
  }
  for (let k = 0; k < 2; k++) {
    const s = streak(pts, 60 + k * 150 + r() * 80, (k % 2 ? 1 : -1) * (16 + r() * 22), -(1.8 + r() * 1.6), 0.7 + r() * 0.8);
    if (KEEP_GAPS[i].includes(k)) gaps += s;
  }
  return { d: `M-16 300V${n(pts[0][1])}${through(pts)}V300z`, past, gaps };
});
const pct = (v, of) => `${n((v / of) * 100)}%`;
// a shape that is nearly round: k is how far off true it may be
function blob(cx, cy, rx, ry, seed, k = 0.035, count = 11) {
  const r = seeded(seed);
  const pts = [];
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2 + (r() - 0.5) * 0.18;
    const f = 1 + (r() - 0.5) * 2 * k;
    pts.push([cx + Math.cos(a) * rx * f, cy + Math.sin(a) * ry * f]);
  }
  return `M${n(pts[0][0])} ${n(pts[0][1])}${through(pts, true)}z`;
}
// the moon: a disc with a second disc taken out of its upper right, both a little off true
function crescent() {
  const [ox, oy, R] = [20, 20, 18];
  const [ix, iy, Ri] = [27.5, 14.5, 15.5];
  const d = Math.hypot(ix - ox, iy - oy);
  const phi = Math.atan2(iy - oy, ix - ox);
  const al = Math.acos((d * d + R * R - Ri * Ri) / (2 * d * R));
  const be = Math.acos((d * d + Ri * Ri - R * R) / (2 * d * Ri));
  const r = seeded(29);
  const pts = [];
  for (let i = 0; i <= 12; i++) {
    const a = phi + al + ((2 * Math.PI - 2 * al) * i) / 12;
    const f = i && i < 12 ? 1 + (r() - 0.5) * 0.05 : 1;
    pts.push([ox + Math.cos(a) * R * f, oy + Math.sin(a) * R * f]);
  }
  const psi = phi + Math.PI;
  for (let i = 1; i < 8; i++) {
    const a = psi - be + ((2 * be) * i) / 8;
    pts.push([ix + Math.cos(a) * Ri, iy + Math.sin(a) * Ri]);
  }
  // the inner edge runs back from the lower tip to the upper one
  const inner = pts.splice(13);
  const first = inner[0];
  const tip = pts[pts.length - 1];
  if (Math.hypot(first[0] - tip[0], first[1] - tip[1]) > Math.hypot(inner[inner.length - 1][0] - tip[0], inner[inner.length - 1][1] - tip[1])) inner.reverse();
  const all = pts.concat(inner);
  return `M${n(all[0][0])} ${n(all[0][1])}${through(all.slice(1).concat([all[0]]))}z`;
}
// a star: a small uneven dab, four or five corners
function speckPath(x, y, r, seed) {
  const rr = seeded(seed);
  const count = 4 + Math.round(rr());
  let d = '';
  for (let k = 0; k < count; k++) {
    const a = (k / count) * Math.PI * 2 + rr() * 0.9;
    const f = r * (0.65 + rr() * 0.55);
    d += `${k ? 'L' : 'M'}${n(x + Math.cos(a) * f)} ${n(y + Math.sin(a) * f)}`;
  }
  return `${d}z`;
}
function speck(x, y, r, seed, i) {
  return `<path class="w-tw" style="--dl:${n((i * 1.37) % 4)}s" d="${speckPath(x, y, r, seed)}"/>`;
}
// six, in two loose clusters to the right of the date and under it, and one on its own, so the
// lantern stays the night's warm light
const SKY_SPECKS = [[186, 34, 1.7], [214, 46, 2.4], [231, 30, 1.3], [134, 124, 2.2], [96, 134, 1.3], [360, 92, 1.2]];
// the one cloud: a single stroke of paint, heavier on its left, with a thin tail
const CLOUD = 'M4 21C2 16 7 12 13 13C14 7 20 4 27 7C31 2 41 2 45 8C51 7 57 10 58 15C61 17 61 21 57 22C49 24 40 22 31 24C22 26 12 26 4 21zM33 27.4C40 26.5 48 27 55 26.4C49 28.3 40 28.6 33 27.4z';
// the night's lantern, in its own box (-24 -44 48 48), its foot at 0 0: a crooked pole, a paper
// lantern on its hook, and two flat steps of glow
const LANTERN = {
  glow1: blob(6, -21, 21, 20, 61, 0.04, 12),
  glow2: blob(6, -21, 12.5, 12, 62, 0.04, 11),
  pole: 'M-2.8 2L-1.5 -32.6C-1.3 -37.2 4.2 -38.8 7 -36.2L6.3 -35.1C4 -36.9 0.6 -36.3 0.3 -32.6L-0.6 2z',
  hook: 'M5.9 -35.4H6.6V-29H5.9z',
  flame: blob(6.2, -21.4, 6.4, 7.6, 63, 0.03, 10),
  caps: 'M2.4 -29.8C4.6 -30.6 7.8 -30.6 10 -29.8L9.6 -28.2C7.6 -28.8 4.8 -28.8 2.8 -28.2zM3.4 -14.6C5.2 -14 7.2 -14 9 -14.6L9.2 -13C7.2 -12.4 5.2 -12.4 3.2 -13z',
  rib: 'M6.2 -28.6C3.2 -25 3.2 -18 6.2 -14.2M6.2 -28.6C9.2 -25 9.2 -18 6.2 -14.2',
};
function today(tod) {
  const at = SUN_AT[tod] || SUN_AT.day;
  // the light and one thin wash of glow behind it, a little uneven, as a single brushed pass
  // would leave it (css/round6.css colours it by the hour)
  const halo = `<path class="w-halo w-halo-1" d="${blob(20, 20, 31, 29.5, 3, 0.07, 9)}"/>`;
  const orb = tod === 'night' ? `<path class="w-sun" d="${crescent()}"/>` : `<path class="w-sun" d="${blob(20, 20, 20.4, 19.6, 7, 0.028, 14)}"/>`;
  const under = [{ cls: 'w-sun-part', x: pct(at[0], 375), y: pct(at[1], 300), body: `<svg viewBox="0 0 40 40" focusable="false">${halo}${orb}</svg>` }];
  if (tod === 'night') {
    under.push({ cls: 'w-stars-part', x: '0%', y: '0%', body: `<svg viewBox="0 0 375 160" preserveAspectRatio="none" focusable="false"><g class="w-specks">${SKY_SPECKS.map(([x, y, r], i) => speck(x, y, r, 50 + i, i)).join('')}</g></svg>` });
  } else {
    // one small cloud drifting very slowly (CSS, and only with motion allowed)
    under.push({ cls: 'w-cloud-part', x: tod === 'day' ? '58%' : '50%', y: tod === 'day' ? '27%' : '22%', body: `<svg viewBox="0 0 62 30" focusable="false"><path class="w-cloud-g" fill="currentColor" d="${CLOUD}"/></svg>` });
  }
  // round 6d: the lone sprout on the far hill is gone, so Mumu's own sprout is the only one
  const over = [];
  // at night a small lantern stands beside Mumu on the near hill: the one warm light on the hill
  if (tod === 'night') {
    over.push({
      cls: 'w-lantern-part',
      x: pct(194, 375),
      y: pct(238, 300),
      body:
        `<svg viewBox="-24 -44 48 48" focusable="false">` +
        `<path class="w-glow w-glow-1" d="${LANTERN.glow1}"/><path class="w-glow w-glow-2" d="${LANTERN.glow2}"/>` +
        // a crooked pole with a paper lantern hanging from its hook
        `<path class="w-post" d="${LANTERN.pole}"/>` +
        `<path class="w-post" d="${LANTERN.hook}"/>` +
        `<path class="w-flame" d="${LANTERN.flame}"/>` +
        `<path class="w-post" d="${LANTERN.caps}"/>` +
        `<path class="w-rib" d="${LANTERN.rib}"/>` +
        `</svg>`,
    });
  }
  return {
    w: 375,
    h: 300,
    fit: 'none',
    under,
    layers: HILLS.map((hl, i) => [[0.14, 0.09, 0.04, 0][i], `<path class="${i === 3 ? 'w-hill ' : ''}w-hill-${i + 1}" d="${hl.d}"/><g class="w-hill-${i + 1}">${hl.past}</g><g class="w-gap-${i + 1}">${hl.gaps}</g>`]),
    over,
  };
}

// One arched window (a square with a half circle on top), w by h, leaning by deg around its
// own centre. view(x, y) draws what is seen through it, from the window's top-left corner.
let clipN = 0;
function archWindow(cls, cx, cy, w, hgt, deg, view = null) {
  const x = n(cx - w / 2);
  const y = n(cy - hgt / 2);
  const r = w / 2;
  const d = `M${x} ${n(y + hgt)}V${n(y + r)}a${r} ${r} 0 0 1 ${w} 0V${n(y + hgt)}z`;
  const id = `w-arch-${++clipN}`;
  const inside = view ? `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${view(x, y)}</g>` : '';
  return `<g class="w-win ${cls}"><g transform="rotate(${deg} ${cx} ${cy})"><path class="w-pane" d="${d}"/>${inside}<path class="w-ring" d="${d}"/></g></g>`;
}

// The one little landscape both windows look at. Round 7 paints it the way Today is painted:
// a pale sky (the pane), the light with one thin wash behind it, and three hills from far to
// near, each crest brushed with a slow waver. The first window (76 by 116) stands further back:
// a wide view with a low horizon, a small sun high at the right and a lot of sky. The second
// (88 by 132) is closer and further along: the horizon is higher, the far hill has crossed to the
// other side and the sun is larger and lower at the left. It is the same sun in both.
// a crest from (x0, y0) to (x1, y1), bowed up by bow at its middle, with a brushed waver
function paintedCrest(x0, y0, x1, y1, bow, seed, amp) {
  const r = seeded(seed);
  const [c1x, c1y, c2x, c2y] = [x0 + (x1 - x0) * 0.3, y0 - bow, x0 + (x1 - x0) * 0.68, y1 - bow * 0.55];
  const pts = [];
  for (let i = 0; i <= 14; i++) {
    const t = i / 14;
    const wob = i && i < 14 ? amp * (Math.sin(t * 9 + seed) * 0.7 + (r() - 0.5) * 0.6) : 0;
    pts.push([bez(x0, c1x, c2x, x1, t), bez(y0, c1y, c2y, y1, t) + wob]);
  }
  return pts;
}
function paintedHill(cls, x0, y0, x1, y1, bow, seed, amp, bottom) {
  const pts = paintedCrest(x0, y0, x1, y1, bow, seed, amp);
  return `<path class="${cls}" d="M${n(pts[0][0])} ${n(bottom)}V${n(pts[0][1])}${through(pts)}V${n(bottom)}z"/>`;
}
// the light: a nearly round sun and the thin uneven wash behind it
const paintedSun = (cx, cy, r, seed) =>
  `<path class="w-pv-halo" d="${blob(cx, cy, r * 1.55, r * 1.48, seed, 0.07, 9)}"/><path class="w-pv-sun" d="${blob(cx, cy, r, r * 0.97, seed + 4, 0.03, 12)}"/>`;
const landA = (x, y) =>
  paintedSun(x + 52, y + 46, 6.4, 71) +
  paintedHill('w-pv-h1', x - 4, y + 84, x + 80, y + 78, 10, 72, 0.7, y + 120) +
  paintedHill('w-pv-h2', x - 4, y + 92, x + 80, y + 100, 9, 73, 0.8, y + 120) +
  paintedHill('w-pv-h3', x - 4, y + 106, x + 80, y + 110, 5, 74, 0.7, y + 120);
const landB = (x, y) =>
  paintedSun(x + 28, y + 54, 8.6, 75) +
  paintedHill('w-pv-h1', x - 4, y + 82, x + 92, y + 70, 7, 76, 0.8, y + 136) +
  paintedHill('w-pv-h2', x - 4, y + 96, x + 92, y + 86, 12, 77, 0.9, y + 136) +
  paintedHill('w-pv-h3', x - 4, y + 114, x + 92, y + 100, 6, 78, 0.8, y + 136);
// the small windows of a question's header frame the same view, scaled to their size
const landSmall = (view, w0, h0) => (w, hgt) => (x, y) => `<g transform="translate(${x} ${y}) scale(${n(w / w0)} ${n(hgt / h0)})">${view(0, 0)}</g>`;
// the ground the windows stand on: two long brushed hills across the bottom of the band
const lensGround = (w, hgt) =>
  paintedHill('w-pv-g1', -12, hgt * 0.74, w + 12, hgt * 0.66, hgt * 0.05, 81, 1.1, hgt + 4) +
  paintedHill('w-pv-g2', -12, hgt * 0.86, w + 12, hgt * 0.9, hgt * 0.04, 82, 1, hgt + 4);

// 換角度 home (rounds 4 and 5): two staggered windows, 76 by 116 and 88 by 132, leaning 9 degrees
// one way and 7 the other, the second 12 lower, overlapping by 14, and drawn over the first.
// The drawing is 280 by 160 and is fitted to the band's height (meet), so the group keeps
// its shape and sits in the middle at every width. Round 5 draws the whole group at 91%
// (LENS_SCALE) around its own middle, which is moved to the middle of the band, so 14.8 units
// stay clear above the first window and below the second. Mumu (css/style.css)
// stands at the right of the second window, in the same units (--u) and at the same scale,
// and looks at it. Nothing is cropped. The swap (css/style.css, is-swapping) is written in
// the windows' own units, inside the scaled group, so it needs no change when the scale does.
export const LENS_WINDOWS = { a: [69, 71, 76, 116, -9], b: [137, 83, 88, 132, 7] };
export const LENS_SCALE = 0.91;
const LENS_MID = [140, 83.6]; // the middle of the two leaning windows as drawn: from 12 (the first one's top) to 155.3 (the second one's lower corner)
function lensHome() {
  return {
    w: 280,
    h: 160,
    fit: 'xMidYMid meet',
    layers: [
      // round 7: a painted ground across the whole band, stretched to its width
      [0, lensGround(375, 160), { w: 375, h: 160, fit: 'none' }],
      [
        0,
        `<g transform="translate(140 80) scale(${LENS_SCALE}) translate(${-LENS_MID[0]} ${-LENS_MID[1]})">` +
          archWindow('w-win-a', ...LENS_WINDOWS.a, landA) +
          archWindow('w-win-b', ...LENS_WINDOWS.b, landB) +
          '</g>',
      ],
    ],
  };
}

// A question's header: the two windows, small, behind where Mumu listens
function step() {
  return {
    h: 120,
    layers: [
      [0, lensGround(390, 120), { w: 390, h: 120, fit: 'none' }],
      [0, archWindow('w-win-a', 300, 58, 40, 62, -13, landSmall(landA, 76, 116)(40, 62)) + archWindow('w-win-b', 334, 57, 40, 62, 13, landSmall(landB, 88, 132)(40, 62))],
    ],
  };
}

// bedtime: the same hill at night. A crescent, stars, two strings of lights, the house lit.
function night(small) {
  if (small) {
    return {
      h: 150,
      layers: [
        [0.3, circ(336, 46, 30, SUN) + circ(324, 36, 27, NAVY) + stars([[30, 30, 1.8], [84, 54, 4], [150, 26, 1.6], [208, 60, 2], [262, 30, 5], [118, 92, 1.6]], SUN)],
        [0.12, hill(90, 104, 200, DUSKY) + house(56, 107, true)],
        [0, hill(290, 112, 220, JADE) + lights([-10, 14], [120, 64], [250, 20], 6, '#8E93B8', [SUN, PINK, PAPER, RED], true)],
      ],
    };
  }
  return {
    h: 320,
    layers: [
      [0.3, circ(312, 82, 46, SUN) + circ(293, 67, 42, NAVY) + stars([[28, 44, 2], [64, 96, 5], [112, 30, 1.6], [150, 76, 2.2], [198, 36, 4], [236, 104, 1.6], [362, 150, 2], [20, 150, 1.8], [96, 150, 1.6], [262, 160, 4], [372, 40, 1.8]], SUN)],
      [0.2, cloud(206, 132, 0.6, DUSKY, ' w-drift--b')],
      [0.12, hill(60, 196, 220, DUSKY) + hill(370, 214, 180, DUSKY) + house(76, 200, true) + tree(108, 204, 26, JADE, PITCH) + tree(40, 204, 18, DEEP, PITCH)],
      [0.05, hill(110, 236, 250, JADE) + lamp(46, 246, 132, PITCH, SUN, true) + lamp(352, 262, 148, PITCH, SUN, true) + lights([46, 130], [196, 196], [352, 146], 9, '#8E93B8', [SUN, PINK, PAPER, RED], true)],
      [0, hill(250, 252, 300, PITCH) + tuft(92, 272, JADE, 0.9) + flower(318, 268, 12, PINK, JADE) + flower(330, 274, 8, SUN, JADE)],
    ],
  };
}

const live = new Set(); // layers on the page that move
let raf = 0;
let px = 0; // pointer, -1 to 1 across the screen
let bound = false;
const still = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

function frame() {
  raf = 0;
  const y = window.scrollY;
  for (const el of live) {
    if (!el.isConnected) {
      live.delete(el);
      continue;
    }
    const d = el._d;
    // sky things stay behind as the page moves up; a pointer nudges them sideways
    el.style.transform = `translate3d(${n(-px * d * 22)}px, ${n(Math.min(y, 420) * d)}px, 0)`;
  }
}
const ask = () => {
  if (!raf && live.size && !still()) raf = requestAnimationFrame(frame);
};

function bind() {
  if (bound || typeof window === 'undefined') return;
  bound = true;
  window.addEventListener('scroll', ask, { passive: true });
  window.addEventListener(
    'pointermove',
    (e) => {
      if (e.pointerType !== 'mouse') return;
      px = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      ask();
    },
    { passive: true }
  );
  const mq = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : null;
  if (mq && mq.addEventListener) mq.addEventListener('change', () => {
    if (mq.matches) for (const el of live) el.style.transform = '';
    else ask();
  });
}

function scene(kind, time, bare = false) {
  const k = String(kind || 'today');
  // bare: the hills alone, with no sun, moon, stars, cloud or lantern (the bedtime track plays under them)
  if (k === 'today' && bare) return { ...today(time || timeOfDay()), under: [], over: [] };
  return k === 'today' ? today(time || timeOfDay()) : k === 'lens' ? lensHome() : k.startsWith('step-') ? step() : k === 'nightcard' ? night(true) : k === 'night' ? night(false) : today('day');
}
const frame0 = (sc, body) => `<svg viewBox="0 0 ${sc.w || 390} ${sc.h}" preserveAspectRatio="${sc.fit || 'xMidYMax slice'}" focusable="false">${body}</svg>`;

export function world(kind, { time = null, bare = false } = {}) {
  const k = String(kind || 'today');
  const sc = scene(k, time, bare);
  const el = document.createElement('span');
  el.className = `cblock-art world world--${k}`;
  el.setAttribute('aria-hidden', 'true');
  const part = (p) => {
    const s = document.createElement('span');
    s.className = `w-part ${p.cls}`;
    s.style.setProperty('--x', p.x);
    s.style.setProperty('--y', p.y);
    s.innerHTML = p.body;
    return s;
  };
  for (const p of sc.under || []) el.appendChild(part(p));
  for (const [d, body, own] of sc.layers) {
    const layer = document.createElement('span');
    layer.className = 'w-layer' + (body.includes('w-drift') ? ' w-layer--drift' : '');
    layer.style.zIndex = el.querySelector('.w-layer') ? '2' : '0';
    layer.style.setProperty('--li', String(el.querySelectorAll('.w-layer').length));
    // a layer may bring its own drawing box (the painted ground stretches to the band's width)
    layer.innerHTML = frame0(own || sc, body);
    if (d) {
      layer._d = d;
      live.add(layer);
    }
    el.appendChild(layer);
  }
  for (const p of sc.over || []) el.appendChild(part(p));
  bind();
  ask();
  return el;
}

// The front layer of a scene that has one (Today, 換角度 home); null otherwise.
export function worldFront(kind, { time = null } = {}) {
  const k = String(kind || 'today');
  const sc = scene(k, time);
  if (!sc.front) return null;
  const el = document.createElement('span');
  el.className = `cblock-art world world-front world--${k}`;
  el.setAttribute('aria-hidden', 'true');
  el.innerHTML = frame0(sc, sc.front);
  return el;
}

// The night on Today, as a still picture with its colours written in (no CSS, since the card is
// also saved as a PNG), for the bedtime postcard (js/postcard.js): the same brushed hills, moon,
// specks and lantern, framed for the card's 160 by 240 picture. r, a seeded random, moves the
// moon a little, picks which stars show and which stretch of the hills is in frame, so no two
// nights are quite the same. Flat paint only: no gradient, filter or see-through layer.
export const NIGHT_PRINT = {
  sky: '#1a2340',
  hills: ['#273454', '#1f2a47', '#172038', '#0d1220'],
  moon: '#e8e3d6',
  halo: '#212b4a',
  speck: '#f2dfa8',
  flame: '#f6c15a',
  post: '#080b16',
  rib: '#e2a23f',
};
// where a star may fall on the card: clear of the moon wherever it goes, above the far hill
const PRINT_SPOTS = [[16, 24, 1.6], [34, 50, 2.3], [56, 18, 1.3], [62, 72, 1.5], [22, 92, 2], [50, 110, 1.3], [140, 106, 1.4], [122, 100, 1.8], [84, 108, 1.2]];
export function nightPrint(r = Math.random) {
  const P = NIGHT_PRINT;
  const k = 0.64; // 250 of the landscape's 375 across the card's 160
  const x0 = 28 + Math.round(r() * 30);
  const ty = 240 - 300 * k;
  const behind = [P.sky, P.hills[0], P.hills[1], P.hills[2]];
  const hills = HILLS.map((hl, i) => `<path fill="${P.hills[i]}" d="${hl.d}"/><g fill="${P.hills[i]}">${hl.past}</g><g fill="${behind[i]}">${hl.gaps}</g>`).join('');
  const mx = 100 + r() * 22;
  const my = 40 + r() * 20;
  const moon = `<g transform="translate(${n(mx - 21)} ${n(my - 21)}) scale(1.05)"><path fill="${P.halo}" d="${blob(20, 20, 31, 29.5, 3, 0.07, 9)}"/><path fill="${P.moon}" d="${crescent()}"/></g>`;
  const stars = PRINT_SPOTS.filter(() => r() < 0.72)
    .map(([x, y, s], i) => `<path d="${speckPath(x, y, s, 70 + i)}"/>`)
    .join('');
  // the lantern stands on the near hill, where it stands on Today, a little right of Mumu
  const lk = n((56 / 48) * k);
  const lantern =
    `<g transform="translate(${n((194 - x0) * k)} ${n(238 * k + ty)}) scale(${lk})">` +
    `<path fill="${P.post}" d="${LANTERN.pole}"/><path fill="${P.post}" d="${LANTERN.hook}"/>` +
    `<path fill="${P.flame}" d="${LANTERN.flame}"/><path fill="${P.post}" d="${LANTERN.caps}"/>` +
    `<path fill="none" stroke="${P.rib}" stroke-width="0.7" d="${LANTERN.rib}"/></g>`;
  return {
    art: `${moon}<g fill="${P.speck}">${stars}</g><g transform="translate(${n(-x0 * k)} ${n(ty)}) scale(${k})">${hills}</g>${lantern}`,
    // where Mumu's 124-wide box goes so she sits on the near hill's crest, as on Today
    mumu: { x: n((112 - x0) * k - 62 * 0.6), y: n(233 * k + ty + 0.175 * 74 - 92 * 0.6), scale: 0.6 },
    x0,
  };
}

// Round 7: the day, as a still picture for the 換角度 card (js/scene.js), drawn like the night
// print above: Today's brushed hills in the colours of the card's weather, the light with a flat
// wash behind it, and the weather's own marks painted in. Colours are written in, nothing is see-
// through, and there is no gradient or filter, so the card saves as a PNG exactly as it shows.
// DAY_PRINT: for each weather, a sky, four hills far to near, the light, its wash, and the colour
// of the weather's marks.
export const DAY_PRINT = {
  clear: { sky: '#dde6dc', hills: ['#b7cabc', '#91ad9e', '#608577', '#356b59'], light: '#e8b045', halo: '#e6ddb9' },
  sunny: { sky: '#e4e8d8', hills: ['#bfcdb6', '#97b09a', '#638a74', '#356b59'], light: '#e8a83c', halo: '#ecdcae' },
  mixed: { sky: '#dfe5df', hills: ['#b9cabf', '#93ac9f', '#628577', '#3c6a5a'], light: '#e8b045', halo: '#e4dfc4', mark: '#f8f6f0' },
  cloudy: { sky: '#e3e6e1', hills: ['#c4cec7', '#a2b2a9', '#748a80', '#4f6b5f'], light: '#ead9a6', halo: '#e9e6d6', mark: '#f7f6f2' },
  rain: { sky: '#d9e0df', hills: ['#b5c3c0', '#93a8a4', '#68807b', '#46605a'], light: '#e6dfc6', halo: '#e0e3dc', mark: '#8fa3a6' },
  wind: { sky: '#e9e3d3', hills: ['#cbc8b0', '#a9ad92', '#7d8a70', '#53654e'], light: '#e8b045', halo: '#ece0bd', mark: '#fbf8f0' },
  fog: { sky: '#ebe8e1', hills: ['#d4d6cf', '#b9bfb7', '#97a39a', '#76867c'], light: '#efe0b0', halo: '#efeadc', mark: '#f6f4ee' },
  dusk: { sky: '#eecfbf', hills: ['#d6aea2', '#b0837c', '#7d5d5f', '#4b3035'], light: '#e8703a', halo: '#efc2aa' },
};
// where the near hill's crest is, in the card's units, at card x cx
const NEAR = CRESTS[3];
export function dayPrint(weather = 'clear', r = Math.random) {
  if (weather === 'night') {
    const pic = nightPrint(r);
    return { ...pic, sky: NIGHT_PRINT.sky, night: true, crest: (cx) => crestY(NEAR, cx / 0.64 + pic.x0) * 0.64 + (240 - 300 * 0.64) };
  }
  const P = DAY_PRINT[weather] || DAY_PRINT.clear;
  const k = 0.64;
  const x0 = 28 + Math.round(r() * 30);
  const ty = 240 - 300 * k;
  const behind = [P.sky, P.hills[0], P.hills[1], P.hills[2]];
  const hills = HILLS.map((hl, i) => `<path fill="${P.hills[i]}" d="${hl.d}"/><g fill="${P.hills[i]}">${hl.past}</g><g fill="${behind[i]}">${hl.gaps}</g>`).join('');
  // the light high at the right, a little lower and paler on a grey day
  const low = weather === 'dusk' ? 34 : weather === 'cloudy' || weather === 'rain' || weather === 'fog' ? 10 : 0;
  const sx = 104 + r() * 14;
  const sy = 42 + low + r() * 8;
  const sun = `<g transform="translate(${n(sx - 16)} ${n(sy - 16)}) scale(0.8)"><path fill="${P.halo}" d="${blob(20, 20, 31, 29.5, 3, 0.07, 9)}"/><path fill="${P.light}" d="${blob(20, 20, 20.4, 19.6, 7, 0.028, 14)}"/></g>`;
  // the weather's marks, brushed: a cloud stroke, slanting rain, two long curls of wind, pale bands of fog
  const rr = seeded(91);
  let marks = '';
  if (weather === 'mixed' || weather === 'cloudy') {
    const cs = weather === 'cloudy' ? [[18, 44, 1.05], [70, 66, 0.8]] : [[84, 62, 0.9]];
    marks = cs.map(([x, y, sc]) => `<path transform="translate(${x} ${y}) scale(${sc})" d="${CLOUD}"/>`).join('');
  } else if (weather === 'rain') {
    for (let i = 0; i < 16; i++) {
      const x = 8 + ((i * 37) % 150) + rr() * 6;
      const y = 22 + ((i * 53) % 96) + rr() * 8;
      marks += `<path d="M${n(x)} ${n(y)}l-3.2 9.6l1.3 0.4l3.2 -9.6z"/>`;
    }
  } else if (weather === 'wind') {
    const curl = (y, len, x) => {
      const pts = [];
      for (let i = 0; i <= 10; i++) pts.push([x + (len * i) / 10, y + Math.sin(i * 0.7) * 3.2]);
      const top = pts.map(([px, py], i) => [px, py - 0.9 * Math.sin((Math.PI * i) / 10)]);
      const bot = pts.map(([px, py], i) => [px, py + 0.9 * Math.sin((Math.PI * i) / 10)]).reverse();
      const all = top.concat(bot);
      return `<path d="M${n(all[0][0])} ${n(all[0][1])}${through(all.slice(1).concat([all[0]]))}z"/>`;
    };
    marks = curl(70, 74, 14) + curl(92, 56, 56) + curl(114, 40, 20);
  } else if (weather === 'fog') {
    marks = [[0, 92, 96, 5], [40, 108, 120, 6], [10, 124, 84, 5]].map(([x, y, w, hh]) => `<path d="${blob(x + w / 2, y, w / 2, hh / 2, 92 + y, 0.06, 12)}"/>`).join('');
  }
  return {
    sun,
    marks: marks ? `<g fill="${P.mark || P.halo}">${marks}</g>` : '',
    land: `<g transform="translate(${n(-x0 * k)} ${n(ty)}) scale(${k})">${hills}</g>`,
    sky: P.sky,
    hills: P.hills,
    light: P.light,
    night: false,
    x0,
    mumu: { x: n((112 - x0) * k - 62 * 0.6), y: n(233 * k + ty + 0.175 * 74 - 92 * 0.6), scale: 0.6 },
    // the near hill's crest at card x cx, so things stand on it
    crest: (cx) => crestY(NEAR, cx / k + x0) * k + ty,
  };
}
