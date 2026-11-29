// IndexedDB storage. Everything stays in this browser on this device.
const DB_NAME = 'murmur';
const DB_VERSION = 4;
// The same number travels in a backup file as schemaVersion (exportJson in js/app.js).
export const SCHEMA_VERSION = DB_VERSION;

// Schema changes, one step per version. MIGRATIONS[n] takes the database from version n - 1
// to n; a device that is several versions behind runs each step in turn, inside the one
// upgrade transaction. To change the schema: raise DB_VERSION by one and add one entry here.
// A step is never edited after release. Which store arrived with which of the first three
// versions was not recorded, so step 3 makes sure all five of that time exist.
export const MIGRATIONS = {
  3: (db) => {
    if (!db.objectStoreNames.contains('entries')) {
      const s = db.createObjectStore('entries', { keyPath: 'id' });
      s.createIndex('createdAt', 'createdAt');
    }
    if (!db.objectStoreNames.contains('audio')) db.createObjectStore('audio');
    if (!db.objectStoreNames.contains('settings')) db.createObjectStore('settings');
    if (!db.objectStoreNames.contains('lensSessions')) db.createObjectStore('lensSessions', { keyPath: 'id' });
    if (!db.objectStoreNames.contains('nights')) db.createObjectStore('nights', { keyPath: 'id' });
  },
  // next-step paths the person finished (js/paths/) and the support map (js/support-map.js)
  4: (db) => {
    if (!db.objectStoreNames.contains('paths')) db.createObjectStore('paths', { keyPath: 'id' });
    if (!db.objectStoreNames.contains('supportMap')) db.createObjectStore('supportMap', { keyPath: 'id' });
  },
};
export function migrate(db, from, to = DB_VERSION) {
  // versions 1 and 2 have no step of their own: a device on either starts at step 3
  for (let v = from < 3 ? 3 : from + 1; v <= to; v++) if (MIGRATIONS[v]) MIGRATIONS[v](db);
}

// Some browsers (seen on iOS) now and then never answer an open request. After this long the
// app goes on without storage rather than waiting on a blank page.
const OPEN_TIMEOUT_MS = 4000;
const RETRY_AFTER_MS = 30000;

let dbPromise;
let timedOutAt = 0;

function open() {
  if (dbPromise) return dbPromise;
  // right after a timeout, fail at once so each screen does not wait the full time again
  if (timedOutAt && Date.now() - timedOutAt < RETRY_AFTER_MS) return Promise.reject(new Error('timeout'));
  const attempt = new Promise((resolve, reject) => {
    let late = false;
    const timer = setTimeout(() => {
      late = true;
      timedOutAt = Date.now();
      if (dbPromise === attempt) dbPromise = null;
      reject(new Error('timeout'));
    }, OPEN_TIMEOUT_MS);
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = (e) => migrate(req.result, e.oldVersion);
    req.onsuccess = () => {
      clearTimeout(timer);
      const db = req.result;
      // let a newer version of the app (in another tab) upgrade the database
      db.onversionchange = () => {
        db.close();
        dbPromise = null;
      };
      // the browser can close the connection (storage pressure); open again next time
      db.onclose = () => {
        dbPromise = null;
      };
      if (late) {
        // the answer came after the timeout: use this connection from now on
        timedOutAt = 0;
        dbPromise = Promise.resolve(db);
      }
      resolve(db);
    };
    req.onerror = () => {
      clearTimeout(timer);
      if (dbPromise === attempt) dbPromise = null; // a failed open is retried next time, not cached
      reject(req.error);
    };
    req.onblocked = () => {
      clearTimeout(timer);
      if (dbPromise === attempt) dbPromise = null;
      reject(new Error('blocked'));
    };
  });
  dbPromise = attempt;
  return dbPromise;
}

function tx(store, mode, fn) {
  return open().then(
    (db) =>
      new Promise((resolve, reject) => {
        const t = db.transaction(store, mode);
        let result;
        // fn runs right away (a transaction closes once the current task ends);
        // if it throws, abort so nothing half-written is kept
        let out;
        try {
          out = fn(t);
        } catch (err) {
          out = Promise.reject(err);
        }
        Promise.resolve(out)
          .then(
            (r) => (result = r),
            (err) => {
              try {
                t.abort();
              } catch (_) {
                /* already finished */
              }
              reject(err);
            }
          );
        t.oncomplete = () => resolve(result);
        t.onerror = () => reject(t.error);
        t.onabort = () => reject(t.error);
      })
  );
}

function req2p(req) {
  return new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

// Audio is stored as an ArrayBuffer plus its type, which Safari handles more reliably
// than Blobs in IndexedDB.
export async function saveEntry(entry, audioBlob) {
  const audio = audioBlob ? { type: audioBlob.type, buf: await audioBlob.arrayBuffer() } : null;
  await tx(['entries', 'audio'], 'readwrite', (t) => {
    t.objectStore('entries').put(entry);
    if (audio) t.objectStore('audio').put(audio, entry.id);
  });
  return entry;
}

export async function updateEntry(entry) {
  await tx('entries', 'readwrite', (t) => t.objectStore('entries').put(entry));
}

export async function listEntries() {
  const db = await open();
  const all = await req2p(db.transaction('entries').objectStore('entries').getAll());
  return all.sort((a, b) => a.createdAt - b.createdAt);
}

export async function getAudio(id) {
  const db = await open();
  const v = await req2p(db.transaction('audio').objectStore('audio').get(id));
  if (!v) return null;
  if (v instanceof Blob) return v;
  return new Blob([v.buf], { type: v.type || 'audio/webm' });
}

export async function deleteEntry(id) {
  await tx(['entries', 'audio'], 'readwrite', (t) => {
    t.objectStore('entries').delete(id);
    t.objectStore('audio').delete(id);
  });
}

export async function deleteAudio(id) {
  await tx('audio', 'readwrite', (t) => t.objectStore('audio').delete(id));
}

export async function clearAll() {
  await tx(['entries', 'audio', 'lensSessions', 'nights', 'settings', 'paths', 'supportMap'], 'readwrite', (t) => {
    t.objectStore('entries').clear();
    t.objectStore('paths').clear();
    t.objectStore('supportMap').clear();
    t.objectStore('audio').clear();
    t.objectStore('lensSessions').clear();
    t.objectStore('nights').clear();
    for (const k of ['lensStats', 'aiKey', 'aiEnabled', 'aiModel', 'nightKeep', 'lastBackup', 'welcomed', 'policyOptIn', 'policyState', 'policyLog', 'policyRiskAt', 'localSpeech', 'mapHidden', 'mapInBackup', 'mapPromptOff', 'cardsNoted']) t.objectStore('settings').delete(k);
  });
}

// Theory-lens exercises the person chose to save. Kept apart from voice entries and
// never used in voice baselines, trends, or correlations.
export async function saveLensSession(session) {
  await tx('lensSessions', 'readwrite', (t) => t.objectStore('lensSessions').put(session));
}

export async function listLensSessions() {
  const db = await open();
  const all = await req2p(db.transaction('lensSessions').objectStore('lensSessions').getAll());
  return all.sort((a, b) => a.createdAt - b.createdAt);
}

export async function deleteLensSession(id) {
  await tx('lensSessions', 'readwrite', (t) => t.objectStore('lensSessions').delete(id));
}

export async function getSetting(key, fallback) {
  const db = await open();
  const v = await req2p(db.transaction('settings').objectStore('settings').get(key));
  return v === undefined ? fallback : v;
}

export async function setSetting(key, value) {
  await tx('settings', 'readwrite', (t) => t.objectStore('settings').put(value, key));
}

export async function importEntries(entries) {
  let added = 0;
  const existing = new Set((await listEntries()).map((e) => e.id));
  await tx('entries', 'readwrite', (t) => {
    const s = t.objectStore('entries');
    for (const e of entries) {
      if (!e || typeof e.id !== 'string' || !Number.isFinite(e.createdAt) || (!e.features && !e.silent)) continue;
      if (existing.has(e.id)) continue;
      s.put(e);
      existing.add(e.id); // the same id twice in one file is one entry
      added++;
    }
  });
  return added;
}

export async function requestPersistence() {
  try {
    if (navigator.storage && navigator.storage.persist) return await navigator.storage.persist();
  } catch (_) {
    /* not supported */
  }
  return false;
}

// Bedtime ritual records: worry text (only if the person chose to keep it), the kind thing,
// the track, and the postcard seed. Never pooled with voice measurements.
export async function saveNight(night) {
  await tx('nights', 'readwrite', (t) => t.objectStore('nights').put(night));
}

export async function listNights() {
  const db = await open();
  const all = await req2p(db.transaction('nights').objectStore('nights').getAll());
  return all.sort((a, b) => a.createdAt - b.createdAt);
}

export async function deleteNight(id) {
  await tx('nights', 'readwrite', (t) => t.objectStore('nights').delete(id));
}

// Stores added from version 4 on (paths, supportMap) are read and written through these three.
export async function putRecord(store, record) {
  await tx(store, 'readwrite', (t) => t.objectStore(store).put(record));
}

export async function listRecords(store) {
  const db = await open();
  const all = await req2p(db.transaction(store).objectStore(store).getAll());
  return all.sort((a, b) => a.createdAt - b.createdAt);
}

export async function deleteRecord(store, id) {
  await tx(store, 'readwrite', (t) => t.objectStore(store).delete(id));
}
