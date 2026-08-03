/* =========================================================================
   service-worker.js — Guess The Song
   -------------------------------------------------------------------------
   Makes the game work as an installable, fully offline app.

   Strategy:
     - On install: cache the entire app shell (HTML/CSS/JS/icons/manifest)
       AND every audio file listed in songs.js, so the first time the game
       is opened (with the audio files already in assets/audio/) it
       silently downloads everything it needs to run with zero connection
       afterwards.
     - On fetch: "cache first, fall back to network, then refresh the
       cache" — so it always works offline once cached, and quietly stays
       up to date whenever a connection IS available.

   You never need to edit this file when you add/remove songs — it reads
   the file list straight out of songs.js at install time.
   ========================================================================= */

const CACHE_VERSION = "v1";
const CACHE_NAME = `guess-the-song-${CACHE_VERSION}`;

const APP_SHELL = [
  "./",
  "./index.html",
  "./style.css",
  "./script.js",
  "./songs.js",
  "./manifest.json",
  "./assets/images/background.jpg",
  "./assets/icons/icon-192.png",
  "./assets/icons/icon-512.png",
  "./assets/icons/icon-maskable-512.png"
];

/** Builds the list of audio file URLs straight from songs.js, so this
 *  file never needs manual updates when the song list changes. */
function getAudioUrls() {
  try {
    importScripts("songs.js");
    const list = self.SONGS || [];
    const unique = new Set(
      list.map((s) => "assets/audio/" + encodeURIComponent(s.audio))
    );
    return Array.from(unique);
  } catch (err) {
    // If songs.js fails to load for any reason, just skip audio
    // pre-caching — the app shell still installs fine.
    return [];
  }
}

self.addEventListener("install", (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then(async (cache) => {
      // Cache the app shell first — this must succeed.
      await cache.addAll(APP_SHELL);

      // Then attempt to cache every song's audio file. Missing files
      // (e.g. not uploaded yet) are skipped individually so one missing
      // mp3 never breaks installation of the rest of the app.
      const audioUrls = getAudioUrls();
      await Promise.all(
        audioUrls.map((url) =>
          cache.add(url).catch(() => {
            /* file not present yet — safe to ignore, it'll be cached
               automatically the first time it's successfully played */
          })
        )
      );
    })
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== CACHE_NAME)
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  // Only handle GET requests for same-origin assets.
  if (event.request.method !== "GET") return;

  event.respondWith(
    caches.match(event.request).then((cached) => {
      const networkFetch = fetch(event.request)
        .then((response) => {
          if (response && response.status === 200) {
            const clone = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
          }
          return response;
        })
        .catch(() => cached); // offline & not cached → nothing we can do

      // Serve from cache instantly if we have it, otherwise wait on network.
      return cached || networkFetch;
    })
  );
});
