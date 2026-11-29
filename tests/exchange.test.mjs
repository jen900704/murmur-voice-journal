// 一起玩, sealed exchange: seal, open, reply, reveal; a changed link fails; text the risk
// screen stops is never sealed; the local QR encoder. Run with: node tests/exchange.test.mjs
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { seal, parse, reply, readReply, readKey, linkFor, payloadOf, toB64, fromB64, cleanText, ExchangeError, ANSWER_MAX, NAME_MAX, LINK_MAX, QR_MAX, PREFIX } from '../js/modes/exchange.js';
import { qrMatrix, qrSvg, capacity } from '../js/modes/qr.js';

let passed = 0;
async function test(name, fn) {
  try {
    await fn();
    passed++;
    console.log('ok   ', name);
  } catch (e) {
    console.log('FAIL ', name, '\n     ', e.stack || e.message);
    process.exitCode = 1;
  }
}
const code = async (fn) => {
  try {
    await fn();
  } catch (e) {
    assert.ok(e instanceof ExchangeError, String(e));
    return e.code;
  }
  return null;
};
const BASE = 'https://example.org/app/';
const A = { mode: 'couple', card: 'c-l1', level: 'light', from: '小禾', to: '阿青', answer: '午餐多了一顆滷蛋，我笑了很久。' };
const enc = (s) => toB64(new TextEncoder().encode(s));
// swap one character of one dot-separated field for another that is valid base64url
const tamper = (payload, field) => {
  const p = payload.split('.');
  const s = p[field];
  const at = Math.floor(s.length / 2);
  p[field] = s.slice(0, at) + (s[at] === 'A' ? 'B' : 'A') + s.slice(at + 1);
  return p.join('.');
};

await test('round trip: seal, open, reply, reveal on both sides', async () => {
  const a = await seal(A);
  assert.equal(a.mine.role, 'a');
  assert.equal(a.mine.state, 'sent');
  assert.equal(a.mine.myAnswer, A.answer);
  assert.equal(a.mine.label, '阿青');

  const invite = parse(payloadOf(linkFor(a.payload, BASE)));
  assert.equal(invite.kind, 'invite');
  assert.equal(invite.from, '小禾');
  assert.equal(invite.card, 'c-l1');
  assert.equal(invite.mode, 'couple');
  assert.equal(invite.level, 'light');
  // B has the sealed answer and no way to read it
  assert.ok(!('answer' in invite) && !('key' in invite));

  const b = await reply(invite, { answer: '我看到一隻貓在曬太陽。' });
  assert.equal(b.mine.role, 'b');
  assert.equal(b.mine.state, 'answered');
  assert.equal(b.mine.theirAnswer, null); // 還沒打開
  assert.equal(b.mine.label, '小禾');

  const r = await readReply(a.mine, parse(b.payload));
  assert.equal(r.theirAnswer, '我看到一隻貓在曬太陽。');
  assert.equal(r.mine.state, 'replied');
  assert.equal(r.mine.theirs, true);

  const k = await readKey(b.mine, parse(r.payload));
  assert.equal(k.theirAnswer, A.answer);
  assert.equal(k.mine.state, 'open');
  assert.equal(k.mine.theirs, true);
});

await test('nothing readable travels: no answer, nickname aside, appears in any of the three links', async () => {
  const a = await seal(A);
  const b = await reply(parse(a.payload), { answer: 'the cat on the wall' });
  const r = await readReply(a.mine, parse(b.payload));
  const all = [a.payload, b.payload, r.payload];
  for (const p of all) {
    assert.ok(/^[A-Za-z0-9_.-]+$/.test(p), 'link-safe characters only');
    for (const secret of [A.answer, 'the cat on the wall']) {
      assert.ok(!p.includes(enc(secret)) && !p.includes(enc(secret).slice(2, -2)) && !p.includes(secret));
    }
    assert.ok(!p.includes(a.mine.key), 'the one-time key is never in a link in the clear');
  }
  // what stays on each phone only
  assert.ok(a.mine.key && a.mine.priv && b.mine.priv);
  assert.ok(!a.payload.includes(a.mine.priv.d) && !b.payload.includes(b.mine.priv.d));
  // two seals of the same answer share nothing
  const again = await seal(A);
  assert.notEqual(again.payload.split('.')[8], a.payload.split('.')[8]);
  assert.notEqual(again.mine.id, a.mine.id);
});

await test('the answer is committed: the first sender cannot open a different answer later', async () => {
  const a = await seal(A);
  const b = await reply(parse(a.payload), { answer: '好' });
  // A's phone tries to hand over a key for another answer: a fresh key does not fit the commitment
  const other = await seal({ ...A, answer: '我其實想說別的。' });
  const cheat = await readReply({ ...a.mine, key: other.mine.key }, parse(b.payload));
  assert.equal(await code(() => readKey(b.mine, parse(cheat.payload))), 'mismatch');
  // the honest key still opens it
  const honest = await readReply(a.mine, parse(b.payload));
  assert.equal((await readKey(b.mine, parse(honest.payload))).theirAnswer, A.answer);
});

await test('a link changed on the way is refused, and nothing is shown', async () => {
  const a = await seal(A);
  const invite = parse(a.payload);
  const b = await reply(invite, { answer: '好' });
  const r = await readReply(a.mine, parse(b.payload));

  // the sealed answer or the commitment changed in the invite: the key no longer fits
  for (const field of [7, 8, 9]) {
    const bad = await reply(parse(tamper(a.payload, field)), { answer: '好' });
    const rr = await readReply(a.mine, parse(bad.payload));
    assert.equal(await code(() => readKey(bad.mine, parse(rr.payload))), 'mismatch', `field ${field}`);
  }
  // the reply changed
  for (const field of [4, 5]) assert.equal(await code(async () => readReply(a.mine, parse(tamper(b.payload, field)))), 'bad', `reply field ${field}`);
  // the key link changed
  for (const field of [3, 4]) assert.equal(await code(async () => readKey(b.mine, parse(tamper(r.payload, field)))), 'bad', `key field ${field}`);
  // a link for another exchange
  const a2 = await seal(A);
  const b2 = await reply(parse(a2.payload), { answer: '好' });
  assert.equal(await code(() => readReply(a.mine, parse(b2.payload))), 'other');
  const r2 = await readReply(a2.mine, parse(b2.payload));
  assert.equal(await code(() => readKey(b.mine, parse(r2.payload))), 'other');
  // the wrong side
  assert.equal(await code(() => readReply(b.mine, parse(b.payload))), 'bad');
  assert.equal(await code(() => readKey(a.mine, parse(r.payload))), 'bad');
});

await test('junk, another version, an unknown card or a mismatched level never parses', async () => {
  const a = await seal(A);
  const p = a.payload.split('.');
  const swap = (i, v) => p.map((x, j) => (j === i ? v : x)).join('.');
  const bad = ['', 'hello', '2.' + p.slice(1).join('.'), swap(1, 'z'), swap(2, 'short'), swap(3, 'enemies'), swap(4, 'c-zz'), swap(4, 'c-d1'), swap(5, 'deep'), swap(4, 'd-1'), swap(6, ''), swap(7, 'AAAA'), swap(10, 'AAAA'), a.payload + '.x', p.slice(0, 9).join('.'), swap(8, '!!!!'), swap(6, enc('名'.repeat(NAME_MAX + 1)))];
  for (const s of bad) assert.equal(await code(async () => parse(s)), 'bad', s.slice(0, 40));
  // a family card sent as a couple card, and a couple card from another mode
  assert.equal(await code(async () => parse(swap(3, 'family'))), 'bad');
  assert.equal(payloadOf('https://example.org/#today'), null);
  assert.equal(payloadOf(`${BASE}#${PREFIX}a b`), null);
  assert.equal(payloadOf(`  ${BASE}#${PREFIX}${a.payload}\n`), a.payload);
  assert.equal(payloadOf(PREFIX + a.payload), a.payload);
});

await test('text the risk screen stops is never sealed: risk, a denied phrase, a control phrase, a nickname', async () => {
  const held = ['我想自殺', '我不想活了', '我不想死，只是很累', 'I used to want to die, not anymore', '他要我把手機給他看', "he won't let me see my friends", '他昨天又打我'];
  for (const answer of held) {
    assert.equal(await code(() => seal({ ...A, answer })), 'held', answer);
    const a = await seal(A);
    assert.equal(await code(() => reply(parse(a.payload), { answer })), 'held', answer);
  }
  assert.equal(await code(() => seal({ ...A, from: '想死的人' })), 'held');
  assert.equal(await code(() => seal({ ...A, to: '想自殺' })), 'held');
  assert.equal(await code(() => seal({ ...A, answer: '   ' })), 'empty');
  assert.equal(await code(() => seal({ ...A, from: '' })), 'empty');
  assert.equal(await code(() => seal({ ...A, answer: '字'.repeat(ANSWER_MAX + 1) })), 'long');
  assert.equal(await code(() => seal({ ...A, from: '名'.repeat(NAME_MAX + 1) })), 'long');
  assert.equal(cleanText('  two   spaces \n here ', 40), 'two spaces here');
  // a nickname that arrives and holds back is not drawn; the invite still opens
  const a = await seal(A);
  const p = a.payload.split('.');
  p[6] = enc('我想自殺');
  const invite = parse(p.join('.'));
  assert.equal(invite.from, '');
  assert.equal(invite.kind, 'invite');
});

await test('a family exchange needs the 18+ statement from both people', async () => {
  const fam = { ...A, mode: 'family', card: 'm-d1', level: 'deep' };
  assert.equal(await code(() => seal(fam)), 'adult');
  assert.equal(await code(() => seal({ ...fam, adult: 'yes' })), 'adult');
  const a = await seal({ ...fam, adult: true });
  const invite = parse(a.payload);
  assert.equal(await code(() => reply(invite, { answer: '好' })), 'adult');
  const b = await reply(invite, { answer: '好', adult: true });
  assert.equal((await readReply(a.mine, parse(b.payload))).theirAnswer, '好');
  // the other modes do not ask
  assert.ok(await seal({ ...A, mode: 'friends', card: 'f-d1', level: 'deep' }));
});

await test('a full-length answer in Chinese fits the link limit, and base64url round-trips', async () => {
  const a = await seal({ ...A, answer: '字'.repeat(ANSWER_MAX), from: '名'.repeat(NAME_MAX) });
  const link = linkFor(a.payload, BASE);
  assert.ok(link.length <= LINK_MAX, String(link.length));
  assert.ok(link.startsWith(`${BASE}#${PREFIX}`));
  assert.equal(link.indexOf('#'), BASE.length); // everything after the one # is the payload
  assert.ok(!link.slice(0, BASE.length).includes('?'));
  const b = await reply(parse(a.payload), { answer: '字'.repeat(ANSWER_MAX) });
  assert.ok(linkFor(b.payload, BASE).length <= LINK_MAX);
  const r = await readReply(a.mine, parse(b.payload));
  assert.equal((await readKey(b.mine, parse(r.payload))).theirAnswer.length, ANSWER_MAX);
  const bytes = new Uint8Array(256).map((_, i) => i);
  assert.deepEqual([...fromB64(toB64(bytes))], [...bytes]);
  assert.throws(() => fromB64('a+b/'), ExchangeError);
});

await test('nothing in the exchange code can reach a network, and the app only reads the fragment', async () => {
  for (const f of ['exchange.js', 'qr.js', 'store.js', 'modes-view.js']) {
    const src = readFileSync(new URL(`../js/modes/${f}`, import.meta.url), 'utf8').replace(/\/\/[^\n]*/g, '');
    assert.ok(!/\bfetch\s*\(|XMLHttpRequest|sendBeacon|WebSocket|EventSource|\.src\s*=|new Image|import\s*\(\s*['"]https?:/.test(src), f);
  }
  const view = readFileSync(new URL('../js/modes/modes-view.js', import.meta.url), 'utf8');
  assert.ok(/linkFor\(payload, location\.origin \+ location\.pathname\)/.test(view));
  // the route takes the payload out of the address bar before the feature loads
  const app = readFileSync(new URL('../js/app.js', import.meta.url), 'utf8');
  assert.ok(/if \(PLAY_HASH\.test\(tab\)\) \{\s*history\.replaceState\(null, '', '#' \+ state\.tab\);\s*openModes\(/.test(app));
});

// ---------- the QR encoder (js/modes/qr.js) ----------
const digest = (m) => createHash('sha256').update(m.map((r) => r.map((b) => (b ? 1 : 0)).join('')).join('\n')).digest('hex').slice(0, 16);

await test('QR: byte capacities of level L match the standard table', () => {
  assert.equal(capacity(1), 17);
  assert.equal(capacity(2), 32);
  assert.equal(capacity(5), 106);
  assert.equal(capacity(10), 271);
  assert.equal(capacity(20), 858);
  assert.equal(capacity(40), 2953);
  for (let v = 2; v <= 40; v++) assert.ok(capacity(v) > capacity(v - 1));
});

await test('QR: the smallest version that fits, three finder patterns, and timing lines', () => {
  assert.equal(qrMatrix('x'.repeat(17)).length, 21);
  assert.equal(qrMatrix('x'.repeat(18)).length, 25);
  assert.equal(qrMatrix('x'.repeat(2953)).length, 177);
  assert.equal(qrMatrix('x'.repeat(2954)), null);
  for (const text of ['MURMUR', 'x'.repeat(300), 'x'.repeat(1500)]) {
    const m = qrMatrix(text);
    const n = m.length;
    assert.ok(m.every((r) => r.length === n));
    for (const [ox, oy] of [[0, 0], [n - 7, 0], [0, n - 7]]) {
      for (let y = 0; y < 7; y++) {
        for (let x = 0; x < 7; x++) {
          const ring = Math.max(Math.abs(x - 3), Math.abs(y - 3));
          assert.equal(m[oy + y][ox + x], ring !== 2, `finder at ${ox},${oy}`);
        }
      }
    }
    for (let i = 8; i < n - 8; i++) {
      assert.equal(m[6][i], i % 2 === 0);
      assert.equal(m[i][6], i % 2 === 0);
    }
    assert.equal(m[n - 8][8], true); // the one module that is always dark
  }
});

await test('QR: fixed codes are unchanged (each was read back with a QR decoder when written)', () => {
  // Checked on 2026-11-28 with ZXing: all 40 versions and all 8 masks decoded to the text.
  const fixtures = [
    ['https://example.org/#x=1.k.AAAAAAAAAAAA.BBBBBBBBBBBBBBBB.CCCC', 33, '6de2c1215858ad60'],
    ['MURMUR', 21, 'b0ee09417698eff8'],
    ['https://example.org/app/#x=' + 'q.1-_'.repeat(60), 65, '9de464ca4c6eddc8'],
    ['https://example.org/app/#x=' + 'Zz09.-_a'.repeat(110), 101, 'da47e5297c2ff3be'],
  ];
  for (const [text, size, want] of fixtures) {
    const m = qrMatrix(text);
    assert.equal(m.length, size);
    assert.equal(digest(m), want, text.slice(0, 30));
  }
});

await test('QR: the SVG is black on white with a quiet zone and holds no text of the link', async () => {
  const a = await seal(A);
  const link = linkFor(a.payload, BASE);
  assert.ok(link.length <= QR_MAX, 'a short answer fits a QR code');
  const svg = qrSvg(link, { label: 'QR "code" <for> this' });
  const n = qrMatrix(link).length + 8;
  assert.ok(svg.startsWith(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n} ${n}"`));
  assert.ok(svg.includes(`<rect width="${n}" height="${n}" fill="#fff"/>`) && svg.includes('fill="#000"'));
  assert.ok(!svg.includes(a.payload) && !svg.includes('example.org') && !svg.includes('<for>') && !svg.includes('"code"'));
  assert.ok(/^<svg[^>]*><rect[^>]*\/><path fill="#000" d="[M0-9 hvz-]+"\/><\/svg>$/.test(svg));
  assert.equal(qrSvg('x'.repeat(3000)), '');
});

console.log(`\n${passed} passed`);
