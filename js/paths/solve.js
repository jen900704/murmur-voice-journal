// Solve one problem (解一個問題): define it, say what "a bit better" is, list options without
// judging them, weigh each, pick one, and name the first step. After the stages of problem
// solving in D'Zurilla & Goldfried (1971) and the later manuals by D'Zurilla and Nezu.
// A path is data: the screens are drawn by js/paths/paths-view.js.
export const SOLVE = {
  id: 'solve',
  contentVersion: 1,
  minutes: 10,
  steps: [
    {
      id: 'problem',
      type: 'text',
      max: 200,
      short: { zh: '問題', en: 'The problem' },
      q: { zh: '用一句話寫下這個問題。', en: 'Write the problem in one sentence.' },
      hint: { zh: '一次只放一個。寫發生了什麼，不用寫為什麼。', en: 'One at a time. Write what is happening, not why.' },
    },
    {
      id: 'change',
      type: 'chips',
      short: { zh: '動得了的部分', en: 'What can change' },
      q: { zh: '這件事裡，有多少是自己動得了的？', en: 'How much of this is yours to change?' },
      options: [
        { id: 'most', zh: '大部分', en: 'Most of it' },
        { id: 'some', zh: '一部分', en: 'Some of it' },
        { id: 'little', zh: '一小部分', en: 'A small part' },
        { id: 'none', zh: '現在都動不了', en: 'Nothing right now' },
      ],
      // "nothing" is an answer, not a failure: the path says what fits better and lets the person go on
      branch: {
        when: 'none',
        text: {
          zh: '有些事不是能解開的問題，像是失去，或是別人的決定。這種時候，換個角度看，或先寫下來，有時比找做法合適。',
          en: "Some things are not problems that can be solved, such as a loss or another person's choice. Looking at it from another angle, or writing it out, can fit better than listing options.",
        },
        go: ['lens', 'write'],
        stay: { zh: '還是往下走', en: 'Carry on anyway' },
      },
    },
    {
      id: 'better',
      type: 'line',
      max: 120,
      short: { zh: '好一點點的樣子', en: 'A bit better' },
      q: { zh: '「好一點點」會是什麼樣子？', en: 'What would "a bit better" look like?' },
      hint: { zh: '不用是完全解決。', en: 'It does not have to be solved for good.' },
    },
    {
      id: 'options',
      type: 'list',
      min: 3,
      maxItems: 5,
      max: 80,
      short: { zh: '想到的做法', en: 'Options' },
      q: { zh: '列出至少三個做法，先不管好不好。', en: 'List at least three options, without judging them yet.' },
      hint: { zh: '奇怪的、做不到的也可以先寫。', en: 'Odd or unlikely ones can go on the list too.' },
      item: { zh: (n) => `做法 ${n}`, en: (n) => `Option ${n}` },
    },
    {
      id: 'weigh',
      type: 'pros',
      of: 'options',
      max: 80,
      optional: true,
      short: { zh: '好處和代價', en: 'Good points and costs' },
      q: { zh: '每個做法，各寫一個好處和一個代價。', en: 'For each option, write one good point and one cost.' },
      good: { zh: '好處', en: 'A good point' },
      cost: { zh: '代價', en: 'A cost' },
    },
    {
      id: 'pick',
      type: 'pickOwn',
      of: 'options',
      short: { zh: '先試這個', en: 'The one to try' },
      q: { zh: '選一個先試。', en: 'Pick one to try first.' },
      hint: { zh: '不用是最完美的。選一個好處比代價多、現在也做得到的。', en: 'It does not have to be the perfect one. Choose one whose good points outweigh its costs and that can be done now.' },
    },
    {
      id: 'first',
      type: 'pair',
      max: 120,
      short: { zh: '第一步和時間', en: 'The first step and when' },
      q: { zh: '第一步是什麼？打算什麼時候做？', en: 'What is the first step, and when?' },
      a: { key: 'step', zh: '第一步', en: 'First step', phZh: '例如：先查清楚截止日期', phEn: 'For example: check the deadline' },
      b: { key: 'when', zh: '什麼時候', en: 'When', phZh: '例如：明天午餐後', phEn: 'For example: after lunch tomorrow', optional: true },
    },
  ],
  next: { from: 'first' },
  borrows: {
    zh: '借用的是問題解決的幾個階段（D\'Zurilla 與 Goldfried，1971；D\'Zurilla 與 Nezu，2007）。「問題解決治療」由受過訓練的人帶領多次進行時，統合分析支持它的效果（Malouff 等，2007；Cuijpers 等，2018）。',
    en: "This borrows the stages of problem solving (D'Zurilla & Goldfried, 1971; D'Zurilla & Nezu, 2007). Meta-analyses support problem-solving therapy when trained people deliver it over several sessions (Malouff et al., 2007; Cuijpers et al., 2018).",
  },
  limit: {
    zh: '那些研究測的是有人帶領、做好幾次的治療。自己填一次的練習不是那個治療，這裡也沒有人驗證過它的效果。',
    en: 'Those studies tested a treatment led by a person over several sessions. A worksheet filled in alone, once, is not that treatment, and nobody has tested this version.',
  },
};
