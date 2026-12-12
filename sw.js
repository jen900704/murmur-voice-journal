// Offline support. The cache name is set by tools/bump-cache.mjs (npm run prepare-release).
// Every release installs its files into one versioned cache, and pages
// are served from that cache, so a page never runs files from two different releases.
const CACHE = 'murmur-692e56d49a';
const SHELL = [
  './',
  './index.html',
  './css/style.css',
  './js/app.js',
  './js/locale.js',
  './js/zh-t2s.js',
  './locales/ja.json',
  './locales/es.json',
  './locales/zh-CN.json',
  './js/features.js',
  './js/stats.js',
  './js/viz.js',
  './js/db.js',
  './js/i18n.js',
  './js/recorder.js',
  './js/worker.js',
  './js/lenses.js',
  './js/lens-view.js',
  './js/safety.js',
  './js/bedtime.js',
  './js/postcard.js',
  './js/showcase.js',
  './js/links.js',
  './js/inspire/words.js',
  './js/inspire/recommend.js',
  './js/inspire/reasons.js',
  './js/inspire/word-input.js',
  './js/inspire/ideas-view.js',
  './js/oracle/entry.js',
  './js/oracle/oracle-view.js',
  './js/oracle/card.js',
  './js/oracle/art.js',
  './js/oracle/pool.js',
  './js/oracle/bank-zh.js',
  './js/oracle/bank-en.js',
  './js/oracle/bank-ja.js',
  './js/oracle/bank-es.js',
  './js/scene.js',
  './js/lens-insight.js',
  './js/lens-llm.js',
  './js/donation.js',
  './js/lookback.js',
  './js/mascot.js',
  './js/icons.js',
  './js/world.js',
  './js/night-view.js',
  './js/extras.js',
  './js/prompts.js',
  './js/questions.js',
  './js/composer.js',
  './js/fold.js',
  './js/dictate.js',
  './js/motion.js',
  './js/ai-chat.js',
  './js/ai-models.js',
  './js/breathe.js',
  './js/validate.js',
  './js/policy.js',
  './js/search.js',
  './js/rag.js',
  './js/flow-history.js',
  './js/voice-report.js',
  './js/langlab/zh-s2t.js',
  './js/calm.js',
  './js/writing.js',
  './js/language-view.js',
  './js/langlab/importers.js',
  './js/langlab/lexicon-en.js',
  './js/langlab/lexicon-zh.js',
  './js/langlab/meta.js',
  './js/langlab/report.js',
  './js/langlab/score.js',
  './js/langlab/clues.js',
  './js/langlab/written.js',
  './js/langlab/fingerprint.js',
  './js/langlab/share.js',
  './js/langlab/store.js',
  './js/langlab/tokenize.js',
  './js/langlab/vader.js',
  './js/langlab/zip.js',
  './js/paths/entry.js',
  './js/paths/quiz.js',
  './js/paths/cards.js',
  './js/paths/index.js',
  './js/paths/solve.js',
  './js/paths/small-action.js',
  './js/paths/wish-plan.js',
  './js/paths/values.js',
  './js/paths/look-back.js',
  './js/paths/store.js',
  './js/paths/paths-view.js',
  './js/support-map.js',
  './js/support-map-view.js',
  './css/paths.css',
  './data/lexica/vader.json',
  './data/lexica/NOTICE.txt',
  './css/calm.css',
  './css/language.css',
  './css/round6.css',
  './css/hierarchy.css',
  './css/writing.css',
  './js/modes/door.js',
  './js/modes/decks.js',
  './js/modes/games.js',
  './js/modes/exchange.js',
  './js/modes/qr.js',
  './js/modes/store.js',
  './js/modes/text.js',
  './js/modes/modes-view.js',
  './css/modes.css',
  './js/resources/view.js',
  './js/resources/rules.js',
  './js/resources/places.js',
  './js/resources/text.js',
  './css/resources.css',
  './data/resources/manifest.json',
  './data/resources/tw.json',
  './data/resources/us.json',
  './data/resources/tw-counties.json',
  './data/resources/tw-places.json',
  './data/resources/us-places.json',
  './data/recs.json',
  './data/recs-links.json',
  './data/ideas/themes.json',
  './data/ideas/items.json',
  './data/ideas/links.json',
  './data/ideas/lex-zh.json',
  './data/ideas/lex-en.json',
  './data/ideas/lex-ja.json',
  './data/ideas/lex-es.json',
  './data/ideas/NOTICE.txt',
  './fonts/bricolage-grotesque-latin-wght-normal.woff2',
  './fonts/murmur-round.woff2',
  './fonts/murmur-black.woff2',
  './fonts/murmur-bold.woff2',
  './fonts/murmur-medium.woff2',
  './icons/icon.svg',
  './icons/favicon.svg',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
  './icons/apple-touch-icon.png',
  './icons/og.png',
  './manifest.webmanifest',
  './demo/demo-data.json',
];

self.addEventListener('install', (e) => {
  // Fetch each file with the cache name as a query, so a CDN edge cannot hand back a copy
  // from an older release; store it under its plain URL. Any failure fails the install.
  e.waitUntil(
    caches.open(CACHE).then((c) =>
      Promise.all(
        SHELL.map(async (u) => {
          const bust = u === './' ? `./?v=${CACHE}` : `${u}?v=${CACHE}`;
          const res = await fetch(bust, { cache: 'reload' });
          if (!res.ok) throw new Error(`${u}: ${res.status}`);
          await c.put(u, res);
        })
      )
    )
  );
});

// The page asks for this when it is idle (just reopened, nothing typed or playing), then reloads.
self.addEventListener('message', (e) => {
  if (e.data === 'skip-waiting') self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('murmur-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Fonts for one language only (Japanese kana and kanji, Simplified Chinese titles): not part of the install, so nobody
// else downloads them. The first time that language asks for one it is kept in this release's
// cache, and after that it works offline like the rest. Their bytes are part of the cache name
// (tools/bump-cache.mjs), so a rebuilt font is fetched again with the next release.
const LAZY = ['./fonts/murmur-round-ja.woff2', './fonts/murmur-black-ja.woff2', './fonts/murmur-black-sc.woff2'];

self.addEventListener('fetch', (e) => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin || url.pathname.endsWith('/sw.js')) return;
  // Cache first, from the cache this version installed as a whole. A new release waits until
  // the page is idle and asks for it, then the page reloads, so two releases never mix.
  e.respondWith(
    caches.open(CACHE).then(async (cache) => {
      const cached = await cache.match(req, { ignoreSearch: true });
      if (cached) return cached;
      if (req.mode === 'navigate') {
        const shell = await cache.match('./index.html');
        if (shell) return shell;
      }
      try {
        // files outside the release list are fetched but never stored (no stray pages or query
        // strings), except the per-language fonts named in LAZY
        const res = await fetch(req);
        if (res.ok && LAZY.some((f) => url.pathname.endsWith(f.slice(1)))) cache.put(req, res.clone()).catch(() => {});
        return res;
      } catch (err) {
        // offline and this file was never cached (for example, the phone cleared storage)
        if (req.mode !== 'navigate') throw err;
        return new Response(
          '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Murmur</title><body style="font:16px/1.6 system-ui;padding:2em;max-width:34em">Murmur 需要連上網路一次才能離線使用。請連線後重新整理。<br>Murmur needs to go online once before it works offline. Please reconnect and reload.<p>需要協助：台灣 1925 · US 988</p></body>',
          { headers: { 'Content-Type': 'text/html; charset=utf-8' } }
        );
      }
    })
  );
});
