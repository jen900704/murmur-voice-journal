# Design system: 靜圓方 (quiet circle and square)

Round 1 and round 2 (character: Mumu's poses, a motif per feature, illustrated icons, micro-accents), 2026-11-29. The rules an agent must follow are in `AGENTS.md`; this page is the reference behind them. Tokens are at the top of `css/style.css`. The last layer of `css/style.css`, `css/paths.css` and `css/modes.css` applies them, and `css/resources.css` holds the help sheet.

## Tokens

| Token | Light | Dark | Bedtime | Use |
|---|---|---|---|---|
| `--paper` | #F7F4ED | #1C1B18 | #12173A | the page |
| `--surface` | #FFFCF7 | #272622 | #1D2452 | cards, sheets, the tab bar |
| `--ink` | #252B28 | #EFEBE1 | #F7F4ED | text, one-colour icons, Mumu's line |
| `--muted` | #626B64 | #A9AEA6 | #B4B8D4 | secondary text on paper and surface |
| `--muted-tint` | #566058 | #A9AEA6 | #B4B8D4 | secondary text on a soft tint |
| `--line` | #D3D4CC | #3D3C36 | #343B6E | 1px rules, dividers, card edges |
| `--edge` | #767E77 | #858B84 | #8E93B8 | 2px outlines of fields, chips, plain buttons |
| `--jade` 玉 | #356B59 | #3A7562 | #3A7562 | fill under white text: primary actions |
| `--jade-line` | #356B59 | #8CC3AE | #8CC3AE | 玉 as text, a line, the selected outline, the focus ring |
| `--jade-soft` | #DFE9E0 | #26342D | #1D2F45 | Today's band, immediate support, pressed states |
| `--ochre` 赭 | #DFB552 | #DFB552 | #DFB552 | detected words in 語言鏡 (ink text on it in every theme) |
| `--ochre-soft` | #F3E8CA | #3A321C | #2C2C44 | 語言鏡's chosen range and notes |
| `--ochre-line` | #8A6A14 | #D9B45A | #DFB552 | 赭 as a line around a detected word |
| `--pink` 粉 | #E9C2C5 | #E9C2C5 | #E9C2C5 | small shapes in 換角度's illustrations |
| `--pink-soft` | #F3E1E2 | #3A2A2C | #33294E | 換角度's bands, answers, notes |
| `--terracotta` 陶 | #C65D46 | #C65D46 | #C65D46 | tiny marks only |
| `--marigold` 金盞 | #EDC04D | #EDC04D | #EDC04D | the sun, one detail of an illustrated icon, the current tab's dot, the lit line on Mumu's note |
| `--persimmon` 柿 | #E36B50 | #E36B50 | #E36B50 | Mumu's cheeks, one detail of an illustrated icon |
| `--hill-light` | #A6BFA8 | #4B6453 | #A6BFA8 | the far hill, the light sprout, one icon detail |
| `--control-line` | #929B93 | #6C736C | #929B93 | the 1px edge of a card you can tap |
| `--terracotta-text` | #98402E | #E08C76 | #FF9A82 | the delete action's label |
| `--accent-soft` | #EEEAE0 | #2F2E29 | #1D2452 | a paper tint for quoted words and tags |

The older names (`--bg`, `--accent`, `--sun`, `--red`, ...) are aliases of these. In the bedtime screens `--accent` is 赭 with ink text.

## Proportions

About 80% neutrals (paper and surface), 12% soft feature tints, 6% ink and 玉, 2% brighter accents (金盞, 柿). A large area is paper, surface or a soft tint. A saturated colour is a small accent: spot ink on stationery, never a background and never text. There is no large ink field: not the tab bar, not a button, not a tile, not a toast.

## One feature colour per screen

| Screen | `--feat` | Where it shows |
|---|---|---|
| Today | 玉 | the band behind the hills, the area tag, the chosen tile |
| 換角度, with 下一步, 我身邊有什麼 and 一起玩 | 粉 | bands, answers, notes, the suggested row |
| 語言鏡 | 赭 | detected words, their counts, the chosen range |
| Help sheet, 找資源, About, Journal | none | neutral, with 玉 soft only for immediate support |

On every screen primary actions are 玉 with a white label, and a chosen thing has a 2px 玉 outline on the screen's soft tint. Choices of equal rank are identical neutral cards (surface, a 1px `--control-line` edge, one icon).

## Type

| Role | Face | Size / line | Weight |
|---|---|---|---|
| Wordmark ("Murmur" beside the sprout mark), keepsake cards | Murmur Black (`--wordmark`) | 20 / 1.2, tracking 0.03em | 900 |
| The local name in the wordmark | Murmur Bold | 14 / 1.2 | 700 |
| Today's date, with 今天 and the weekday stacked beside it at 14 | Bricolage (`--num`) | 36 / 1 | 800 |
| A screen's main line | Murmur Bold (`--display`) | 24 to 28 / 1.3 (English 22 to 24) | 700 |
| 換角度's heading: the question, then the invitation | Murmur Round, then Murmur Bold | 20 / 1.4, then 28 / 1.3 | 400, then 700 |
| h2, a section, a question | Murmur Bold | 20 / 1.4 (a question 21 / 1.45) | 700 |
| Card titles, buttons | Murmur Bold | 16 / 1.4; the one way forward is 54px tall | 700 |
| Body | Murmur Round (`--body`) | 16 / 1.7 | 400 |
| Labels, tile names | Murmur Round or Bold | 14 | 400 or 700 |
| Metadata | Murmur Round | 13, muted | 400 |
| Tab labels | Murmur Bold | 12 (the smallest size) | 700 |
| Big numerals | Bricolage (`--num`) | 24 to 56 | 700 at most |
| The person's own words | system font (`--own`) | 17 / 1.7 | 400 |

Murmur Bold is `fonts/murmur-bold.woff2`: Noto Sans TC Bold (SIL OFL 1.1, `fonts/OFL-noto-sans-cjk.txt`) cut to the interface's own characters and renamed, 607 KB, 2,570 characters. Rebuild with `python3 tools/subset-font.py NotoSansTC-Bold.otf "Murmur Bold" fonts/murmur-bold.woff2`. No synthetic bold. There are three weights (400, 700, 900; Bricolage runs 400 to 800): where a brief asks for 500 the interface uses 400, and where it asks for 600 it uses 700.

## Lines

- 1px (`--hair`, colour `--line`): rules, dividers, cards. Decoration never gets more.
- 2px (`--outline`, colour `--edge`): fields, chips, plain buttons, anything you can use.
- 2px 玉 (`--jade-line`): the selected state, on the screen's soft tint.
- Focus: 2px `--jade-line`, offset 3px (inside the tab bar and on fields the offset is smaller).
- Nothing is 2.5px. Two corners only: square, and the full circle.
- Spacing is an 8px grid (`--s1` 4 for small adjustments, `--s2` 8, `--s3` 12, `--s4` 16, `--s5` 24, `--s6` 32). Touch targets are 44px or more.

## Illustration

- At most one scene per screen (`js/world.js`), a few flat shapes coloured from tokens, drawn whole and inset to the content column (24px side margins). A scene can have a front layer (`worldFront`) that goes after Mumu, so Mumu sits between the layers.
- One motif per feature:
  - Today, little hills and sprouts: a 玉 soft band 342 by 144 (at 390px wide), a far hill in `--hill-light`, a near hill in 玉, a 40px 金盞 sun, two small sprouts, Mumu (96px) peeking over the near hill. The sun's place follows the hour (low at dawn and dusk, high by day, a crescent at night) and Mumu is asleep at night. Nothing follows a mood.
  - 換角度, two windows: two capsules leaning 15 degrees toward each other on a 粉 soft band 342 by 160; one is the surface colour with a 1.5px 玉 ring and a small landscape (a 粉 hill, a 玉 hill, an 8px 金盞 sun), the other is 粉 with Mumu (88px) peeking around it. Under a pointer or a finger they lean 2 degrees further apart over 220ms; not under reduced motion.
  - 語言鏡, paper, words and highlighting: Mumu reading a note (80px) in the empty state, and butter (`--ochre-soft`) with ink text on detected words; the seven shapes tell the kinds apart. On analysis the marks appear one after another (70ms apart, 280ms each); with reduced motion they are all there at once. A pattern is never framed as healthy or unhealthy.
- No houses, trees, lamps, string lights, clouds, floating dots, paper grain, grids, ticket borders, marker underlines or checkerboards. The bedtime scenes keep their own night pictures.
- Mumu (`js/mascot.js`) is one anatomy: the cloud body, the sprout, two ink eyes, two 柿 cheeks (4 to 5px across at 80px wide), an ink line of 1.6px at 80px wide. Poses: `greet`, `curious`, `read` for the three features; `idle`, `listen`, `think`, `happy`, `sleepy` for what is happening. No sad face; nothing tied to a mood, a streak or a count. Filled with the surface colour on a tint. 80 to 104px in a scene, 32 to 56px elsewhere. The help sheet has no Mumu.
- Icons come from `js/icons.js` in two families. Solid pictograms, 24 to 28px, one colour, for small interface marks; the current tab's icon sits on a 玉 soft pill and its dot is 金盞. Illustrated line icons for topics and feature cards (26px on Today's nine tiles, 28px on the 換角度 cards): a 1.75px round-capped 玉 outline and one tiny coloured detail each (a briefcase with a 金盞 clasp, two speech bubbles, a house with a 柿 roof, a heart, a crescent with a pillow, a coin, a sprout, a small sun, a speech bubble with dots).
- Help: the header has one round 44px button with a muted line icon (a life ring) on every screen. It opens a sheet with 好慌 first, then the lines to call. The sheet's title is 28/700; region pills are 44px with 14px labels; the support panel is 玉 soft with 16px padding; a website is a full-width surface rectangle with a 1.5px 玉 border; every block has the same outer margins and every row that opens something ends in one 20px chevron.

## Contrast (WCAG 2.1 AA)

Computed from the tokens on 2026-11-29 (`relative luminance`, sRGB). Text needs 4.5:1. The outline of something you use, and the focus ring, need 3:1. The same pairs were measured on the rendered screens in light and dark (Today, writing, 換角度 through to the summary, 語言鏡, Journal, About, the help sheet, 下一步, 我身邊有什麼, 一起玩, 好慌, bedtime); the lowest text pair found was muted on the paper tint at 4.59.

Text:

| Pair | Light | Dark | Bedtime |
|---|---|---|---|
| ink on paper | 13.14 | 14.47 | 15.81 |
| ink on surface | 14.10 | 12.72 | 13.40 |
| ink on 玉 soft | 11.60 | 10.95 | 12.38 |
| ink on 赭 soft | 11.83 | 10.67 | 12.33 |
| ink on 粉 soft | 11.46 | 11.40 | 12.19 |
| ink on paper tint (`--accent-soft`) | 12.02 | 11.43 | 13.40 |
| ink (#252B28, fixed) on 赭 | 7.47 | 7.47 | 7.47 |
| ink (#252B28, fixed) on 粉 | 8.93 | 8.93 | 8.93 |
| primary button label on primary button | 6.18 | 5.38 | 7.47 |
| white on 玉 | 6.18 | 5.38 | 5.38 |
| muted on paper | 5.02 | 7.62 | 8.89 |
| muted on surface | 5.39 | 6.70 | 7.53 |
| muted on paper tint (`--accent-soft`) | 4.59 | 6.02 | 7.53 |
| muted-tint on 玉 soft | 5.26 | 5.77 | 6.96 |
| muted-tint on 赭 soft | 5.36 | 5.62 | 6.93 |
| muted-tint on 粉 soft | 5.20 | 6.00 | 6.85 |
| 玉 text or line (`--jade-line`) on paper | 5.63 | 8.64 | 8.71 |
| 玉 text or line (`--jade-line`) on surface | 6.04 | 7.60 | 7.38 |
| 玉 text or line (`--jade-line`) on 玉 soft | 4.96 | 6.54 | 6.82 |
| `--terracotta-text` on paper | 6.15 | 6.71 | 8.43 |
| `--terracotta-text` on surface | 6.60 | 5.90 | 7.15 |

Lines and focus:

| Pair | Light | Dark | Bedtime |
|---|---|---|---|
| 玉 text or line (`--jade-line`) on paper | 5.63 | 8.64 | 8.71 |
| 玉 text or line (`--jade-line`) on surface | 6.04 | 7.60 | 7.38 |
| 玉 text or line (`--jade-line`) on 玉 soft | 4.96 | 6.54 | 6.82 |
| 玉 text or line (`--jade-line`) on 赭 soft | 5.06 | 6.37 | 6.79 |
| 玉 text or line (`--jade-line`) on 粉 soft | 4.91 | 6.81 | 6.72 |
| 玉 text or line (`--jade-line`) on paper tint (`--accent-soft`) | 5.14 | 6.82 | 7.38 |
| `--edge` on paper | 3.81 | 4.94 | 5.80 |
| `--edge` on surface | 4.09 | 4.34 | 4.92 |
| `--edge` on 玉 soft | 3.36 | 3.74 | 4.54 |
| `--edge` on 赭 soft | 3.43 | 3.64 | 4.52 |
| `--edge` on 粉 soft | 3.32 | 3.89 | 4.47 |
| `--ochre-line` on paper | 4.60 | 8.71 | 8.99 |
| `--ochre-line` on surface | 4.94 | 7.66 | 7.62 |
| `--ochre-line` on 赭 soft | 4.14 | 6.43 | 7.01 |

Notes:

- Round 2 added no text pair: 金盞, 柿, `--hill-light` and `--control-line` are never text. Butter under a detected word is the existing "ink on 赭 soft" pair (11.83 light, 10.67 dark). The header's help icon is `--muted` on paper (5.02 light, 7.62 dark), above the 3:1 an icon needs. The illustrated icons' outline is `--jade-line` (6.04 on surface, 4.91 on 粉 soft, 4.96 on 玉 soft; 7.60 on dark surface).
- The accents are decoration and are not counted: 金盞 is 1.38:1 on 玉 soft and 1.68:1 on surface (3.60:1 as the dot inside the current tab's 玉 icon), 柿 is 3.16:1 on surface, `--hill-light` is 1.59:1 on 玉 soft. Nothing depends on seeing them.
- `--control-line` is 2.61:1 on paper and 2.80:1 on surface (3.53 and 3.11 in dark), below the 3:1 of a control's only boundary, so it is used only on cards that are also told apart by their surface fill, icon and label, the same standing as `--line`. Fields, chips and plain buttons keep the 2px `--edge`.
- White on 玉 is the only light-on-colour pair. Ink never sits on 玉, and white never sits on 赭 or 粉.
- In dark mode the 玉 fill (#3A7562) is only 3.2:1 against paper and 2.8:1 against surface, so it is used only under a white label. 玉 as a line, a dot, a slider thumb, the current tab or the focus ring uses `--jade-line` (#8CC3AE).
- `--line` (1px rules) is decoration and is not counted; nothing depends on seeing it.
- A disabled primary button is the paper tint with muted text; disabled controls are outside the AA requirement.

## References

- Hobonichi Techo: the date hierarchy of a daily page, stationery composition, thin rules.
- Kenya Hara and MUJI: restraint, negative space, warm neutrals.
- Dick Bruna: economical silhouettes and few colours, without his primary intensity.
