// What matters to me (我在乎什麼): sort Murmur's own value cards into three piles, choose up to
// three, note how close last week's actions came to each, and pick one small action. After
// values work in acceptance and commitment therapy (Hayes, Strosahl & Wilson, 2012) and the
// card-sort format (Miller et al., 2001). The cards are written here; no questionnaire is
// reproduced, and nothing is added up into a number.
export const VALUE_CARDS = [
  ['family', '家人', 'Family'],
  ['friends', '朋友', 'Friends'],
  ['partner', '親密關係', 'A close relationship'],
  ['learning', '學習', 'Learning'],
  ['craft', '把事情做好', 'Doing things well'],
  ['health', '健康', 'Health'],
  ['rest', '休息', 'Rest'],
  ['play', '玩樂', 'Play'],
  ['making', '創作', 'Making things'],
  ['freedom', '自由', 'Freedom'],
  ['security', '安全感', 'Security'],
  ['honesty', '誠實', 'Honesty'],
  ['helping', '幫助別人', 'Helping others'],
  ['fairness', '公平', 'Fairness'],
  ['nature', '親近自然', 'Being in nature'],
  ['meaning', '信仰或意義', 'Faith or meaning'],
  ['adventure', '冒險', 'Adventure'],
  ['steady', '穩定', 'Stability'],
  ['alone', '獨處', 'Time alone'],
  ['growth', '成長', 'Growing'],
].map(([id, zh, en]) => ({ id, zh, en }));
export const valueById = (id) => VALUE_CARDS.find((v) => v.id === id) || null;

export const PILES = [
  { id: 'very', zh: '很重要', en: 'A lot' },
  { id: 'some', zh: '有一點', en: 'Somewhat' },
  { id: 'notnow', zh: '現在不是', en: 'Not now' },
];
// How close last week's actions came. Words only: never shown or stored as a number.
export const FITS = [
  { id: 'little', zh: '很少', en: 'Hardly' },
  { id: 'some', zh: '有一些', en: 'Somewhat' },
  { id: 'much', zh: '蠻多', en: 'Quite a lot' },
];

export const VALUES = {
  id: 'values',
  contentVersion: 1,
  minutes: 8,
  steps: [
    {
      id: 'sort',
      type: 'sort',
      short: { zh: '排卡片', en: 'The sort' },
      q: { zh: '這件事，現在對你有多重要？', en: 'How much does this matter to you right now?' },
      hint: { zh: '沒有對錯，也不用想太久。', en: 'There is no right pile. No need to think long.' },
    },
    {
      id: 'top',
      type: 'top',
      maxItems: 3,
      short: { zh: '最在乎的', en: 'What matters most' },
      q: { zh: '選出最多三個現在最在乎的。', en: 'Choose up to three that matter most right now.' },
    },
    {
      id: 'fit',
      type: 'fit',
      short: { zh: '上週貼近多少', en: 'How close last week came' },
      q: { zh: '上週做的事，和它貼近多少？', en: 'How close did last week come to it?' },
      hint: { zh: '只是看看，不是打分數。', en: 'Just a look. It is not a grade.' },
    },
    {
      id: 'gap',
      type: 'pickValue',
      short: { zh: '想拉近的', en: 'The one to bring closer' },
      q: { zh: '想先拉近哪一個？', en: 'Which one do you want to bring closer first?' },
    },
    {
      id: 'action',
      type: 'line',
      max: 120,
      short: { zh: '這一週的一件小事', en: 'One small thing this week' },
      q: { zh: '這一週，想為它做一件什麼小事？', en: 'What is one small thing to do for it this week?' },
      ph: { zh: '例如：週六和朋友吃早餐', en: 'For example: breakfast with a friend on Saturday' },
    },
  ],
  next: { from: 'action' },
  borrows: {
    zh: '借用的是接納與承諾治療裡的價值澄清（Hayes、Strosahl 與 Wilson，2012）、排卡片的形式（Miller 等，2001），以及「重要程度」和「行動貼近多少」分開看的做法（Wilson 等，2010）。接納與承諾治療整體有統合分析支持（A-Tjak 等，2015）。',
    en: 'This borrows values work from acceptance and commitment therapy (Hayes, Strosahl & Wilson, 2012), the card-sort format (Miller et al., 2001), and the idea of looking at importance and at action separately (Wilson et al., 2010). The therapy as a whole has meta-analytic support (A-Tjak et al., 2015).',
  },
  limit: {
    zh: '卡片是 Murmur 自己寫的，不是任何一份量表，這裡也不算分數。在乎的事會變，今天排的只是今天的樣子。',
    en: "The cards are Murmur's own and not a questionnaire, and nothing here is scored. What matters changes; today's sort shows today only.",
  },
};
