// What the next-step paths and the support map keep, and how it travels in a backup file.
// Two IndexedDB stores, both added by MIGRATIONS[4] in js/db.js:
//   paths       one record per path the person finished and chose to save
//   supportMap  one record per person or place on the map (js/support-map.js)
// Finished paths go into every backup. The support map holds other people's names, so it goes
// in only when the person switched that on in the map (setting `mapInBackup`). Neither is read
// by the AI features, the data donation, the 語言鏡 or the journal search.
import { PATH_IDS, pathById } from './index.js';
import { cleanNode } from '../support-map.js';

const plain = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
const str = (v, max) => (typeof v === 'string' ? v.slice(0, max) : '');
const isTime = (v) => Number.isFinite(v) && v > 0 && v < 4e12;
const KEY = /^[a-z][a-zA-Z0-9]{0,19}$/;
export const ENDINGS = ['done', 'letgo'];
export const FOLLOW = ['tried', 'notYet', 'notForMe'];

// One answer: a string, a list of strings, or a small flat object of strings (a pair of
// fields, or one pile or word per value card). Anything else becomes an empty string.
function cleanAnswer(v) {
  if (typeof v === 'string') return v.slice(0, 600);
  if (Array.isArray(v)) return v.slice(0, 20).map((x) => (plain(x) ? cleanFlat(x) : str(x, 200)));
  if (plain(v)) return cleanFlat(v);
  return '';
}
function cleanFlat(o) {
  const out = {};
  for (const k of Object.keys(o).slice(0, 24)) if (KEY.test(k) && typeof o[k] === 'string') out[k] = o[k].slice(0, 200);
  return out;
}

// A record as it is stored and as it comes back from a backup file.
export function cleanPath(r) {
  if (!plain(r) || typeof r.id !== 'string' || !r.id || !isTime(r.createdAt) || !PATH_IDS.includes(r.pathId)) return null;
  const answers = {};
  if (plain(r.answers)) for (const k of Object.keys(r.answers).slice(0, 12)) if (KEY.test(k)) answers[k] = cleanAnswer(r.answers[k]);
  return {
    id: r.id.slice(0, 80),
    createdAt: r.createdAt,
    pathId: r.pathId,
    contentVersion: Number.isInteger(r.contentVersion) && r.contentVersion >= 1 && r.contentVersion <= 999 ? r.contentVersion : 1,
    ended: ENDINGS.includes(r.ended) ? r.ended : 'done',
    answers,
    // the one concrete next step, as labelled pieces of the person's own words
    next: (Array.isArray(r.next) ? r.next : []).filter((x) => plain(x) && KEY.test(String(x.k)) && typeof x.text === 'string' && x.text.trim()).slice(0, 3).map((x) => ({ k: x.k, text: x.text.slice(0, 200) })),
    followUp: plain(r.followUp) && FOLLOW.includes(r.followUp.answer) && isTime(r.followUp.at) ? { answer: r.followUp.answer, at: r.followUp.at } : null,
  };
}

export const listPaths = (db) => db.listRecords('paths').then((all) => all.map(cleanPath).filter(Boolean));
export const savePath = (db, record) => db.putRecord('paths', cleanPath(record));
export const deletePath = (db, id) => db.deleteRecord('paths', id);

export const listMap = (db) => db.listRecords('supportMap').then((all) => all.map(cleanNode).filter(Boolean));
export const saveMapNode = (db, node) => db.putRecord('supportMap', cleanNode(node));
export const deleteMapNode = (db, id) => db.deleteRecord('supportMap', id);

// The fields this module adds to a backup file (spread into the object in exportJson).
export async function exportForBackup(db) {
  const out = { paths: await listPaths(db).catch(() => []) };
  const withMap = (await db.getSetting('mapInBackup', false).catch(() => false)) === true;
  if (withMap) out.supportMap = await listMap(db).catch(() => []);
  return out;
}

// Reads those fields back. Every record is checked first; ids keep a second import from
// duplicating anything. Returns how many records this device did not have yet.
export async function importFromBackup(db, data) {
  const added = { paths: 0, supportMap: 0 };
  if (!plain(data)) return added;
  const put = async (store, records, have) => {
    const seen = new Set(have.map((r) => r.id));
    let n = 0;
    for (const r of records) {
      const ok = await db.putRecord(store, r).then(
        () => true,
        () => false
      );
      if (ok && !seen.has(r.id)) n++;
      seen.add(r.id);
    }
    return n;
  };
  const paths = (Array.isArray(data.paths) ? data.paths : []).slice(0, 2000).map(cleanPath).filter(Boolean);
  if (paths.length) added.paths = await put('paths', paths, await listPaths(db).catch(() => []));
  const nodes = (Array.isArray(data.supportMap) ? data.supportMap : []).slice(0, 200).map(cleanNode).filter(Boolean);
  if (nodes.length) added.supportMap = await put('supportMap', nodes, await listMap(db).catch(() => []));
  return added;
}

export { pathById };
