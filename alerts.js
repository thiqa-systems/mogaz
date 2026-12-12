/* تنبيهات موجز: نفس الكود بيشتغل في الصفحة وفي الـ service worker (للفحص في الخلفية على أندرويد).
   الإعدادات والحالة محفوظة في Cache Storage عشان الاتنين يقدروا يقروها (الـ SW مبيقدرش يقرا localStorage). */
(function (g) {
  "use strict";
  var CACHE = "mogaz-state", KEY = "./__mogaz_alerts.json";
  var NAMES = { usdegp: ["الدولار", "USD"], euregp: ["اليورو", "EUR"], saregp: ["الريال السعودي", "SAR"], gold21: ["ذهب عيار 21", "Gold 21K"],
    gold24: ["ذهب عيار 24", "Gold 24K"], goldpound: ["الجنيه الذهب", "Gold pound"], gold: ["الذهب عالمياً", "Gold (global)"], egx30: ["البورصة EGX30", "EGX30"], btc: ["بيتكوين", "Bitcoin"], brent: ["برنت", "Brent"],
    gold18: ["ذهب عيار 18", "Gold 18K"], aedegp: ["الدرهم الإماراتي", "AED"], kwdegp: ["الدينار الكويتي", "KWD"], gbpegp: ["الإسترليني", "GBP"], eurusd: ["اليورو/دولار", "EUR/USD"], sp500: ["S&P 500", "S&P 500"] };

  var LS = "mogaz.alertsFallback";
  function lsGet() { try { return typeof localStorage !== "undefined" ? JSON.parse(localStorage.getItem(LS) || "null") : null; } catch (e) { return null; } }
  function lsSet(s) { try { if (typeof localStorage !== "undefined") localStorage.setItem(LS, JSON.stringify(s)); } catch (e) {} }
  function norm(s) { s = s || {}; s.cfg = s.cfg || { on: false, jobs: true, moves: true, lang: "ar" }; s.targets = s.targets || {}; s.st = s.st || {}; return s; }
  function read() {
    if (typeof caches === "undefined") return Promise.resolve(norm(lsGet()));
    return caches.open(CACHE).then(function (c) { return c.match(KEY); })
      .then(function (r) { return r ? r.json() : lsGet(); })
      .catch(function () { return lsGet(); })
      .then(norm);
  }
  function write(s) {
    lsSet(s); // نسخة احتياطية في الصفحة
    if (typeof caches === "undefined") return Promise.resolve();
    return caches.open(CACHE).then(function (c) { return c.put(KEY, new Response(JSON.stringify(s), { headers: { "content-type": "application/json" } })); }).catch(function () {});
  }
  function fmt(v) { return Number(v).toLocaleString("en-US", { maximumFractionDigits: v < 100 ? 2 : 0 }); }

  // بيرجّع قايمة إشعارات + الحالة الجديدة. أول مرة (من غير حالة سابقة) بيسجّل الموجود من غير إشعارات.
  function evaluate(data, s) {
    var out = [], st = s.st, en = s.cfg.lang === "en", mk = {};
    (data.markets || []).forEach(function (m) { if (!m.stale && typeof m.value === "number") mk[m.id] = m.value; });
    var nm = function (id) { return (NAMES[id] || [id, id])[en ? 1 : 0]; };

    // 1) أسعار حددها المستخدم (فوق/تحت)
    Object.keys(s.targets).forEach(function (id) {
      var t = s.targets[id], v = mk[id]; if (v == null || !t) return;
      ["above", "below"].forEach(function (k) {
        if (typeof t[k] !== "number") return;
        var hit = k === "above" ? v >= t[k] : v <= t[k];
        if (hit) {
          out.push({ tag: "t-" + id + k, url: "./#prices", title: en ? nm(id) + (k === "above" ? " reached " : " fell to ") + fmt(v) : nm(id) + (k === "above" ? " وصل " : " نزل لـ ") + fmt(v),
            body: en ? "Your alert at " + fmt(t[k]) + " was hit. Open Mogaz for details." : "التنبيه اللي حطيته عند " + fmt(t[k]) + " اتحقق. افتح موجز للتفاصيل." });
          s.hits = [{ id: id, k: k, target: t[k], value: v, at: new Date().toISOString() }].concat(s.hits || []).slice(0, 15);
          delete t[k]; // تنبيه لمرة واحدة
        }
      });
      if (t.above == null && t.below == null) delete s.targets[id];
    });

    if (!s.cfg.on) return out;

    // 2) تحركات كبيرة في الذهب والدولار (1% أو أكتر عن آخر قيمة اتنبهت عليها)
    if (s.cfg.moves) {
      st.base = st.base || {};
      ["usdegp", "gold21"].forEach(function (id) {
        var v = mk[id], b = st.base[id]; if (v == null) return;
        if (b == null) { st.base[id] = v; return; }
        var ch = (v - b) / b * 100;
        if (Math.abs(ch) >= 1) {
          out.push({ tag: "m-" + id, url: "./#prices", title: (en ? nm(id) + (ch > 0 ? " up " : " down ") : nm(id) + (ch > 0 ? " طالع " : " نازل ")) + Math.abs(ch).toFixed(1) + "%",
            body: en ? "Now " + fmt(v) + " EGP (was " + fmt(b) + ")." : "دلوقتي " + fmt(v) + " جنيه (كان " + fmt(b) + ")." });
          st.base[id] = v;
        }
      });
    }

    // 3) وظائف تدريب AI عربية جديدة
    if (s.cfg.jobs) {
      var items = ((data.aiJobs && data.aiJobs.items) || []).filter(function (x) { return x.arabic; });
      var known = st.jobs || null, fresh = [];
      if (known) items.forEach(function (x) { if (known.indexOf(x.url) < 0) fresh.push(x); });
      st.jobs = items.map(function (x) { return x.url; }).slice(0, 200);
      if (fresh.length) out.push({ tag: "jobs", url: "./#jobs", title: en ? fresh.length + " new Arabic AI-training role" + (fresh.length > 1 ? "s" : "") : (fresh.length === 1 ? "وظيفة تدريب AI عربية جديدة" : fresh.length + " وظايف تدريب AI عربية جديدة"),
        body: fresh.slice(0, 2).map(function (x) { return x.title + " – " + x.company; }).join("\n") });
    }
    return out;
  }

  function run(data, show) {
    return read().then(function (s) {
      var notes = evaluate(data, s);
      return write(s).then(function () {
        notes.forEach(function (n) { show(n.title, { body: n.body, tag: n.tag, icon: "icons/mogaz-192-v3.png", badge: "icons/mogaz-192-v3.png", data: { url: n.url }, lang: s.cfg.lang, dir: s.cfg.lang === "en" ? "ltr" : "rtl" }); });
        return notes.length;
      });
    });
  }

  g.MogazAlerts = { read: read, write: write, evaluate: evaluate, run: run };
})(typeof self !== "undefined" ? self : this);
