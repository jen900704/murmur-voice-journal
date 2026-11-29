// Looking back (回頭看): opt in. A period, its chapters, a high point, a turning point,
// optionally a hard stretch and what helped, then what this says about what matters now.
// After life review (Butler, 1963; Westerhof & Bohlmeijer, 2014) and the life story interview.
// Prompts ask what happened and what helped, from a step back; none asks "why" (Kross et al.,
// 2005), because going over the past can turn into brooding (Nolen-Hoeksema et al., 2008).
// When it may open is decided by lookBackHeld in js/paths/quiz.js.
export const LOOKBACK = {
  id: 'lookback',
  contentVersion: 1,
  minutes: 15,
  optIn: {
    title: { zh: '回頭看之前', en: 'Before looking back' },
    body: {
      zh: ['這個練習會請你替一段日子分章節，寫一個高點和一個轉折。', '回頭看有時會翻出比較重的東西。每一題都可以跳過，隨時可以停。', '如果想整理的是創傷，那比較適合和諮商心理師一起做，不是在這裡一個人寫。'],
      en: ['This exercise asks you to give a stretch of time its chapters, and to write about a high point and a turning point.', 'Looking back can bring up heavy things. Every question can be skipped, and you can stop at any time.', 'If what you want to work through is trauma, a counselor is the place for that, not a page written alone here.'],
    },
    yes: { zh: '我想開始', en: 'I want to start' },
    no: { zh: '先不要', en: 'Not now' },
  },
  steps: [
    {
      id: 'period',
      type: 'line',
      max: 60,
      short: { zh: '哪一段日子', en: 'The period' },
      q: { zh: '想回頭看哪一段日子？', en: 'Which stretch of time do you want to look back on?' },
      ph: { zh: '例如：大學那幾年、去年', en: 'For example: my university years, last year' },
    },
    {
      id: 'chapters',
      type: 'list',
      min: 2,
      maxItems: 4,
      max: 30,
      short: { zh: '章節', en: 'Chapters' },
      q: { zh: '如果這段日子是一本書，替它分三到四章，各取一個名字。', en: 'If this time were a book, split it into three or four chapters and name each.' },
      item: { zh: (n) => `第 ${n} 章`, en: (n) => `Chapter ${n}` },
    },
    {
      id: 'high',
      type: 'text',
      max: 400,
      optional: true,
      short: { zh: '一個高點', en: 'A high point' },
      q: { zh: '這段日子裡的一個高點是什麼？那時候發生了什麼事？', en: 'What was one high point of this time? What happened then?' },
    },
    {
      id: 'turn',
      type: 'text',
      max: 400,
      optional: true,
      short: { zh: '一個轉折', en: 'A turning point' },
      q: { zh: '有一個轉折是什麼？在那之後，什麼變得不一樣了？', en: 'What was one turning point? What was different after it?' },
    },
    {
      id: 'hard',
      type: 'text',
      max: 400,
      optional: true,
      skipFirst: true,
      short: { zh: '比較難的一段，和撐過來的方法', en: 'A hard stretch and what helped' },
      q: { zh: '想寫的話：有一段比較難的日子嗎？那時候是什麼幫你撐過來的？', en: 'If you want to: was there a hard stretch? What helped you get through it?' },
      hint: { zh: '寫多少都可以，不寫也可以。不用寫細節。', en: 'As much or as little as you like, or nothing. Details are not needed.' },
    },
    {
      id: 'matters',
      type: 'text',
      max: 300,
      short: { zh: '現在在乎的', en: 'What matters now' },
      q: { zh: '回頭看這些，它說了什麼是你現在在乎的？', en: 'Looking back over this, what does it say about what matters to you now?' },
    },
    {
      id: 'step',
      type: 'line',
      max: 120,
      short: { zh: '這一週的一件小事', en: 'One small thing this week' },
      q: { zh: '這一週，想為它做一件什麼小事？', en: 'What is one small thing to do for it this week?' },
    },
  ],
  next: { from: 'step' },
  borrows: {
    zh: '借用的是生命回顧（Butler，1963；Westerhof 與 Bohlmeijer，2014）、敘事取向（White 與 Epston，1990）和生命故事訪談（McAdams）。統合分析發現懷舊和生命回顧有幫助，對象大多是年長者（Bohlmeijer 等，2007；Pinquart 與 Forstmeier，2012）。',
    en: 'This borrows from life review (Butler, 1963; Westerhof & Bohlmeijer, 2014), narrative practice (White & Epston, 1990) and the life story interview (McAdams). Meta-analyses find benefits of reminiscence and life review, mostly among older adults (Bohlmeijer et al., 2007; Pinquart & Forstmeier, 2012).',
  },
  limit: {
    zh: '大部分證據來自年長者，而且是有人帶領的。這裡只是自己整理和回想。反覆去想過去有時會越想越沉（Nolen-Hoeksema 等，2008），覺得變重了就先停。處理創傷請找諮商心理師。',
    en: 'Most of the evidence is with older adults and with a person leading. This is reflection on your own. Going over the past can get heavier (Nolen-Hoeksema et al., 2008); stop if it does. A counselor is the place for working through trauma.',
  },
};
