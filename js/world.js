// Mumu's hill: the small illustrated scenes behind the feature pages. Quiet on purpose
// (靜圓方, 2026-11-29): a scene has two to four shapes and at most three colours, and the
// colours come from the page's tokens (css/style.css, "world"), so dark mode follows.
//
//   today   one hill, one small sun (a crescent at night), and Mumu, placed by CSS
//   lens    two overlapping circles: two ways of looking at one thing
//   step    the same two circles, small, behind Mumu on a question's header
//   night, nightcard   the bedtime hill, which keeps its own night colours
//
// world(kind) returns the decorative element placed inside a .cblock. Nothing in a scene may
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

// (shapes are coloured from CSS: w-hill and w-sun on Today; w-one, w-two (a ring) and w-both on 換角度)

function today(tod) {
  const sunY = { dawn: 96, day: 70, dusk: 96 }[tod];
  const orb =
    tod === 'night'
      ? '<path class="w-sun" d="M318 52a20 20 0 1 0 14 34a16 16 0 0 1 -14 -34z"/>'
      : `<circle class="w-sun" cx="312" cy="${sunY}" r="16"/>`;
  return {
    h: 152,
    layers: [
      [0.1, orb],
      [0, '<circle class="w-hill" cx="195" cy="624" r="520"/>'],
    ],
  };
}

// 換角度 home: two circles that overlap, and the part they share
function lensHome() {
  return {
    h: 160,
    layers: [
      [0, '<circle class="w-one" cx="118" cy="82" r="52"/><path class="w-both" d="M152 42.7A52 52 0 0 1 152 121.3A52 52 0 0 1 152 42.7z"/><circle class="w-two" cx="186" cy="82" r="52"/>'],
    ],
  };
}

// A question's header: the two circles, small, behind where Mumu listens
function step() {
  return {
    h: 120,
    layers: [[0, '<circle class="w-one" cx="330" cy="58" r="34"/><circle class="w-two" cx="296" cy="58" r="34"/>']],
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

export function world(kind, { time = null } = {}) {
  const k = String(kind || 'today');
  const sc = k === 'today' ? today(time || timeOfDay()) : k === 'lens' ? lensHome() : k.startsWith('step-') ? step() : k === 'nightcard' ? night(true) : k === 'night' ? night(false) : today('day');
  const el = document.createElement('span');
  el.className = `cblock-art world world--${k}`;
  el.setAttribute('aria-hidden', 'true');
  for (const [d, body] of sc.layers) {
    const layer = document.createElement('span');
    layer.className = 'w-layer' + (body.includes('w-drift') ? ' w-layer--drift' : '');
    layer.style.zIndex = el.childElementCount ? '2' : '0';
    layer.innerHTML = `<svg viewBox="0 0 390 ${sc.h}" preserveAspectRatio="xMidYMax slice" focusable="false">${body}</svg>`;
    if (d) {
      layer._d = d;
      live.add(layer);
    }
    el.appendChild(layer);
  }
  bind();
  ask();
  return el;
}
