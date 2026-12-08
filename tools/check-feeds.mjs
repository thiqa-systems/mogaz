// تشخيص مؤقت: رموز العملات في ياهو، ونصوص مقالات أسعار السلع حول الكلمات اللي مش بتتلقط
import { parseBing } from "../scripts/auto.mjs";
const UA = { "user-agent": "Mozilla/5.0 (X11; Linux x86_64) Chrome/124", "accept-language": "ar" };
for (const s of ["SAR=X", "AED=X", "KWD=X", "SAREGP=X", "AEDEGP=X", "KWDEGP=X", "EGP=X"]) {
  try { const r = await fetch(`https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(s)}?range=5d&interval=1d`, { headers: UA }); const j = await r.json(); const m = j.chart?.result?.[0]?.meta; console.log("YF", s, r.status, m?.regularMarketPrice, m?.chartPreviousClose, m?.regularMarketTime && new Date(m.regularMarketTime * 1000).toISOString(), j.chart?.error?.code || ""); } catch (e) { console.log("YF", s, "ERR", e.message); }
}
const items = [];
for (const q of ["أسعار السلع الأساسية اليوم", "أسعار السلع الغذائية اليوم مصر", "أسعار الدواجن اليوم", "أسعار اللحوم اليوم", "أسعار البيض اليوم"]) {
  const r = await fetch(`https://www.bing.com/news/search?q=${encodeURIComponent(q)}&format=rss&cc=EG&setlang=ar`, { headers: UA }); items.push(...parseBing(await r.text()).map((x) => ({ ...x, q })));
}
const recent = items.filter((i) => Date.now() - i.time < 36 * 3600e3);
console.log("ARTICLES", recent.length);
recent.slice(0, 30).forEach((i) => console.log(" T", i.q.slice(0, 12), "|", i.source, "|", i.title.slice(0, 80)));
const KW = ["الدواجن", "الفراخ", "اللحوم", "لحم", "البيض", "كرتونة", "زيت الذرة", "الأرز السائب"];
let n = 0;
for (const i of recent.filter((x) => /أسعار/.test(x.title)).slice(0, 8)) {
  try {
    const h = await (await fetch(i.url, { headers: UA, signal: AbortSignal.timeout(15000) })).text();
    const txt = h.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, " ").replace(/<[^>]+>/g, " ").replace(/&nbsp;|\s+/g, " ");
    console.log("ART", i.source, i.url.slice(0, 80));
    for (const k of KW) { const p = txt.indexOf(k); if (p >= 0) console.log("   ", k, "=>", txt.slice(p, p + 110)); }
    if (++n >= 6) break;
  } catch (e) { console.log("ART ERR", e.message); }
}
