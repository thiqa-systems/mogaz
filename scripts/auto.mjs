// تحديث آلي بدون ذكاء اصطناعي: أسعار الطعام، مؤشرات مصر (التضخم والفائدة)، واتجاهات الوظائف.
// كل رقم جديد يمر بفحوص: نطاق منطقي، وعدم القفز بعيداً عن القيمة السابقة، واتفاق أكثر من مصدر. لو فشل الفحص نحتفظ بالقيمة القديمة.
import { decode, parseDate } from "./update.mjs";

const UA = { "user-agent": "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36", "accept-language": "ar,en;q=0.8" };
const AR_DIGITS = (s) => s.replace(/[٠-٩]/g, (d) => d.charCodeAt(0) - 0x660).replace(/٫/g, ".");
const toNum = (s) => parseFloat(AR_DIGITS(String(s)).replace(",", "."));

// روابط المقالات تأتي من نتائج بحث، فنقبل https لمواقع عامة فقط، ونحد حجم الصفحة
const MAX_BYTES = 3e6;
function publicUrl(u) {
  let x; try { x = new URL(u); } catch { return false; }
  if (x.protocol !== "https:") return false;
  const h = x.hostname;
  return !(h === "localhost" || /^\d+\.\d+\.\d+\.\d+$/.test(h) || h.includes(":") || /\.(local|internal|lan)$/.test(h));
}
async function getText(url, ms = 15000) {
  if (!publicUrl(url)) throw new Error("blocked url");
  const res = await fetch(url, { headers: UA, signal: AbortSignal.timeout(ms), redirect: "follow" });
  if (!res.ok) throw new Error("HTTP " + res.status);
  if (!publicUrl(res.url || url)) throw new Error("blocked redirect");
  if (+res.headers.get("content-length") > MAX_BYTES) throw new Error("too large");
  const reader = res.body.getReader(); const chunks = []; let n = 0;
  for (;;) { const { done, value } = await reader.read(); if (done) break; n += value.length; if (n > MAX_BYTES) { reader.cancel(); throw new Error("too large"); } chunks.push(value); }
  return new TextDecoder().decode(Buffer.concat(chunks));
}

// خلاصة بنج: العنوان والوصف والرابط الحقيقي والتاريخ والمصدر
export function parseBing(xml) {
  const out = [];
  for (const b of xml.match(/<item[\s>][\s\S]*?<\/item>/gi) || []) {
    const g = (n) => { const m = b.match(new RegExp(`<${n}(?:\\s[^>]*)?>([\\s\\S]*?)</${n}>`, "i")); return m ? decode(m[1]) : ""; };
    let url = g("link");
    try { const real = new URL(url).searchParams.get("url"); if (real) url = real; } catch {}
    out.push({ title: g("title"), desc: g("description"), url, source: g("News:Source"), time: parseDate(g("pubDate")) });
  }
  return out;
}
const bing = (q) => `https://www.bing.com/news/search?q=${encodeURIComponent(q)}&format=rss&cc=EG&setlang=ar`;
const google = (q) => `https://news.google.com/rss/search?q=${encodeURIComponent(q)}&hl=ar&gl=EG&ceid=EG:ar`;
function parseGoogle(xml) {
  const out = [];
  for (const b of xml.match(/<item[\s>][\s\S]*?<\/item>/gi) || []) {
    const g = (n) => { const m = b.match(new RegExp(`<${n}(?:\\s[^>]*)?>([\\s\\S]*?)</${n}>`, "i")); return m ? decode(m[1]) : ""; };
    const source = g("source");
    let title = g("title"); if (source && title.endsWith(" - " + source)) title = title.slice(0, -(source.length + 3));
    out.push({ title, desc: "", url: g("link"), source, time: parseDate(g("pubDate")) });
  }
  return out;
}
const median = (a) => { const s = [...a].sort((x, y) => x - y); const m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const cairoDate = (ms = Date.now()) => new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Cairo" }).format(new Date(ms));

// ---------------- أسعار الطعام ----------------
// المقالات اليومية «أسعار السلع الأساسية اليوم» تنقل متوسطات بوابة أسعار السلع (مركز المعلومات بمجلس الوزراء)
const FOOD_RULES = {
  rice:       { re: /الأرز المعبأ/,                min: 15, max: 90 },
  rice_loose: { re: /الأرز السائب/,                min: 12, max: 80 },
  sugar:      { re: /السكر (?:المعبأ|الأبيض)/,      min: 18, max: 90 },
  flour:      { re: /الدقيق المعبأ/,               min: 12, max: 80 },
  pasta:      { re: /المكرونة المعبأة/,             min: 12, max: 80 },
  beans:      { re: /الفول المعبأ(?! المجروش)/,     min: 25, max: 160 },
  lentils:    { re: /العدس المعبأ/,                min: 25, max: 170 },
  sunoil:     { re: /زيت عباد الشمس/,              min: 45, max: 220 },
  cornoil:    { re: /زيت الذرة/,                   min: 55, max: 260 },
  chicken:    { re: /الدواجن الطازجة|الدواجن/,      min: 45, max: 260 },
  meat:       { re: /اللحوم الطازجة|اللحوم البقري/, min: 200, max: 900 },
  egg:        { re: /البيض البلدي/,                min: 2, max: 12, carton: 30 },
};
// يبحث عن أول رقم بعد اسم السلعة (خلال مسافة قصيرة) متبوع بكلمة جنيه
export function extractFood(text) {
  const t = AR_DIGITS(text).replace(/\s+/g, " ");
  const found = {};
  for (const [id, r] of Object.entries(FOOD_RULES)) {
    const re = new RegExp("(?:" + r.re.source + ")[^\\d]{0,40}?(\\d{1,4}(?:[.,]\\d{1,2})?)\\s*جنيه", "g");
    let m;
    while ((m = re.exec(t))) {
      let v = toNum(m[1]);
      const ctx = t.slice(Math.max(0, m.index - 30), m.index + m[0].length + 20);
      if (r.carton && v > r.max && /كرتون|30 بيضة/.test(ctx)) v = v / r.carton;
      if (v >= r.min && v <= r.max) { found[id] = v; break; }
    }
  }
  return found;
}
function articleText(html) {
  const body = html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, " ");
  const ps = body.match(/<(p|li|td|h2|h3|strong)[^>]*>[\s\S]*?<\/\1>/gi) || [];
  return decode(ps.join(" \n "));
}

export async function updateFood(prev, base, log = console.log) {
  const now = Date.now();
  const items = [];
  for (const q of ["أسعار السلع الأساسية اليوم", "أسعار السلع الغذائية اليوم مصر", "أسعار السلع اليوم الأرز السكر الزيت", "بوابة أسعار السلع مجلس الوزراء اليوم", "خريطة الأسعار اليوم مصراوي", "سعر الأرز والسكر والسلع الأساسية اليوم", "أسعار الدواجن واللحوم والبيض اليوم مجلس الوزراء"]) {
    try { items.push(...parseBing(await getText(bing(q)))); } catch (e) { log("food bing:", e.message); }
  }
  const seen = new Set();
  const cands = items.filter((i) => /أسعار (?:السلع|المواد الغذائية)|خريطة الأسعار|سعر الأرز والسكر|الدواجن (?:و|و)?(?:اللحوم|البيض)/.test(i.title) && now - i.time < 48 * 3600e3 && !seen.has(i.url) && seen.add(i.url))
    .sort((a, b) => b.time - a.time).slice(0, 12);
  log(`food: ${cands.length} candidate articles`);
  const per = {}; const used = [];
  for (const c of cands) {
    try {
      const html = await getText(c.url);
      const text = articleText(html);
      // نقبل فقط المقالات اللي بتنقل متوسطات بوابة الأسعار الرسمية، مش أسعار سوق أو مزرعة متفرقة
      if (!/مركز المعلومات|بوابة الأسعار|بوابة أسعار/.test(text)) { log(`  skip (no official source) · ${c.source}`); continue; }
      let f = extractFood(text);
      // بعض المواقع تكتب الأسعار خارج الفقرات: نجرّب نص الصفحة كله
      if (Object.keys(f).length < 5) { const all = extractFood(decode(html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, " ").replace(/<[^>]+>/g, " "))); if (Object.keys(all).length > Object.keys(f).length) f = all; }
      const n = Object.keys(f).length;
      log(`  ${n} items · ${c.source} · ${c.url.slice(0, 90)}`);
      if (n < 5) continue;
      used.push({ source: c.source, url: c.url });
      for (const [k, v] of Object.entries(f)) (per[k] ||= []).push(v);
    } catch (e) { log(`  fail ${c.source}: ${e.message}`); }
  }
  if (!used.length) return { food: prev, status: { ok: false, at: new Date(now).toISOString(), error: "no usable article" } };
  const prevById = Object.fromEntries((prev?.items || base.items).map((x) => [x.id, x]));
  let changed = 0;
  const out = base.items.map((b) => {
    const old = prevById[b.id] || b;
    const vals = per[b.id];
    if (!vals?.length) return { ...b, price: old.price, asOf: old.asOf || prev?.asOf || base.asOf };
    // 3 مصادر أو أكثر: الوسيط. أقل من كده: الأقرب للسعر السابق (عشان مقال شاذ ميغيّرش الرقم)
    const v = +(vals.length >= 3 || !old.price ? median(vals) : vals.reduce((a, b) => (Math.abs(b - old.price) < Math.abs(a - old.price) ? b : a))).toFixed(2);
    if (old.price && Math.abs(v - old.price) / old.price > 0.15) { log(`  reject ${b.id}: ${old.price} → ${v}`); return { ...b, price: old.price, asOf: old.asOf || prev?.asOf || base.asOf }; }
    if (v !== old.price) changed++;
    return { ...b, price: v, asOf: cairoDate(now) };
  });
  const fresh = out.filter((x) => x.asOf === cairoDate(now)).length;
  const food = { asOf: fresh >= 5 ? cairoDate(now) : (prev?.asOf || base.asOf), source: { ...base.source, url: used[0].url }, sources: used.map((u) => u.source), auto: true, items: out };
  return { food, status: { ok: true, at: new Date(now).toISOString(), articles: used.length, items: fresh, changed } };
}

// ---------------- مؤشرات مصر ----------------
const AR_MONTHS = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];
const EN_MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const PCT = "(\\d{1,2}(?:[.,]\\d{1,2})?)\\s?(?:%|٪|في المائة|بالمئة)";
export function extractIndicators(text) {
  const t = AR_DIGITS(text).replace(/\s+/g, " ");
  const r = {};
  let m;
  // تضخم المدن (الحضر) تحديداً، وليس إجمالي الجمهورية
  if ((m = t.match(new RegExp("التضخم(?! الأساسي)[^%٪\\d.]{0,30}?(?:مدن|المدن|للمدن|الحضر)[^%٪\\d]{0,70}?" + PCT)))) r.headline = toNum(m[1]);
  if ((m = t.match(new RegExp("التضخم الأساسي[^%٪\\d]{0,45}?" + PCT)))) r.core = toNum(m[1]);
  if ((m = t.match(new RegExp("الإيداع والإقراض[^%٪\\d]{0,60}?" + PCT + "\\s*(?:و|،|,)\\s*" + PCT)))) { r.dep = toNum(m[1]); r.lend = toNum(m[2]); }
  else if ((m = t.match(new RegExp("(?:عائد|فائدة) الإيداع[^%٪\\d]{0,40}?" + PCT + "[^%٪]{0,60}?الإقراض[^%٪\\d]{0,30}?" + PCT)))) { r.dep = toNum(m[1]); r.lend = toNum(m[2]); }
  const mo = AR_MONTHS.findIndex((x) => t.includes("شهر " + x) || t.includes("خلال " + x) || t.includes("في " + x));
  if (mo >= 0) r.month = mo;
  return r;
}
const BOUNDS = { headline: [0, 60], core: [0, 60], dep: [3, 40], lend: [3, 40] };

export async function updateIndicators(prevAuto = {}, log = console.log, trusted = [], windowH = 72) {
  const now = Date.now();
  const items = [];
  const queries = [["b", "معدل التضخم السنوي مصر"], ["b", "التضخم الأساسي البنك المركزي"], ["b", "البنك المركزي سعر الفائدة الإيداع والإقراض"],
    ["g", `"التضخم السنوي" مصر when:${Math.ceil(windowH / 24)}d`], ["g", `"لليلة واحدة" البنك المركزي المصري when:${Math.ceil(windowH / 24)}d`]];
  for (const [k, q] of queries) {
    try { items.push(...(k === "b" ? parseBing(await getText(bing(q))) : parseGoogle(await getText(google(q))))); } catch (e) { log("ind feed:", e.message); }
  }
  // مصادر مصرية موثوقة فقط (من trusted في feeds.json)، حتى لا نأخذ تضخم دولة أخرى
  const recent = items.filter((i) => now - i.time < windowH * 3600e3 && (!trusted.length || trusted.some((t) => (i.source || "").includes(t))));
  const votes = {}; // key -> value -> Set(sources)
  for (const i of recent) {
    const r = extractIndicators(i.title + " . " + i.desc);
    for (const k of ["headline", "core", "dep", "lend"]) {
      if (r[k] == null || r[k] < BOUNDS[k][0] || r[k] > BOUNDS[k][1]) continue;
      ((votes[k] ||= {})[r[k]] ||= { src: new Set(), month: [] }).src.add(i.source || new URL(i.url).hostname);
      if (r.month != null) votes[k][r[k]].month.push(r.month);
    }
  }
  const out = { ...prevAuto };
  for (const [k, byVal] of Object.entries(votes)) {
    // الأولوية للقيمة المؤكدة من مصدرين على الأقل والأحدث شهراً، ثم الأكثر مصادر
    const mon = (x) => (x.month.length ? median(x.month) : -1);
    const best = Object.entries(byVal).sort((a, b) => (b[1].src.size >= 2) - (a[1].src.size >= 2) || mon(b[1]) - mon(a[1]) || b[1].src.size - a[1].src.size)[0];
    const [val, info] = best;
    log(`ind ${k}: ${val}% from ${info.src.size} sources (${[...info.src].slice(0, 4).join(", ")})`);
    if (info.src.size < 2) continue; // نحتاج مصدرين على الأقل
    const v = +val, old = prevAuto[k]?.value;
    if (old === v) { out[k] = { ...prevAuto[k], checked: new Date(now).toISOString() }; continue; }
    const month = info.month.length ? median(info.month) : null;
    out[k] = { value: v, prev: old ?? null, month, at: new Date(now).toISOString(), checked: new Date(now).toISOString(), sources: [...info.src].slice(0, 3) };
  }
  return { auto: out, status: { ok: true, at: new Date(now).toISOString(), headlines: recent.length } };
}

// يطبّق القيم الآلية على عناصر indicators.json (المطابقة بالاسم)
export function applyIndicators(items, auto) {
  const map = { "التضخم السنوي (المدن)": "headline", "التضخم الأساسي": "core", "فائدة الإيداع لليلة واحدة": "dep", "فائدة الإقراض لليلة واحدة": "lend" };
  return items.map((it) => {
    let a = auto[map[it.name]];
    if (!a || a.value == null) return it;
    const base = parseFloat(String(it.value).replace(/[^\d.]/g, ""));
    if (a.value === base && !a.prev) return it;
    // في يناير تكون أرقام ديسمبر عن السنة السابقة
    const atD = new Date(a.at), yr = atD.getUTCFullYear() - (a.month != null && a.month > atD.getUTCMonth() ? 1 : 0);
    a = { ...a, prev: a.prev ?? (a.value !== base && isFinite(base) ? base : null) };
    const dir = a.prev == null ? "" : a.value < a.prev ? "نزولاً من " : a.value > a.prev ? "صعوداً من " : "دون تغيير عن ";
    const dirEn = a.prev == null ? "" : a.value < a.prev ? "down from " : a.value > a.prev ? "up from " : "unchanged from ";
    const isRate = /فائدة/.test(it.name);
    const when = a.month != null && !isRate ? `${AR_MONTHS[a.month]} ${yr}` : `تحديث ${new Date(a.at).toLocaleDateString("ar-EG", { timeZone: "Africa/Cairo", day: "numeric", month: "long" })}`;
    const whenEn = a.month != null && !isRate ? `${EN_MONTHS[a.month]} ${yr}` : `updated ${new Date(a.at).toLocaleDateString("en-GB", { timeZone: "Africa/Cairo", day: "numeric", month: "short" })}`;
    return { ...it, value: a.value + "%", note: when + (dir ? `، ${dir}${a.prev}%` : ""), note_en: whenEn + (dirEn ? `, ${dirEn}${a.prev}%` : ""), auto: true };
  });
}

// ---------------- اتجاهات الوظائف ----------------
// عدّ المهن في عناوين الوظائف خلال آخر 30 يوماً
export const OCC = [
  ["محاسب", "Accountants", /محاسب/], ["مهندس", "Engineers", /مهندس/], ["سائق", "Drivers", /سائق/], ["مبيعات", "Sales", /مبيعات|مندوب/],
  ["فني", "Technicians", /فني|فنيين|فنيون/], ["عمال", "Workers", /عامل|عمال/], ["تمريض", "Nurses", /ممرض|تمريض/], ["أطباء", "Doctors", /طبيب|أطباء/],
  ["معلمين", "Teachers", /معلم|مدرس/], ["أمن", "Security", /أمن|حراسة/], ["خدمة عملاء", "Customer service", /خدمة عملاء|كول سنتر|خدمة العملاء/],
  ["برمجة", "Software & IT", /مبرمج|مطور|برمجيات|تكنولوجيا المعلومات/], ["صيدلة", "Pharmacists", /صيدل/], ["إداريين", "Administrative", /إداري|سكرتير/],
  ["حرفيين", "Craftsmen", /كهربائي|سباك|نجار|حداد|لحام|ميكانيكي/], ["طهاة", "Cooks & F&B", /شيف|طباخ|مطعم|فندق/], ["مخازن", "Warehouse", /مخازن|أمين مخزن/],
  ["خريجين", "Graduates", /خريج|حديثي التخرج/], ["للعمل بالخارج", "Jobs abroad", /بالخارج|للعمل في (?:السعودية|الإمارات|قطر|الكويت|اليونان|إيطاليا|ألمانيا)|خارج مصر/],
];
// للتوفير في حجم data.json: كل إعلان يُحفظ بمفتاح قصير [يوم، أرقام المهن]
const h36 = (u) => { let h = 2166136261; for (let i = 0; i < u.length; i++) h = Math.imul(h ^ u.charCodeAt(i), 16777619); return (h >>> 0).toString(36); };
export function jobTrends(prev = {}, jobItems = [], now = Date.now()) {
  const day = (ms) => Math.floor(ms / 86400e3);
  const seen = {};
  for (const [k, v] of Object.entries(prev.seen || {})) if (Array.isArray(v)) seen[k] = v; // الشكل القديم يُتجاهل
  for (const i of jobItems) {
    const k = h36(i.url);
    if (seen[k]) continue;
    const tags = OCC.map(([, , re], idx) => (re.test(i.title) ? idx : -1)).filter((x) => x >= 0);
    seen[k] = [day(Date.parse(i.time) || now), ...tags];
  }
  const today = day(now);
  const keep = Object.entries(seen).filter(([, v]) => today - v[0] <= 30).sort((a, b) => b[1][0] - a[1][0]).slice(0, 1500);
  const counts = {};
  keep.forEach(([, v]) => v.slice(1).forEach((i) => (counts[i] = (counts[i] || 0) + 1)));
  const top = OCC.map(([ar, en], i) => ({ ar, en, n: counts[i] || 0 })).filter((x) => x.n).sort((a, b) => b.n - a.n).slice(0, 12);
  return { seen: Object.fromEntries(keep), top, total: keep.length, since: keep.length ? new Date(Math.min(...keep.map(([, v]) => v[0])) * 86400e3).toISOString() : null };
}
