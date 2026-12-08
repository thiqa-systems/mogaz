// الواجهة تُحفظ للعمل بدون إنترنت. البيانات: الشبكة أولاً، وآخر نسخة محفوظة عند انقطاعها.
const CACHE = "mogaz-v13";
const SHELL = ["./", "index.html", "manifest.webmanifest", "icons/mogaz-192-v2.png", "icons/favicon-v2.png", "icons/apple-touch-icon-v2.png", "boot.js", "app.js"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())
  );
});
self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  // ملفات JSON تُحفظ بمسارها بدون ?t= حتى لا تتراكم نسخ كثيرة
  const path = new URL(req.url).pathname;
  const key = path.endsWith(".json") ? path.split("/").pop() : req;
  e.respondWith(
    fetch(req)
      .then((res) => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(key, copy));
        }
        return res;
      })
      .catch(() => caches.match(key).then((r) => r || (req.mode === "navigate" ? caches.match("index.html") : Response.error())))
  );
});
