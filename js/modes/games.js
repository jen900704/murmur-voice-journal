// 一起玩 on one phone (table mode): the pass-the-phone flow and the games, as plain state.
// Pure, no DOM and no storage: nothing here is typed, saved or sent. Nothing is scored:
// a session keeps no points, no streak and no record of who passed. tests/decks.test.mjs
// reads the shape of the state to hold that.
import { PAIRS, cardsFor, sessionLevel, gentler } from './decks.js';

// cards        take turns answering a card aloud
// truth        真心話小冒險: a question or a small dare, the person's choice
// guess        one person guesses how the other would answer, then the other says
// same         same or different: two options, both pick, shown together
// thanks       each person names one thing the other did
// ladder       三步靠近: twelve cards in three sets of four, taking turns
export const GAMES = ['cards', 'truth', 'guess', 'same', 'thanks', 'ladder'];
export const LADDER_SETS = 3;
export const LADDER_PER_SET = 4;

// A whole number from 0 to n - 1 from the browser's own random source, without modulo bias.
export function randomInt(n) {
  if (n <= 1) return 0;
  const limit = Math.floor(0x100000000 / n) * n;
  const buf = new Uint32Array(1);
  for (;;) {
    crypto.getRandomValues(buf);
    if (buf[0] < limit) return buf[0] % n;
  }
}

export function shuffle(list, rand = randomInt) {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = rand(i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Twelve cards: four light, four from the middle level, four from the session's level. With
// a light session all twelve are light; the sets still mark where to pause.
export function ladderCards({ mode, level, table = true, kids = false, warm = false, rand = randomInt } = {}) {
  const top = sessionLevel({ mode, a: level, table, kids });
  const levels = ['light', gentler('closer', top), top];
  const used = new Set();
  const out = [];
  for (const lv of levels) {
    const pool = shuffle(cardsFor({ mode, level: lv, exact: true, table, kids, warm, excluded: used }).filter((c) => c.mode === mode), rand);
    const set = pool.slice(0, LADDER_PER_SET);
    for (const c of set) used.add(c.id);
    out.push(...set);
  }
  return out;
}

// One same-phone session. `a` and `b` are the two levels chosen before starting; the session
// plays at the gentler one and keeps neither.
export function createTable({ mode, game = 'cards', a = 'light', b, kids = false, warm = false, rand = randomInt } = {}) {
  const level = sessionLevel({ mode, a, b, table: true, kids });
  const base = { mode, table: true, kids, warm };
  const piles = new Map();
  const st = { mode, game, level, kids, step: 'turn', card: null, pair: null, kind: null, picks: null, same: null, pos: 0, total: 0, set: 0 };
  const ladder = game === 'ladder' ? ladderCards({ mode, level, kids, warm, rand }) : null;
  if (ladder) st.total = ladder.length;

  // a shuffled pile per kind; when it runs out it is shuffled again
  function drawFrom(key, make, avoid) {
    let pile = piles.get(key);
    if (!pile || !pile.length) {
      pile = shuffle(make(), rand);
      // the card just seen does not come straight back when there is any other
      if (avoid && pile.length > 1 && pile[pile.length - 1].id === avoid) pile.unshift(pile.pop());
      piles.set(key, pile);
    }
    return pile.pop() || null;
  }
  const drawCard = (kind) => drawFrom(kind, () => cardsFor({ ...base, level: kind === 'ask' ? level : 'light', kind }), st.card && st.card.id);
  const drawPair = () => drawFrom('pair', () => PAIRS, st.pair && st.pair.id);
  const kindOf = () => (game === 'guess' ? 'guess' : game === 'thanks' ? 'thanks' : 'ask');

  function toTurn() {
    Object.assign(st, { step: 'turn', card: null, pair: null, kind: null, picks: null, same: null });
  }

  const api = {
    state: () => ({ ...st, picks: st.picks ? st.picks.slice() : null }),
    // the next person has the phone
    take() {
      if (st.step === 'pass') {
        st.step = 'pickB';
        return api.state();
      }
      if (st.step !== 'turn') return api.state();
      if (game === 'truth') st.step = 'choose';
      else if (game === 'same') {
        st.pair = drawPair();
        st.picks = [];
        st.step = 'pickA';
      } else if (game === 'ladder') {
        st.card = ladder[st.pos];
        st.set = Math.floor(st.pos / LADDER_PER_SET) + 1;
        st.kind = 'ask';
        st.step = st.card ? 'card' : 'end';
      } else {
        st.kind = kindOf();
        st.card = drawCard(st.kind);
        st.step = game === 'guess' ? 'guess' : 'card';
      }
      return api.state();
    },
    // truth or small dare: 'ask' or 'dare'; same or different: 0 or 1
    choose(what) {
      if (st.step === 'choose' && (what === 'ask' || what === 'dare')) {
        st.kind = what;
        st.card = drawCard(what);
        st.step = 'card';
      } else if (st.step === 'pickA' && (what === 0 || what === 1)) {
        st.picks = [what];
        st.step = 'pass';
      } else if (st.step === 'pickB' && (what === 0 || what === 1)) {
        st.picks = [st.picks[0], what];
        st.same = st.picks[0] === what;
        st.step = 'reveal';
      }
      return api.state();
    },
    // guess my answer: the guess was said aloud, now the person it was about answers
    said() {
      if (st.step === 'guess') st.step = 'answer';
      return api.state();
    },
    // another card, no reason asked. Looks the same whoever asks and is not counted.
    swap() {
      if (st.step === 'card' || st.step === 'guess' || st.step === 'answer') {
        if (game === 'ladder') {
          const inUse = new Set(ladder.map((c) => c.id));
          const other = shuffle(cardsFor({ ...base, level: st.card.level, exact: true, excluded: inUse }).filter((c) => c.mode === mode), rand)[0];
          if (other) ladder[st.pos] = st.card = other;
        } else {
          st.card = drawCard(st.kind);
          if (game === 'guess') st.step = 'guess';
        }
      } else if (st.step === 'pickA') {
        st.pair = drawPair();
      }
      return api.state();
    },
    // answered aloud, or not now: both simply move on, and neither is recorded
    done() {
      if (st.step === 'end') return api.state();
      if (game === 'ladder' && st.step === 'card') {
        st.pos += 1;
        if (st.pos >= ladder.length) {
          Object.assign(st, { step: 'end', card: null });
          return api.state();
        }
      }
      toTurn();
      return api.state();
    },
    notNow() {
      return api.done();
    },
  };
  return api;
}
