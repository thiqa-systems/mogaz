// أسعار الأسواق: مصادر مجانية بدون مفاتيح. كل رقم مستقل؛ لو فشل مصدر نحتفظ بآخر قيمة ناجحة مع وقتها.
const UA = { "user-agent": "Mozilla/5.0 (compatible; MogazBot/1.0)", accept: "application/json" };
const OZ = 31.1034768; // جرام في الأونصة

async function getJSON(url) {
  const res = await fetch(url, { headers: UA, signal: AbortSignal.timeout(15000) });
  if (!res.ok) throw new Error("HTTP " + res.status);
  return res.json();
}

// ياهو فاينانس (غير رسمي): السعر الحالي وإغلاق اليوم السابق
async function yahoo(symbol) {
  const j = await getJSON(`https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbol)}?range=5d&interval=1d`);
  const r = j.chart?.result?.[0];
  if (!r) throw new Error("no result");
  const closes = (r.indicators?.quote?.[0]?.close || []).filter((x) => typeof x === "number");
  const price = r.meta?.regularMarketPrice ?? closes.at(-1);
  const prev = closes.length >= 2 ? closes.at(-2) : r.meta?.chartPreviousClose;
  if (typeof price !== "number") throw new Error("no price");
  const t = r.meta?.regularMarketTime ? new Date(r.meta.regularMarketTime * 1000).toISOString() : new Date().toISOString();
  return { price, prev: typeof prev === "number" ? prev : null, asOf: t, source: "Yahoo Finance" };
}

// بدائل احتياطية
let erCache = null; // طلب واحد لـ ExchangeRate-API يكفي لكل العملات
async function erRate(code) {
  erCache ||= getJSON("https://open.er-api.com/v6/latest/USD");
  const j = await erCache;
  if (!j.rates?.EGP || !j.rates?.[code]) throw new Error("no " + code);
  return { price: j.rates.EGP / j.rates[code], prev: null, asOf: new Date(j.time_last_update_unix * 1000).toISOString(), source: "ExchangeRate-API" };
}
const fallbacks = {
  gold: async () => {
    const j = await getJSON("https://api.gold-api.com/price/XAU");
    return { price: j.price, prev: null, asOf: j.updatedAt || new Date().toISOString(), source: "gold-api.com" };
  },
  usdegp: () => erRate("USD"),
  euregp: () => erRate("EUR"),
  saregp: () => erRate("SAR"),
  aedegp: () => erRate("AED"),
  kwdegp: () => erRate("KWD"),
  gbpegp: () => erRate("GBP"),
  btc: async () => {
    const j = await getJSON("https://api.coingecko.com/api/v3/simple/price?ids=bitcoin&vs_currencies=usd&include_24hr_change=true");
    const p = j.bitcoin?.usd, c = j.bitcoin?.usd_24h_change;
    return { price: p, prev: typeof c === "number" ? p / (1 + c / 100) : null, asOf: new Date().toISOString(), source: "CoinGecko" };
  },
};

// الترتيب هنا هو ترتيب الظهور في التطبيق. group يحدد مكان الرقم في صفحة الأسعار.
// home: يظهر في شريط الأسعار أعلى الصفحة الرئيسية.
export const ITEMS = [
  { id: "usdegp", name: "الدولار / جنيه", yahoo: "EGP=X", unit: "ج.م", digits: 2, group: "fx", home: true },
  { id: "gold21", name: "ذهب عيار 21 (تقديري)", derived: true, unit: "ج.م/جرام", digits: 0, group: "gold", home: true },
  { id: "gold24", name: "ذهب عيار 24 (تقديري)", derived: true, unit: "ج.م/جرام", digits: 0, group: "gold", home: true },
  { id: "gold18", name: "ذهب عيار 18 (تقديري)", derived: true, unit: "ج.م/جرام", digits: 0, group: "gold" },
  { id: "goldpound", name: "الجنيه الذهب (تقديري)", derived: true, unit: "ج.م", digits: 0, group: "gold" },
  { id: "gold", name: "الذهب عالمياً", yahoo: "GC=F", unit: "$/أونصة", digits: 0, group: "gold", home: true },
  { id: "euregp", name: "اليورو / جنيه", yahoo: "EUREGP=X", unit: "ج.م", digits: 2, group: "fx" },
  { id: "saregp", name: "الريال السعودي / جنيه", cross: "SAR", derived: true, unit: "ج.م", digits: 2, group: "fx" },
  { id: "aedegp", name: "الدرهم الإماراتي / جنيه", cross: "AED", derived: true, unit: "ج.م", digits: 2, group: "fx" },
  { id: "kwdegp", name: "الدينار الكويتي / جنيه", cross: "KWD", derived: true, unit: "ج.م", digits: 2, group: "fx" },
  { id: "gbpegp", name: "الإسترليني / جنيه", yahoo: "GBPEGP=X", unit: "ج.م", digits: 2, group: "fx" },
  { id: "egx30", name: "البورصة المصرية EGX30", yahoo: "^CASE30", unit: "نقطة", digits: 0, group: "global", home: true },
  { id: "eurusd", name: "اليورو / دولار", yahoo: "EURUSD=X", unit: "$", digits: 4, group: "global" },
  { id: "brent", name: "خام برنت", yahoo: "BZ=F", unit: "$/برميل", digits: 2, group: "global", home: true },
  { id: "sp500", name: "S&P 500", yahoo: "^GSPC", unit: "نقطة", digits: 0, group: "global" },
  { id: "btc", name: "بيتكوين", yahoo: "BTC-USD", unit: "$", digits: 0, group: "global", home: true },
];

const pct = (p, prev) => (typeof prev === "number" && prev ? ((p - prev) / prev) * 100 : null);

// أقصى تغير مقبول في دورة واحدة لكل أصل (الباقي 12%)
export const JUMP = { usdegp: 0.06, euregp: 0.08, gbpegp: 0.08, gold: 0.08, eurusd: 0.05, brent: 0.15, btc: 0.25, egx30: 0.1, sp500: 0.1 };

export async function fetchMarkets(prevList = []) {
  const prevById = new Map(prevList.map((m) => [m.id, m]));
  const raw = {};
  const errors = [];
  await Promise.all(
    ITEMS.filter((i) => !i.derived).map(async (it) => {
      try {
        raw[it.id] = await yahoo(it.yahoo);
      } catch (e) {
        if (fallbacks[it.id]) {
          try { raw[it.id] = await fallbacks[it.id](); return; } catch (e2) { errors.push(`${it.id}: ${e.message} / ${e2.message}`); return; }
        }
        errors.push(`${it.id}: ${e.message}`);
      }
    })
  );

  // حماية من الأرقام الغلط: لو مصدر رجّع قفزة غير منطقية عن آخر قيمة مقبولة، نرفضها ونفضل على القيمة السابقة.
  // لو نفس المستوى الجديد اتكرر 3 دورات ورا بعض (نص ساعة) نقبله، عشان تعويم حقيقي للجنيه مثلاً ميتحجبش.
  const jumps = {};
  for (const id of Object.keys(raw)) {
    const r = raw[id], old = prevById.get(id), lim = JUMP[id] ?? 0.12;
    if (!(typeof r?.price === "number" && isFinite(r.price) && r.price > 0)) { delete raw[id]; errors.push(`${id}: invalid price`); continue; }
    if (old && typeof old.value === "number" && old.value > 0) {
      const j = Math.abs(r.price / old.value - 1);
      if (j > lim) {
        const seen = old.jump && Math.abs(r.price / old.jump.price - 1) < 0.02 ? old.jump.n + 1 : 1;
        if (seen >= 3) { errors.push(`${id}: accepted confirmed jump ${(j * 100).toFixed(1)}%`); continue; }
        jumps[id] = { price: r.price, n: seen };
        delete raw[id]; errors.push(`${id}: rejected jump ${(j * 100).toFixed(1)}% (${old.value} → ${r.price}), seen ${seen}/3`);
      }
    }
  }

  // الريال والدرهم مربوطان بالدولار، فسعرهما بالجنيه = سعر الدولار ÷ سعر الربط، ويتحدّث مع الدولار كل دورة.
  // الدينار الكويتي: سعره مقابل الدولار من ExchangeRate-API (يتغير ببطء) × سعر الدولار اللحظي.
  if (raw.usdegp) {
    const PEG = { SAR: 3.75, AED: 3.6725 };
    let er = null;
    for (const it of ITEMS.filter((i) => i.cross)) {
      try {
        let perUsd = PEG[it.cross];
        if (!perUsd) { er ||= await (erCache ||= getJSON("https://open.er-api.com/v6/latest/USD")); perUsd = er.rates?.[it.cross]; }
        if (!perUsd) throw new Error("no rate");
        raw[it.id] = { price: raw.usdegp.price / perUsd, prev: raw.usdegp.prev ? raw.usdegp.prev / perUsd : null, asOf: raw.usdegp.asOf, source: "محسوب من سعر الدولار" };
      } catch (e) { errors.push(`${it.id}: ${e.message}`); }
    }
  }

  // الذهب المحلي = السعر العالمي ÷ جرامات الأونصة × النقاء × سعر الدولار (بدون مصنعية أو فرق سوق)
  // الجنيه الذهب = 8 جرامات عيار 21
  if (raw.gold && raw.usdegp) {
    for (const [id, purity, grams] of [["gold21", 0.875, 1], ["gold24", 0.999, 1], ["gold18", 0.75, 1], ["goldpound", 0.875, 8]]) {
      const f = (x) => (x / OZ) * purity * grams;
      const price = f(raw.gold.price) * raw.usdegp.price;
      const prev = raw.gold.prev && raw.usdegp.prev ? f(raw.gold.prev) * raw.usdegp.prev : null;
      raw[id] = { price, prev, asOf: raw.gold.asOf, source: "محسوب من سعر الذهب العالمي وسعر الدولار" };
    }
  }

  const out = ITEMS.map((it) => {
    const r = raw[it.id];
    if (r && typeof r.price === "number" && isFinite(r.price)) {
      return { id: it.id, name: it.name, unit: it.unit, group: it.group, ...(it.home ? { home: true } : {}), value: +r.price.toFixed(it.digits), change: (c => c === null ? null : +c.toFixed(2))(pct(r.price, r.prev)), asOf: r.asOf, source: r.source };
    }
    const old = prevById.get(it.id);
    if (!old) return null;
    const { jump, ...rest } = old;
    return { ...rest, name: it.name, group: it.group, ...(it.home ? { home: true } : {}), stale: true, ...(jumps[it.id] ? { jump: jumps[it.id] } : {}) };
  }).filter(Boolean);
  return { markets: out, errors };
}
