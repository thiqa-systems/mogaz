// تاريخ الأسعار للرسوم البيانية في التطبيق.
// daily: آخر سعر في كل يوم (بتوقيت القاهرة) لآخر 400 يوم. hourly: آخر سعر في كل ساعة لآخر 7 أيام.
// أول مرة الملف مش موجود: نملأ سنة كاملة من ياهو فاينانس (إغلاق يومي)، والذهب المحلي محسوب من الذهب العالمي × الدولار.
export const HIST_IDS = ["usdegp", "gold21", "gold24", "goldpound", "gold", "euregp", "saregp", "gbpegp", "egx30", "brent", "btc"];
const OZ = 31.1034768;
const DERIVED = { gold21: [0.875, 1], gold24: [0.999, 1], goldpound: [0.875, 8] };
const YAHOO = { usdegp: "EGP=X", gold: "GC=F", euregp: "EUREGP=X", gbpegp: "GBPEGP=X", egx30: "^CASE30", brent: "BZ=F", btc: "BTC-USD" };
const DIGITS = { usdegp: 2, euregp: 2, saregp: 2, gbpegp: 2 };

const cairoDay = (d) => new Date(d).toLocaleDateString("en-CA", { timeZone: "Africa/Cairo" }); // YYYY-MM-DD
const hourKey = (d) => new Date(d).toISOString().slice(0, 13); // YYYY-MM-DDTHH (UTC)
const round = (id, v) => +v.toFixed(DIGITS[id] ?? (v < 10 ? 4 : v < 1000 ? 2 : 0));

function upsert(arr, key, val, max) {
  if (arr.length && arr.at(-1)[0] === key) arr[arr.length - 1] = [key, val];
  else if (!arr.length || arr.at(-1)[0] < key) arr.push([key, val]);
  if (arr.length > max) arr.splice(0, arr.length - max);
}

async function yahooYear(symbol) {
  const r = await fetch(`https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbol)}?range=1y&interval=1d`, {
    headers: { "user-agent": "Mozilla/5.0 (compatible; MogazBot/1.0)" }, signal: AbortSignal.timeout(20000),
  });
  if (!r.ok) throw new Error("HTTP " + r.status);
  const res = (await r.json()).chart?.result?.[0];
  const ts = res?.timestamp || [], cl = res?.indicators?.quote?.[0]?.close || [];
  const out = new Map();
  ts.forEach((t, i) => { if (typeof cl[i] === "number" && cl[i] > 0) out.set(cairoDay(t * 1000), cl[i]); });
  return out;
}

export async function backfill(log = console.log) {
  const daily = {};
  const series = {};
  for (const [id, sym] of Object.entries(YAHOO)) {
    try { series[id] = await yahooYear(sym); log(`history backfill ${id}: ${series[id].size} days`); }
    catch (e) { log(`history backfill ${id} failed: ${e.message}`); }
  }
  for (const [id, m] of Object.entries(series)) daily[id] = [...m].sort().map(([d, v]) => [d, round(id, v)]);
  if (series.usdegp) {
    daily.saregp = [...series.usdegp].sort().map(([d, v]) => [d, round("saregp", v / 3.75)]);
    if (series.gold) for (const [id, [p, g]] of Object.entries(DERIVED)) {
      daily[id] = [...series.gold].sort().filter(([d]) => series.usdegp.has(d)).map(([d, v]) => [d, round(id, (v / OZ) * p * g * series.usdegp.get(d))]);
    }
  }
  return daily;
}

// يضيف أسعار الدورة الحالية. يرجّع null لو مفيش تغيير يستاهل كتابة الملف.
export function addPoint(hist, markets, now = new Date()) {
  hist.daily ||= {}; hist.hourly ||= {};
  const day = cairoDay(now), hour = hourKey(now);
  let n = 0;
  for (const id of HIST_IDS) {
    const m = markets.find((x) => x.id === id);
    if (!m || m.stale || typeof m.value !== "number") continue;
    upsert((hist.daily[id] ||= []), day, m.value, 400);
    upsert((hist.hourly[id] ||= []), hour, m.value, 24 * 7);
    n++;
  }
  hist.updated = now.toISOString();
  return n;
}
