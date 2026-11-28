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

## Limits

- This is not therapy and does not replace a counselor. Only techniques reasonable to try alone are included.
- A worry can feel heavier after looking at it closely; that is common and the app says so.
- The risk screen is a coarse net. Help lines are one tap away on every step. `tests/safety.test.mjs` pins what it must catch and must let pass, and prints a short list of lines it is known to miss.

## Professional ethics references

The owner is a student in a clinical mental health counseling program, so the ACA Code of Ethics (2014) applies to how this project presents itself. The panel pointed to these parts. The section numbers are from the reviewers' notes and still have to be checked against the text of the code before they are cited anywhere else.

- **C.4.a (accurate representation of credentials), to be checked.** The app says who made it: a graduate student, not a licensed counselor or psychologist.
- **C.6.c (media presentations), to be checked.** Material offered through an app should rest on the professional literature and should not lead the reader to think a counseling relationship exists. This is why every approach is written as psychoeducation, with sources, and why the wording rules in [wording-and-law.md](wording-and-law.md) keep service words out.
- **F.5 (student and supervisee responsibilities), to be checked.** A student project stays inside what the student is trained and supervised to do. Anything that would put the owner in the position of responding to other people's crises (a live social feature, for example) waits for sign-off from a licensed supervisor and the program.
- **Section G (research and publication), to be checked.** Any study that uses the app (the voice self-study, the content-validity panel, donated data) follows the research sections: review, consent, and honest reporting, including results that did not work.
