# Privacy

Murmur has no account and no analytics, and it keeps nothing of yours on any server. What you write and record stays on your device unless you agree to AI help or share something yourself. The only server Murmur can have is an optional relay for AI help (described below); it stores no text, and it does not exist until the owner deploys it (no address is set in this release, so no request is made to it). This page lists exactly what is stored, and every case in which text leaves the device.

## Stored on your device

| What | Where | How to remove |
|---|---|---|
| Voice measurements, check-ins, notes | IndexedDB `murmur` | About → Delete everything |
| Recordings (only if you keep them) | IndexedDB `murmur` | Delete one entry, or everything |
| 換角度 sessions: worry, topics, answers, ratings, heaviness before and after, plans | IndexedDB `murmur` | Delete one in Saved, or everything |
| Bedtime nights, kind things | IndexedDB `murmur` | Same |
| Language mirror texts and imports | IndexedDB `murmur-langlab` | Delete in the mirror, or everything |
| 一起玩 exchanges: your answer, the other person's answer, their nickname, cards left out for them | IndexedDB `murmur-modes` | Delete one exchange, stop exchanging with that person, or everything |
| Next-step paths you finished and saved: your answers and the next step you wrote | IndexedDB `murmur` (`paths`) | Delete one in Saved paths, or everything |
| 我身邊有什麼 (the support map): the nicknames, rings and kinds of help you entered | IndexedDB `murmur` (`supportMap`) | Remove one on the map, or everything |
| Optional learner's decision log | IndexedDB `murmur` (settings) | Delete everything |
| Language and other settings | IndexedDB `murmur` (settings) | Delete everything |
| Help-line region, calm-voice switch, dismissed notes | localStorage keys starting with `murmur-` | Delete everything |
| 找資源 (the resource finder): the place you typed, only if you tick "remember this place" | localStorage `murmur-resource-place` | Untick the box, or delete everything |
| AI conversation key (only if you add one) | IndexedDB `murmur` (settings), unencrypted | Delete everything |
| 「Murmur 記得的事」: two to four short notes kept after a saved 換角度 exercise (what mattered, which approach was used, a small step you chose). Never the text you wrote | IndexedDB `murmur` (`memory`) | Edit or delete one in About → What Murmur remembers, "Forget everything" there, switch memory off there, or delete everything |
| Mumu's check-ins and food ideas: the on/off switch, which of today's questions were answered or dismissed (not what you answered), your Vegetarian and Not spicy choices, the place whose food you chose, and the words you typed for things you do not eat | IndexedDB `murmur` (settings) | About → switch Mumu's check-ins off, clear the field in the food ideas, or delete everything |
| Your answer on the AI consent sheet, the switch for the free relay, and a random id used only to count the relay's daily allowance | IndexedDB `murmur` (settings) | About → "Ask me again before sending text", or delete everything |

Backups you export are unencrypted JSON files and contain your text, and the notes in 「Murmur 記得的事」. Keep them somewhere private. Saved next-step paths are in every backup. The support map holds other people's names, so it is in a backup only after you switch that on in the map.

The next-step paths, the next-step cards and the support map are never sent to an AI feature, and they are not part of the data donation, the 語言鏡, the journal search or 一起玩.

找資源 (the resource finder) keeps the need you picked, the place you typed and your two choices in memory only while it is open. The place is matched on your device against a list that ships with the app; typing it makes no request. Nothing from the finder goes to IndexedDB, a backup, an AI feature or the data donation, and the finder is never given your journal, 換角度 or voice text. In 家裡不安全 nothing is written anywhere, a remembered place is not used, moving around adds nothing to the browser history, and "Quick exit" replaces the page with a weather site. Calls and texts you make from any page can still appear in your phone's call log.

## What can leave the device

Nothing leaves unless you do one of the things below. With no relay configured (this release), the own-key switch off (the default) and no on-device model, the app makes no request to any other site.

### Sharing

- **Sharing a card or postcard**: only the image, through your phone's share sheet.
- **Saving the support map as a picture**: only when you press "Save as a picture". The image file holds the nicknames on the map; where it goes after that is up to you.
- **Links and phone numbers in 找資源**: a link opens the official site's own page with nothing filled in, and without a referrer. The place you typed is not in the link. If a later version offers a link with the place filled in, it is a separate second button under the line "Opening this sends the place you typed to that site"; no such link ships today. Calling or texting a line shares your phone number with that service. The finder's own data files are part of the app and come from the same host as the app, like every other app file.
- **The question exchange link**: only the question's number, plus an answer if you choose to share it.
- **An exchange link or QR code in 一起玩**: the card's id, the nickname you typed and your answer in sealed form, to the person you send it to, through the app you choose. Not to Murmur: the content sits in the part of the link after `#`, which a browser does not send to the website. The other person can keep what you send.

### AI features: who writes the adaptive wording, and what is sent

Murmur looks for a helper in a fixed order, and uses the first one that is available:

| Order | Helper | Where your text goes | When it is used |
|---|---|---|---|
| 1 | The browser's own on-device model | Nowhere. It runs on your device | When the browser has one for your language |
| 2 | Murmur's free relay (a Cloudflare Worker) | Through the relay to a model on Cloudflare Workers AI. The relay does not store or log the text; it keeps only counters (uses per random device id, per hashed network address and per day) that expire after two days. Cloudflare states that it does not use Workers AI content to train models and does not keep inputs or outputs after the request | Only when the owner has deployed the relay and set its address, you have said yes on the consent sheet, and today's free allowance is not used up. **In this release the address is empty, so this row never applies** |
| 3 | Your own Anthropic API key | Straight from your browser to `api.anthropic.com`, under its API data policy | When you turned on "Send text to Anthropic for AI features" in About, added a key, and said yes on the consent sheet |
| 4 | None | Nowhere | Otherwise: the fixed, reviewed text and the fallback questions, sample answers and card lines |

Before the first time any text would leave the device (rows 2 and 3) a consent sheet says what would be sent and where, once per kind of helper. A "no" is remembered, and the next helper in the list is used. About shows which helper is in use and has "Ask me again before sending text". AI wording exists in Traditional Chinese and English only; in other languages row 4 is always used.

What each feature sends, when a helper from row 2 or 3 is in use:

| Feature | What is sent | When | Which tap starts it |
|---|---|---|---|
| Reworded questions | The worry you wrote and its kinds | Once, when an exercise starts | Choosing an approach |
| One follow-up question | The worry, the question, and your answer to it | When you ask for it | 再深一點 (Go a little deeper) |
| A line that carries your words to another approach | The worry and the answer you last wrote | When you switch | 換個角度 (Try another angle), then an approach |
| Summary written for you | The worry and your answers in that exercise | At the end of the exercise | 先停在這裡 (Stop here for now) |
| Another line for the card | The worry and your answers in that exercise | When the offered lines run out | 換一句 (Try another line) |
| Short notes for 「Murmur 記得的事」 | The worry, your answers and the small step you wrote in that exercise | After you save the exercise, if memory is on | Save |
| AI conversation | What you type in that conversation, plus the worry and answers of that exercise | Each message | "Send", or one of the three choices under a reply |
| AI question on Today | Up to six of your most recent lines (answers and notes, including lines added to voice entries) | Once per tap | "Ask the AI for a question", only with your own key or the on-device model, and with a key only if the second switch "allow my recent lines to be sent" is also on. Never through the relay |

Mumu's check-ins and the food ideas make no request and are never sent to an AI feature. An answer to a check-in (how you slept, whether you ate) is used for the one reply on the screen and is not saved. If memory is on, the food ideas read the notes in 「Murmur 記得的事」 on your device, only to choose Vegetarian for you beforehand when a note mentions not eating meat; the screen says so and you can undo it.

Never sent by any feature: recordings, voice measurements, bedtime notes, language mirror imports, and the notes in 「Murmur 記得的事」. Text that matches the risk screen is never sent for reworded questions, follow-ups, summaries, card lines or notes, and nothing is remembered from an exercise where it matched; in the AI conversation a match pauses with help lines first, and the message is sent only if you choose to send it.
