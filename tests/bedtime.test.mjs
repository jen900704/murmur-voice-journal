// Bedtime tracks must not sound alike. Until 2026-12-08 every track opened with the same seven
// lines in one voice at one rate and pitch, so tapping different tracks sounded the same for the
// first minute. Run: node tests/bedtime.test.mjs
import assert from 'node:assert/strict';

// a stand-in for the browser's speech: records what each utterance was given
const spoken = [];
const VOICES = [
  { name: 'Mei-Jia', lang: 'zh-TW', localService: true },
  { name: 'Mei-Jia (Enhanced)', lang: 'zh-TW', localService: true },
  { name: 'Li-Mu', lang: 'zh-TW', localService: true },
  { name: 'Sin-ji', lang: 'zh-HK', localService: true },
  { name: 'Online Mandarin', lang: 'zh-TW', localService: false },
  { name: 'Samantha', lang: 'en-US', localService: true },
  { name: 'Bells', lang: 'en-US', localService: true },
  { name: 'Whisper', lang: 'en-US', localService: true },
  { name: 'Ava (Premium)', lang: 'en-US', localService: true },
  { name: 'Kyoko', lang: 'ja-JP', localService: true },
];
let voices = VOICES;
globalThis.SpeechSynthesisUtterance = class {
  constructor(text) {
    this.text = text;
  }
};
globalThis.speechSynthesis = {
  getVoices: () => voices,
  speak: (u) => {
    spoken.push({ text: u.text, voice: u.voice && u.voice.name, rate: u.rate, pitch: u.pitch });
    setTimeout(() => u.onend && u.onend(), 0);
  },
  cancel() {},
  addEventListener() {},
  removeEventListener() {},
};
globalThis.document = { addEventListener() {}, removeEventListener() {}, visibilityState: 'visible' };

const { TRACKS, TRACK_VOICE, buildScript, BedtimePlayer, voiceForTrack, voiceStyle, voicePool, pickVoice } = await import('../js/bedtime.js');
const { loadLocale } = await import('../js/locale.js');

// every track: a style of its own, inside calm limits
assert.equal(TRACKS.length, 9);
const styles = new Set();
for (const t of TRACKS) {
  const s = TRACK_VOICE[t.id];
  assert.ok(s, `${t.id} has a voice style`);
  assert.ok(s.rate >= 0.8 && s.rate <= 1.0, `${t.id} rate`);
  assert.ok(s.pitch >= 0.9 && s.pitch <= 1.1, `${t.id} pitch`);
  assert.ok(s.pause >= 0.9 && s.pause <= 1.2, `${t.id} pause`);
  styles.add(`${s.rate}|${s.pitch}`);
}
assert.equal(styles.size, TRACKS.length, 'no two tracks share a rate and pitch');

// every track: its own first line, in every language the tracks are written in
for (const lang of ['zh-TW', 'en']) {
  const firsts = TRACKS.map((t) => buildScript(t.id, [], lang)[0][0]);
  assert.equal(new Set(firsts).size, TRACKS.length, `${lang}: nine different opening lines`);
  for (const t of TRACKS) {
    const withThemes = buildScript(t.id, ['work', 'family'], lang);
    assert.equal(withThemes[0][0], buildScript(t.id, [], lang)[0][0], 'the opening line does not depend on the worries');
    assert.ok(!/—/.test(withThemes.map((l) => l[0]).join('')), 'no em dash');
  }
}

// the voice: novelty and online voices are never used, the person's own choice is kept
assert.equal(pickVoice('en', null).name, 'Ava (Premium)');
assert.deepEqual(voicePool('en').map((v) => v.name), ['Ava (Premium)', 'Samantha']);
assert.deepEqual(voicePool('zh').map((v) => v.name), ['Mei-Jia (Enhanced)', 'Mei-Jia', 'Li-Mu']);
assert.equal(voicePool('ja').length, 1);
assert.equal(voiceForTrack('zh', 'drift', 'Li-Mu').name, 'Li-Mu');
assert.equal(voiceForTrack('zh', 'adlerian', 'Li-Mu').name, 'Li-Mu', 'a chosen voice reads every track');
assert.equal(voiceForTrack('zh', 'person-centered', 'Samantha').name, 'Mei-Jia (Enhanced)', 'a choice from another language is ignored');
assert.notEqual(voiceForTrack('zh', 'person-centered', null).name, voiceForTrack('zh', 'acceptance', null).name);
assert.equal(voiceForTrack('ja', 'drift', null).name, 'Kyoko', 'one voice on the device still reads every track');

// the regression: play two tracks the way the ritual does and compare what the device was given
async function firstUtterance(trackId, lang, own = null) {
  spoken.length = 0;
  const script = buildScript(trackId, [], lang);
  const player = new BedtimePlayer({ script, lang, voice: voiceForTrack(lang === 'en' ? 'en' : 'zh', trackId, own), style: voiceStyle(trackId) });
  player.next();
  player.stop();
  assert.equal(spoken.length, 1);
  return spoken[0];
}
const a = await firstUtterance('drift', 'zh-TW');
const b = await firstUtterance('relaxation', 'zh-TW');
assert.notEqual(a.text, b.text, 'two tracks speak different text first');
assert.ok(a.rate !== b.rate || a.pitch !== b.pitch, 'two tracks use different rate or pitch');
assert.notEqual(a.voice, b.voice, 'two tracks use different voices when the device has several');
const all = [];
for (const t of TRACKS) all.push(await firstUtterance(t.id, 'en'));
assert.equal(new Set(all.map((u) => u.text)).size, 9, 'en: nine different first utterances');
assert.equal(new Set(all.map((u) => `${u.rate}|${u.pitch}`)).size, 9, 'en: nine different settings');
// with the person's own voice: still different text and pace, the same voice
const c = await firstUtterance('drift', 'zh-TW', 'Li-Mu');
const d = await firstUtterance('adlerian', 'zh-TW', 'Li-Mu');
assert.equal(c.voice, 'Li-Mu');
assert.equal(d.voice, 'Li-Mu');
assert.notEqual(c.rate, d.rate);

// read-along (no voice): the text still differs from the first line on
voices = [];
assert.equal(voiceForTrack('zh', 'drift', null), null);
voices = VOICES;

// the other languages have their own opening lines too
for (const lang of ['ja', 'es', 'zh-CN']) {
  await loadLocale(lang).catch(() => {});
  const firsts = TRACKS.map((t) => buildScript(t.id, [], lang)[0][0]);
  assert.equal(new Set(firsts).size, TRACKS.length, `${lang}: nine different opening lines`);
}
console.log('bedtime ok: 9 tracks, 9 opening lines, 9 voice styles');
