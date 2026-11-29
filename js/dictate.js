// Words from speech, only when the browser can recognise speech on this device. Audio is never
// sent to a server from here: if the on-device mode cannot be confirmed, nothing is recognised
// and the recording is used for the voice measures alone.
import { localeOf } from './locale.js';
const tagFor = (lang) => localeOf(lang).speech;

// Resolves to true only when the browser reports that this language is ready to run locally.
// "downloadable" does not count: fetching a language pack would be a network request.
export async function canDictateLocally(lang) {
  const SR = globalThis.SpeechRecognition;
  if (!SR || typeof SR.available !== 'function') return false;
  try {
    return (await SR.available({ langs: [tagFor(lang)], processLocally: true })) === 'available';
  } catch (_) {
    return false;
  }
}

// Starts recognition on the recorder's own audio track where the browser allows that.
// Returns { stop(): Promise<string> } or null.
export async function startLocalDictation(lang, track) {
  if (!(await canDictateLocally(lang))) return null;
  const r = new globalThis.SpeechRecognition();
  r.lang = tagFor(lang);
  r.processLocally = true;
  r.continuous = true;
  r.interimResults = false;
  let text = '';
  let ended = false;
  let onEnd = null;
  r.onresult = (e) => {
    for (let i = e.resultIndex; i < e.results.length; i++) if (e.results[i].isFinal) text += e.results[i][0].transcript;
  };
  r.onend = r.onerror = () => {
    ended = true;
    if (onEnd) onEnd();
  };
  try {
    if (track) r.start(track);
    else r.start();
  } catch (_) {
    return null;
  }
  return {
    stop: () =>
      new Promise((resolve) => {
        const done = () => resolve(text.trim().slice(0, 2000));
        if (ended) return done();
        onEnd = done;
        // the last final result arrives just before onend, so wait for that; the cap is only
        // for a recogniser that never ends
        setTimeout(done, 4000);
        try {
          r.stop();
        } catch (_) {
          done();
        }
      }),
    cancel: () => {
      try {
        r.abort();
      } catch (_) {
        /* already stopped */
      }
    },
  };
}
