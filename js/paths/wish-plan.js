// Wish to plan (願望到計畫): 願望、最好的結果、阻礙、如果…就…. Mental contrasting with
// implementation intentions (Oettingen, 2012; Gollwitzer, 1999). The four plain words are the
// labels; the commercial label for this method is not used (design-modes.md, decision 4).
export const WISH = {
  id: 'wish',
  contentVersion: 1,
  minutes: 8,
  steps: [
    {
      id: 'wish',
      type: 'line',
      max: 120,
      tag: { zh: '願望', en: 'Wish' },
      short: { zh: '願望', en: 'Wish' },
      q: { zh: '這幾週內，有機會做到的一個願望是什麼？', en: 'What is one wish that feels possible in the next few weeks?' },
      hint: { zh: '有點挑戰、但做得到的那種。', en: 'Something a little hard that can still be done.' },
    },
    {
      id: 'outcome',
      type: 'text',
      max: 300,
      tag: { zh: '最好的結果', en: 'Best outcome' },
      short: { zh: '最好的結果', en: 'Best outcome' },
      q: { zh: '如果做到了，最好的結果是什麼？', en: 'If it happened, what would be the best outcome?' },
      hint: { zh: '停一下，在心裡把它想像出來，再寫。', en: 'Pause and picture it for a moment, then write.' },
    },
    {
      id: 'obstacle',
      type: 'text',
      max: 300,
      tag: { zh: '阻礙', en: 'Obstacle' },
      short: { zh: '阻礙', en: 'Obstacle' },
      q: { zh: '在自己這邊，最可能擋住它的是什麼？', en: 'On your own side, what is most likely to get in the way?' },
      hint: { zh: '像是一個習慣、一種情緒、一個念頭。停一下，想想它出現時的樣子。', en: 'A habit, a feeling or a thought, for example. Pause and picture how it shows up.' },
      // seeing that a wish is not feasible and putting it down is a complete ending
      letGo: {
        label: { zh: '這個願望現在不太可行，先放下', en: 'This wish is not feasible for now. Put it down' },
        text: { zh: '看清楚一個願望現在不可行，把它先放下，也是做完了這個練習。', en: 'Seeing that a wish is not feasible for now and putting it down is also a complete ending to this exercise.' },
      },
    },
    {
      id: 'plan',
      type: 'pair',
      max: 120,
      tag: { zh: '如果…就…', en: 'If… then…' },
      short: { zh: '如果…就…', en: 'If… then…' },
      q: { zh: '阻礙出現的時候，要做什麼？', en: 'When the obstacle shows up, what will you do?' },
      a: { key: 'if', zh: '如果', en: 'If', phZh: '例如：晚上又想滑手機', phEn: 'For example: I reach for my phone at night' },
      b: { key: 'then', zh: '就', en: 'Then', phZh: '例如：先把手機放到客廳', phEn: 'For example: I leave it in the living room first' },
    },
  ],
  next: { from: 'plan' },
  borrows: {
    zh: '借用的是「心理對比」加上「執行意圖」：先想像最好的結果，再看自己這邊的阻礙，最後寫一句如果…就…（Oettingen，2012；Gollwitzer，1999；Gollwitzer 與 Sheeran，2006）。一篇統合分析發現它對達成目標有小到中等的幫助（Wang 等，2021）。',
    en: 'This borrows mental contrasting with implementation intentions: picture the best outcome, look at the obstacle on your own side, then write one if-then line (Oettingen, 2012; Gollwitzer, 1999; Gollwitzer & Sheeran, 2006). One meta-analysis found a small to medium effect on reaching goals (Wang et al., 2021).',
  },
  limit: {
    zh: '它是為做得到的願望設計的。那些研究測的是達成目標，不是心情。寫完不代表一定做得到。',
    en: 'It is built for wishes that are feasible. Those studies measured reaching goals, not mood. Writing a plan does not guarantee the wish.',
  },
};
