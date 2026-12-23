# Changelog

## 2026-12-23 (evening): polish round 3, what ChatGPT and Gemini found

Screenshots of Today, the doors, 換角度 from its home to the finished card, and the computer layout were given to ChatGPT and Gemini, each asked to read them as a first-time user on a phone and as a PhD or industry interviewer. These are the points both raised, or one raised and the screenshots bore out.

- **The finished card shows the whole line.** The card took the person's last answer cut to 60 characters, so "Late is unpleasant, not a disaster. I can send a short note and a new date." ended at "a short…", where it mattered most. It now takes up to 120, the most the card's text fitting handles (it shrinks the type before it cuts).
- **The card is as wide as the column** (it was held to 320px), and the second Mumu beside its heading is gone, since the card already has her on its hill. The thinking Mumu still shows while the words are being read.
- **A question's bracket is a quiet note.** REBT's "(A, the activating event)" and the like sit on their own small line under the question instead of inside the heading. The field's label still reads the whole question.
- **The answer box grows with the answer** and no longer shows the browser's resize grip.
- **Suggested approaches read as choices**, with a hairline between them and a chevron on the right.
- **The doors quote marks counted words with one soft highlighter stroke** in place of the pills and rings that looked like a marked test. 語言鏡 and 字裡的線索 keep the families' own marks, where each is named.
- **換角度's home has four tiles on a first visit.** 我存下的練習 shows once something is saved; before, a tile reading 「還沒有」 sat alone on a fifth row.
- **On a computer the tab bar floats** as a rounded bar whose foot lines up with the landscape panel's, instead of a phone's bar stuck to the bottom of the column.

Not done here, because they change what is saved or add a feature: keeping a line out of the journal while still looking at it through 換角度, and a "how this works" page for 語言鏡 and the voice journal with the method and its limits. Both are written up as proposals.

## 2026-12-23 (later): polish round 2, 換角度 and the voice journal in the watercolour

Today's band was painted (round 6); 換角度 and the journal still had the flat round-5 scenes beside it, which showed most on a computer, where the painted panel sits next to every screen.

- **換角度's band and a question's header are painted.** A warm rose ground under a pale sky, and each of the two windows frames a little landscape painted the way Today is: a pale sky, the sun with a thin wash behind it, three hills with brushed crests (`landA`, `landB` and `lensGround` in `js/world.js`). The same paper grain lies on top. The windows still lean, overlap and change places when 開始 is pressed.
- **The 換角度 card is a painting of Today's hills.** The card's weather (read from the person's words, as before) now picks a small palette for Today's brushed hills, a sun or moon with a flat wash, and painted marks: a cloud stroke, slanting rain, two curls of wind, pale bands of fog (`DAY_PRINT` and `dayPrint` in `js/world.js`). The things named in the words stand on the near hill, Mumu sits on its crest in her line drawing (the same still drawing as the bedtime postcard, now in `js/scene.js`), and the words sit on the postcard's warm paper. Still flat paint only: no gradient, filter or see-through layer, so it saves as a PNG as it shows.
- **The doors after a line** use the tab bar's line icons on a soft round ground (粉 for 換角度, 赭 for 語言鏡, 玉 for the voice), like the panel beside them on a computer.
- **The rating faces** under a 換角度 summary are soft faces drawn with an ink line instead of solid black discs; the chosen one fills with 粉.
- **Voice journal**: each recording's shape takes the colours of the hour it was made in, the same small palettes as Today's sky (lilac dawn, green day, rose dusk, blue night), so a month of shapes reads like a month of skies.

## 2026-12-23: polish round 1, faults found walking every screen

Every screen and flow was walked on a phone (390 to 500px) and a computer (1440px): Today, writing a line, the doors, a full 換角度 exercise to its card, 語言鏡, the journal, About, the help sheet, the five-word card and the language switch.

- **The doors' heading counts the doors.** It said 「三種看法」 while typed words show two doors (換角度 and 語言鏡; the voice door only comes after speaking), and Japanese and Spanish show one. It now says 「兩種看法」 or 「換個方式看」 when that is what is there, in all five languages.
- **"Because you wrote" never cuts a word in half.** In English the quoted bit under a suggested approach could start mid-word ("…raft is not good enough"). It now takes the whole word when it is short and leaves it out otherwise; Chinese is cut by character as before.
- **Journal answers read cleanly.** No list bullet, no dot left hanging after the date when there is no mood or energy, the person's words in their own font, and 「之後的題目不要引用這段」 and 「刪除這筆」 on their own row under the words.
- The save bar under a new line lines up with the page's side margins instead of running 4px short of the edge.

## 2026-12-11 (later): one thing to look at on each screen

A first-time user said the first screen had many buttons and a lot of text, so they were unsure where to start, and that the result pages showed more than they needed. This pass gives each screen one focal thing and folds the rest; nothing was removed.

- **Today opens on one question and one button.** The day's question is the heading, with 「寫一句就好」 (the one 玉 button) under it and 「直接抽一張」 below that for a person who does not want to write: one tap draws a five-word card. A first visit shows three things to tap between the header and the tab bar.
- **更多方式** holds every other way in: the microphone, the nine areas, breathing, writing, bedtime, the five-word card with your own words, and the mood-only check-in. It is closed on a first visit. Once a person opens it, it stays open on later visits until they close it, so a returning person keeps their usual way in.
- **After writing a line** the doors (換角度, 語言鏡) lead; the optional mood and energy check-in is folded under 「順便記一下心情（可以跳過）」. A mood-only check-in shows the scales as before.
- **換角度 summary**: the card, the person's own words, then the one thing to try. When to try it, how the approach looks at it and the clues in the words are three folds under that. One primary button and 更多 as before; the line about talking with a person and the link to places stay in view.
- **Five-word card**: the ideas from the five words wait in a fold under the card's two buttons. **Three-word ideas**: the note about links and privacy is folded. **語言鏡 results**: what was counted and the word lists' limits are folded under the line that says this is counting, and the two report downloads are folded under the keep and start-again buttons. **Bedtime card**: the sample postcards are folded.
- Folds are `<details>` (`js/fold.js`, `css/hierarchy.css`): a muted 14px line with a chevron, 44px tall, opened with Enter or Space, closed by default, and they stay as the person left them while a screen redraws. The 換角度 summary's parts come in one after another once (160ms each, 30ms apart); nothing moves under reduced motion.
- All five languages have the new strings (Japanese and Spanish written by hand).

## 2026-12-11: links that lead somewhere worth opening

- Michael Forster's piano version of Twinkle Twinkle Little Star joins the gentle works, at the owner's request.
- No recommendation links to Wikipedia any more. The 43 gentle works open an official site, a trailer on the studio's own channel, or the author's, publisher's or a bookshop's page; 231 word ideas open a recipe, a how-to, a page to read, a recording, a live camera or something to play, with pages in Chinese, Japanese and Spanish where good ones exist. An idea with nothing worth opening has no link.
- Every link's name says what opens and where (「在 YouTube 觀看「龍貓」，會開新分頁」, "Publisher's page for ... (Beacon Press), opens in a new tab"), in all five languages.
- The textbook line in 換角度 links to the publisher's page instead of a search for its author.
- `tools/check-links.mjs --check` prints each page's title, and a video's title and channel, so the list can be read again; tests refuse encyclopedia links, search pages, shorteners and tracking parameters.

## 2026-12-09 (evening): draw a card without typing, from Today

- Today has a small tile for the five-word card under the writing area and the tools, on a first visit too: the card's back in miniature, the name, and two buttons. 「直接抽一張」 draws five words for a person who is too tired to think of any and shows the whole card with its reading, small step and ideas. 「我來寫五個詞」 opens the five slips as before. The tile is not shown while the low-mood card is on the screen.
- The drawn words come from a hand-picked list of gentle, concrete, everyday words (`js/oracle/pool.js`: more than 360 each in Traditional Chinese, English, Japanese and Spanish; Simplified through the character map). Every word passes the safety check and the stricter reading, and a draw takes five words from five different families. A unit test reads the whole list and checks that 50 draws give at least 45 different cards.
- A card drawn this way says in one small line that the words were chosen for the person, shows the five words, and offers 「換成我的詞」, which opens the slips filled with those words. It saves, redraws and makes a picture like any other card, and a saved one keeps the line.
- The small card on the tile settles into place once a session, only when motion is allowed.

## 2026-12-09 (round 3): quieter cards, rarer windows, warm nights

- The five-word card keeps a budget: one hero, one thing that holds it, and at most one small accent (the sun or the moon, or a companion, never both), with at least 35% of the picture left as quiet sky, wall or paper. Pebbles, the pot on the stairs and other second props are gone. Unit tests count and measure this on about 50,000 layouts.
- Heroes are smaller and sit higher: birds, cups and cats no longer crowd the frame, and everything that stands free keeps 10px from the inner frame.
- A window or an arch now comes up on fewer than 7 cards in 100, and a daytime window is one of seven rooms: open casements, a cup on the sill, a plant by a sash pushed open, the afternoon shadow, a desk, a window seat, light on the sill.
- Tea looks different by the time of day: a sill with the sun low at dawn, a garden table in the afternoon (no steam), a sill at dusk, a small round table before bed.
- A kite is large and near, on a short string held by Mumu or tied to a spool in the grass.
- Night pictures always keep a warm light (the moon, a lantern, a lit window or door), and a companion appears at night only beside one. Doors and windows are open or lit.
- The short lines on the card were read again in all four languages: 15 that directed ("finish this cup", "should", "first...") or spoke of a closed door were rewritten as observations. A test now reads every line for this; directives stay in the small step.
- Ten daytime window names with their own lines, in Traditional Chinese, English, Japanese and Spanish (Simplified through the character map); each is used only when the picture has what it names (a cup, a plant, a desk, a seat, the afternoon shadow).
- Pictures to share follow two fixed layouts: 3:4 with the card on the left and the slip on the right, 9:16 with the card on top and the slip under it, both inside a hairline frame 36px in, with the hanko, the wordmark and "this is an idea, not a prediction · date" at the foot.
- Bedtime: the person's own postcard is no longer dimmed by the night filter; it shows its true colours on the night band, like the samples.
- Font subsets rebuilt for the new text.

## 2026-12-09 (later): the card's pictures redrawn as scenes

- The five-word card is now composed as one small scene. Every motif stands on, hangs from or grows out of something: cups and cats on a sill, lanterns from a house's eave or a leafy branch, keys lying on a sill, birds on a branch from the frame's edge (and about a third smaller, with a wing), bridges over a river, kites on a string in open sky, windows in a wall, doors in a small house with a path, steam only on a cup. When layers cannot stand together, the horizon or the companion gives way.
- Nothing is drawn hanging from a post, a crossbar or a hook, and no upright post with an arm appears anywhere (it can read as a gallows); stairs carry no rail. A test enforces it for every scene.
- The land varies: four hill silhouettes, three mountain ranges, three seas with islands and shores, three terraces, and the arch as a window with a sill; tufts, pebbles and paths in the foreground.
- Night cards draw what faces the sky in butter or hill green, never ink, and never carry the ivory canopy. The frame now follows the time of day (canopy at dawn, corners by day, double line at dusk, corner stars at night); the fifth word picks the colour of its small details.
- The card's name is built from what is drawn: every place, thing, weather or time of day in a name is in the picture, or the name is not used. Names that needed a place that cannot be drawn (a pocket, a pillow, a nest, "far off") were rewritten, and each motif gained names for its settings (79 names a language). A unit test checks 2,000 random cards in each of five languages for this, and every one of 42,240 composed scenes for its anchoring.
- Title plate: the name at 22px with .16em between characters, the line at most 248px wide, the five words as a small colophon above five ringed dots, and the date beside the time-of-day mark. Words that do not pass the stricter safety reading are left out of the colophon.
- The reading is one printed slip that hangs from the card; the line that says which word became the picture is a caption under it. One 存成圖片 / Save as a picture action offers 9:16 or 3:4. The picture is the card on paper inside a hairline frame with a small hanko and the wordmark; the five words are printed on it only if the box is ticked, and the box starts unticked.
- Ideas: each reason is worded from how the idea follows from the word (its theme, its name, several words at once, a word not known yet) and from the kind of idea, with six phrasings or more for each in all five languages and never the same phrasing twice in one list. Saving an idea is a small bookmark beside the link mark, and a slip is about 74px tall.
- Postcard samples: the two cards behind are turned 4.5 degrees and pushed 22px out so the stack reads, the 範例 seal sits at the foot of the text column, and the sample on top keeps its ivory at night.
- Saved five-word cards are in the backup file and come back on import (well-formed cards only, and only words that pass the safety check). A saved card remembers the language it was drawn in and is redrawn in it.
- Spanish card text no longer assumes a masculine reader ("estar listo", "sentado", "cansado" and the like were rephrased).

## 2026-12-09: five words, one card

- New: 五詞心籤 / Five-word card (`js/oracle/`). Five free-association words draw one illustrated 5:7 card: the first word sets the time of day, the second the ground, the third the motif, the fourth a companion (a tiny Mumu when the word is about company or rest) and the fifth the frame and the number. Under it, a reading slip with a short reading and one small step for today. It is hopeful and it tells no fortune: no prediction, no ranks, no diagnosis, and the screen says "this is an idea, not a prediction".
- 22 motifs, four skies, five grounds and four frames; 64 names, 64 lines, 64 readings and 80 steps in each of Traditional Chinese, English, Japanese and Spanish (Simplified through the character map). A unit test reads every sentence in every language.
- Save a card (kept on the device), draw another for the same words, or save a picture (1080 by 1920 or 1080 by 1440) that carries the card and its reading and never the words. A few ideas for the same five words follow under the card.
- The five words go through the safety check first; a match shows help lines and no card.
- Doors: 換角度 beside the three-word ideas, one quiet line under Today's writing area, and a row in 紀錄 once a card is saved.
- 下一步卡 (next-step cards) are drawn by the same art system: the same printed card, with the word as its name and the question as its line. Their content and rules are unchanged.
- The reveal (words gather, the slip is pressed, the card turns, the hanko lands, the reading unfolds) takes about 1.3 seconds once per card; with reduced motion it is a 150ms fade. The card's frame, its turn and its hanko are the owner's exceptions to the frozen design, written down in `docs/design-system.md`.
- Fixed: the Medicaid "where to get help" address answered 404; it now points at the page's current address, read again on 2026-12-09.

## 2026-12-08: links, tracks that differ, sample postcards, three words

- Bedtime: every track opened with the same seven lines in one voice, so they sounded alike for the first minute. Each track now opens with its own line and has its own pace, pitch and silence; with several voices on the device, tracks use different ones. A chosen voice is kept.
- Postcard step: three sample postcards from the real renderers (a kind thing, a card from 換角度, a quiet night), switched by three tabs. One entrance when it comes into view, no timer, still under reduced motion. Each carries a small "sample" seal.
- Recommendations have links: the gentle works, ideas that can be looked up and the textbook reference open Wikipedia in the person's language, in a new tab, with a name that says where they go. `js/links.js` builds every outside link; `tools/check-links.mjs` lists and checks them.
- New: 三個詞，抽一張小靈感 on 換角度 (`js/inspire/`). Three to five words give six small things to do or enjoy, each with the word it came from. 524 ideas, 42 themes, about 16,700 words in Chinese, English, Japanese and Spanish. The words stay on the device and go through the safety check.
- A finished exercise links to the finder ("find a place to talk"); the finished bedtime card links to the Nights list.
- A kind thing written in Spanish or Japanese now draws its own postcard scene.
- Design notes for the owner: the sample fan leans its two back cards 3.5 degrees and the word slips nudge 3 degrees for a third of a second on a shuffle; the tabs' chosen state is a 金盞 fill. These follow the art direction given for this round and go beyond the frozen "no tilt" and "accents are never a background" lines.

## 2026-11-29 (last): seven corrections and the freeze, design round 5

- 換角度: the two windows and Mumu are drawn at 91% around the middle of the band, so 15px stays clear above and below at 375 (17px on a wide column). The window swap is unchanged in its own units and follows the scale.
- Today: topic labels are 15px with a 1.4 line height (English stays 13px under 360px wide so no label breaks there); tiles stay 84px with 30px icons. Mumu sits 3.6px lower, into the near hill, and still waves.
- Tab bar: the 2px 玉 bar over the current tab is gone. The 玉 soft pill, the 玉 icon and the bold label remain; the pill's shape is the cue that does not depend on colour.
- Brand mark: the cloud arch is one continuous 1.8px round-capped line with no inward hooks at its foot. `icons/favicon.svg` has the same arch with its heavier line.
- 語言鏡's empty state: 4px from the heading to the copy and 10px from the copy to the link.
- Help sheet: 找其他資源 has a 20px 玉 line compass. 好慌, 找其他資源 and 家裡不安全 share a 24px leading slot, a 12px gap and an 18px chevron, so their words start on one line.
- The design system is frozen: `docs/design-system.md` opens with "Do not break" (ten principles and the palette), and `AGENTS.md` points to it.
- The brief asked for weight 500 on the topic labels; the interface has three weights, so they are Murmur Round 400.

## 2026-11-29 (late night): optical refinement, design round 4

- Heroes are composed for one height (160px at 375, 184px at most) instead of scaling with the column. Today: Mumu sits whole in front of a low near hill (120px wide on a phone, 144px on a wide column, at 32% of the band), the far hill is one broad curve, there is one sprout, and the sun is 40px or 48px; the hills stretch with the band while the round things keep their size. 換角度: two staggered windows (76 by 116 and 88 by 132, leaning 9 and 7 degrees apart) frame one landscape from two places with the same 金盞 sun in both, and Mumu stands by the second one and looks at it. The window swap follows the new geometry.
- The wordmark is rebuilt: a simplified 20 by 22 mark (leaves, stem and an open cloud arch, no face), "Murmur" in Bricolage 800 at 22px, the local name in a new 3 KB Murmur Medium at 14px. `icons/favicon.svg` is the same mark; the app icons keep Mumu's face.
- Today's nine topics are centred, icon over label (84px, 30px icons, 14px labels), with a tick on a chosen tile.
- 語言鏡: a larger reading Mumu, 15px and 14px copy and a 玉 link in the empty state, 28px above 試一句, a lighter 3:1 field edge.
- Help sheet: 20px above the title, 16px under it, 16px between the place pills and the panel. The room comes from the lower rows, so 家裡不安全 stays on the first screen at 375 by 667.
- Tab icons have a 2px line, and the current tab has a small 玉 bar at the top edge besides its colour.
- Dark mode is an evening notebook: green-grey paper #1D2421, card #29312C, cream ink #EAE6DC. Mumu is no longer inverted there (a light body with dark features), and the window panes keep their own colours.
- Side margins are `--gutter`, clamp(16px, 5.333vw, 24px). The wordmark wraps at large text sizes instead of pushing the page sideways.

## 2026-11-29 (night): proportion and drawing, design round 3

- Mumu has a model sheet (`js/mascot.js`, `docs/design-system.md`): every pose is built from the same parts, so the silhouette and face are identical everywhere. Body 1.8 : 1 without the sprout, eyes 4.6% of its width and 26% apart, 柿 cheeks 8.5%, a 1.6 to 2px line. Today's raised arm is now a small rounded paw with two short motion lines.
- Today: a 342 by 160 band, a low near hill (about 15% of the band) with Mumu sitting on it at 116px, 16 / 12 / 20px spacing down to the prompt, topic tiles 78px with 28px icons, 15px labels and a lighter edge.
- 換角度: the solid 粉 capsule is gone. Two arched windows lean 13 degrees toward each other and each frames the same little landscape from a different place; Mumu stands beside them and looks across.
- One icon family: the tab bar, the header's help button and the help sheet's rows use the 1.75px line icons of the topics.
- 語言鏡: a 26px heading, a two-line introduction, the chosen range as a butter pill with a 赭 outline and a dot, a compact butter empty state, 24px between sections, a 128px field with 16px text. The sample's caption now says what it is: 這是範例句子的實際計數。
- Help: the header button is a speech bubble with a heart, named 尋求幫助與心理支持. In the sheet 好慌 is a 56px row that reads 陪你慢慢緩下來。, the question 你在哪裡？ sits over the place pills and the 玉 soft panel, a website's name and description are stacked, chevrons are 18px 玉, and 家裡不安全 shares one card with its quick-exit line. In English at 375 by 667 the whole 家裡不安全 row is on the first screen.
- Motion tokens (`--motion-quick`, `--motion-standard`, `--motion-character`, `--motion-ease`) and one signature per feature, none under reduced motion: Mumu waves once per session, the two windows change places when 開始 is pressed, butter sweeps in under detected words.
- App icons and the share picture are redrawn in the current palette with the model-sheet Mumu. The keepsake card loses its paper specks and notched frame. The breathing circle and the writing note are flat colours (no gradient, no glow).

## 2026-11-29 (later still): character, design round 2

- Mumu is one character in poses (`js/mascot.js`): the same cloud body, sprout, eyes, two 柿 cheeks and 1.6px line in every drawing. Three feature poses: peeking over a hill on Today, leaning around a window on 換角度, reading a note in 語言鏡. No pose follows a mood, a streak or a count.
- A motif per feature (`js/world.js`): Today has two hills, a 金盞 sun whose place follows the hour and two sprouts; 換角度 has two capsule windows with a small landscape in one, which lean apart a little under a pointer or a finger; 語言鏡 has paper and butter highlighting. Scenes are inset to the content column and drawn whole.
- A second icon family for topics and feature cards (`lineIcon` in `js/icons.js`): 玉 outlines with one tiny coloured detail, on Today's nine tiles, the 換角度 cards, 下一步 and 我身邊有什麼. The current tab's icon sits on a 玉 soft pill with a 金盞 dot.
- Type: a sprout mark beside "Murmur" in the wordmark with the local name smaller after it, Today's date at 36/800 with 今天 and the weekday stacked, a two-weight 換角度 heading (20 regular, 28 bold), 54px primary buttons.
- 語言鏡: a compact empty state (Mumu reading, one heading, one line, a link), the sample labelled 示意文字，非實際分析結果。, butter highlights that appear one after another (all at once with reduced motion).
- Help is quieter and still one tap away: the header's 好慌 and 求助 links are one round icon button (求助與好慌) that opens a sheet with 好慌 first and the help lines under it. Today no longer has a 找資源 tile. Risk pauses, the quiet line and About are unchanged.
- The help sheet: one width for every block, a website as a full-width rectangle instead of a pill, one 20px chevron on every row, a 28px title. Quick exit and the safe page now say that browser history is not erased (the page adds no entry of its own).
- Tokens: `--marigold` #EDC04D, `--persimmon` #E36B50, `--hill-light` #A6BFA8, `--control-line` #929B93; proportions restated as 80 / 12 / 6 / 2. The last element of every tab clears the tab bar (`main` has `padding-bottom: calc(96px + env(safe-area-inset-bottom))`).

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
