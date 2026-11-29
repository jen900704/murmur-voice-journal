# Privacy

Murmur has no server of its own, no account and no analytics. What you write and record stays on your device unless you turn on an AI feature or share something yourself. This page lists exactly what is stored, and every case in which text leaves the device.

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
| AI conversation key (only if you add one) | IndexedDB `murmur` (settings), unencrypted | Delete everything |

Backups you export are unencrypted JSON files and contain your text. Keep them somewhere private. Saved next-step paths are in every backup. The support map holds other people's names, so it is in a backup only after you switch that on in the map.

The next-step paths, the next-step cards and the support map are never sent to an AI feature, and they are not part of the data donation, the 語言鏡, the journal search or 一起玩.

## What can leave the device

Nothing leaves unless you do one of the things below. With the AI switch off (the default) and no on-device model, the app makes no request to any other site.

### Sharing

- **Sharing a card or postcard**: only the image, through your phone's share sheet.
- **Saving the support map as a picture**: only when you press "Save as a picture". The image file holds the nicknames on the map; where it goes after that is up to you.
- **The question exchange link**: only the question's number, plus an answer if you choose to share it.
- **An exchange link or QR code in 一起玩**: the card's id, the nickname you typed and your answer in sealed form, to the person you send it to, through the app you choose. Not to Murmur: the content sits in the part of the link after `#`, which a browser does not send to the website. The other person can keep what you send.

### AI features: what is sent to Anthropic

All of these need the switch "Send text to Anthropic for AI features" in About and your own API key. Requests go straight from your browser to `api.anthropic.com`; Murmur has no server in between. When the browser has its own on-device model, that is used instead and nothing is sent.

| Feature | Code | What is sent | When | Which tap starts it |
|---|---|---|---|---|
| Reworded questions | `adaptQuestions` | The worry you wrote and its kinds | Once, when an exercise starts | Choosing an approach, with the AI switch on |
| One follow-up question | `followUp` | The worry, the question, and your answer to it | After an answer | Continuing to the next question |
| Summary written for you | `personalSummary` | The worry and your answers in that exercise | At the end of the exercise | Reaching the summary |
| AI conversation | `createAiChat` | What you type in that conversation, plus the worry and answers of that exercise | Each message | "Send" in the conversation |
| AI question on Today | `personalQuestion` | Up to six of your most recent lines (answers and notes, including lines added to voice entries) | Once per tap | "Ask the AI for a question", and only if the second switch "allow my recent lines to be sent" is also on |

Never sent by any feature: recordings, voice measurements, bedtime notes and language mirror imports. Text that matches the risk screen is left out of the AI question on Today and of reworded questions; in the AI conversation a match pauses with help lines first, and the message is sent only if you choose to send it.

## The research modules

`lab/` and `infra/` are for studying the app. They run on scripted or synthetic data and public research datasets, and never receive anyone's journal.
