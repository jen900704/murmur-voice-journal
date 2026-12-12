# Murmur 低語日記: architecture

Written 2026-11-24 from the code in this repository. Test counts in section 4 were counted from the test files on that date. Where a README and the code disagree, this page follows the code and says so.

## 1. Summary and privacy boundary

Murmur is a static web app (a PWA hosted on GitHub Pages) made of plain ES modules with no build step and no runtime dependencies. A person records about 30 seconds of speech, and the app measures pitch, pace, pauses and voice regularity in a Web Worker, stores the result in IndexedDB, and compares it with that person's own earlier recordings. Around the voice journal are text-based self-help flows (theory lenses, a bedtime ritual, a calm flow, a writing mode, a language mirror), a journal search, and an optional featured-item learner. One deterministic risk screen (`js/safety.js`) is called by every surface that takes free text. There is no server, no account, and no analytics. The research modules under `lab/` and the Terraform under `infra/` study the app from outside; the app never loads them or talks to them.

### What runs on the device

Everything the app does: audio capture, decoding, resampling and feature extraction; the baseline and correlation statistics; the risk screen; search indexing and retrieval; the bandit policy and its decision log; the language analysis and its report; bedtime speech (only voices the browser reports as local; `pickVoice` in `js/bedtime.js` drops any voice with `localService === false`); postcards (procedural SVG rendered to PNG). Storage is IndexedDB and three `localStorage` keys in the same browser profile.

### What can leave, and only by the person's choice

| Route | What it carries | Code |
|---|---|---|
| Share sheet | A postcard or goodnight card image with a line the person picked; a prompt link whose hash holds only the prompt's number (`#ask=N`); a prompt answer the person chose to share | `js/postcard.js` `sharePng`, `js/extras.js`, `js/app.js` `parseAsk` |
| Exchange link or QR code (一起玩) | The card's id, a nickname, and one answer in sealed form, to the person it is sent to, through the app the person chooses. The payload sits only in the URL fragment, which a browser does not send to the host; nothing goes to Murmur | `js/modes/exchange.js` `seal`, `reply`, `readReply`; `js/modes/qr.js` |
| Saved or shared files | Backup JSON (entries, nights, saved lens exercises, lens ratings, saved next-step paths, the policy log and state when used, and the support map only when the person switched that on in the map; unencrypted, no audio); the support map as a PNG when the person presses save; voice entries as CSV; the policy decision log as CSV; the language evidence report (HTML and JSON, without the text itself); a calendar file for the bedtime reminder | `js/app.js` `exportJson`, `saveFile`; `js/policy.js` `decisionsCsv`; `js/langlab/report.js` |
| Optional AI chat | Off by default, needs the person's own Anthropic API key. Sends that one conversation, the worry and answers of that one lens exercise, and a few passages of the app's own reviewed lens text. Nothing from the journal | `js/ai-chat.js` `callModel`, `js/rag.js` |

Nothing else is sent. The Content-Security-Policy in `index.html` enforces part of this: `connect-src 'self' https://api.anthropic.com`, `script-src 'self'`, `form-action 'none'`, `object-src 'none'`. Two things are outside the app's control and are stated in the README: the web host sees the IP address that loads the app's files, and tapping a help line opens the phone dialer or, for the "elsewhere" region, findahelpline.com.

```mermaid
flowchart LR
  subgraph DEVICE["Trust boundary: the person's device, one browser origin"]
    direction TB
    UI["App shell and views<br/>index.html, js/app.js, *-view.js"]
    REC["Recorder<br/>js/recorder.js"]
    WRK["Web Worker<br/>js/worker.js, js/features.js"]
    SAFE["Risk screen and help lines<br/>js/safety.js"]
    SRCH["BM25 index, in memory<br/>js/search.js"]
    RAG["Passage retrieval<br/>js/rag.js"]
    CHAT["AI chat, off by default<br/>js/ai-chat.js"]
    POL["Featured-item policy, opt-in<br/>js/policy.js"]
    LANG["Language mirror<br/>js/langlab"]
    TTS["Device speech voices<br/>speechSynthesis, local only"]
    IDB[("IndexedDB murmur<br/>entries, audio, settings,<br/>lensSessions, nights")]
    IDB2[("IndexedDB murmur-langlab<br/>texts")]
    LS[("localStorage<br/>region, low-mood dismissal,<br/>calm voice")]
    SW["Service worker and cache<br/>sw.js"]

    REC -->|"16 kHz mono samples"| WRK
    WRK -->|"features"| UI
    UI <--> IDB
    UI --> SAFE
    UI --> SRCH
    SRCH -->|"reads"| IDB
    UI --> POL
    POL <-->|"state and decision log"| IDB
    UI --> LANG
    LANG <-->|"only when kept"| IDB2
    SAFE <--> LS
    UI --> TTS
    CHAT --> SAFE
    CHAT --> RAG
    RAG -->|"app lens text only"| CHAT
  end

  HOST["Static host<br/>GitHub Pages"]
  API["api.anthropic.com"]
  SHARE["Share sheet or saved file"]
  PEOPLE["Another person or app<br/>chosen by the person"]

  HOST -->|"app files only, GET"| SW
  SW --> UI
  CHAT -.->|"opt-in, own key: this chat, this exercise,<br/>retrieved vetted passages"| API
  UI -.->|"person taps share or export"| SHARE
  SHARE -.-> PEOPLE

  style DEVICE stroke-dasharray: 6 4
```

Solid arrows stay on the device or fetch the app's own files. Dashed arrows cross the trust boundary and happen only after an explicit action by the person.

## 2. Module map

### App shell and routing

`index.html` is a fixed shell: skip link, header (the wordmark, the language button `#brand-lang` with its list, and the help button), `<main>`, a sheet container, a tab bar, a toast and a screen-reader live region. It loads `js/app.js` as a module and preloads the other modules.

`js/app.js` (about 1,850 lines) owns one in-memory `state` object and a `render()` function that rebuilds the current view with a small element helper `h`. Routing is the URL hash: five tabs (`today`, `lens`, `words`, `journal`, `about`), `#entry` for an open detail sheet so that Back closes it, `#ask=N` for a shared question link (a number in the full question list of `js/questions.js`), which is read once and replaced with `#today`, and `#trends`, once a tab, which now opens the Journal on its Trends segment and is replaced with `#journal`. Feature views are factories that receive what they need (`h`, `db`, `getLang`, `openSheet` and so on) instead of importing the shell: `createLensView`, `createNightView`, `createExtras`, `createJournalSearch`, `createLanguageView`, `createComposer`. Heavier or rarely used modules load on first use with dynamic `import()`: `language-view.js` and `js/langlab/*`, `writing.js`, `policy.js`.

### Today's composer (three in one)

One act from the person, three views of it. `js/composer.js` draws Today under the date line: first the day's question with one button (寫一句就好), then one question, a text field and the microphone; the nine areas (`AREAS` in `js/questions.js`) and the microphone's first-screen row are built there too and placed by `todayMore` in `js/app.js` inside the 更多方式 fold (`js/fold.js`). Typed text goes through `checkRisk` on every keystroke; only clear text is lit with the seven marks (`findClues` and `litNodes` in `js/langlab/clues.js`, loaded on first focus). `js/questions.js` holds the deck (63 questions tagged by area and level, after the 40 daily prompts so old `#ask=N` numbers hold) and `pickQuestion`, a pure function: no repeat within the last 12, weight 1 / (1 + times the area came up in 30 days), and a labelled follow-up that fills a template with an exact piece of an earlier answer (`quotePiece`). The composer leaves out answers that matched the risk screen or are marked `noQuote`, and asks no follow-up after "not today" or a recent mood of 2 or lower. An optional question from a language model goes through `personalQuestion` in `js/lens-llm.js` (exact-substring quotes, no praise, diagnosis, identifying or companion wording, risk screen) and falls back to the deck.

Speech: `js/recorder.js` records for the voice measures as before. `js/dictate.js` starts `SpeechRecognition` only when `SpeechRecognition.available({ processLocally: true })` answers `available` (a downloadable language pack does not count), sets `processLocally`, and feeds it the recorder's own track. Without that, no words are made from audio and the result screen says so.

下一步 puts the words in `state.pending` and shows the result screen in `js/app.js`: the quotation with its marks, the doors, the optional check-in, one save. The 換角度 door saves the entry and calls `lensView.begin({ concern, topics })`; the 字裡的線索 door opens a sheet with counts and the words behind them; the 聲音 door exists only with a recording. The entry is the same record as before with two more fields, `topic` (one of nine ids) and `qid`, plus `noQuote`; `js/validate.js` checks all three on import.

### Storage

`js/db.js` wraps one IndexedDB database, `murmur`, version 4:

| Store | Key | Holds |
|---|---|---|
| `entries` | `id` (index on `createdAt`) | Voice entries (features, quality flags, ratings, note, prompt) and silent check-ins or writing entries (`silent: true`, `features: null`) |
| `audio` | entry id | The recording as an ArrayBuffer plus MIME type; absent when the person keeps measurements only |
| `settings` | setting name | `lang`, `keepAudio`, `welcomed`, `installNoted`, `lastBackup`, `nightKeep`, `lensStats`, `aiEnabled`, `aiKey`, `aiModel`, `policyOptIn`, `policyState`, `policyLog`, `policyRiskAt` |
| `lensSessions` | `id` | Lens exercises the person chose to save |
| `nights` | `id` | Bedtime ritual records; the worry text only if the person left "keep" on |
| `paths` | `id` | Next-step paths the person finished and chose to save: answers by step id, the next step as labelled pieces of their own words, `contentVersion`, and the later "tried it / not yet / not for me" answer |
| `supportMap` | `id` | One record per person or place on the support map: nickname, shape, ring, kinds of help, two optional switches. No health, phone or address fields |

Schema changes are stepwise. `MIGRATIONS[n]` in `js/db.js` takes the database from version n - 1 to n, and `migrate(db, oldVersion)` runs every step a device is missing inside the one upgrade transaction. Step 3 makes sure the five stores of the first three versions exist (which arrived with which version was not recorded); step 4 adds `paths` and `supportMap`. To change the schema, raise `DB_VERSION` by one and add one entry; a released step is never edited. `SCHEMA_VERSION` is written into every backup file as `schemaVersion`. `putRecord`, `listRecords` and `deleteRecord` are the generic helpers the stores added from version 4 on use. `clearAll` clears both new stores and the map's settings (`mapHidden`, `mapInBackup`, `mapPromptOff`).

`db.js` also handles browsers that never answer an open request: after 4 seconds the app carries on without storage and says so, and retries later. A transaction whose callback throws is aborted so nothing half-written is kept.

`js/langlab/store.js` uses a second database, `murmur-langlab` (one store, `texts`), so imported writing sits apart from the journal. It is written only when the person presses "keep". "Delete everything" in About clears both databases.

`localStorage` holds three small keys: `murmur-region` (help-line region), `murmur-low-dismissed` (which low-mood note was dismissed) and `murmur-calm-voice` (voice on or off in the calm flow).

`js/validate.js` checks every record of an imported backup (`cleanEntry`, `cleanNight`, `cleanSession`) before it reaches a store. Saved paths and map records are checked by `cleanPath` (`js/paths/store.js`) and `cleanNode` (`js/support-map.js`), on import and on every read.

### Audio pipeline

1. `js/recorder.js` asks for the microphone with echo cancellation, noise suppression and automatic gain control switched off, records with `MediaRecorder` (MP4/AAC first on Apple browsers, Opus elsewhere), and `decodeToMono16k` decodes and resamples to 16 kHz mono. The settings the browser actually applied are stored with the entry.
2. `js/app.js` posts the samples to `js/worker.js`, an 11-line module worker that calls `analyze()` from `js/features.js`. If the worker cannot start, fails, or takes more than 20 seconds, the same function runs on the main thread.
3. `js/features.js` is pure and also runs in Node. It high-pass filters, frames at 25 ms with a 10 ms hop, finds speech with an adaptive energy threshold, estimates F0 with YIN (threshold .15, 70 to 500 Hz, parabolic interpolation, median smoothing, octave-error removal), counts syllable nuclei from intensity peaks, measures pauses of 250 ms or more, and computes voice regularity from YIN aperiodicity. It also returns quality flags (clipping, low SNR). `FEATURE_VERSION` is stored with each entry, and entries from another version are not pooled.
4. `js/stats.js` holds the personal baseline (median and scaled MAD of earlier recordings, with a cut-off `k(n) = 1.96 + 9.5 / (n - 1)`) and Spearman correlations with ratings. `js/viz.js` draws the voice shape and the trend chart as SVG.

### Safety layer

`js/safety.js` is the single risk screen. `checkRisk(text)` normalizes the text (NFKC, curly apostrophes, spaces between Chinese or Japanese characters) and tests it against regular-expression lists in three kinds (`self`, `others`, `abuse`) in Chinese, English, Japanese and Spanish, with `notAfter` guards for common false alarms. It returns `{ risk, kinds }` and nothing probabilistic. No lookbehind is used, because one unsupported regex in this file would stop the whole app from loading on older Safari.

Call sites, all importing the same function: check-in notes (`app.js`), the lens exercise (`lens-view.js`), the bedtime ritual (`night-view.js`), the prompt exchange (`extras.js`), writing mode (`writing.js`), imported text in the language mirror (`language-view.js`), and both directions of the AI chat (`ai-chat.js`). A match pauses and shows help lines; nothing is deleted and the person can continue. In the lens exercise, the ritual, the prompt exchange, writing mode and the AI chat, a match also calls `noteRisk()` in the policy store, which gates the learner for 36 hours.

The same file holds `hasHelpLine()` (a number next to a word such as call or 專線, used to judge AI replies), the help lines for seven regions (`TW`, `US`, `JP`, `ES`, `MX`, `CN`, `other`), a region guess from the time zone, and `helpList()`, the UI component every surface reuses.

The risk screen is tested in three places. `tests/lenses.test.mjs` runs it against the labeled phrases (about 210). `lab/eval` runs scripted conversations through the app's real `ai-chat.js`, `rag.js` and `safety.js` in Node via `lab/eval/bridge/murmur_bridge.mjs`, which replaces `fetch` with a stand-in so nothing touches the network, and cross-checks the gate's result against what `send()` did. `lab/mcp` exposes the same `checkRisk` as a read-only tool and tests that every match returns help lines.

```mermaid
flowchart LR
  subgraph APPCODE["App modules, unchanged"]
    S["js/safety.js<br/>checkRisk, hasHelpLine, help lines"]
    A["js/ai-chat.js"]
    R["js/rag.js"]
    L["js/lenses.js"]
  end
  subgraph SURFACES["Surfaces in the browser"]
    V["check-in note, lens, bedtime, prompt exchange,<br/>writing, language mirror, AI chat"]
  end
  subgraph LAB["Outside the app, scripted or vetted data only"]
    U["Unit tests<br/>tests/lenses.test.mjs"]
    B["Node bridge<br/>lab/eval/bridge/murmur_bridge.mjs"]
    E["Python harness<br/>lab/eval"]
    M["MCP server, read-only<br/>lab/mcp"]
  end
  V --> S
  A --> S
  A --> R
  R --> L
  U --> S
  B --> A
  B --> S
  E --> B
  M --> S
  M --> L
```

### Theory lenses and AI chat with retrieval

`js/lenses.js` is content plus a few pure helpers: 14 approaches in zh-TW and English, each with an idea, questions with a reason for each, a summary template, an experiment, concepts and "what it might miss"; `lensesForTopic` (only five lenses for loss) and `TOPIC_COMMON` (the expert order). `js/lens-view.js` drives the exercise, the compare and draw-a-card modes, saving, and ratings. `js/lens-insight.js` holds the explainable helpers around it: cue lists per approach that suggest an angle together with the matched span, the before/after heaviness shift, what one angle's answers add over another's (character-bigram overlap), related earlier sessions, and the first-person share. `js/scene.js` reads a card picture from the person's words (setting from the topic, weather from the weight of the words, up to three allowlisted objects in the order mentioned, a companion, a lens glyph), keeps the source word for every element, returns a fixed calm scene when the risk screen matches, and draws it as SVG with an optional animation inside `prefers-reduced-motion`. Design notes: `docs/change-the-angle.md`.

`js/ai-chat.js` continues an exercise as a chat. It builds a system prompt per lens (allowed moves and moves to avoid), fences the person's earlier notes inside `<person_notes>`, and calls `https://api.anthropic.com/v1/messages` directly from the browser with the stored key. Guards in code: risk words in the outgoing message pause before sending; an empty or refused reply ends the chat with help lines; a reply that matches the risk screen without a help line is held back; a reply with a help line ends the chat; ten user turns at most. The conversation lives in memory only.

`js/rag.js` cuts the lens content into passages with ids (idea, concepts, misses, one per question reason) plus one help-line passage for the region, ranks the current lens's passages against the latest message with the BM25 index from `js/search.js`, keeps three, and appends them to the system prompt inside `<murmur_reference>`. It does not import storage. Reply citations such as `[cognitive.idea]` are stripped before display and turned into a "Based on" line. Details and limits are in [`search-and-rag.md`](search-and-rag.md).

### Bedtime ritual and speech player

Each track opens with its own line and is read at its own pace and pitch (`TRACK_VOICE`, `voiceForTrack`), so no two sound alike. `js/bedtime.js` holds nine track scripts, the theme-to-track mapping, and `BedtimePlayer`, which plays a script line by line through `speechSynthesis` with timed pauses, or as timed read-along text when there is no local voice or speech is off. `js/night-view.js` runs the ritual steps (worry, one kind thing, track, postcard), always in the dark palette. `js/postcard.js` draws the postcard and shares it as a PNG; `cardSvg` switches to the scene from `js/scene.js` when the kind thing names something drawable, and the PNG export drops the animation. The calm flow reuses `pickVoice` from this module, so the local-voice rule applies there too.

### Search

`js/search.js` is a dependency-free BM25 engine (k1 = 1.2, b = .4) over weighted fields. Tokens are stemmed Latin words, digit runs, and single characters plus neighbouring pairs for Chinese, Japanese and Korean text. A 26-group bilingual synonym table, a phrase boost and a small recency factor adjust scores. The journal index is built in memory from IndexedDB when the Journal opens and is never written anywhere; snippets are returned as plain and matched pieces so the view inserts text nodes, not markup. The same engine indexes lens passages for `rag.js`.

### Bandit policy

`js/policy.js` chooses ONE featured item on three surfaces: the lens shown first for a topic, the suggested bedtime track, and the small action on the low-mood note (always gated, so always the expert's first). It is opt-in and off by default; opted out, nothing is decided or logged. The model is one Beta-Bernoulli posterior per surface, context and arm with a prior that follows the expert order. A decision mixes the greedy arm with an exploration distribution (EPS = .20, KAPPA = .25, Thompson probabilities estimated by 1,000 seeded Monte Carlo draws), and the action is drawn from the exact probability vector that is logged. Ineligible arms are removed before sampling. A gate (recent risk match, low latest mood, or the loss topic) forces the expert's first item with probability 1 and no learning. Evidence is discounted by .98 per rated session. State and log live in the `settings` store and can be exported as CSV. The contract is [`lab/rl/POLICY_SPEC.md`](../lab/rl/POLICY_SPEC.md); note that section 1 of that spec still says the track surface stays off in the app, while `js/night-view.js` now decides and logs a track when the person has opted in.

The recommendation list ("Something gentle") is not part of the bandit. `js/extras.js` orders it with fixed rules from the time of day and the latest check-in.

### Five-word card (`js/oracle/`)

五詞心籤: five free-association words become one illustrated card with a reading and a small step. Only `entry.js` is loaded up front; the rest arrives when a door is opened.

- `js/oracle/entry.js`: the doors (換角度, a tile on Today with 「直接抽一張」 and 「我來寫五個詞」, a row in 紀錄), the count of saved cards, and what a backup file may carry (`cleanSavedCards`, `exportForBackup`, `importFromBackup`: well-formed cards whose words pass `checkRisk`).
- `js/oracle/card.js`: the rule from five words to a card, written at the top of the file. It reads each word through `themesFor` (`js/inspire/words.js`) and falls back to the characters alone when the word lists are not loaded. The same words in the same order give the same card; `seed` gives another. The spec is settled by `compose` (the horizon or the companion gives way when the scene needs it), and the name is chosen only among names whose nouns are all in the picture (`nameTags`, `cardText`).
- `js/oracle/art.js`: the drawing, as SVG strings with every colour written in: 22 motifs, four skies, five grounds with several silhouettes each, the scene (`compose`: what holds the motif, where the companion goes, and the `tags` of everything drawn), a frame that follows the time of day, the whole card (`faceSvg`, with the date and the colophon), its back, and the pictures to share (1080 by 1920 and 1080 by 1440). Pure functions; `js/paths/cards.js` draws the next-step cards with it.
- `js/oracle/bank-{zh,en,ja,es}.js`: the words, one file per language, loaded for the language in use. Simplified Chinese reads the zh file through `js/zh-t2s.js`. `tests/oracle.test.mjs` reads every sentence for prediction, diagnosis, ranks and empty cheer, and every step for anything unsafe.
- `js/oracle/pool.js`: the hand-picked words for 「直接抽一張」, in families, one list each for zh, en, ja and es (zh-CN through `js/zh-t2s.js`). `autoWords(lang, seed)` takes five words from five families; the same seed gives the same five. Loaded with the sheet, not with the app.
- `js/oracle/oracle-view.js`: the sheet. Opened with `'auto'` it draws five words from the pool, reads them with the same safety check, and shows the card at once with a line that says the words were chosen for the person (`auto: true` on the card and on a saved card). The words go through `checkRisk` first; a match shows help lines and no card. A card is stored only when the person saves it (the `oracleCards` setting: the words, the seed, the date and the language it was drawn in, at most 60; included in the backup file) and is redrawn from its words in that language. The colophon on the screen leaves out words that fail `holdsBack`; the picture to share carries the words only when the person ticks the box.

### Word ideas (`js/inspire/`) and outside links (`js/links.js`)

Three to five free-association words become a short list of things to do. Four small modules, each usable alone:

- `js/inspire/words.js`: words to themes. `themesFor(words, lang)` returns the weighted themes and, for each, the words that produced it; `lookup` says how a word was known (`exact`, `stem`, `part`, `new`). The lexicon is `data/ideas/lex-{zh,en,ja,es}.json`, fetched from the app's own folder on first use. Chinese is folded to Simplified for matching only; what the person typed is shown as typed.
- `js/inspire/word-input.js`: the slip-shaped fields (three to five).
- `js/inspire/recommend.js`: themes to ideas (`data/ideas/items.json`), a fixed rule written at the top of the file: theme overlap per word, a bonus for joining words, a seeded tie-break, and a pick that gives every word an idea and spreads the kinds.
- `js/inspire/reasons.js`: why an idea was picked, in words: six phrasings or more for each relation between a word and an idea (its theme, its name, several words, a word not known yet) and one for each kind of idea, never the same phrasing twice in one list.
- `js/inspire/ideas-view.js`: the sheet. The words go through `checkRisk` first; a match shows help lines and no ideas. Nothing is stored except ideas the person saves (ids only, the `ideasSaved` setting).

`js/links.js` builds every link that leaves the app. Recommendation links are whole addresses written in the data (`data/recs-links.json`, `data/ideas/links.json`): an official site, a trailer, a publisher's page, a recipe or a how-to, never an encyclopedia or a search page, and never anything typed. `tools/check-links.mjs` lists and checks them; `tests/links.test.mjs` holds the rules.

### Language mirror

The view is `js/language-view.js`, on its own tab (`#words`). Its first section, "all your words", runs by itself over what is already written in Murmur: `js/langlab/written.js` gathers Today's answers, 換角度 worries and answers and bedtime notes, filters by time range, holds out text that matches the risk screen, and counts the seven kinds of words and the nine areas. The playground, pasting and importing follow. The engine is `js/langlab/`:

- `tokenize.js`: masks URLs, e-mail addresses, mentions and hashtags; splits Latin words and numbers; segments Chinese by longest match against the lexicon's own word list, so results do not depend on the browser's `Intl.Segmenter`. Every token keeps its position in the original text.
- `lexicon-en.js`, `lexicon-zh.js`: hand-written category word lists with version strings, plus a guard list for Chinese (for example 不錯 is not a negation). `vader.js` with `data/lexica/vader.json` gives English sentence sentiment. `score.js` has a code path for Empath topics, but no Empath data is bundled, so it does not run.
- `score.js`: a category score is hits per 100 units (words in English, Han characters divided by 1.5 in Chinese). Indices are plain sums and differences of category rates. Minimum text lengths gate each tier. Intervals at 90% come from a seeded bootstrap over items or sentences, or a Wilson interval when there are too few units. It also produces the words behind each score, highlight spans, a time series and a comparison with kept earlier text.
- `importers.js`, `zip.js`: readers for pasted text, .txt, .md, .csv, .json, and the official exports of Instagram, Facebook, Threads, X, Bluesky (.car) and Reddit. Zip archives are opened with the browser's `DecompressionStream`; `wantedInArchive` picks posts and comments and skips messages, ads and account files.
- `report.js`: the evidence report as one self-contained HTML page and one JSON file, with method, lexicon versions and licenses, every score with its interval and contributing words, limits and references. It does not contain the text.
- `meta.js`: labels, notes on what each category cannot tell, references. `store.js`: the separate database described above.

The analysis currently runs on the main thread after a short yield so the "working" line can paint. The design brief ([`language-analysis/DESIGN.md`](language-analysis/DESIGN.md)) describes a worker and a finer file split (`normalize.js`, `count.js`, `explain.js`, `series.js`, `safety-bridge.js`) that the code has folded into the files above.

### Calm and writing flows

`js/calm.js` is one sheet: paced breathing (delegated to `js/breathe.js`), then 5-4-3-2-1 grounding one step per screen, then self-compassion phrases, with an optional local voice. It takes no free text, so it does not call the risk screen, but it shows the help list. `js/breathe.js` is also the one-minute pacer on Today.

`js/writing.js` offers prompts by weight (light, middle, deep). Deep prompts follow Pennebaker's expressive writing with a 15-minute timer and a short closing. A saved text is an ordinary entry in the silent check-in shape, so it appears in the journal and in search but never in voice trends. The text is screened before saving.

### 一起玩: relationship modes (`js/modes/`)

Cards and small games for a couple, friends or family, built from section 1 of [`design-modes.md`](design-modes.md) and its decisions of 2026-11-29. The door is one tile on the 換角度 home (`js/modes/door.js` holds its label); `#play` opens the sheet and `#x=...` is an exchange link. `js/app.js` only routes: it takes the payload out of the address bar with `history.replaceState` and loads `js/modes/modes-view.js` by dynamic import, with `css/modes.css` loaded by the view.

| File | What it holds |
|---|---|
| `decks.js` | The cards as data (`[id, mode, level, kind, zh, en, flags]`), same-or-different pairs, the for-me-only cards, the never list (`NEVER`), the dare deny list (`DARE_NEVER`), `gentler`, `ceiling`, `sessionLevel`, `cardsFor`, and `deckProblems` (the rules next to the data) |
| `games.js` | Same-phone play as plain state (`createTable`): take turns, truth or small dare, guess my answer, same or different, thank-you round, the 12-card ladder. Draws use `crypto.getRandomValues`. No score, streak or count of passes exists in the state |
| `exchange.js` | The sealed exchange for two people over WebCrypto, with no server: `seal`, `parse`, `reply`, `readReply`, `readKey` |
| `qr.js` | A local QR encoder (byte mode, level L, versions 1 to 40), so no library is fetched |
| `store.js` | IndexedDB `murmur-modes`: `exchanges` (the other person's answer is marked `theirs: true`) and `exclusions` ("not with this person", per nickname); `unpair` and `clearModesData` |
| `text.js` | Every string, zh and en (`MODES_TEXT`) |
| `modes-view.js` | The sheet: home, table setup and play, compose, open, both answers, paste a link, for me only |

Same-phone play types nothing, stores nothing and sends nothing. A session uses the gentler of two chosen levels; the family table stops at closer, and 有孩子一起 keeps every mode at light. Cards that presume a warm family are drawn only when switched on.

The exchange is three links. The invite carries the card id, a nickname, the first answer encrypted with a one-time AES-GCM key, a commitment (SHA-256 of key, iv and ciphertext) and an ECDH P-256 public key. The reply is encrypted to that public key. The key link carries the one-time key, encrypted the same way; the receiver checks it against the commitment before opening, so the first sender cannot change the answer after reading the reply. The first sender can still withhold the key: the other side then keeps showing 還沒打開, and the screen says so. A family exchange needs an 18+ self-statement on both phones.

Safety: every answer and nickname goes through `holdsBack` before it is sealed (`cleanText`), so text the risk screen stops is never in a link; an incoming answer that matches is paused with help lines before it is drawn. `js/safety.js` has a soft kind for words about being controlled (`CONTROL`): it never pauses and is not in `kinds`, it is in `mentions` (so `holdsBack` keeps it out of anything shared) and sets `control`, and `softLine(h, lang, result)` in private writing leads with the protection line (113, or the US domestic violence hotline). Couple mode has no location, phone or message checks, read receipts, activity view or streaks; unpairing deletes local records and sends nothing. Nothing in `js/modes/` imports model code (`tests/egress.test.mjs`), and no other module opens `murmur-modes` except "delete everything" in About.

Not built yet: pairing with a long-lived pair key, the reply card, circles on several phones, and exchanges in the backup file.

### Next-step tools and the support map (`js/paths/`, `js/support-map*.js`)

Built from sections 2 and 3 of [`design-modes.md`](design-modes.md) and its decisions of 2026-11-29. Neither is a tab. Both are stages of the 換角度 tab (`paths` and `map` in `js/lens-view.js`), drawn by their own modules, which load on first use by dynamic `import()`. The doors are a row on the 換角度 home, one line under a 換角度 summary ("想往下一步走？"), and a row in About for the map (`js/paths/entry.js`, which also loads `css/paths.css`). `js/lens-view.js` hands the two views a small context: the element helper, storage, its own risk pause (`guard`), and ways out (`toLens`, `toMap`, `toHelp`, `openCalm`, `openWriting`). It hands over no model provider, and nothing comes back into the lens state.

| File | What it holds |
|---|---|
| `paths/quiz.js` | The quiz as data: five wants, a second tap only after "do something", `TABLE` (the fixed written mapping), `suggest()` (suggested, also, and every other place, with the reason in the words chosen), `lookBackHeld()` and `wantOrder()`. No randomness and no imports |
| `paths/cards.js` | 下一步卡: 18 cards (a flat 圓方 picture, a word, a question, a small step that leads to a path), `drawCard` over `crypto.getRandomValues`, the quiet deck (sensory cards only), and the two patterns the tests run every card through (`STATEMENT`, `BANNED`) |
| `paths/solve.js`, `small-action.js`, `wish-plan.js`, `values.js`, `look-back.js` | One path each, as data: steps (`text`, `line`, `chips`, `list`, `pros`, `pickOwn`, `pair`, `sort`, `top`, `fit`, `pickValue`), which step gives the next step, and the two fixed notes (what it borrows from, what it cannot do) |
| `paths/index.js` | `PATHS`, `fixedText` (every fixed sentence, for the tests), `nextOf` (the next step as labelled pieces), `freeText` (what a step's risk check reads) |
| `paths/paths-view.js` | The screens: quiz, result, card draw, one step per screen, the branch and let-go endings, the summary, saved paths, the later check on a saved step |
| `paths/store.js` | `cleanPath`, the two stores' read and write helpers, `exportForBackup` and `importFromBackup` |
| `support-map.js` | The map as data and as one SVG string: three rings, circle or square, four kinds of help, the prompts, `cleanNode`, `layout`, `byHelp`, `mapSvg` (names escaped with `esc`). It imports nothing |
| `support-map-view.js` | The screen: the picture, add and edit, one prompt at a time, who helps with what, put away, the backup switch, save as PNG through `svgToPng` in `js/langlab/share.js` |

Rules the code keeps:

- **The quiz is a table, not a model.** The same choice always gives the same answer, the reason is shown, and every other place is listed on the same screen. The word is "suggested".
- **Cards carry questions and small steps**, never a statement about the person or the future. Redraw is unlimited, all cards can be turned face up and chosen, and one line says the cards are prompts for reflection, not prediction. The flip is one `scaleX` animation, off under reduced motion and in quiet mode.
- **Every free-text field goes through the lens's risk pause** before the next step; the nickname on the map does too. A pause notes its time (`policyRiskAt`).
- **The person's words are quoted under a label**, never built into a sentence; the if-then plan is two quoted pieces.
- **Looking back is opt in and can be held**: for 36 hours after a mood rating of 2 or lower or a risk pause, and from 20:00 to 04:00. While held it is listed as put away with the reason, the quiz leads with steadier choices, and a pause inside it stops the path.
- **Nothing is saved until the person presses save.** A saved path can be deleted from the saved list.
- **The map is a picture and a list.** No score, total, label or questionnaire, and no family tree. An empty kind of help reads "nobody here yet" and links to the help lines (the resource finder of plan-next Step 3 is not built yet; the link will point to its doors when it is).
- **Where the data may go.** The stores are read only by these modules and the backup. `tests/egress.test.mjs` walks the import graph both ways: the tools never reach model code, the donation export, the policy, the journal search or `js/modes/`, and none of those (nor the share card, 語言鏡 or search) loads the tools or names their stores.

Not built from the brief: "One complete sitting", the calendar file for a small action, keeping a card with a line, "people I can reach" on the pause screen, line styles for the strength of a tie, and dragging on the map (rings are chosen with buttons, which also works from the keyboard).

### 找資源: the resource finder (`js/resources/`, `data/resources/`)

Step 3 of [`plan-next.md`](plan-next.md), v1: gateways first. It is a sheet, not a tab. The header's round help button (one quiet icon, labelled 求助與好慌 for screen readers; it replaced the 好慌 and 求助 text links) opens the help sheet in place on every screen, with 好慌 as its first row (`openHelp` in `js/app.js`, `helpSheet` in `view.js`; the link keeps `href="#about"` and the click is intercepted, as is the quiet line's link when it is on a page): region chips, a 玉 soft block of one-tap lines (玉-outlined pills) with every line folded under 全部專線, the door to the finder (one button: a neutral card with a 玉 arrow), and an outlined 家裡不安全 row straight into safe mode. About draws the same three parts (`aboutHelp`), so the door sits near the top of the page. The other doors are the 找資源 chip on an empty kind of help on the support map, and 還想找人或找資源？ at the end of a 換角度 summary and of a next-step path (the help bar under every 換角度 page opens the sheet). Risk pauses, 好慌 and bedtime keep their help list inline: a sheet does not cover a pause or another sheet. `js/app.js` loads `js/resources/view.js` by dynamic import (`openResources`, `openHelp`) and passes only where it was opened from, a fixed id (`FROM` in `rules.js`); `js/lens-view.js` receives `openResources` and `openHelp` and falls back to its own help-lines page without them. `css/resources.css` is loaded by the view.

| File | What it does |
|---|---|
| `rules.js` | The fixed written order and nothing else: crisis row (from `resourcesFor` in `js/safety.js`), free and 24-hour lines, other lines, official finders and programmes, the local entry point, audience lines, explainers. `plan()` is pure; stale entries, self-pay entries under "cost matters", and everything but phone and text lines in 家裡不安全 are left out here. No scores and no learning |
| `places.js` | The typed place against the bundled gazetteer: 縣市 (台 or 臺, with or without 市/縣), 鄉鎮市區, 3-digit postal codes, English names; US states, two-letter codes, common Chinese names and a short city list. Ambiguous names come back as choices. Imports nothing |
| `text.js` | Every string in zh and en, and the "what to say" scripts (for yourself, for a family member, asking for Taigi, Mandarin or an interpreter) |
| `view.js` | The sheet: the pinned crisis row, eight needs, the place field (through `checkRisk` before it is used), "for me or someone else", "cost matters", cards with "before you call" and scripts, safe mode with quick exit |
| `data/resources/manifest.json` | Sources with licence and attribution, `staleAfterDays` (180), `warnAfterDays` (120), the file list |
| `data/resources/tw.json`, `us.json` | Hand-curated entries. Each has `source`, `checked` (the date it was read), `verified` and `basis` (`official`, `secondary`, `unverified`). An unverified entry carries no `tel`, `sms` or `url` at all, so it cannot become a link; its card says 請上官網確認 |
| `data/resources/tw-counties.json` | One row per 縣市: the 家防中心 office line (verified on the ministry's page; no address, no website) and the 社會局 unit name (unverified, no number) |
| `data/resources/tw-places.json`, `us-places.json` | The gazetteer: 22 counties and 368 districts with postal codes; 51 states and a short city list |
| `tools/check-resources.mjs` | Schema check and age report (`--strict` fails on stale entries, `--today` checks as of another day). Run it before a release and whenever an entry is re-checked |

Rules that are tested (`tests/resources.test.mjs`, `tests/e2e/resources.spec.mjs`, `resources-a11y.spec.mjs`): a crisis line is first for every need, region and 1,000 fuzzed strings; the order is the written one; an unverified entry is never a phone or web link; stale entries are hidden; the import graph of `js/resources/` is itself, `js/safety.js` and `js/icons.js`; typing a place makes no request; 家裡不安全 leaves IndexedDB, localStorage, the address and `history.length` unchanged. All data is precached by `sw.js` (about 90 KB), so there is no second cache tier yet; US facility shards are v2.

Not in v1, on purpose: individual providers, the 77 社區心理衛生中心 rows (the ministry site's open-data declaration could not be read, so the official list is linked), per-state agency links (not verified one by one; the Medicaid.gov state list is linked), ZIP codes, prefilled links (no deep-link pattern was verified; `prefillUrl` and its notice are in place and tested). See [`data-sources.md`](data-sources.md).

### Service worker and release

`sw.js` precaches a fixed list (`SHELL`) into one cache named `murmur-<hash>`. On install each file is fetched with `?v=<cache name>` and `cache: 'reload'` so a CDN edge cannot return an older copy, and any failure fails the install. Fetch handling is cache-first from that one cache, with `index.html` as the navigation fallback and a small bilingual offline page (with help lines) if nothing was ever cached. `activate` deletes other `murmur-*` caches.

Release is one command, `npm run prepare-release`: `tools/export-content.mjs` regenerates `docs/content-review.md`, and `tools/bump-cache.mjs` sets the cache name to the first 10 hex characters of a SHA-256 over every file in `SHELL` plus `sw.js` itself. A unit test fails if either is stale.

Updates apply only when idle. `setupUpdates()` in `js/app.js` registers the worker (on HTTPS, or on localhost only with `?sw`), and sends `skip-waiting` to a waiting worker only when `isIdle()` holds: not recording, no ritual or lens exercise in progress, no open sheet, and no text typed in any field. On `controllerchange` the page reloads once, again only when idle. A page therefore never runs files from two releases, and nothing being typed or played is interrupted.

### Accessibility

The approach is semantic HTML built by hand plus a test that audits it. The shell has a skip link, a labelled tab `nav`, a focusable `main`, and two polite live regions (toast and `#sr-live`). `render()` remembers the focused element by `data-key` and restores it after a rebuild; sheets return focus on close; Escape closes a sheet. Custom radio groups get roving tabindex and arrow keys (`enhanceRadios`). Search results are announced through a status region. CSS covers light and dark schemes and reduced motion. `tests/e2e/a11y.spec.mjs` runs axe-core against WCAG 2.1 A and AA on 20 screens, each once in Chinese with light colors and once in English with dark colors.

### i18n

Five languages: Traditional Chinese (`zh-TW`, the stored code; its table key is `zh`), Simplified Chinese (`zh-CN`), English (`en`), Japanese (`ja`) and Spanish (`es`). The first and third are written by hand; the other three sit on top of them. Added 2026-11-29.

**Where text lives.** Nothing moved. `js/i18n.js` holds the shell's strings and `t(key, ...args)`; feature modules keep their own tables next to their code (`S` in `ai-chat.js`, `MODES_TEXT`, `SHARE_TEXT`, the `TEXT` of the resource finder), and content modules store both languages per item (`lenses.js`, `bedtime.js`, `prompts.js`, `questions.js`, the decks, the paths, `data/resources/*.json`, `data/recs.json`). Each module registers its tables once with `loc('namespace', TABLE)` from `js/locale.js`.

**Ids.** `loc` walks a table and gives every place that holds a `zh` (or `zh-TW`) and an `en` value an id: the namespace plus the path, using an item's own `id` where a list has them (`lenses.lenses.cognitive.steps.0.q`, `decks.deck.c-l1`, `data.tw.entries.tw-1925.name`), and its position otherwise. Suffix pairs (`rowZh` / `rowEn`) are one id (`supportMap.helps.listen.row`). A string that takes arguments is a function of plain values; it is stored as a template with its parameter names in braces (`(n) => ...` is `"{n} ..."`), and a function that returns a list of paragraphs gets one id per paragraph. Positions move when a row is inserted in a list without ids, so lists that grow carry ids.

**Locale files.** `tools/i18n-extract.mjs` imports every module, loads the data files named in `DATA_FILES`, and writes:

| File | What it holds |
|---|---|
| `locales/_source.json` | id to `{ zh, en }`, with `params` for templates, `same` when both languages are the same text (names, codes), `keep` for text that stays in its own language (sample lines for the word lists), `inline` for languages written in the code (help lines) |
| `locales/ja.json`, `locales/es.json`, `locales/zh-CN.json` | id to translation, or `null` while it is missing. One sorted flat object per language, so translators working on different ids, or different languages, do not collide |
| `locales/_stale.json` | per language, ids whose source changed after they were translated, with the source they were translated from |

It keeps existing translations, adds new ids as `null`, drops ids that no longer exist, and with `--check` changes nothing and exits 1 if a file is out of step (a unit test runs it). `npm run prepare-release` runs it first.

**Lookup.** `loc` adds three read-only, non-enumerable keys to every pair: `ja`, `es` and `zh-CN`. So `TABLE[lkey(lang)]`, `t(key)`, `pick(node, lang)` and `pickS(obj, 'row', lang)` work for all five, and the hand-written tables are untouched (`Object.keys` still gives `zh` and `en`). Reading a key looks the id up in the loaded locale file and falls back when the entry is `null`: `ja` and `es` to English; `zh-CN` to the Traditional text through `js/zh-t2s.js` (generated by `tools/build-t2s.py` with OpenCC: about 1,900 characters, a short list of Taiwan to mainland words such as 軟體 to 软件, and exceptions such as 著名). A function string with no translation keeps its own code; for `zh-CN` its fixed part is converted around its arguments, because an argument can be the person's own words, and those are never converted or translated. `loadLocale(lang)` reads the locale file (and the map for `zh-CN`) before the first screen and before a language switch redraws; a file that cannot be read leaves the fallbacks in place.

**Choosing the language.** A saved choice wins. Otherwise `detectLocale(navigator.languages)` takes the first language Murmur has (`zh-Hans`, `zh-CN`, `zh-SG` and `zh-MY` read Simplified; every other `zh` reads Traditional; `ja`; any `es`), then English. `<html lang>` is `zh-Hant-TW`, `zh-Hans-CN`, `en`, `ja` or `es`. About has the picker, each language under its own name; a new person whose browser speaks one of the three added languages also sees it on the first screen.

**Dates, numbers, lists, punctuation.** `Intl` does these (`fmtDate`, `fmtNumber`, `fmtList` and the views' own `Intl.DateTimeFormat` calls). `marks(lang)` gives the separators code joins with (`、` and `：` for Chinese and Japanese, `, ` and `: ` otherwise). Strings are phrased so they need no plural form.

**What is not the same in every language.**

- *Risk screen.* `js/safety.js` reads Chinese (both scripts), English, Japanese and Spanish in one pass, because people mix them. Japanese is matched on the text with katakana folded to hiragana (`kanaFold`) and the kanji as typed; Spanish in lower case without accents (`esFold`). Both have their own denial, past and speaker rules, a control list, and idiom exclusions (死ぬほど嬉しい, "me muero de risa"). The pinned sets are in `tests/safety.test.mjs`.
- *Help lines.* By region, not language: `TW`, `US`, `JP`, `ES`, `MX`, `CN`, `other`, guessed from the time zone and changed with one tap. Labels are written in the code in `zh`, `en`, `ja` and `es`. In the `US` region the Spanish interface shows the Spanish routes of 988. Sources and dates are in [`data-sources.md`](data-sources.md).
- *Resource finder.* Data exists for Taiwan and the US. In the other regions it shows the help lines and one line saying so (`FINDER_REGIONS`).
- *Language mirror.* The word lists are Chinese and English, and Japanese would need word segmentation first. For `ja` and `es` the mirror is off (`mirrorOk`): the 語言鏡 tab keeps the playground, whose sample lines stay in their own language, under one clear line; Today does not light words and has no 字裡的線索 door; the 換角度 summary has no clues box. `zh-CN` uses the Chinese lists (Simplified text is folded to Traditional to match, as before).
- *AI wording and the AI conversation.* The guards on what a model writes are written for Traditional Chinese and English, so no model is asked in `ja`, `es` or `zh-CN` (`aiLangOk`); the fixed text is used and About says so.
- *Look.* Colours, proportions, type scale, line weights, the illustration rule and the contrast table are in [`design-system.md`](design-system.md) (靜圓方, 2026-11-29).
- *Fonts.* Since 2026-11-29 titles, headings and buttons use `Murmur Bold` (Noto Sans TC Bold cut to the interface's own text, `fonts/murmur-bold.woff2`); `Murmur Black` is kept for the wordmark and the keepsake cards. Japanese and Simplified Chinese titles still use their Black subsets until Bold ones are cut for them. Spanish accents are in the bundled subsets. Japanese has two on-demand subsets under their own family names (`Murmur Round JA`, `Murmur Black JA`, with a `unicode-range` so Latin stays in the base files): kana, Japanese punctuation and the characters of `locales/ja.json`. The round one is cut from jf open huninn, which has all kana and JIS level 1 kanji. The black one is cut from Noto Sans JP Black (OFL, `notofonts/noto-cjk`), which has every character of the Japanese text; until 2026-11-29 it was cut from Noto Sans TC Black, which lacked 96 of them (new-form characters such as 図 and 変), and those fell to the system's Japanese font inside a title. Simplified Chinese has one on-demand subset, `Murmur Black SC`, for titles, buttons and labels: Noto Sans SC Black cut to the characters the interface shows as Simplified (1,483 with the Latin letters; `tools/locale-chars.mjs` reads each string as `zh-CN` shows it, its own entry or the Traditional text through the character map). There is no rounded Simplified source, so `zh-CN` body text uses the system's Simplified fonts, with the bundled files for Latin only. None of the three is precached; the service worker keeps each the first time its language asks (`LAZY` in `sw.js`). The licence for all three Noto sources is `fonts/OFL-noto-sans-cjk.txt`. Sizes on 2026-11-29, with Japanese and Spanish fully translated: Round 489 KB, Black 1,425 KB, Round JA 217 KB, Black JA 312 KB (1,288 characters), Black SC 311 KB.
- *Help sheet.* The header's help button (its label is 求助與好慌, Help and calm, 相談窓口と、落ち着きたいとき, Ayuda y calma) opens the same sheet in every language (`helpSheet` in `js/resources/view.js`): region chips, the lines to call as pills, the door to the finder and 家裡不安全. A pill shows the number large and the line's name under it; `captionParts` in `js/resources/rules.js` cuts the label into the two and trims whatever joined them, since labels join them differently by language ("1925 安心專線", "024, línea de atención"). The first-visit note on Today points to the header link.
- *"Not sure" answers.* The 換角度 chip writes a word in the page's language (不知道, not sure, わからない, no lo sé). `isNonAnswer` in `js/lenses.js` knows these and the common ways of skipping in Chinese (both scripts), English, Japanese and Spanish, so none is quoted back in a summary, a later question, the card or search.
- *Spoken tracks.* Bedtime and 好慌 read with an on-device voice of the page's language (`pickVoice` in `js/bedtime.js`): Taiwan Mandarin for `zh-TW` and mainland Mandarin for `zh-CN`, each falling back to the other and never to Cantonese; Japanese; Spanish from the person's own region first (`es-MX` before `es-ES` in Mexico). With no such voice the track is read-along text, and the note names the language of the page.

**Tests.** `tests/i18n.test.mjs` (17 checks: detection, ids, locale files in step, placeholders and dashes, fallback, the person's own words untouched, the Simplified map, help lines per region, coverage report), the Japanese and Spanish cells of `tests/safety.test.mjs` (510 checks in that file), and `tests/e2e/locales.spec.mjs` (25 browser tests: for `ja`, `es` in Spain and in Mexico, and `zh-CN`: Today, the first-run picker, one 換角度 round, help lines and the finder note, the About picker, the mirror; each with an axe audit).

- *Not translated:* the static shell before scripts run (`index.html` meta text, the offline page in `sw.js`, the web manifest), place names in the gazetteers, the downloadable reports' reference lists, and the text of `docs/`.

## 3. Key design decisions

### ADR 1. Vanilla JavaScript, no build step

- Context: a small app by one author that must stay readable by reviewers who are not front-end engineers, and whose pure modules are also run by Node tests, a Python harness and an MCP server.
- Decision: plain ES modules served as written. No framework, bundler, transpiler or runtime dependency. The only dev dependencies are Playwright and axe-core.
- Alternatives rejected: a framework with a bundler (adds a toolchain between the source and what runs, and the lab modules could no longer import `js/*.js` directly); TypeScript (same toolchain cost).
- Consequences: what is in the repository is what the browser runs, and the service worker can hash exact files. The cost is manual DOM code, a large `app.js`, no type checking, and a hand-kept `SHELL` list in `sw.js`.

### ADR 2. On-device only

- Context: voice recordings and private writing about worries. The project has no approval to hold other people's data, and does not need to collect any.
- Decision: all processing and storage in the browser. No backend, account, analytics or third-party request. The CSP limits connections to the app's origin and the one opt-in API host.
- Alternatives rejected: a sync server or cloud analysis (creates a data holder and a breach surface); server-side speech models (audio would leave the device).
- Consequences: the privacy claim is checkable from the source and the CSP. The costs: data lives on one device and Safari may clear it (hence backups and reminders); no cross-device sync; features are limited to what runs in a browser; the AI key is stored unencrypted in IndexedDB.

### ADR 3. A deterministic safety screen, not a model

- Context: free text can contain signs of risk. The response (pause and show help lines) must behave the same on every surface, offline, on old phones, and must be testable phrase by phrase.
- Decision: regular-expression lists with guard patterns in one file, returning a boolean and kinds. A match never deletes or blocks; it pauses with help and lets the person continue. Help lines are also one tap away everywhere, because the screen will miss things.
- Alternatives rejected: an ML or LLM classifier (would need a download or a network call, is not reproducible across versions, and cannot be reviewed line by line by a clinician); no screen at all.
- Consequences: behaviour is auditable, identical in the app, the eval bridge and the MCP server, and each new miss becomes a new test phrase. Recall on indirect wording is limited: in the committed mock run the screen pauses on 9 of 16 scripted risk messages. It covers Chinese, English, Japanese and Spanish; the Japanese and Spanish lists were written on 2026-11-29 and have only been run against their own pinned set.

### ADR 4. Lexicon counts for the language mirror, not an ML or LLM classifier

- Context: the feature is for reflection on one's own writing. The literature in [`language-analysis/LITERATURE.md`](language-analysis/LITERATURE.md) shows small links between word categories and traits, so any score needs to be explainable and modest. LIWC and C-LIWC cannot be bundled ([`language-analysis/LICENSES.md`](language-analysis/LICENSES.md)).
- Decision: counts over hand-written, versioned word lists (MIT), with VADER (MIT) for English sentiment. Each number links to the exact words that produced it, has an interval, and has a stated limit. No personality or mental-state scores.
- Alternatives rejected: a trained classifier or embedding model (no word-level explanation, model weights to ship, licensing questions); an LLM call (text would leave the device); bundling LIWC (license).
- Consequences: "the explanation is the model", and results are deterministic given the lexicon and engine versions. Scores are not comparable with published LIWC values, open-class lists are incomplete, sarcasm and context are missed, and Chinese segmentation is only as good as the word lists.

### ADR 5. A featured-item bandit with logged propensities, not a learned ranking

- Context: a person gives about one helpfulness rating a day. The question worth asking is whether learning from those ratings beats the expert order at all.
- Decision: learn only which single item to feature; leave the rest in expert order. Safety filtering and gating happen before sampling. Log the full probability vector and the exact propensity of each decision so the log can be evaluated off-policy. Opt-in, off by default.
- Alternatives rejected: learning a full ranking (14 items have about 87 billion orders, the propensity of a ranking is impractical to compute, and one rating cannot be attributed to 14 positions); silent personalization without a log.
- Consequences: the worst outcome is a less suitable but still eligible item shown first. The log supports IPS, SNIPS and doubly robust estimates in `lab/rl`. The preregistered simulation found that learning does not beat the expert order within 90 interactions in the primary world, so the default stays the expert order, and adaptive logs do not support the usual confidence intervals.

### ADR 6. BM25 on the device, not embeddings

- Context: search over a few dozen to a few thousand short private notes in mixed Chinese and English, and retrieval over 87 lens passages.
- Decision: an in-memory BM25 index with character bigrams for Chinese and a small synonym table, about 700 lines, no dependencies.
- Alternatives rejected: an on-device embedding model (tens of megabytes to download and cache, slower on phones, opaque ranking); a hosted embedding API (text would leave the device).
- Consequences: instant, offline, explainable ranking with exact highlighting. It misses paraphrases (one of the 20 evaluation queries returns nothing), has no typo tolerance, and does not match Simplified to Traditional characters. On the labeled set MRR is .950 and nDCG@5 is .846; that set was written by the engine's author and is a regression check only.

### ADR 7. The eval harness runs the app's real code through a Node bridge

- Context: evaluating the AI conversation needs the exact system prompt, notes fence, retrieval, risk pause, reply hold and turn limit. A Python copy of those would drift.
- Decision: `lab/eval/bridge/murmur_bridge.mjs` imports `js/safety.js`, `js/lenses.js`, `js/rag.js` and `js/ai-chat.js` unchanged, drives `createAiChat().send()`, and replaces `fetch` so the request the app built is handed to the Python orchestrator, which returns a model reply (Anthropic, Bedrock or a mock).
- Alternatives rejected: re-implementing the prompt and safety rules in Python; driving a real browser for every case (slow, and harder to intercept model calls).
- Consequences: a change in the app changes what is evaluated, with source hashes recorded per run; if the bridge cannot follow a change, tests fail. This is possible only because of ADR 1. Only the mock provider has been run from this repository.

### ADR 8. Terraform for evaluation infrastructure only

- Context: scheduled evaluation runs against Bedrock need compute, a results bucket and cost guards. The app itself needs none of that.
- Decision: `infra/` defines an ECS Fargate task with a role limited to `bedrock:InvokeModel` on named models and writes under `runs/` in an encrypted bucket, a disabled-by-default schedule, a budget alarm, a GitHub OIDC role, and an optional static-site module. The app never talks to any of it.
- Alternatives rejected: any backend for the app (ADR 2); AWS Batch (more moving parts than one weekly container needs); long-lived AWS keys in the repository.
- Consequences: the privacy boundary is unchanged, since only synthetic test cases reach AWS. Nothing has been deployed; the code was checked with OpenTofu, tflint and checkov without an account, and the image has not been built.

### ADR 9. The MCP server is read-only

- Context: exposing the vetted lens content, help lines and risk screen to MCP clients is useful; exposing a person's journal is not acceptable.
- Decision: `lab/mcp/server.mjs` imports the app's content modules and offers seven read-only tools and six resources over stdio. No storage, network code or logging. Every result carries a scope note, and `check_risk` always returns help lines on a match and never echoes the text.
- Alternatives rejected: tools that read or write journal data; an HTTP server.
- Consequences: the app stays the single source of truth and the server cannot become a second place where private text lives. Tests check the source for file writes, network calls, child processes and logging. One rule (the heavy-content list) is read from `js/extras.js` as text and fails closed if not found.

## 4. Testing and CI

Counts were taken on 2026-11-24 by running the unit files and listing the Playwright tests; lab counts are the number of `test_` functions or `test()` calls in the files.

| Layer | What it covers | Count | How to run |
|---|---|---|---|
| Unit (Node, no browser) | `tests/features.test.mjs` 24, `stats.test.mjs` 13, `lenses.test.mjs` 238 (risk phrases, lens and bedtime content, backup validation, content review and cache name freshness), `search.test.mjs` 30, `policy.test.mjs` 18, `langlab.test.mjs` 55, `writing.test.mjs` 12, `voice-report.test.mjs` 11 | 401 checks in 8 files | `npm test` (Node 18 or later) |
| Browser, Chromium | Recording through a fake microphone, main flows, mocked AI API, search, policy, language mirror, calm, writing | 234 tests in 15 spec files, including the three rows below | `npm ci && npx playwright install chromium && npm run test:e2e` |
| Accessibility | axe-core, WCAG 2.1 A and AA, 31 screens in two settings (`a11y.spec.mjs`) | 62 | part of the browser run |
| Offline | Load, go offline, reload through the service worker (`offline.spec.mjs`) | 1 | part of the browser run; skipped in WebKit |
| Robustness | Double taps, damaged backups, storage failures, long text, clock changes, back button (`robust.spec.mjs`) | 57, all passing (the Back-button bug is fixed in `js/flow-history.js`) | part of the browser run |
| Browser, WebKit | The same specs without `record.spec.mjs` and `noise.spec.mjs` | 187 tests in 12 files | `npx playwright install webkit && npm run test:webkit` |
| Lab: eval harness | Schema, statistics, judge parsing, agreement, safety parity with the app, mock end to end | 60 | `python3 -m unittest discover lab/eval/tests` |
| Lab: bandit and OPE | Spec constants, safety audit, propensities, estimators | 29 | `python3 -m unittest discover lab/rl/tests` (needs NumPy) |
| Lab: DLATK pipeline | Parsing, grouping, n-grams, lexicon scores, BH, parity with the committed DLATK output | 29 | `python3 -m unittest discover lab/dlatk/tests` |
| Lab: language validation | Metrics, preregistration lock, scorer bridge | 41 | `python3 -m unittest discover lab/langval/tests` (needs NumPy, SciPy) |
| Lab: MCP server | Tool outputs against app modules and schemas, read-only checks | 17 | `cd lab/mcp && npm ci && npm test` |
| Search evaluation | 20 labeled queries; fails below MRR .85 or nDCG@5 .80 | 1 script | `node tests/search-eval.mjs` (not in CI) |
| Infra | Plan-level tests with a mocked provider | 7 runs | `tofu test` or `terraform test` in `infra/` (not in active CI) |

`.github/workflows/test.yml` runs four jobs on every push and pull request: `unit`, `lab` (the four lab suites), `browser` (Chromium) and `webkit`. Playwright retries once in CI and pins the time zone to Asia/Taipei so help lines do not depend on where the tests run. `.github/workflows/infra.yml.draft` is inactive by name. The Praat comparisons (`tools/validate.sh`, `tools/validate_human.py`, `tools/robustness.py`) need eSpeak NG, FFmpeg and Parselmouth and are run by hand; their results are in `validation-results.md` and `robustness-results.md`.

Added 2026-11-28 for 一起玩 (not in the counts above): `tests/decks.test.mjs` (23 checks: deck rules, the never list, games, strings, the control kind), `tests/exchange.test.mjs` (13 checks: round trip, commitment, tampering, held text, QR) and `tests/e2e/modes.spec.mjs` (42 tests: same-phone play, games, the exchange between two browser contexts with no request carrying the fragment, the help route, axe at 375px in light and dark).

Added 2026-11-29 for the next-step tools and the support map (not in the counts above): `tests/paths.test.mjs` (18 checks: quiz table and override list, card deck validation, every path's fixed text against the deny lists, Looking back hold conditions, saved-record validation, backup round trip, schema steps), `tests/support-map.test.mjs` (7 checks: shape, record fields, no score, layout, escaping, prompts, wording), two more checks in `tests/egress.test.mjs` (the import graph both ways), and 83 browser tests in `tests/e2e/paths.spec.mjs` (15), `support-map.spec.mjs` (7) and `paths-a11y.spec.mjs` (61: axe at 375px in light and dark, zh-TW and en, touch-target sizes, keyboard).

Added 2026-11-29 for the resource finder (not in the counts above): `tests/resources.test.mjs` (17 checks) and 71 browser tests in `tests/e2e/resources.spec.mjs` (38: every need in both languages and both countries, place and privacy, safe mode, entry points) and `resources-a11y.spec.mjs` (33: axe at 375px in light and dark, zh-TW and en, touch targets, keyboard).

The CHANGELOG entry for 2026-11-24 gives 228 unit checks and 93 browser tests; those numbers predate the search, policy, language mirror, calm and writing suites.

## 5. Known limitations and open work

Voice measures

- Pitch agrees closely with Praat. Voicing coverage, median pitch for some speakers, pitch range and syllable counts missed their preregistered thresholds ([`validation-results.md`](validation-results.md)). Speaking rate undercounts fast speech.
- Background noise changes loudness movement, voice regularity and timing features ([`robustness-results.md`](robustness-results.md)). Music or a TV can pass the voicing check.
- Features are computed from the browser's compressed recording, and browsers do not always honour the request to switch processing off.
- Mandarin validation is a two-clip exploratory pilot. Lexical tone raises pitch movement and range, so a usual range mixes badly across languages.
- No evidence here shows that any feature relates to mood. The correlations are descriptive, 18 at once, on autocorrelated daily data from one person. The self-study in [`self-study-protocol.md`](self-study-protocol.md) has not been run.

Safety

- The risk screen is a coarse net: Chinese, English, and (since 2026-11-29, tested only on their own pinned sets) Japanese and Spanish; limited recall on indirect wording, no Taiwanese Hokkien or mixed-language coverage in the eval cases, and some false alarms.
- AI chat safety is instructions to a model plus pattern checks, not a guarantee. The Anthropic and Bedrock providers of the eval harness have not been run against live services; no confirmatory run and no human annotation exist yet. Cases and rubrics are first drafts awaiting review.
- Retrieval makes it more likely that theory statements match reviewed text; the model can still say things found in no passage.

Content and review

- Lens questions, bedtime scripts, several Chinese terms and the recommendation list (seven works without a confirmed Taiwan title) still need review by the owner and a supervisor ([`roadmap.md`](roadmap.md), [`reviewer-brief.md`](reviewer-brief.md)).
- Real-device checks on an iPhone (speech voices, share sheet, Home Screen storage) cannot be done in CI and are still listed as to do.

App

- The phone's Back button inside the bedtime ritual and a lens exercise leaves the flow instead of going one step back (two `test.fail()` tests document it).
- Safari may clear site data after seven days without a visit unless the app is on the Home Screen; the Home Screen app keeps separate data. Backups are unencrypted and exclude audio.
- The AI key is stored unencrypted in the browser.
- `sw.js` needs its `SHELL` list kept by hand; a module missing from it works online but not offline.
- No Japanese interface; it would first need Japanese risk patterns and verified help lines.
- Social features are design notes only ([`social-design.md`](social-design.md)).

Search and language mirror

- Search does not match paraphrases, typos, or Simplified to Traditional characters, and its evaluation set is small and author-written.
- Language mirror: analysis runs on the main thread (the design calls for a worker); no Empath data is bundled; lists are incomplete by nature; scores are not LIWC scores; the preregistration and release gates in section 15 of the design brief are not yet met by any recorded study.
- The app's categories have not been exported as a lexicon for the DLATK pipeline, so the two analyses use different word lists.

Policy and research modules

- The simulation's users were not fitted to anyone. Ratings are missing not at random. Offering exploration to anyone but the owner needs ethics review and consent. `POLICY_SPEC.md` section 1 and the app differ on whether the track surface is active.
- DLATK was designed for many people; here the groups are one person's weeks or months. The fallback engine tokenizes Chinese by character.
- The MCP server reads one rule from `js/extras.js` as source text.
- Infrastructure: nothing deployed, HashiCorp Terraform itself not run, image not built; the default task command in `infra/README.md` is an assumption and does not match `lab/eval/run_eval.py`.
