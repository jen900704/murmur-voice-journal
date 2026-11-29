# Modes, paths, the support map and sharing: research and design brief

Written 2026-11-28. This is a design brief, not a build. No app code was changed. It covers four requests from the owner:

1. Relationship modes (couple, friends, family) with decks, exchange and gentle games.
2. Next-step tools beyond emotions: a card draw framed as play, and structured paths.
3. Whole-person follow-up: a support map and optional prompts across life domains.
4. Sharing the 語言鏡 analysis as an image card and a report.

It follows the rules in [AGENTS.md](../AGENTS.md), [wording-and-law.md](wording-and-law.md) and [social-design.md](social-design.md), and it places each piece against the steps in [plan-next.md](plan-next.md). The panel's main point in that plan still holds: make every claim true and the safety net sound before adding surfaces where another person's words enter the app.

## How citations were checked

Each source below carries one of these marks.

- **[P]** Matched in PubMed by journal, year, volume, first page and first author. PubMed returned no titles in this check, so title wording is from memory.
- **[W]** Confirmed on a web page read in this pass (publisher page, app store listing, or a page that prints the full reference).
- **[C]** Found in the Consensus paper index with matching title, authors, year and journal. Volume and pages not checked.
- **[U]** Not checked in this pass. Written from memory. Check before citing in public.

Scite could not be used (no plan on this account). Crossref was blocked by the network proxy. A social work skill sheet on biopsychosocial-spiritual assessment (EBSCO Social Work Reference Center) could not be opened, so no single review that lists everything practitioners gather was verified; section 3 says where that gap is.

## Shared rules for everything in this brief

These apply to all four features and are not repeated in each section.

- **Approach, not therapy.** Paths are named after what the person does (solve one problem, plan one small action), never after a therapy. Textbook names appear only in the "what this borrows from" note.
- **No diagnosis, no prediction, no health claims.** No screen says a path, card or deck reduces anything or improves a relationship. Cards never say what will happen.
- **No service words.** In the app the support map is never called an assessment, intake, screening or 評估. Those words appear in this brief only when describing what practitioners do.
- **Every free-text field goes through `checkRisk`.** Anything that leaves the private page (a link, a QR code, an image, a report) uses `holdsBack`.
- **Model calls never see the new data.** Partner answers, the support map and path answers stay out of `js/ai-chat.js` and `js/lens-llm.js`. An import-graph test enforces this, like the one planned for the resource finder.
- **No counts between people.** No streaks, scores, read receipts, "last active" or rankings.
- **New surfaces are dynamically imported modules**, one view per feature, so `js/app.js` does not grow (plan-next Step 5 has a line-count ratchet).

---

## 1. Relationship modes: couple, friends, family

### What existing products do

| Product | Mechanism worth noting | Source |
|---|---|---|
| Paired | One daily question. Answers become visible to each partner only after both have answered. Weekly quizzes compare views. Streaks are counted and visible to the partner; some users in the evaluation found a partner's lower streak discouraging. | Aicken et al., 2025 [W] |
| Agapé | One question a day, with a different connection each time (partner, friend, family member). Answers are hidden until both respond. Suggestive questions appear only with a partner. Rated 16+. The listing declares data linked to the user, including contacts, sensitive information and coarse location. | App Store listing [W] |
| Gottman Card Decks | A free deck browser: 22 decks and more than 1,000 cards (Love Maps and others). No exchange; the couple reads cards together. Rated 18+ because some decks are sexual. | App Store listing [W] |
| Lasting | Five-minute sessions built around three principles. Its research page cites studies of marriages in general, not trials of the app. | getlasting.com/research [W] |
| We're Not Really Strangers | Three levels that get more personal: Perception, Connection, Reflection. Wildcards ask for an action. A question can be skipped with no penalty. | officialgamerules.org [W] |
| BeReal | One prompt a day in a two-minute window. A person cannot see friends' posts until they have posted. Guides for parents list pressure and unintended capture among the risks. | internetmatters.org [W] |
| Locket | Photos go straight to a small set of friends' home screens. No feed. Streak score shown. | Vodafone Digital Parenting guide [W] |
| 36 questions | Two people take turns through three sets of 12 questions that get more personal, about 45 minutes, in person. | Aron et al., 1997, via Greater Good in Action [W] |
| Family conversation decks | Table decks of light questions read aloud at meals. | [U], product descriptions only |

Three mechanisms repeat: questions in levels, taking turns, and reveal only after both answer. Murmur can do all three with no server.

### What the research supports

- **Taking turns matters.** In experiments with unacquainted pairs, people who took turns asking and answering reported more liking and closeness than pairs where one person disclosed and the other listened (Sprecher et al., 2013 [C]; Sprecher et al., 2015 [C]). A meta-analysis links disclosure and liking in both directions (Collins & Miller, 1994 [P]).
- **Graded questions can build closeness in one sitting.** Pairs of strangers who went through the 36 questions felt closer afterwards than pairs who made small talk (Aron et al., 1997 [W]). The study measured closeness right after a lab session between strangers. It did not test couples, families, or lasting effects, and the paper makes no claim about falling in love.
- **Being responded to matters more than disclosing.** In the intimacy process model, closeness comes from disclosure plus a partner's response that feels understanding, validating and caring (Reis & Shaver, 1988 [U]; Laurenceau et al., 1998 [P]). So the reply step deserves as much design as the question.
- **Sharing good news counts.** Telling someone about a good event, and getting an active and interested response, is tied to well-being and relationship quality (Gable et al., 2004 [P]).
- **Knowing a partner's world.** Gottman's "love maps" are the detailed knowledge partners keep of each other's daily life, worries and hopes (Gottman & Silver, 1999 [U], a trade book). The idea is widely used in practice. Murmur should say it borrows the idea and should not claim the evidence of a trial.
- **Family talk.** Families differ on conversation orientation (how freely everyone talks about many topics) and conformity orientation (how much agreement is expected) (Koerner & Fitzpatrick, 2002 [C]). Routines and rituals are linked to family well-being in a 50-year review (Fiese et al., 2002 [P]). Adolescents who know more of their family's stories report better well-being; these are correlations in small samples, not proof that telling stories causes it (Duke et al., 2008 [P]; Fivush et al., 2011 [P]).
- **Apps.** The one peer-reviewed evaluation of Paired was a mixed-methods study with self-selected users and no control group; longer-term users scored higher on relationship quality than new users. The study was funded by the Open University with in-kind support from Paired, and one author held a role at Paired (Aicken et al., 2025 [W]). A randomized trial exists for a different kind of product, the eight-hour web program OurRelationship (Doss et al., 2016 [P]). Neither supports a claim that question exchange improves relationships.

### What is risky

- **Pressure to disclose.** A game frame makes "no" harder. Aron's procedure was voluntary and between equals. Between partners, or between a parent and a child, power is not equal.
- **Coercive control.** Abusive partners use ordinary phone features to monitor and control: location, message checking, shared accounts, demanded passwords (Woodlock, 2017 [P]; Harris and colleagues, 2018 [C]; Rogers et al., 2022 [C]; Freed et al., 2018 [U]). Many of the tools are dual-use apps with a harmless stated purpose (Chatterjee et al., 2018 [C]). A couples app that shows activity, streaks or location becomes one more such tool.
- **Minors.** Family mode invites children and teenagers. Plan-next already sets 18+ before any upload. A parent holds power over a child's "pass".
- **Outing.** Questions about attraction, identity, health, immigration or past relationships can force a disclosure or reveal a third person's secret. Being out is linked to well-being mainly in settings that support autonomy (Legate et al., 2012 [U]), so the choice of when and to whom must stay with the person.
- **Third parties.** Answers often mention people who never agreed to be discussed.
- **A copy exists once sent.** Anything shared can be screenshotted and forwarded.

### Design

**Three ways to play, in order of risk.**

1. **Same phone (table mode).** One phone, passed around or read aloud. Nothing is typed, nothing is stored. Works for two people or a small group.
2. **Sealed exchange by link or QR.** Two people, each on their own phone, no server. Described below.
3. **Live pairs and circles.** Stays behind the go-live gate in plan-next. Not designed here.

**User flow, sealed exchange (two people).**

1. A picks a mode, a level and a card, and writes a short answer (280 characters at most).
2. A taps Send. The phone's share sheet opens with a link, or a QR code is shown for someone in the same room. The link carries the card id and A's answer in sealed form. B cannot read it yet.
3. B opens the link. B first sees who this is from (a nickname A typed), the mode and the level, and chooses: answer, swap for another card, or not now. If B answers, B sends a reply link back.
4. A opens the reply. A has already answered, so A sees both answers side by side. A's phone offers one more link, the key. A sends it.
5. B opens the key link and sees both answers. Each person can send one reply card (see "the reply step").

Three messages in total. A could read B's answer and never send the key. The screen says so plainly: "This works on trust between two people who know each other." A fully symmetric version needs four messages and is not worth the extra step.

**How the link works (for the build).**

- Everything travels in the URL fragment (after `#`). Browsers do not send the fragment to the host, so GitHub Pages never receives it. The messaging app the person chose does carry it.
- Step 2 payload: version, mode, deck card id, level, a random exchange id, A's nickname, and A's answer encrypted with a one-time key (AES-GCM through the browser's built-in WebCrypto, which works offline). The key stays on A's phone until step 4.
- Step 3 payload: the exchange id and B's answer. Step 4 payload: the exchange id and the key.
- Optional pairing: the first time two people exchange, the phones can agree on a pair key (ECDH P-256 in WebCrypto, one extra link each way, or one QR scan in person). After that, every payload is also encrypted with the pair key, so the messaging app sees only scrambled text. Without pairing, B's reply in step 3 is readable by anyone who sees the link; the screen says which case applies.
- Size: a 280-character answer in Chinese is under 1,200 URL characters after base64url. QR codes are for in-person use and show the short invite only; a QR encoder must be a small local file, because the app allows no CDN. The app needs no scanner: the other phone's camera opens the link.
- Storage: a new IndexedDB store `exchanges` holds my answer, their answer, card id, and the pair nickname. Their words are marked `theirs: true`.

Terms that may be new: *URL fragment* (the part of a link after `#`), *AES-GCM* and *ECDH* (standard encryption and key-agreement methods built into browsers), *base64url* (a way to write bytes as link-safe text), *commit and reveal* (lock an answer first, hand over the key later).

**Small groups.** With no server, a simultaneous reveal among three to six phones takes too many messages. Circles use table mode only until the go-live gate. This is a real limit and the screen should not pretend otherwise.

**Messaging.** Murmur cannot carry messages without a server. People keep talking in the app they already use; Murmur supplies the card, the sealed answer and the reply card. Inside Murmur, each pair gets a private thread view built from the local `exchanges` store, so it reads like a conversation without anything being stored elsewhere.

**The reply step.** After both answers show, each person can send one reply card. It offers three openers and a free line: "What I heard: …", "Tell me more about …", "Thank you for telling me …". This follows the responsiveness research (Laurenceau et al., 1998 [P]; Gable et al., 2004 [P]). No praise is generated by the app; the words are the person's own.

**Decks and levels.** One data shape for all modes, in the style of `js/questions.js`:

`[id, mode, level, kind, zh, en, flags]` with `mode` in couple, friends, family; `level` in light, closer, deep; `kind` in ask, guess, thanks, dare, memory; `flags` such as `presumes: 'family-warm'`, `adultsOnly`, `tableOk`.

| | Couple | Friends | Family |
|---|---|---|---|
| Light | Today's small things, favourites, a good moment this week, what made you laugh | Shared memories, favourites, what you are looking forward to | Food, places, funny family habits, "when you were my age" |
| Closer | What is on your mind lately, what helps when you are tired, something you appreciated and did not say | How you like to be checked on, what you admire in each other, a time the other helped | A family story you want to hear again, what you learned from an elder, a routine you would keep |
| Deep | A worry you carry, what you need when upset, a hope for the next year | A hard stretch and what helped, what you find hard to ask for | What you wish the other understood, a thank-you never said, something you would do differently |
| Never in any deck | Location, phone or message checks, passwords, past partners, sexual history, comparisons, loyalty tests, body and weight | Gossip about a third person, ranking friends, anyone's orientation or identity | Grades, marriage and children pressure, money amounts, weight, health history, questions that presume a warm family |

- Couple decks stay non-sexual in v1. The products that include such decks are rated 16+ or 18+.
- Murmur writes its own questions. Aron's 36 and commercial decks are not copied.
- `NEVER_ASK` in `js/questions.js` is extended with the "never" row, and a unit test runs every deck card against it.
- Deep cards about something hard are worded toward what helped and what is wanted now, not toward detail of what happened.

**Consent and pass on every card.**

- Before a session: both people choose the highest level they want. The session uses the gentler choice and does not announce whose it was.
- On every card: three equal buttons. Answer. Swap card. Not now. No reason is asked.
- **Not with this person.** A long press, or a small menu, removes the card (or its whole topic tag) for this pair for good. The other person is never told. Because A chooses the card before sending, and B's swap looks the same as any swap, an exclusion is invisible.
- No pass counts, no "you skipped 3". Deep is never the default and is never suggested by the app.
- Table mode shows the same three buttons large enough that passing is as easy as answering.

**Games (all optional, none scored).**

- **Truth or small dare (真心話小冒險).** Each turn the person picks a question or a dare, or swaps. Dares are small and kind: say one thing you appreciate, pick the next song, send a photo of the sky, make tea for the other. No dare involves alcohol, the body, physical risk, embarrassment, a third person, posting anything, or handing over a phone. No penalty for passing, no loser.
- **Guess my answer.** A guesses how B would answer a light card; B shows the answer. It borrows the love-map idea. No score is kept.
- **Same or different.** Two options, both pick, reveal together on one phone.
- **Thank-you round.** Each person names one thing the other did this week.
- **Three steps closer.** Twelve of Murmur's own cards in three sets of four, taking turns, about 20 minutes. Borrows the graded, turn-taking structure of Aron et al. (1997) and says so, with the limits above.

**Couple mode safety.**

- Never built: location, phone or message checks, read receipts, last active, shared journal, activity visible to the partner, streaks, any view of whether the other person opened the app.
- Leaving is silent. Unpairing deletes the pair key and, if chosen, their answers. Nothing is sent to the other person.
- Private journal entries, 換角度 exercises and the support map are never reachable from a pair.
- **A quiet help route.** Words about being controlled are added to the risk screen as a soft kind (for example 查我手機, 不准我出門, 不讓我見朋友, "checks my phone", "won't let me see my friends"). In private writing a match shows one quiet line with the help link, with the protection line first (113 in Taiwan, the National Domestic Violence Hotline in the US), as `softLine` already does. It never appears in anything shared and never interrupts a shared session in a way the partner could see.
- **For me only.** Couple mode has a few reflection cards that are never sent, such as "Can I say no to this person without worrying about what happens next?" They are worded as reflection, not as a checklist, and carry a small link: "If some of these are hard to answer" leading to the 家裡不安全 safe mode planned in Step 3 (help lines only, nothing saved, quick exit).
- Incoming text is also checked. If a partner's or friend's answer matches the risk screen, the receiver sees the help lines for someone worried about another person.

**Family mode and minors.**

- Sealed exchange is 18+ only, stated on the invite and the open screen.
- The family table deck is light and closer levels only, read aloud, nothing typed or stored, so it can be used at a table with younger family members while collecting nothing about them.
- No deep family cards in table mode. A child's pass is the same single tap as anyone's.
- Cards tagged `presumes: 'family-warm'` are not drawn unless the person chose a warm deck themselves.

### Wording rules for this feature

- "Questions to ask each other", "cards", "a game". Never "relationship counseling", "couples therapy", "relationship check-up" or "compatibility".
- No promise of closeness. The evidence note says what the studies did and did not test.
- Every shared screen carries: "Shared answers leave this phone. The other person can keep them."

### Privacy notes

- PRIVACY.md egress table gets a row: "Exchange link or QR: the card id and your answer, to the person you send it to, through the app you choose. Not to Murmur."
- Their answers are excluded from 語言鏡 counts, quote-back, search snippets shown on Today, model calls, donation export and postcards. They are another person's words.
- Backup export includes exchanges only if ticked, with a line that the file holds someone else's words in plain text.

### Where it sits in the build order

- Table mode (stores nothing, sends nothing) can ship after Step 2, once deck content has been through the same content review as the lenses.
- Sealed exchange ships with Step 6, together with the rewrite of social-design.md, because it is the first time another person's words enter the app and it needs the threat model.
- Live pairs and circles stay behind the go-live gate.

---

## 2. Next-step tools: a card draw and structured paths

### The quiz

**User flow.**

1. "What do you want right now?" Five large choices: do something (動一動), understand it (弄懂), feel it or be steadied (感受), look back (回頭看), reach someone (找個人).
2. One more tap: how much time (2, 10 or 20 minutes). For "do something", one extra tap: one clear problem, a wish or goal, or just low and stuck.
3. One suggested path appears with its reason in a line ("You picked do something and one clear problem"), and every other path is listed right under it. Picking another is one tap.

The mapping is a fixed, written table, not a learned model:

| Choice | Suggested | Also shown |
|---|---|---|
| Do something, one clear problem | Solve one problem | Small action, Wish to plan |
| Do something, a wish or goal | Wish to plan | Small action |
| Do something, low and stuck | Small action | Solve one problem |
| Understand it | 換角度 (existing) | What matters to me |
| Feel it | 好慌, Write it out (existing) | One complete sitting |
| Look back | Looking back | Write it out |
| Reach someone | Support map, modes | Resource finder |

After a low mood rating or a risk pause, "look back" is not suggested and the quiz leads with the steadier options.

### The next-step card draw

**User flow.**

1. Tap the deck. One card turns over: a 圓方 picture, one word (door, bridge, seed, umbrella, lamp), one open question and one small step that links to a path.
2. Draw again as many times as wanted, or turn all cards face up and choose one.
3. Keep the card with a line of the person's own, or let it go.

**What the evidence says.** There is no controlled evidence that tarot or oracle cards improve any outcome. What exists is small and descriptive: a master's thesis that interviewed four regular users, who said they used cards to gain perspective and think about actions, most often in hard times (Hofer, 2009 [W]); and case reports by one author on readings in a counseling setting (Semetsky, 2005 [C]; 2006 [C]). Research on tarot has mostly studied the Barnum effect, the tendency to accept vague statements as personally accurate (Forer, 1949 [U]; Ivtzan, 2007 [U]). Counselors do use picture and card prompts as conversation openers, and one sorted-card tool is well known in practice, the personal values card sort (Miller et al., 2001 [U]). So the honest position is: a card is a random prompt that can help someone start thinking; anything it seems to "know" comes from the person.

**Design consequences.**

- Cards carry questions and small steps, never statements about the person or the future. This removes the Barnum mechanism.
- The first draw shows one line: "A card cannot know anything about you. It is a random picture and a question. What you see in it is yours."
- Unlimited redraw and face-up choice are there on purpose, so no draw feels fated.
- No reversed cards, no dark cards, no borrowed tarot names or images. The feature is called 下一步卡 / Next-step cards. The word 塔羅 appears at most once, in "像抽牌一樣玩，不算命".
- Small steps follow the same deny list as model-written suggestions: nothing about medication, alcohol, fasting, confronting a named person, or leaving or staying in a relationship or a job.
- Quiet mode after a low rating: neutral sensory cards only, no flourish.
- Randomness comes from `crypto.getRandomValues`, and "How this card was picked: at random" is one tap away.

### The paths

Each path is one short, complete sitting of 5 to 15 minutes, saved on the device, with two fixed notes at the end: what it borrows from, and what it cannot do. Each reuses the existing small-plan follow-up (tried it, not yet, not for me).

**Solve one problem (解一個問題).**

- Flow: write the problem in one sentence and mark which part can change. Write what "a bit better" would look like. List at least three options without judging them. Note one good and one cost for each. Pick one. Write the first step and when.
- Borrows from: the stages of problem solving (D'Zurilla & Goldfried, 1971 [P]) and the later manuals (D'Zurilla & Nezu, 2007 [U]; Nezu, Nezu & D'Zurilla, 2013 [U]). Meta-analyses find that problem-solving therapy delivered as a treatment helps with depression and other problems (Malouff et al., 2007 [P]; Cuijpers et al., 2018 [P]).
- Limit to state: those trials tested a treatment delivered by trained people over several sessions. A self-guided worksheet is not that. If the part that can change is "nothing" (a loss, another person's behaviour), the path says so and offers 換角度 or Write it out.

**One small action (一個小行動).**

- Flow: pick a life area from the nine-grid. Name what matters there. List up to three activities from easy to harder. Put one in the calendar (the existing .ics route). Name one thing that could get in the way and a way around it. Next visit: how was it.
- Borrows from: behavioral activation (Jacobson et al., 1996 [P]; Lejuez et al., 2011 [P]; meta-analysis Ekers et al., 2014 [P]; a large trial in which it was not inferior to CBT, Richards et al., 2016 [P]). The three-activity ladder with benefits, obstacles and ways around them follows the ABC Project (Schleider et al., 2020 [W]).
- Limit: the evidence is for treatment of depression. The app does not say this path treats anything.

**Wish to plan (願望到計畫).**

- Flow: a wish that feels possible in the next weeks. The best outcome, imagined for a moment. The main obstacle inside me. An if-then plan: "If (obstacle), then I will (action)."
- Borrows from: mental contrasting with implementation intentions (Oettingen, 2012 [U]; Gollwitzer, 1999 [U]; Gollwitzer & Sheeran, 2006 [U], already cited in change-the-angle.md). A meta-analysis of 21 or so studies finds a small to medium effect on goal attainment (Wang et al., 2021 [P]; the study count is from memory).
- Naming: check whether "WOOP" is a protected name before using it as a label. The four Chinese words 願望、好處、阻礙、計畫 are safe.
- Limit: it is built for wishes that are feasible. Seeing that a wish is not feasible and letting it go is a valid ending and the screen says so.

**What matters to me (我在乎什麼).**

- Flow: sort about 20 value cards into "very", "somewhat", "not now" (the same card component as the draw). For the top three, mark how much last week's actions fit. Pick one gap and one small action.
- Borrows from: values work in acceptance and commitment therapy (Hayes, Strosahl & Wilson, 2012 [U]), the importance and consistency ratings of the Valued Living Questionnaire (Wilson et al., 2010 [U]) and the values card sort (Miller et al., 2001 [U]). ACT as a whole has meta-analytic support (A-Tjak et al., 2015 [P]).
- Limit: Murmur writes its own cards and does not reproduce the questionnaire. No score is shown.

**One complete sitting (一次做完).**

- Flow: a short plain explanation of one idea. Two written example stories, labelled as written examples and not real users. "Write a few lines to someone in the same spot." One action for this week.
- Borrows from: the four design elements of Schleider's online single-session programs (a brain-science explanation, the person placed in a helper role, guided writing, and stories from others) and their three programs on change, self-kindness and action (Schleider et al., 2020 [W]). Evidence: a meta-analysis of single-session interventions for youth (Schleider & Weisz, 2017 [P]) and a randomized trial of online programs for adolescent depression (Schleider et al., 2022 [P]).
- Limit: those studies are with young people, mostly 11 to 17. Murmur is for adults. The 2020 platform paper had no control group. Whether the format works the same for adults is not established, and the note says so. Check the licence of Project YES materials before adapting any text; write new text by default.

**Looking back (回頭看), opt in.**

- Flow: the person chooses a period. Name three or four chapters of that time. A high point. A turning point. Optionally, a hard stretch and what got them through, as much as they want. A closing step: what this says about what matters now. A simple line of chapters is drawn and kept on the device.
- Borrows from: life review (Butler, 1963 [P]; Westerhof & Bohlmeijer, 2014 [P]), with meta-analyses that find benefits of reminiscence and life review mostly in older adults (Bohlmeijer et al., 2007 [P]; Pinquart & Forstmeier, 2012 [P]); narrative practice (White & Epston, 1990 [U]); the life story interview (McAdams [U]); and expressive writing, already cited in the repo.
- Risk: going over the past can turn into brooding (Nolen-Hoeksema et al., 2008 [P]). Prompts ask "what happened" and "what helped" from a step back, not "why me" (Kross et al., 2005 [P]).
- Gates: never suggested by the app unprompted. Not offered within 36 hours of a low mood rating or a risk pause, or late at night (bedtime is offered instead). The hard-stretch step is optional and skippable. `checkRisk` runs on every field. The same closing as Write it out.
- Limit: most of the evidence is with older adults. This is reflection, and the note says a counselor is the place for working through trauma.

### Wording rules for this feature

- Path names are verbs in plain words. "Problem-solving therapy", "behavioral activation" and "ACT" appear only in the borrows-from note, as the names of what was studied.
- "Suggested", with the reason shown. Never "recommended for you" and never "the right path".
- Cards: no future tense about the person, no "the card says".

### Safety and privacy

- Path answers live in a new `paths` store, on the device, included in backup, excluded from model calls unless a later decision says otherwise and PRIVACY.md is updated first.
- All small steps pass the existing deny list. A unit test runs every card and every path's fixed text against it and against `NEVER_ASK`.

### Where it sits in the build order

After Step 2 (clinical content), as Step 2.5, because paths are clinical content and should go through the same expert content-validity panel. Order inside: quiz with Solve one problem and One small action; then Wish to plan and What matters to me; then the card draw; then One complete sitting; Looking back last, after the panel has read its gates.

---

## 3. Whole-person follow-up: the support map

### Frameworks practitioners use

| Framework | What it gathers | Source |
|---|---|---|
| Ecomap | The person or family in the middle, with circles for the people, groups and services around them. Lines show whether a tie is strong, thin or stressful, and arrows show which way energy flows. Drawn together with the person. | Hartman, 1978, *Social Casework*, 59(8), 465 to 476 [U for volume and pages]; an encyclopedia entry confirms the 1978 article and a 1995 reprint in *Families in Society*, 76(2), 111 to 122 [W]. Used as a research tool: Ray & Street, 2005 [P] |
| Genogram | A family tree over at least three generations with events, illness and relationship patterns. | McGoldrick, Gerson & Shellenberger, 1999, *Genograms in Family Assessment*, 2nd ed. [W]; later editions [U] |
| Social convoy | People who travel with a person through life, placed in three circles: close, closer, closest. Ties differ in closeness, quality and what they provide. | Kahn & Antonucci, 1980, in *Life-span development and behavior*, vol. 3 [W; page ranges differ between reference lists, 253 to 286 or 254 to 283]; Antonucci, Ajrouch & Birditt, 2014 [P][W] |
| Person-in-environment | Social roles, problems in the environment, mental health and physical health, described together. | Karls & Wandrei, 1994, NASW Press [U; the four factors are from memory] |
| Biopsychosocial | Body, mind and social world as one picture. | Engel, 1977 [P] |
| Biopsychosocial-spiritual | Adds meaning, belief and practice. | Sulmasy, 2002 [P]. Short spiritual histories: FICA (Puchalski & Romer, 2000 [P]); HOPE (Anandarajah & Hight, 2001 [P]); spiritual ecomaps (Hodge, 2000 [P]) |
| Strengths-based | What the person is good at, what has worked before, what resources and hopes exist. | Saleebey, 1996 [P]; Cowger, 1994 [P]; Graybeal, 2001 [U] |
| Kinds of support | Emotional, informational, practical, and company. Support can buffer stress. | Cohen & Wills, 1985 [P]; Sherbourne & Stewart, 1991 [P] |
| Support scales | MSPSS: 12 items, three sources (family, friends, a special person), 7-point answers; free to use in research with citation; a Chinese version exists. Others: Social Support Questionnaire, Lubben Social Network Scale (6 items), Oslo Social Support Scale (3 items), UCLA Loneliness Scale. | Zimet et al., 1988 [W]; Chou, 2000 [W]; Sarason et al., 1983 [U]; Lubben et al., 2006 [P]; Kocalevent et al., 2018 [P]; Russell, 1996 [P] |
| Safety and resources | A written safety plan lists warning signs, own ways of coping, people and places for distraction, people to ask for help, professionals, and making the surroundings safe. Social-needs checklists ask about housing, food, transport, utilities and safety. | Stanley & Brown, 2012 [U]; Billioux et al., 2017 [U] |

Why it matters: social ties are linked to health and survival in a large meta-analysis (Holt-Lunstad et al., 2010 [P]).

**Gap.** No single review listing everything counselors and social workers gather was verified in this pass. Standard texts cover it (for example Hepworth et al., *Direct Social Work Practice*; Sommers-Flanagan & Sommers-Flanagan, *Clinical Interviewing*) [U]. The owner's own course texts are the best source for the final domain list, and the content panel in Step 2 should check it.

### From frameworks to gentle prompts

One prompt at a time, never a form. Each is optional, has "skip" and "don't ask about this", and is asked at most once a week unless the person opens the map themselves.

| Domain | Example prompt | Borrowed from |
|---|---|---|
| People | Who would notice if you had a rough week? | Convoy, MSPSS sources |
| Kinds of help | Who do you go to when you need to talk? Who helps with practical things? Who is just good company? | Cohen & Wills; MOS survey |
| Giving | Who leans on you? | Ecomap arrows |
| Places | Where do you feel a bit more like yourself? | Ecomap |
| Services | Is there a clinic, office, teacher or group you can turn to? | Ecomap, PIE |
| Body | What does your body need more of lately: sleep, food, movement, rest? | Biopsychosocial |
| Daily life | Is there something about money, housing, work or paperwork that takes up a lot of room? | PIE, social-needs checklists |
| Meaning | What gives you a sense of something larger than the day? | FICA, HOPE |
| Strengths | What got you through the last hard stretch? | Strengths perspective |
| Culture and language | Where can you speak in the language you think in? | Person-in-environment |

Not asked directly: safety at home and substance use. Those are reached through the resource finder's own doors (家裡不安全, 酒、藥、賭), where the safe mode applies.

### The visual map

**User flow.**

1. Mumu sits in the middle of three rings. "Who and what is around you? Add one."
2. Add a person (a circle) or a place or service (a square). Give it a nickname. Drag it to a ring: closest, closer, close.
3. Tap what it helps with: listens, practical help, advice, good company. Optionally: "I help them too", and "this one also takes a lot out of me".
4. A second view turns the map into a short list: who helps with what. An empty row reads "Nobody here yet for this. Some people use a line or a group," with a link to the matching door of the resource finder.
5. On a good day the person can mark up to three "people I can reach". These appear above the help lines on a pause, which is the safety card idea already in plan-next.

**Why this shape.** Circles for people and squares for places match both ecomap convention and the app's 圓方 rules. The three rings come from the convoy model. The four kinds of help come from the support literature. Line styles stay within AGENTS.md: a solid 2.5px ink line for a steady tie, a dotted one for a thin tie, and one 朱 dot for "takes a lot out of me".

**What it deliberately does not do.**

- No score, no total, no "low support" label, no comparison with anyone.
- No questionnaire is administered in v1. A scale with a number reads as assessment. The MSPSS only lends its three sources as prompts.
- No full genogram in v1. Illness and family secrets are health information about other people. A light "family line" (three generations, a nickname and one word each, no health fields) can live inside the Looking back path later.

### Wording rules

- "Support map", "who and what is around you", 我身邊有什麼. Never assessment, intake, screening, 評估, 個案.
- Gaps are described as "nobody here yet", never as a deficit.
- The meaning prompt does not assume religion.

### Safety and privacy

- Stored only on the device, in a new `supportMap` store. Nicknames are encouraged; real names are never required. Phone numbers are optional and only for "people I can reach".
- The map holds information about other people. It is excluded from model calls, donation export, postcards and the 語言鏡. Backup includes it only if ticked, with a plain warning that the file is unencrypted.
- A list of who someone confides in is sensitive if a controlling person looks at the phone. The map is not reachable from couple mode, has a one-tap hide, and is not created in the 家裡不安全 safe mode.
- `checkRisk` runs on nicknames and notes like any other field.

### Where it sits in the build order

With Step 3, as Step 3.5, because empty rows link to the resource finder's doors and the safety card shares its pause screen. It needs the IndexedDB stepwise migrations from Step 5; if Step 5 has not landed, the migration for this one store should be written in that style first.

---

## 4. Sharing the 語言鏡 analysis

### What exists

- The word fingerprint is already drawn as SVG (`js/langlab/fingerprint.js`) and shared as PNG through `sharePng` in `js/postcard.js`.
- The evidence report downloads as HTML or JSON and holds no original text (`js/langlab/report.js`).

### Share card

**User flow.**

1. On 語言鏡, tap Share. A composer opens with a live preview and the line "What you see here is everything that will be shared."
2. Choose the period (7 days, 30 days, all). Switch each of the seven marks on or off. Choose shapes only, or shapes with counts.
3. Words are off by default. If switched on, the person picks up to five from their own counted words, one by one.
4. Pick a size (4:5 or story). Share through the phone's share sheet or save the image.

**Rules.**

- The footer is fixed and cannot be removed: 「用字的計數，給自己看的。不是診斷，也不能判斷心理狀態。」 / "Word counts for self-reflection. Not a diagnosis and not a measure of mental state."
- No percentiles, no types, no comparison with other people or with a partner. Two people can each share their own card; the app never puts two side by side.
- Every chosen word passes `holdsBack`. Words from entries marked never quote, or from entries that matched the risk screen, are not offered.
- Names cannot be detected reliably, which is why words are off by default and picked one at a time.
- In Chinese, only categories that have passed validation are shown as named categories. Until Step 4 sets the gates, the Chinese card shows the seven marks as plain counts with the caption "counts of words, not a validated measure".
- The image is drawn on a canvas from the SVG, so it carries no location or device metadata. No tracking link is printed on it.

### Downloadable report

**User flow.**

1. Tap Download report. Tick the sections wanted: summary counts, the nine-grid overview, the word fingerprint, methods and limits.
2. "Include my own text" is a separate switch, off by default, with a second confirmation that lists how many entries will be included. Entries that matched the risk screen or are marked never quote are left out even then.
3. Save as HTML, or print to PDF through the browser's print dialog (a print stylesheet, no PDF library).

**Rules.**

- The first page carries the not-a-diagnosis line, the date range, the word-list versions, and "made on this device".
- The methods and limits section cannot be switched off.
- Wording: "something you can keep or show someone if you want". Not "bring this to your clinician for assessment".
- Every number in the report maps to the claims ledger planned in Step 4.

### Evidence it leans on

- Word counting as a window on attention and style is the tradition of LIWC and the Pennebaker work already cited in docs/language-analysis/LITERATURE.md. This brief adds no new claims.
- The construct validity results in lab/langval set what can be named. English: ten categories supported. Chinese: gratitude only so far.

### Where it sits in the build order

After Step 4 (results), as Step 4.5. The share card depends on the Chinese validation gates and on the claims ledger. The fixed footer and the words-off default can be built earlier as a change to the existing fingerprint share, since that surface is already live.

---

## Staged build order

| Stage | After plan-next step | What ships | Why here |
|---|---|---|---|
| A | Step 0 and Step 1 | Nothing new for users. Deck, card and path text written as data files with unit tests (`NEVER_ASK`, deny list, both languages). Fixed footer added to the existing fingerprint share. | Content can be reviewed while the truth and safety work finishes. |
| B | Step 2 (as 2.5) | The quiz. Paths: Solve one problem, One small action, then Wish to plan and What matters to me. Next-step cards. Table mode for the three decks and the games (stores nothing, sends nothing). | Clinical content goes through the same panel as the lenses. Table mode adds no data and no egress. |
| C | Step 3 (as 3.5) | Support map, the one-at-a-time prompts, "people I can reach" on the pause screen. | Empty rows link to finder doors; shares the safe mode. |
| D | Step 4 (as 4.5) | 語言鏡 share card composer and the report with chosen sections. | Needs the Chinese gates and the claims ledger. |
| E | Step 5 | New stores (`paths`, `supportMap`, `exchanges`) moved onto stepwise migrations; backup `schemaVersion` covers them. One complete sitting and Looking back paths. | Migrations and the line ratchet land in Step 5. Looking back needs its gates reviewed. |
| F | Step 6 | Sealed exchange by link and QR, pairing, the reply card, couple-mode safety, the control words in the risk screen. social-design.md rewritten with this threat model. | First time another person's words enter the app. |
| Later | Go-live gate | Live pairs and circles on a server. | Unchanged from plan-next. |

### File names

New modules, all dynamically imported from `js/app.js` the way `lens-view.js` and `language-view.js` are:

- `js/modes/decks.js` (cards for couple, friends, family; levels; flags; the never list)
- `js/modes/modes-view.js` (mode and level choice, card screen, pass and exclusion)
- `js/modes/games.js` (truth or small dare, guess my answer, same or different, thank-you round, three steps closer)
- `js/modes/exchange.js` (payload format, seal and open with WebCrypto, pairing)
- `js/modes/qr.js` (local QR encoder, no network)
- `js/modes/store.js` (the `exchanges` store, exclusions per pair, unpair)
- `js/paths/quiz.js` (the mapping table and its reasons)
- `js/paths/paths-view.js` (shared step screen, borrows-from and limits notes)
- `js/paths/solve.js`, `js/paths/small-action.js`, `js/paths/wish-plan.js`, `js/paths/values.js`, `js/paths/one-sitting.js`, `js/paths/look-back.js`
- `js/paths/cards.js` (the next-step deck and draw)
- `js/support-map.js` (data, rings, kinds of help) and `js/support-map-view.js` (the drawing and the list view)
- `js/langlab/share-card.js` (composer and SVG) and an extension of `js/langlab/report.js` for chosen sections

Tests:

- `tests/decks.test.mjs`: every card in both languages, no card matches the never list, every deep card has a pass path, no dare matches the dare deny list.
- `tests/exchange.test.mjs`: seal and open round trip, a tampered payload fails, payload length stays under the limit, `holdsBack` text is not sealed.
- `tests/paths.test.mjs`: every fixed step passes the deny list; the quiz table always lists every other path.
- `tests/support-map.test.mjs`: no score is ever computed; the export excludes the map unless chosen.
- `tests/egress.test.mjs` (existing): add an import-graph check that `js/modes/`, `js/paths/` and `js/support-map.js` never reach `js/ai-chat.js` or `js/lens-llm.js`.
- e2e: pass is reachable by keyboard on every card; reduced motion shows no card-flip animation; 375px and dark mode.

After any of these land: `npm run prepare-release`, then `npm test`, as AGENTS.md requires.

## Questions for the owner

1. Is the three-message exchange acceptable, given that the first sender could withhold the key? The alternative is four messages.
2. Should couple decks stay non-sexual for good, or is an 18+ deck wanted later behind its own switch?
3. Family table mode with younger family members present: acceptable because nothing is stored, or should family mode be adults only everywhere?
4. May the label "WOOP" be used, or only the four plain words?
5. Should the support map ever offer the MSPSS as an optional questionnaire with no cut-offs, or stay scale-free?

## References

Marks are explained at the top. Entries marked [U] need checking before public use.

- A-Tjak, J. G. L., et al. (2015). A meta-analysis of the efficacy of acceptance and commitment therapy. *Psychotherapy and Psychosomatics, 84*(1), 30. [P]
- Aicken, C., Gabb, J., Di Martino, S., Witney, T., & Lucassen, M. (2025). Exploring the potential of a digital intervention to enhance couple relationships (the Paired app): Mixed methods evaluation. *JMIR mHealth and uHealth, 13*, e55433. https://doi.org/10.2196/55433 [W]
- Anandarajah, G., & Hight, E. (2001). Spirituality and medical practice: Using the HOPE questions. *American Family Physician, 63*(1), 81. [P]
- Antonucci, T. C., Ajrouch, K. J., & Birditt, K. S. (2014). The convoy model: Explaining social relations from a multidisciplinary perspective. *The Gerontologist, 54*(1), 82 to 92. https://doi.org/10.1093/geront/gnt118 [P][W]
- Aron, A., Melinat, E., Aron, E. N., Vallone, R. D., & Bator, R. J. (1997). The experimental generation of interpersonal closeness. *Personality and Social Psychology Bulletin, 23*(4), 363 to 377. [W]
- Billioux, A., Verlander, K., Anthony, S., & Alley, D. (2017). Standardized screening for health-related social needs in clinical settings. *NAM Perspectives*. [U]
- Bohlmeijer, E., Roemer, M., Cuijpers, P., & Smit, F. (2007). The effects of reminiscence on psychological well-being in older adults. *Aging & Mental Health, 11*(3), 291. [P]
- Butler, R. N. (1963). The life review: An interpretation of reminiscence in the aged. *Psychiatry, 26*, 65. [P]
- Chatterjee, R., et al. (2018). The spyware used in intimate partner violence. *IEEE Symposium on Security and Privacy*. [C]
- Chou, K.-L. (2000). Assessing Chinese adolescents' social support: The Multidimensional Scale of Perceived Social Support. *Personality and Individual Differences, 28*(2), 299 to 307. [W]
- Cohen, S., & Wills, T. A. (1985). Stress, social support, and the buffering hypothesis. *Psychological Bulletin, 98*(2), 310. [P]
- Collins, N. L., & Miller, L. C. (1994). Self-disclosure and liking: A meta-analytic review. *Psychological Bulletin, 116*(3), 457. [P]
- Cowger, C. D. (1994). Assessing client strengths. *Social Work, 39*(3), 262. [P]
- Cuijpers, P., et al. (2018). Problem-solving therapy for adult depression: An updated meta-analysis. *European Psychiatry, 48*, 27. [P]
- Doss, B. D., et al. (2016). A randomized controlled trial of the web-based OurRelationship program. *Journal of Consulting and Clinical Psychology, 84*(4), 285. [P]
- Duke, M. P., Lazarus, A., & Fivush, R. (2008). Knowledge of family history as a clinically useful index of psychological well-being and prognosis. *Psychotherapy, 45*(2), 268. [P]
- D'Zurilla, T. J., & Goldfried, M. R. (1971). Problem solving and behavior modification. *Journal of Abnormal Psychology, 78*(1), 107. [P]
- D'Zurilla, T. J., & Nezu, A. M. (2007). *Problem-solving therapy: A positive approach to clinical intervention* (3rd ed.). Springer. [U]
- Ekers, D., et al. (2014). Behavioural activation for depression: An update of meta-analysis of effectiveness and sub group analysis. *PLoS ONE, 9*(6), e100100. [P]
- Engel, G. L. (1977). The need for a new medical model: A challenge for biomedicine. *Science, 196*(4286), 129. [P]
- Fiese, B. H., et al. (2002). A review of 50 years of research on naturally occurring family routines and rituals. *Journal of Family Psychology, 16*(4), 381. [P]
- Fivush, R., Bohanek, J. G., & Zaman, W. (2011). Personal and intergenerational narratives in relation to adolescents' well-being. *New Directions for Child and Adolescent Development, 2011*(131), 45. [P]
- Forer, B. R. (1949). The fallacy of personal validation. *Journal of Abnormal and Social Psychology, 44*(1), 118. [U]
- Freed, D., et al. (2018). "A stalker's paradise": How intimate partner abusers exploit technology. *CHI 2018*. [U]
- Gable, S. L., Reis, H. T., Impett, E. A., & Asher, E. R. (2004). What do you do when things go right? *Journal of Personality and Social Psychology, 87*(2), 228. [P]
- Gollwitzer, P. M. (1999). Implementation intentions: Strong effects of simple plans. *American Psychologist, 54*(7), 493. [U]
- Gollwitzer, P. M., & Sheeran, P. (2006). Implementation intentions and goal achievement. *Advances in Experimental Social Psychology, 38*, 69. [U]
- Gottman, J. M., & Silver, N. (1999). *The seven principles for making marriage work*. Crown. [U]
- Graybeal, C. (2001). Strengths-based social work assessment: Transforming the dominant paradigm. *Families in Society, 82*(3), 233. [U]
- Harris, B. A., & Woodlock, D. (2018, online). Digital coercive control: Insights from two landmark domestic violence studies. *The British Journal of Criminology*. [C; second author and issue details from memory]
- Hartman, A. (1978). Diagrammatic assessment of family relationships. *Social Casework, 59*(8), 465 to 476. [U for volume and pages; article and year W]. Reprinted 1995, *Families in Society, 76*(2), 111 to 122. [W]
- Hayes, S. C., Strosahl, K. D., & Wilson, K. G. (2012). *Acceptance and commitment therapy* (2nd ed.). Guilford. [U]
- Hodge, D. R. (2000). Spiritual ecomaps. *Journal of Marital and Family Therapy, 26*(2), 217. [P]
- Hofer, G. M. (2009). *Tarot cards: An investigation of their benefit as a tool for self reflection* (thesis, University of Victoria). [W]
- Holt-Lunstad, J., Smith, T. B., & Layton, J. B. (2010). Social relationships and mortality risk. *PLoS Medicine, 7*(7), e1000316. [P]
- Ivtzan, I. (2007). Tarot cards: A literature review and evaluation of psychic versus psychological explanations. *Journal of Parapsychology, 71*, 139. [U]
- Jacobson, N. S., et al. (1996). A component analysis of cognitive-behavioral treatment for depression. *Journal of Consulting and Clinical Psychology, 64*(2), 295. [P]
- Kahn, R. L., & Antonucci, T. C. (1980). Convoys over the life course: Attachment, roles, and social support. In P. B. Baltes & O. Brim (Eds.), *Life-span development and behavior* (Vol. 3). Academic Press. [W; pages vary by source]
- Karls, J. M., & Wandrei, K. E. (1994). *Person-in-environment system*. NASW Press. [U]
- Kocalevent, R.-D., et al. (2018). Social support in the general population: Standardization of the Oslo social support scale (OSSS-3). *BMC Psychology, 6*, 31. [P]
- Koerner, A. F., & Fitzpatrick, M. A. (2002). Toward a theory of family communication. *Communication Theory, 12*(1), 70. [C]
- Kross, E., Ayduk, O., & Mischel, W. (2005). When asking "why" does not hurt. *Psychological Science, 16*(9), 709. [P]
- Laurenceau, J.-P., Barrett, L. F., & Pietromonaco, P. R. (1998). Intimacy as an interpersonal process. *Journal of Personality and Social Psychology, 74*(5), 1238. [P]
- Legate, N., Ryan, R. M., & Weinstein, N. (2012). Is coming out always a "good thing"? *Social Psychological and Personality Science, 3*(2), 145. [U]
- Lejuez, C. W., et al. (2011). Ten year revision of the brief behavioral activation treatment for depression. *Behavior Modification, 35*(2), 111. [P]
- Lubben, J., et al. (2006). Performance of an abbreviated version of the Lubben Social Network Scale. *The Gerontologist, 46*(4), 503. [P]
- Malouff, J. M., Thorsteinsson, E. B., & Schutte, N. S. (2007). The efficacy of problem solving therapy in reducing mental and physical health problems. *Clinical Psychology Review, 27*(1), 46. [P]
- McGoldrick, M., Gerson, R., & Shellenberger, S. (1999). *Genograms in family assessment* (2nd ed.). Norton. [W]
- Miller, W. R., C'de Baca, J., Matthews, D. B., & Wilbourne, P. L. (2001). *Personal values card sort*. University of New Mexico. [U]
- Nezu, A. M., Nezu, C. M., & D'Zurilla, T. J. (2013). *Problem-solving therapy: A treatment manual*. Springer. [U]
- Nolen-Hoeksema, S., Wisco, B. E., & Lyubomirsky, S. (2008). Rethinking rumination. *Perspectives on Psychological Science, 3*(5), 400. [P]
- Oettingen, G. (2012). Future thought and behaviour change. *European Review of Social Psychology, 23*(1), 1. [U]
- Pinquart, M., & Forstmeier, S. (2012). Effects of reminiscence interventions on psychosocial outcomes. *Aging & Mental Health, 16*(5), 541. [P]
- Puchalski, C., & Romer, A. L. (2000). Taking a spiritual history allows clinicians to understand patients more fully. *Journal of Palliative Medicine, 3*(1), 129. [P]
- Ray, R. A., & Street, A. F. (2005). Ecomapping: An innovative research tool for nurses. *Journal of Advanced Nursing, 50*(5), 545. [P]
- Reis, H. T., & Shaver, P. (1988). Intimacy as an interpersonal process. In S. Duck (Ed.), *Handbook of personal relationships*. Wiley. [U]
- Richards, D. A., et al. (2016). Cost and outcome of behavioural activation versus cognitive behavioural therapy for depression (COBRA). *The Lancet, 388*, 871. [P]
- Rogers, M. M., et al. (2022). Technology-facilitated abuse in intimate relationships: A scoping review. *Trauma, Violence, & Abuse*. [C]
- Russell, D. W. (1996). UCLA Loneliness Scale (Version 3). *Journal of Personality Assessment, 66*(1), 20. [P]
- Saleebey, D. (1996). The strengths perspective in social work practice: Extensions and cautions. *Social Work, 41*(3), 296. [P]
- Sarason, I. G., et al. (1983). Assessing social support: The Social Support Questionnaire. *Journal of Personality and Social Psychology, 44*(1), 127. [U]
- Schleider, J. L., & Weisz, J. R. (2017). Little treatments, promising effects? Meta-analysis of single-session interventions for youth psychiatric problems. *JAACAP, 56*(2), 107. [P]
- Schleider, J. L., Dobias, M., Sung, J., Mumper, E., & Mullarkey, M. C. (2020). Acceptability and utility of an open-access, online single-session intervention platform for adolescent mental health. *JMIR Mental Health, 7*(6), e20513. https://doi.org/10.2196/20513 [W][P]
- Schleider, J. L., et al. (2022). A randomized trial of online single-session interventions for adolescent depression during COVID-19. *Nature Human Behaviour, 6*(2), 258. [P]
- Semetsky, I. (2005). Integrating tarot readings into counselling and psychotherapy. *Spirituality and Health International*. [C]
- Semetsky, I. (2006). Tarot as a projective technique. *Spirituality and Health International*. [C]
- Sherbourne, C. D., & Stewart, A. L. (1991). The MOS social support survey. *Social Science & Medicine, 32*(6), 705. [P]
- Sprecher, S., Treger, S., Wondra, J. D., Hilaire, N., & Wallpe, K. (2013). Taking turns: Reciprocal self-disclosure promotes liking in initial interactions. *Journal of Experimental Social Psychology*. [C]
- Sprecher, S., & Treger, S. (2015). The benefits of turn-taking reciprocal self-disclosure in get-acquainted interactions. *Personal Relationships*. [C]
- Stanley, B., & Brown, G. K. (2012). Safety planning intervention. *Cognitive and Behavioral Practice, 19*(2), 256. [U]
- Sulmasy, D. P. (2002). A biopsychosocial-spiritual model for the care of patients at the end of life. *The Gerontologist, 42*(suppl. 3), 24. [P]
- Wang, G., Wang, Y., & Gai, X. (2021). A meta-analysis of the effects of mental contrasting with implementation intentions on goal attainment. *Frontiers in Psychology, 12*, 565202. [P]
- Westerhof, G. J., & Bohlmeijer, E. T. (2014). Celebrating fifty years of research and applications in reminiscence and life review. *Journal of Aging Studies, 29*, 107. [P]
- White, M., & Epston, D. (1990). *Narrative means to therapeutic ends*. Norton. [U]
- Wilson, K. G., Sandoz, E. K., Kitchens, J., & Roberts, M. (2010). The Valued Living Questionnaire. *The Psychological Record, 60*(2), 249. [U]
- Woodlock, D. (2017). The abuse of technology in domestic violence and stalking. *Violence Against Women, 23*(5), 584. [P]
- Zimet, G. D., Dahlem, N. W., Zimet, S. G., & Farley, G. K. (1988). The Multidimensional Scale of Perceived Social Support. *Journal of Personality Assessment, 52*(1), 30 to 41. https://doi.org/10.1207/s15327752jpa5201_2 [W]

Product pages read in this pass: App Store listings for Agapé and Gottman Card Decks; getlasting.com/research; officialgamerules.org on We're Not Really Strangers; internetmatters.org on BeReal; Vodafone Digital Parenting on Locket; Greater Good in Action on the 36 questions. Pages that could not be opened: the PMC copy of Schleider et al. (2020), Wikipedia pages for BeReal, Locket and We're Not Really Strangers, and the EBSCO skill sheet on biopsychosocial-spiritual assessment.

## Decisions (2026-11-29)

1. Exchange: three messages, with the first answer committed (a hash sent with the question) so the first sender cannot change it after reading the reply. If the key never arrives, the reply stays "還沒打開". The limit is stated in the exchange screen.
2. Couple decks stay non-sexual in this app.
3. Family table mode allows younger family members present, light level only, with a "有孩子一起" switch; nothing is stored. Sealed exchange in family mode is 18+.
4. The four plain words (願望、最好的結果、阻礙、如果…就…) are used, citing mental contrasting with implementation intentions; the WOOP label is not used.
5. The support map stays scale-free; no MSPSS or scores.
