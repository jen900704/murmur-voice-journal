// One small action (一個小行動): a life area, what matters there, up to three activities from
// easy to harder, one of them given a time, and one thing that could get in the way. After
// behavioural activation (Lejuez et al., 2011) and the three-activity ladder of the ABC
// Project (Schleider et al., 2020).
export const SMALL = {
  id: 'small',
  contentVersion: 1,
  minutes: 8,
  steps: [
    {
      id: 'area',
      type: 'chips',
      short: { zh: '生活的哪一塊', en: 'Area of life' },
      q: { zh: '想從生活的哪一塊開始？', en: 'Which part of life do you want to start with?' },
      options: [
        { id: 'work', zh: '工作或學習', en: 'Work or study' },
        { id: 'people', zh: '朋友和伴侶', en: 'Friends and partner' },
        { id: 'family', zh: '家人', en: 'Family' },
        { id: 'body', zh: '身體', en: 'Body' },
        { id: 'play', zh: '玩和休息', en: 'Play and rest' },
        { id: 'chores', zh: '家務和雜事', en: 'Chores and errands' },
        { id: 'self', zh: '自己', en: 'Myself' },
      ],
    },
    {
      id: 'matters',
      type: 'line',
      max: 120,
      short: { zh: '在這一塊在乎的', en: 'What matters there' },
      q: { zh: '在這一塊，你在乎的是什麼？', en: 'In this part of life, what matters to you?' },
      hint: { zh: '幾個字就好。', en: 'A few words are enough.' },
    },
    {
      id: 'acts',
      type: 'list',
      min: 1,
      maxItems: 3,
      max: 80,
      short: { zh: '做得到的事', en: 'Things that can be done' },
      q: { zh: '寫下最多三件和它有關的事，從最容易的開始。', en: 'Write up to three things connected to it, easiest first.' },
      hint: { zh: '第一件要小到今天就做得到。', en: 'Make the first one small enough for today.' },
      item: { zh: (n) => ['最容易的', '難一點的', '再難一點的'][n - 1] || `第 ${n} 件`, en: (n) => ['The easiest', 'A bit harder', 'Harder still'][n - 1] || `Item ${n}` },
    },
    {
      id: 'pick',
      type: 'pickOwn',
      of: 'acts',
      short: { zh: '先做這件', en: 'The one to do' },
      q: { zh: '選一件先做。', en: 'Pick one to do first.' },
    },
    {
      id: 'when',
      type: 'line',
      max: 120,
      short: { zh: '什麼時候', en: 'When' },
      q: { zh: '打算什麼時候做？', en: 'When do you plan to do it?' },
      ph: { zh: '例如：明天早餐後', en: 'For example: after breakfast tomorrow' },
    },
    {
      id: 'block',
      type: 'pair',
      max: 120,
      optional: true,
      short: { zh: '可能擋住的事', en: 'What could get in the way' },
      q: { zh: '可能會被什麼擋住？到時候怎麼繞過去？', en: 'What could get in the way, and what is a way around it?' },
      a: { key: 'obstacle', zh: '可能擋住的事', en: 'What could get in the way', optional: true },
      b: { key: 'around', zh: '繞過去的方法', en: 'A way around it', optional: true },
    },
  ],
  next: { from: 'pick', when: 'when' },
  borrows: {
    zh: '借用的是行為活化：先安排和在乎的事有關的活動，不等有心情才做（Jacobson 等，1996；Lejuez 等，2011）。三件事從易到難、加上阻礙和繞路的方法，參考 ABC Project（Schleider 等，2020）。統合分析和一個大型試驗支持行為活化作為憂鬱的治療（Ekers 等，2014；Richards 等，2016）。',
    en: 'This borrows from behavioural activation: schedule activities tied to what matters before the mood for them arrives (Jacobson et al., 1996; Lejuez et al., 2011). The ladder of three activities with an obstacle and a way around it follows the ABC Project (Schleider et al., 2020). A meta-analysis and a large trial support behavioural activation as a treatment for depression (Ekers et al., 2014; Richards et al., 2016).',
  },
  limit: {
    zh: '那些證據來自有人帶領的治療。這個練習不是治療，也不宣稱能改善什麼。做不到也很常見，把事情再切小一點就好。',
    en: 'That evidence comes from treatment led by a person. This exercise is not treatment and claims no effect. Not getting to it is common; cutting the thing smaller is enough.',
  },
};
