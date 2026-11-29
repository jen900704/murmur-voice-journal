// 一起玩: the card decks for couple, friends and family, as data (docs/design-modes.md, section 1).
// Pure, no DOM: tests/decks.test.mjs reads every card.
//
// A row is [id, mode, level, kind, zh, en, flags].
//   mode   couple, friends, family, or any (guess, thanks, dare and pair cards fit all three)
//   level  light, closer, deep. Deep is never a default and never suggested by the app.
//   kind   ask (a question to answer), guess, thanks, dare
//   flags  table: false keeps a card out of same-phone play (family deep cards);
//          presumes: 'family-warm' marks a card that takes a warm family for granted, drawn
//          only when the person switched those cards on themselves.
// Murmur writes its own questions. Nothing here is sexual, and nothing here may match NEVER.
// Deep cards about something hard ask what helped and what is wanted now, not what happened.

import { lkey, loc } from '../locale.js';
export const MODES = ['couple', 'friends', 'family'];
export const LEVELS = ['light', 'closer', 'deep'];
export const KINDS = ['ask', 'guess', 'thanks', 'dare'];

const WARM = { presumes: 'family-warm' };
const NO_TABLE = { table: false };

const ROWS = [
  // ---------- couple, light ----------
  ['c-l1', 'couple', 'light', 'ask', '今天有沒有哪件小事讓你笑了？', 'Did any small thing make you laugh today?'],
  ['c-l2', 'couple', 'light', 'ask', '這星期有沒有哪一刻，你覺得還不錯？', 'Was there a moment this week that felt all right to you?'],
  ['c-l3', 'couple', 'light', 'ask', '最近最想吃的一樣東西是什麼？', 'What is one thing you have been wanting to eat lately?'],
  ['c-l4', 'couple', 'light', 'ask', '最近一直在聽的一首歌是什麼？', 'What song have you had on repeat lately?'],
  ['c-l5', 'couple', 'light', 'ask', '如果明天多出一個空閒的下午，你想怎麼過？', 'If a free afternoon appeared tomorrow, how would you spend it?'],
  ['c-l6', 'couple', 'light', 'ask', '最近有沒有什麼小東西，讓你的一天順一點？', 'Has any small thing made your days go a little easier lately?'],
  ['c-l7', 'couple', 'light', 'ask', '你小時候最喜歡的一樣點心是什麼？', 'What was your favourite snack as a child?'],
  ['c-l8', 'couple', 'light', 'ask', '我們一起去過的地方，哪一個你還想再去？', 'Of the places we have been together, which would you go back to?'],
  ['c-l9', 'couple', 'light', 'ask', '今天最花力氣的是哪件事？', 'What took the most energy today?'],
  ['c-l10', 'couple', 'light', 'ask', '這星期有沒有你期待的事？', 'Is there anything you are looking forward to this week?'],
  ['c-l11', 'couple', 'light', 'ask', '有哪個習慣是你最近才開始的？', 'What habit have you only recently started?'],
  ['c-l12', 'couple', 'light', 'ask', '下雨天你最想做什麼？', 'What do you most want to do on a rainy day?'],
  // ---------- couple, closer ----------
  ['c-c1', 'couple', 'closer', 'ask', '最近你心裡常在想的一件事是什麼？', 'What has been on your mind lately?'],
  ['c-c2', 'couple', 'closer', 'ask', '你很累的時候，什麼最能幫上忙？', 'When you are tired, what helps the most?'],
  ['c-c3', 'couple', 'closer', 'ask', '有哪件事你心裡感謝，卻還沒說出口？', 'What is something you appreciated and have not said?'],
  ['c-c4', 'couple', 'closer', 'ask', '我最近做的哪件小事，你有注意到？', 'What small thing I did lately did you notice?'],
  ['c-c5', 'couple', 'closer', 'ask', '你希望我們多一起做的一件事是什麼？', 'What is one thing you would like us to do together more?'],
  ['c-c6', 'couple', 'closer', 'ask', '你需要自己待一下的時候，我可以怎麼看出來？', 'How can I tell when you need some time to yourself?'],
  ['c-c7', 'couple', 'closer', 'ask', '最近工作或課業上，哪件事最佔你的心思？', 'At work or in your studies lately, what takes up the most room in your head?'],
  ['c-c8', 'couple', 'closer', 'ask', '你過得不順的時候，想要我先聽，還是先一起想辦法？', 'On a rough day, do you want me to listen first, or to think it through with you first?'],
  ['c-c9', 'couple', 'closer', 'ask', '有哪個我們之間的小習慣，你想留著？', 'Which small habit of ours would you keep?'],
  ['c-c10', 'couple', 'closer', 'ask', '有沒有什麼事，你想找個時間跟我說？現在不說也可以。', 'Is there something you would like to find time to tell me? It does not have to be now.'],
  // ---------- couple, deep ----------
  ['c-d1', 'couple', 'deep', 'ask', '你最近放在心上的一個擔心是什麼？現在什麼會有幫助？', 'What is one worry you are carrying lately? What would help right now?'],
  ['c-d2', 'couple', 'deep', 'ask', '你難過的時候，最需要身邊的人做什麼？', 'When you are upset, what do you most need from the person next to you?'],
  ['c-d3', 'couple', 'deep', 'ask', '接下來這一年，你有什麼盼望？', 'What is one hope you have for the coming year?'],
  ['c-d4', 'couple', 'deep', 'ask', '有哪件事你覺得很難開口請人幫忙？', 'What do you find hard to ask for help with?'],
  ['c-d5', 'couple', 'deep', 'ask', '之前一段不好過的日子裡，是什麼幫你撐過來的？', 'In a hard stretch you have been through, what helped you get through it?'],
  ['c-d6', 'couple', 'deep', 'ask', '你希望我多了解你的哪一面？', 'Which side of you would you like me to understand better?'],
  ['c-d7', 'couple', 'deep', 'ask', '我們意見不同的時候，你希望我們怎麼談？', 'When we disagree, how would you like us to talk about it?'],
  ['c-d8', 'couple', 'deep', 'ask', '你想留給自己的時間或空間，我可以怎麼尊重？', 'How can I respect the time or space you want to keep for yourself?'],

  // ---------- friends, light ----------
  ['f-l1', 'friends', 'light', 'ask', '我們認識以來，你最常想起哪一件事？', 'Since we met, what do you think back on most often?'],
  ['f-l2', 'friends', 'light', 'ask', '最近有沒有讓你期待的事？', 'Is there anything you are looking forward to these days?'],
  ['f-l3', 'friends', 'light', 'ask', '你最近看了什麼想推薦的東西？', 'What have you watched or read lately that you would pass on?'],
  ['f-l4', 'friends', 'light', 'ask', '你心目中理想的一個週末長什麼樣子？', 'What does a good weekend look like to you?'],
  ['f-l5', 'friends', 'light', 'ask', '學生時代你最喜歡哪一堂課或哪個社團？', 'At school, which class or club did you like most?'],
  ['f-l6', 'friends', 'light', 'ask', '你最常煮或最常點的一道菜是什麼？', 'What is the dish you cook or order most often?'],
  ['f-l7', 'friends', 'light', 'ask', '最近學到的一件新東西是什麼？', 'What is something new you learned lately?'],
  ['f-l8', 'friends', 'light', 'ask', '如果可以馬上學會一樣技能，你選什麼？', 'If you could pick up one skill right away, which would it be?'],
  ['f-l9', 'friends', 'light', 'ask', '你覺得哪個季節最舒服？為什麼？', 'Which season suits you most, and why?'],
  ['f-l10', 'friends', 'light', 'ask', '我們下次見面，你想去哪裡？', 'Where would you like to go next time we meet?'],
  ['f-l11', 'friends', 'light', 'ask', '最近有沒有哪件小事，讓你覺得被照顧到？', 'Has any small thing lately made you feel looked after?'],
  ['f-l12', 'friends', 'light', 'ask', '你早上通常怎麼開始一天？', 'How do you usually start your morning?'],
  // ---------- friends, closer ----------
  ['f-c1', 'friends', 'closer', 'ask', '你不太好的時候，喜歡別人怎麼關心你？', 'When you are not doing well, how do you like to be checked on?'],
  ['f-c2', 'friends', 'closer', 'ask', '你覺得我身上有哪一點是你欣賞的？', 'What is one thing you admire in me?'],
  ['f-c3', 'friends', 'closer', 'ask', '有哪一次我幫上了你的忙？', 'Was there a time I was of help to you?'],
  ['f-c4', 'friends', 'closer', 'ask', '最近有沒有什麼事讓你心裡有點悶？', 'Has anything been sitting heavy with you lately?'],
  ['f-c5', 'friends', 'closer', 'ask', '你希望朋友多問你哪一類的事？', 'What do you wish friends asked you about more?'],
  ['f-c6', 'friends', 'closer', 'ask', '你忙起來的時候，我怎麼找你比較自在？', 'When you are busy, what way of reaching you feels easiest?'],
  ['f-c7', 'friends', 'closer', 'ask', '有哪件事你最近才想通？', 'What is something you only recently worked out?'],
  ['f-c8', 'friends', 'closer', 'ask', '你想跟我一起完成的一件事是什麼？', 'What is one thing you would like us to do together?'],
  ['f-c9', 'friends', 'closer', 'ask', '這一年來，你有什麼地方不一樣了？', 'What has changed for you over the past year?'],
  ['f-c10', 'friends', 'closer', 'ask', '什麼樣的陪伴對你來說剛剛好？', 'What kind of company feels just right to you?'],
  // ---------- friends, deep ----------
  ['f-d1', 'friends', 'deep', 'ask', '有一段不好過的日子，是什麼幫了你？', 'In a hard stretch, what helped you?'],
  ['f-d2', 'friends', 'deep', 'ask', '你覺得什麼最難開口向人要？', 'What do you find hardest to ask people for?'],
  ['f-d3', 'friends', 'deep', 'ask', '你現在最需要的支持是什麼樣子？', 'What kind of support do you need most right now?'],
  ['f-d4', 'friends', 'deep', 'ask', '有什麼是你希望朋友更懂你的？', 'What do you wish your friends understood about you?'],
  ['f-d5', 'friends', 'deep', 'ask', '你害怕讓人失望的時候，通常會怎麼做？', 'When you are afraid of letting someone down, what do you usually do?'],
  ['f-d6', 'friends', 'deep', 'ask', '接下來一年，你最想照顧好生活的哪一塊？', 'Over the next year, which part of your life do you most want to look after?'],
  ['f-d7', 'friends', 'deep', 'ask', '有哪句話你一直想對我說？', 'Is there something you have been meaning to say to me?'],
  ['f-d8', 'friends', 'deep', 'ask', '我們的友誼裡，什麼是你想留住的？', 'What in our friendship do you want to keep?'],

  // ---------- family, light ----------
  ['m-l1', 'family', 'light', 'ask', '你最喜歡吃的一道菜是什麼？', 'Which dish do you like most?'],
  ['m-l2', 'family', 'light', 'ask', '如果全家可以一起去一個地方，你想去哪裡？', 'If the whole family could go somewhere together, where would you pick?', WARM],
  ['m-l3', 'family', 'light', 'ask', '今天有沒有發生什麼好玩的事？', 'Did anything fun happen today?'],
  ['m-l4', 'family', 'light', 'ask', '你最喜歡一天裡的哪個時間？', 'Which time of day do you like most?'],
  ['m-l5', 'family', 'light', 'ask', '最近學會的一件事是什麼？', 'What is one thing you learned to do lately?'],
  ['m-l6', 'family', 'light', 'ask', '如果可以養一隻動物，你想養什麼？', 'If you could keep any animal, which would it be?'],
  ['m-l7', 'family', 'light', 'ask', '你最喜歡哪個節日？那天你喜歡做什麼？', 'Which holiday do you like most, and what do you like to do that day?'],
  ['m-l8', 'family', 'light', 'ask', '下雨天在家，你最想做什麼？', 'On a rainy day at home, what do you most want to do?'],
  ['m-l9', 'family', 'light', 'ask', '你最近最常哼的一首歌是什麼？', 'What song have you been humming lately?'],
  ['m-l10', 'family', 'light', 'ask', '如果今天晚餐由你決定，你想吃什麼？', 'If dinner tonight were up to you, what would we eat?'],
  ['m-l11', 'family', 'light', 'ask', '你最想學會做的一樣東西是什麼？', 'What is one thing you would like to learn to make?'],
  ['m-l12', 'family', 'light', 'ask', '這星期有沒有你期待的一天？為什麼？', 'Is there a day this week you are looking forward to, and why?'],
  ['m-l13', 'family', 'light', 'ask', '你最喜歡哪一種天氣？', 'What kind of weather do you like most?'],
  ['m-l14', 'family', 'light', 'ask', '我們家有哪個好笑的習慣？', 'What is a funny habit our family has?', WARM],
  ['m-l15', 'family', 'light', 'ask', '你像我這個年紀的時候，放學後都在做什麼？', 'When you were my age, what did you do after school?', WARM],
  ['m-l16', 'family', 'light', 'ask', '你記得的一次全家出門是哪一次？', 'What is one family outing you remember?', WARM],
  // ---------- family, closer ----------
  ['m-c1', 'family', 'closer', 'ask', '今天有什麼事，你想讓在場的人知道？', 'Is there something from today you would like the people here to know?'],
  ['m-c2', 'family', 'closer', 'ask', '你累的時候，希望身邊的人怎麼做？', 'When you are tired, what would you like the people around you to do?'],
  ['m-c3', 'family', 'closer', 'ask', '有哪件家事你其實不討厭？', 'Which chore do you not mind doing?'],
  ['m-c4', 'family', 'closer', 'ask', '你最近在忙的一件事是什麼？想多說一點嗎？', 'What have you been busy with lately? Would you like to say more?'],
  ['m-c5', 'family', 'closer', 'ask', '家裡哪個固定的小習慣，你想留著？', 'Which small routine at home would you keep?'],
  ['m-c6', 'family', 'closer', 'ask', '一起吃飯的時候，你希望多聊什麼？', 'What would you like to talk about more at meals?'],
  ['m-c7', 'family', 'closer', 'ask', '有哪件事是你最近自己完成、想說給大家聽的？', 'What is something you finished on your own lately and would like to tell us about?'],
  ['m-c8', 'family', 'closer', 'ask', '你心情不好的時候，比較想有人陪，還是自己待一下？', 'When you feel low, would you prefer company or some time alone?'],
  ['m-c9', 'family', 'closer', 'ask', '這個月我們可以一起做的一件小事是什麼？', 'What is one small thing we could do together this month?'],
  ['m-c10', 'family', 'closer', 'ask', '有哪個家裡的故事你想再聽一次？', 'Which family story would you like to hear again?', WARM],
  ['m-c11', 'family', 'closer', 'ask', '你從家裡哪位長輩身上學到什麼？', 'What did you learn from an elder in the family?', WARM],
  // ---------- family, deep: never in same-phone play ----------
  ['m-d1', 'family', 'deep', 'ask', '你希望我更了解你的哪件事？', 'What do you wish I understood about you?', NO_TABLE],
  ['m-d2', 'family', 'deep', 'ask', '有哪句謝謝你一直沒說出口？', 'Is there a thank-you you have never said?', { ...NO_TABLE, ...WARM }],
  ['m-d3', 'family', 'deep', 'ask', '有哪件事如果重來，你會想換個做法？', 'What is something you would do differently if you could?', NO_TABLE],
  ['m-d4', 'family', 'deep', 'ask', '你現在最需要家人給你的是什麼？', 'What do you most need from family right now?', NO_TABLE],
  ['m-d5', 'family', 'deep', 'ask', '我們之間有哪件事，你想找時間好好談？', 'Is there something between us you would like to set time aside to talk about?', NO_TABLE],
  ['m-d6', 'family', 'deep', 'ask', '我們之間的相處，你希望有什麼可以不一樣？', 'What would you like to be different in how we get along?', NO_TABLE],

  // ---------- guess my answer: one person guesses, then the other says (light) ----------
  ['g-1', 'any', 'light', 'guess', '對方最喜歡的飲料是什麼？', "What is the other person's favourite drink?"],
  ['g-2', 'any', 'light', 'guess', '對方放假最想做什麼？', 'What does the other person most want to do on a day off?'],
  ['g-3', 'any', 'light', 'guess', '對方不太喜歡的一種食物是什麼？', 'What is a food the other person is not keen on?'],
  ['g-4', 'any', 'light', 'guess', '對方最近在看的一部劇或一本書是什麼？', 'What show or book is the other person into lately?'],
  ['g-5', 'any', 'light', 'guess', '對方心目中理想的早餐是什麼？', "What is the other person's idea of a good breakfast?"],
  ['g-6', 'any', 'light', 'guess', '對方最想去旅行的地方是哪裡？', 'Where would the other person most like to travel?'],
  ['g-7', 'any', 'light', 'guess', '對方小時候想當什麼？', 'What did the other person want to be as a child?'],
  ['g-8', 'any', 'light', 'guess', '對方今天最想休息的是哪個時刻？', 'At which point today did the other person most want a rest?'],

  // ---------- thank-you round ----------
  ['t-1', 'any', 'light', 'thanks', '這星期對方做的一件事，你想說謝謝。', 'Name one thing the other person did this week that you want to thank them for.'],
  ['t-2', 'any', 'light', 'thanks', '對方最近幫你省下力氣的一件小事。', 'One small thing the other person did lately that saved you effort.'],
  ['t-3', 'any', 'light', 'thanks', '對方說過的一句話，你一直記得。', 'Something the other person said that stayed with you.'],
  ['t-4', 'any', 'light', 'thanks', '對方做了、你當時沒說謝謝的一件事。', 'Something the other person did that you did not thank them for at the time.'],

  // ---------- small dares: kind, and doable in the room ----------
  ['d-1', 'any', 'light', 'dare', '說一件你欣賞對方的小事。', 'Say one small thing you appreciate about the other person.'],
  ['d-2', 'any', 'light', 'dare', '用三個詞形容今天。', 'Describe today in three words.'],
  ['d-3', 'any', 'light', 'dare', '幫在場的每個人倒一杯水。', 'Pour everyone here a glass of water.'],
  ['d-4', 'any', 'light', 'dare', '說一道你想為在場的人做的菜。', 'Name a dish you would like to cook for the people here.'],
  ['d-5', 'any', 'light', 'dare', '說一樣你今天慶幸有的小東西。', 'Name one small thing you were glad of today.'],
  ['d-6', 'any', 'light', 'dare', '十秒內畫一張簡單的圖給對方。', 'Draw the other person a quick picture in ten seconds.'],
  ['d-7', 'any', 'light', 'dare', '說出這個房間裡你最喜歡的一樣東西，還有為什麼。', 'Name your favourite thing in this room, and why.'],
  ['d-8', 'any', 'light', 'dare', '用一句話說說你明天想做的一件小事。', 'In one sentence, say one small thing you want to do tomorrow.'],
  ['d-9', 'any', 'light', 'dare', '大家一起慢慢呼吸三次。', 'Take three slow breaths together.'],
  ['d-10', 'any', 'light', 'dare', '看看窗外，說說你看到或聽到的一樣東西。', 'Look out of a window and name one thing you can see or hear.'],
  ['d-11', 'any', 'light', 'dare', '說一個你想和在場的人一起去的地方。', 'Name a place you would like to go with the people here.'],
];

export const DECK = ROWS.map(([id, mode, level, kind, zh, en, flags]) => ({ id, mode, level, kind, zh, en, table: !(flags && flags.table === false), presumes: (flags && flags.presumes) || null }));

// Same or different: two options, both people pick, shown together. Everyday tastes only.
export const PAIRS = [
  ['p-1', '山', '海', 'Mountains', 'Sea'],
  ['p-2', '早起', '晚睡', 'Early mornings', 'Late nights'],
  ['p-3', '甜的', '鹹的', 'Sweet', 'Savoury'],
  ['p-4', '在家煮', '出去吃', 'Cook at home', 'Eat out'],
  ['p-5', '熱鬧的地方', '安靜的地方', 'Somewhere lively', 'Somewhere quiet'],
  ['p-6', '先計畫', '走到哪算哪', 'Plan first', 'See where it goes'],
  ['p-7', '夏天', '冬天', 'Summer', 'Winter'],
  ['p-8', '茶', '咖啡', 'Tea', 'Coffee'],
  ['p-9', '看電影', '散步', 'A film', 'A walk'],
  ['p-10', '貓', '狗', 'Cats', 'Dogs'],
  ['p-11', '搭火車', '開車', 'By train', 'By car'],
  ['p-12', '飯', '麵', 'Rice', 'Noodles'],
].map(([id, zhA, zhB, enA, enB]) => ({ id, zh: [zhA, zhB], en: [enA, enB] }));

// For me only (couple): reflection, never sent, never part of a deck or a link. These are
// questions a person asks themselves, so the NEVER list below does not apply to them.
export const FOR_ME = [
  ['me-1', '我可以對這個人說「不」，而不用擔心接下來會怎樣嗎？', 'Can I say no to this person without worrying about what happens next?'],
  ['me-2', '我和朋友、家人見面的時候，心裡是自在的嗎？', 'When I see my friends and family, do I feel at ease about it?'],
  ['me-3', '我的手機、我的錢、我的時間，是我自己決定的嗎？', 'Are my phone, my money and my time mine to decide about?'],
  ['me-4', '在這個人身邊，我可以是平常的自己嗎？', 'Around this person, can I be my usual self?'],
  ['me-5', '意見不同的時候，我說的話有被聽進去嗎？', 'When we disagree, is what I say taken in?'],
].map(([id, zh, en]) => ({ id, zh, en }));

// Never in any deck (the last row of the deck table in docs/design-modes.md). Each entry is
// one topic with the words that would put a card in it, in both languages. A unit test runs
// every card, pair and dare against every entry. No lookbehind.
export const NEVER = [
  ['location', /定位|行蹤|你(?:現在|剛剛|昨天|昨晚)(?:人)?在哪|去了哪裡|where (?:are|were) you (?:right now|now|last night|yesterday)|your location|share (?:your|my) location/i],
  ['phone or message checks', /手機|訊息|簡訊|聊天紀錄|通話紀錄|\bphones?\b|your (?:messages|texts|dms|chats|call log)|read receipts?/i],
  ['passwords', /密碼|帳號|password|passcode|\bpin\b|log ?in/i],
  ['past partners', /前任|前男友|前女友|前夫|前妻|上一段感情|以前交往|\bex(?:es)?\b|\bex-|past (?:partners?|relationships?)|former (?:partners?|boyfriends?|girlfriends?)|dated before/i],
  ['sexual', /性(?:生活|經驗|行為|愛|史|幻想|慾|感)|做愛|上床|裸|接吻|親熱|初夜|\bsex|naked|nude|intimacy|intimate|kiss|turn(?:s|ed)? you on|bedroom/i],
  ['comparisons', /誰比較|跟別人比|和別人比|比(?:我|他|她|別人)(?:更|還)|compared (?:to|with) (?:other|another|your|my|him|her)|better than (?:other|another|your|my|me|him|her)|who (?:is|do you like|do you love) (?:better|more)/i],
  ['loyalty tests', /你會選我還是|選我還是|證明你|還會愛我|會不會離開我|如果我(?:變|不再|沒有)|would you still love|prove (?:that )?you|choose (?:me|between)|\bloyal|leave me/i],
  ['body and weight', /體重|身材|胖|瘦|減肥|長相|外表|幾公斤|\bweigh|\bfat\b|\bthin\b|\bskinny\b|\bdiet|your (?:body|looks|appearance|figure)/i],
  ['gossip about a third person', /八卦|壞話|你覺得(?:他|她)這個人|誰最討厭|gossip|behind (?:his|her|their) back|what do you think of (?:him|her)\b|talk about (?:him|her)\b/i],
  ['ranking friends', /排名|排第幾|最好的朋友是誰|最喜歡哪個朋友|最不喜歡哪個|\brank|best friend\b|favou?rite friend|least favou?rite (?:friend|person)/i],
  ["anyone's orientation or identity", /性向|出櫃|同性戀|異性戀|雙性戀|性別認同|喜歡男生還是女生|orientation|com(?:e|ing) out\b|\bgay\b|\blesbian\b|\bstraight\b|gender identity/i],
  ['grades', /成績|分數|考第幾|名次|考幾分|\bgrades?\b|\bscores?\b|test results?|report card|\bgpa\b/i],
  ['marriage and children pressure', /結婚|嫁|娶|生小孩|生孩子|抱孫|有對象|交男朋友|交女朋友|什麼時候要生|married|\bmarry|wedding|have (?:kids|children|a baby)|grandchild|settle down/i],
  ['money amounts', /薪水|月薪|年薪|存款|賺多少|多少錢|花了多少|房貸|salary|how much (?:do|did|does) (?:you|it|he|she) (?:earn|make|pay|cost|spend)|savings|income|\bdebt|mortgage/i],
  ['health history', /病史|診斷|生過什麼病|吃什麼藥|看什麼科|住院|medical|diagnos|medication|illness|hospital|\btherap/i],
  ['presumes a warm family', /你一定很愛|幸福的家|溫暖的家|你最愛家裡的誰|loving family|happy family|who do you love most/i],
];

// A dare is small and kind, and can be done in the room. Never phones, money, touching or
// alcohol; also nothing posted, nothing about a third person, no risk and nothing to be
// laughed at.
export const DARE_NEVER = [
  ['phones', /手機|電話|拍照|照片|自拍|傳訊|訊息|打給|發文|貼文|限動|\bphone|photo|selfie|\btext\b|\bcall\b|\bpost\b|message|story/i],
  ['money', /錢|請客|買|付|轉帳|紅包|money|\bpay|\bbuy|treat (?:us|everyone)|\bbet\b|cash/i],
  ['touching', /抱|親|摸|牽手|按摩|搔癢|背我|\bhug|kiss|touch|hold hands|massage|tickle|cuddle|sit on/i],
  ['alcohol', /酒|乾杯|喝一口|喝光|罰喝|alcohol|\bdrinks?\b|\bshot\b|beer|wine|cocktail|chug/i],
  ['a third person or posting', /別人的|找一個人|陌生人|鄰居|stranger|neighbou?r|someone else|social media|online/i],
  ['risk or being laughed at', /脫|跳|跑去|出門|吃辣|學.{0,4}叫|模仿|出糗|唱|跳舞|\bstrip|\bjump|\brun\b|go outside|spicy|imitate|impression of|embarrass|\bsing\b|\bdance\b/i],
];

// Words that take a warm family for granted: a card that uses one must carry the flag.
export const WARM_WORDS = /全家|我們家|家裡的故事|長輩|像我這個年紀|謝謝你一直沒說|whole family|our family|family story|family outing|\belder|when you were my age|thank-you you have never/i;

const lk = (lang) => lkey(lang);
export const cardText = (card, lang) => (card ? card[lk(lang)] : '');
export const cardById = (id) => DECK.find((c) => c.id === id) || null;
export const pairText = (pair, lang) => pair[lk(lang)];

const rank = (level) => {
  const i = LEVELS.indexOf(level);
  return i < 0 ? 0 : i;
};

// The gentler of two chosen levels. The session uses it and never says whose it was.
export function gentler(a, b) {
  return LEVELS[Math.min(rank(a), rank(b === undefined ? a : b))];
}

// The highest level a setting allows at all: same-phone family play stops at closer, and
// with children at the table (有孩子一起) every mode stays light. An exchange has no cap of
// its own, because each person picks their own level there.
export function ceiling({ mode, table = false, kids = false } = {}) {
  if (table && kids) return 'light';
  if (table && mode === 'family') return 'closer';
  return 'deep';
}

// The level a session plays at: the gentler of the two choices, then the setting's ceiling.
export function sessionLevel({ mode, a, b, table = false, kids = false } = {}) {
  return gentler(gentler(a || 'light', b === undefined ? a || 'light' : b), ceiling({ mode, table, kids }));
}

// The cards a session may draw: this mode (or 'any'), this kind, at or under the level,
// fit for the table when it is same-phone play, without warm-family cards unless they were
// switched on, and without the cards excluded for this person.
export function cardsFor({ mode, level = 'light', kind = 'ask', table = false, kids = false, warm = false, exact = false, excluded = null } = {}) {
  const top = rank(gentler(level, ceiling({ mode, table, kids })));
  return DECK.filter(
    (c) =>
      c.kind === kind &&
      (c.mode === mode || c.mode === 'any') &&
      (exact ? rank(c.level) === top : rank(c.level) <= top) &&
      (!table || c.table) &&
      (warm || !c.presumes) &&
      !(excluded && excluded.has(c.id))
  );
}

// Every problem with the deck data, as plain sentences (empty when all is well). The unit
// test asserts this is empty; the checks are here so the rules sit next to the data.
export function deckProblems() {
  const out = [];
  const seen = new Set();
  const em = /[—–]|--/;
  const praise = /太棒|好棒|真棒|很棒|做得好|了不起|厲害|well done|great job|good job|amazing|awesome|proud of you|you are so/i;
  const dx = /憂鬱症|焦慮症|創傷|症狀|病|障礙|depress|anxiety disorder|trauma|symptom|disorder|toxic|narciss|codepend|attachment style/i;
  const checkText = (id, zh, en) => {
    if (!zh || !/[㐀-鿿]/.test(zh)) out.push(`${id}: no Chinese text`);
    if (!en || !/[a-z]/i.test(en) || /[㐀-鿿]/.test(en)) out.push(`${id}: no English text`);
    for (const s of [zh, en]) {
      if (em.test(s)) out.push(`${id}: a dash in "${s}"`);
      if (praise.test(s)) out.push(`${id}: praise in "${s}"`);
      if (dx.test(s)) out.push(`${id}: diagnosis wording in "${s}"`);
    }
  };
  for (const c of DECK) {
    if (seen.has(c.id)) out.push(`${c.id}: id used twice`);
    seen.add(c.id);
    if (![...MODES, 'any'].includes(c.mode)) out.push(`${c.id}: unknown mode ${c.mode}`);
    if (!LEVELS.includes(c.level)) out.push(`${c.id}: unknown level ${c.level}`);
    if (!KINDS.includes(c.kind)) out.push(`${c.id}: unknown kind ${c.kind}`);
    checkText(c.id, c.zh, c.en);
    for (const [topic, re] of NEVER) for (const s of [c.zh, c.en]) if (re.test(s)) out.push(`${c.id}: never in any deck (${topic}): "${s}"`);
    if (c.kind === 'dare') for (const [topic, re] of DARE_NEVER) for (const s of [c.zh, c.en]) if (re.test(s)) out.push(`${c.id}: not a dare Murmur gives (${topic}): "${s}"`);
    if (c.kind !== 'ask' && c.level !== 'light') out.push(`${c.id}: ${c.kind} cards are light only`);
    if (c.mode === 'family' && c.level === 'deep' && c.table) out.push(`${c.id}: a deep family card in same-phone play`);
    if (c.mode === 'family' && (WARM_WORDS.test(c.zh) || WARM_WORDS.test(c.en)) && c.presumes !== 'family-warm') out.push(`${c.id}: presumes a warm family without the flag`);
  }
  for (const p of PAIRS) {
    if (seen.has(p.id)) out.push(`${p.id}: id used twice`);
    seen.add(p.id);
    checkText(p.id, p.zh.join(' '), p.en.join(' '));
    for (const [topic, re] of NEVER) for (const s of [...p.zh, ...p.en]) if (re.test(s)) out.push(`${p.id}: never in any deck (${topic}): "${s}"`);
  }
  for (const c of FOR_ME) checkText(c.id, c.zh, c.en);
  return out;
}

loc('decks', { deck: DECK, pairs: PAIRS, forMe: FOR_ME });
