// "All your words": everything the person has already written in Murmur, gathered for the
// language mirror so that no extra writing is needed. Pure functions; the view is in
// js/language-view.js. Text that matches the risk check is held out of every count and picture.

// entries (Today's answers and notes), 換角度 sessions (the worry and the written answers) and
// bedtime notes (the worry set down, the kind thing) -> [{ text, timestamp, source, kind, topic }]
export function collectWritten({ entries = [], sessions = [], nights = [] } = {}) {
  const out = [];
  const seen = new Set();
  const put = (text, timestamp, kind, topic = null) => {
    const t = typeof text === 'string' ? text.trim() : '';
    if (!t && !topic) return;
    const key = `${new Date(timestamp).toDateString()}|${t}`;
    // the same words saved twice on one day (an answer taken into 換角度) count once
    if (t && seen.has(key)) return;
    seen.add(key);
    out.push({ text: t, timestamp, source: 'murmur', kind, topic });
  };
  // spoken words are told apart from typed ones
  for (const e of entries) if (!e.demo) put(e.note, e.createdAt, e.noteSource === 'speech' ? 'speech' : 'answer', e.topic || null);
  for (const s of sessions) {
    put(s.concern, s.createdAt, 'worry');
    for (const a of s.answers || []) if (typeof a === 'string') put(a, s.createdAt, 'lens');
    if (s.distance && s.distance.text) put(s.distance.text, s.createdAt, 'lens');
    if (s.plan && s.plan.text) put(s.plan.text, s.createdAt, 'lens');
  }
  for (const n of nights) {
    put(n.worry, n.createdAt, 'night');
    put(n.kindness, n.createdAt, 'kind');
  }
  return out.sort((a, b) => a.timestamp - b.timestamp);
}

// days: a number of days back from now, or null for everything
export function inRange(items, days, now = Date.now()) {
  if (!days) return items;
  const since = now - days * 86400000;
  return items.filter((it) => it.timestamp >= since);
}

// Counts over the items: the seven kinds of words with the words behind them, how often each
// of the nine areas came up, and how many pieces were held out by the risk check.
export function summarise(items, { findClues, checkRisk, families, max = 400 }) {
  const counts = Object.fromEntries(families.map((f) => [f, 0]));
  const words = Object.fromEntries(families.map((f) => [f, new Map()]));
  const topics = {};
  let n = 0;
  let chars = 0;
  let held = 0;
  let total = 0;
  for (const it of items.slice(-max)) {
    if (it.topic) topics[it.topic] = (topics[it.topic] || 0) + 1;
    if (!it.text) continue;
    if (checkRisk(it.text).risk) {
      held++;
      continue;
    }
    n++;
    chars += it.text.length;
    const c = findClues(it.text);
    total += c.total;
    for (const f of families) {
      counts[f] += c.counts[f];
      for (const [w, k] of c.words[f]) words[f].set(w, (words[f].get(w) || 0) + k);
    }
  }
  return { n, chars, held, total, counts, words, topics };
}

// the pieces the full analysis may read: with text, and clear of the risk check
export function analysable(items, checkRisk) {
  return items.filter((it) => it.text && !checkRisk(it.text).risk).map((it) => ({ text: it.text, timestamp: it.timestamp, source: 'Murmur' }));
}
