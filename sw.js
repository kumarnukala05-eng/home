const CACHE = "dayspace-shell-v3";
const SHELL = ["./", "./index.html", "./manifest.json", "./gmail.html", "./gmail.js", "./icon-192.png", "./icon-512.png"];
self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE).then(async cache => {
    await cache.addAll(SHELL.filter(path => !["./gmail.html", "./gmail.js"].includes(path)));
    await Promise.all(["./gmail.html", "./gmail.js"].map(path => cache.add(path).catch(() => {})));
  }).then(() => self.skipWaiting()));
});
self.addEventListener("activate", event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith("dayspace-shell-") && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", event => {
  const url = new URL(event.request.url);
  if (["googleapis.com", "accounts.google.com", "gstatic.com"].some(host => url.hostname.includes(host))) return;
  if (event.request.method !== "GET" || url.origin !== self.location.origin) return;
  const allowed = SHELL.some(path => new URL(path, self.registration.scope).href === url.href);
  if (!allowed) return;
  event.respondWith(caches.match(event.request).then(hit => hit || fetch(event.request)));
});
