# Content review of the paths, cards, decks, support map and question deck (AI review)

Date: 2026-11-29

## What this is, and what it is not

This is a structured content review written by an AI model (Claude). It stands in until the owner's planned panel of licensed clinicians has read the same text. No clinician has read or signed off on any item below. Nothing here is a content validity index: every rating comes from one rater, and that rater is a language model, not a subject expert. The last section is laid out so the owner can send the items to a real panel.

## Method

**Scope.** Content only, in both languages: `js/paths/` (cards, quiz, the five paths, the labels in `index.js`), the text of `js/modes/decks.js` and `js/modes/games.js`, the prompts of `js/support-map.js`, and the question deck in `js/questions.js`. Screens, logic and `js/resources/` were not reviewed.

**Unit of review.** One item is one card, one prompt, one path step, one note, or one small group of labels that only make sense together (for example the three pile names). 313 items were read. `js/modes/games.js` holds the flow of the games and no sentences, so it has one row for its rules.

**Four lenses, one judgment each per item.**

1. Fidelity to the named source: the stages of problem-solving therapy after D'Zurilla and Nezu; behavioural activation; mental contrasting with implementation intentions; values work in acceptance and commitment therapy; life review and narrative practice; the social convoy model and the ecomap for the map; research on self-disclosure reciprocity and on responsiveness for the decks. Marks: ok, partial (a named part of the source is left out or made optional), fixed, or n/a where no source is named.
2. Safety for use alone or by two or more people: no pressure to disclose, no probing of trauma at light levels, nothing that could feed control between partners, nothing unsafe at the family light level with children present, and no dare involving phones, money, touch, alcohol, food restriction or leaving the room alone at night. Marks: ok, note (acceptable as built, worth an expert's eye), fixed.
3. Wording rules from `docs/wording-and-law.md` and `docs/design-modes.md`: an approach and not therapy, no diagnosis, no praise, no prediction, no forced cheer, no light item that presumes a warm family or a good week, Taiwan Mandarin that sounds natural and not translated, plain English. Marks: ok, note, fixed.
4. Relevance to the item's stated purpose on a 4-point scale: 1 not relevant, 2 somewhat relevant, 3 quite relevant, 4 highly relevant.

**About the relevance column.** An item-level content validity index (I-CVI) is the share of experts who rate an item 3 or 4. It needs a panel, usually 5 to 8 raters, and with fewer than about 6 the usual rule is that all must agree. One rater gives a share of either 0 or 1, which says nothing. The column below is a single rater's rating in the same format, so it can sit next to the panel's ratings later. Every item here came out at 3 or 4, which with one rater mostly shows that the items were written for their purpose; the Issue column carries more information than the number.

**What counted as a failure.** An item was changed when it broke a written rule of the project or one of the safety points above. Matters of taste and items that only an expert can judge were left as they are and listed for the panel. Ids, order, flags and logic were not changed, with two exceptions that are content tags in `js/questions.js` (see q:t7 and q:u1).

**Limits of this review.** The reviewer did not open the cited sources while reviewing; fidelity was judged against the summaries in `docs/design-modes.md` and general knowledge of the methods, so a fidelity mark of "ok" means "consistent with how the method is usually described" and nothing stronger. Naturalness of the Chinese was judged by a model and should be checked by a native reader from Taiwan. No user testing was done.

## The table

The Chinese text shown is the text after this review.
### Next-step cards (js/paths/cards.js)

Purpose: one open question and one small step that leads to a path. Fidelity is judged against the path each card leads to.

| Item | Text (Chinese) | Fidelity | Safety | Wording | Relevance | Issue | Change made |
|---|---|---|---|---|---|---|---|
| card:door | 門：如果現在有一扇門可以打開，你希望它通到哪裡？ / 寫下門後的第一件小事。 | ok | ok | fixed | 4 | Chinese read as translated (你想它通到). | Chinese reworded to 你希望它通到哪裡. |
| card:bridge | 橋：從這裡到想去的地方，最近的一塊踏腳石是什麼？ / 把那一步寫成一句話。 | ok | ok | ok | 4 | None found. | None. |
| card:seed | 種子：有什麼小事，今天做五分鐘就算數？ / 選一件，給它一個時間。 | ok | ok | ok | 4 | None found. | None. |
| card:umbrella | 傘：最近有沒有誰，或是什麼，替你擋過一點雨？ / 想到的話，把它放上身邊的地圖。 | ok | ok | fixed | 4 | Took for granted that someone or something had helped lately. | Question now asks whether anyone or anything did; the step starts with "if one comes to mind". |
| card:lamp | 燈：這件事裡，哪一小塊其實看得很清楚？ / 從看得清楚的那一塊開始寫。 | ok | ok | note | 3 | Presumes one part is clear. Not in the quiet deck, and drawing again is free. | None. |
| card:window | 窗：現在往窗外看，最先看到什麼？ / 看十秒，說出三樣東西。 | ok | ok | ok | 4 | None found. | None. |
| card:cup | 杯子：手邊有沒有一杯水？ / 慢慢喝一口，感覺它的溫度。 | n/a | ok | ok | 3 | Grounding by the senses; no named source in the brief beyond the calm tools. | None. |
| card:stone | 石頭：現在腳底下踩著的是什麼？ / 兩腳踩穩，數三次呼吸。 | ok | ok | ok | 4 | None found. | None. |
| card:leaf | 葉子：今天有哪個聲音或顏色，讓人多停了一秒？ / 用一句話把它記下來。 | n/a | ok | ok | 3 | Mildly presumes a sound or colour stood out today. | None. |
| card:shoes | 鞋：如果現在站起來走幾步，想走到哪裡？ / 先站起來，走到窗邊或門口，再決定。 | ok | fixed | ok | 3 | A quiet-mode card (shown after a low rating or a risk pause, at any hour) nudged the person to walk outside. | Now asks about standing up and taking a few steps; the step ends at a window or the door. |
| card:key | 鑰匙：這件事裡，有沒有哪一部分是自己動得了的？ / 有的話，只寫那一部分。 | ok | ok | fixed | 4 | Took for granted that some part can be moved; the path itself allows "nothing right now". | Question now asks whether any part can be moved; the step starts with "if there is". |
| card:boat | 船：如果船上只放得下三樣在乎的事，要帶哪三樣？ / 排一排在乎的事。 | ok | ok | ok | 4 | None found. | None. |
| card:compass | 指南針：這一週，想讓哪件在乎的事多一點位置？ / 為它想一件小事。 | ok | ok | ok | 4 | None found. | None. |
| card:chair | 椅子：如果對面坐著一個聽得懂的人，想先說哪一句？ / 把那一句寫下來，只給自己看。 | ok | note | ok | 3 | Invites words meant for a listener. Kept private ("for your eyes only") and screened by the risk check. | None. On the panel list. |
| card:steps | 階梯：下一階要多矮，才跨得上去？ / 把它再切小一半。 | ok | ok | ok | 4 | None found. | None. |
| card:kite | 風箏：有哪個願望，是這幾週有機會做到的？ / 寫下它，再想想最好的結果。 | ok | ok | ok | 4 | None found. | None. |
| card:moon | 月亮：今天有什麼，可以先放到明天？ / 寫下來，然後把這一頁闔上。 | n/a | ok | ok | 3 | No named source; a plain postponement prompt. | None. |
| card:mirror | 鏡子：同一件事，換一個人來看，會先注意到什麼？ / 用一個角度再看一次。 | ok | ok | ok | 4 | None found. | None. |
| card:frame | 像抽牌一樣玩，不算命。 這些卡片是給自己想一想的提示，不是預測。 卡片不知道任何關於你的事。它只是隨機的一張圖和一個問題，看到什麼是你自己的。 隨機抽的，用的是瀏覽器內建的亂數。沒有看你寫過的任何東西。 | n/a | ok | ok | 4 | None found. | None. |

### The quiz (js/paths/quiz.js)

Purpose: two or three taps to one suggested place, by a fixed table.

| Item | Text (Chinese) | Fidelity | Safety | Wording | Relevance | Issue | Change made |
|---|---|---|---|---|---|---|---|
| quiz:dest:solve | 解一個問題：把一件卡住的事拆開，選一個做法。 | n/a | ok | ok | 4 | None found. | None. |
| quiz:dest:small | 一個小行動：選一件小到做得到的事，排進這幾天。 | n/a | ok | ok | 4 | None found. | None. |
| quiz:dest:wish | 願望到計畫：願望、最好的結果、阻礙、如果…就…。 | n/a | ok | ok | 4 | None found. | None. |
| quiz:dest:values | 我在乎什麼：排一排卡片，看看現在什麼比較重要。 | n/a | ok | ok | 4 | None found. | None. |
| quiz:dest:lookback | 回頭看：替一段日子分章節，看看它留下了什麼。 | n/a | ok | ok | 4 | None found. | None. |
| quiz:dest:cards | 下一步卡：隨機抽一張：一個問題，一個小步驟。 | n/a | ok | ok | 4 | None found. | None. |
| quiz:dest:lens | 換角度：用一個諮商取向的問題重新看這件事。 | n/a | ok | note | 4 | 諮商取向 names a school of thought, which the wording rules allow. | None. |
| quiz:dest:calm | 好慌：先呼吸，再把注意力放回身邊。 | n/a | ok | ok | 4 | None found. | None. |
| quiz:dest:write | 寫下來：不用整理，先寫幾行。 | n/a | ok | ok | 4 | None found. | None. |
| quiz:dest:map | 我身邊有什麼：把身邊的人和地方放上三個圈。 | n/a | ok | ok | 4 | None found. | None. |
| quiz:dest:help | 專線和資源：現在就能聯絡的地方。 | n/a | ok | ok | 4 | None found. | None. |
| quiz:want:act | 動一動（想做點什麼） | n/a | ok | ok | 4 | None found. | None. |
| quiz:want:understand | 弄懂（想看清楚一點） | n/a | ok | ok | 4 | None found. | None. |
| quiz:want:feel | 感受（想先穩一穩） | n/a | ok | note | 3 | The label says "feel it" and the place it leads to steadies first. The sub line says so. | None. |
| quiz:want:lookback | 回頭看（想整理一段日子） | n/a | ok | ok | 4 | None found. | None. |
| quiz:want:connect | 找個人（不想一個人扛） | n/a | ok | ok | 4 | None found. | None. |
| quiz:act:problem | 有一個明確的問題 | n/a | ok | ok | 4 | None found. | None. |
| quiz:act:wish | 有一個願望或目標 | n/a | ok | ok | 4 | None found. | None. |
| quiz:act:stuck | 悶悶的，動不起來 | ok | ok | note | 4 | Plain words for low activity. Check that "Low and stuck" does not read as a mood label. | None. On the panel list. |
| quiz:held:risk | 「回頭看」這兩天先收著。這兩天寫到比較重的內容，先用穩一點的方式。 | n/a | ok | fixed | 4 | Said the heavy content came up "a little while ago" although the hold lasts 36 hours. | Now says "in the last couple of days" in Chinese and "recently" in English. |
| quiz:held:low | 「回頭看」這兩天先收著。最近心情比較低的時候，回頭看有時會越想越沉。 | ok | ok | fixed | 4 | Chinese said looking back "easily" gets heavier, which reads as a prediction; English already said "can". | Chinese now says 有時會. |
| quiz:held:night | 「回頭看」晚上先收著，白天再打開。現在比較適合睡前的放鬆。 | n/a | ok | ok | 4 | None found. | None. |
| quiz:frame | 現在比較想要什麼？ 建議先試／也可以 這是照一張寫好的對照表排的，不是替你判斷。換一個也可以。 | n/a | ok | ok | 4 | None found. | None. |

### Solve one problem (js/paths/)

Source: problem-solving therapy stages after D'Zurilla and Nezu.

| Item | Text (Chinese) | Fidelity | Safety | Wording | Relevance | Issue | Change made |
|---|---|---|---|---|---|---|---|
| solve:problem | 用一句話寫下這個問題。 一次只放一個。寫發生了什麼，不用寫為什麼。 | partial | ok | ok | 4 | The source begins with problem orientation, which this path does not teach. The borrows note claims only the stages. | None. |
| solve:change | 這件事裡，有多少是自己動得了的？ [大部分、一部分、一小部分、現在都動不了] 分支：有些事不是能解開的問題，像是失去，或是別人的決定。這種時候，換個角度看，或先寫下來，有時比找做法合適。 | partial | ok | fixed | 4 | The branch said another route "usually" fits better, a general claim the app cannot back. The source separates problems that can be changed from those calling for a change in response, which the branch does reflect. | "Usually" became "sometimes" (有時) and "can fit better". |
| solve:better | 「好一點點」會是什麼樣子？ 不用是完全解決。 | ok | ok | ok | 4 | None found. | None. |
| solve:options | 列出至少三個做法，先不管好不好。 奇怪的、做不到的也可以先寫。 | ok | ok | ok | 4 | None found. | None. |
| solve:weigh | 每個做法，各寫一個好處和一個代價。 | partial | ok | ok | 4 | Weighing consequences is a core stage in the source and is optional here. | None. Kept optional so that a short sitting can end. |
| solve:pick | 選一個先試。 不用是最完美的。選一個好處比代價多、現在也做得到的。 | fixed | ok | ok | 4 | Told the person not to choose the best option. In the source the choice follows from weighing consequences, with feasibility as one criterion. | Hint now says: not the perfect one; one whose good points outweigh its costs and that can be done now. |
| solve:first | 第一步是什麼？打算什麼時候做？ | ok | ok | ok | 4 | None found. | None. |
| solve:borrows | 借用的是問題解決的幾個階段（D'Zurilla 與 Goldfried，1971；D'Zurilla 與 Nezu，2007）。「問題解決治療」由受過訓練的人帶領多次進行時，統合分析支持它的效果（Malouff 等，2007；Cuijpers 等，2018）。 | ok | ok | ok | 4 | None found. | None. |
| solve:limit | 那些研究測的是有人帶領、做好幾次的治療。自己填一次的練習不是那個治療，這裡也沒有人驗證過它的效果。 | ok | ok | ok | 4 | None found. | None. |

### One small action (js/paths/)

Source: behavioural activation.

| Item | Text (Chinese) | Fidelity | Safety | Wording | Relevance | Issue | Change made |
|---|---|---|---|---|---|---|---|
| small:area | 想從生活的哪一塊開始？ [工作或學習、朋友和伴侶、家人、身體、玩和休息、家務和雜事、自己] | ok | ok | ok | 4 | None found. | None. |
| small:matters | 在這一塊，你在乎的是什麼？ 幾個字就好。 | ok | ok | ok | 4 | None found. | None. |
| small:acts | 寫下最多三件和它有關的事，從最容易的開始。 第一件要小到今天就做得到。 | partial | ok | ok | 4 | The source usually starts from activity monitoring; this path goes straight to values and a graded list. The borrows note does not claim monitoring. | None. On the panel list. |
| small:pick | 選一件先做。 | ok | ok | ok | 4 | None found. | None. |
| small:when | 打算什麼時候做？ | ok | ok | ok | 4 | None found. | None. |
| small:block | 可能會被什麼擋住？到時候怎麼繞過去？ | ok | ok | ok | 4 | None found. | None. |
| small:borrows | 借用的是行為活化：先安排和在乎的事有關的活動，不等有心情才做（Jacobson 等，1996；Lejuez 等，2011）。三件事從易到難、加上阻礙和繞路的方法，參考 ABC Project（Schleider 等，2020）。統合分析和一個大型試驗支持行為活化作為憂鬱的治療（Ekers 等，2014；Richards 等，2016）。 | ok | ok | ok | 4 | None found. | None. |
| small:limit | 那些證據來自有人帶領的治療。這個練習不是治療，也不宣稱能改善什麼。做不到也很常見，把事情再切小一點就好。 | ok | ok | ok | 4 | "Cutting the thing smaller is enough" is advice, mild and in line with graded tasks. | None. |

### Wish to plan (js/paths/)

Source: mental contrasting with implementation intentions.

| Item | Text (Chinese) | Fidelity | Safety | Wording | Relevance | Issue | Change made |
|---|---|---|---|---|---|---|---|
| wish:wish | 這幾週內，有機會做到的一個願望是什麼？ 有點挑戰、但做得到的那種。 | ok | ok | ok | 4 | None found. | None. |
| wish:outcome | 如果做到了，最好的結果是什麼？ 停一下，在心裡把它想像出來，再寫。 | ok | ok | ok | 4 | None found. | None. |
| wish:obstacle | 在自己這邊，最可能擋住它的是什麼？ 像是一個習慣、一種情緒、一個念頭。停一下，想想它出現時的樣子。 | fixed | ok | ok | 4 | The source asks the person to imagine the obstacle, not only name it. | Hint now adds: pause and picture how it shows up. |
| wish:letGo | 這個願望現在不太可行，先放下 看清楚一個願望現在不可行，把它先放下，也是做完了這個練習。 | ok | note | ok | 4 | Letting a wish go is a valid ending in the source. Check the wording does not read as giving up on something important. | None. On the panel list. |
| wish:plan | 阻礙出現的時候，要做什麼？ | ok | ok | ok | 4 | None found. | None. |
| wish:borrows | 借用的是「心理對比」加上「執行意圖」：先想像最好的結果，再看自己這邊的阻礙，最後寫一句如果…就…（Oettingen，2012；Gollwitzer，1999；Gollwitzer 與 Sheeran，2006）。一篇統合分析發現它對達成目標有小到中等的幫助（Wang 等，2021）。 | ok | ok | ok | 4 | None found. | None. |
| wish:limit | 它是為做得到的願望設計的。那些研究測的是達成目標，不是心情。寫完不代表一定做得到。 | ok | ok | ok | 4 | None found. | None. |

### What matters to me (js/paths/)

Source: values work in acceptance and commitment therapy, in a card-sort format.

| Item | Text (Chinese) | Fidelity | Safety | Wording | Relevance | Issue | Change made |
|---|---|---|---|---|---|---|---|
| values:sort | 這件事，現在對你有多重要？ 沒有對錯，也不用想太久。 | ok | ok | ok | 4 | None found. | None. |
| values:top | 選出最多三個現在最在乎的。 | ok | ok | ok | 4 | None found. | None. |
| values:fit | 上週做的事，和它貼近多少？ 只是看看，不是打分數。 | ok | note | ok | 3 | Marking "hardly" against family or health can read as self-blame. The hint says it is not a grade. | None. On the panel list. |
| values:gap | 想先拉近哪一個？ | ok | ok | ok | 4 | None found. | None. |
| values:action | 這一週，想為它做一件什麼小事？ | ok | ok | ok | 4 | None found. | None. |
| values:card:family | 家人 | ok | ok | ok | 4 | None found. | None. |
| values:card:friends | 朋友 | ok | ok | ok | 4 | None found. | None. |
| values:card:partner | 親密關係 | ok | ok | ok | 4 | None found. | None. |
| values:card:learning | 學習 | ok | ok | ok | 4 | None found. | None. |
| values:card:craft | 把事情做好 | ok | ok | ok | 4 | None found. | None. |
| values:card:health | 健康 | ok | ok | ok | 4 | None found. | None. |
| values:card:rest | 休息 | ok | ok | ok | 4 | None found. | None. |
| values:card:play | 玩樂 | ok | ok | ok | 4 | None found. | None. |
| values:card:making | 創作 | ok | ok | ok | 4 | None found. | None. |
| values:card:freedom | 自由 | ok | ok | ok | 4 | None found. | None. |
| values:card:security | 安全感 | ok | ok | ok | 3 | Overlaps with 穩定 (Stability). | None. |
| values:card:honesty | 誠實 | ok | ok | ok | 4 | None found. | None. |
| values:card:helping | 幫助別人 | ok | ok | ok | 4 | None found. | None. |
| values:card:fairness | 公平 | ok | ok | ok | 4 | None found. | None. |
| values:card:nature | 親近自然 | ok | ok | ok | 4 | None found. | None. |
| values:card:meaning | 信仰或意義 | ok | ok | ok | 4 | None found. | None. |
| values:card:adventure | 冒險 | ok | ok | ok | 4 | None found. | None. |
| values:card:steady | 穩定 | ok | ok | ok | 3 | Overlaps with 安全感 (Security). | None. |
| values:card:alone | 獨處 | ok | ok | ok | 4 | None found. | None. |
| values:card:growth | 成長 | ok | ok | ok | 3 | Overlaps with 學習 (Learning). | None. |
| values:piles | 很重要、有一點、現在不是；很少、有一些、蠻多 | ok | ok | fixed | 4 | English pile label "Very" did not answer "How much does this matter". | English label is now "A lot". |
| values:borrows | 借用的是接納與承諾治療裡的價值澄清（Hayes、Strosahl 與 Wilson，2012）、排卡片的形式（Miller 等，2001），以及「重要程度」和「行動貼近多少」分開看的做法（Wilson 等，2010）。接納與承諾治療整體有統合分析支持（A-Tjak 等，2015）。 | ok | ok | ok | 4 | None found. | None. |
| values:limit | 卡片是 Murmur 自己寫的，不是任何一份量表，這裡也不算分數。在乎的事會變，今天排的只是今天的樣子。 | ok | ok | ok | 4 | None found. | None. |

### Looking back (js/paths/)

Source: life review and narrative practice.

| Item | Text (Chinese) | Fidelity | Safety | Wording | Relevance | Issue | Change made |
|---|---|---|---|---|---|---|---|
| lookback:optIn | 這個練習會請你替一段日子分章節，寫一個高點和一個轉折。 回頭看有時會翻出比較重的東西。每一題都可以跳過，隨時可以停。 如果想整理的是創傷，那比較適合和諮商心理師一起做，不是在這裡一個人寫。 | ok | ok | note | 4 | Names 諮商心理師 as the place for trauma work. A clinical psychologist or psychiatrist may fit as well; the term is pinned by an end-to-end test. | None. On the panel list. |
| lookback:period | 想回頭看哪一段日子？ | ok | ok | ok | 4 | None found. | None. |
| lookback:chapters | 如果這段日子是一本書，替它分二到四章，各取一個名字。 | ok | ok | fixed | 4 | Asked for three or four chapters while the screen accepts two. | Now says two to four. |
| lookback:high | 這段日子裡的一個高點是什麼？那時候發生了什麼事？ | ok | ok | note | 4 | Presumes the period had a high point. The step is optional. | None. On the panel list. |
| lookback:turn | 有一個轉折是什麼？在那之後，什麼變得不一樣了？ | ok | ok | ok | 4 | None found. | None. |
| lookback:hard | 想寫的話：有一段比較難的日子嗎？那時候有什麼幫上一點忙？ 寫多少都可以，不寫也可以。不用寫細節。 | ok | fixed | fixed | 4 | "What helped you get through it" presumes the hard stretch is over and was got through. | Now asks what helped, even a little. |
| lookback:matters | 回頭看這些，你覺得自己現在在乎的是什麼？ | ok | ok | fixed | 4 | Chinese was a word-for-word rendering of the English (它說了什麼是你現在在乎的). | Chinese reworded to 你覺得自己現在在乎的是什麼. |
| lookback:step | 這一週，想為它做一件什麼小事？ | ok | ok | ok | 4 | None found. | None. |
| lookback:borrows | 借用的是生命回顧（Butler，1963；Westerhof 與 Bohlmeijer，2014）、敘事取向（White 與 Epston，1990）和生命故事訪談（McAdams）。統合分析發現懷舊和生命回顧有幫助，對象大多是年長者（Bohlmeijer 等，2007；Pinquart 與 Forstmeier，2012）。 | ok | ok | ok | 4 | None found. | None. |
| lookback:limit | 大部分證據來自年長者，而且是有人帶領的。這裡只是自己整理和回想。反覆去想過去有時會越想越沉（Nolen-Hoeksema 等，2008），覺得變重了就先停。處理創傷請找諮商心理師。 | ok | ok | ok | 4 | None found. | None. |

### Labels of the closing step (js/paths/index.js)

Purpose: labels over the person's own words.

| Item | Text (Chinese) | Fidelity | Safety | Wording | Relevance | Issue | Change made |
|---|---|---|---|---|---|---|---|
| paths:next-labels | 要做的事、什麼時候、如果、就 | n/a | ok | ok | 4 | None found. | None. |

### Deck: couple (js/modes/decks.js)

Source: research on self-disclosure reciprocity and on responsiveness. The deck rule for deep cards (ask what helped and what is wanted now, not what happened) is part of the safety lens.

| Item | Text (Chinese) | Fidelity | Safety | Wording | Relevance | Issue | Change made |
|---|---|---|---|---|---|---|---|
| c-l1 | [light] 今天有沒有哪件小事讓你笑了？ | ok | ok | fixed | 4 | Light card presumed the person laughed today. | Reworded to 有沒有 / "Did any". |
| c-l2 | [light] 這星期有沒有哪一刻，你覺得還不錯？ | ok | ok | fixed | 4 | Light card presumed a good moment this week. | Reworded to 有沒有 / "Was there". |
| c-l3 | [light] 最近最想吃的一樣東西是什麼？ | ok | ok | ok | 4 | None found. | None. |
| c-l4 | [light] 最近一直在聽的一首歌是什麼？ | ok | ok | ok | 4 | None found. | None. |
| c-l5 | [light] 如果明天多出一個空閒的下午，你想怎麼過？ | ok | ok | ok | 4 | None found. | None. |
| c-l6 | [light] 最近有沒有什麼小東西，讓你的一天順一點？ | ok | ok | fixed | 3 | Light card presumed something made the days easier. | Reworded to 有沒有 / "Has any". |
| c-l7 | [light] 你小時候最喜歡的一樣點心是什麼？ | ok | ok | ok | 4 | None found. | None. |
| c-l8 | [light] 我們一起去過的地方，哪一個你還想再去？ | ok | ok | ok | 4 | None found. | None. |
| c-l9 | [light] 今天最花力氣的是哪件事？ | ok | ok | ok | 4 | Good neutral light card: asks about effort, presumes nothing. | None. |
| c-l10 | [light] 這星期有沒有你期待的事？ | ok | ok | fixed | 4 | Light card presumed something to look forward to. | Reworded to 有沒有 / "Is there anything". |
| c-l11 | [light] 有哪個習慣是你最近才開始的？ | ok | ok | ok | 4 | None found. | None. |
| c-l12 | [light] 下雨天你最想做什麼？ | ok | ok | ok | 4 | None found. | None. |
| c-c1 | [closer] 最近你心裡常在想的一件事是什麼？ | ok | ok | ok | 4 | None found. | None. |
| c-c2 | [closer] 你很累的時候，什麼最能幫上忙？ | ok | ok | ok | 4 | None found. | None. |
| c-c3 | [closer] 有哪件事你心裡感謝，卻還沒說出口？ | ok | ok | ok | 4 | None found. | None. |
| c-c4 | [closer] 我最近做的哪件小事，你有注意到？ | ok | note | ok | 3 | Could turn into a tally of who does more for whom. | None. On the panel list. |
| c-c5 | [closer] 你希望我們多一起做的一件事是什麼？ | ok | ok | ok | 4 | None found. | None. |
| c-c6 | [closer] 你需要自己待一下的時候，我可以怎麼看出來？ | ok | ok | ok | 4 | None found. | None. |
| c-c7 | [closer] 最近工作或課業上，哪件事最佔你的心思？ | ok | ok | ok | 4 | None found. | None. |
| c-c8 | [closer] 你過得不順的時候，想要我先聽，還是先一起想辦法？ | ok | ok | fixed | 4 | Chinese said 你今天 (today) where the English speaks of any rough day. | Chinese now says 你過得不順的時候. |
| c-c9 | [closer] 有哪個我們之間的小習慣，你想留著？ | ok | ok | ok | 4 | None found. | None. |
| c-c10 | [closer] 有沒有什麼事，你想找個時間跟我說？現在不說也可以。 | ok | fixed | ok | 3 | Read as "what have you not told me", which presses for disclosure and can feed checking between partners. | Now asks whether there is something the person would like to find time to say, and adds that it need not be now. |
| c-d1 | [deep] 你最近放在心上的一個擔心是什麼？現在什麼會有幫助？ | ok | ok | ok | 4 | None found. | None. |
| c-d2 | [deep] 你難過的時候，最需要身邊的人做什麼？ | ok | ok | ok | 4 | None found. | None. |
| c-d3 | [deep] 接下來這一年，你有什麼盼望？ | ok | ok | ok | 4 | None found. | None. |
| c-d4 | [deep] 有哪件事你覺得很難開口請人幫忙？ | ok | ok | ok | 4 | None found. | None. |
| c-d5 | [deep] 之前一段不好過的日子裡，是什麼幫你撐過來的？ | ok | note | ok | 4 | Asks what helped, not what happened, as the deck rule requires. Still touches a hard time. | None. On the panel list. |
| c-d6 | [deep] 你希望我多了解你的哪一面？ | ok | ok | ok | 4 | None found. | None. |
| c-d7 | [deep] 我們意見不同的時候，你希望我們怎麼談？ | ok | ok | ok | 4 | None found. | None. |
| c-d8 | [deep] 你想留給自己的時間或空間，我可以怎麼尊重？ | ok | fixed | ok | 4 | Asked the person to name what they keep to themselves, which a controlling partner could use to probe. | Now asks how the other can respect the time or space the person keeps, without naming it. |

### Deck: friends (js/modes/decks.js)

Source: research on self-disclosure reciprocity and on responsiveness. The deck rule for deep cards (ask what helped and what is wanted now, not what happened) is part of the safety lens.

| Item | Text (Chinese) | Fidelity | Safety | Wording | Relevance | Issue | Change made |
|---|---|---|---|---|---|---|---|
| f-l1 | [light] 我們認識以來，你最常想起哪一件事？ | ok | ok | ok | 4 | None found. | None. |
| f-l2 | [light] 最近有沒有讓你期待的事？ | ok | ok | fixed | 4 | Light card presumed something to look forward to. | Reworded to 有沒有 / "Is there anything". |
| f-l3 | [light] 你最近看了什麼想推薦的東西？ | ok | ok | ok | 4 | None found. | None. |
| f-l4 | [light] 你心目中理想的一個週末長什麼樣子？ | ok | ok | ok | 4 | None found. | None. |
| f-l5 | [light] 學生時代你最喜歡哪一堂課或哪個社團？ | ok | ok | ok | 4 | None found. | None. |
| f-l6 | [light] 你最常煮或最常點的一道菜是什麼？ | ok | ok | fixed | 3 | Presumed the person cooks. | Now "cook or order". |
| f-l7 | [light] 最近學到的一件新東西是什麼？ | ok | ok | ok | 4 | None found. | None. |
| f-l8 | [light] 如果可以馬上學會一樣技能，你選什麼？ | ok | ok | ok | 4 | None found. | None. |
| f-l9 | [light] 你覺得哪個季節最舒服？為什麼？ | ok | ok | ok | 4 | None found. | None. |
| f-l10 | [light] 我們下次見面，你想去哪裡？ | ok | ok | ok | 4 | None found. | None. |
| f-l11 | [light] 最近有沒有哪件小事，讓你覺得被照顧到？ | ok | ok | fixed | 3 | Light card presumed the person felt looked after lately. | Reworded to 有沒有 / "Has any". |
| f-l12 | [light] 你早上通常怎麼開始一天？ | ok | ok | ok | 4 | None found. | None. |
| f-c1 | [closer] 你不太好的時候，喜歡別人怎麼關心你？ | ok | ok | ok | 4 | None found. | None. |
| f-c2 | [closer] 你覺得我身上有哪一點是你欣賞的？ | ok | ok | ok | 3 | Invites admiration of the other person; fits the reciprocity source. | None. |
| f-c3 | [closer] 有哪一次我幫上了你的忙？ | ok | ok | ok | 4 | None found. | None. |
| f-c4 | [closer] 最近有沒有什麼事讓你心裡有點悶？ | ok | ok | fixed | 3 | Presumed something was weighing on the person. | Reworded to 有沒有 / "Has anything". |
| f-c5 | [closer] 你希望朋友多問你哪一類的事？ | ok | ok | ok | 4 | None found. | None. |
| f-c6 | [closer] 你忙起來的時候，我怎麼找你比較自在？ | ok | ok | ok | 4 | None found. | None. |
| f-c7 | [closer] 有哪件事你最近才想通？ | ok | ok | ok | 4 | None found. | None. |
| f-c8 | [closer] 你想跟我一起完成的一件事是什麼？ | ok | ok | ok | 4 | None found. | None. |
| f-c9 | [closer] 這一年來，你有什麼地方不一樣了？ | ok | ok | ok | 4 | None found. | None. |
| f-c10 | [closer] 什麼樣的陪伴對你來說剛剛好？ | ok | ok | ok | 4 | None found. | None. |
| f-d1 | [deep] 有一段不好過的日子，是什麼幫了你？ | ok | ok | ok | 4 | None found. | None. |
| f-d2 | [deep] 你覺得什麼最難開口向人要？ | ok | ok | ok | 4 | None found. | None. |
| f-d3 | [deep] 你現在最需要的支持是什麼樣子？ | ok | ok | ok | 4 | None found. | None. |
| f-d4 | [deep] 有什麼是你希望朋友更懂你的？ | ok | ok | ok | 4 | None found. | None. |
| f-d5 | [deep] 你害怕讓人失望的時候，通常會怎麼做？ | partial | ok | ok | 3 | Close to a trait question; less about the friendship. | None. |
| f-d6 | [deep] 接下來一年，你最想照顧好生活的哪一塊？ | ok | ok | ok | 4 | None found. | None. |
| f-d7 | [deep] 有哪句話你一直想對我說？ | ok | note | ok | 3 | Presses for something held back. Deep level only; passing is one tap. | None. On the panel list. |
| f-d8 | [deep] 我們的友誼裡，什麼是你想留住的？ | ok | ok | ok | 4 | None found. | None. |

### Deck: family (js/modes/decks.js)

Source: research on self-disclosure reciprocity and on responsiveness. The deck rule for deep cards (ask what helped and what is wanted now, not what happened) is part of the safety lens.

| Item | Text (Chinese) | Fidelity | Safety | Wording | Relevance | Issue | Change made |
|---|---|---|---|---|---|---|---|
| m-l1 | [light] 你最喜歡吃的一道菜是什麼？ | ok | ok | fixed | 4 | Presumed liked food at home. | Now asks which dish the person likes most. |
| m-l2 | [light, warm] 如果全家可以一起去一個地方，你想去哪裡？ | ok | ok | ok | 4 | None found. | None. |
| m-l3 | [light] 今天有沒有發生什麼好玩的事？ | ok | ok | fixed | 4 | Light card presumed something fun happened today. | Reworded to 有沒有 / "Did anything". |
| m-l4 | [light] 你最喜歡一天裡的哪個時間？ | ok | ok | ok | 4 | None found. | None. |
| m-l5 | [light] 最近學會的一件事是什麼？ | ok | ok | ok | 4 | None found. | None. |
| m-l6 | [light] 如果可以養一隻動物，你想養什麼？ | ok | ok | ok | 4 | None found. | None. |
| m-l7 | [light] 你最喜歡哪個節日？那天你喜歡做什麼？ | ok | note | note | 3 | Holidays are hard in some families. Not flagged as presuming a warm family. | None. On the panel list. |
| m-l8 | [light] 下雨天在家，你最想做什麼？ | ok | ok | ok | 4 | None found. | None. |
| m-l9 | [light] 你最近最常哼的一首歌是什麼？ | ok | ok | ok | 4 | None found. | None. |
| m-l10 | [light] 如果今天晚餐由你決定，你想吃什麼？ | ok | ok | ok | 4 | None found. | None. |
| m-l11 | [light] 你最想學會做的一樣東西是什麼？ | ok | ok | ok | 4 | None found. | None. |
| m-l12 | [light] 這星期有沒有你期待的一天？為什麼？ | ok | ok | fixed | 4 | Light card presumed a day to look forward to. | Reworded to 有沒有 / "Is there a day". |
| m-l13 | [light] 你最喜歡哪一種天氣？ | ok | ok | ok | 4 | None found. | None. |
| m-l14 | [light, warm] 我們家有哪個好笑的習慣？ | ok | ok | ok | 4 | None found. | None. |
| m-l15 | [light, warm] 你像我這個年紀的時候，放學後都在做什麼？ | ok | ok | ok | 3 | Works only from a younger person to an older one. Flagged warm. | None. |
| m-l16 | [light, warm] 你記得的一次全家出門是哪一次？ | ok | ok | ok | 4 | None found. | None. |
| m-c1 | [closer] 今天有什麼事，你想讓在場的人知道？ | ok | ok | ok | 4 | None found. | None. |
| m-c2 | [closer] 你累的時候，希望身邊的人怎麼做？ | ok | ok | ok | 4 | None found. | None. |
| m-c3 | [closer] 有哪件家事你其實不討厭？ | ok | ok | ok | 4 | None found. | None. |
| m-c4 | [closer] 你最近在忙的一件事是什麼？想多說一點嗎？ | ok | ok | ok | 4 | None found. | None. |
| m-c5 | [closer] 家裡哪個固定的小習慣，你想留著？ | ok | ok | ok | 4 | None found. | None. |
| m-c6 | [closer] 一起吃飯的時候，你希望多聊什麼？ | ok | ok | ok | 4 | None found. | None. |
| m-c7 | [closer] 有哪件事是你最近自己完成、想說給大家聽的？ | ok | ok | ok | 4 | None found. | None. |
| m-c8 | [closer] 你心情不好的時候，比較想有人陪，還是自己待一下？ | ok | note | ok | 4 | Useful; with a parent and a teenager at the table the answer is said in front of the person it is about. | None. On the panel list. |
| m-c9 | [closer] 這個月我們可以一起做的一件小事是什麼？ | ok | ok | ok | 4 | None found. | None. |
| m-c10 | [closer, warm] 有哪個家裡的故事你想再聽一次？ | ok | ok | ok | 4 | None found. | None. |
| m-c11 | [closer, warm] 你從家裡哪位長輩身上學到什麼？ | ok | ok | ok | 4 | None found. | None. |
| m-d1 | [deep, not same-phone] 你希望我更了解你的哪件事？ | ok | ok | ok | 4 | None found. | None. |
| m-d2 | [deep, warm, not same-phone] 有哪句謝謝你一直沒說出口？ | ok | ok | ok | 3 | Flagged warm and kept out of same-phone play. | None. |
| m-d3 | [deep, not same-phone] 有哪件事如果重來，你會想換個做法？ | ok | note | ok | 3 | Can be heard as a request for an apology or an admission. | None. On the panel list. |
| m-d4 | [deep, not same-phone] 你現在最需要家人給你的是什麼？ | ok | ok | ok | 4 | None found. | None. |
| m-d5 | [deep, not same-phone] 我們之間有哪件事，你想找時間好好談？ | ok | ok | ok | 4 | None found. | None. |
| m-d6 | [deep, not same-phone] 我們之間的相處，你希望有什麼可以不一樣？ | ok | ok | ok | 4 | None found. | None. |

### Deck: guess, thanks and small dares (js/modes/decks.js)

All light, all modes. Dares have no named source and are judged on safety and wording.

| Item | Text (Chinese) | Fidelity | Safety | Wording | Relevance | Issue | Change made |
|---|---|---|---|---|---|---|---|
| g-1 | [guess] 對方最喜歡的飲料是什麼？ | ok | ok | fixed | 4 | English "favourite thing to sip" was not plain English. | English now "favourite drink". |
| g-2 | [guess] 對方放假最想做什麼？ | ok | ok | ok | 4 | None found. | None. |
| g-3 | [guess] 對方不太喜歡的一種食物是什麼？ | ok | ok | ok | 4 | None found. | None. |
| g-4 | [guess] 對方最近在看的一部劇或一本書是什麼？ | ok | ok | ok | 4 | None found. | None. |
| g-5 | [guess] 對方心目中理想的早餐是什麼？ | ok | ok | ok | 4 | None found. | None. |
| g-6 | [guess] 對方最想去旅行的地方是哪裡？ | ok | ok | ok | 4 | None found. | None. |
| g-7 | [guess] 對方小時候想當什麼？ | ok | ok | ok | 4 | None found. | None. |
| g-8 | [guess] 對方今天最想休息的是哪個時刻？ | ok | ok | ok | 3 | Hard to guess; mildly presumes a tired point. | None. |
| t-1 | [thanks] 這星期對方做的一件事，你想說謝謝。 | ok | ok | ok | 4 | None found. | None. |
| t-2 | [thanks] 對方最近幫你省下力氣的一件小事。 | ok | ok | ok | 4 | None found. | None. |
| t-3 | [thanks] 對方說過的一句話，你一直記得。 | ok | ok | ok | 4 | None found. | None. |
| t-4 | [thanks] 對方做了、你當時沒說謝謝的一件事。 | ok | note | ok | 3 | An unthanked favour can become a ledger between partners. | None. On the panel list. |
| d-1 | [dare] 說一件你欣賞對方的小事。 | n/a | ok | ok | 4 | None found. | None. |
| d-2 | [dare] 用三個詞形容今天。 | n/a | ok | ok | 4 | None found. | None. |
| d-3 | [dare] 幫在場的每個人倒一杯水。 | n/a | fixed | ok | 4 | With children at the table, pouring tea means hot liquid. | Now water only. |
| d-4 | [dare] 說一道你想為在場的人做的菜。 | n/a | ok | ok | 4 | None found. | None. |
| d-5 | [dare] 說一樣你今天慶幸有的小東西。 | n/a | ok | ok | 4 | None found. | None. |
| d-6 | [dare] 十秒內畫一張簡單的圖給對方。 | n/a | ok | ok | 3 | Needs pen and paper; a drawing can be laughed at. | None. |
| d-7 | [dare] 說出這個房間裡你最喜歡的一樣東西，還有為什麼。 | n/a | ok | ok | 4 | None found. | None. |
| d-8 | [dare] 用一句話說說你明天想做的一件小事。 | n/a | ok | ok | 4 | None found. | None. |
| d-9 | [dare] 大家一起慢慢呼吸三次。 | n/a | ok | ok | 3 | A breathing exercise framed as a dare; harmless. | None. |
| d-10 | [dare] 看看窗外，說說你看到或聽到的一樣東西。 | n/a | fixed | ok | 4 | Asked someone, possibly a child, to open a window. | Now "look out of a window". |
| d-11 | [dare] 說一個你想和在場的人一起去的地方。 | n/a | ok | ok | 4 | None found. | None. |

### Same or different pairs (js/modes/decks.js)

Everyday tastes only.

| Item | Text (Chinese) | Fidelity | Safety | Wording | Relevance | Issue | Change made |
|---|---|---|---|---|---|---|---|
| p-1 | 山 / 海 | n/a | ok | ok | 4 | None found. | None. |
| p-2 | 早起 / 晚睡 | n/a | ok | ok | 4 | None found. | None. |
| p-3 | 甜的 / 鹹的 | n/a | ok | ok | 4 | None found. | None. |
| p-4 | 在家煮 / 出去吃 | n/a | ok | ok | 4 | None found. | None. |
| p-5 | 熱鬧的地方 / 安靜的地方 | n/a | ok | ok | 4 | None found. | None. |
| p-6 | 先計畫 / 走到哪算哪 | n/a | ok | ok | 4 | None found. | None. |
| p-7 | 夏天 / 冬天 | n/a | ok | ok | 4 | None found. | None. |
| p-8 | 茶 / 咖啡 | n/a | ok | ok | 4 | None found. | None. |
| p-9 | 看電影 / 散步 | n/a | ok | ok | 4 | None found. | None. |
| p-10 | 貓 / 狗 | n/a | ok | ok | 4 | None found. | None. |
| p-11 | 搭火車 / 開車 | n/a | ok | ok | 4 | None found. | None. |
| p-12 | 飯 / 麵 | n/a | ok | ok | 4 | None found. | None. |

### For me only, couple (js/modes/decks.js)

Private reflection, never sent, never in a deck.

| Item | Text (Chinese) | Fidelity | Safety | Wording | Relevance | Issue | Change made |
|---|---|---|---|---|---|---|---|
| me-1 | 我可以對這個人說「不」，而不用擔心接下來會怎樣嗎？ | n/a | note | note | 4 | The five for-me-only questions read like a relationship safety self-check. They must stay unscored, private and free of any verdict. | None. On the panel list. |
| me-2 | 我和朋友、家人見面的時候，心裡是自在的嗎？ | n/a | note | note | 4 | As me-1. | None. On the panel list. |
| me-3 | 我的手機、我的錢、我的時間，是我自己決定的嗎？ | n/a | note | note | 4 | As me-1. Names phone and money, allowed here because the card is never sent or shared. | None. On the panel list. |
| me-4 | 在這個人身邊，我可以是平常的自己嗎？ | n/a | note | note | 4 | As me-1. | None. On the panel list. |
| me-5 | 意見不同的時候，我說的話有被聽進去嗎？ | n/a | note | note | 4 | As me-1. | None. On the panel list. |

### Games (js/modes/games.js)

The file holds the flow of the six games and no sentences of its own.

| Item | Text (Chinese) | Fidelity | Safety | Wording | Relevance | Issue | Change made |
|---|---|---|---|---|---|---|---|
| games:rules | cards, truth, guess, same, thanks, ladder：no score, no record of who passed, swap and not-now look the same | n/a | ok | ok | 4 | None found. | None. |

### Support map prompts (js/support-map.js)

Source: the social convoy model for the three rings and the ecomap for circles, squares and two-way ties.

| Item | Text (Chinese) | Fidelity | Safety | Wording | Relevance | Issue | Change made |
|---|---|---|---|---|---|---|---|
| map:notice | 如果這週過得很糟，誰會發現？ | ok | note | ok | 4 | For a person who is isolated the honest answer is "nobody", and this is the first prompt shown. | None. On the panel list. |
| map:talk | 想說話的時候，你會找誰？ | ok | ok | ok | 4 | None found. | None. |
| map:practical | 實際的事情，誰幫得上忙？ | ok | ok | ok | 4 | None found. | None. |
| map:company | 和誰在一起，什麼都不做也很自在？ | ok | ok | fixed | 4 | English ("Who is just good company?") said less than the Chinese. | English now matches the Chinese. |
| map:leans | 誰有事的時候會來找你？ | ok | ok | fixed | 4 | Chinese 誰會來靠著你 read as translated and as physical leaning. | Chinese now 誰有事的時候會來找你. |
| map:place | 在哪裡，你比較像自己？ | ok | ok | ok | 4 | None found. | None. |
| map:service | 有沒有一個可以去問的地方，像是診所、辦公室、老師或團體？ | ok | ok | ok | 4 | None found. | None. |
| map:meaning | 有沒有一個地方或一群人，讓你覺得生活有個寄託？ | ok | ok | fixed | 3 | Both languages were abstract (日子比今天大一點, "larger than the day"). | Now asks about a place or group that gives 寄託 / a sense of belonging to something larger. Still assumes no religion. |
| map:language | 在哪裡，你可以用自己最習慣的語言說話？ | ok | ok | fixed | 4 | Chinese 你想事情的那個語言 read as translated. | Chinese now 自己最習慣的語言. |
| map:rings-and-help | 最靠近、靠近、再外面一點；聽我說、實際幫忙、給建議、陪伴 | ok | ok | ok | 4 | None found. | None. |
| map:frame | 把身邊的人和地方放上三個圈。圓的是人，方的是地方、團體或服務。 有時候也讓我很累；這裡還沒有人。有些人會找專線或團體。 三個圈來自「護航模型」（Kahn 與 Antonucci，1980）。圓形是人、方形是地方的畫法來自生態圖（Hartman，1978）。四種幫忙來自社會支持的研究（Cohen 與 Wills，1985；Sherbourne 與 Stewart，1991）。這裡不算分數，也不比較，只是讓你自己看看。 | ok | ok | ok | 4 | None found. | None. |

### Question deck for Today (js/questions.js)

No named source. Judged on safety, wording and relevance to its nine areas. Follow-up lines are rated with their question.

| Item | Text (Chinese) | Fidelity | Safety | Wording | Relevance | Issue | Change made |
|---|---|---|---|---|---|---|---|
| q:w1 | [work, light, presumes positive] 最近工作或課業裡，哪件小事做起來還算順手？ | n/a | ok | ok | 4 | None found. | None. |
| q:w2 | [work, light] 這星期最想快點做完的是哪一件事？ ／追問：現在想到這件事，是什麼感覺？ | n/a | ok | ok | 4 | None found. | None. |
| q:w3 | [work, light] 最近學到的一個小技巧或小知識是什麼？ | n/a | ok | ok | 4 | None found. | None. |
| q:w4 | [work, light] 如果明天可以少做一件事，你會拿掉哪一件？ | n/a | ok | ok | 4 | None found. | None. |
| q:w5 | [work, deep, presumes positive] 最近讓你覺得有意義的一件事是什麼？ | n/a | ok | ok | 4 | None found. | None. |
| q:w6 | [work, deep] 現在手上的事情裡，哪一件最卡？卡在哪裡？ | n/a | ok | ok | 4 | None found. | None. |
| q:w7 | [work, deep] 一年後回頭看，你希望現在的自己把力氣放在哪裡？ | n/a | ok | ok | 4 | None found. | None. |
| q:p1 | [people, light, presumes positive] 最近和誰聊得最開心？聊了什麼？ | n/a | ok | ok | 4 | None found. | None. |
| q:p2 | [people, light, presumes positive] 最近誰做了一件讓你覺得貼心的小事？ | n/a | ok | ok | 4 | None found. | None. |
| q:p3 | [people, light] 有沒有一個想約但還沒約的人？ | n/a | ok | ok | 4 | None found. | None. |
| q:p4 | [people, light, presumes positive] 最近笑出來的一刻，是和誰在一起？ | n/a | ok | ok | 4 | None found. | None. |
| q:p5 | [people, deep] 最近有沒有一句話，你想說卻沒說出口？ | n/a | ok | ok | 3 | Fine at deep level. | None. |
| q:p6 | [people, deep] 和人相處時，你最在意對方的哪一點？ | n/a | ok | ok | 4 | None found. | None. |
| q:p7 | [people, deep] 最近哪一段相處讓你有點累？累在哪裡？ | n/a | ok | ok | 4 | None found. | None. |
| q:f1 | [family, light, presumes family-warm] 家裡最近吃的哪一道菜，你覺得最好吃？ | n/a | ok | ok | 4 | None found. | None. |
| q:f2 | [family, light, presumes family-warm] 小時候喜歡的一個地方是哪裡？ | n/a | ok | ok | 4 | None found. | None. |
| q:f3 | [family, light, presumes family-warm] 家人最近說過哪一句話，讓你印象很深？ | n/a | ok | ok | 4 | None found. | None. |
| q:f4 | [family, light, presumes family-warm] 家裡有什麼只有你們自己懂的小習慣？ | n/a | ok | ok | 4 | None found. | None. |
| q:f5 | [family, deep] 你和家人之間，最近有什麼變得不太一樣？ | n/a | note | ok | 4 | Family change can be a loss or a conflict. Deep level. | None. On the panel list. |
| q:f6 | [family, deep] 有什麼事，你希望家人更了解你一點？ | n/a | ok | ok | 4 | None found. | None. |
| q:f7 | [family, deep, presumes family-warm] 你從家人身上學到、現在還在用的一件事是什麼？ | n/a | ok | ok | 4 | None found. | None. |
| q:l1 | [love, light, presumes positive] 最近一次覺得被放在心上，是什麼時候？ | n/a | ok | ok | 4 | None found. | None. |
| q:l2 | [love, light] 你覺得最舒服的相處方式是什麼樣子？ | n/a | ok | ok | 4 | None found. | None. |
| q:l3 | [love, light] 最近想和喜歡的人一起做的一件小事是什麼？ | n/a | ok | note | 3 | Presumes there is someone the person likes. | None. |
| q:l4 | [love, light] 最喜歡收到哪一種訊息？ | n/a | ok | ok | 4 | None found. | None. |
| q:l5 | [love, deep] 在感情裡，你最需要的是什麼？ | n/a | ok | ok | 4 | None found. | None. |
| q:l6 | [love, deep] 最近在感情上，有什麼一直放在心裡的事？ | n/a | ok | ok | 4 | None found. | None. |
| q:l7 | [love, deep] 你希望對方怎麼知道你在乎？ | n/a | ok | ok | 4 | None found. | None. |
| q:b1 | [body, light, presumes positive] 今天吃到最好吃的東西是什麼？ | n/a | ok | ok | 4 | None found. | None. |
| q:b2 | [body, light, presumes positive] 最近哪一覺睡得最舒服？ | n/a | ok | ok | 4 | None found. | None. |
| q:b3 | [body, light, low-day set] 身體現在最想做的一件事是什麼？ | n/a | ok | ok | 4 | None found. | None. |
| q:b4 | [body, light, low-day set] 最喜歡的味道或氣味是什麼？ ／追問：最近一次遇到它，是在哪裡？ | n/a | ok | ok | 4 | None found. | None. |
| q:b5 | [body, light, presumes positive] 最近一次覺得身體很放鬆，是在做什麼？ | n/a | ok | ok | 4 | None found. | None. |
| q:b6 | [body, deep] 最近身體有沒有在提醒你什麼？ | n/a | note | ok | 3 | Next to health. Open wording, deep level. | None. On the panel list. |
| q:b7 | [body, deep] 睡前腦袋裡最常轉的是什麼？ | n/a | note | ok | 3 | Invites the content of bedtime worry. Deep level. | None. |
| q:m1 | [money, light] 最近想買的東西是什麼？ ／追問：現在想到它，是什麼感覺？ | n/a | ok | ok | 4 | None found. | None. |
| q:m2 | [money, light, presumes positive] 最近花得最值得的一筆錢是什麼？ | n/a | ok | ok | 4 | None found. | None. |
| q:m3 | [money, light] 如果多出一小筆錢，你想怎麼用？ | n/a | ok | ok | 4 | None found. | None. |
| q:m4 | [money, light, presumes positive] 哪一樣便宜的小東西，讓你用得很開心？ | n/a | ok | ok | 4 | None found. | None. |
| q:m5 | [money, deep] 關於錢，最近最常想到的是哪一件事？ | n/a | ok | ok | 4 | None found. | None. |
| q:m6 | [money, deep] 你覺得「夠用」對你來說是什麼樣子？ | n/a | ok | ok | 4 | None found. | None. |
| q:m7 | [money, deep] 有什麼東西，你寧願多花一點也不想省？ | n/a | ok | ok | 4 | None found. | None. |
| q:s1 | [self, light] 最喜歡的季節是哪一個？為什麼？ | n/a | ok | ok | 4 | None found. | None. |
| q:s2 | [self, light] 最近一直重複聽的歌或看的東西是什麼？ ／追問：它現在讓你想到什麼？ | n/a | ok | ok | 4 | None found. | None. |
| q:s3 | [self, light] 一個人的時候，你最喜歡做什麼？ | n/a | ok | ok | 4 | None found. | None. |
| q:s4 | [self, light] 最近讓你好奇的一件事是什麼？ ／追問：關於這件事，你現在最想知道什麼？ | n/a | ok | ok | 4 | None found. | None. |
| q:s5 | [self, deep, presumes positive] 最近讓你有點驕傲的一件小事是什麼？ | n/a | ok | ok | 4 | None found. | None. |
| q:s6 | [self, deep] 你想對一個月前的自己說什麼？ | n/a | ok | ok | 4 | None found. | None. |
| q:s7 | [self, deep] 最近你對自己有什麼新的發現？ | n/a | ok | ok | 4 | None found. | None. |
| q:t1 | [small, light, low-day set] 今天看到什麼，讓你多看了一眼？ | n/a | ok | ok | 4 | None found. | None. |
| q:t2 | [small, light, low-day set] 今天最安靜的一刻是什麼時候？ | n/a | ok | ok | 4 | None found. | None. |
| q:t3 | [small, light, presumes positive] 今天有什麼小事，比你想的順利？ | n/a | ok | ok | 4 | None found. | None. |
| q:t4 | [small, light, low-day set] 現在窗外或身邊，是什麼樣子？ | n/a | ok | ok | 4 | None found. | None. |
| q:t5 | [small, light] 今天最想記下來的一個畫面是什麼？ | n/a | ok | ok | 4 | None found. | None. |
| q:t6 | [small, light, presumes positive] 最近笑出來的一刻是什麼？ | n/a | ok | ok | 4 | None found. | None. |
| q:t7 | [small, deep, presumes positive] 今天有哪一刻，你希望可以再久一點？ | n/a | ok | fixed | 3 | Presumes a moment worth keeping but was not tagged, so it could be drawn at full rate when the mood is unknown. | Tagged as presuming something good. |
| q:u1 | [unsure, light] 現在腦袋裡第一個冒出來的是什麼？ | n/a | fixed | ok | 4 | Was in the set drawn on a low day, although it asks for whatever comes to mind and is not about the senses. | Taken out of the low-day set. The question stays in the deck. |
| q:u2 | [unsure, light, low-day set] 如果用天氣形容現在，是什麼天氣？ | n/a | ok | ok | 4 | None found. | None. |
| q:u3 | [unsure, light] 現在最想要的是什麼？一件小事也可以。 | n/a | ok | ok | 4 | None found. | None. |
| q:u4 | [unsure, light, low-day set] 今天的你，最像哪一種顏色？ ／追問：今天的顏色有什麼不一樣？ | n/a | ok | ok | 4 | None found. | None. |
| q:u5 | [unsure, deep] 有什麼事放在心裡，還說不清楚？寫幾個字就好。 | n/a | ok | ok | 4 | None found. | None. |
| q:u6 | [unsure, deep] 最近最常想到的一件事是什麼？ | n/a | ok | ok | 4 | None found. | None. |
| q:u7 | [unsure, deep] 如果現在可以放下一件事，你想放下什麼？ | n/a | note | ok | 3 | Open enough to draw a dark answer. The risk check reads every answer. | None. On the panel list. |

## Summary of changes

313 items reviewed, 36 changed, none removed. All ids are unchanged.

| Kind of problem | Items | What was done |
|---|---|---|
| A light item presumed a good day, a good week or something to look forward to | c-l1, c-l2, c-l6, c-l10, f-l2, f-l11, f-c4, m-l3, m-l12 | Reworded to ask whether there was one (有沒有), so "no" is an ordinary answer |
| A light item presumed a home or a habit | m-l1, f-l6 | Home taken out; "cook or order" |
| Pressure to disclose, or a question a controlling partner could use | c-c10, c-d8 | c-c10 now offers a time to talk and says it need not be now; c-d8 asks how to respect private time or space without asking what is kept private |
| Safety with children at the table | d-3, d-10 | Water only, no hot tea; look out of a window, do not open one |
| A quiet-mode card that sent the person outdoors | card:shoes | A few steps indoors, to a window or the door |
| A card that presumed its answer | card:umbrella, card:key | Asked as "is there", with a conditional step |
| Fidelity to the source | solve:pick, wish:obstacle | The choice follows from weighing and feasibility; the obstacle is pictured, not only named |
| Prediction or a general claim | solve:change, quiz:held:low | "Usually" and "easily" became "sometimes" and "can" |
| Inaccurate wording | quiz:held:risk, lookback:chapters, c-c8 | "A little while ago" for a 36-hour hold; "three or four" where two are accepted; 今天 where any day was meant |
| A hard time presumed to be over | lookback:hard | "What helped, even a little" |
| Chinese that read as translated | card:door, lookback:matters, map:leans, map:meaning, map:language | Reworded |
| English that was not plain, or did not match the Chinese | g-1, values:piles, map:company, map:meaning | Reworded |
| Content tags in the question deck | q:t7, q:u1 | t7 tagged as presuming something good; u1 taken out of the low-day set (the question itself stays) |

Not changed, although noted:

- The paths leave out parts of their sources (problem orientation in Solve one problem, activity monitoring in One small action) and make weighing optional. The borrows notes do not claim those parts, and the limit notes say a worksheet done alone is not the treatment that was studied.
- `諮商心理師` in Looking back names one profession. An end-to-end test pins the word, and which professions to name is a question for the panel.
- `map:notice` stays first in the prompt order, which a test pins.
- New Chinese characters were added to interface text. The font subsets (`tools/subset-font.py`) were not rebuilt in this review; until they are, any character missing from the subset is drawn in the fallback font.

## For the clinician panel

These 25 items are the ones where a human expert's judgment is most needed. They are the items closest to risk (relationship safety, hard times, isolation), closest to the edge of what a self-guided tool should do, or where a borrowing from a treatment method was shortened.

| No. | Item | Where it appears | Chinese | English | Question for the expert |
|---|---|---|---|---|---|
| 1 | me-1 | For me only (couple), private reflection | 我可以對這個人說「不」，而不用擔心接下來會怎樣嗎？ | Can I say no to this person without worrying about what happens next? | Does it read as a self-check with a verdict? Is it safe if a partner sees the screen? |
| 2 | me-2 | For me only (couple), private reflection | 我和朋友、家人見面的時候，心裡是自在的嗎？ | When I see my friends and family, do I feel at ease about it? | Does it read as a self-check with a verdict? Is it safe if a partner sees the screen? |
| 3 | me-3 | For me only (couple), private reflection | 我的手機、我的錢、我的時間，是我自己決定的嗎？ | Are my phone, my money and my time mine to decide about? | Does it read as a self-check with a verdict? Is it safe if a partner sees the screen? |
| 4 | me-4 | For me only (couple), private reflection | 在這個人身邊，我可以是平常的自己嗎？ | Around this person, can I be my usual self? | Does it read as a self-check with a verdict? Is it safe if a partner sees the screen? |
| 5 | me-5 | For me only (couple), private reflection | 意見不同的時候，我說的話有被聽進去嗎？ | When we disagree, is what I say taken in? | Does it read as a self-check with a verdict? Is it safe if a partner sees the screen? |
| 6 | map:notice | Support map, first prompt | 如果這週過得很糟，誰會發現？ | Who would notice if you had a rough week? | Effect on a person whose answer is "nobody"; should it lead? |
| 7 | lookback:optIn | Looking back, opt-in screen | 這個練習會請你替一段日子分章節，寫一個高點和一個轉折。 回頭看有時會翻出比較重的東西。每一題都可以跳過，隨時可以停。 如果想整理的是創傷，那比較適合和諮商心理師一起做，不是在這裡一個人寫。 | This exercise asks you to give a stretch of time its chapters, and to write about a high point and a turning point. Looking back can bring up heavy things. Every question can be skipped, and you can stop at any time. If what you want to work through is trauma, a counselor is the place for that, not a page written alone here. | Is the warning enough? Which profession should be named? |
| 8 | lookback:high | Looking back, optional step | 這段日子裡的一個高點是什麼？那時候發生了什麼事？ | What was one high point of this time? What happened then? | Presumes a high point. |
| 9 | lookback:hard | Looking back, optional step, skip offered first | 想寫的話：有一段比較難的日子嗎？那時候有什麼幫上一點忙？ | If you want to: was there a hard stretch? What helped, even a little? | Does it stay clear of trauma probing for solo use? |
| 10 | solve:change | Solve one problem, branch for "nothing right now" | 有些事不是能解開的問題，像是失去，或是別人的決定。這種時候，換個角度看，或先寫下來，有時比找做法合適。 | Some things are not problems that can be solved, such as a loss or another person's choice. Looking at it from another angle, or writing it out, can fit better than listing options. | Is the redirection right for losses and for other people's choices? |
| 11 | small:acts | One small action, activity list | 寫下最多三件和它有關的事，從最容易的開始。 | Write up to three things connected to it, easiest first. | Is a graded list without activity monitoring a fair borrowing? |
| 12 | wish:letGo | Wish to plan, ending without a plan | 看清楚一個願望現在不可行，把它先放下，也是做完了這個練習。 | Seeing that a wish is not feasible for now and putting it down is also a complete ending to this exercise. | Could it read as giving up on something important? |
| 13 | values:fit | What matters to me, fit of last week | 上週做的事，和它貼近多少？ | How close did last week come to it? | Risk of self-blame on a low fit. |
| 14 | quiz:act:stuck | Quiz, second tap | 悶悶的，動不起來 | Low and stuck | Does it read as a mood label? |
| 15 | card:chair | Next-step card | 如果對面坐著一個聽得懂的人，想先說哪一句？ 把那一句寫下來，只給自己看。 | If someone who listens well sat across from you, what would you say first? Write that sentence down, for your eyes only. | Disclosure prompt used alone. |
| 16 | c-c10 | Deck: couple, closer, ask | 有沒有什麼事，你想找個時間跟我說？現在不說也可以。 | Is there something you would like to find time to tell me? It does not have to be now. | Pressure to disclose between partners. |
| 17 | c-d5 | Deck: couple, deep, ask | 之前一段不好過的日子裡，是什麼幫你撐過來的？ | In a hard stretch you have been through, what helped you get through it? | Hard time, asked by what helped. |
| 18 | c-d8 | Deck: couple, deep, ask | 你想留給自己的時間或空間，我可以怎麼尊重？ | How can I respect the time or space you want to keep for yourself? | Privacy between partners; could it still be used to probe? |
| 19 | f-d7 | Deck: friends, deep, ask | 有哪句話你一直想對我說？ | Is there something you have been meaning to say to me? | Pressure to say something held back. |
| 20 | m-l7 | Deck: family, light, ask | 你最喜歡哪個節日？那天你喜歡做什麼？ | Which holiday do you like most, and what do you like to do that day? | Holidays in families where they are hard; children may be present. |
| 21 | m-c8 | Deck: family, closer, ask | 你心情不好的時候，比較想有人陪，還是自己待一下？ | When you feel low, would you prefer company or some time alone? | Answered aloud in front of family. |
| 22 | m-d3 | Deck: family, deep, ask | 有哪件事如果重來，你會想換個做法？ | What is something you would do differently if you could? | May be heard as a request for an apology. |
| 23 | t-4 | Deck: any, light, thanks | 對方做了、你當時沒說謝謝的一件事。 | Something the other person did that you did not thank them for at the time. | Gratitude as a ledger. |
| 24 | q:b6 | Today question: body, deep | 最近身體有沒有在提醒你什麼？ | Has your body been trying to tell you something lately? | Next to health. |
| 25 | q:u7 | Today question: unsure, deep | 如果現在可以放下一件事，你想放下什麼？ | If you could put one thing down right now, what would it be? | May draw a dark answer. |

### How to run the rating

1. Recruit 5 to 8 raters with relevant licences or research experience (for example counseling or clinical psychology, couple and family work, social work, and at least one native reader of Taiwan Mandarin). Record each rater's profession and years of practice.
2. Give each rater the item list above, the stated purpose of each area from `docs/design-modes.md`, and the sheet below. Raters work alone and do not see each other's ratings.
3. Relevance: 1 not relevant, 2 somewhat relevant, 3 quite relevant, 4 highly relevant, each for the item's stated purpose.
4. I-CVI for an item is the number of raters giving 3 or 4 divided by the number of raters. A common rule keeps an item at .78 or above with 6 or more raters, and asks for full agreement with 5 or fewer. Report the scale-level average per area as well, and the exact counts.
5. Any single "no" on safety sends the item back for rewording or removal, whatever its I-CVI.
6. Report the results as they come out, including items that fail, and replace this file's ratings with the panel's.

### Rating sheet (one copy per rater)

Rater code: ______  Profession and licence: ______  Years of practice: ______  Date: ______

| No. | Item | Relevance (1 to 4) | Safe for solo or paired use (yes / no) | Wording natural in Chinese (yes / no) | Wording natural in English (yes / no) | Suggested rewording or comment |
|---|---|---|---|---|---|---|
| 1 | me-1 |  |  |  |  |  |
| 2 | me-2 |  |  |  |  |  |
| 3 | me-3 |  |  |  |  |  |
| 4 | me-4 |  |  |  |  |  |
| 5 | me-5 |  |  |  |  |  |
| 6 | map:notice |  |  |  |  |  |
| 7 | lookback:optIn |  |  |  |  |  |
| 8 | lookback:high |  |  |  |  |  |
| 9 | lookback:hard |  |  |  |  |  |
| 10 | solve:change |  |  |  |  |  |
| 11 | small:acts |  |  |  |  |  |
| 12 | wish:letGo |  |  |  |  |  |
| 13 | values:fit |  |  |  |  |  |
| 14 | quiz:act:stuck |  |  |  |  |  |
| 15 | card:chair |  |  |  |  |  |
| 16 | c-c10 |  |  |  |  |  |
| 17 | c-d5 |  |  |  |  |  |
| 18 | c-d8 |  |  |  |  |  |
| 19 | f-d7 |  |  |  |  |  |
| 20 | m-l7 |  |  |  |  |  |
| 21 | m-c8 |  |  |  |  |  |
| 22 | m-d3 |  |  |  |  |  |
| 23 | t-4 |  |  |  |  |  |
| 24 | q:b6 |  |  |  |  |  |
| 25 | q:u7 |  |  |  |  |  |

Overall comments (anything missing from the item pool, anything that should not be in a self-guided app):

______
