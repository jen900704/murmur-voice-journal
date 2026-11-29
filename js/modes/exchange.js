// 一起玩, sealed exchange for two people with no server (docs/design-modes.md, section 1 and
// "Decisions (2026-11-29)", point 1). Pure functions over WebCrypto, which works offline;
// tests/exchange.test.mjs runs the whole round trip in Node.
//
// Three messages, each a link whose payload sits only in the URL fragment (after #), which a
// browser never sends to the host:
//   1  invite  A -> B   the card, A's nickname, and A's answer sealed with a one-time key
//                       (AES-GCM), plus a commitment: SHA-256 of key, iv and sealed answer.
//                       The key stays on A's phone, so B cannot read the answer yet, and
//                       because of the commitment A cannot swap it for another answer later.
//   2  reply   B -> A   B's answer, encrypted to the public key in the invite (ECDH P-256),
//                       so the app that carries the link sees only scrambled text.
//   3  key     A -> B   the one-time key, encrypted the same way. B checks it against the
//                       commitment, opens A's answer, and both are shown side by side.
// The limit, said plainly on the screen: A reads B's answer at step 2 and could then never
// send the key. B's side then keeps saying 還沒打開. This works on trust between two people
// who know each other.
//
// Every answer and nickname goes through holdsBack before it is sealed: text the risk screen
// stops is never put in a link. What arrives is treated as untrusted: fields are checked,
// the card text always comes from this app's own deck, and callers run the risk screen on
// an incoming answer before drawing it.
import { holdsBack } from '../safety.js';
import { MODES, LEVELS, cardById } from './decks.js';

export const VERSION = '1';
export const ANSWER_MAX = 280;
export const NAME_MAX = 20;
// the longest link the format can produce for a full-length answer; the unit test holds it
export const LINK_MAX = 1700;
// longer than this, a QR code gets too dense to scan from a phone screen
export const QR_MAX = 700;
export const PREFIX = 'x=';

const te = new TextEncoder();
const td = new TextDecoder('utf-8', { fatal: true });
const subtle = () => globalThis.crypto.subtle;

export function toB64(bytes) {
  const u = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  let s = '';
  for (let i = 0; i < u.length; i++) s += String.fromCharCode(u[i]);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
export function fromB64(text) {
  if (typeof text !== 'string' || !/^[A-Za-z0-9_-]*$/.test(text)) throw new ExchangeError('bad');
  const s = atob(text.replace(/-/g, '+').replace(/_/g, '/'));
  const u = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i);
  return u;
}

// code: 'held' (the risk screen stopped the text), 'empty', 'long', 'bad' (not a link this
// app made, or changed on the way), 'mismatch' (the key does not fit what was committed),
// 'other' (a link for a different exchange)
export class ExchangeError extends Error {
  constructor(code) {
    super(code);
    this.code = code;
  }
}

const random = (n) => globalThis.crypto.getRandomValues(new Uint8Array(n));
const concat = (...parts) => {
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let at = 0;
  for (const p of parts) {
    out.set(p, at);
    at += p.length;
  }
  return out;
};
const sha = async (bytes) => new Uint8Array(await subtle().digest('SHA-256', bytes));
const aesKey = (raw) => subtle().importKey('raw', raw, 'AES-GCM', false, ['encrypt', 'decrypt']);
const gcm = (iv, aad) => ({ name: 'AES-GCM', iv, additionalData: te.encode(aad) });

async function newPair() {
  const pair = await subtle().generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveKey']);
  return { priv: await subtle().exportKey('jwk', pair.privateKey), pub: new Uint8Array(await subtle().exportKey('raw', pair.publicKey)) };
}
async function shared(privJwk, pubRaw) {
  try {
    const priv = await subtle().importKey('jwk', privJwk, { name: 'ECDH', namedCurve: 'P-256' }, false, ['deriveKey']);
    const pub = await subtle().importKey('raw', pubRaw, { name: 'ECDH', namedCurve: 'P-256' }, false, []);
    return await subtle().deriveKey({ name: 'ECDH', public: pub }, priv, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
  } catch (_) {
    throw new ExchangeError('bad');
  }
}

// Trimmed, single-spaced, and held back when the risk screen stops it.
export function cleanText(text, max) {
  const s = String(text || '').replace(/\s+/g, ' ').trim();
  if (!s) throw new ExchangeError('empty');
  if ([...s].length > max) throw new ExchangeError('long');
  if (holdsBack(s)) throw new ExchangeError('held');
  return s;
}

function checkCard(mode, cardId, level) {
  const card = cardById(cardId);
  if (!MODES.includes(mode) || !LEVELS.includes(level) || !card || card.kind !== 'ask' || card.level !== level || (card.mode !== mode && card.mode !== 'any')) throw new ExchangeError('bad');
  return card;
}

export const linkFor = (payload, base = '') => `${base}#${PREFIX}${payload}`;
// The payload of a link or of a bare fragment, or null when it is not an exchange link.
export function payloadOf(text) {
  const s = String(text || '').trim();
  const at = s.indexOf('#' + PREFIX);
  const body = at >= 0 ? s.slice(at + 1 + PREFIX.length) : s.startsWith(PREFIX) ? s.slice(PREFIX.length) : null;
  return body && /^[A-Za-z0-9_.-]+$/.test(body) ? body : null;
}

// ---------- 1. A seals an answer ----------
// Returns { payload, mine }: the invite to send, and what stays on A's phone.
export async function seal({ mode, card, level, from, to = '', answer, adult = false, now = Date.now() }) {
  checkCard(mode, card, level);
  // a family exchange is for adults: both people state it themselves
  if (mode === 'family' && adult !== true) throw new ExchangeError('adult');
  const text = cleanText(answer, ANSWER_MAX);
  const name = cleanText(from, NAME_MAX);
  const label = to ? cleanText(to, NAME_MAX) : '';
  const id = toB64(random(9));
  const key = random(32);
  const iv = random(12);
  const ct = new Uint8Array(await subtle().encrypt(gcm(iv, id), await aesKey(key), te.encode(text)));
  const commit = await sha(concat(key, iv, ct));
  const pair = await newPair();
  const payload = [VERSION, 'q', id, mode, card, level, toB64(te.encode(name)), toB64(iv), toB64(ct), toB64(commit), toB64(pair.pub)].join('.');
  const mine = { id, role: 'a', state: 'sent', mode, card, level, label, from: name, myAnswer: text, key: toB64(key), iv: toB64(iv), ct: toB64(ct), commit: toB64(commit), priv: pair.priv, theirAnswer: null, createdAt: now };
  return { payload, mine };
}

// ---------- reading any payload ----------
// { kind: 'invite' | 'reply' | 'key', id, ... } with every field checked, or ExchangeError('bad').
export function parse(payload) {
  const p = String(payload || '').split('.');
  if (p[0] !== VERSION) throw new ExchangeError('bad');
  const id = p[2];
  if (!id || !/^[A-Za-z0-9_-]{12}$/.test(id)) throw new ExchangeError('bad');
  const sized = (text, min, max = min) => {
    const u = fromB64(text);
    if (u.length < min || u.length > max) throw new ExchangeError('bad');
    return u;
  };
  if (p[1] === 'q' && p.length === 11) {
    const card = checkCard(p[3], p[4], p[5]);
    let from = '';
    try {
      from = td.decode(sized(p[6], 1, NAME_MAX * 4)).replace(/\s+/g, ' ').trim();
    } catch (_) {
      throw new ExchangeError('bad');
    }
    if (!from || [...from].length > NAME_MAX) throw new ExchangeError('bad');
    // a nickname the risk screen stops is not drawn; the invite itself still opens
    const shown = holdsBack(from) ? '' : from;
    return { kind: 'invite', id, mode: p[3], card: card.id, level: p[5], from: shown, iv: p[7], ct: p[8], commit: p[9], pub: p[10], ok: !!(sized(p[7], 12) && sized(p[8], 17, ANSWER_MAX * 4 + 16) && sized(p[9], 32) && sized(p[10], 65)) };
  }
  if (p[1] === 'r' && p.length === 6) {
    sized(p[3], 65);
    sized(p[4], 12);
    sized(p[5], 17, ANSWER_MAX * 4 + 16);
    return { kind: 'reply', id, pub: p[3], iv: p[4], ct: p[5] };
  }
  if (p[1] === 'k' && p.length === 5) {
    sized(p[3], 12);
    sized(p[4], 48);
    return { kind: 'key', id, iv: p[3], ct: p[4] };
  }
  throw new ExchangeError('bad');
}

// ---------- 2. B answers ----------
// Returns { payload, mine }: the reply to send back, and what stays on B's phone. A's sealed
// answer is kept as it came; it cannot be opened until the key arrives.
export async function reply(invite, { answer, adult = false, now = Date.now() }) {
  if (!invite || invite.kind !== 'invite') throw new ExchangeError('bad');
  if (invite.mode === 'family' && adult !== true) throw new ExchangeError('adult');
  const text = cleanText(answer, ANSWER_MAX);
  const pair = await newPair();
  const key = await shared(pair.priv, fromB64(invite.pub));
  const iv = random(12);
  const ct = new Uint8Array(await subtle().encrypt(gcm(iv, invite.id + '.r'), key, te.encode(text)));
  const payload = [VERSION, 'r', invite.id, toB64(pair.pub), toB64(iv), toB64(ct)].join('.');
  const mine = { id: invite.id, role: 'b', state: 'answered', mode: invite.mode, card: invite.card, level: invite.level, label: invite.from, from: invite.from, myAnswer: text, iv: invite.iv, ct: invite.ct, commit: invite.commit, pub: invite.pub, priv: pair.priv, theirAnswer: null, createdAt: now };
  return { payload, mine };
}

// ---------- 3. A reads the reply and hands over the key ----------
// `mine` is A's record from seal. Returns { theirAnswer, payload, mine }: B's answer, the key
// link to send, and the updated record. A reply for another exchange, or one changed on the
// way, throws.
export async function readReply(mine, msg) {
  if (!mine || mine.role !== 'a' || !msg || msg.kind !== 'reply') throw new ExchangeError('bad');
  if (msg.id !== mine.id) throw new ExchangeError('other');
  const key = await shared(mine.priv, fromB64(msg.pub));
  let theirAnswer;
  try {
    theirAnswer = td.decode(await subtle().decrypt(gcm(fromB64(msg.iv), mine.id + '.r'), key, fromB64(msg.ct)));
  } catch (_) {
    throw new ExchangeError('bad');
  }
  if ([...theirAnswer].length > ANSWER_MAX) throw new ExchangeError('bad');
  const iv = random(12);
  const ct = new Uint8Array(await subtle().encrypt(gcm(iv, mine.id + '.k'), key, fromB64(mine.key)));
  const payload = [VERSION, 'k', mine.id, toB64(iv), toB64(ct)].join('.');
  return { theirAnswer, payload, mine: { ...mine, state: 'replied', theirAnswer, theirs: true } };
}

// ---------- B opens A's answer with the key ----------
// `mine` is B's record from reply. The key must fit the commitment that came with the
// question: if A's phone sent a key for a different answer, this throws 'mismatch' and
// nothing is shown.
export async function readKey(mine, msg) {
  if (!mine || mine.role !== 'b' || !msg || msg.kind !== 'key') throw new ExchangeError('bad');
  if (msg.id !== mine.id) throw new ExchangeError('other');
  const wrap = await shared(mine.priv, fromB64(mine.pub));
  let key;
  try {
    key = new Uint8Array(await subtle().decrypt(gcm(fromB64(msg.iv), mine.id + '.k'), wrap, fromB64(msg.ct)));
  } catch (_) {
    throw new ExchangeError('bad');
  }
  const iv = fromB64(mine.iv);
  const ct = fromB64(mine.ct);
  if (toB64(await sha(concat(key, iv, ct))) !== mine.commit) throw new ExchangeError('mismatch');
  let theirAnswer;
  try {
    theirAnswer = td.decode(await subtle().decrypt(gcm(iv, mine.id), await aesKey(key), ct));
  } catch (_) {
    throw new ExchangeError('mismatch');
  }
  return { theirAnswer, mine: { ...mine, state: 'open', theirAnswer, theirs: true } };
}
