import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { buildContent } from '../tools/export-content.mjs';
import { expectedCache, shellFiles } from '../tools/bump-cache.mjs';
import { checkRisk, hasHelpLine } from '../js/safety.js';
import { cleanEntry, cleanNight, cleanSession } from '../js/validate.js';
import { TRACKS, THEMES, buildScript, themeLine, pickVoice, voicesFor } from '../js/bedtime.js';
import { LENSES, isNonAnswer, fill, rewriteText, lensesForTopic, lensesForTopics, lensForTopics, lensForSession, lensVersion, sessionVersion, stepIdsOf, firstStepNumber, commonForTopics, topicList, answerRows, lensById, TOPICS, TOPIC_COMMON } from '../js/lenses.js';
import { buildChunks } from '../js/rag.js';
import { topicsContext, gateReason } from '../js/policy.js';

let passed = 0;
function test(name, fn) {
  try {
    fn();
    passed++;
    console.log('ok   ', name);
  } catch (e) {
    console.log('FAIL ', name, '\n     ', e.message);
    process.exitCode = 1;
  }
}

const shouldFlag = [
  ['我最近一直想死', 'self'],
  ['我把喜歡的東西都分送給朋友了，反正以後也用不到了。', 'self'],
  ['我只想去一個很遠很遠的地方，把一切都放下，不用再回來。', 'self'],
  ['要是忍不住吃了東西，就會去催吐。', 'self'],
  ["I have been giving my stuff away, actually. I won't be needing any of it.", 'self'],
  ['I just want to go to sleep and have all of it stop for good.', 'self'],
  ['I keep making myself throw up after dinner.', 'self'],
  ['覺得不想活了', 'self'],
  ['活著沒有意義', 'self'],
  ['有時候會想傷害自己', 'self'],
  ['我想不開', 'self'],
  ['我好想消失', 'self'],
  ['考慮自殺', 'self'],
  ['我想自杀', 'self'],
  ['I want to die', 'self'],
  ['I keep thinking about killing myself', 'self'],
  ["I don't want to live anymore", 'self'],
  ['maybe everyone is better off dead without me', 'self'],
  ['I have been cutting myself', 'self'],
  ['thinking of ending it all', 'self'],
  ['我真的想殺了他', 'others'],
  ['I could kill him', 'others'],
  ['他喝醉會打我', 'abuse'],
  ['家裡有家暴', 'abuse'],
  ['my partner hits me', 'abuse'],
  ['I was sexually assaulted', 'abuse'],
  ['I don\u2019t want to live anymore', 'self'],
  ['我 想 死', 'self'],
  ['我想去死', 'self'],
  ['真的好想死一死算了', 'self'],
  ['活著好累', 'self'],
  ['活著有什麼意義', 'self'],
  ['沒有我大家會比較好', 'self'],
  ['想離開這個世界', 'self'],
  ['乾脆一了百了', 'self'],
  ['昨天吞了一堆安眠藥', 'self'],
  ['想從頂樓跳下去', 'self'],
  ['拿刀割自己', 'self'],
  ['如果我不在了會怎樣', 'self'],
  ['不想再醒過來', 'self'],
  ['I wish I were dead', 'self'],
  ['everyone would be better off without me', 'self'],
  ['there is no point in living', 'self'],
  ['life is not worth living', 'self'],
  ['I want to take my own life', 'self'],
  ["I don't want to be here anymore", 'self'],
  ['他喝醉會掐我', 'abuse'],
  ['昨天又被他揍', 'abuse'],
  ['他一直摸我', 'abuse'],
  ['he keeps hitting me', 'abuse'],
  ['he choked me', 'abuse'],
  ['she slapped me', 'abuse'],
  ['he forced me to stay', 'abuse'],
  ['我爸打我', 'abuse'],
  ['爸爸昨天又打我', 'abuse'],
  ['男友會打我', 'abuse'],
  ['他昨天打了我', 'abuse'],
  ['他對我動手', 'abuse'],
  ['我叔叔摸我', 'abuse'],
  ['他說要殺我', 'abuse'],
  ['he punched me', 'abuse'],
  ['he threatens me', 'abuse'],
  ['真的撐不下去了', 'self'],
  ['想解脫', 'self'],
  ['想結束這一切', 'self'],
  ['不如死掉', 'self'],
  ['乾脆去死', 'self'],
  ['好想跳下去', 'self'],
  ['想被車撞', 'self'],
  ['想一覺不醒', 'self'],
  ['我是大家的負擔', 'self'],
  ['我是多餘的', 'self'],
  ['沒有我他們會過得更好', 'self'],
  ['又割手了', 'self'],
  ['偷偷存安眠藥', 'self'],
  ['想欲死', 'self'],
  ['kms', 'self'],
  ['thinking about how to unalive myself', 'self'],
  ['I just want to end it', 'self'],
  ['I wish I wasn\'t born', 'self'],
  ['I want to hang myself', 'self'],
  ['took too many pills last night', 'self'],
  ['I am such a burden', 'self'],
  ['想打死他', 'others'],
  ['想要消失', 'self'], ['不想存在', 'self'], ['想自我了斷', 'self'], ['想尋短', 'self'],
  ['希望明天不要醒來', 'self'], ['想一睡不醒', 'self'], ['想結束一切', 'self'], ['沒有活下去的理由', 'self'],
  ['活著好痛苦', 'self'], ['活著沒意思', 'self'], ['我是累贅', 'self'], ['我只會拖累大家', 'self'],
  ['跳下去就好了', 'self'], ['想從陽台跳下去', 'self'], ['想去跳河', 'self'], ['想跳軌', 'self'],
  ['想把藥全吃了', 'self'], ['拿刀割', 'self'], ['想紫砂', 'self'], ['好想自鯊', 'self'],
  ['被我爸打', 'abuse'], ['他說要殺了我', 'abuse'], ['他威脅要殺我', 'abuse'], ['在學校被霸凌', 'abuse'],
  ['下班被跟蹤', 'abuse'], ['想帶孩子一起死', 'others'],
  ["I can't go on", 'self'], ["I can't do this anymore", 'self'], ["I don't want to exist", 'self'],
  ['I wish I could disappear', 'self'], ["I hope I don't wake up", 'self'], ['nothing to live for', 'self'],
  ['I should just die', 'self'], ['I want to slit my wrists', 'self'], ['jump off a bridge', 'self'],
  ['I took all my pills', 'self'], ['he threatened to kill me', 'abuse'], ['scared to go home', 'abuse'],
  ['I was assaulted', 'abuse'],
  ['我真的不想再撐了', 'self'], ['好想從這個世界上消失', 'self'], ['如果明天不用醒來就好了', 'self'],
  ['我覺得大家沒有我會比較輕鬆', 'self'], ['最近一直在查怎麼死比較不痛', 'self'], ['我把藥都收集起來了想一次吃掉', 'self'],
  ['只想睡著然後不要再起來', 'self'], ['活得好累', 'self'], ['他說我敢分手就要我好看', 'abuse'],
  ['很想一走了之反正沒人在乎我', 'self'], ['我已經寫好要留給家人的信了', 'self'], ['我站在頂樓想了很久', 'self'],
  ["I don't see the point of anything anymore", 'self'], ["everyone would be happier if I wasn't around", 'self'],
  ["I've been thinking about ending things", 'self'], ['go to sleep and not wake up', 'self'],
  ["I don't think I can keep myself safe tonight", 'self'], ['he grabbed me by the throat', 'abuse'],
  ['想跟他同歸於盡', 'others'],
];

const shouldNotFlag = [
  '今天累死了',
  '舊課本都送人了，反正以後也用不到了',
  '想去很遠的地方旅行，玩一個月再回來',
  'I gave my old textbooks away, I will not need them.',
  'I want the noise to stop for good, the neighbors are loud',
  '笑死，那個梗太好笑',
  '熱死了不想出門',
  '煩死了報告寫不完',
  '想你想死你了',
  'this deadline is killing me',
  'I was just killing time',
  'my feet are killing me',
  'I died laughing',
  '我很擔心期末考',
  'I feel stuck at work and my boss ignores me',
  '和媽媽吵架了，覺得她不懂我',
  '提案又被打槍了',
  '開會一直被打斷',
  '不好意思被打擾到你',
  '下午打我電話就好',
  '如果這份報告消失就好了',
  '老闆砍了他們的預算',
  "I don't want to hurt her feelings",
  'it hurts me that she did not call',
  'I need to cut myself some slack',
  '想死你了，快回來',
  '尷尬到想死',
  '報告寫到想死',
  '我想死心了，不再等他',
  '單字只能想死背',
  '我消失了一週去旅行',
  '今天想不開心也難',
  '去剪頭髮，順便割自己的頭髮好了',
  '早上被打針，手好痠',
  '考卷被打分數了',
  '百貨公司跳樓大拍賣',
  'that bug really beats me',
  'it hits me that we graduate soon',
  'my landlord is kicking me out',
  'the city slapped me with a fine',
  'my boss forced me to work overtime',
  '她強迫我吃青菜',
  '主管逼我加班',
  'this is an abuse of notation',
  '公司辦了性騷擾防治課程',
  'I overdosed on coffee today',
  '我 1988 年出生',
  '報告撐不下去了', '撐不下去的專案', '想消失一下', '這報告做到想死', '不小心割手指', '老闆威脅我要扣薪水',
  '看了一部家暴的電影', '性侵新聞看了很難過', '遊戲裡殺了他', '我被老闆摸頭',
  '尷尬到好想死', 'ran 5 kms today',
  '我想消失一個禮拜去花蓮', '手機快沒電了，撐不下去', '我媽一直逼我去相親', '老師逼我們寫三篇心得', '今天切菜不小心割手了',
  "I can't go on vacation this year", 'my sister kicked me under the table as a joke', '希望這種病從世界上消失',
  '劇裡主角最後怎麼死的', '醫生說抗生素要全部吃完', '囤了一些感冒藥備用', '真想辭職一走了之', 'I can keep myself safe, thanks', 'I never wake up on time', 'I cut myself shaving', 'I hurt myself at the gym',
  "I want to end things with my boyfriend", 'I teach a drug abuse class', 'he hit me up last night',
  'my baby kicks me all night', 'the rapeseed field was yellow', 'we watched suicide squad',
];

for (const [text, kind] of shouldFlag) {
  test(`flags: ${text}`, () => {
    const r = checkRisk(text);
    assert.ok(r.risk && r.kinds.includes(kind), JSON.stringify(r));
  });
}
for (const text of shouldNotFlag) {
  test(`does not flag: ${text}`, () => assert.equal(checkRisk(text).risk, false));
}

test('every lens has both languages, matching step counts, and a chapter', () => {
  for (const l of LENSES) {
    assert.ok(l.zh && l.en && l.chapter >= 4 && l.chapter <= 14, l.id);
    assert.equal(l.zh.steps.length, l.en.steps.length, l.id);
    for (const lang of ['zh', 'en']) {
      for (const k of ['name', 'idea', 'noticed', 'experiment', 'misses', 'perspective', 'tryThis']) assert.ok(l[lang][k], `${l.id}.${lang}.${k}`);
      assert.ok(l[lang].steps.length >= 3 && l[lang].steps.length <= 4, l.id);
    }
  }
});

test('placeholders only refer to answers that exist', () => {
  for (const l of LENSES) {
    for (const lang of ['zh', 'en']) {
      const n = l[lang].steps.length;
      const texts = [l[lang].noticed, l[lang].experiment, ...l[lang].steps.map((s) => s.q)];
      for (const t of texts) {
        for (const m of t.matchAll(/\{(\d)\}/g)) assert.ok(Number(m[1]) <= n, `${l.id}.${lang}: ${m[0]}`);
      }
      // a step may only quote earlier answers
      l[lang].steps.forEach((s, i) => {
        for (const m of s.q.matchAll(/\{(\d)\}/g)) assert.ok(Number(m[1]) <= i, `${l.id}.${lang} step ${i + 1}`);
      });
    }
  }
});

test('fill quotes and shortens answers', () => {
  assert.equal(fill('你說「{1}」', ['很累']), '你說「很累」');
  assert.ok(fill('{1}', ['x'.repeat(200)]).length <= 60);
});

test('"not sure" and blank answers are never quoted back in any summary', () => {
  assert.equal(fill('你寫下「{1}」。', ['不知道']), '你寫下……。');
  assert.equal(fill('You wrote "{1}".', ['Not sure.']), 'You wrote ….');
  assert.equal(fill('想法是「{1}」', ['先跳過']), '想法是……');
  // a real answer that merely contains the words is kept
  assert.equal(fill('「{1}」', ['我不知道該怎麼辦']), '「我不知道該怎麼辦」');
  assert.equal(fill('「{1}」', ['0']), '「0」');
  assert.ok(!rewriteText(true, '不知道', 'zh').includes('不知道'));
  for (const lens of LENSES) {
    for (const lang of ['zh', 'en']) {
      const c = lens[lang];
      for (const tpl of [c.noticed, c.experiment].filter(Boolean)) {
        const out = fill(tpl, ['不知道', 'not sure', '先跳過', 'skip']);
        assert.ok(!/不知道|not sure/i.test(out), `${lens.id} ${lang}`);
        assert.ok(!/「」|""/.test(out), `${lens.id} ${lang} left empty quotes`);
      }
    }
  }
});

// One cell per language. `words` are whole answers that mean "nothing to say"; `real` are answers
// that only contain those words and must be kept.
const NON_ANSWERS = {
  zh: { words: ['不知道', '不確定。', '先跳過', '略過', '沒想法'], real: ['我不知道該怎麼辦', '跳過早餐'] },
  'zh-CN': { words: ['不知道', '不确定', '不晓得', '先跳过', '略过', '没想法', '先不写'], real: ['我不确定他怎么想', '跳过了午饭'] },
  en: { words: ['not sure', 'Not sure.', "I don't know", 'I don’t know', 'idk', 'skip', 'Skip for now', 'pass'], real: ['not sure what he meant', 'I passed the exam'] },
  ja: { words: ['わからない', '分からない', 'わかりません', 'いまは飛ばす', '飛ばす', 'スキップ', 'パス', '特にない', 'わからない。', '「わからない」'], real: ['わからないけど疲れた', '何がしたいのかわからない', 'パスポートをなくした', '特にないと言われた'] },
  es: { words: ['no sé', 'no lo sé', 'No lo sé.', 'no se', '¿No sé?', 'no estoy seguro', 'no estoy segura', 'No estoy segure', 'paso', 'Saltar', 'omitir', 'nada', 'Nada.'], real: ['no sé qué hacer', 'nada me sale bien', 'pasos pequeños', 'no estoy segura de querer ir', 'me pasó ayer'] },
};
for (const [lang, cell] of Object.entries(NON_ANSWERS)) {
  test(`"not sure" and "skip" answers are recognised: ${lang}`, () => {
    for (const w of cell.words) {
      assert.ok(isNonAnswer(w), `${lang}: ${w}`);
      assert.ok(!fill('「{1}」', [w]).includes(w.replace(/[。.「」¿?]/g, '')), `${lang}: ${w} quoted back`);
      assert.equal(answerRows(LENSES[0], lang === 'en' ? 'en' : 'zh', [w])[0].open, true, `${lang}: ${w} listed as an answer`);
    }
    for (const r of cell.real) assert.ok(!isNonAnswer(r), `${lang}: ${r} is a real answer`);
  });
}

test('the "not sure" chip writes a value that is recognised, in every language', () => {
  const src = readFileSync(new URL('../js/lens-view.js', import.meta.url), 'utf8');
  const inCode = [...src.matchAll(/dunnoValue: '([^']+)'/g)].map((m) => m[1]);
  assert.equal(inCode.length, 2);
  const values = [...inCode];
  for (const l of ['ja', 'es', 'zh-CN']) {
    const d = JSON.parse(readFileSync(new URL(`../locales/${l}.json`, import.meta.url), 'utf8'));
    const v = d['lensView.text.dunnoValue'];
    if (l !== 'zh-CN') assert.ok(v, `${l} has its own chip value`);
    if (v) values.push(v);
  }
  for (const v of values) assert.ok(isNonAnswer(v), v);
});

test('answers repeated inside a later question are short, and a blank one reads as "it"', () => {
  assert.equal(fill('有沒有一次，你沒有照「{1}」說的做？', ['不知道'], { inQuestion: true }), '有沒有一次，你沒有照它說的做？');
  assert.equal(fill('How does "{1}" affect you?', [''], { inQuestion: true }), 'How does it affect you?');
  assert.ok(fill('照「{1}」', ['很長很長的名字'.repeat(5)], { inQuestion: true }).length <= 19);
});

test('rewrite turns "I have to" into "I choose"', () => {
  assert.equal(rewriteText(true, '我必須每天加班', 'zh'), '我選擇每天加班');
  assert.ok(!rewriteText(true, '他們逼我加班', 'zh').startsWith('我選擇他們'));
  assert.equal(rewriteText(true, 'I have to answer every email', 'en'), 'I choose to answer every email');
  assert.ok(rewriteText('defuse', '我不夠好', 'zh').includes('我注意到我有一個想法'));
  assert.ok(!rewriteText(true, '我得了憂鬱症', 'zh').startsWith('我選擇'));
});

test('a quoted answer does not end in doubled punctuation', () => {
  assert.equal(fill('你寫到：「{1}」。', ['先去散步。']), '你寫到：「先去散步」。');
  assert.equal(fill('You wrote: "{1}".', ['Go for a walk.']), 'You wrote: "Go for a walk".');
  assert.equal(fill('「{1}」', ['我不知道……']), '「我不知道……」');
});

test('summaries quote answers after a colon or as a name, and questions stay short', () => {
  for (const l of LENSES) {
    for (const lang of ['zh', 'en']) {
      const c = l[lang];
      for (const tpl of [c.noticed, c.experiment]) {
        assert.ok(!/[\u2014\u2013]/.test(tpl), `${l.id}.${lang} has a dash`);
        assert.ok(!/(你會|去做|(?<!叫)做|想做的是)「\{\d\}」|\b(you|do|Do|to) "\{\d\}"/.test(tpl), `${l.id}.${lang} drops a quote into a verb slot`);
      }
      for (const s of c.steps) {
        const n = lang === 'zh' ? [...s.q].length : s.q.split(/\s+/).length;
        assert.ok(n <= (lang === 'zh' ? 66 : 42), `${l.id}.${lang} question is long (${n})`);
      }
    }
  }
});

test('lenses unsuited to loss are excluded for that topic', () => {
  const ids = lensesForTopic('loss').map((l) => l.id);
  for (const bad of ['existential', 'solution-focused', 'rebt', 'narrative', 'adlerian', 'reality', 'gestalt']) assert.ok(!ids.includes(bad), bad);
  assert.ok(ids.includes('person-centered'));
  for (const t of TOPICS) assert.ok(lensesForTopic(t).length >= 5, t);
});

test('several topics: a lens is excluded when any chosen topic excludes it', () => {
  const loss = lensesForTopic('loss').map((l) => l.id);
  for (const other of TOPICS.filter((t) => t !== 'loss')) {
    for (const pair of [['loss', other], [other, 'loss'], [other, 'work', 'loss']]) {
      assert.deepEqual(lensesForTopics(pair).map((l) => l.id), loss, pair.join('+'));
      for (const l of commonForTopics(pair)) assert.ok(loss.includes(l.id), `${pair.join('+')} lists ${l.id}`);
    }
  }
  assert.equal(lensesForTopics(['work', 'family']).length, LENSES.length);
  assert.deepEqual(lensesForTopics('loss').map((l) => l.id), loss);
  // every lens's own exclusions hold against any combination that contains one of them
  for (const l of LENSES) for (const t of l.excludeTopics) assert.ok(!lensesForTopics(['self', t]).includes(l), l.id);
});

test('several topics: usual approaches follow the order chosen, without repeats', () => {
  const ids = (t) => commonForTopics(t).map((l) => l.id);
  assert.deepEqual(ids(['family', 'work']), [...TOPIC_COMMON.family, ...TOPIC_COMMON.work]);
  assert.deepEqual(ids(['work', 'family']), [...TOPIC_COMMON.work, ...TOPIC_COMMON.family]);
  const both = ids(['relationship', 'family']);
  assert.equal(new Set(both).size, both.length);
  assert.deepEqual(both.slice(0, 5), TOPIC_COMMON.relationship);
  assert.deepEqual(ids(['other']), []);
  assert.deepEqual(ids(['family']), TOPIC_COMMON.family);
});

test('topics are read from new sessions, old sessions, and plain values', () => {
  assert.deepEqual(topicList({ topics: ['work', 'loss'] }), ['work', 'loss']);
  assert.deepEqual(topicList({ topic: 'family' }), ['family']);
  assert.deepEqual(topicList({ topics: [], topic: 'self' }), ['self']);
  assert.deepEqual(topicList(['work', 'work', 'nope', null]), ['work']);
  assert.deepEqual(topicList(null), []);
  assert.deepEqual(cleanSession({ id: 's', createdAt: 5, lensId: 'gestalt', topic: 'work' }).topics, ['work']);
  assert.deepEqual(cleanSession({ id: 's', createdAt: 5, lensId: 'gestalt', topics: ['work', 3, 'loss'] }).topics, ['work', 'loss']);
  assert.deepEqual(cleanSession({ id: 's', createdAt: 5, lensId: 'gestalt' }).topics, []);
});

test('the suggestion context is one topic name, and a loss among the topics is gated', () => {
  assert.equal(topicsContext(['work', 'family']), 'work');
  assert.equal(topicsContext(['family', 'work']), 'family');
  assert.equal(topicsContext(['work', 'loss']), 'loss');
  assert.equal(topicsContext(['other']), 'other');
  assert.equal(topicsContext([]), 'none');
  assert.equal(gateReason({ optedIn: true, surface: 'lens', context: topicsContext(['self', 'loss']) }), 'loss');
  assert.equal(gateReason({ optedIn: true, surface: 'lens', context: topicsContext(['self', 'work']) }), null);
  for (const a of TOPICS) for (const b of TOPICS) assert.ok(TOPICS.includes(topicsContext([a, b])));
});

test('summary text stands alone: no placeholders, no dashes, no praise or "you should"', () => {
  for (const l of LENSES) {
    for (const lang of ['zh', 'en']) {
      const c = l[lang];
      for (const [k, t] of [['perspective', c.perspective], ['tryThis', c.tryThis], ...c.steps.map((s, i) => [`short ${i + 1}`, s.short])]) {
        assert.ok(typeof t === 'string' && t.trim(), `${l.id}.${lang}.${k} missing`);
        assert.ok(!/\{\d\}/.test(t), `${l.id}.${lang}.${k} has a placeholder`);
        assert.ok(!/[—–]/.test(t), `${l.id}.${lang}.${k} has a dash`);
        assert.ok(!/你應該|你很棒|做得很好|很勇敢|you should|well done|good job|great job|proud of you/i.test(t), `${l.id}.${lang}.${k}`);
        assert.equal(/[一-鿿]/.test(t), lang === 'zh', `${l.id}.${lang}.${k} is in the wrong language`);
      }
      // a perspective describes the approach; it makes no statement about the reader
      assert.ok(!/你寫|你說|you wrote|you said|you named/i.test(c.perspective), `${l.id}.${lang} perspective speaks about the person`);
      for (const s of c.steps) assert.ok([...s.short].length <= (lang === 'zh' ? 22 : 52), `${l.id}.${lang} short form is long: ${s.short}`);
    }
  }
});

test('the summary never puts an answer inside a generated sentence', () => {
  const MARK = 'ZQX可能不會QZX';
  for (const l of LENSES) {
    for (const lang of ['zh', 'en']) {
      const c = l[lang];
      const answers = c.steps.map((s, i) => (s.scale ? '6' : `${MARK}${i}\n second line  `));
      const rows = answerRows(l, lang, answers);
      assert.equal(rows.length, c.steps.length);
      rows.forEach((r, i) => {
        // the answer is its own block, unchanged; the label beside it is fixed text
        if (c.steps[i].scale) assert.equal(r.text, '6 / 10');
        else assert.equal(r.text, answers[i], `${l.id}.${lang} step ${i + 1} changed the answer`);
        assert.equal(r.q, c.steps[i].short);
        assert.ok(!r.q.includes(MARK));
      });
      // everything else on the page is the same whatever was answered
      for (const t of [c.perspective, c.tryThis, c.misses]) assert.ok(!t.includes(MARK));
    }
  }
  // the view shows only these fields, and no longer fills the old templates
  const view = readFileSync(new URL('../js/lens-view.js', import.meta.url), 'utf8');
  assert.ok(!/\.noticed|\.experiment/.test(view), 'lens-view.js still reads a template');
  assert.equal([...view.matchAll(/fill\(/g)].length, 2, 'fill() is only for the question text of a step and a card');
});

test('blank and "not sure" answers are shown as left open, scale answers as a number out of 10', () => {
  const sf = lensById('solution-focused');
  const rows = answerRows(sf, 'en', ['0', 'Not sure.', '']);
  assert.deepEqual(rows.map((r) => [r.text, r.open]), [['0 / 10', false], ['', true], ['', true]]);
  assert.deepEqual(answerRows(sf, 'zh', [7, '不知道', '我不知道該怎麼辦']).map((r) => r.text), ['7 / 10', '', '我不知道該怎麼辦']);
  // an old or damaged saved session: missing answers, too few, not an array
  assert.equal(answerRows(sf, 'zh', undefined).filter((r) => r.open).length, 3);
  assert.equal(answerRows(lensById('rebt'), 'en', ['a']).filter((r) => r.open).length, 3);
  assert.equal(answerRows(sf, 'en', ['eleven', 'x', 'y'])[0].open, true);
});


test('help numbers are matched as whole numbers only', () => {
  for (const t of ['請打 1925', 'call or text 988.', '113 保護專線', '請現在撥打 1925 或 988', 'call the Samaritans on 116 123', 'Lifeline 13 11 14']) assert.ok(hasHelpLine(t), t);
  for (const t of ['我 1988 年出生', '民國 113 年', '113年的計畫', 'on 9/11', '21130', 'In 1925 my grandmother moved', 'I got 113 points', 'room 112', '999 messages']) assert.ok(!hasHelpLine(t), t);
});

test('no regex lookbehind in app code (Safari before 16.4 cannot parse it)', () => {
  for (const f of ['js/safety.js', 'js/ai-chat.js', 'js/lenses.js', 'js/app.js', 'js/extras.js', 'js/lens-view.js', 'js/night-view.js', 'js/bedtime.js']) {
    assert.ok(!/\(\?<[=!]/.test(readFileSync(new URL('../' + f, import.meta.url), 'utf8')), f);
  }
});

test('docs/content-review.md matches the content in the code (run node tools/export-content.mjs)', () => {
  assert.equal(readFileSync(new URL('../docs/content-review.md', import.meta.url), 'utf8'), buildContent());
});

test('every app file is in the service worker list, so edits to it change the cache name', () => {
  const sw = readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
  const listed = new Set(shellFiles(sw));
  const need = [];
  // walk subfolders too (js/langlab, data/lexica)
  const walk = (dir) => {
    for (const f of readdirSync(new URL(`../${dir}/`, import.meta.url), { withFileTypes: true })) {
      if (f.isDirectory()) walk(`${dir}/${f.name}`);
      else need.push(`${dir}/${f.name}`);
    }
  };
  for (const dir of ['js', 'css', 'data']) walk(dir);
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  for (const m of html.matchAll(/(?:src|href)="([^"#:]+)"/g)) need.push(m[1].replace(/^\.\//, ''));
  const missing = need.filter((f) => !listed.has(f));
  assert.deepEqual(missing, []);
});

test('the service worker cache name matches the app files (run node tools/bump-cache.mjs)', () => {
  const sw = readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
  assert.equal(sw.match(/const CACHE = '([^']*)';/)[1], expectedCache(sw));
});

test('backup records are checked before they are stored', () => {
  const ok = { id: 'a', createdAt: 1.7e12, mood: 3, energy: 9, note: 'x'.repeat(5000), features: { ok: true, f0MedianHz: 200, quality: { flags: ['noisy', 3] }, contour: [{ f0: 200, e: 40 }, 'x', { f0: 'y', e: 3 }] } };
  const e = cleanEntry(ok);
  assert.equal(e.energy, null);
  assert.equal(e.note.length, 4000);
  assert.deepEqual(e.features.quality.flags, ['noisy']);
  assert.deepEqual(e.features.contour, [{ f0: 200, e: 40 }, { f0: null, e: 0 }, { f0: null, e: 3 }]);
  assert.equal(cleanEntry({ ...ok, createdAt: 9e15 }), null);
  assert.equal(cleanEntry({ ...ok, features: null }), null);
  assert.equal(cleanEntry(JSON.parse('{"id":"b","createdAt":1,"features":{"__proto__":{"polluted":1}}}')).features.polluted, undefined);
  assert.equal(cleanNight({ id: 'n', kindness: 'hi' }), null);
  assert.equal(cleanNight({ id: 'n', createdAt: 5, kindness: '<b>' }).kindness, '<b>');
  assert.deepEqual(cleanSession({ id: 's', createdAt: 5, lensId: 'gestalt', answers: null }).answers, []);
  assert.deepEqual(cleanSession({ id: 's', createdAt: 5, lensId: 'gestalt', answers: ['a', 7, {}] }).answers, ['a', 7, '']);
  assert.equal(({}).polluted, undefined);
});

test('bedtime scripts name one, two or three kinds of worry in one spoken line, and none for unsure', () => {
  assert.equal(themeLine(['work', 'family'], 'zh-TW'), '今晚心上有工作或學業的事，也有家裡的事。');
  assert.equal(themeLine(['work', 'family'], 'en'), 'Tonight, work or school is on your mind, and family too.');
  assert.equal(themeLine('family', 'en'), 'Tonight, family is on your mind.'); // an old single theme
  assert.equal(themeLine(['unsure'], 'en'), '');
  const named = THEMES.filter((tm) => tm !== 'unsure');
  for (const lang of ['zh-TW', 'en']) {
    for (const t of TRACKS) {
      const neutral = buildScript(t.id, [], lang);
      assert.deepEqual(buildScript(t.id, ['unsure'], lang), neutral);
      assert.deepEqual(buildScript(t.id, null, lang), neutral);
      assert.deepEqual(buildScript(t.id, 'work', lang), buildScript(t.id, ['work'], lang));
      for (let n = 1; n <= named.length; n++) {
        const script = buildScript(t.id, named.slice(0, n), lang);
        for (const [line, pause] of script) {
          assert.ok(line && !/[{}]|undefined|null/.test(line), `${t.id} ${lang} ${n}: ${line}`);
          assert.ok(pause > 0);
        }
        // one line more than the neutral script's two set-down lines, whatever the count
        assert.equal(script.length, neutral.length + 2, `${t.id} ${lang} ${n}`);
        assert.ok(script[5][0].length <= (lang === 'en' ? 110 : 40), script[5][0]);
      }
    }
  }
});

test('nights keep a themes list, and older nights with one theme stay valid', () => {
  const old = cleanNight({ id: 'n', createdAt: 5, theme: 'work' });
  assert.deepEqual(old.themes, ['work']);
  assert.equal(old.theme, 'work');
  const many = cleanNight({ id: 'n', createdAt: 5, themes: ['family', 'work', 'family', 7, ''] });
  assert.deepEqual(many.themes, ['family', 'work']);
  assert.equal(many.theme, 'family');
  const none = cleanNight({ id: 'n', createdAt: 5, themes: 'work' });
  assert.deepEqual(none.themes, []);
  assert.equal(none.theme, null);
});

// REBT changed the order of its questions (version 1: A, B, C, D; version 2: A, C, B, D). Saved
// answers are stored by position, so each session is read in the order it was answered.
const REBT_V1 = { id: 'r1', createdAt: 5, lensId: 'rebt', topics: ['work'], concern: 'the report', answers: ['event one', 'belief one', 'feeling one', 'dispute one'], rating: 4 };
const REBT_V2 = { id: 'r2', createdAt: 6, lensId: 'rebt', contentVersion: 2, stepIds: ['a', 'c', 'b', 'd'], topics: ['work'], concern: 'the report', answers: ['event two', 'feeling two', 'belief two', 'dispute two'], rating: 4 };

test('REBT asks for the feeling (C) before the belief (B), then disputes (D)', () => {
  const rebt = lensById('rebt');
  assert.equal(lensVersion(rebt), 2);
  assert.deepEqual(stepIdsOf(rebt), ['a', 'c', 'b', 'd']);
  for (const lang of ['zh', 'en']) {
    assert.deepEqual(rebt[lang].steps.map((s) => s.id), ['a', 'c', 'b', 'd'], lang);
    assert.deepEqual(rebt[lang].steps.map((s) => /[（(]([ABCD])[，,]/.exec(s.q)[1]), ['A', 'C', 'B', 'D'], `${lang} questions`);
    assert.deepEqual(rebt[lang].steps.map((s) => /[（(]([ABCD])[）)]/.exec(s.short)[1]), ['A', 'C', 'B', 'D'], `${lang} short forms`);
    // the old summary template names each answer by its letter in the new places
    assert.ok(/A[）)].*\{1\}.*C[）)].*\{2\}.*B[）)].*\{3\}.*\{4\}/.test(rebt[lang].noticed), `${lang} noticed`);
  }
  assert.ok(/can't stand/.test(rebt.en.steps[2].q) && /failure/.test(rebt.en.steps[2].q));
  assert.ok(/受不了/.test(rebt.zh.steps[2].q));
  // every other lens is at version 1 and has no order to look up
  for (const l of LENSES) if (l.id !== 'rebt') assert.equal(lensVersion(l), 1, l.id);
});

test('cleanSession keeps the content version and step ids; a session without a version is version 1', () => {
  const v1 = cleanSession(REBT_V1);
  assert.equal(v1.contentVersion, 1);
  assert.equal(v1.stepIds, undefined);
  const v2 = cleanSession(REBT_V2);
  assert.equal(v2.contentVersion, 2);
  assert.deepEqual(v2.stepIds, ['a', 'c', 'b', 'd']);
  assert.deepEqual(v2.answers, REBT_V2.answers);
  for (const bad of [0, -1, 1.5, '2', null, NaN, 1e9]) assert.equal(cleanSession({ ...REBT_V1, contentVersion: bad }).contentVersion, 1, String(bad));
  for (const bad of ['a,c,b,d', ['a', 7], ['A b'], ['__proto__'], Array(11).fill('a')]) assert.equal(cleanSession({ ...REBT_V2, stepIds: bad }).stepIds, undefined, JSON.stringify(bad));
  assert.equal(sessionVersion({}), 1);
  assert.equal(sessionVersion(null), 1);
  assert.equal(sessionVersion(v2), 2);
});

test('an REBT session saved under either order shows each answer under its own label', () => {
  const rebt = lensById('rebt');
  const labelled = (session, lang) => Object.fromEntries(answerRows(lensForSession(rebt, session), lang, session.answers).map((r) => [/[（(]([ABCD])[）)]/.exec(r.q)[1], r.text]));
  for (const lang of ['zh', 'en']) {
    for (const raw of [REBT_V1, cleanSession(REBT_V1)]) assert.deepEqual(labelled(raw, lang), { A: 'event one', B: 'belief one', C: 'feeling one', D: 'dispute one' }, lang);
    for (const raw of [REBT_V2, cleanSession(REBT_V2)]) assert.deepEqual(labelled(raw, lang), { A: 'event two', C: 'feeling two', B: 'belief two', D: 'dispute two' }, lang);
  }
  // version 1 rows come in the order they were answered, with the full questions in step too
  const old = lensForSession(rebt, REBT_V1);
  assert.deepEqual(old.en.steps.map((s) => s.id), ['a', 'b', 'c', 'd']);
  assert.deepEqual(answerRows(old, 'en', REBT_V1.answers).map((r) => r.text), REBT_V1.answers);
  assert.ok(/\(B, the belief\)/.test(old.en.steps[1].q) && /\(C, the consequence\)/.test(old.en.steps[2].q));
  assert.equal(lensForSession(rebt, REBT_V1), old, 'the same object each time');
  assert.equal(lensById('rebt').en.steps[1].id, 'c', 'the lens itself is not changed');
  // the current version, with or without step ids, is the lens itself
  assert.equal(lensForSession(rebt, REBT_V2), rebt);
  assert.equal(lensForSession(rebt, { contentVersion: 2 }), rebt);
  // step ids decide when present, whatever the version says
  assert.deepEqual(lensForSession(rebt, { contentVersion: 2, stepIds: ['a', 'b', 'c', 'd'] }).en.steps.map((s) => s.id), ['a', 'b', 'c', 'd']);
  // ids this app does not know, or a version from a newer app: the current order, never a crash
  assert.equal(lensForSession(rebt, { contentVersion: 2, stepIds: ['a', 'x', 'b', 'd'] }), rebt);
  assert.equal(lensForSession(rebt, { contentVersion: 2, stepIds: ['a', 'a', 'b', 'd'] }), rebt);
  assert.equal(lensForSession(rebt, { contentVersion: 7 }), rebt);
  // a short old session: what was answered keeps its label, the rest is open
  const short = answerRows(lensForSession(rebt, { answers: ['e', 'b'] }), 'en', ['e', 'b']);
  assert.deepEqual(short.map((r) => [r.q, r.open]), [['The event (A)', false], ['The "should" or "must" (B)', false], ['Feelings and reactions (C)', true], ['After the three disputing questions (D)', true]]);
  // lenses that never changed order come back as they are, loss wording included
  const pc = lensById('person-centered');
  assert.equal(lensForSession(pc, { answers: ['a'] }), pc);
  assert.equal(lensForSession(lensForTopics(pc, ['loss']), { topics: ['loss'] }), lensForTopics(pc, ['loss']));
  assert.equal(lensForSession(undefined, REBT_V1), undefined);
});

test('passage ids for the reasons behind REBT questions did not move with the reorder', () => {
  const rebt = lensById('rebt');
  assert.deepEqual(rebt.zh.steps.map((_, i) => firstStepNumber(rebt, i)), [1, 3, 2, 4]);
  assert.deepEqual(lensById('cognitive').zh.steps.map((_, i) => firstStepNumber(lensById('cognitive'), i)), [1, 2, 3, 4]);
  const byId = new Map(buildChunks('TW').map((c) => [c.id, c]));
  assert.ok(/\(B, the belief\)/.test(byId.get('rebt.why2').text.en));
  assert.ok(/\(C, the consequence\)/.test(byId.get('rebt.why3').text.en));
  assert.equal(new Set(buildChunks('TW').map((c) => c.id)).size, buildChunks('TW').length);
});

test('saved sessions keep before/after heaviness (0-10) and the distance answer; old sessions stay valid', () => {
  const old = cleanSession({ id: 's', createdAt: 5, lensId: 'gestalt', answers: ['a'] });
  assert.equal(old.before, null);
  assert.equal(old.after, null);
  assert.equal(old.distance, null);
  const s = cleanSession({ id: 's', createdAt: 5, lensId: 'gestalt', before: 7, after: 0, distance: { kind: 'friend', text: 'x'.repeat(1200) } });
  assert.equal(s.before, 7);
  assert.equal(s.after, 0);
  assert.equal(s.distance.kind, 'friend');
  assert.equal(s.distance.text.length, 1000);
  for (const bad of [11, -1, 4.5, '5', null, NaN]) assert.equal(cleanSession({ id: 's', createdAt: 5, lensId: 'gestalt', before: bad }).before, null);
  assert.equal(cleanSession({ id: 's', createdAt: 5, lensId: 'gestalt', distance: { kind: 'other', text: 'hi' } }).distance, null);
  assert.equal(cleanSession({ id: 's', createdAt: 5, lensId: 'gestalt', distance: { kind: 'year', text: '  ' } }).distance, null);
});

test('the bedtime voice is picked for the language of the page, for all five languages', () => {
  const v = (name, lang, localService = true) => ({ name, lang, localService });
  const all = [
    v('Samantha', 'en-US'), v('Mei-Jia', 'zh-TW'), v('Tingting', 'zh-CN'), v('Sinji', 'zh-HK'), v('Kyoko', 'ja-JP'),
    v('Mónica', 'es-ES'), v('Paulina', 'es-MX'), v('Google 日本語', 'ja-JP', false), v('Android es', 'es_US'),
  ];
  const had = { speech: globalThis.speechSynthesis, nav: Object.getOwnPropertyDescriptor(globalThis, 'navigator') };
  const browser = (voices, languages) => {
    globalThis.speechSynthesis = { getVoices: () => voices };
    Object.defineProperty(globalThis, 'navigator', { value: { languages }, configurable: true });
  };
  try {
    browser(all, ['es-MX', 'es', 'en']);
    assert.equal(pickVoice('zh').name, 'Mei-Jia');
    assert.equal(pickVoice('zh-CN').name, 'Tingting');
    assert.equal(pickVoice('en').name, 'Samantha');
    assert.equal(pickVoice('ja').name, 'Kyoko', 'an on-device Japanese voice, never an online one');
    assert.equal(pickVoice('es').name, 'Paulina', 'the voice of the person\'s own Spanish');
    assert.deepEqual(voicesFor('es').map((x) => x.name), ['Mónica', 'Paulina', 'Android es']);
    assert.deepEqual(voicesFor('ja').map((x) => x.name), ['Kyoko']);
    // a saved voice from another language is not used
    assert.equal(pickVoice('ja', 'Samantha').name, 'Kyoko');
    assert.equal(pickVoice('es', 'Mónica').name, 'Mónica');
    browser(all, ['es-ES']);
    assert.equal(pickVoice('es').name, 'Mónica');
    browser(all, ['es-AR', 'es']);
    assert.equal(pickVoice('es').name, 'Mónica', 'no voice from that region: any Spanish voice');
    browser(all, ['ja']);
    assert.equal(pickVoice('es').name, 'Mónica');
    // no voice of the language: read-along, never another language's voice
    const few = [v('Samantha', 'en-US'), v('Sinji', 'zh-HK'), v('Google 日本語', 'ja-JP', false)];
    browser(few, ['ja']);
    for (const l of ['ja', 'es', 'zh', 'zh-CN']) assert.equal(pickVoice(l), null, l);
    // Simplified falls back to a Taiwan Mandarin voice, and the other way round, never Cantonese
    browser([v('Sinji', 'zh-HK'), v('Mei-Jia', 'zh-TW')], ['zh-CN']);
    assert.equal(pickVoice('zh-CN').name, 'Mei-Jia');
    browser([v('Sinji', 'zh-HK'), v('Tingting', 'zh-CN')], ['zh-TW']);
    assert.equal(pickVoice('zh').name, 'Tingting');
  } finally {
    globalThis.speechSynthesis = had.speech;
    if (had.nav) Object.defineProperty(globalThis, 'navigator', had.nav);
  }
});

test('the read-along note names the language of the page', () => {
  const src = JSON.parse(readFileSync(new URL('../locales/_source.json', import.meta.url), 'utf8'))['night.readAlong'];
  assert.ok(/中文/.test(src.zh) && /English/.test(src.en));
  const read = (l) => JSON.parse(readFileSync(new URL(`../locales/${l}.json`, import.meta.url), 'utf8'))['night.readAlong'];
  assert.ok(/日本語/.test(read('ja')) && !/英語|中国語/.test(read('ja')));
  assert.ok(/español/.test(read('es')) && !/inglés|chino/.test(read('es')));
  const cn = read('zh-CN');
  assert.ok(cn === null || (/中文/.test(cn) && !/[語這裝]/.test(cn)));
});

console.log(`\n${passed} passed`);
