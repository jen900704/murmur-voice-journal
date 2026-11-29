# Design system: 靜圓方 (quiet circle and square)

Round 1, 2026-11-29. The rules an agent must follow are in `AGENTS.md`; this page is the reference behind them. Tokens are at the top of `css/style.css`. The last layer of `css/style.css`, `css/paths.css` and `css/modes.css` applies them, and `css/resources.css` holds the help sheet.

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
| `--terracotta` 陶 | #C65D46 | #C65D46 | #C65D46 | Mumu's cheek and tiny marks only |
| `--terracotta-text` | #98402E | #E08C76 | #FF9A82 | the delete action's label |
| `--accent-soft` | #EEEAE0 | #2F2E29 | #1D2452 | a paper tint for quoted words and tags |

The older names (`--bg`, `--accent`, `--sun`, `--red`, ...) are aliases of these. In the bedtime screens `--accent` is 赭 with ink text.

## Proportions

About 78% paper, 10% ink, 8% 玉, 4% everything else. A large area is paper, surface or a soft tint. A saturated colour is a small accent. There is no large ink field: not the tab bar, not a button, not a tile, not a toast.

## One feature colour per screen

| Screen | `--feat` | Where it shows |
|---|---|---|
| Today | 玉 | the band behind the hill, the area tag, the chosen tile |
| 換角度, with 下一步, 我身邊有什麼 and 一起玩 | 粉 | bands, answers, notes, the suggested row |
| 語言鏡 | 赭 | detected words, their counts, the chosen range |
| Help sheet, 找資源, About, Journal | none | neutral, with 玉 soft only for immediate support |

On every screen primary actions are 玉 with a white label, and a chosen thing has a 2px 玉 outline on the screen's soft tint. Choices of equal rank are identical neutral cards (surface, 1px rule, one-colour icon).

## Type

| Role | Face | Size / line | Weight |
|---|---|---|---|
| Wordmark, keepsake cards | Murmur Black (`--wordmark`) | 17 / 1.2 | 900 |
| h1, a screen's main line | Murmur Bold (`--display`) | 26 / 1.35 (English 22) | 700 |
| h2, a question | Murmur Bold | 21 / 1.45 | 700 |
| h3, card titles, buttons | Murmur Bold | 17 / 1.45, buttons 16 to 17 | 700 |
| Body | Murmur Round (`--body`) | 16 / 1.7 | 400 |
| Labels, meta, tile names | Murmur Round or Bold | 14 | 400 or 700 |
| Tab labels | Murmur Bold | 12 (the smallest size) | 700 |
| Big numerals | Bricolage (`--num`) | 24 to 56 | 700 at most |
| The person's own words | system font (`--own`) | 17 / 1.7 | 400 |

Murmur Bold is `fonts/murmur-bold.woff2`: Noto Sans TC Bold (SIL OFL 1.1, `fonts/OFL-noto-sans-cjk.txt`) cut to the interface's own characters and renamed, 607 KB, 2,570 characters. Rebuild with `python3 tools/subset-font.py NotoSansTC-Bold.otf "Murmur Bold" fonts/murmur-bold.woff2`. No synthetic bold.

## Lines

- 1px (`--hair`, colour `--line`): rules, dividers, cards. Decoration never gets more.
- 2px (`--outline`, colour `--edge`): fields, chips, plain buttons, anything you can use.
- 2px 玉 (`--jade-line`): the selected state, on the screen's soft tint.
- Focus: 2px `--jade-line`, offset 3px (inside the tab bar and on fields the offset is smaller).
- Nothing is 2.5px. Two corners only: square, and the full circle.
- Spacing is an 8px grid (`--s1` 4 for small adjustments, `--s2` 8, `--s3` 12, `--s4` 16, `--s5` 24, `--s6` 32). Touch targets are 44px or more.

## Illustration

- At most one scene per screen (`js/world.js`): two to four flat shapes, at most three colours, coloured from tokens, on a soft band 120 to 160px tall that starts below the header.
- Today: one hill, one small sun (a crescent at night), Mumu. 換角度: two overlapping circles and Mumu. 語言鏡: one small line drawing in the empty state.
- No houses, trees, lamps, string lights, clouds, floating dots, paper grain, grids, ticket borders, marker underlines or checkerboards. The bedtime scenes keep their own night pictures.
- Mumu is the line drawing: one ink line, one 陶 dot, filled with the surface colour on a tint. 64 to 88px in a scene, 32 to 48px elsewhere.
- Icons come from `js/icons.js` in one colour, 24 to 28px.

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

- White on 玉 is the only light-on-colour pair. Ink never sits on 玉, and white never sits on 赭 or 粉.
- In dark mode the 玉 fill (#3A7562) is only 3.2:1 against paper and 2.8:1 against surface, so it is used only under a white label. 玉 as a line, a dot, a slider thumb, the current tab or the focus ring uses `--jade-line` (#8CC3AE).
- `--line` (1px rules) is decoration and is not counted; nothing depends on seeing it.
- A disabled primary button is the paper tint with muted text; disabled controls are outside the AA requirement.

## References

- Hobonichi Techo: the date hierarchy of a daily page, stationery composition, thin rules.
- Kenya Hara and MUJI: restraint, negative space, warm neutrals.
- Dick Bruna: economical silhouettes and few colours, without his primary intensity.
