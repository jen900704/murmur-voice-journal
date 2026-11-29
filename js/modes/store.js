// 一起玩: what a sealed exchange keeps on this device, in its own IndexedDB database
// ("murmur-modes"), apart from the journal. Same-phone play never touches this file.
//   exchanges    one record per exchange: my answer, the other person's answer once it can
//                be read (marked theirs: true, another person's words), the card, the
//                nickname, and the keys that exchange needs
//   exclusions   "not with this person": a card left out for one nickname, for good. Nothing
//                tells the other person.
// Nothing here is sent anywhere. Another person's answers are not read by the language
// mirror, search, model calls, postcards or the donation export: no other module opens
// this database except "delete everything" in About.

const DB = 'murmur-modes';
const STORES = ['exchanges', 'exclusions'];

function open() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') return reject(new Error('no-idb'));
    const timer = setTimeout(() => reject(new Error('timeout')), 4000);
    const req = indexedDB.open(DB, 1);
    req.onupgradeneeded = () => {
      for (const s of STORES) if (!req.result.objectStoreNames.contains(s)) req.result.createObjectStore(s, { keyPath: 'id' });
    };
    req.onsuccess = () => {
      clearTimeout(timer);
      resolve(req.result);
    };
    req.onerror = () => {
      clearTimeout(timer);
      reject(req.error);
    };
    req.onblocked = () => {
      clearTimeout(timer);
      reject(new Error('blocked'));
    };
  });
}

async function run(stores, mode, fn) {
  const db = await open();
  try {
    return await new Promise((resolve, reject) => {
      const t = db.transaction(stores, mode);
      let result;
      const req = fn(...[].concat(stores).map((s) => t.objectStore(s)));
      if (req) req.onsuccess = () => (result = req.result);
      t.oncomplete = () => resolve(result);
      t.onerror = () => reject(t.error);
      t.onabort = () => reject(t.error);
    });
  } finally {
    db.close();
  }
}

const sameLabel = (a, b) => String(a || '').trim().toLowerCase() === String(b || '').trim().toLowerCase();
const exclusionId = (label, cardId) => `${String(label || '').trim().toLowerCase()}\n${cardId}`;

export const saveExchange = (record) => run('exchanges', 'readwrite', (s) => s.put(record));
export const getExchange = (id) => run('exchanges', 'readonly', (s) => s.get(id));
export const deleteExchange = (id) => run('exchanges', 'readwrite', (s) => s.delete(id));
export async function listExchanges() {
  const all = (await run('exchanges', 'readonly', (s) => s.getAll())) || [];
  return all.filter((r) => r && typeof r.id === 'string').sort((a, b) => b.createdAt - a.createdAt);
}

// Not with this person: this card is not drawn again for this nickname.
export const exclude = (label, cardId) => run('exclusions', 'readwrite', (s) => s.put({ id: exclusionId(label, cardId), label: String(label || '').trim(), card: cardId }));
export async function excludedFor(label) {
  const all = (await run('exclusions', 'readonly', (s) => s.getAll())) || [];
  return new Set(all.filter((r) => r && sameLabel(r.label, label)).map((r) => r.card));
}

// Leaving is silent: everything kept for one nickname is deleted on this phone and nothing
// is sent. With answers: false the answers already exchanged stay and only the keys of
// exchanges still under way, and the exclusions, go.
export async function unpair(label, { answers = true } = {}) {
  return run(['exchanges', 'exclusions'], 'readwrite', (ex, xs) => {
    ex.openCursor().onsuccess = (e) => {
      const c = e.target.result;
      if (!c) return;
      if (sameLabel(c.value.label, label)) {
        if (answers || c.value.state === 'sent' || c.value.state === 'answered') c.delete();
        else c.update({ ...c.value, priv: null, key: null });
      }
      c.continue();
    };
    xs.openCursor().onsuccess = (e) => {
      const c = e.target.result;
      if (!c) return;
      if (sameLabel(c.value.label, label)) c.delete();
      c.continue();
    };
  });
}

// For the app's "delete everything" action.
export function clearModesData() {
  return run(['exchanges', 'exclusions'], 'readwrite', (ex, xs) => {
    ex.clear();
    xs.clear();
  });
}
