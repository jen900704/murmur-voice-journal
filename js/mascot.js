// Mumu (姆姆), Murmur's small companion: a cloud-mochi with a sprout on its head. An original
// character drawn for Murmur. It never speaks for the person and never judges; it only
// reacts: idle, listening while they type, thinking while something loads, happy when
// something is done, sleepy at night.
//
// Two drawings of the same character (圓方, circle and square):
//   solid  a white body built from three circles and a rounded block, two big 朱 cheeks,
//          ink eyes, a two-leaf sprout. It needs a colour behind it, so it is used only on
//          colour blocks (Today, the question header, the summary's 黃 circle, bedtime).
//   line   one even ink line with a single 朱 dot on the right cheek. Used on plain paper
//          (the worry screens, journal, about, sheets), where it stays quiet beside writing.
// Never both on one screen. mascot(state, { variant }) picks one; the default is 'line'.
//
// mascotSvg(state, variant) returns an SVG string; mascot() returns a <span> that can be
// switched with setMascot(el, state), which keeps the variant. All motion lives in
// css/style.css under "Mumu", inside prefers-reduced-motion, so the character stays still
// for people who ask.

// The line drawing is built from one model sheet (round 3, 2026-11-29), so every pose has
// the same silhouette and the same face. Units are those of the 124-wide box:
//   body    BODY, one cloud outline 104 wide and 58 tall (1.8 : 1, the sprout not counted),
//           filled with the ground colour. No pose redraws, tilts or squashes it.
//   sprout  SPROUT, a stem and two leaves, the signature; a pose only leans it
//   eyes    two ink dots 4.8 across (4.6% of the body's width), 27 apart (26%), on y 61;
//           a pose may move the pair by a unit or two to look somewhere, or close them
//   cheeks  two 柿 dots (--persimmon) 8.8 across (8.5%), 24 either side of the middle
//   mouth   one small mark under the eyes, from MOUTHS
//   paw     PAW, one small rounded stub; raised (greet) or holding a note (read)
//   line    1.8 units for the outline (round 6d, a softer green-grey ink, css/round6.css);
//           the face keeps its darker ink
// A pose is a row in POSES that only picks parts: where the eyes look, which mouth, how far
// the sprout leans, which paws, a prop and small marks beside the body. Feature poses:
//   greet    sitting on a hill, one small paw up, a small shadow under it (Today)
//   curious  looking across at the two windows (換角度)
//   read     looking down at a small note it holds (語言鏡)
// and the states that follow what is happening: idle (rest), listen, think, happy, sleepy.
// No pose is tied to a mood score, a streak or a count: Mumu never looks sad at anyone.
// A prop (the hill) is drawn with the pose unless the scene around Mumu already supplies
// it ({ prop: false }).

// round 6d: the two side lobes are no longer mirror images. The left one is a touch fuller and
// the right one sits a little lower, as a hand would draw it; the width and height stay the same.
const BODY = 'M29 82 C11 82 4 66 15 57 C9 43.5 25.5 32 41 38.5 C45.5 21.5 78 21.5 85.5 40 C99 35 112 46.5 107.5 58.5 C119 67 112.5 82 95 82 Q62 86 29 82 Z';
const MID = 62; // the face's middle
const EYE_SEP = 27;
const EYE_Y = 61;
const EYE_R = 2.4;
const CHEEK_R = 4.4;
const CHEEK_DX = 24;
const CHEEK_Y = 68.5;

export const MASCOT_STATES = ['idle', 'listen', 'think', 'happy', 'sleepy', 'greet', 'curious', 'read'];
// the three poses that belong to a feature; setMascot(el, 'idle') returns such a Mumu to its own pose
export const FEATURE_POSES = ['greet', 'curious', 'read'];
export const MASCOT_VARIANTS = ['line', 'solid'];

const SPROUT_ROT = { idle: 0, listen: 14, think: -8, happy: 6, sleepy: -38 };

function solidSvg(state) {
  const s = SPROUT_ROT[state] === undefined ? 'idle' : state; // the bedtime drawing has the five states only
  const face = {
    idle: '<g class="mumu-eyes"><circle cx="49" cy="60" r="4"/><circle cx="73" cy="60" r="4"/></g><path class="mm-ink" d="M56 67 a5 5 0 0 0 10 0z"/>',
    listen: '<g class="mumu-eyes"><circle cx="49" cy="60" r="5"/><circle cx="73" cy="60" r="5"/></g><circle class="mm-ink" cx="61" cy="69" r="3"/>',
    think: '<g class="mumu-eyes"><circle cx="52" cy="57" r="4"/><circle cx="76" cy="57" r="4"/></g><rect class="mm-ink" x="57" y="68" width="9" height="3"/>',
    happy: '<g class="mumu-eyes"><path d="M44 62 a5 5 0 0 1 10 0z"/><path d="M68 62 a5 5 0 0 1 10 0z"/></g><path class="mm-ink" d="M54 66 a7 7 0 0 0 14 0z"/>',
    sleepy: '<g class="mumu-eyes"><rect x="44" y="59" width="10" height="3"/><rect x="68" y="59" width="10" height="3"/></g><circle class="mm-ink" cx="61" cy="69" r="2"/>',
  }[s];
  const extra = {
    idle: '',
    listen: '<g class="mumu-arcs"><path class="mm-arc-a" d="M108 30 A14 14 0 0 1 108 58"/><path class="mm-arc-b" d="M114 22 A22 22 0 0 1 114 66"/></g>',
    think: '<g class="mumu-dots"><rect class="mm-on" x="97" y="24" width="5" height="5"/><rect class="mm-pink" x="104" y="12" width="8" height="8"/><rect class="mm-sun" x="110" y="-8" width="12" height="12"/></g>',
    happy: '<g class="mumu-sparks"><path class="mm-sun" d="M108 2 L112 12 L122 16 L112 20 L108 30 L104 20 L94 16 L104 12Z"/><circle class="mm-pink" cx="12" cy="32" r="5"/></g>',
    sleepy: '<g class="mumu-z"><path class="mm-sun" d="M116 4 A12 12 0 1 0 122 24 A9.5 9.5 0 0 1 116 4Z"/></g>',
  }[s];
  return `<svg class="mumu-svg" viewBox="0 -12 124 104" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
  <g class="mumu-body-g">
    <g class="mumu-sprout" transform="rotate(${SPROUT_ROT[s]} 62 20)"><path class="mumu-leaf" d="M62 20 A15 15 0 0 1 47 5 A15 15 0 0 1 62 20Z"/><path class="mumu-leaf" d="M62 20 A12 12 0 0 0 74 8 A12 12 0 0 0 62 20Z"/></g>
    <g class="mm-body"><circle cx="36" cy="54" r="20"/><circle cx="61" cy="43" r="24"/><circle cx="88" cy="56" r="19"/><rect x="16" y="54" width="91" height="29" rx="14.5"/></g>
    <circle class="mm-cheek" cx="38" cy="69" r="6"/><circle class="mm-cheek" cx="84" cy="69" r="6"/>
    ${face}
  </g>
  ${extra}
</svg>`;
}

// ----- the parts -----
const r1 = (v) => Math.round(v * 10) / 10;
function eyes(kind = 'dot', [dx, dy] = [0, 0]) {
  const xs = [MID - EYE_SEP / 2 + dx, MID + EYE_SEP / 2 + dx];
  const y = EYE_Y + dy;
  if (kind === 'up') return `<g class="mumu-eyes mm-stroke">${xs.map((x) => `<path d="M${r1(x - 4)} ${r1(y + 1)} q4 -5.5 8 0"/>`).join('')}</g>`;
  if (kind === 'down') return `<g class="mumu-eyes mm-stroke">${xs.map((x) => `<path d="M${r1(x - 4)} ${r1(y - 1)} q4 4.5 8 0"/>`).join('')}</g>`;
  return `<g class="mumu-eyes">${xs.map((x) => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${EYE_R}"/>`).join('')}</g>`;
}
const MOUTHS = {
  smile: (x, y) => `<path class="mm-stroke" d="M${r1(x - 4)} ${r1(y)} q4 4 8 0"/>`,
  small: (x, y) => `<path class="mm-stroke" d="M${r1(x - 2.6)} ${r1(y)} q2.6 2.4 5.2 0"/>`,
  flat: (x, y) => `<path class="mm-stroke" d="M${r1(x - 3)} ${r1(y + 1.5)} h6"/>`,
  o: (x, y) => `<ellipse class="mm-ink" cx="${r1(x)}" cy="${r1(y + 1.6)}" rx="2" ry="2.3"/>`,
  open: (x, y) => `<path class="mm-ink mm-stroke" d="M${r1(x - 4.5)} ${r1(y - 0.5)} q4.5 7 9 0 z"/>`,
};
const mouth = (kind = 'smile', [dx, dy] = [0, 0]) => (MOUTHS[kind] || MOUTHS.smile)(MID + dx, 66.5 + dy);
const cheeks = (dy = 0) => `<circle class="mm-cheek" cx="${MID - CHEEK_DX}" cy="${CHEEK_Y + dy}" r="${CHEEK_R}"/><circle class="mm-cheek" cx="${MID + CHEEK_DX}" cy="${CHEEK_Y + dy}" r="${CHEEK_R}"/>`;
const sproutPart = (deg = 0) =>
  `<g class="mumu-sprout mm-stroke" transform="rotate(${deg} 63 27)"><path d="M63 28 Q62 20 64 13"/><path class="mumu-leaf" d="M64 14 C56 16 49 12 47 5 C55 2 62 6 64 14Z"/><path class="mumu-leaf" d="M64 13 C70 14 77 10 79 3 C72 1 65 5 64 13Z"/></g>`;
// the paw: one small rounded stub, 11 by 16. Raised, it leaves the right of the body (its
// base is hidden behind the outline). Round 6d drops the two motion lines that stood beside it.
const PAW_UP =
  '<g class="mm-wave"><rect class="mm-paw mm-stroke" x="101.5" y="31" width="11" height="19" rx="5.5" transform="rotate(28 107 50)"/></g>';
// where Mumu sits on a hill: a small, uneven patch of shade under the body, so it rests on the
// ground instead of floating over it
const SHADOW = '<path class="mm-shadow" d="M24 85.6 C27 82.6 45 82.2 63 82.4 C80 82.6 97 83 101 85.4 C102.5 87.4 88 88.6 64 88.8 C42 89 23 88.2 24 85.6Z"/>';
// holding: the same paw seen end-on, a circle 8 across
const pawHold = (x, y) => `<circle class="mm-paw mm-stroke" cx="${x}" cy="${y}" r="4"/>`;
const NOTE =
  '<g class="mm-note-g" transform="rotate(-4 62 80)"><rect class="mm-note mm-stroke" x="41" y="70" width="42" height="21" rx="1.5"/><rect class="mm-lit" x="46" y="74.5" width="15" height="5"/><path class="mm-rule" d="M65 77 h13 M46 85 h22"/></g>' +
  pawHold(41.5, 73.5) + pawHold(82.5, 70.5);

const POSES = {
  idle: {},
  listen: {
    sprout: 14,
    mouth: 'o',
    extra: '<g class="mumu-arcs mm-stroke"><path d="M113 38 q5 7 0 14"/><path d="M118.5 33.5 q8 11.5 0 23"/></g>',
  },
  think: {
    sprout: -8,
    look: [2.5, -2.5],
    mouth: 'flat',
    extra: '<g class="mumu-dots"><circle class="mm-ink" cx="102" cy="27" r="1.6"/><circle class="mm-ink" cx="109.5" cy="17" r="2.2"/><circle class="mm-stroke" cx="116.5" cy="5" r="4.5"/></g>',
  },
  happy: {
    sprout: 6,
    eyes: 'up',
    mouth: 'open',
    extra: '<g class="mumu-sparks mm-stroke"><path d="M110 10 v12 M104 16 h12"/><path d="M12 30 v8 M8 34 h8"/></g>',
  },
  sleepy: {
    sprout: -38,
    eyes: 'down',
    mouth: 'flat',
    extra: '<g class="mumu-z mm-stroke"><path d="M103 22 h8 l-8 8 h8"/><path d="M115 7 h5 l-5 5 h5"/></g>',
  },
  // sitting on a hill with one small paw up: the scene's hill covers the lowest part of the body
  greet: {
    sprout: 8,
    look: [0, -1],
    behind: PAW_UP,
    under: SHADOW,
    prop: '<path class="mm-prop mm-hill" d="M-6 92 V79 Q60 71 130 79 V92 Z"/>',
  },
  // looking across at the two windows: the eyes and the sprout go that way, the body does not move
  curious: {
    sprout: -12,
    look: [-4, -0.5],
    mouth: 'small',
    mouthAt: [-4, -0.5],
  },
  // reading: the eyes lowered, a small note held in front with one line lit
  read: {
    sprout: -6,
    look: [0, 0.5],
    mouth: 'small',
    mouthAt: [0, -1.5],
    cheekY: -3,
    hold: NOTE,
  },
};

// The pose's inner markup, without the <svg>: a scene can place it inside its own drawing
// (wrap it in an element with the classes "mumu-svg mumu-v-line").
export function mascotGroup(state = 'idle', { prop = true } = {}) {
  const p = POSES[state] || POSES.idle;
  return `<g class="mumu-pose">
  ${p.under || ''}
  <g class="mumu-body-g">
    ${sproutPart(p.sprout || 0)}
    ${p.behind || ''}
    <path class="mm-body mm-stroke" d="${BODY}"/>
    ${eyes(p.eyes, p.look)}${mouth(p.mouth, p.mouthAt || p.look)}
    ${cheeks(p.cheekY || 0)}
    ${p.hold || ''}
  </g>
  ${p.extra || ''}
</g>${prop && p.prop ? p.prop : ''}`;
}

// the model sheet's numbers, for the documentation and the tests
export const MODEL = { bodyWidth: 104, bodyHeight: 58, eye: EYE_R * 2, eyeSeparation: EYE_SEP, cheek: CHEEK_R * 2, line: 1.8 };

function lineSvg(s, opts) {
  return `<svg class="mumu-svg" viewBox="0 -12 124 104" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">${mascotGroup(s, opts)}</svg>`;
}

export function mascotSvg(state = 'idle', variant = 'line', opts = {}) {
  const s = MASCOT_STATES.includes(state) ? state : 'idle';
  return variant === 'solid' ? solidSvg(s) : lineSvg(s, opts);
}

// mascot(state, { prop: false }) leaves the pose's prop out when the scene draws its own.
export function mascot(state = 'idle', { size = 72, label = '', variant = 'line', prop = true } = {}) {
  const el = document.createElement('span');
  const v = MASCOT_VARIANTS.includes(variant) ? variant : 'line';
  el.className = `mumu mumu--${state} mumu-v-${v}`;
  el.style.setProperty('--mumu-size', `${size}px`);
  if (label) {
    el.setAttribute('role', 'img');
    el.setAttribute('aria-label', label);
  } else el.setAttribute('aria-hidden', 'true');
  el.dataset.state = state;
  el.dataset.variant = v;
  if (!prop) el.dataset.prop = 'off';
  // a Mumu drawn in a feature pose rests in that pose
  if (FEATURE_POSES.includes(state)) el.dataset.home = state;
  el.innerHTML = mascotSvg(state, v, { prop });
  return el;
}

// Switch the state. 'idle' means "at rest": a Mumu that began in a feature pose goes back to it.
export function setMascot(el, state) {
  if (!el) return;
  const next = state === 'idle' && el.dataset.home ? el.dataset.home : state;
  if (el.dataset.state === next) return;
  const v = el.dataset.variant === 'solid' ? 'solid' : 'line';
  el.dataset.state = next;
  el.className = `mumu mumu--${next} mumu-v-${v}`;
  el.innerHTML = mascotSvg(next, v, { prop: el.dataset.prop !== 'off' });
}

// Which state fits the hour: sleepy at night (the same hours as Today's crescent, js/world.js),
// otherwise at rest.
export function restingState(date = new Date()) {
  // the same ?tod= link as Today's sky (js/world.js), so Mumu sleeps only under the night sky
  const ask = typeof location !== 'undefined' ? new URLSearchParams(location.search).get('tod') : null;
  if (ask && ['dawn', 'day', 'dusk', 'night'].includes(ask)) return ask === 'night' ? 'sleepy' : 'idle';
  const h = date.getHours();
  return h >= 20 || h < 5 ? 'sleepy' : 'idle';
}
