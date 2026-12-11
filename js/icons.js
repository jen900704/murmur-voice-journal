// Two icon families (round 2, 2026-11-29), both drawn here and nowhere else. Since round 3
// the tab bar, the header's help button and the help sheet use the illustrated line family
// too, so the solid family is left for small marks inside buttons, tags and tools:
//
// 1. Solid pictograms (P, icon()) for small interface marks: tabs, tools, buttons, tags.
//    24 x 24, one colour. Each is one solid mass in the current text colour (class m), built
//    from circles, blocks and straight cuts. Details inside the mass are knocked out in the
//    ground colour (k is a 2 px square-capped line, kf a fill; the ground comes from
//    --ic-ground, the page colour by default). Details outside the mass are 2.2 px
//    square-capped lines in the text colour (o). Each has one small dot (d): outside the mass
//    it is the text colour, inside the mass (d di) it is knocked out. The one exception to
//    "one colour" is the current tab, whose dot is 金盞 (--marigold).
//
// 2. Illustrated line icons (T, lineIcon()) for topics and feature cards: Today's nine
//    areas (26 px) and the cards on the 換角度 home (28 px). A 1.75 px round-capped 玉
//    outline (ln; lg is the same outline filled with the ground, for a shape that overlaps
//    another) and exactly one tiny coloured detail (a, with am 金盞, ap 柿, ab 粉 or ah the
//    light hill green). The line keeps its width at every size.
//
// No emoji is used as an icon and no other icon set is drawn, so every symbol matches.
// Mumu (js/mascot.js) and the card scenes (js/scene.js) are illustrations, not icons.

const P = {
  // tools
  breathe: '<path class="o" d="M20.5 12a8.5 8.5 0 1 1-17 0a8.5 8.5 0 1 1 17 0"/><circle class="m" cx="12" cy="12" r="4.8"/><circle class="d di" cx="12" cy="12" r="1.9"/>',
  calm: '<rect class="m" x="3" y="6.5" width="18" height="11" rx="5.5"/><path class="k" d="M7 12q1.25-3 2.5 0t2.5 0t2.5 0t2.5 0"/><circle class="d" cx="19.5" cy="4" r="1.9"/>',
  write: '<path class="m" d="M4.5 19.5L6 14.5l9-9L18.5 9l-9 9z"/><path class="k" d="M13 7.5l3.5 3.5"/><path class="o" d="M12.5 19.5H16"/><circle class="d" cx="19.6" cy="19.5" r="1.8"/>',
  moon: '<path class="m" d="M14.5 4A8.5 8.5 0 1 0 20 15.5A7 7 0 0 1 14.5 4z"/><circle class="d" cx="19" cy="6" r="2"/>',
  mic: '<rect class="m" x="9" y="3" width="6" height="11" rx="3"/><path class="o" d="M6 11a6 6 0 0 0 12 0M12 17v4"/><circle class="d di" cx="12" cy="7" r="1.6"/>',
  lens: '<circle class="m" cx="9" cy="12" r="6"/><path class="o" d="M21 12a6 6 0 1 1-12 0a6 6 0 1 1 12 0"/><circle class="d" cx="17.5" cy="12" r="2"/>',
  // kinds of worry
  work: '<rect class="m" x="3.5" y="8" width="17" height="12" rx="2"/><path class="o" d="M9 8V5h6v3"/><path class="k" d="M3.5 13.5h17"/><circle class="d di" cx="12" cy="13.5" r="1.9"/>',
  relationship: '<path class="m" d="M12 20s-7.5-4.4-7.5-10A4.2 4.2 0 0 1 12 7.6 4.2 4.2 0 0 1 19.5 10c0 5.6-7.5 10-7.5 10z"/><circle class="d di" cx="12" cy="12" r="1.9"/>',
  family: '<path class="m" d="M3.5 11.5L12 4l8.5 7.5V20h-17z"/><rect class="kf" x="10" y="14" width="4" height="6"/><circle class="d di" cx="12" cy="10" r="1.7"/>',
  self: '<path class="o" d="M12 20v-7M7.5 20h9"/><path class="m" d="M12 12c0-4-3-6.5-7-6.5 0 4 3 6.5 7 6.5zM12 14c0-3.5 3-6 7-6 0 3.5-3 6-7 6z"/><circle class="d" cx="18.5" cy="17.5" r="1.7"/>',
  loss: '<path class="m" d="M6 18C6 10 11 5 19 5c0 8-5 13-13 13z"/><path class="k" d="M7 17l6-6"/><path class="o" d="M4 20l1.5-1.5"/><circle class="d" cx="18.5" cy="18.5" r="1.8"/>',
  other: '<path class="m" d="M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v8a2.5 2.5 0 0 1-2.5 2.5H10l-4.5 3.5V17A2.5 2.5 0 0 1 4 14.5z"/><path class="k" d="M8 10.5h.01M16 10.5h.01"/><circle class="d di" cx="12" cy="10.5" r="1.7"/>',
  // lens home
  deck: '<path class="o" d="M4.5 7.5v10A2.5 2.5 0 0 0 7 20h8"/><rect class="m" x="7.5" y="3.5" width="11" height="14" rx="2"/><circle class="d di" cx="13" cy="8.5" r="1.9"/>',
  compass: '<circle class="m" cx="12" cy="12" r="8.5"/><path class="kf" d="M15.8 8.2l-2.2 5.4-5.4 2.2 2.2-5.4z"/><circle class="d di" cx="12" cy="12" r="1.5"/>',
  bookmark: '<path class="m" d="M6.5 3.5h11v17L12 16.5l-5.5 4z"/><circle class="d di" cx="12" cy="9" r="1.9"/>',
  gentle: '<path class="m" d="M3.5 5.5h7.5a2 2 0 0 1 1 .3 2 2 0 0 1 1-.3h7.5V18.5h-7.5a2 2 0 0 0-1 .3 2 2 0 0 0-1-.3H3.5z"/><path class="k" d="M12 7v10"/><circle class="d di" cx="16.5" cy="10" r="1.7"/>',
  // heaviness, light to heavy
  sun: '<path class="o" d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8"/><circle class="m" cx="12" cy="12" r="4.6"/><circle class="d di" cx="12" cy="12" r="1.8"/>',
  partly: '<circle class="d" cx="8.5" cy="8.5" r="4.2"/><path class="m" d="M8 19.5a3.5 3.5 0 0 1 .4-7 5 5 0 0 1 9.4 1.4A3 3 0 0 1 17.5 19.5z"/>',
  cloud: '<path class="m" d="M7 18a4 4 0 0 1 .5-8 5.5 5.5 0 0 1 10.4 1.6A3.3 3.3 0 0 1 17.5 18z"/><circle class="d" cx="18.5" cy="6.5" r="1.8"/>',
  rain: '<path class="m" d="M7 14.5a4 4 0 0 1 .5-8 5.5 5.5 0 0 1 10.4 1.6A3.3 3.3 0 0 1 17.5 14.5z"/><path class="o" d="M8.5 17.5l-1 3M16.5 17.5l-1 3"/><circle class="d" cx="12" cy="19" r="1.7"/>',
  storm: '<path class="m" d="M7 14.5a4 4 0 0 1 .5-8 5.5 5.5 0 0 1 10.4 1.6A3.3 3.3 0 0 1 17.5 14.5z"/><path class="o" d="M7.5 17.5l-.8 2.5M17.5 17.5l-.8 2.5"/><path class="d" d="M13.2 13.5l-3.4 4.3h2.4l-1.4 3.7 4.4-5h-2.5l1.5-3z"/>',
  // rating faces, 1 to 5
  face1: '<circle class="m" cx="12" cy="12" r="8.5"/><path class="k" d="M9 9.5h.01M15 9.5h.01"/><path class="k" d="M9 15.5h6"/><circle class="d di" cx="17.2" cy="13.6" r="1.6"/>',
  face2: '<circle class="m" cx="12" cy="12" r="8.5"/><path class="k" d="M9 9.5h.01M15 9.5h.01"/><path class="k" d="M9.5 15a3.5 3.5 0 0 0 5 0"/><circle class="d di" cx="17.2" cy="13.6" r="1.6"/>',
  face3: '<circle class="m" cx="12" cy="12" r="8.5"/><path class="k" d="M9 9.5h.01M15 9.5h.01"/><path class="k" d="M8.5 14a4.5 4.5 0 0 0 7 0"/><circle class="d di" cx="17.2" cy="13.6" r="1.6"/>',
  face4: '<circle class="m" cx="12" cy="12" r="8.5"/><path class="k" d="M8 10.5q1-1.5 2 0M14 10.5q1-1.5 2 0"/><path class="kf" d="M8 13.5h8a4 4 0 0 1-8 0z"/><circle class="d" cx="12" cy="15.3" r="1.5"/>',
  face5: '<circle class="m" cx="11.5" cy="12.5" r="8.5"/><path class="k" d="M7.5 11q1-1.5 2 0M13.5 11q1-1.5 2 0"/><path class="kf" d="M7 13.5h9a4.5 4.5 0 0 1-9 0z"/><path class="d" d="M20 1.5l.9 2.1 2.1.9-2.1.9-.9 2.1-.9-2.1-2.1-.9 2.1-.9z"/>',
  // the nine-grid areas that have no icon above, and the dice that shuffles the question
  people: '<circle class="m" cx="8.5" cy="12" r="6"/><circle class="m" cx="16.5" cy="12" r="4.5"/><path class="k" d="M6.5 11h.01M10 11h.01"/><circle class="d di" cx="16.5" cy="12" r="1.7"/>',
  body: '<path class="m" d="M3 13.5A5.5 5.5 0 0 1 8.5 8H21v8H3z"/><path class="o" d="M3 16v3.5M21 16v3.5"/><path class="k" d="M12 8v8"/><circle class="d di" cx="7.5" cy="12.5" r="1.9"/>',
  money: '<circle class="m" cx="12" cy="12" r="8.5"/><rect class="kf" x="9.5" y="9.5" width="5" height="5"/><circle class="d" cx="19.5" cy="4.5" r="1.9"/>',
  dice: '<rect class="m" x="3.5" y="3.5" width="17" height="17"/><path class="k" d="M8 8h.01M16 16h.01M16 8h.01M8 16h.01"/><circle class="d di" cx="12" cy="12" r="1.8"/>',
  // the language mirror: a round glass with one line of words in it
  mirror: '<circle class="m" cx="10.5" cy="10.5" r="7.5"/><path class="k" d="M7 10.5h7"/><path class="o" d="M16.5 16.5l4 4"/><circle class="d" cx="19.5" cy="5" r="1.9"/>',
  // small utility
  lock: '<path class="o" d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/><rect class="m" x="5.5" y="10.5" width="13" height="10" rx="2"/><circle class="d di" cx="12" cy="15.5" r="1.9"/>',
  close: '<path class="o" d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>',
  arrow: '<path class="o" d="M5 12h13M12.5 6l6 6-6 6"/>',
  help: '<circle class="m" cx="12" cy="12" r="8.5"/><path class="k" d="M15.5 12a3.5 3.5 0 1 1-7 0a3.5 3.5 0 1 1 7 0M12 3.5v5M12 15.5v5M3.5 12h5M15.5 12h5"/><circle class="d di" cx="12" cy="12" r="1.6"/>',
  card: '<rect class="m" x="3.5" y="5.5" width="17" height="13" rx="2"/><path class="k" d="M7.5 18.5V13a3 3 0 0 1 6 0v5.5"/><circle class="d di" cx="16.5" cy="10" r="1.8"/>',
  // tab bar
  today: '<circle class="m" cx="12" cy="10.5" r="5.5"/><path class="o" d="M3.5 19.5h17"/><circle class="d di" cx="12" cy="10.5" r="1.9"/>',
  journal: '<rect class="m" x="5" y="3.5" width="14" height="17" rx="2"/><path class="k" d="M9 8.5h6M9 12.5h4"/><circle class="d di" cx="15" cy="16.5" r="1.8"/>',
  trends: '<path class="m" d="M3 20l6-8 4 3.5 6.5-8V20z"/><circle class="d" cx="19.5" cy="5" r="2.1"/>',
  about: '<circle class="m" cx="12" cy="12" r="8.5"/><path class="k" d="M12 11.5v5"/><circle class="d di" cx="12" cy="7.8" r="1.7"/>',
};

// The illustrated family. Keys are topic and card names, not the solid family's names.
const BUBBLE = 'M6.5 4.5h11a3 3 0 0 1 3 3v6a3 3 0 0 1-3 3H11l-4.5 3.5v-3.5a3 3 0 0 1-3-3v-6a3 3 0 0 1 3-3z';
const T = {
  // Today's nine areas
  work: '<path class="ln" d="M9 8V6.5A1.5 1.5 0 0 1 10.5 5h3A1.5 1.5 0 0 1 15 6.5V8"/><rect class="ln" x="3.5" y="8" width="17" height="11.5" rx="2.5"/><path class="ln" d="M3.5 13h7M13.5 13h7"/><rect class="ln a am" x="10.5" y="11.5" width="3" height="3" rx="0.8"/>',
  people: '<path class="ln" d="M11 4h7a3 3 0 0 1 3 3v3a3 3 0 0 1-3 3h-7a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3z"/><path class="lg" d="M6.5 9.5h7a3 3 0 0 1 3 3V15a3 3 0 0 1-3 3H9l-3 2.5V18a3 3 0 0 1-2.5-3v-2.5a3 3 0 0 1 3-3z"/><circle class="a am" cx="10" cy="13.8" r="1.5"/>',
  family: '<path class="ln" d="M5.5 11.5v8h13v-8"/><path class="ln" d="M10.5 19.5V15h3v4.5"/><path class="ln a ap" d="M3.5 11.5L12 4.5l8.5 7z"/>',
  love: '<path class="ln" d="M12 19.5s-7.5-4.4-7.5-9.7A4.1 4.1 0 0 1 12 7.4a4.1 4.1 0 0 1 7.5 2.4c0 5.3-7.5 9.7-7.5 9.7z"/><circle class="a ap" cx="15.3" cy="10.4" r="1.5"/>',
  body: '<path class="ln a am" d="M17.3 3.5a5 5 0 1 0 3.4 7.6a4.2 4.2 0 0 1-3.4-7.6z"/><rect class="ln" x="3" y="13" width="15" height="7.5" rx="3.5"/><path class="ln" d="M7 16.5q3.5 1.6 7 0"/>',
  money: '<circle class="ln" cx="12" cy="12" r="8.5"/><rect class="ln a am" x="9.8" y="9.8" width="4.4" height="4.4" rx="0.6"/>',
  self: '<path class="ln" d="M12 20.5v-8M7.5 20.5h9"/><path class="ln a ah" d="M12 12.5C8 13 4.8 10.8 4 6.5c4.3-.6 7.5 1.6 8 6z"/><path class="ln" d="M12 14.5c.4-3.6 3.2-5.6 7-5.2-.4 3.6-3.2 5.6-7 5.2z"/>',
  small: '<path class="ln" d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.5 1.5M16.9 16.9l1.5 1.5M5.6 18.4l1.5-1.5M16.9 7.1l1.5-1.5"/><circle class="ln a am" cx="12" cy="12" r="4"/>',
  unsure: `<path class="ln" d="${BUBBLE}"/><circle class="dot" cx="8.5" cy="10.5" r="1.1"/><circle class="dot" cx="12" cy="10.5" r="1.1"/><circle class="a ap" cx="15.6" cy="10.5" r="1.4"/>`,
  // 換角度 home
  deck: '<rect class="ln" x="8.5" y="3.5" width="11" height="14" rx="2"/><rect class="lg" x="4.5" y="6.5" width="11" height="14" rx="2"/><circle class="a am" cx="10" cy="13.5" r="1.7"/>',
  fit: '<circle class="ln" cx="12" cy="12" r="8.5"/><path class="ln a ap" d="M15.6 8.4l-2.1 5.1-5.1 2.1 2.1-5.1z"/>',
  saved: '<path class="ln" d="M7 4h10v16.5l-5-3.8-5 3.8z"/><circle class="a am" cx="12" cy="9.5" r="1.7"/>',
  play: '<rect class="ln" x="4" y="4" width="16" height="16" rx="3.5"/><circle class="dot" cx="8.5" cy="8.5" r="1.2"/><circle class="dot" cx="15.5" cy="15.5" r="1.2"/><circle class="a am" cx="12" cy="12" r="1.6"/>',
  // links that leave the app (js/links.js): a box with an arrow going out of its corner
  out: '<path class="ln" d="M10.5 5.5h-4a1.5 1.5 0 0 0-1.5 1.5v10.5A1.5 1.5 0 0 0 6.5 19H17a1.5 1.5 0 0 0 1.5-1.5v-4M14 5h5v5M19 5l-8 8"/>',
  // three words to ideas (js/inspire): three paper slips, and the marks for each kind of idea
  slips: '<rect class="ln" x="3.5" y="6.5" width="5" height="13" rx="1.2"/><rect class="lg" x="9.5" y="4" width="5" height="15.5" rx="1.2"/><rect class="ln" x="15.5" y="6.5" width="5" height="13" rx="1.2"/><circle class="a am" cx="12" cy="7.3" r="1.1"/>',
  note: '<path class="ln" d="M9.5 17.5V6l9-2v11.5"/><circle class="ln" cx="7.25" cy="17.5" r="2.25"/><circle class="ln a am" cx="16.25" cy="15.5" r="2.25"/>',
  cup: '<path class="ln" d="M5.5 9.5h10V15a4 4 0 0 1-4 4h-2a4 4 0 0 1-4-4zM15.5 11h1.75a2.25 2.25 0 0 1 0 4.5H15.5M8.5 6.5V4.5M12 6.5V4"/><circle class="a am" cx="10.5" cy="13.5" r="1.4"/>',
  trail: '<path class="ln" d="M6 20c0-4.5 6-3.5 6-8s6-3.5 6-8"/><circle class="dot" cx="6" cy="20" r="1.3"/><circle class="a am" cx="18" cy="4" r="1.6"/>',
  scissors: '<circle class="ln" cx="7" cy="17.5" r="2.5"/><circle class="ln" cx="17" cy="17.5" r="2.5"/><path class="ln" d="M8.4 15.4L16 4M15.6 15.4L8 4"/><circle class="a ap" cx="12" cy="10" r="1.2"/>',
  heart: '<path class="ln" d="M12 19.5s-7-4.2-7-9.3A3.8 3.8 0 0 1 12 8a3.8 3.8 0 0 1 7 2.2c0 5.1-7 9.3-7 9.3z"/><circle class="a ab" cx="9.2" cy="10.6" r="1.3"/>',
  house: '<path class="ln" d="M4.5 11.5L12 5l7.5 6.5M6.5 10v9.5h11V10"/><rect class="ln a am" x="10.3" y="14" width="3.4" height="5.5" rx="0.6"/>',
  eye: '<path class="ln" d="M3.5 12s3.2-5.5 8.5-5.5 8.5 5.5 8.5 5.5-3.2 5.5-8.5 5.5S3.5 12 3.5 12z"/><circle class="a am" cx="12" cy="12" r="2.3"/>',
  paw: '<path class="ln" d="M12 12.5c-2.6 0-4.5 2-4.5 4 0 1.6 1.4 2.3 2.6 2 1.3-.4 2.5-.4 3.8 0 1.2.3 2.6-.4 2.6-2 0-2-1.9-4-4.5-4z"/><circle class="dot" cx="6.5" cy="10.5" r="1.4"/><circle class="dot" cx="10" cy="7" r="1.4"/><circle class="a ap" cx="14" cy="7" r="1.4"/><circle class="dot" cx="17.5" cy="10.5" r="1.4"/>',
  gentle: '<path class="ln" d="M12 6.5c-2-1.5-5-1.8-8-1.2v12.2c3-.6 6-.3 8 1.2 2-1.5 5-1.8 8-1.2V5.3c-3-.6-6-.3-8 1.2zM12 6.5v12.2"/><path class="ln a ab" d="M14.8 5.6v5l1.3-1 1.3 1V5.2"/>',
  // the header's quiet way to support (round 3): a speech bubble with a small heart in it
  help: `<path class="ln" d="${BUBBLE}"/><path class="dot" d="M12 14.1s-3.5-2.1-3.5-4.6a1.95 1.95 0 0 1 3.5-1.2 1.95 1.95 0 0 1 3.5 1.2c0 2.5-3.5 4.6-3.5 4.6z"/>`,
  // the tab bar (round 3): the same line as the topics. The one detail (a) is 金盞 on the
  // current tab and the line's own colour on the others (css/style.css, round 3).
  tabToday: '<path class="ln" d="M3 19.5C5.5 14.5 9 12 12.5 12s6.5 2.5 8.5 7.5z"/><circle class="ln a am" cx="17.2" cy="6.8" r="2.6"/>',
  tabLens: '<path class="ln" d="M3.5 19.5V10.3a4.3 4.3 0 0 1 8.6 0v9.2z"/><path class="lg" d="M11 19.5v-7.5a4.75 4.75 0 0 1 9.5 0v7.5z"/><circle class="a am" cx="15.75" cy="12.5" r="1.6"/>',
  tabWords: '<circle class="ln" cx="10.5" cy="10.5" r="6.5"/><path class="ln" d="M15.3 15.3l5.2 5.2"/><rect class="a am" x="7" y="9" width="7" height="3" rx="1"/>',
  tabJournal: '<rect class="ln" x="5" y="3.5" width="14" height="17" rx="2.5"/><path class="ln" d="M9 8.5h6M9 12.5h6"/><circle class="a am" cx="9.6" cy="16.5" r="1.5"/>',
  tabAbout: '<circle class="ln" cx="12" cy="12" r="8.5"/><path class="ln" d="M12 11.5v5"/><circle class="a am" cx="12" cy="7.9" r="1.4"/>',
  // the help sheet's three marks, in the line's colour only (find: a compass, the door to 找資源)
  calm: '<rect class="ln" x="3" y="6.5" width="18" height="11" rx="5.5"/><path class="ln" d="M7 12q1.25-2.6 2.5 0t2.5 0t2.5 0t2.5 0"/>',
  lock: '<path class="ln" d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/><rect class="ln" x="5.5" y="10.5" width="13" height="10" rx="2.5"/><circle class="dot" cx="12" cy="15.5" r="1.4"/>',
  find: '<circle class="ln" cx="12" cy="12" r="8.5"/><path class="ln" d="M15.6 8.4l-2.1 5.1-5.1 2.1 2.1-5.1z"/>',
  next: '<path class="ln" d="M9 20.5V4M6 20.5h6"/><path class="ln a am" d="M9 6h8l2.5 2.75L17 11.5H9z"/>',
  // the header's language button: a globe (one meridian, the equator), 玉 only, like the help icon
  globe: '<circle class="ln" cx="12" cy="12" r="8.5"/><path class="ln" d="M3.5 12h17M12 3.5c-2.3 2.2-3.5 5-3.5 8.5s1.2 6.3 3.5 8.5c2.3-2.2 3.5-5 3.5-8.5S14.3 5.7 12 3.5z"/>',
  // the mark beside the language in use
  check: '<path class="ln" d="M5.5 12.6l4.1 4.1 8.9-9.4"/>',
  around: '<circle class="ln" cx="12" cy="12" r="8.5"/><circle class="lg" cx="12" cy="3.5" r="1.8"/><circle class="lg" cx="4.7" cy="16.2" r="1.8"/><circle class="lg" cx="19.3" cy="16.2" r="1.8"/><circle class="ln a ab" cx="12" cy="12" r="3"/>',
};

export const ICON_NAMES = Object.keys(P);
export const LINE_ICON_NAMES = Object.keys(T);

export function lineIconSvg(name, size = 26) {
  return `<svg class="ic-line" viewBox="0 0 24 24" width="${size}" height="${size}" aria-hidden="true" focusable="false">${T[name] || T.unsure}</svg>`;
}

// <span class="icon icon-line"> holding an illustrated icon, for topics and feature cards.
export function lineIcon(name, { size = 26, label = '' } = {}) {
  const el = document.createElement('span');
  el.className = `icon icon-line icon-line-${name}`;
  if (label) {
    el.setAttribute('role', 'img');
    el.setAttribute('aria-label', label);
  } else el.setAttribute('aria-hidden', 'true');
  el.innerHTML = lineIconSvg(name, size);
  return el;
}

export function iconSvg(name, size = 24) {
  return `<svg class="ic" viewBox="0 0 24 24" width="${size}" height="${size}" aria-hidden="true" focusable="false">${P[name] || P.other}</svg>`;
}

// <span class="icon"> holding the SVG; label makes it an image for screen readers.
export function icon(name, { size = 24, label = '' } = {}) {
  const el = document.createElement('span');
  el.className = `icon icon-${name}`;
  if (label) {
    el.setAttribute('role', 'img');
    el.setAttribute('aria-label', label);
  } else el.setAttribute('aria-hidden', 'true');
  el.innerHTML = iconSvg(name, size);
  return el;
}

// The solid mass alone as a CSS mask, for the few places drawn from CSS. A mask has one
// colour, so knock-outs and the accent dot are left out.
export function iconDataUri(name) {
  const body = ((P[name] || '').match(/<[a-z]+ class="m"[^>]*\/>/g) || []).join('').replace(/ class="m"/g, '');
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='black'>${body.replace(/"/g, "'")}</svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg).replace(/'/g, '%27')}")`;
}

// Colour-block pictures (圓方): a block bleeds to the screen edges in one spot colour and
// holds two to four pieces, each a circle, a half or quarter circle, or a square. The block
// itself is a <div class="cblock cblock--jade|sun|pink|night"> styled in css/style.css; this
// returns the decorative <svg> placed inside it. Drawn on a 390-wide box and cropped to fit.
const ART = {
  // Today: 黃 sun, an ink quarter circle, a 粉 half circle and a 朱 block on 玉
  today: [330, '<circle fill="#DFB552" cx="322" cy="200" r="92"/><path fill="#252b28" d="M0 330V236A94 94 0 0 1 94 330z"/><path fill="#E9C2C5" d="M214 330a66 66 0 0 1 132 0z"/><rect fill="#C65D46" x="346" y="264" width="44" height="66"/>'],
  // 換角度 home: a 黃 half circle, an ink circle and a 玉 block on 粉
  lens: [240, '<path fill="#DFB552" d="M150 240a110 110 0 0 1 220 0z"/><circle fill="#252b28" cx="44" cy="212" r="52"/><rect fill="#356B59" x="350" y="150" width="40" height="90"/>'],
  // a question: a quarter circle and a small block; colours follow the block
  'step-sun': [250, '<path fill="#E9C2C5" d="M390 250H250A140 140 0 0 1 390 110z"/><rect fill="#C65D46" x="170" y="206" width="56" height="44"/>'],
  'step-pink': [250, '<path fill="#DFB552" d="M390 250H250A140 140 0 0 1 390 110z"/><rect fill="#252b28" x="170" y="206" width="56" height="44"/>'],
  'step-jade': [250, '<path fill="#DFB552" d="M390 250H250A140 140 0 0 1 390 110z"/><rect fill="#E9C2C5" x="170" y="206" width="56" height="44"/>'],
  // bedtime: a crescent from two circles; a 玉 quarter, a 朱 half circle and a 粉 block below
  night: [330, '<circle fill="#DFB552" cx="300" cy="120" r="84"/><circle fill="#12173A" cx="268" cy="96" r="74"/><rect fill="#DFB552" x="120" y="150" width="8" height="8"/><circle fill="#E9C2C5" cx="60" cy="176" r="5"/><path fill="#356B59" d="M0 330v-80a80 80 0 0 1 80 80z"/><path fill="#C65D46" d="M90 330a105 105 0 0 1 210 0z"/><rect fill="#E9C2C5" x="320" y="276" width="70" height="54"/>'],
  // the evening card on Today: a small crescent and a 朱 half circle
  nightcard: [150, '<circle fill="#DFB552" cx="330" cy="50" r="40"/><circle fill="#12173A" cx="314" cy="38" r="35"/><path fill="#C65D46" d="M250 150a70 70 0 0 1 140 0z"/>'],
};

export function blockArt(kind) {
  const [hgt, body] = ART[kind] || ART.today;
  const el = document.createElement('span');
  el.className = 'cblock-art';
  el.setAttribute('aria-hidden', 'true');
  el.innerHTML = `<svg viewBox="0 0 390 ${hgt}" preserveAspectRatio="xMidYMax slice" focusable="false">${body}</svg>`;
  return el;
}
