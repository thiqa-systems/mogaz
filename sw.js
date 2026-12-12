// الواجهة تُحفظ للعمل بدون إنترنت. البيانات: الشبكة أولاً، وآخر نسخة محفوظة عند انقطاعها.
importScripts("alerts.js");
const CACHE = "mogaz-v23";
const SHELL = ["./", "index.html", "manifest.webmanifest", "icons/mogaz-192-v2.png", "icons/favicon-v2.png", "icons/apple-touch-icon-v2.png", "boot.js", "app.js", "alerts.js", "skins.css"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE && k !== "mogaz-state").map((k) => caches.delete(k)))).then(() => self.clients.claim())
  );
});
self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  // ملفات JSON تُحفظ بمسارها بدون ?t= حتى لا تتراكم نسخ كثيرة
  const path = new URL(req.url).pathname;
  const key = path.endsWith(".json") ? path.split("/").pop() : req;
  e.respondWith(
    // no-cache: يتأكد من السيرفر كل مرة (بيستخدم ETag فمبيحمّلش الملف تاني لو متغيرش)، عشان التحديثات توصل فوراً
    fetch(req.mode === "navigate" ? new Request(req.url, { cache: "no-cache", credentials: "same-origin" }) : new Request(req, { cache: "no-cache" }))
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

// فحص في الخلفية (أندرويد/كروم للتطبيق المتثبّت): أسعار التنبيهات + تحركات الذهب والدولار + وظائف AI الجديدة
self.addEventListener("periodicsync", (e) => {
  if (e.tag !== "mogaz-check") return;
  e.waitUntil(
    fetch("data.json?t=" + Date.now(), { cache: "no-store" }).then((r) => r.json())
      .then((d) => self.MogazAlerts.run(d, (title, opt) => self.registration.showNotification(title, opt)))
      .catch(() => {})
  );
});
self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  const url = new URL((e.notification.data && e.notification.data.url) || "./", self.registration.scope).href;
  e.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((cs) => {
      for (const c of cs) if (c.url.startsWith(self.registration.scope) && "focus" in c) { c.navigate(url).catch(() => {}); return c.focus(); }
      return self.clients.openWindow(url);
    })
  );
});
