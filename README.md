# Murmur · 低語日記

**One line a day, three ways to look at it: another angle from 14 counseling approaches, the clues in your own words, and your voice. Private, on your own phone.**

**Try it:** https://jen900704.github.io/murmur-voice-journal/ (add it to your home screen and it works offline)

[Try it](https://jen900704.github.io/murmur-voice-journal/) · [Demo video (English)](docs/demo/demo-en.mp4) · [示範影片（中文）](docs/demo/demo-zh.mp4) · [Privacy](PRIVACY.md) · [中文說明](#中文說明)

> **Not therapy, not for emergencies.** Murmur is psychoeducation for self-reflection. If you are not safe right now, contact local emergency services or find a help line at [findahelpline.com](https://findahelpline.com). Inside the app, help lines for your region are one tap away on every screen.

<p><img src="docs/screens.png" width="880" alt="Four screens of Murmur on a phone, in English. Today: Mumu, a small cloud with a sprout, sits on green hills under a sun, above the question What would you like to talk about? and nine areas to pick from. A question in the narrative approach, 2 of 3, with a typed answer. The summary: a keepsake card drawn from the answers, the person's own words quoted back, and the clues found in them. The language mirror: a typed sentence with the counted words marked, and a count for each of seven kinds of words."></p>

<p><img src="docs/cards.gif" width="820" alt="Three keepsake cards arriving one after another, each drawn from what a person wrote: a laptop and a clock under a sun for a work worry; a house, a bowl of tea and a cat under drifting fog for a family worry, with its line in Chinese; a heart, the sea, a letter and a small bird for a loss. Mumu sits at the bottom of each card, and the person's own line is printed beside the picture."></p>

Two-minute silent walkthroughs with captions:

<p>
<a href="docs/demo/demo-en.mp4"><img src="docs/demo/demo-en-poster.png" width="260" alt="Poster frame of the English demo video. Opens the video."></a>
<a href="docs/demo/demo-zh.mp4"><img src="docs/demo/demo-zh-poster.png" width="260" alt="中文示範影片的封面畫面。點一下開啟影片。"></a>
</p>

## Why

Most self-help apps offer one way of looking at a problem. Counselors learn many, because what helps depends on the person and the situation. Murmur lets anyone try several of those ways on the same worry and notice which one opens something up, while being clear that this is psychoeducation for self-reflection, not therapy.

## What it does

- **換角度 (another angle).** Write down a worry, pick one of 14 counseling approaches (psychoanalytic, Adlerian, existential, person-centered, Gestalt, behavioral, acceptance, REBT, cognitive, reality, feminist, solution-focused, narrative, family systems), and answer three short questions in that approach's style. You get back your own words, the approach's perspective, one small thing to try, and a keepsake card whose picture is drawn from what you wrote.
- **語言鏡 (language mirror).** Shows which of your words were counted, in seven kinds, with the exact words behind every number. It is for self-reflection, not assessment, and shows no personality scores.
- **Voice journal.** Speak for about 30 seconds and see pitch, pace, pauses and voice regularity next to your own usual range. Audio is analyzed in the browser and never uploaded.
- **Today.** One small question a day, answered by typing or speaking once. The same line then opens all three views.
- **Mumu checks in.** Now and then Mumu asks one small thing: how you slept, whether you have eaten, or, late at night, says that stopping here is fine. At most twice a day, one tap to answer or put away, and one switch turns it off. Answers are not stored and there are no streaks. "Help me think of something to eat" offers one everyday dish at a time for where you are (Taiwan, the United States, Japan, Spain, Mexico or elsewhere), with a few simple filters, and never talks about amounts, nutrition or body size.
- **Bedtime ritual.** Set a worry down, note one kind thing you did for yourself, and listen to a short wind-down track. No streaks.
- **Too much right now.** Breathing, grounding and self-compassion phrases, one tap from any screen, next to the help lines.
- **Five-word card, next-step paths, a support map, gentle recommendations, a resource finder** and other small tools around the core.
- **Five languages:** Traditional Chinese, Simplified Chinese, English, Japanese and Spanish.
- **Works offline** as an installable web app.

## Design thinking

- **Your words, not templates.** Summaries quote what you wrote. The app does not build sentences around your answers or tell you what you feel.
- **Does not stop short, and does not press.** After the last question you choose to go a little deeper, try another angle, or stop. Every written question can be skipped or approached more gently. A card is drawn only after you have seen its line and said it sounds like you.
- **No praise, no diagnosis, no scores for a person.** Nothing in the app ranks a mood, counts a streak or compares you with anyone.
- **Explainable.** When an angle is suggested, you see the words that suggested it. Every number in the language mirror opens to the words behind it.
- **Safe by default.** Every free-text field goes through a risk screen that pauses with help lines for the person's region. Nothing is deleted, and help stays one tap away without being pushed.
- **Remembers a little, in the open.** Murmur can keep a few short notes on your device, never your own text. You can read, edit or delete each one, or switch memory off.
- **Quiet visual language.** A flat, calm design with one small character, Mumu the cloud, who never shows a sad face and is never tied to a score.

The research behind the project sits at the meeting point of counseling theory, language analysis and speech measurement. The voice measures were checked against Praat on recorded human speech under a protocol fixed before the analysis, and the app reports where they agree and where they fall short. The language categories were compared with human emotion labels. The AI conversation was tested with scripted dialogues for safety and for staying within each approach.

## Privacy

- No account, no analytics, no remote fonts, and no server that stores anything of yours.
- What you write and record stays on your device, in the browser's own storage, and can be exported or deleted at any time.
- Text leaves the device only if you share something yourself or turn on an AI feature and agree on its consent sheet. AI features are off by default.
- Recordings and voice measurements are never sent anywhere.

The full list of what is stored and what can leave the device is in [PRIVACY.md](PRIVACY.md).

## Quality

The private source repository carries unit tests, about 240 end-to-end browser tests in Chromium and WebKit, and accessibility checks on every screen. This repository holds only the built site that GitHub Pages serves.

## Author and source

Murmur was designed, researched and built by **Hsiang-Chen (Jen) Yeh**, sole author.

Source code is private; available to reviewers on request. Please open an issue in this repository to ask.

Copyright (c) 2026 Hsiang-Chen Yeh. All rights reserved. See [LICENSE](LICENSE). The bundled fonts and word lists keep their own open licences, which are included next to them (`fonts/OFL-*.txt`, `data/*/NOTICE.txt`).

## 中文說明

**Murmur 低語日記：每天寫一句或說幾句話，用三種方式看它：從 14 個諮商學派換個角度、看看自己用了哪些字、聽聽自己的聲音。資料留在你自己的手機上。**

**試用：** https://jen900704.github.io/murmur-voice-journal/ （加到主畫面後可以離線使用）

> **這不是心理治療，也不能用在緊急狀況。** Murmur 是用來自我覺察的心理教育工具。如果你現在不安全，請聯絡當地的緊急電話；App 的每個畫面右上角都能一鍵找到所在地區的求助專線（台灣：1925、113、110）。

**功能**

- **換角度。** 寫下一件心事，從 14 個諮商學派中選一個，回答三個小問題。你會拿回自己寫的話、這個學派的看法、一件可以試試的小事，還有一張依照你寫的內容畫出來的卡片。
- **語言鏡。** 看看自己用了哪些字，每個數字都能點開看是哪些字。這是自我覺察，不是評估，也沒有人格分數。
- **聲音日記。** 說大約 30 秒，看音高、語速、停頓和聲音規律度跟自己平常的範圍相比如何。聲音只在瀏覽器裡分析，不會上傳。
- **今天。** 每天一個小問題，打字或說話都可以，寫一次就能用三種方式看。
- **Mumu 的關心。** Mumu 偶爾問一句：昨晚睡得還好嗎、吃飯了嗎，或在很晚的時候說一聲今天到這裡也可以。一天最多兩次，點一下就能回答或略過，也可以整個關掉。回答不會存下來，沒有連續天數。「幫我想吃什麼」依照你所在的地方（台灣、美國、日本、西班牙、墨西哥或其他地方）一次給一個家常點子，可以再抽一次，不談份量、營養或身材。
- **睡前儀式、好慌的時候、五個字的卡片、下一步、我身邊有什麼、找資源** 等小工具。
- **五種語言：** 繁體中文、簡體中文、英文、日文、西班牙文。可安裝，離線可用。

**設計想法**

- 引用你自己的話，不套範本，不替你下結論。
- 不半途而廢，也不勉強：每一題都可以跳過，每一步都由你決定要不要繼續。
- 不稱讚、不診斷、不打分數，沒有連續天數。
- 每個建議和數字都看得到依據。
- 每個可以打字的地方都有安全檢查，需要時先暫停並列出求助專線，不會刪掉任何東西。

**隱私**

沒有帳號、沒有追蹤、沒有儲存你資料的伺服器。你寫的和錄的都留在自己的裝置上，可以隨時匯出或刪除。只有在你自己分享，或打開 AI 功能並同意之後，文字才會離開裝置；AI 功能預設關閉。錄音和聲音數字永遠不會送出。完整說明在 [PRIVACY.md](PRIVACY.md)。

**作者與原始碼**

Murmur 由 **葉翔禎（Hsiang-Chen Yeh）** 一人設計、研究與開發。原始碼不公開，審查者可來信或開 issue 索取。著作權所有，保留一切權利，詳見 [LICENSE](LICENSE)。
