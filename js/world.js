// Mumu's hill: the small illustrated scenes behind the feature pages. Quiet on purpose
// (靜圓方, 2026-11-29): a scene has two to four shapes and at most three colours, and the
// colours come from the page's tokens (css/style.css, "world"), so dark mode follows.
//
//   today   little hills and one sprout: two hills, one sun (a crescent at night), Mumu sitting in front
//   lens    two arched windows on one little landscape: two ways of looking at one thing
//   step    the same two windows, small, behind Mumu on a question's header
//   night, nightcard   the bedtime hill, which keeps its own night colours
//
// world(kind) returns the decorative element placed inside a .cblock. A scene is one or more
// drawn layers plus small parts (the sun, a sprout) placed by percentage; Mumu is added by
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
  const hr = date.getHours();
  if (hr >= 5 && hr < 10) return 'dawn';
  if (hr >= 10 && hr < 17) return 'day';
  if (hr >= 17 && hr < 20) return 'dusk';
  return 'night';
}
// Today's block is 玉 soft at every hour; only the sun moves (and becomes a crescent at night)
export const SKY = { dawn: 'jade', day: 'jade', dusk: 'jade', night: 'jade' };

// (shapes are coloured from CSS, css/style.css "round 2": w-hill-far, w-hill, w-sun and w-sprout on
// Today; w-win-a, w-win-b, w-land-* on 換角度)

// a sprout: a stem and two leaves, the same mark as the one on Mumu's head
const sprout = (x, y, s, cls) =>
  `<g class="w-sprout ${cls}" transform="translate(${x} ${y}) scale(${s})"><path class="w-stem" d="M0 0V-7"/><path d="M0 -6C-5 -5 -9 -8 -10 -13C-5 -14 -1 -11 0 -6z"/><path d="M0 -7C4 -6 8 -9 9 -13C4 -14 1 -11 0 -7z"/></g>`;

// Today: little hills and one sprout (round 4). The band is 160px tall on a phone and at most
// 184px on a wide column, so its shape runs from about 2 : 1 to 2.7 : 1. The two hills are one
// layer that stretches with the band (preserveAspectRatio none: a hill stays a hill), and the
// round things (the sun, the sprout, Mumu) are separate parts placed by percentage, so they
// keep their own shape and size at every width. Both hills are behind Mumu: the far hill is
// one broad curve that rises to the right, and the near hill is a low ground swell across the
// whole band (its crest, under Mumu, is 24% of the band; it thins to 8% at the right edge).
// The sun's place follows the hour, and at night it is a crescent; nothing follows a mood.
const SUN_AT = { dawn: [246, 66], day: [282, 40], dusk: [304, 60], night: [282, 40] };
const FAR_HILL = 'M112 160C164 124 204 80 252 80C288 80 320 93 342 104V160z';
const NEAR_HILL = 'M0 160V136C32 127 72 121 108 121C190 121 268 137 342 147V160z';
const pct = (v, of) => `${n((v / of) * 100)}%`;
function today(tod) {
  const at = SUN_AT[tod] || SUN_AT.night;
  const orb =
    tod === 'night'
      ? '<path class="w-sun" d="M20.3 0a20 20 0 1 0 14 34a16 16 0 0 1 -14 -34z"/>'
      : '<circle class="w-sun" cx="20" cy="20" r="20"/>';
  return {
    w: 342,
    h: 160,
    fit: 'none',
    // the sun is under the hills, so at dawn it rises from behind the far one
    under: [{ cls: 'w-sun-part', x: pct(at[0], 342), y: pct(at[1], 160), body: `<svg viewBox="0 0 40 40" focusable="false">${orb}</svg>` }],
    layers: [[0, `<path class="w-hill-far" d="${FAR_HILL}"/><path class="w-hill" d="${NEAR_HILL}"/>`]],
    // one sprout, growing from the near hill where the far hill is behind it (the curve at t = 0.5)
    over: [{ cls: 'w-sprout-part', x: pct(228, 342), y: pct(131, 160), body: `<svg viewBox="-11 -15 22 16" focusable="false">${sprout(0, 0, 1, 'w-on-far')}</svg>` }],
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

// The one little landscape both windows look at: a sun, a far hill and a near hill. The
// first window (76 by 116) stands further back: a wide view with a low horizon, a small sun
// high at the right and a lot of sky. The second (88 by 132) is closer and further along:
// the horizon is higher, the far hill's crest has crossed to the other side, the near hill
// rises the other way and the sun is larger and lower at the left. It is the same sun, so
// it is 金盞 in both.
const landA = (x, y) =>
  `<circle class="w-land-sun" cx="${x + 34}" cy="${y + 44}" r="7"/>` +
  `<path class="w-land-far" d="M${x - 4} ${y + 120}V${y + 88}C${x + 12} ${y + 74} ${x + 30} ${y + 72} ${x + 80} ${y + 94}V${y + 120}z"/>` +
  `<path class="w-land-near" d="M${x - 4} ${y + 120}V${y + 104}C${x + 24} ${y + 95} ${x + 52} ${y + 99} ${x + 80} ${y + 110}V${y + 120}z"/>`;
const landB = (x, y) =>
  `<circle class="w-land-sun" cx="${x + 29}" cy="${y + 50}" r="9"/>` +
  `<path class="w-land-far2" d="M${x - 4} ${y + 136}V${y + 86}C${x + 30} ${y + 70} ${x + 58} ${y + 62} ${x + 92} ${y + 72}V${y + 136}z"/>` +
  `<path class="w-land-near" d="M${x - 4} ${y + 136}V${y + 112}C${x + 28} ${y + 106} ${x + 60} ${y + 92} ${x + 92} ${y + 96}V${y + 136}z"/>`;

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
    layers: [[0, archWindow('w-win-a', 300, 58, 40, 62, -13) + archWindow('w-win-b', 334, 57, 40, 62, 13)]],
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

function scene(kind, time) {
  const k = String(kind || 'today');
  return k === 'today' ? today(time || timeOfDay()) : k === 'lens' ? lensHome() : k.startsWith('step-') ? step() : k === 'nightcard' ? night(true) : k === 'night' ? night(false) : today('day');
}
const frame0 = (sc, body) => `<svg viewBox="0 0 ${sc.w || 390} ${sc.h}" preserveAspectRatio="${sc.fit || 'xMidYMax slice'}" focusable="false">${body}</svg>`;

export function world(kind, { time = null } = {}) {
  const k = String(kind || 'today');
  const sc = scene(k, time);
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
  for (const [d, body] of sc.layers) {
    const layer = document.createElement('span');
    layer.className = 'w-layer' + (body.includes('w-drift') ? ' w-layer--drift' : '');
    layer.style.zIndex = el.querySelector('.w-layer') ? '2' : '0';
    layer.innerHTML = frame0(sc, body);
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
