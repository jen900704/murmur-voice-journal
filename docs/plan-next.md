# Next plan (revised 2026-11-28 after a 12-seat expert panel)

Twelve reviewers read the code, docs and screenshots, each from one seat:
- UX research, visual design, motion
- Clinical counseling, care navigation (social work)
- Computational linguistics, speech science
- Trust and safety, privacy and law
- ML and recommender systems, frontend and accessibility
- Hiring and PhD admissions

Their full notes are summarised below. An earlier three-advisor round set the social rules, which still stand.

The panel agreed on one thing above all: Murmur's strongest asset is that it measures itself honestly. The next work should make every claim true, make the safety net catch what it should, and turn the existing measures into results, before adding social surfaces.

## 2026-12-11: hierarchy pass after a first-time user's feedback

The feedback: the look is liked; the first screen has many buttons and much text, so it was unclear where to start; a person who does not journal may not start at all; result pages and some questions show more than needed.

Done:

1. **Today's first screen** is the day's question, 「寫一句就好」 and 「直接抽一張」, with every other way in under 更多方式 (remembered open for a person who uses it).
2. **A start for people who do not journal**: one tap for a drawn card, or one sentence.
3. **Results** (換角度 summary, five-word card, three-word ideas, 語言鏡, bedtime card, the screen after a written line) keep one focal thing, one primary and one secondary action, and fold the rest.
4. `tests/e2e/hierarchy.spec.mjs` counts what can be tapped on the first screen and checks the folds with the keyboard.

Remaining, with reasons:

- **Ask the same person, and two more, to try it again.** One person's feedback set this pass; whether 「寫一句就好」 is read as the start, and whether anyone looks for the nine areas or the microphone and cannot find them, needs watching, not guessing.
- **The receipt of five words above a drawn card** still sits between the title and the card. Moving it under the card would change the reveal, which the owner approved as it is.
- **換角度's question steps** already fold 為什麼這樣問; the worry, topics and heaviness screens were left as they are, since each is one short step.
- **語言鏡's groups** are many folds in a row. A shorter first view (the three clearest observations, then everything else) would need a decision about which numbers lead.

## 2026-12-08: links, tracks that differ, sample postcards, three words

The owner reported three things and asked for the same kind of fix across the app. Ranked by what a first-time user gains.

Done in this round:

1. **Bedtime tracks sounded alike (a real fault).** Every track opened with the same seven lines, about a minute of identical words, in one voice at one rate and pitch. Each track now opens with its own line, has its own pace, pitch and length of silence (rate 0.8 to 0.95, pitch 0.9 to 1.08), and on a device with several good voices three tracks in a row use three voices. A voice the person chose is kept. Tests: `tests/bedtime.test.mjs` and `tests/e2e/dec08.spec.mjs`.
2. **Recommendations with nowhere to go.** The 42 gentle works link to an official site, a trailer or a publisher's page (2026-12-11; Wikipedia links were removed). The line after a finished exercise that names counselling centres has a link to the finder under it. The finished bedtime card links to the Nights list where the postcard is kept. The textbook reference in 換角度 links to its author. Every outside link goes through `js/links.js` (new tab, `noopener noreferrer`, a name that says where it goes, one small mark); `tools/check-links.mjs` lists and checks them.
3. **Three words, one small idea** (`js/inspire/`). Three to five free-association words give six things to do or enjoy, each with the word it came from, a look-up link where there is something to look up, "more ideas" and a small saved list. 524 ideas, 42 themes, a word list of about 16,700 words in four languages. The parts are separate so another feature can use them: `words.js` (`themesFor`), `word-input.js`, `recommend.js`.
4. **Sample postcards** on the postcard step: three cards drawn by the real renderers, with tabs, one entrance and no timer.
5. **Choices that silently gave the same result.** A kind thing written in Spanish or Japanese always drew the same plain night card, because the scene reader only knew Chinese and English words. It now knows the everyday Spanish and Japanese ones.

6. **Five words, one card 「五詞心籤」** (`js/oracle/`, 2026-12-09). Five free-association words draw one illustrated 5:7 card with a short reading and one small step, like a paper slip, without telling a fortune. Word 1 sets the time of day, word 2 the ground, word 3 the motif, word 4 a companion (or a tiny Mumu), word 5 the frame and the number. 22 motifs, 4 skies, 5 grounds, 4 frames; a bank of 64 names, 64 lines, 64 readings and 80 steps in each of zh-TW, en, ja and es (zh-CN through the character map), every sentence read by `tests/oracle.test.mjs` for prediction, diagnosis and empty cheer. Saving keeps the words on the device (`oracleCards`); the picture to share never carries them. Doors: 換角度 (beside the three-word ideas), a tile on Today (draw one without typing, or write five words; since 2026-12-09), and a row in 紀錄 once a card is saved. The next-step cards (下一步卡) are drawn by the same art system, so the app has one card style.
7. **The Medicaid address** now points at the page's current address and was read again on 2026-12-09.

Remaining, with reasons:

- **Five-word card, not done:** saved cards are not part of the backup file (they are a setting, like the saved ideas); a card saved in one language is shown in the language the app is in now; the Japanese and Simplified title fonts carry the card names, but a few Japanese kanji of the readings fall back to the system face in Murmur Round JA (5 are not in the source font).
- **Two addresses in the help and resource data did not answer the link check** (2026-12-09): two Taiwanese ministry pages did not answer a runner abroad. They are listed in `docs/data-sources.md`; the entries need a person to open them from Taiwan and re-read the source before anything is changed.
- **Chinese bookshop pages.** 博客來 refuses scripts, so eight Chinese book pages could not be checked by the `links` workflow and were left out; those books open the publisher's or author's page instead.
- **語言鏡 before there is data.** A short worked example (one sample sentence with its butter highlights filling in) would make the empty state plain. Not done: the empty state was redrawn in round 5 and is frozen, so it needs the owner's word first.
- **一起玩 modes.** A two-card preview of each mode on its door. Not done in this round: three new visual pieces was the limit set for it.
- **A voice preview on the track list** ("hear two lines") so a track can be sampled without starting it. Worth doing next; it needs its own stop control and a check on iOS.
- **Audit of every picker for silent sameness.** Checked by reading the code: bedtime tracks, the voice menu, postcard scenes, the gentle list's filters, region pills in the help list. Not yet walked through one by one in a browser: deck levels in 一起玩, quiz results and paths.
- **Ideas: a way to say "not for me"** so an idea stops coming back, kept on the device. Left out so that nothing is learned from what a person picks until that is designed with the same care as the suggested-track setting.

## Step 0: make it true and safe (now)

- **Privacy claims literally true.** Today's AI question sends recent voice-entry notes to Anthropic when a key is on, while the consent text says voice entries are never sent. Fix the code and the wording:
  - one egress table in PRIVACY.md;
  - the switch renamed to say text goes to Anthropic for AI features;
  - absolute lines softened in PRIVACY.md, og:description and the manifest;
  - a test that fails when a new model caller has no PRIVACY.md row.
- **Safety recall.** A probe found about 60 of 86 risk lines missed (燒碳, 我活夠了, "I took 30 pills", "he said he will kill me", 自.殺, zero-width, k1ll). Fixes:
  - normalisation: punctuation and zero-width characters between CJK, a leet map, and zh-s2t;
  - added patterns;
  - a pinned bilingual tests/safety.test.mjs, with supportive, negated and idiom lines as must-pass.
- **LLM output guard independent of the gate.** Deny medication, alcohol, fasting, confronting a named person, and leaving or staying in tryThis and perspective. Add a risk instruction to the lens-llm prompts. quotesAreTheirs must handle 『』 and single quotes.
- **Help lines by kind.** An abuse match shows 113 or the DV line first. Add text routes for people who cannot speak aloud.
- **Pause with two choices.** "This is about me, now" or "it meant something else". The second stores the false positive locally as labelled data.
- **Brand surface.**
  - New 圓方 og image and fresh docs screenshots.
  - README cut to about 600 words: one line, GIF, three results with their failures, links.
  - A "How this was built" section: her decisions versus what AI agents wrote.

## Step 1: the Today loop (in progress)

- The composer is the onboarding.
  - Retire the welcome card and the Today tool row.
  - 好慌 moves next to 求助專線.
  - One name per feature (the door is 語言鏡).
- The door into 換角度 skips what is already known.
- Voice-only path: on phones without on-device recognition, lead with the voice door plus one inline line that unlocks the other doors. Tag spoken text.
- 應該: epistemic readings (應該會, 應該已經) are not the "should" mark. Fix the 自己 caption mismatch.
- Quote-back:
  - Whole short answers only, from light items with written follow-ups.
  - Two lines: 「你寫過：…」, then one open question. Never "did you do it".
  - Unknown mood counts as neutral, and the weight condition applies as well as the word list.
  - Deck items tagged for presupposition (positive, warm family); low days draw from neutral sensory items.
- Motion system first:
  - Tokens and js/motion.js.
  - Quiet mode on heavy entries: no confetti, no hop, Mumu settles.
  - Remove the -3deg card tilt; scaleX instead of width.
  - Reduced-motion test: getAnimations() returns nothing.
- Visual discipline:
  - One owned colour per feature (玉 Today, 粉 換角度, 黃 語言鏡, navy bedtime), with paper and ink below the hero.
  - Fewer scene props.
  - The nine-grid as one 3 by 3 poster of colour fields.

## Step 1.5: watch five people use it

Two rounds of five classmates, five tasks, SEQ after each and SUS at the end. Fix anything failed by two of five. Optional on-device "我的足跡" poster gives funnel numbers with no analytics.

## Step 2: clinical content

- SFBT's 0 to 10 runs opposite to heaviness. Label both ends and never mix them.
- REBT and cognitive stop handing over a ready-made belief. Ask disputing questions instead, and end the thought record with "how would you write it now", allowing "still seems accurate".
- Loss gets grief-informed wording for its allowed approaches.
- Heaviness gets a delayed reading at the next visit and is framed as a self-rating. The per-approach average shift is removed.
- "Keep talking with AI through this lens" leaves the default summary.
- Lens suggestions get a labelled evaluation: 150 to 200 worries plus neutral lines, precision@3 and false-fire rate. Inverse-frequency cue weights and negation. Baseline: the expert topic order.
- Expert content-validity panel (5 to 8 licensed clinicians, I-CVI), published.

## Step 3: resource finder v1 (gateways first)

- **Need categories in plain words**, at most three taps: place, for me or someone else, cost matters. The categories:
  - 想找人說說話
  - 想找心理師或醫師
  - 錢和生活補助
  - 住的地方
  - 家裡不安全
  - 照顧家人
  - 酒、藥、賭
  - 不知道該找誰
- **Coverage in v1:**
  - Help lines and official locators.
  - One county or state entry point.
  - Taiwan's 77 社區心理衛生中心.
  - No individual private providers yet.
- **Each entry card:**
  - A "before you call" card: cost, who can use it, what to have ready, who answers, anonymity, what it cannot do.
  - Bilingual "what to say" scripts, including calling for a family member.
  - One cost explainer per country.
- **家裡不安全 safe mode:** hotlines only, nothing saved, quick exit.
- **Ordering and wording:**
  - A fixed written order: crisis as one compact row, then free and 24-hour, then the local entry point.
  - "Suggested" or "listed", never "recommended".
  - Source and last-checked date on each entry; stale entries are hidden.
  - Explicit lines for migrant workers, new immigrants, uninsured people and international students.
- **Data:**
  - Taiwan data is small and precached.
  - US facility shards (SAMHSA, HRSA) come in v2, with a second on-demand cache tier.
  - Prefilled link-outs warn that the place goes to that site.
- **Tests:** a crisis line at the top for every query and for fuzzed input. An import-graph test that journal text never reaches the ranker.

## Step 4: results (the portfolio core)

These need the owner's participation and are worth it:
- Voice self-study (14 days): ICC, SEM, smallest detectable change. Baseline only from 20 seconds or more of speech and the same capture profile. Drop low-confidence trend chips.
- Chinese 語言鏡 validation: a new preregistration on Taiwanese first-person text, a split-half reliability curve to set the gates, and 應該 rule precision. A per-word in-context precision study shown in the app ("counted correctly about N in 10").
- Live LLM eval on about 60 cases, labelled by her and a classmate, with kappa. Quote faithfulness gates personalQuestion.
- Claims ledger: every number in the README and app maps to a results file, with a CI drift test, shown on an Evidence page.

## Step 5: frontend health

- Split the fonts: the precache is 3.5 MB, with the Big5 extension loaded on demand.
- Generate SHELL and the module preloads from the import graph.
- IndexedDB stepwise migrations and a backup schemaVersion.
- WCAG 2.2: white focus ring on 玉, plus a TalkBack zh-TW pass.
- A line-count ratchet test, and one view peeled out of app.js per feature.

## Step 6: social, demo only

- Rewrite docs/social-design.md with the threat model and the go-live gate.
- Filters with a published evaluation: allow, hold, or help the author, with negation, tense and speaker handling. Help-line numbers must pass.
- Demo social in js/social/: feed, 我也是, preset replies, comments and DMs.
- Every demo input says "sample only, nobody sees this", runs checkRisk, and stores nothing.
- Explainable fixed-weight ranker with no behavioural signals, a "why am I seeing this" panel, and a lab/feed simulation with exposure fairness.
- Avatars are generated 圓方 compositions, never photos.

## Later, behind the go-live gate

Invite pairs and circles on Cloudflare Workers + D1, with hold-for-review. The gate includes:
- a named moderator with a response time;
- a crisis protocol signed off by a licensed supervisor and her program;
- WA MHMDA, Nevada, PDPA and HBNR deliverables;
- 18+ before upload.

The panel converged on keeping stranger DMs out of any live version; DMs stay in demo and inside invite pairs. Contact rules from the earlier round still apply.

## Ideas to pick from

- Call rehearsal with Mumu before dialing.
- The hill remembers the day (one object per entry until midnight, not a streak).
- A tear-off 日曆 month sheet.
- A safety card the person writes on a good day, shown above help lines on a pause.
- "Say it twice" voice retest that draws each person's own error bar.
- An in-app "How Murmur decides" model card with counterfactual toggles.
- A machine-checked privacy receipt from the e2e network log.
- A quality ledger per release.

## Cuts the panel suggested

- Confetti and desktop pointer parallax.
- Pre-圓方 styles and alias tokens.
- Untested Chinese moral and motive categories in user-facing results.
- Classical famous lines as demos.
- The third bandit surface.
- infra/, lab/mcp and lab/dlatk out of the README table.
- The 14 extras behind one "More" door.

Full seat notes: /tmp/panel/ (not in the repo).
