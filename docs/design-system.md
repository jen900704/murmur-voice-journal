# Design system: 靜圓方 (quiet circle and square)

Rounds 1 to 5, 2026-11-29: round 1 quiet, round 2 character (Mumu's poses, a motif per feature, illustrated icons, micro-accents), round 3 proportion and drawing (Mumu's model sheet, the redrawn scenes, one icon family, motion tokens), round 4 optical refinement (heroes composed for a fixed height, the rebuilt wordmark, centred topic tiles, the evening-notebook dark theme), round 5 the last seven corrections and the freeze (see Do not break). The rules an agent must follow are in `AGENTS.md`; this page is the reference behind them. Tokens are at the top of `css/style.css`. The last layer of `css/style.css`, `css/paths.css` and `css/modes.css` applies them, and `css/resources.css` holds the help sheet.

## Do not break

The art direction was settled in round 5 (2026-11-29) and is frozen. A change that goes against one of these ten principles, or adds a colour to the frozen palette, needs the owner's decision first; it is not a design tweak.

1. **Calm before decoration.** Never add visual intensity to raise engagement.
2. **Colour has a purpose.** 玉 (jade) owns actions, 玉 soft (sage) owns Today, 粉 (blossom) owns 換角度 and butter owns 語言鏡. 金盞 (marigold) and 柿 (persimmon) are micro-accents. Never return to checkerboard colour blocking.
3. **Mumu is one consistent character.** One model sheet: the same proportions, facial anchors, sprout and cheek colour everywhere. A new pose derives from the same anatomy.
4. **Illustrations must communicate something.** Today has hills and a greeting, 換角度 has two viewpoints, 語言鏡 has reading and an annotated paper. No unrelated motifs.
5. **Preserve the editorial hierarchy.** Expressive dates, confident headings, approachable body type and generous whitespace. Not everything is bold.
6. **Flat.** No gradients, glass, drop shadows or glows.
7. **Motion is a small reward, not a demand.** Brief, meaningful, never looping, and absent under reduced motion. No guilt, no streak pressure, no manipulative mascot reactions.
8. **Support stays easy to find.** Clarity, human support and predictable navigation come first. No playful animation in the help directory, and no barrier in front of a resource.
9. **Accessibility is part of the visual system.** Contrast, 44px targets, visible focus, text that scales, and a cue besides colour for whatever is selected.
10. **Protect personal space.** Journal content and psychological interpretations never appear in sharing, notifications or summaries unless the person has explicitly chosen that.

### Five-word card exceptions

The five-word card 「五詞心籤」 (`js/oracle/`, 2026-12-08) is, by the owner's decision, the one ornate thing in the app. These exceptions apply to that card, and to the next-step cards drawn with the same art system, and to nothing else:

- **A 5:7 printed card** (310 by 434) with a 6px corner, an 8px mat and a 1.75px ink edge: a decorative frame, which the rest of the app does not use.
- **Frame ornaments** on the art plate, by one rule: the frame follows the time of day (a scalloped canopy with three beads at dawn, corner brackets with a dot by day, a double hairline with a diamond at the top and the foot at dusk, a hairline that stops short of a star in each corner at night), and the fifth word picks the colour of those small details (marigold, persimmon, blossom or hill green; butter or hill green at night). The next-step deck may also use registration marks. There is never an ivory canopy on a night card.
- **One card turn in depth** (`rotateY`, perspective 1000px, no tilt before or after) as part of the reveal: the words gather, the slip is pressed, the card turns, the hanko lands and the reading unfolds, about 1.3s, once per card. With reduced motion there is a 150ms fade and nothing else.
- **A hanko**: a 20px persimmon square with two upright characters (a sprout where the language has no such pair).
- **A night sky in ink** inside the art plate. It is a small picture on a printed card, not a surface of the interface; "no large ink field" still holds for every bar, button, tile and sheet.
- **Its own paper.** Like the postcards, the card keeps its daylight colours in the dark theme (turned down a little); every colour in it is one of the twelve of the frozen palette, written into the drawing.

- **Small type on the card itself**: the colophon is 9px and the date 10px. They are print on a card, not interface text; the rule "nothing under 12" holds everywhere else, including the caption under the card (12px).

#### Five-word card: the tile on Today (2026-12-09)

By the owner's request, so that a tired person can start without thinking of words. `todayCard` in `js/oracle/entry.js`, `.oc-tile` in `css/style.css`.

- **Where (changed 2026-12-11, see Hierarchy).** 「直接抽一張」 is now Today's second door, a plain button right under 「寫一句就好」; the tile, with 「我來寫五個詞」, is inside the 更多方式 fold. Before that: under the writing area and the tool row, never above them, on a first visit too. Not shown while the low-mood card is on the screen. No Mumu in it: Today's one Mumu is in the scene.
- **What.** A neutral card (surface, a 1px `--control-line` edge, 14px padding): the card's back in miniature at 60 by 84 (5:7, sage with the jade sprout in its ring; paper, so it keeps its colours in the dark theme, turned down like the card), 五詞心籤 at 16/700, one muted 14px line, then two buttons side by side, 44px tall with 14px labels: 「直接抽一張」 (玉, white label) and 「我來寫五個詞」 (plain). They are smaller than the writing area's 54px button, which stays the one way forward on the screen. At narrow widths or with long labels the buttons stack.
- **Motion.** The small card settles into place once per session (6px up, from a 6 degree lean to level, 700ms, `transform` and `opacity` only) and never loops. Nothing moves under reduced motion. This is the card's own exception; Today's signature is still Mumu's wave.
- **A drawn card** says in one muted 14px line under the five chips that the words were chosen for the person, and the link beside the chips reads 「換成我的詞」. The words come from `js/oracle/pool.js`: concrete, everyday, gentle things, nothing about feelings, health, work, heights, edges, sharp things or the dark; `tests/oracle.test.mjs` reads every word.

#### Five-word card: the budget (round 3, 2026-12-09)

Round 2 anchored every motif; round 3 takes things away. `compose` settles the budget, `sceneLayout` reports it, and `tests/oracle.test.mjs` measures it on about 50,000 layouts.

- **One hero, one thing that holds it, at most one small accent.** The accent is the sun or the moon, or the companion (a small motif, or Mumu), or the cup or plant that belongs to a window: never two. A companion takes the sun's place. About half the cards keep the sun or moon and no companion, unless the fourth word names the companion or brings Mumu. By day a sprout, the stairs and a cat are drawn in the sun, so the sun is their accent. No pot on the stairs, no pebbles, no second prop.
- **At least 35% of the plate is quiet**: open sky, a bare wall or paper, measured on a 6px grid against the boxes of everything drawn and the line of the land.
- **Scale and margins.** Heroes are smaller than in round 2 (bird 0.58, cup 0.86, cat 0.8, bridge 1.14, mountain 1.12, ground motifs about 0.9 of the 120 box) and stand clear of the bottom frame; the bird, the cup and the cat are at most 64px wide and end 44px or more above the bottom. Whatever stands free keeps 10px from the inner frame. Land, branches, eaves, sills and stairs run off the plate on purpose.
- **Windows are rare and never the same twice running.** A window or an arch is on fewer than 7 cards in 100 (the arch is kept for one in ten of the cards that ask for it, a window hero for one in three). A daytime window is one of seven rooms (`ROOMS`): casements swung wide open, an arched window with a cup on the sill, a sash pushed open beside a plant, the afternoon shadow on the floor (afternoon only; at dawn and dusk the light lies on the sill instead), a desk facing the window, a window seat, and a patch of light on a deep sill. Each room carries the tags its names need (`cup`, `plant`, `shadow`, `table`, `seat`, `sunbeam`, `open`, `glass`).
- **Tea differs by the time of day.** Dawn: a sill, the cup to the left, steam, the sun low on the horizon. Afternoon: a garden table that comes in from the right, the light lying across it, no steam. Dusk: a sill, the cup to the right, the sun going down on the left. Before bed: a small round table on one foot, steam, the moon. Under an eave or inside an arch it is the sill again.
- **A kite is the picture.** 83 by 133px, near the middle of the sky, on a string of 135px at most that ends in Mumu's hand or at a spool in the grass in front.
- **Night keeps a warm light.** Every night picture has the butter moon or something lit in marigold (a lantern, a lit window, a door standing ajar with the light behind it), and the first star is marigold. A companion appears at night only beside a hero that is itself a light (the moon, a lantern, a lit window or door), so Mumu is never alone in the dark. Doors and windows are open or lit; nothing is drawn shut, and no line of the bank speaks of something closed.
- **The lines observe.** The short line under the name never directs or scolds ("should", an imperative, "first do this"); directives belong to 今日小步 only. The test reads every line in four languages for this.
- **Ten daytime window names** in each language, each with its own line (`nl` in the bank), used only when the picture has what the name needs.

#### Five-word card: the picture to share (round 3)

`shareSvg`, `SHARE` in `js/oracle/art.js`. Paper #F7F4ED, one 1.75px hill-green (#A6BFA8) hairline 36px in from every edge.

| | 3:4 post, 1080 by 1440 | 9:16 story, 1080 by 1920 |
| --- | --- | --- |
| Card | x 84, y 156, 430 by 602 | x 240, y 112, 600 by 840 |
| Slip | x 554, y 188, 442 wide | x 110, y 996, 860 wide |
| Slip labels (Murmur Bold, jade) | 18px | 20px |
| Reading (ink, line height 1.75) | 22px | 24px |
| Divider (1.5px #DFE9E0), space above and below | 28px | 32px |
| Small step (ink, line height 1.65) | 21px | 23px |
| Foot: hanko and wordmark in one centred row | y 1296, 28px hanko, 26px wordmark | y 1748, 30px hanko, 28px wordmark |
| Foot: one muted line (not a prediction · the date) | 16px | 17px |

The slip opens with a 2px dashed jade rule; the step label carries a small sprout. The wordmark keeps its own faces (Murmur in Bricolage 800, the local name in Murmur Bold). The five words are printed on the card only when the person ticks the box.

#### Five-word card: the scene (round 2, 2026-12-09)

The picture is one small scene, composed before it is drawn (`compose` in `js/oracle/art.js`). Nothing floats.

- **Plates.** Art plate 294 by 292 (a 28px header strip over a 294 by 264 picture); title plate 294 by 126.
- **Every motif is held by something.** Teacup, cat, key, compass and mirror sit on a sill or table band (ivory, 1.75px top edge, a 1px lip 11px below, 58px tall; inside an arch, on the arch's own sill). A lantern hangs by a short cord (16px at most) from the tip of a house's eave or from a leafy branch, and inside an arch it is set down on the sill. A key lies on a sill or a table, resting on its bow and one tooth, with its ribbon beside it. Bird and leaf are on a branch that enters from the frame's edge (the bird about 59px wide, with a wing and two feather lines; its eye is closed at night). A bridge always spans water: a river that comes down from the horizon, or two banks by the sea. A boat is on water. A kite flies only in open sky, on a short string that Mumu holds or that is tied to a small spool lying in the grass near the viewer. A window is in a wall (one of seven rooms by day; the lit front of a house at night). A door is in a small house with a path. Stairs climb out of the frame. An umbrella is set down open, resting on its rim and handle, under rain. A cat that is not on a sill sits on a stone step. Steam is drawn only as part of a cup.
- **What is never drawn.** Nothing hangs from a post, a crossbar, an arm on a pole, a hook or a long cord, and no upright post with an arm appears at all: in a mental-health app such a shape can read as a gallows. The same care holds for anything that could suggest a rope, a cliff edge or a fall: the kite's string ends at a small spool on the ground or with Mumu, stairs climb to a landing that runs on past the frame and carry no rail or post, branches run level or rise, and nothing stands at a drop. `tests/oracle.test.mjs` fails if a scene hangs anything except a lantern from an eave or a branch, if a free cord is longer than 16px, or if a name mentions hanging, a hook or a post. Review a new motif against this list before it ships.
- **The land varies.** Hill: four silhouettes (a broad swell, rising left, rising right, two humps), some with a second hill behind; then tufts or a path (no pebbles since round 3). Peaks: three ranges over three foregrounds. Water: three horizon heights with an island, a far shore or a spit of land (drawn whenever something has to stand on dry ground). Terrace: three sets of treads. Arch: the land or the sea seen through an arched window with a sill.
- **When layers cannot stand together, one gives way**: a kite in an arch gets a hill; a boat gets water; a river leaves the sea and the terrace; a companion that cannot be set down there (a small bridge, a door, a cup with no sill) is replaced by a stone, a sprout, a bird or a leaf.
- **Night.** Lines that face the ink sky are butter #F3E8CA (the motif) or hill green #A6BFA8 (the land, eaves, posts, branches, the frame); details on light fills stay ink.
- **Inner hierarchy.** Each motif has its outline, one or two inner details (a wing, a glaze line, a mullion, a ridge, a handrail) and at most one small bright accent.
- **Title plate.** Name 22px Murmur Bold, letter-spacing .16em (CJK; .03em in Latin script), ink. Line 13px #626B64, at most 248px wide and three rows. Colophon: the five words in 9px #626B64, letter-spacing .08em, above the dots (words that do not pass `holdsBack` are left out). Five dots, 6px with a 6px gap and a 1px ink ring. Hanko at the right.
- **Header.** `No. 000` at the left (Bricolage 800, 13px); at the right the date as month and day in the language's order with a point (`12.09`; Bricolage 800, 10px, tracking .06em) beside the time-of-day glyph.
- **The name comes from the picture.** Every place, thing, weather or time of day a name mentions has to be drawn, or that name is not used (`nameTags` and `cardText` in `js/oracle/card.js`; `tests/oracle.test.mjs` checks 2,000 random cards in each of five languages with its own list of nouns). A place that cannot be drawn (a pocket, a pillow, a nest) is not used in a name.
- **The slip.** The reading hangs from the card as one printed strip: 274px wide, no line where it meets the card, a 1px hill-green edge on the other three sides, one dotted fold between the reading and the small step, no inner boxes. Which word became the picture is a 12px caption under the slip.
- **Actions.** 儲存卡片 (primary) and 再抽一張 in one row; 存成圖片 is one quiet link that opens the two sizes (9:16, 3:4) and a box, unticked each time, for printing the five words.
- **Picture to share.** Paper #F7F4ED, one 1px #A6BFA8 hairline 28px in from the edge, the card, the reading as one slip (under the card in 9:16, beside it in 3:4), then a small hanko and the Murmur wordmark over one muted line.

Everything else holds for the card and around it: flat fills, one 1.75px line, no gradients, shadows or texture, 44px targets, AA contrast for the numeral and the words on every sky, and no ranks, scores, streaks, cooldowns or locked cards. The card says on the screen that it is an idea and not a prediction.

The frozen palette (light theme; the dark and bedtime values are in the token table below):

| Name | Hex | Token |
|---|---|---|
| Paper | #F7F4ED | `--paper` |
| Ivory | #FFFCF7 | `--surface` |
| Ink | #252B28 | `--ink` |
| Muted ink | #626B64 | `--muted` |
| Jade 玉 | #356B59 | `--jade` |
| Sage (玉 soft) | #DFE9E0 | `--jade-soft` |
| Hill green | #A6BFA8 | `--hill-light` |
| Blossom field (粉 soft) | #F3E1E2 | `--pink-soft` |
| Blossom 粉 | #E9C2C5 | `--pink` |
| Butter (赭 soft) | #F3E8CA | `--ochre-soft` |
| Marigold 金盞 | #EDC04D | `--marigold` |
| Persimmon 柿 | #E36B50 | `--persimmon` |

The proportion is about 80% neutrals, 12% feature surfaces, 6% ink and jade, 2% bright accents. No new accent without a functional reason. The working tokens that are not in this list (`--line`, `--edge`, `--control-line`, 赭 `--ochre` and its line colours, 陶 `--terracotta` for tiny marks) are lines, states and marks derived for contrast, not extra palette colours, and they stay as the token table has them.

## Tokens

| Token | Light | Dark | Bedtime | Use |
|---|---|---|---|---|
| `--paper` | #F7F4ED | #1D2421 | #12173A | the page |
| `--surface` | #FFFCF7 | #29312C | #1D2452 | cards, sheets, the tab bar |
| `--ink` | #252B28 | #EAE6DC | #F7F4ED | text, one-colour icons, Mumu's line |
| `--muted` | #626B64 | #ADB8AE | #B4B8D4 | secondary text on paper and surface |
| `--muted-tint` | #566058 | #ADB8AE | #B4B8D4 | secondary text on a soft tint |
| `--line` | #D3D4CC | #48574D | #343B6E | 1px rules, dividers, card edges |
| `--edge` | #767E77 | #8F988F | #8E93B8 | 2px outlines of fields, chips, plain buttons |
| `--jade` 玉 | #356B59 | #3A7562 | #3A7562 | fill under white text: primary actions |
| `--jade-line` | #356B59 | #8CC3AE | #8CC3AE | 玉 as text, a line, the selected outline, the focus ring |
| `--jade-soft` | #DFE9E0 | #2D3D35 | #1D2F45 | Today's band, immediate support, pressed states |
| `--ochre` 赭 | #DFB552 | #DFB552 | #DFB552 | detected words in 語言鏡 (ink text on it in every theme) |
| `--ochre-soft` | #F3E8CA | #453D2B | #2C2C44 | 語言鏡's chosen range and notes |
| `--ochre-line` | #8A6A14 | #D9B45A | #DFB552 | 赭 as a line around a detected word |
| `--ochre-edge` | #9A772A | #D9B45A | #DFB552 | the 2px outline and dot of 語言鏡's chosen range |
| `--pink` 粉 | #E9C2C5 | #E9C2C5 | #E9C2C5 | small shapes in 換角度's illustrations |
| `--pink-soft` | #F3E1E2 | #48363E | #33294E | 換角度's bands, answers, notes |
| `--terracotta` 陶 | #C65D46 | #C65D46 | #C65D46 | tiny marks only |
| `--marigold` 金盞 | #EDC04D | #EDC04D | #EDC04D | the sun, one detail of an illustrated icon, the current tab's dot, the lit line on Mumu's note |
| `--persimmon` 柿 | #E36B50 | #E36B50 | #E36B50 | Mumu's cheeks, one detail of an illustrated icon |
| `--hill-light` | #A6BFA8 | #4B6453 | #A6BFA8 | the far hill, the light sprout, one icon detail |
| `--control-line` | #929B93 | #77877A | #929B93 | the 1px edge of a card you can tap |
| `--terracotta-text` | #98402E | #E08C76 | #FF9A82 | the delete action's label |
| `--accent-soft` | #EEEAE0 | #333B36 | #1D2452 | a paper tint for quoted words and tags |
| `--field-line` | #858D84 | `--edge` | `--edge` | the 1.5px edge of 語言鏡's field |
| `--gutter` | clamp(16px, 5.333vw, 24px) | | | the page's side margin: 17px at 320, 20px at 375, 24px from 450 up |
| `--hero-h` | clamp(140px, 42.667vw, 184px) | | | the height of Today's and 換角度's band: 160px at 375, 184px from 431 up |

Illustration tokens are separate from the interface's, so a theme can change one without the other:

| Token | Light | Dark | Use |
|---|---|---|---|
| `--scene-jade` | `--jade` | #2F6352 | the near hill, the sprout, the near hill in a window |
| `--scene-pink` | `--pink` | #B98F93 | the second window's pane, the first window's far hill |
| `--scene-pink-soft` | `--pink-soft` | #DCC3C4 | the second window's far hill |
| `--scene-pane` | `--surface` | #EAE6DC | the first window's pane |
| `--mumu-fill` | the ground under Mumu | #EAE6DC | Mumu's body, leaves and paw (also in the bedtime palette) |
| `--mumu-line` | `--ink` | #252B28 | Mumu's outline and face |
| `--mumu-cheek` | `--persimmon` | #DB806D | Mumu's cheeks |
| `--mumu-note` | `--surface` | #FFFCF7 | the note Mumu reads |

Dark mode is an evening notebook, not an inversion: deep green-grey paper, a slightly lighter card, cream ink. Mumu stays a light cloud with dark features; only the marks drawn outside the body (the stem, the motion lines, z, sparks) take the page's light ink. The window panes keep a cream and a dusty pink. The 玉 action stays a 玉 fill under a white label (#3A7562, 5.38:1); the brief's light 玉 button with dark text was not adopted, because every 玉 fill in the interface is written for a white label.

The older names (`--bg`, `--accent`, `--sun`, `--red`, ...) are aliases of these. In the bedtime screens `--accent` is 赭 with ink text.

## Proportions

About 80% neutrals (paper and surface), 12% soft feature tints, 6% ink and 玉, 2% brighter accents (金盞, 柿). A large area is paper, surface or a soft tint. A saturated colour is a small accent: spot ink on stationery, never a background and never text. There is no large ink field: not the tab bar, not a button, not a tile, not a toast.

## One feature colour per screen

| Screen | `--feat` | Where it shows |
|---|---|---|
| Today | 玉 | the band behind the hills, the area tag, the chosen tile |
| 換角度, with 下一步, 我身邊有什麼 and 一起玩 | 粉 | bands, answers, notes, the suggested row |
| 語言鏡 | 赭 | detected words, their counts, the chosen range (butter with a 赭 outline and a dot), the butter empty state |
| Help sheet, 找資源, About, Journal | none | neutral, with 玉 soft only for immediate support |

On every screen primary actions are 玉 with a white label, and a chosen thing has a 2px 玉 outline on the screen's soft tint (語言鏡's range is the one exception: its outline is `--ochre-edge`). Choices of equal rank are identical neutral cards (surface, a 1px `--control-line` edge, one icon).

## Type

| Role | Face | Size / line | Weight |
|---|---|---|---|
| Wordmark: "Murmur" beside the mark | Bricolage (`--num`) | 22 / 1 (20 under 400px wide), tracking -0.02em | 800 |
| The local name in the wordmark | Murmur Medium | 14 / 1 (13 under 400px), tracking 0.06em | 500 |
| Keepsake cards | Murmur Black (`--wordmark`) | | 900 |
| Today's date, with 今天 and the weekday stacked beside it at 14 | Bricolage (`--num`) | 36 / 1 | 800 |
| A screen's main line | Murmur Bold (`--display`) | 24 to 28 / 1.3 (English 22 to 24) | 700 |
| 換角度's heading: the question, then the invitation | Murmur Round, then Murmur Bold | 20 / 1.4, then 28 / 1.3 | 400, then 700 |
| h2, a section, a question | Murmur Bold | 20 / 1.4 (a question 21 / 1.45) | 700 |
| Card titles, buttons | Murmur Bold | 16 / 1.4; the one way forward is 54px tall | 700 |
| Body | Murmur Round (`--body`) | 16 / 1.7 | 400 |
| Labels | Murmur Round or Bold | 14 | 400 or 700 |
| Today's tile names | Murmur Round | 15 / 1.4 (English 13 under 360px wide) | 400 |
| Metadata | Murmur Round | 13, muted | 400 |
| Tab labels | Murmur Bold | 12 (the smallest size) | 700 |
| Big numerals | Bricolage (`--num`) | 24 to 56 | 700 at most |
| The person's own words | system font (`--own`) | 17 / 1.7 | 400 |

Murmur Bold is `fonts/murmur-bold.woff2`: Noto Sans TC Bold (SIL OFL 1.1, `fonts/OFL-noto-sans-cjk.txt`) cut to the interface's own characters and renamed, 607 KB, 2,570 characters. Rebuild with `python3 tools/subset-font.py NotoSansTC-Bold.otf "Murmur Bold" fonts/murmur-bold.woff2`. No synthetic bold. There are three weights (400, 700, 900; Bricolage runs 400 to 800): where a brief asks for 500 the interface uses 400, and where it asks for 600 it uses 700. The one exception is the wordmark's local name, which has its own 500: Murmur Medium is `fonts/murmur-medium.woff2`, Noto Sans CJK TC Medium (same licence) cut to the nine characters of 低語日記, 低语日记 and ささやき日記 (3 KB; `python3 tools/subset-wordmark.py`).

The wordmark (round 4): a 20 by 22 mark, 6px, "Murmur", 8px, the local name, in a 60px header. The two names share a baseline and the mark is centred on the Latin x-height. The mark is its own drawing, not the mascot scaled down: two solid 玉 leaves on a short stem over an open cloud arch, with no eyes, mouth or cheeks. Since round 5 the arch is one continuous 1.8px ink line with round caps whose two ends run straight down (the small inward hooks at its foot are gone). `icons/favicon.svg` is the same mark on paper with a heavier line (1.5px when shown at 16px); the app icons (`icons/icon.svg` and the PNGs) keep Mumu's whole face. At large text sizes the local name wraps under "Murmur".

## Lines

- 1px (`--hair`, colour `--line`): rules, dividers, cards. Decoration never gets more.
- 2px (`--outline`, colour `--edge`): fields, chips, plain buttons, anything you can use.
- 2px 玉 (`--jade-line`): the selected state, on the screen's soft tint.
- Focus: 2px `--jade-line`, offset 3px (inside the tab bar and on fields the offset is smaller).
- Nothing is 2.5px. Two corners only: square, and the full circle. The header's language list is the one exception (an 8px panel, 6px rows; see Language below).
- Spacing is an 8px grid (`--s1` 4 for small adjustments, `--s2` 8, `--s3` 12, `--s4` 16, `--s5` 24, `--s6` 32). Touch targets are 44px or more.

## Illustration

- At most one scene per screen (`js/world.js`), a few flat shapes coloured from tokens, drawn whole and inset to the content column (24px side margins). A scene can have a front layer (`worldFront`) that goes after Mumu, so Mumu sits between the layers.
- One motif per feature:
  - Today, little hills and one sprout: a 玉 soft band `--hero-h` tall (160px at 375, 184px at most; it no longer scales with the column, so its shape runs from 2 : 1 to 2.7 : 1). The two hills are one layer that stretches with the band: the far hill (`--hill-light`) is one broad curve that rises to the right, and the near hill (玉) is a low ground swell across the whole band, 24% of its height at the crest and 8% at the right edge. The round things keep their own size and are placed by percentage: the 金盞 sun (40px on a phone, 48px on a wide column), one sprout growing from the near hill where the far hill is behind it, and Mumu (120px wide at 375, 144px at most, its middle at 32% of the band). Mumu is in front of both hills, whole, with the base of the body 13px below the crest at 375 (round 5 moved it down 3.6px), so it sits into the hill instead of touching it. The sun's place follows the hour (low at dawn and dusk, high by day, a crescent at night) and Mumu is asleep at night. Nothing follows a mood. Below it: 16px to the date, 12px to the rule, 20px to the prompt.
  - 換角度, two windows on one landscape: two staggered arched windows on a 粉 soft band of the same height, 76 by 116 and 88 by 132, leaning 9 degrees one way and 7 the other, the second 12px lower, overlapping by 14px and drawn over the first, each with a 1.75px 玉 outline. The drawing is 280 by 160 and is fitted to the band's height, so the group keeps its shape and stays centred at every width (`--u` is one of its units). Since round 5 the whole group, Mumu included, is drawn at 91% around its own middle (`LENS_SCALE` in `js/world.js`), which leaves 15px clear above and below at 375 and 17px on a wide column; the sizes here are before that scale. Both frame the same landscape from a different place: the first (surface pane) stands further back, with a low horizon and a small sun high up; the second (粉 pane) is closer, with a higher horizon, the far hill's crest on the other side and a larger, lower sun. It is one sun, so it is 金盞 in both. Mumu (73px, 80 at most) stands right of the second window and looks at it. Nothing is cropped. A question's header has two small empty windows.
  - 語言鏡, paper, words and highlighting: a compact butter block (`--ochre-soft`, 16px padding, a 16px gap) with Mumu reading a note (the body 78px across) as the empty state, a 15/700 line, 4px, 14px copy, 10px, and a 14/700 玉 link, 28px above 試一句, and butter with ink text on detected words; the seven shapes tell the kinds apart. A pattern is never framed as healthy or unhealthy.
- No houses, trees, lamps, string lights, clouds, floating dots, paper grain, grids, ticket borders, marker underlines or checkerboards. The bedtime scenes keep their own night pictures.
- Mumu (`js/mascot.js`) is drawn from one model sheet (next section). No sad face; nothing tied to a mood, a streak or a count. Filled with the surface colour on a tint. 72 to 144px in a scene, 32 to 56px elsewhere. The help sheet has no Mumu.
- Icons come from `js/icons.js`. The illustrated line family (`lineIcon()`, a 24 viewBox, a 1.75px round-capped line that keeps its width at every size, one tiny coloured detail) is used for Today's nine topics (30px), the 換角度 cards (28px), the tab bar (24px with a 2px line: the line is the tab's own colour, and the one detail is 金盞 on the current tab, which sits on a 玉 soft pill with a bold label; the pill's shape is the cue that does not depend on colour, and `aria-current` says it to a screen reader. Round 5 removed the 2px bar above it), the header's help button and the help sheet's rows. Solid pictograms (`icon()`) remain only for small marks inside buttons, tags and tools, never beside a line icon in one group.
- Help: the header has one round 44px button on every screen with a 24px 玉 line icon, a speech bubble with a small heart in it; no label, no fill until it is pressed (玉 soft). Its accessible name is 尋求幫助與心理支持 (Find help and emotional support). It opens a sheet whose title is 24/700 with 20px above it and 16px below, with three parts: 好慌 (a 56px row, 「陪你慢慢緩下來。」, an offer and never a step before reaching a person); the question 你在哪裡？ over the place pills (44px, 14px labels) and, 16px under them, the one 玉 soft panel with the lines to call; then the neutral rows. Everything but that panel is the surface colour or paper. A website is a full-width surface rectangle with a 1.5px 玉 border, its name over what it is. 家裡不安全 and its quick-exit line are one card, both in ink. 好慌, 找其他資源 and 家裡不安全 each start with a 玉 line icon in a 24px slot (the wave and the lock at 24px, the compass at 20px), 12px before the words, so their words start on one line. Every row that opens something ends in one 18px 玉 chevron. Nothing moves on the sheet.
- Language (2026-12-11, by the owner's request 「語言要首頁最上面就有小按鈕可以選」; second pass the same day after two design reviews): left of the help button on every screen and quieter than the wordmark. The button is a 44px target; what shows is a 32px pill with 8px at each side, holding an 18px 玉 globe (the line family's 1.75px line, no coloured detail), 5px, and the short name of the language in use at 13/700 in ink, tracking .03em: 繁中, 简中, EN, 日本語 or ES. (The reviews asked for weight 600; the faces that hold these glyphs are 400 and 700, and 700 is used rather than a synthetic weight.) No fill until it is pressed or open (玉 soft). The pill ends 10px before the help glyph, 8px under 360px. It opens a list 8px under the pill, flush with its right edge: 200px wide (176px under 360px), the surface colour, a 1px 玉 soft edge (`--line` in the dark themes), an 8px corner, 6px above and below the rows, no shadow and no motion. Rows are 44px tall, 4px in from the edge with a 6px corner and 14px padding, each language under its own name at 15px in `--muted`. The language in use is ink and bold on 玉 soft with a 15px 玉 tick 14px from the row's right edge (`aria-checked` and `aria-current`), so it does not depend on colour. This list is the one exception to the two-corner rule under Shape. While it is open the header sits above the page's own layers (below the tab bar), so the date, Mumu and the card never show over it; at 390px it covers the 今天 and weekday lines beside the date numeral and not the numeral. Its accessible name is the short name and 選擇語言 (Choose language). Text pairs: ink on paper (13.14 light, 12.70 dark), ink on 玉 soft (11.60, 9.21), `--muted` on surface (5.39, 6.53; 5.02 and 7.72 on the paper of a hovered row), and for the globe and tick `--jade-line` on paper (5.63, 7.94) and on 玉 soft (4.96, 5.75); the night palette is higher on every pair. The list's edge is decoration (1.22 on surface in light, 1.75 in dark): the list is known by its fill, its rows and the tick. Under 360px the wordmark is the mark and "Murmur" without the local name (Japanese, the longest pair, under 390px) and the header's side padding is 12px. About keeps its own row of language chips; both call the same switch.

## Mumu's model sheet

Every pose is built from the same parts in `js/mascot.js` (`BODY`, `sproutPart`, `eyes`, `cheeks`, `mouth`, `PAW_UP`, `pawHold`, `NOTE`); a pose is a row of `POSES` that only picks parts, so the silhouette and the face cannot drift. Units are those of the 124-wide drawing box; `MODEL` exports the numbers.

| Part | Measure | As a share of the body's width |
|---|---|---|
| Body (the cloud, without the sprout) | 104 wide, 58 tall | 1.8 : 1 |
| Eye | 4.8 across | 4.6% |
| Eye separation (centre to centre) | 27 | 26% |
| Cheek, 柿 `--persimmon` #E36B50 | 8.8 across, 24 either side of the middle | 8.5% |
| Outline, ink | 2.5 units: 1.6px at 80px wide, 2px at 100px | |
| Sprout | a stem and two leaves; a pose only leans it (at most 38 degrees, asleep) | |
| Paw | one rounded stub 11 by 19 (raised), or a circle 8 across (holding) | |

What a pose may change: where the pair of eyes looks (by at most 4 units), closed eyes (an arc up when happy, down when asleep), the mouth (`smile`, `small`, `flat`, `o`, `open`), the sprout's lean, a paw, a held note, and small marks beside the body. What no pose may change: the body's path, its size or tilt, the eyes' size and separation, the cheeks' size and colour, the line.

| Pose | Where | What differs from rest |
|---|---|---|
| `idle` | small Mumu on sheets and pages | nothing |
| `greet` | Today | one small paw up at the right with two short motion lines; Mumu sits in front of the scene's hill |
| `curious` | 換角度 | the eyes and the sprout turn toward the windows |
| `read` | 語言鏡 | the eyes lowered, a small note with one 金盞 line held by two paws |
| `listen`, `think`, `happy`, `sleepy` | what is happening | the mouth, the eyes, and marks beside the body |

The bedtime screens keep the older solid drawing (`variant: 'solid'`) on their night colours.

## Motion

Tokens: `--motion-quick` 160ms, `--motion-standard` 280ms, `--motion-character` 700ms, `--motion-ease` cubic-bezier(.2, .7, .3, 1). Every animation sits inside `prefers-reduced-motion: no-preference`; with reduced motion nothing below runs and each screen shows its finished state. One signature per feature:

- Today: Mumu's paw waves once when Today first appears (20 degrees, twice, 700ms), at most once per session; no loop.
- 換角度: when a reflection starts (開始), the two windows change places and leans (a translate of 68 by 12 and a rotate of 16 degrees, in the windows' own units, so it follows the 91% scale) over 320ms, then the page turns. With reduced motion the page turns at once.
- 語言鏡: the butter under each detected word sweeps in from the left (scaleX 0 to 1, 120ms each, 40ms apart) on a pseudo-element, so the word itself never moves or fades.
- 好慌: one flat 玉 soft circle that grows over 4s and settles over 6s, only inside the exercise and only after the person starts it. Nothing moves on the help sheet.

### Added on 2026-12-08 (art direction for this round, outside the frozen set)

- **Sample fan** (`js/showcase.js`, the postcard step): three cards; one entrance when it scrolls into view (the stack rises 12px over 380ms, then the two back cards fan to 3.5 degrees), then only a 320ms change when a tab is tapped. No timer. Under reduced motion the cards are drawn fanned and tabs swap at once.
- **Word slips** (`js/inspire/`): a shuffle nudges each slip up 6px and 2 to 3 degrees for 340ms, 45ms apart; the ideas come in over 280ms, 35ms apart. Nothing under reduced motion.
- Both go beyond "no tilt", and the fan's chosen tab is a 金盞 fill with ink text (8.4:1). They were asked for by the owner's art direction for this round; the frozen rules still hold everywhere else.

## Hierarchy (2026-12-11)

After a first-time user's feedback (many buttons and text on the first screen; result pages with more than they needed). No colour, shape or type token changed; this is about what is shown first. Rules: `css/hierarchy.css` (loaded last), `js/fold.js`.

- **One focal thing, one way forward.** Each screen has one main thing to look at and one 54px 玉 button. A second action is a plain button; anything further is under a fold or 更多.
- **Today's first screen** (the composer's `grid` stage): 今天的一題 at 14px muted, the day's question as the screen's heading (24/700, English and Spanish 22), 「寫一句就好」 as the 54px 玉 button, then 「直接抽一張」 as a plain 52px button with 「不用寫，抽一張五詞心籤」 at 13px muted inside it, then the 更多方式 fold, centred. On a first visit the line about privacy and help follows at 14px muted, centred. Between the header and the tab bar a first visit has three things to tap.
- **更多方式** holds, in this order: the microphone, 想說哪方面的事？ with the nine areas, 其他小工具 (breathing, writing, bedtime), the five-word card's tile with 「我來寫五個詞」, the mood-only check-in and the line on what happens to a line. Labels inside are 14px muted (`.more-head`), `h3` under the screen's one `h2`. Closed on a first visit; the setting `todayMore` remembers it open once the person opens it, and closed again if they close it. While the field is showing (the `write` stage) the fold holds the tools, the full tile and the mood-only check-in.
- **The fold** (`.fold`): a `<details>` whose summary is one 14px muted line, 44px tall, ending in the 18px chevron that turns a quarter when open; the focus ring is the usual 2px `--jade-line`. Folds that follow each other are parted by a 1px `--line` rule (`.fold-group` adds one above and below). Closed by default. The open state lives in the screen's state, so a redraw keeps it.
- **What may be folded**: theory notes, "how this was made", counts and limits, optional inputs, samples, extra downloads. **What may not**: help lines, a risk pause, the quiet line with the help link, the line that says what a tool is not, and the link to 找資源.
- **Results.** 換角度 summary: card, 你寫下的, 可以試試, then the folds 想試的話…, 這個角度會怎麼看, 字裡的線索; the rating; 儲存 and 更多. After a written line: the doors, then the fold 順便記一下心情. Five-word card: the card and its slip, 儲存卡片 and 再抽一張, then the folds 想做點什麼？ and 這張怎麼來的. 語言鏡: observations and the word picture, the line that this counts words, then the fold on what was counted; 留下 and 重新開始, then the fold 下載報告. Bedtime: tonight's card, 完成 and the picture, then the fold with the sample cards.
- **Motion.** A fold opens at once; only its chevron turns (`--motion-quick`). The 換角度 summary's parts arrive one after another once per summary (`.hier-arriving`: 8px up over `--motion-quick`, 30ms apart, 280ms in all, `transform` and `opacity`), leading from the words to the thing to try to the buttons. Neither runs under reduced motion or on a quiet screen (`data-motion="quiet"`). These add no signature; each feature's own one is unchanged.

## Contrast (WCAG 2.1 AA)

Computed from the tokens on 2026-11-29 (the dark column again after round 4's evening palette) (`relative luminance`, sRGB). Text needs 4.5:1. The outline of something you use, and the focus ring, need 3:1. The same pairs were measured on the rendered screens in light and dark (Today, writing, 換角度 through to the summary, 語言鏡, Journal, About, the help sheet, 下一步, 我身邊有什麼, 一起玩, 好慌, bedtime); the lowest text pair found was muted on the paper tint at 4.59.

Text:

| Pair | Light | Dark | Bedtime |
|---|---|---|---|
| ink on paper | 13.14 | 12.70 | 15.81 |
| ink on surface | 14.10 | 10.73 | 13.40 |
| ink on 玉 soft | 11.60 | 9.21 | 12.38 |
| ink on 赭 soft | 11.83 | 8.62 | 12.33 |
| ink on 粉 soft | 11.46 | 9.00 | 12.19 |
| ink on paper tint (`--accent-soft`) | 12.02 | 9.26 | 13.40 |
| ink (#252B28, fixed) on 赭 | 7.47 | 7.47 | 7.47 |
| ink (#252B28, fixed) on 粉 | 8.93 | 8.93 | 8.93 |
| primary button label on primary button | 6.18 | 5.38 | 7.47 |
| white on 玉 | 6.18 | 5.38 | 5.38 |
| muted on paper | 5.02 | 7.72 | 8.89 |
| muted on surface | 5.39 | 6.53 | 7.53 |
| muted on paper tint (`--accent-soft`) | 4.59 | 5.63 | 7.53 |
| muted-tint on 玉 soft | 5.26 | 5.60 | 6.96 |
| muted-tint on 赭 soft | 5.36 | 5.24 | 6.93 |
| muted-tint on 粉 soft | 5.20 | 5.47 | 6.85 |
| 玉 text or line (`--jade-line`) on paper | 5.63 | 7.94 | 8.71 |
| 玉 text or line (`--jade-line`) on surface | 6.04 | 6.71 | 7.38 |
| 玉 text or line (`--jade-line`) on 玉 soft | 4.96 | 5.75 | 6.82 |
| `--terracotta-text` on paper | 6.15 | 6.17 | 8.43 |
| `--terracotta-text` on surface | 6.60 | 5.21 | 7.15 |

Lines and focus:

| Pair | Light | Dark | Bedtime |
|---|---|---|---|
| 玉 text or line (`--jade-line`) on paper | 5.63 | 7.94 | 8.71 |
| 玉 text or line (`--jade-line`) on surface | 6.04 | 6.71 | 7.38 |
| 玉 text or line (`--jade-line`) on 玉 soft | 4.96 | 5.75 | 6.82 |
| 玉 text or line (`--jade-line`) on 赭 soft | 5.06 | 5.39 | 6.79 |
| 玉 text or line (`--jade-line`) on 粉 soft | 4.91 | 5.62 | 6.72 |
| 玉 text or line (`--jade-line`) on paper tint (`--accent-soft`) | 5.14 | 5.79 | 7.38 |
| `--edge` on paper | 3.81 | 5.32 | 5.80 |
| `--edge` on surface | 4.09 | 4.49 | 4.92 |
| `--edge` on 玉 soft | 3.36 | 3.85 | 4.54 |
| `--edge` on 赭 soft | 3.43 | 3.61 | 4.52 |
| `--edge` on 粉 soft | 3.32 | 3.77 | 4.47 |
| `--ochre-line` on paper | 4.60 | 8.01 | 8.99 |
| `--ochre-line` on surface | 4.94 | 6.77 | 7.62 |
| `--ochre-line` on 赭 soft | 4.14 | 5.43 | 7.01 |

Notes:

- Round 2 added no text pair: 金盞, 柿, `--hill-light` and `--control-line` are never text. Butter under a detected word is the existing "ink on 赭 soft" pair (11.83 light, 10.67 dark). The header's help icon is `--muted` on paper (5.02 light, 7.62 dark), above the 3:1 an icon needs. The illustrated icons' outline is `--jade-line` (6.04 on surface, 4.91 on 粉 soft, 4.96 on 玉 soft; 7.60 on dark surface).
- The accents are decoration and are not counted: 金盞 is 1.38:1 on 玉 soft and 1.68:1 on surface (3.60:1 as the dot inside the current tab's 玉 icon), 柿 is 3.16:1 on surface, `--hill-light` is 1.59:1 on 玉 soft. Nothing depends on seeing them.
- `--control-line` is 2.61:1 on paper and 2.80:1 on surface (3.53 and 3.11 in dark), below the 3:1 of a control's only boundary, so it is used only on cards that are also told apart by their surface fill, icon and label, the same standing as `--line`. Fields, chips and plain buttons keep the 2px `--edge`.
- Round 3: the header's help icon is `--jade-line` on paper (5.63 light, 8.64 dark) and 4.96 on its pressed 玉 soft ground. The window outlines are `--jade-line` on 粉 soft (4.91). `--ochre-edge` (#9A772A), the outline of 語言鏡's chosen range, is 3.41 on butter and 3.79 on paper (dark: `--ochre-line`, 6.43), and that pill is also told apart by its fill, its dot and its bold label. In the butter empty state the text pairs are the existing ink on 赭 soft (11.83) and muted-tint on 赭 soft (5.36). A tab that is not current is `--muted` on surface (5.39). The 1.5px edge of 語言鏡's field is `--edge` (4.09 on surface). Today's tiles have a lighter 1px edge in light mode (#CDCFC4, 1.44 on paper): like `--line` it is decoration, and each tile is known by its surface fill, icon and label.
- Round 4: the dark column above is the evening palette. `--control-line` there is 4.17 on paper and 3.52 on surface; a tab that is not current is `--muted` on surface (6.53). 語言鏡's field has a 1.5px `--field-line` edge (#858D84: 3.11 on paper, 3.34 on surface; `--edge` in dark, 4.49). In the butter empty state the copy stays `--muted-tint` (5.36), not the brief's #626B64, which is 4.52 there. Today's tiles keep a decorative 1px edge (`--line`, 1.36 on paper; `--control-line` in dark): a tile is known by its surface fill, its icon and its label, and a 3:1 edge around nine boxes read as a dashboard in round 3. Pressed or chosen, a tile has the 2px 玉 outline (5.63) on 玉 soft, and a chosen one also carries a tick. The current tab had a 2px `--jade-line` bar at the top edge; round 5 removed it, and the cue besides colour is the pill behind the icon (with the bold label and `aria-current`). Mumu in the dark themes is #252B28 on #EAE6DC (11.58).
- White on 玉 is the only light-on-colour pair. Ink never sits on 玉, and white never sits on 赭 or 粉.
- In dark mode the 玉 fill (#3A7562) is only 2.9:1 against paper and 2.5:1 against surface, so it is used only under a white label. 玉 as a line, a dot, a slider thumb, the current tab or the focus ring uses `--jade-line` (#8CC3AE).
- `--line` (1px rules) is decoration and is not counted; nothing depends on seeing it.
- A disabled primary button is the paper tint with muted text; disabled controls are outside the AA requirement.

## References

- Hobonichi Techo: the date hierarchy of a daily page, stationery composition, thin rules.
- Kenya Hara and MUJI: restraint, negative space, warm neutrals.
- Dick Bruna: economical silhouettes and few colours, without his primary intensity.
