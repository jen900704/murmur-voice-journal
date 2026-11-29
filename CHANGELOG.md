# Changelog

## 2026-11-29 (late): 靜圓方, design round 1

- A calmer palette and one hierarchy: paper #F7F4ED, ink #252B28, 玉 #356B59, 赭 #DFB552, 粉 #E9C2C5, 陶 #C65D46 and three soft tints, in about 78 / 10 / 8 / 4. One feature colour per screen (Today 玉, 換角度 粉, 語言鏡 赭, help neutral). Dark mode is warm near-black paper with the same hues.
- No large black field: the tab bar is the surface colour with a 1px rule, as wide as the app's column, with the current tab in 玉; primary buttons are 玉 with white labels; the toast, the 下一步 choices and cards, and the 一起玩 cards are neutral or soft tint.
- Gone: the checkerboard nine-grid (nine identical tiles now), the ticket border, the marker underline, the journal's grid paper, coloured icon squares, and the houses, trees and dots of the Today scene (one hill, one sun, Mumu).
- Type: Murmur Black only for the wordmark and keepsake cards; headings and buttons use the new Murmur Bold (Noto Sans TC Bold subset, OFL, 607 KB). h1 26, h2 21, h3 17, body 16/1.7.
- Lines: 1px for decoration, 2px for things you use and for what is selected; focus is a 2px 玉 ring. Every text pair and outline meets WCAG AA in light, dark and bedtime; the table is in `docs/design-system.md`.

## 2026-11-29 (night): follow-ups for the added languages

- "Not sure" and "skip" answers are recognised in Japanese, Spanish and Simplified Chinese (わからない, スキップ, no lo sé, paso, 不确定 and others), so the 換角度 chip's own word is no longer quoted back as an answer in those languages.
- Spanish header link and its two companions follow the new wording (Ayuda, Ayuda y recursos, Buscar recursos); `locales/_stale.json` is empty again.
- Call pills cut the number from the name in every language: Spain's 024 no longer shows ", línea de atención" with a leading comma (`captionParts` in `js/resources/rules.js`).
- Bedtime and 好慌 pick a Spanish voice from the person's own region first; the Spanish read-along note said no English voice was available and now names Spanish.
- Fonts: the Japanese title subset is cut from Noto Sans JP Black and has all 1,288 characters (the Noto Sans TC source lacked 96 kanji), 312 KB. Simplified Chinese titles get an on-demand subset of Noto Sans SC Black, 311 KB; body text stays on system fonts. One licence file for the three Noto sources (`fonts/OFL-noto-sans-cjk.txt`).
- The first-visit note points to the header's 求助 link instead of About, in all five languages.

## 2026-11-29 (evening): the help sheet and more ways into 找資源

- The header link is 求助 / Get help and opens a help sheet in place on every screen: region chips, a 黃 block of one-tap lines (every line folded under 全部專線), the 玉 door to the finder, and a 家裡不安全 row straight into safe mode. The link keeps `href="#about"`.
- More ways in: a 找資源 tile on Today, 還想找人或找資源？ with a button at the end of a 換角度 summary and of a path, a 找資源 chip on an empty kind of help on the support map, and a compact About where the door to the finder sits at about 420px instead of about 900px.
- Risk pauses, 好慌 and bedtime keep their help list inline.

## 2026-11-29: Japanese, Spanish and Simplified Chinese (architecture and safety)

- Five languages: `zh-TW`, `zh-CN`, `en`, `ja`, `es`. The written tables stay as they are; `js/locale.js` gives every string an id, and `locales/ja.json`, `es.json` and `zh-CN.json` hold translations (most still `null`: Japanese and Spanish show English until filled, Simplified Chinese is converted from Traditional by `js/zh-t2s.js`). `tools/i18n-extract.mjs` keeps the files in step; `tests/i18n.test.mjs` reports coverage.
- Language from the browser on a first visit, a picker in About with each language under its own name, and the same picker on the first screen when the browser speaks one of the added languages. `<html lang>` follows.
- Risk screen: Japanese and Spanish patterns (self, others, abuse, control, denial and past, idiom exclusions) with pinned must-catch and must-pass sets. Help lines for Japan, Spain, Mexico and mainland China, and the Spanish routes of 988, each read against its source on 2026-11-29 (`docs/data-sources.md`).
- The resource finder shows help lines only outside Taiwan and the US. The language mirror and the AI wording are off where their word lists or guards do not exist yet (Japanese and Spanish; AI also in Simplified Chinese).
- Fonts: Spanish accents in the base subsets; two small Japanese subsets fetched on demand; Simplified Chinese uses system fonts.

## 2026-11-24 (afternoon): 換角度 becomes the core

- The lens summary quotes the person's answers question by question; no sentences are built around them. Topics and bedtime worry themes can be combined.
- Model help, optional: questions reworded for the worry, one follow-up that picks up their own phrase, a closing written for their situation. On-device model first, the person's own key second, reviewed text otherwise. Every output is checked field by field (exact quotes, no praise, no diagnosis words, no em dashes, risk screen, allowlisted pictures); failures fall back to the reviewed text. `lab/eval/llm` runs an adversarial check in `npm test`.
- Heaviness 0 to 10 before and after; suggestions with the matched words; a keepsake card drawn from what the person wrote, with weather from the kind of feeling and a short animation; earlier looks at the same worry and what this angle added; an optional step back; an if-then plan asked about once on the next visit; a plain look back over saved exercises.
- Wording: approach (取向), not therapy (治療); the AI chat says it is AI, not a person, not a therapist. Notes and sources in `docs/wording-and-law.md` (not legal advice).
- On-device research donation package and data-over-time design (`js/donation.js`, `docs/data-lifecycle.md`); no upload exists.
- Repository: README leads with 換角度; PRIVACY, SECURITY, CONTRIBUTING, CODE_OF_CONDUCT, CITATION.cff, AGENTS.md, issue templates.

## 2026-11-24

The first public version, built and reviewed over one night. Each area below went through several independent reviews (code, clinical wording, cultural fit for Taiwan and the US, Taiwan Mandarin copy, and screenshot walkthroughs on a phone-sized screen), and the fixes that could be tested were given tests.

### Added

- Design pass: one spacing and type scale, quiet secondary actions on Today, the record button as the single focal point by day and the bedtime card by night, 44px targets, a calmer low-mood card; the language mirror reads like a notebook (what stood out in plain words, numbers secondary, short groups folded, validation status per category), the calm sheet centers on one breathing light, writing reads like a page.
- Security review follow-ups: zip inflation and file sizes are capped, regexes in masking and markdown parsing are bounded, the service worker no longer stores files outside the release, "delete everything" clears every murmur-* key.

- Voice evidence report on Trends (HTML and JSON): methods, validation status, usual range, recent values, mood links with Fisher z intervals and the multiple-comparison caveat, limits and references.
- Language mirror engine 1.1.0: English wildcard exceptions (huge, yellow, health no longer count), Chinese degree-word guards no longer swallow words such as 難過, Simplified characters converted before matching; verdicts unchanged on held-out data (lab/langval/RETEST.md).
- Demo videos in docs/demo.

- Language mirror: on-device analysis of the person's own writing and of their own social media exports, with word-level evidence, intervals, limits and a downloadable evidence report (js/langlab, js/language-view.js). Literature, licenses and design in docs/language-analysis.
- "When it gets too much": breathing, grounding and self-compassion phrases in one flow (js/calm.js).
- "Write it out": writing by weight with Pennebaker-style deep prompts and a closing (js/writing.js); the low-mood note's small action now follows the latest energy rating.
- Risk screen also catches past tense in English ("I wanted to die").

- Copy pass on interface text and daily prompts (same names for the same features everywhere; prompts that work on a bad day and assume no family closeness, money or job). Inside a lens question, an earlier answer is cut short, and a blank one reads as "it".

- Content passes: theory-lens summaries reframed so any answer reads naturally, long questions shortened, attributions checked against Corey (for example WDEP credited to Wubbolding building on Glasser); bedtime scripts split into shorter spoken lines with more pause time and fewer characters a speech voice may misread; recommendations fact-checked (Taiwan titles, creators, years, runtimes) with content notes added. Titles without a confirmed Taiwan release name show the original title.

- Theory lens: the pick list is compact rows, with the lenses often used for the chosen kind of worry first. Answers like "not sure" are never quoted back in summaries; when most were left open, the summary says so plainly. The note on finding someone to talk to sits under the buttons, and is no longer repeated inside two lenses. Several lines reworded (Gestalt body sentence and the long "I choose" question, the family-systems first question, the rating scale's low end).

- Until there are enough recordings for a usual range, the result screen shows the voice shape and the check-in first, with the raw numbers folded under "See the numbers".

- Evening Today is calmer: the bedtime card comes first; after a low check-in, a short note follows with one kind thing, one small action, breathing and help. The whole bedtime ritual uses the dark palette, header and tabs included.

- Silent check-in: mood, energy and a note without recording, for nights when speaking aloud is not possible. Listed in the journal, kept out of voice trends.
- Voice journal with on-device prosody, a personal baseline, trends and mood and energy check-ins; preregistered validation against Praat on English speech, a robustness study, and an exploratory Mandarin pilot.
- "Look at it from another angle" (換個角度看看): 14 counseling approaches from Corey's text as short self-reflection exercises, with compare, draw-a-card, a card deck and "which approach fits me".
- Bedtime ritual with nine wind-down tracks (including a psychoanalytic "letting images drift up" and a family systems track), a suggested track for each kind of worry, "Just listen", and a pastel postcard.
- Goodnight card to one person, prompt exchange by link, kindness jar, low-mood card with small general actions, a one-minute breathing pacer, and recommendations ordered for the time of day and the latest check-in.
- First-visit welcome, help lines by region on every lens and ritual step and under About, a monthly backup reminder, and a one-time note on iPhone about keeping data with a Home Screen app.
- Experimental AI conversation for the reflection exercises (off by default, own API key).
- Docs for review: `docs/content-review.md` (every question and script, in Chinese), `docs/reviewer-brief.md` (one page for a supervisor), social design notes, roadmap, self-study protocol.

### Safety
- Risk language pauses the lens exercise, the bedtime ritual and the AI chat with help lines (a voice note is saved first, then help is shown); nothing is deleted and a false alarm can be dismissed. Tested on about 210 Chinese and English phrases, with no regex features that older iPhones cannot parse.
- AI replies that mention risk without help lines are held back; help lines must be a number next to a word like call or 專線.
- Bedtime speech skips voices the browser reports as online.

### Reliability

- From a robustness hunt (47 browser checks): long unbroken text wraps; failed saves in private mode say so; a hanging IndexedDB no longer leaves a blank page; Today refreshes at 20:00 and at midnight when idle; "done for tonight" uses the same 4 pm window everywhere; postcards fit 120 characters; import counts duplicates, nights and saved exercises correctly, keeps a lens exercise in progress, clears the file picker, and now includes lens ratings; focus returns after closing a postcard and after Done. The phone's Back button now goes one step back inside the ritual and a lens exercise (js/flow-history.js), with one history entry per flow.
- Recording cannot hang, ends cleanly when the microphone is lost or the app is hidden, and decodes on older Safari.
- Backups are checked record by record on import; a damaged file cannot break a screen.
- The service worker serves one release at a time, fetches past the CDN cache, applies updates only when the app is idle, and the cache name is a hash of the app files checked by a unit test.
- 401 unit checks and 234 browser tests in Chromium (most also run in WebKit in CI), plus lab tests, including an offline test and a WCAG 2.1 AA audit of 31 screens (Chinese in light mode, English in dark mode).
