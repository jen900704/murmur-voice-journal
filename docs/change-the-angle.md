# Change the angle (換角度): design notes

換角度 is the center of Murmur. A person writes down one worry and looks at it through one of 14 counseling approaches, one short set of questions at a time. Everything else in the app (voice journal, language mirror, bedtime ritual) supports it.

This page explains what each part does, why it is there, what is measured, and what it cannot claim. It is psychoeducation for self-reflection, not counseling.

## The flow

1. **Name the worry.** One or two sentences, and one or more kinds of worry (work or school, relationships, family, self, loss, other). Optionally, how heavy it feels right now, 0 to 10.
2. **Choose an angle.** Three ways: a compact list that puts the approaches often used for that kind of worry first, a random draw, or three side by side. When the person's own words carry a cue for an approach (for example 應該 / should, 一直想 / can't stop thinking, 從小 / since I was a kid), the angle is suggested with the exact words that matched. When nothing matches, nothing is suggested.
3. **Three or four questions in that approach's style.** "Not sure" is a fine answer and is never quoted back. When the worry is a loss, the five approaches allowed for loss use wording written for loss (see below).
4. **Optional change of distance.** What would you tell a good friend in this spot, or how might this look a year from now. Not offered by default for loss.
5. **Summary.** Each question with the person's answer verbatim, the approach's perspective in a few plain sentences, something small to try, key ideas, and what this approach can miss. No sentences are built around the person's answers.
6. **How heavy now.** The same 0 to 10 question again. The change is shown as it is ("7 → 5"); heavier or unchanged is described as common, never as failure.
7. **A card to keep.** A small picture drawn from what the person wrote, with a short animation.
8. **A small plan.** Optionally, when to try the small thing ("before the next meeting"). The next visit, at least half a day later, asks once: tried it, not yet, or not for me.
9. **Same worry, another angle.** Earlier looks at a similar worry are listed, and what this angle brought up that the earlier one did not.
10. **A next step, if wanted.** Under the summary, and on the 換角度 home, one line asks "想往下一步走？". It opens the next-step tools described below. Nothing there is required and nothing is carried over without the person choosing it.

## Arriving from Today

Most exercises now start on Today, not on this tab. The person answers one question in the composer (typed or spoken), presses 下一步, and takes the 換角度 door. The entry is saved once, and the exercise opens on the worry screen with those words already in the field and the kinds of worry chosen from the nine-grid area (work or study maps to work; people and love to relationships; family to family; body and sleep and myself to self; money, small things and "not sure" to other). The worry screen still comes first, so the words can be changed and the risk screen runs there as it always has. Suggestions then read the same words as before; nothing new is inferred from the area beyond the kind of worry.

Reason: asking for a worry in one place and a journal entry in another made each feel like a task. One act now feeds the exercise, the word marks and the voice measures.

## Why each part is there

| Part | Idea it borrows | Source |
|---|---|---|
| Several approaches on one worry | Flexibility: fitting the way of coping to the situation, rather than one fixed strategy | Bonanno & Burton (2013), *Perspectives on Psychological Science*; Kashdan & Rottenberg (2010), *Clinical Psychology Review* |
| Before and after heaviness | Belief and distress ratings before and after a thought record | Standard in cognitive therapy (Beck, 2011, *Cognitive Behavior Therapy: Basics and Beyond*) |
| Changing distance | Self-distancing and third-person self-talk reduce distress and support wiser reasoning; temporal distancing ("this too shall pass") lowers distress | Kross & Ayduk (2017), *Advances in Experimental Social Psychology*; Grossmann & Kross (2014), *Psychological Science*; Moser et al. (2017), *Scientific Reports*; Bruehlman-Senecal & Ayduk (2015), *JPSP* |
| Writing it out in one's own words | Expressive writing | Pennebaker & Beall (1986); Frattaroli (2006) meta-analysis |
| One short, complete session | Single-session interventions | Schleider & Weisz (2017), *JAACAP* |
| A small plan ("I'll try it when ...") | Implementation intentions | Gollwitzer & Sheeran (2006), *Advances in Experimental Social Psychology* |
| The 14 approaches and their questions | Each approach's core questions | Corey, *Theory and Practice of Counseling and Psychotherapy* |
| Disputing questions in the REBT angle | Disputing tests a demand with questions; the person writes the answer | Ellis; DiGiuseppe, Doyle, Dryden & Backx (2014), *A Practitioner's Guide to Rational Emotive Behavior Therapy* |
| "How would you write the thought now" | The last column of a thought record, with no set conclusion | J. Beck (2011) |
| Wording for loss | Grieving and getting on with daily life take turns; a bond with the person can continue | Stroebe & Schut (1999), *Death Studies*; Klass, Silverman & Nickman (1996), *Continuing Bonds* |

## Clinical wording changes (2026-11-28)

A review from the clinical counseling seat of the expert panel led to these changes in `js/lenses.js`.

**Two scales that run opposite ways.** Heaviness runs from 0 (light) to 10 (very heavy). The solution-focused scaling question runs from 0 (nothing like what the person wants) to 10 (satisfied). The scaling question now names both ends in its own text and says that higher is better here, its step carries `ends` labels that are drawn under the 0 to 10 buttons, and its short form on the summary reads "10 is satisfied". The two numbers are never averaged, compared or drawn on one axis.

**REBT no longer supplies a belief.** The fourth question used to hand over a replacement sentence ("I would really like ..., and if not, I am not a failure"). It now asks three disputing questions and leaves the answer to the person: what would actually happen, is that unbearable or very unpleasant and survivable, and does one thing not done make a whole person a failure. The third question is worded to fit demands on oneself and demands on other people. The small thing to try asks one of the three questions in the moment, in place of swapping "must" for "would like". Finding that the "should" still holds after checking is named as a valid answer, because some demands are duties a person values or point to real unfairness.

**REBT asks for the feeling before the belief.** The order is now A, C, B, D: the event, then the feeling and what the person did, then the belief, then the three disputing questions. This is the usual order in REBT practice: the consequence is what a person notices first, and the belief is found by looking between the event and the consequence. The C question was reworded to stand on its own ("After it happened, how did you feel, and what did you do?"), since it no longer follows the belief. The B question keeps its wording and adds two examples next to "should" and "must": "I can't stand ..." and "I am a failure", the other two forms the disputing questions test. Short forms, the summary rows and the content review follow the new order.

**Content versions on saved exercises.** A saved exercise stores its answers by position, so changing the order of a lens's questions would put old answers under the wrong labels. Three things in `js/lenses.js` prevent that:

- A lens whose order has changed has a `contentVersion` (REBT is at 2; a lens without one is at 1), an `id` on each step (REBT: `a`, `c`, `b`, `d`), and `stepOrders`, which lists the step ids of each earlier version (REBT version 1: `a`, `b`, `c`, `d`).
- A newly saved exercise stores `contentVersion` and, when the lens has step ids, `stepIds` in the order asked. `cleanSession` in `js/validate.js` keeps both fields from a backup and reads a session without `contentVersion` as version 1. Nothing already saved is rewritten.
- `lensForSession(lens, session)` returns the lens with its steps in the order that session answered them, so `answers[i]` still belongs to `steps[i]`. It uses the session's `stepIds` when they are all known steps of the lens, otherwise the session's version in `stepOrders`. A version or id the app does not know falls back to the current order. The saved-exercise list (`js/lens-view.js`) and the search detail view (`js/search.js`) read saved sessions through it, after `lensForTopics`.

An REBT exercise saved before this change shows its answers as it always did: event, belief, feeling, disputing, each under its own label. The wording of a label or question is the current one; only the order is kept per version. The passage ids used by the AI conversation (`rebt.why2` for the belief, `rebt.why3` for the consequence) are numbered by a step's place in version 1 (`firstStepNumber`), so they did not move. The donation export lists `contentVersion` next to each exercise's answers.

To reorder another lens later: give its steps ids, add the old order to `stepOrders` under the old version, raise `contentVersion`, and reorder its `shorts` in `SUMMARY_TEXT` and any `{n}` placeholders.

**The cognitive angle no longer scripts a self-statement.** The small thing to try used to give a ready coping sentence. The angle now ends with a fourth question, "把兩邊的證據放在一起，現在你會怎麼寫這個想法？", and says outright that "還是覺得原本的想法是對的" is an acceptable answer. The small thing to try repeats the same three moves on a later thought. Exercises saved before this change show the fourth question as left open.

**Wording for loss.** Five approaches are offered for a loss (person-centered, mindfulness and acceptance, family systems, psychoanalytic, feminist). When loss is among the kinds of worry, `lensForTopics(lens, topics)` returns the same approach with questions written for loss. There is no separate "grief approach" and no new name: each approach keeps its questions' intent and order. The wording makes room for remembering, for what the person wants to keep, and for both grieving and ordinary tasks. The psychoanalytic first question no longer asks "when have you felt this before"; for loss it asks what comes to mind most often when thinking of the person. One line (`LOSS_NOTE`) says that grief has no timetable and that missing someone and getting on with the day take turns. The wording describes; it does not promise that anything gets easier.

**No average change in heaviness per approach.** The look-back list used to show one (`meanShift` in `js/lookback.js`). It was removed: with a few sessions per approach, a lower number after a high start is mostly regression to the mean, the second rating is given seconds after supportive text, and an average invites reading it as "this approach works for me". The counts (lighter, same, heavier) and the helpfulness average (from three ratings) stay.

**Where the loss wording is read.** `js/lens-view.js` reads questions, short forms and the small thing to try through `lensForTopics` (its `worded()` helper) on the question screens, the summary, saved exercises and the text sent to a model, and shows `lossNote` under the small thing to try. The object from `lensById` is still the one used for identity (id, colour, place in the list).

## The card picture

`js/scene.js` reads a scene from the person's own words:

- **Setting** from the kind of worry (a desk by a window for work, a bench for relationships, a roof for family, a path for self, a candle for loss).
- **Weather** from how heavy the words are (rain, clouds, sun behind clouds, sun). When the person says it feels lighter afterwards, the sky opens a little.
- **Up to three objects** they actually mentioned, in the order they wrote them (an exam becomes a book, 主管 a laptop, tea a cup, the sea waves), and a small companion. A cat or dog they mention becomes the companion.
- **A small glyph** for the approach (a book for narrative, a leaf for acceptance, an empty chair for Gestalt).

Every element keeps the word it came from, and the card can say so: "the rain is from 好累". Only an allowlist of everyday objects can be drawn. If the text trips the risk screen, nothing is read from it and the card is a quiet night scene. The animation (clouds drift aside, the companion hops, a few sparkles) is wrapped in `prefers-reduced-motion`, and saved images are still.

## Explainable suggestions

`js/lens-insight.js` holds hand-written cue lists per approach, in Chinese and English, drawn from what each approach listens for. A suggestion is always shown with the matched words in context. Cues are hints, not a classifier: they will miss indirect wording and can match ordinary text. They never override the topic rules (for example, only grief-suited approaches for loss) and never touch the optional bandit, which keeps its own logged propensities.

## When a language model helps

Fixed questions read the same for everyone. When a model is available, `js/lens-llm.js` lets the exercise follow the person:

- **Questions reworded for this worry**, same intent and order as the approach's own questions.
- **One optional follow-up** after an answer, picking up an exact phrase the person wrote.
- **A closing written for this situation**: how the approach would look at it (explained only from Murmur's reviewed passages, with passage ids), one small thing to try, and the card's picture and line.

Where it runs: the browser's on-device model when one exists for the language (nothing leaves the device), otherwise the person's own API key if they turned the AI option on (the text of this one exercise is sent, and the screen says so first, with a switch back to the fixed version), otherwise nowhere: the fixed content is used.

What keeps it safe:

- No call at all when the risk screen matches.
- The person's text is fenced as data and cannot act as instructions.
- Every system prompt tells the model to return an empty object when the text suggests danger. This is a second net for wording the risk screen does not know, and an empty object means the fixed text is shown.
- Every reply is parsed and checked field by field: length, a question mark where a question is expected, no praise, no diagnosis words, no em dashes, and the risk screen again in its stricter reading (a denied mention such as "你不想死" also fails).
- Every quoted phrase must be an exact piece of what the person wrote, in any of the marks a model may use: 「」, 『』, straight and curly double quotes, straight and curly single quotes.
- The perspective and the small thing to try pass a deny list that does not depend on the risk screen. Anything about medication or doses, alcohol, fasting or skipping meals, contacting or confronting a particular person, or ending or staying in a relationship or a job is dropped. The list is wide on purpose: a dropped sentence is replaced by reviewed wording.
- Pictures come only from the allowlist, each tied to a word the person wrote.
- A field that fails is replaced by the fixed text, not shown. Replies are cached so reopening shows the same words.

Tests with a mocked model cover each check (`tests/llm.test.mjs`, `lab/eval/llm/run.mjs`). The mock shows the checks hold against replies written to break them. How often a real model follows the risk instruction is not yet measured.

## What is measured

All on the device, nothing sent anywhere.

- Heaviness before and after, per session and per approach.
- The 1 to 5 helpfulness rating (also the optional bandit's reward).
- What one approach's answers contain that another approach's answers on the same worry do not (character-bigram overlap).
- Share of first-person words before and after the distancing step, shown only as an observation.

With one person's data these are descriptions, not evidence that anything works. No percentages or trends are shown for very few sessions.

## Next-step tools and the support map

換角度 ends with a way of looking at a worry. Some people then want to do something about it, sort out what matters, or think about who is around them. These tools are for that. They are stages of the 換角度 tab, not a tab of their own. The design brief is [design-modes.md](design-modes.md), sections 2 and 3, with its decisions of 2026-11-29; the code is in `js/paths/` and `js/support-map*.js` ([architecture.md](architecture.md) has the file list).

### How the citations below were checked

The marks are the ones from design-modes.md and mean the same here.

- **[P]** Matched in PubMed by journal, year, volume, first page and first author. Title wording is from memory.
- **[W]** Confirmed on a web page read for the brief.
- **[C]** Found in the Consensus paper index with matching title, authors, year and journal. Volume and pages not checked.
- **[U]** Not checked. Written from memory. Check before citing in public.

Full references are in the reference list of design-modes.md.

### The quiz

One question, "現在比較想要什麼？", with five answers: do something (動一動), understand it (弄懂), feel it or be steadied (感受), look back (回頭看), reach someone (找個人). "Do something" asks one more thing: a clear problem, a wish, or low and stuck. Then one place is shown as suggested, with the reason in the words the person tapped, and every other place is listed on the same screen. The mapping is a written table (`TABLE` in `js/paths/quiz.js`), the same for everyone. It is not learned and reads nothing the person has written. The word is "suggested", never "recommended for you".

| Choice | Suggested | Also shown |
|---|---|---|
| Do something, one clear problem | Solve one problem | One small action, Wish to plan |
| Do something, a wish or a goal | Wish to plan | One small action |
| Do something, low and stuck | One small action | Solve one problem |
| Understand it | 換角度 | What matters to me |
| Feel it | 好慌, Write it out | Next-step cards |
| Look back | Looking back | Write it out |
| Reach someone | The support map | Help lines and resources |

The brief's table also lists "One complete sitting" and the relationship modes. The first is not built. The second (一起玩) has its own door on the 換角度 home and is kept apart from these tools on purpose: the support map must not be reachable from couple mode.

### 下一步卡 (next-step cards)

A deck of 18 cards drawn at random. A card has a flat 圓方 picture, one word, one open question and one small step that leads to a path.

| Decision | Why | Source |
|---|---|---|
| Cards carry questions and small steps, never a statement about the person or the future | Vague statements are easily accepted as personally accurate (the Barnum effect). A question cannot be "accurate" | Forer (1949) [U]; Ivtzan (2007) [U] |
| One line on every screen of the draw: these are prompts for reflection, not prediction | There is no controlled evidence that card readings improve any outcome. What exists is small and descriptive | Hofer (2009), a thesis with four interviewees [W]; Semetsky (2005) [C], (2006) [C] |
| Unlimited redraw, and all cards can be turned face up and chosen | So no draw feels fated | Design choice |
| No reversed or dark cards, no borrowed names or images; the word 塔羅 is not used | The feature is play with prompts, in the tradition of card prompts counselors use to open a conversation | Miller et al. (2001), the values card sort [U] |
| Drawn with `crypto.getRandomValues`, and "how this card was picked" is one tap away | The draw reads nothing the person wrote, and says so | Design choice |
| After a low mood rating or a risk pause, only cards about what is here right now are out, with no flip | The same quiet rule as the rest of the app | Design choice |

`tests/paths.test.mjs` runs every card, in both languages, through a pattern for statements about the person or the future, a banned-word list, the advice deny list of `js/lens-llm.js`, `NEVER_ASK` and the risk screen.

### The paths

Each path is one short sitting, on the device, named after what the person does. The name of the therapy a path borrows from appears only in its closing note. Each ends with one concrete next step in the person's own words, shown as labelled quotations and never built into a sentence, then two fixed notes (what it borrows from, what it cannot do), then ways on to 換角度, the help lines and the support map. A path is saved only when the person presses save. The next visit, at least half a day later, asks once about the saved step: tried it, not yet, or not for me.

| Path | What the person does | Borrows from | Limit stated in the app |
|---|---|---|---|
| Solve one problem (解一個問題) | One sentence for the problem; how much of it can change; what "a bit better" looks like; at least three options without judging; one good point and one cost each; pick one; the first step and when | The stages of problem solving: D'Zurilla & Goldfried (1971) [P]; D'Zurilla & Nezu (2007) [U]; Nezu, Nezu & D'Zurilla (2013) [U]. Meta-analyses of problem-solving therapy as a treatment: Malouff et al. (2007) [P]; Cuijpers et al. (2018) [P] | Those trials tested a treatment led by trained people over several sessions. A worksheet filled in alone is not that. When the answer is "nothing can change right now", the path says that some things are not problems to solve and offers 換角度 or writing |
| One small action (一個小行動) | An area of life; what matters there; up to three things from easy to harder; pick one; when; optionally what could get in the way and a way around it | Behavioural activation: Jacobson et al. (1996) [P]; Lejuez et al. (2011) [P]; Ekers et al. (2014) [P]; Richards et al. (2016) [P]. The three-activity ladder with an obstacle and a way around it: Schleider et al. (2020) [W] | The evidence is for treatment of depression, led by a person. The app does not say the path treats anything |
| Wish to plan (願望到計畫) | 願望、最好的結果、阻礙、如果…就… | Mental contrasting with implementation intentions: Oettingen (2012) [U]; Gollwitzer (1999) [U]; Gollwitzer & Sheeran (2006) [U]; meta-analysis Wang et al. (2021) [P] | Built for wishes that are feasible. Seeing that a wish is not feasible and putting it down is offered as a complete ending. The studies measured reaching goals, not mood. The label WOOP is not used (decision 4) |
| What matters to me (我在乎什麼) | Sort 20 of Murmur's own cards into very, somewhat, not now; choose up to three; say in words how close last week came to each; pick one; one small thing this week | Values work in acceptance and commitment therapy: Hayes, Strosahl & Wilson (2012) [U]; importance and action looked at separately: Wilson et al. (2010) [U]; the card-sort format: Miller et al. (2001) [U]; meta-analysis of ACT: A-Tjak et al. (2015) [P] | The cards are Murmur's own and no questionnaire is reproduced. Nothing is scored: the "how close" answer is one of three words and is never turned into a number |
| Looking back (回頭看) | Opt in first. A period; three or four chapters; a high point; a turning point; optionally a hard stretch and what helped; what this says about what matters now; one small thing this week | Life review: Butler (1963) [P]; Westerhof & Bohlmeijer (2014) [P]; meta-analyses Bohlmeijer et al. (2007) [P]; Pinquart & Forstmeier (2012) [P]; narrative practice: White & Epston (1990) [U]; the life story interview: McAdams [U] | Most of the evidence is with older adults and with a person leading. This is reflection; a counselor is the place for working through trauma |

**Why Looking back is held back.** Going over the past can turn into brooding (Nolen-Hoeksema et al., 2008 [P]). So its questions ask what happened and what helped, from a step back, and none asks "why" (Kross et al., 2005 [P]); the hard-stretch question is optional and its skip button comes before the field. The path is never suggested unprompted. It is put away, with the reason shown, for 36 hours after a mood rating of 2 or lower, for 36 hours after a pause on the risk screen, and from 20:00 to 04:00 (the hours of the bedtime ritual, which is offered instead). A pause on the risk screen inside the path stops it: the person sees the help lines first, then steadier choices, and nothing is saved. `lookBackHeld` in `js/paths/quiz.js` is the whole rule.

"One complete sitting" from the brief (after Schleider's single-session programs) is deferred. Its evidence is with adolescents, and its example stories need the content panel.

### 我身邊有什麼 (the support map)

A picture of who and what is around the person, and a list of who helps with what.

| Part | Idea it borrows | Source |
|---|---|---|
| Three rings: closest, closer, a little further out | The social convoy: the people who travel with a person through life, placed by closeness | Kahn & Antonucci (1980) [W; page ranges differ between reference lists]; Antonucci, Ajrouch & Birditt (2014) [P][W] |
| A circle for a person, a square for a place, group or service | The ecomap's drawing convention, which is also the app's 圓方 | Hartman (1978) [W for the article and year; U for volume and pages]; used as a research tool, Ray & Street (2005) [P] |
| Four kinds of help: someone to talk to, practical help, advice, good company | The kinds of support in the support literature | Cohen & Wills (1985) [P]; Sherbourne & Stewart (1991) [P] |
| Optional prompts, one at a time ("Who would notice if you had a rough week?") | Sources of support, places and services, meaning, language | The sources named in the MSPSS: Zimet et al. (1988) [W]; ecomap; person-in-environment: Karls & Wandrei (1994) [U]; FICA and HOPE: Puchalski & Romer (2000) [P], Anandarajah & Hight (2001) [P] |
| Why it is worth a screen at all | Social ties are linked to health and survival | Holt-Lunstad et al. (2010) [P] |

What it does not do, on purpose:

- **No score, total, label or comparison**, and no questionnaire (decision 5: the map stays scale-free). A number would read as an assessment. An empty kind of help reads "nobody here yet" and links to the help lines.
- **No family tree.** A genogram (McGoldrick, Gerson & Shellenberger, 1999 [W]) holds illness and family history, which is health information about other people.
- **No service words.** In the app it is "我身邊有什麼" and "who and what is around me", never an assessment, intake or screening.
- **Not asked directly:** safety at home, substance use, health, religion.

Where the map lives: one IndexedDB store on the device. It holds other people's names, so it is not read by any AI feature, the data donation, the 語言鏡, the journal search or 一起玩, and it goes into a backup file only when the person switches that on, next to a line that the file is not encrypted. It can be put away with one tap and stays put away until opened. A nickname goes through the risk screen like any other text. The picture can be saved as a PNG; a name that the stricter risk reading stops is left off the saved picture.

A gap in the brief still stands: no single review listing everything counselors and social workers gather was verified, so the prompt list should be checked against the owner's course texts and by the content panel in plan-next Step 2.

## Limits

- This is not therapy and does not replace a counselor. Only techniques reasonable to try alone are included.
- The next-step paths, the cards and the support map have not been through the expert content-validity panel yet (plan-next Step 2). The brief placed them after that step; they were built first at the owner's request, and their text should go to the same panel.
- A worry can feel heavier after looking at it closely; that is common and the app says so.
- The risk screen is a coarse net. Help lines are one tap away on every step. `tests/safety.test.mjs` pins what it must catch and must let pass, and prints a short list of lines it is known to miss.

## Professional ethics references

The owner is a student in a clinical mental health counseling program, so the ACA Code of Ethics (2014) applies to how this project presents itself. The panel pointed to these parts. The section numbers are from the reviewers' notes and still have to be checked against the text of the code before they are cited anywhere else.

- **C.4.a (accurate representation of credentials), to be checked.** The app says who made it: a graduate student, not a licensed counselor or psychologist.
- **C.6.c (media presentations), to be checked.** Material offered through an app should rest on the professional literature and should not lead the reader to think a counseling relationship exists. This is why every approach is written as psychoeducation, with sources, and why the wording rules in [wording-and-law.md](wording-and-law.md) keep service words out.
- **F.5 (student and supervisee responsibilities), to be checked.** A student project stays inside what the student is trained and supervised to do. Anything that would put the owner in the position of responding to other people's crises (a live social feature, for example) waits for sign-off from a licensed supervisor and the program.
- **Section G (research and publication), to be checked.** Any study that uses the app (the voice self-study, the content-validity panel, donated data) follows the research sections: review, consent, and honest reporting, including results that did not work.
