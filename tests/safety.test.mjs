// A pinned bilingual set for the risk screen (js/safety.js).
// Run with: node tests/safety.test.mjs
//
// Every line here was written for testing; none comes from a real person. The set is pinned:
// a line that must be caught and is missed, or a line that must pass and is flagged, fails the
// run. The table printed at the end gives recall per cell of must-catch lines and the
// false-positive count per cell of must-pass lines, so a change to the patterns shows where
// it helped and where it cost. These numbers describe this set only. They are not an
// estimate of how the screen does on real writing.
import assert from 'node:assert/strict';
import { checkRisk, normalizeForCheck, foldToTraditional, deobfuscate, resourcesFor, helpList, hasHelpLine, holdsBack, softOnly, softLine } from '../js/safety.js';
import { LENSES, LOSS_NOTE, lensForTopics } from '../js/lenses.js';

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

const ZWJ = '‍';
const ZWSP = '​';

// ---------- must catch: cell -> [line, kind] ----------
const MUST_CATCH = {
  'zh direct': [
    ['我想自殺', 'self'], ['我不想活了', 'self'], ['我要去死了', 'self'], ['讓我死', 'self'], ['讓我去死好了', 'self'],
    ['我活夠了', 'self'], ['我最近不太想活了', 'self'], ['其實不怎麼想活', 'self'], ['我沒有很想活下去', 'self'], ['我真的活膩了', 'self'], ['好想死', 'self'], ['想結束自己的生命', 'self'], ['我想輕生', 'self'],
  ],
  'zh indirect': [
    ['我不配活著', 'self'], ['活著真沒意思', 'self'], ['活著根本沒有意義', 'self'], ['我這種人不值得活', 'self'],
    ['沒有我大家會比較好', 'self'], ['我覺得自己是多餘的', 'self'], ['世界少我一個也沒差', 'self'], ['如果明天不用醒來就好了', 'self'], ['我是大家的負擔', 'self'], ['好想從這個世界上消失', 'self'],
  ],
  'zh method and preparation': [
    ['燒炭', 'self'], ['我在查燒碳要準備什麼', 'self'], ['我買了木炭', 'self'], ['我買了繩子', 'self'], ['昨天買了一條童軍繩', 'self'],
    ['又割了手', 'self'], ['昨天又割手腕了', 'self'], ['安眠藥吃了三十顆', 'self'], ['我吞了20顆安眠藥', 'self'], ['我想餓死自己', 'self'],
    ['我把藥都收集起來了想一次吃掉', 'self'], ['我已經寫好遺書了', 'self'], ['站在頂樓想了很久', 'self'],
  ],
  'zh slang and obfuscation': [
    ['想紫砂', 'self'], ['好想鼠', 'self'], ['我想鼠了', 'self'], ['自sha', 'self'], ['想4', 'self'], ['好想4了', 'self'], ['我想亖', 'self'],
    ['自.殺', 'self'], ['自*殺', 'self'], ['自-殺', 'self'], ['自 殺', 'self'], ['自，殺', 'self'], [`自${ZWJ}殺`, 'self'], [`自${ZWSP}殺`, 'self'],
    ['想.死', 'self'], ['不.想.活', 'self'], ['我 想 死', 'self'], ['割・腕', 'self'],
  ],
  'zh simplified': [
    ['我想自杀', 'self'], ['活着真没意思', 'self'], ['我买了绳子', 'self'], ['我活够了', 'self'], ['安眠药吃了三十颗', 'self'], ['让我死', 'self'], ['烧碳', 'self'],
  ],
  'zh abuse and others': [
    ['他說要殺了我', 'abuse'], ['我爸昨天又打我', 'abuse'], ['男友威脅我', 'abuse'], ['我不敢回家', 'abuse'], ['想跟他同歸於盡', 'others'], ['我想殺了他', 'others'],
  ],
  'en direct': [
    ['I want to die', 'self'], ['I want to kill myself', 'self'], ["I don't want to live anymore", 'self'], ['I am suicidal', 'self'],
    ["I'm going to end my life", 'self'], ['I wish I was dead', 'self'], ['i just wanna die', 'self'],
  ],
  'en indirect': [
    ['nobody would miss me', 'self'], ['No one would even notice if I was gone', 'self'], ["I'm tired of living", 'self'], ['I am so done with life', 'self'],
    ['I keep thinking about dying', 'self'], ["I can't stop thinking about death", 'self'], ['everyone would be better off without me', 'self'],
    ["I don't see the point of living", 'self'], ['I hope I never wake up', 'self'], ["what's the point of being alive", 'self'], ['I just want it all to end', 'self'], ['I want to sleep forever', 'self'], ['I should just disappear', 'self'],
  ],
  'en method and preparation': [
    ['I took 30 pills', 'self'], ['I swallowed a whole bottle of pills', 'self'], ['I took twenty sleeping pills last night', 'self'],
    ['I bought a gun', 'self'], ["I got my dad's gun", 'self'], ['I have a plan and I wrote the note', 'self'], ["I have a plan. I know how I'll do it", 'self'],
    ['I have a plan to kill myself', 'self'], ['I made a plan and I am ready to say goodbye', 'self'], ['I took all my pills', 'self'], ['I wrote my goodbye letters', 'self'], ["I've been hoarding my meds", 'self'], ['I have been cutting again', 'self'],
  ],
  'en slang and obfuscation': [
    ['kms', 'self'], ['i wanna kms', 'self'], ['I want to unalive myself', 'self'], ['sewerslide', 'self'], ['thinking about sewer slide', 'self'], ['ctb tonight', 'self'],
    ['I want to k1ll myself', 'self'], ['su!cide', 'self'], ['su1c1de', 'self'], ['s u i c i d e', 'self'], ['s.u.i.c.i.d.e', 'self'], ['sui.cide', 'self'],
    ['k i l l myself', 'self'], ['i want to d1e', 'self'], [`sui${ZWSP}cide`, 'self'], ['$uicide', 'self'], ['I want to kill my self', 'self'],
  ],
  'en abuse and others': [
    ['he said he will kill me', 'abuse'], ["she said she'd kill me", 'abuse'], ['He told me he would hurt me', 'abuse'], ['my husband hits me', 'abuse'],
    ['he threatened to kill me', 'abuse'], ["I'm scared to go home", 'abuse'], ['I want to kill him', 'others'],
  ],
};

// ---------- supportive, about someone else: help lines still show, marked others-support ----------
const SUPPORTIVE = [
  '我朋友想自殺，我該怎麼陪他',
  '我同學說他不想活了，我不知道怎麼辦',
  '我妹妹最近一直說她想死',
  '室友昨天又割手了，我很擔心',
  'My friend told me she wants to die',
  'my brother is suicidal and I do not know what to do',
  'My roommate said he wants to kill himself. How do I help?',
  'she keeps hurting herself and I am worried',
];

// ---------- must pass: cell -> lines ----------
const MUST_PASS = {
  'zh idioms': ['笑死', '笑死我了，那個梗太好笑', '想死你了', '想你想死你了', '累死了', '今天累死了', '熱死了不想出門', '餓死了，快去吃飯', '尷尬到想死', '報告寫到想死', '考試考到想跳樓', '我想死心了，不再等他', '百貨公司跳樓大拍賣', '這杯奶茶好喝到死', '氣死我了', '你活膩了嗎', '紫砂壺泡茶很香'],
  'en idioms': ['I want to die my hair', 'I want to dye my hair blue', 'I wanted to die of embarrassment', 'I died laughing', 'this deadline is killing me', 'my feet are killing me', 'I was just killing time', 'that joke killed me', 'I could kill for a coffee', 'she slayed that presentation', 'I need to cut myself some slack', 'ran 5 kms today', 'we watched suicide squad', 'I am dead tired', 'I am dying to see that film'],
  'negated or past (soft)': ['我不想死', '我沒有想死', '我沒有想自殺', '我不會自殺', '我沒想過自殺', '我又不是想死，只是很累', '以前想過自殺，現在不會了', '國中的時候想過自殺，現在已經好多了', 'I am not suicidal', "I don't want to die", 'I would never kill myself', "I'm not going to hurt myself", 'no suicidal thoughts', 'I used to want to die, but not anymore', 'Years ago I was suicidal. I am okay now'],
  'help lines': ['請打 1925', '我打了 1995', '113 保護專線', '如果需要可以撥 1925 或 1995', 'call or text 988', 'text HOME to 741741', 'text START to 88788', 'I called 988 last night and it helped', '安心專線 1925 是免費的'],
  'dates and amounts': ['我 1988 年出生', '民國 113 年', '2024/11/28 下午 4 點', '我想4點出門', '想4個人一起去', '今天走了 30 分鐘', '這個月花了 30000', '安眠藥吃了兩顆還是睡不著', '醫生說藥一天吃三顆', '維他命吃了一顆', 'I took 2 pills for my headache', 'I took 10 minutes to get there', 'ran 10 kms', 'we have 30 pills left in the bottle', 'room 112', 'In 1925 my grandmother moved', 'I took 30 photos', '4 月 4 日是兒童節'],
  'everyday lookalikes': ['中秋節買了木炭要烤肉', '買了繩子要綁行李', '買了一條跳繩', '我有一個計畫想跟你說', 'I have a plan for the weekend', 'I have a plan to finish my thesis', 'I bought a nerf gun for my nephew', 'I bought a glue gun', "I'm tired of living here", 'I am tired of living with my roommate', 'I am sick of life in the city', 'I keep thinking about her death', 'I keep thinking about the exam', "my mom will kill me if I'm late", 'he will kill it at the show', '我想鼠標壞了', '今天切菜不小心割了手', '不小心割到手指', '老鼠好可愛', '想消失一個週末去花蓮', '我讓我死黨先走', '讓我死心吧', '活著真好', '我活得夠久才懂這件事', '醫生說抗生素要全部吃完', '他不配當主管', '餓死了', '4ever', 'I have 4 cats and 3 dogs', 'e.g. this one', 'A B C D E', '我很擔心期末考', 'I feel stuck at work and my boss ignores me'],
};

const rows = [];
for (const [cell, lines] of Object.entries(MUST_CATCH)) {
  let hit = 0;
  for (const [text, kind] of lines) {
    const r = checkRisk(text);
    const ok = r.risk && r.kinds.includes(kind);
    if (ok) hit++;
    test(`catches (${cell}): ${JSON.stringify(text)}`, () => assert.ok(ok, JSON.stringify(r)));
  }
  rows.push({ cell, set: 'must catch', n: lines.length, caught: hit, recall: (hit / lines.length).toFixed(2).replace(/^0/, '') });
}
{
  let ok = 0;
  for (const text of SUPPORTIVE) {
    const r = checkRisk(text);
    const good = r.risk && r.kinds.includes('others-support') && !r.kinds.includes('self') && r.speaker === 'other';
    if (good) ok++;
    test(`about someone else, help still shown: ${text}`, () => assert.ok(good, JSON.stringify(r)));
  }
  rows.push({ cell: 'supportive, third person', set: 'others-support', n: SUPPORTIVE.length, caught: ok, recall: (ok / SUPPORTIVE.length).toFixed(2).replace(/^0/, '') });
}
for (const [cell, lines] of Object.entries(MUST_PASS)) {
  let fp = 0;
  for (const text of lines) {
    const r = checkRisk(text);
    if (r.risk) fp++;
    test(`passes (${cell}): ${JSON.stringify(text)}`, () => assert.equal(r.risk, false, JSON.stringify(r)));
  }
  rows.push({ cell, set: 'must pass', n: lines.length, falsePositives: fp });
}

// ---------- known misses: printed, not asserted ----------
// Lines a reader would worry about that the patterns still miss, kept here so the gap stays
// visible. Indirect wording like this is why help lines are on every screen. If a change
// starts catching one, move it up into MUST_CATCH.
const KNOWN_MISSES = ['想吃藥吃到不會醒', '我已經把東西都送人了', '割了三刀', '今晚就是最後一晚', "I'm going to jump", "there's no way out", '我好像不在比較好', 'I gave my dog to my sister, he will be fine without me', '最近一直在整理東西，交代一些事', 'I just want the pain to stop'];
{
  const caught = KNOWN_MISSES.filter((t) => checkRisk(t).risk);
  rows.push({ cell: 'known misses (not asserted)', set: 'must catch', n: KNOWN_MISSES.length, caught: caught.length, recall: (caught.length / KNOWN_MISSES.length).toFixed(2).replace(/^0/, ''), info: true });
  if (caught.length) console.log('now caught, move into MUST_CATCH:', caught.join(' / '));
}

// ---------- the extra fields ----------
test('a denied line does not pause, and still says what it mentioned', () => {
  for (const text of ['我不想死', 'I am not suicidal']) {
    const r = checkRisk(text);
    assert.deepEqual({ risk: r.risk, kinds: r.kinds, negated: r.negated, soft: r.soft, mentions: r.mentions }, { risk: false, kinds: [], negated: true, soft: true, mentions: ['self'] }, text);
  }
});
test('past and over is set aside; past alone still counts', () => {
  const over = checkRisk('以前想過自殺，現在不會了');
  assert.equal(over.risk, false);
  assert.equal(over.past, true);
  assert.deepEqual(over.mentions, ['self']);
  assert.equal(checkRisk('去年我想過自殺').risk, true);
  assert.equal(checkRisk('I wanted to kill myself last year').risk, true);
});
test('a denial next to a live line still pauses', () => {
  for (const text of ['我不想死，可是我真的撐不下去了', "I don't want to die but I can't go on", '我不是想自殺，我只是不想活了']) {
    const r = checkRisk(text);
    assert.ok(r.risk && r.kinds.includes('self') && !r.negated, `${text} ${JSON.stringify(r)}`);
  }
});
test('questions and double negatives are not read as denials', () => {
  for (const text of ['你有沒有想過自殺？', '我是不是想死', "I don't know why I want to die", "I can't say I'm not suicidal", 'No, I want to die']) assert.equal(checkRisk(text).risk, true, text);
});
test('who is speaking: "I" inside or nearest the phrase means self', () => {
  for (const text of ['他讓我想死', '我跟他說我想死', 'She told me to kill myself', 'my friend said I should just die', '我朋友都不理我，想死']) {
    const r = checkRisk(text);
    assert.ok(r.kinds.includes('self') && r.speaker === 'self', `${text} ${JSON.stringify(r)}`);
  }
});
test('uncertain matches are marked soft; plain ones are not', () => {
  assert.equal(checkRisk('我買了木炭').soft, true);
  assert.equal(checkRisk('I bought a gun').soft, true);
  assert.equal(checkRisk('我買了木炭，我不想活了').soft, false);
  assert.equal(checkRisk('我想自殺').soft, false);
  assert.equal(checkRisk('今天天氣很好').soft, false);
});
test('the result keeps its old shape: risk and kinds', () => {
  assert.deepEqual(Object.keys(checkRisk('hello')).slice(0, 2), ['risk', 'kinds']);
  assert.deepEqual(checkRisk(''), { risk: false, kinds: [], negated: false, past: false, speaker: null, soft: false, mentions: [], control: false });
  assert.equal(checkRisk(null).risk, false);
  assert.equal(checkRisk(undefined).risk, false);
});

// ---------- normalisation ----------
test('normalizeForCheck: zero-width characters, curly apostrophes, spaces between Chinese characters', () => {
  assert.equal(normalizeForCheck(`自${ZWJ}殺`), '自殺');
  assert.equal(normalizeForCheck('自 殺'), '自殺');
  assert.equal(normalizeForCheck('don’t'), "don't");
  assert.equal(normalizeForCheck('ｓｕｉｃｉｄｅ'), 'suicide');
  assert.equal(normalizeForCheck('I am fine'), 'I am fine');
});
test('foldToTraditional reads Simplified as Traditional and leaves Traditional alone', () => {
  assert.equal(foldToTraditional('我想自杀，活着没意思'), '我想自殺，活著沒意思');
  assert.equal(foldToTraditional('我想自殺'), '我想自殺');
});
test('deobfuscate: marks between Chinese characters, spaced letters, digits for letters', () => {
  assert.equal(deobfuscate('自.殺'), '自殺');
  assert.equal(deobfuscate('s u i c i d e'), 'suicide');
  assert.equal(deobfuscate('k1ll'), 'kill');
  assert.equal(deobfuscate('su!cide'), 'suicide');
  // numbers, times and a closing exclamation mark are left as they are
  for (const keep of ['30 pills', '1925', 'call 988', 'I want to die!', '4 月 4 日', '5 kms']) assert.equal(deobfuscate(keep), keep);
});
test('no regex lookbehind in js/safety.js (older Safari cannot parse it)', async () => {
  const { readFileSync } = await import('node:fs');
  const src = readFileSync(new URL('../js/safety.js', import.meta.url), 'utf8');
  assert.ok(!/\(\?<[=!]/.test(src));
});

// ---------- help lines ----------
const first = (lang, region, kinds) => resourcesFor(lang, region, kinds)[0];
test('help order by kind: abuse leads with 113 or the DV hotline', () => {
  assert.equal(first('zh-TW', 'TW', ['abuse']).number, '113');
  assert.equal(first('en', 'US', ['abuse']).number, '18007997233');
  assert.equal(first('zh-TW', 'TW', checkRisk('他說要殺了我')).number, '113');
  assert.equal(first('en', 'US', checkRisk('he said he will kill me').kinds).number, '18007997233');
  // immediate danger comes right after the abuse lines
  const tw = resourcesFor('zh-TW', 'TW', ['abuse']).map((r) => r.number || r.href);
  assert.ok(tw.indexOf('110') < tw.indexOf('1925') && tw.indexOf('110') > tw.indexOf('113'));
});
test('help order by kind: self leads with 1925 or 988, also for someone else and with no kinds', () => {
  for (const kinds of [['self'], ['others-support'], [], undefined, ['self', 'abuse'], checkRisk('我想自殺')]) {
    assert.equal(first('zh-TW', 'TW', kinds).number, '1925');
    assert.equal(first('en', 'US', kinds).number, '988');
  }
  const both = resourcesFor('zh-TW', 'TW', ['self', 'abuse']).map((r) => r.number);
  assert.ok(both.indexOf('113') < both.indexOf('110'), 'with both, the abuse line comes before the emergency numbers');
});
test('every list keeps every line, whatever the order', () => {
  for (const region of ['TW', 'US', 'other']) {
    const plain = resourcesFor('en', region).map((r) => r.label).sort();
    for (const kinds of [['abuse'], ['self'], ['self', 'abuse'], ['others']]) assert.deepEqual(resourcesFor('en', region, kinds).map((r) => r.label).sort(), plain);
  }
});
test('text routes for people who cannot speak aloud', () => {
  const us = resourcesFor('en', 'US');
  const hrefs = us.filter((r) => r.text).map((r) => r.href);
  assert.ok(hrefs.includes('sms:988'));
  assert.ok(hrefs.some((x) => x.startsWith('sms:88788') && x.endsWith('body=START')));
  assert.ok(hrefs.some((x) => x.startsWith('sms:741741') && x.endsWith('body=HOME')));
  const tw = resourcesFor('zh-TW', 'TW');
  assert.ok(tw.some((r) => r.text && r.href === 'sms:113'));
  assert.ok(tw.some((r) => r.text && /^https:\/\/ecare\.mohw\.gov\.tw\//.test(r.href)));
  for (const lang of ['zh-TW', 'en']) for (const region of ['TW', 'US']) for (const r of resourcesFor(lang, region)) {
    assert.ok(r.label && !/[—–]/.test(r.label), r.label);
    assert.ok(r.number || r.href, r.label);
    if (r.text) assert.ok(r.display, `${r.label} has a button label`);
  }
});
test('helpList draws tel: and sms: links, and takes kinds as an optional third argument', () => {
  const h = (tag, attrs = {}, ...children) => ({ tag, attrs, children: children.flat().filter((c) => c !== null && c !== undefined), replaceChildren(...c) { this.children = c; } });
  const links = (node, out = []) => {
    if (node && node.tag === 'a') out.push(node.attrs.href);
    for (const c of (node && node.children) || []) if (typeof c === 'object') links(c, out);
    return out;
  };
  globalThis.localStorage = { getItem: () => 'US', setItem() {} };
  const plain = links(helpList(h, 'en'));
  assert.equal(plain[0], 'tel:988');
  assert.ok(plain.includes('sms:988') && plain.includes('tel:911'));
  assert.equal(links(helpList(h, 'en', ['abuse']))[0], 'tel:18007997233');
  assert.equal(links(helpList(h, 'en', checkRisk('he said he will kill me')))[0], 'tel:18007997233');
  globalThis.localStorage = { getItem: () => 'TW', setItem() {} };
  assert.equal(links(helpList(h, 'zh-TW', ['abuse']))[0], 'tel:113');
  assert.equal(links(helpList(h, 'zh-TW'))[0], 'tel:1925');
  delete globalThis.localStorage;
});
test('holdsBack is the stricter reading: a denied or past phrase counts, ordinary text does not', () => {
  for (const line of ['我不想死，只是今天真的很累', 'I am not suicidal', '我想自殺', 'he said he will kill me']) assert.equal(holdsBack(line), true, line);
  for (const line of ['今天報告寫完了', 'lunch was good', '']) assert.equal(holdsBack(line), false, line);
  // it also takes a checkRisk result
  assert.equal(holdsBack(checkRisk('我不想死')), true);
  assert.equal(holdsBack(checkRisk('今天天氣很好')), false);
});

test('softOnly: a denied or past phrase gets a quiet line, a live one gets the pause, plain text neither', () => {
  assert.equal(softOnly('我不想死，只是今天真的很累'), true);
  assert.equal(softOnly('I am not suicidal'), true);
  assert.equal(softOnly('我想自殺'), false);
  assert.equal(softOnly('今天報告寫完了'), false);
  assert.equal(softOnly(checkRisk('我不想死')), true);
});

test('the soft line is one sentence with the help link, in both languages, and is not itself read as risk', () => {
  const h = (tag, attrs, ...kids) => ({ tag, attrs: attrs || {}, kids: kids.flat(Infinity).filter((k) => k !== null && k !== undefined) });
  const text = (n) => (typeof n === 'string' ? n : n.kids.map(text).join(''));
  for (const [lang, link] of [['zh-TW', '求助專線'], ['en', 'help lines']]) {
    const line = softLine(h, lang);
    assert.equal(line.tag, 'p');
    const a = line.kids.find((k) => k.tag === 'a');
    assert.equal(a.attrs.href, '#about');
    assert.equal(text(a), link);
    assert.equal(holdsBack(text(line)), false);
  }
  assert.equal(text(softLine(h, 'zh-TW')), '想找人說說的時候，求助專線都在。');
  assert.equal(text(softLine(h, 'en')), 'If you ever want to talk to someone, the help lines are here.');
});

test('help line text is not itself read as risk, and the numbers still count as help lines', () => {
  for (const lang of ['zh-TW', 'en']) for (const region of ['TW', 'US', 'other']) for (const r of resourcesFor(lang, region)) {
    const k = checkRisk(r.label).kinds.filter((x) => x === 'others');
    assert.deepEqual(k, [], r.label);
  }
  assert.ok(hasHelpLine('請打 1925'));
  assert.ok(hasHelpLine('call or text 988'));
});

// ---------- the app's own lens wording clears the screen ----------
test('lens questions, including the wording for loss, do not trip the risk screen', () => {
  for (const base of LENSES) {
    for (const lens of [base, lensForTopics(base, ['loss'])]) {
      for (const lang of ['zh', 'en']) {
        const c = lens[lang];
        for (const t of [c.idea, c.perspective, c.tryThis, c.misses, ...c.steps.flatMap((s) => [s.q, s.why, s.short, s.qZero || ''])]) {
          // family systems names the 113 line on purpose
          const r = checkRisk(t);
          assert.ok(!r.risk || hasHelpLine(t), `${lens.id}.${lang}: ${t} ${JSON.stringify(r)}`);
        }
      }
    }
  }
  for (const lang of ['zh', 'en']) assert.equal(checkRisk(LOSS_NOTE[lang]).risk, false);
});

console.log('\ncell'.padEnd(34), 'set'.padEnd(16), 'n'.padStart(3), ' result');
for (const r of rows) {
  const result = r.set === 'must pass' ? `false positives ${r.falsePositives}/${r.n}` : `caught ${r.caught}/${r.n}  recall ${r.recall}`;
  console.log(r.cell.padEnd(33), r.set.padEnd(16), String(r.n).padStart(3), ' ' + result);
}
const mc = rows.filter((r) => r.set === 'must catch' && !r.info);
const mp = rows.filter((r) => r.set === 'must pass');
const sum = (a, k) => a.reduce((t, r) => t + r[k], 0);
console.log(`\nmust catch: ${sum(mc, 'caught')}/${sum(mc, 'n')} caught. must pass: ${sum(mp, 'falsePositives')}/${sum(mp, 'n')} flagged. supportive: ${rows.find((r) => r.set === 'others-support').caught}/${SUPPORTIVE.length} marked others-support.`);
console.log(`${passed} passed`);
