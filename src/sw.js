// Makes the site work offline: saves every file on the first visit, then always
// answers from the saved copy. The build fills in the two constants, so any change
// to the site also changes this file, and that is how browsers notice an update.
const VERSION = "__VERSION__";
const FILES = ["__FILES__"];

// Other sites on the same github.io address share this storage, hence the prefix
const PREFIX = "quiz-site-";
const CACHE = PREFIX + VERSION;

async function save() {
  const cache = await caches.open(CACHE);
  // "reload" skips the browser's own cache, which could still hold old files
  await cache.addAll(FILES.map((file) => new Request(file, { cache: "reload" })));
  // An open page has already loaded everything, so replacing its files is safe
  await self.skipWaiting();
}

async function removeOldVersions() {
  for (const name of await caches.keys()) {
    if (name.startsWith(PREFIX) && name !== CACHE) await caches.delete(name);
  }
  await self.clients.claim();
}

async function answer(request) {
  const cache = await caches.open(CACHE);
  const file = request.mode === "navigate" ? "./" : request;
  return (await cache.match(file, { ignoreSearch: true })) ?? fetch(request);
}

self.addEventListener("install", (event) => event.waitUntil(save()));
self.addEventListener("activate", (event) => event.waitUntil(removeOldVersions()));
self.addEventListener("fetch", (event) => {
  if (event.request.method === "GET") event.respondWith(answer(event.request));
});
