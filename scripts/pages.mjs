// صفحات ثابتة خفيفة لمحركات البحث، بتتولّد مع كل تحديث:
//   /gold/     سعر الذهب اليوم في مصر
//   /dollar/   سعر الدولار والعملات اليوم في مصر
//   /ai-jobs/  وظائف تدريب الذكاء الاصطناعي بالعربي عن بُعد
// + sitemap.xml. كل صفحة فيها زرار يفتح التطبيق في القسم المناسب.
import { readFile, writeFile, mkdir } from "node:fs/promises";

const SITE = "https://thiqa-systems.github.io/mogaz/";
const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const num = (v, d = 2) => Number(v).toLocaleString("en-US", { maximumFractionDigits: d, minimumFractionDigits: v >= 1000 ? 0 : Math.min(d, 2) });
const dateAr = (iso) => new Date(iso).toLocaleString("ar-EG-u-nu-latn", { timeZone: "Africa/Cairo", dateStyle: "full", timeStyle: "short" });
const dayAr = (iso) => new Date(iso).toLocaleDateString("ar-EG-u-nu-latn", { timeZone: "Africa/Cairo", day: "numeric", month: "long", year: "numeric" });

function spark(points, w = 640, h = 140) {
  const v = (points || []).map((p) => p[1]).filter((x) => typeof x === "number");
  if (v.length < 3) return "";
  const lo = Math.min(...v), hi = Math.max(...v), r = hi - lo || 1;
  const xy = v.map((y, i) => [(i / (v.length - 1)) * w, h - 8 - ((y - lo) / r) * (h - 16)]);
  const d = xy.map((p, i) => (i ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1)).join(" ");
  const up = v.at(-1) >= v[0];
  const c = up ? "#0F6B6B" : "#B4452F";
  return `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="رسم بياني لآخر ${v.length} يوم" preserveAspectRatio="none"><path d="${d} L${w} ${h} L0 ${h}Z" fill="${c}" opacity=".1"/><path d="${d}" fill="none" stroke="${c}" stroke-width="2.5" vector-effect="non-scaling-stroke"/></svg>`;
}

function page({ path, title, desc, h1, updated, body, hash }) {
  const url = SITE + path;
  return `<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url}">
<meta property="og:type" content="website"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${url}"><meta property="og:image" content="${SITE}icons/mogaz-512-v3.png"><meta property="og:locale" content="ar_EG">
<meta name="theme-color" content="#0A4F52">
<link rel="icon" href="../icons/favicon-v3.png"><link rel="apple-touch-icon" href="../icons/apple-touch-icon-v3.png">
<link rel="manifest" href="../manifest.webmanifest">
<style>
:root{--bg:#F3F1EC;--s:#fff;--ink:#14232A;--mu:#5F6E75;--ln:#E4DFD6;--ac:#0F6B6B;--up:#0F6B6B;--dn:#B4452F}
@media (prefers-color-scheme:dark){:root{--bg:#0C1518;--s:#142126;--ink:#E8EEF0;--mu:#97A8AF;--ln:#24353C;--ac:#5CC7BD;--up:#5CC7BD;--dn:#F08A6E}}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.75 system-ui,"Segoe UI",Tahoma,"Noto Sans Arabic",sans-serif}
header{background:#0A4F52;color:#fff;padding:18px 16px}header a{color:#fff;text-decoration:none;font-weight:700;font-size:20px}
main{max-width:720px;margin:0 auto;padding:16px}h1{font-size:24px;line-height:1.4;margin:8px 0 4px}.up{color:var(--up)}.dn{color:var(--dn)}
.mu{color:var(--mu);font-size:14px}.card{background:var(--s);border:1px solid var(--ln);border-radius:16px;padding:14px 16px;margin:14px 0}
table{width:100%;border-collapse:collapse}td,th{padding:10px 4px;border-bottom:1px solid var(--ln);text-align:right}td.v{text-align:left;font-weight:700;font-variant-numeric:tabular-nums;white-space:nowrap}td.v small{font-weight:500;color:var(--mu)}.ch{display:block;font-size:13.5px;font-weight:600}
tr:last-child td{border-bottom:0}svg{width:100%;height:140px;display:block}
.cta{display:block;text-align:center;background:var(--ac);color:#fff;border-radius:14px;padding:14px;font-weight:700;text-decoration:none;margin:18px 0}
.job{display:block;color:inherit;text-decoration:none;padding:10px 0;border-bottom:1px solid var(--ln)}.job:last-child{border-bottom:0}.job b{display:block}
nav.more a{display:inline-block;margin:4px 0 4px 12px;color:var(--ac)}footer{max-width:720px;margin:0 auto;padding:8px 16px 32px;font-size:13px;color:var(--mu)}
</style>
</head>
<body>
<header><a href="../">موجز</a></header>
<main>
<h1>${esc(h1)}</h1>
<p class="mu">آخر تحديث: ${esc(dateAr(updated))} · بيتحدّث تلقائياً كل 10 دقايق</p>
${body}
<a class="cta" href="../?utm_source=seo#${hash}">افتح تطبيق موجز – أسعار وأخبار ووظائف لحظة بلحظة</a>
<nav class="more">صفحات تانية: <a href="../gold/">سعر الذهب اليوم</a><a href="../dollar/">سعر الدولار اليوم</a><a href="../ai-jobs/">وظائف تدريب الذكاء الاصطناعي</a></nav>
</main>
<footer>موجز: أخبار مصر والأسعار والوظائف في مكان واحد. الأرقام استرشادية من مصادر عامة، وراجع المصدر الرسمي قبل أي قرار.</footer>
<script data-goatcounter="https://mogaz.goatcounter.com/count" async src="https://gc.zgo.at/count.js"></script>
</body>
</html>
`;
}

function rows(markets, ids, labels) {
  return ids.map((id) => {
    const m = markets.find((x) => x.id === id); if (!m) return "";
    const ch = typeof m.change === "number" && m.change !== 0 ? `<span class="ch ${m.change > 0 ? "up" : "dn"}" dir="ltr">${m.change > 0 ? "▲ +" : "▼ −"}${Math.abs(m.change).toFixed(2)}%</span>` : "";
    return `<tr><td>${esc(labels[id] || m.name)}</td><td class="v"><bdi dir="ltr">${num(m.value)}</bdi> <small>${esc(m.unit)}</small>${ch}</td></tr>`;
  }).join("");
}

export async function buildPages(data, hist, root) {
  const m = data.markets || [], up = data.updated;
  const g21 = m.find((x) => x.id === "gold21"), usd = m.find((x) => x.id === "usdegp");
  const pages = [];
  if (g21) pages.push(["gold/", page({
    path: "gold/", hash: "prices", updated: up,
    title: `سعر الذهب اليوم في مصر ${dayAr(up)} – عيار 21 بـ ${num(g21.value, 0)} جنيه | موجز`,
    desc: `سعر جرام الذهب عيار 21 اليوم في مصر ${num(g21.value, 0)} جنيه تقريباً، مع عيار 24 و18 والجنيه الذهب وسعر الأونصة عالمياً. بيتحدّث كل 10 دقايق.`,
    h1: `سعر الذهب اليوم في مصر`,
    body: `<div class="card"><table>${rows(m, ["gold21", "gold24", "gold18", "goldpound", "gold"], { gold21: "جرام عيار 21", gold24: "جرام عيار 24", gold18: "جرام عيار 18", goldpound: "الجنيه الذهب (8 جرام عيار 21)", gold: "الأونصة عالمياً" })}</table></div>
<div class="card"><b>عيار 21 – آخر 3 شهور</b>${spark((hist?.daily?.gold21 || []).slice(-90))}</div>
<div class="card"><p>الأسعار دي <b>تقديرية</b>: محسوبة من سعر الأونصة العالمي وسعر الدولار في البنوك، من غير المصنعية أو فرق سعر السوق المحلي. سعر المحل بيكون أعلى شوية حسب المصنعية والدمغة.</p><p>عاوز تحسب قيمة دهبك أو المصنعية؟ استخدم <a href="../?utm_source=seo#calc">حاسبة الذهب في موجز</a>.</p></div>`,
  })]);
  if (usd) pages.push(["dollar/", page({
    path: "dollar/", hash: "prices", updated: up,
    title: `سعر الدولار اليوم في مصر ${dayAr(up)} – ${num(usd.value)} جنيه | موجز`,
    desc: `سعر الدولار اليوم في مصر ${num(usd.value)} جنيه، مع اليورو والريال السعودي والدرهم الإماراتي والدينار الكويتي والإسترليني. بيتحدّث كل 10 دقايق.`,
    h1: `سعر الدولار والعملات اليوم في مصر`,
    body: `<div class="card"><table>${rows(m, ["usdegp", "euregp", "saregp", "aedegp", "kwdegp", "gbpegp"], {})}</table></div>
<div class="card"><b>الدولار – آخر 3 شهور</b>${spark((hist?.daily?.usdegp || []).slice(-90))}</div>
<div class="card"><p>السعر هو متوسط سعر الصرف الرسمي. الريال والدرهم محسوبين من سعر الدولار لأنهم مربوطين بيه. حوّل أي مبلغ بين العملات من <a href="../?utm_source=seo#calc">حاسبة العملات في موجز</a>.</p></div>`,
  })]);

  let featured = [];
  try { featured = JSON.parse(await readFile(new URL("jobs.json", root), "utf8")).aiTraining?.featured || []; } catch {}
  const ar = (data.aiJobs?.items || []).filter((x) => x.arabic);
  const okUrl = (u) => { try { return new URL(u).protocol === "https:"; } catch { return false; } };
  const job = (j) => !okUrl(j.url) ? "" : `<a class="job" href="${esc(j.url)}" rel="noopener" target="_blank"><b>${esc(j.title)}</b><span class="mu">${esc(j.company)}${j.loc ? " · " + esc(j.loc) : ""}${j.pay ? " · " + esc(j.pay) : ""}</span></a>`;
  pages.push(["ai-jobs/", page({
    path: "ai-jobs/", hash: "jobs", updated: data.aiJobs?.at || up,
    title: `وظائف تدريب الذكاء الاصطناعي بالعربي عن بُعد (${ar.length + featured.length} وظيفة) | موجز`,
    desc: "وظائف تدريب وتقييم نماذج الذكاء الاصطناعي باللغة العربية من البيت: Mercor وTuring وmicro1 وOutlier وغيرهم. القائمة بتتحدّث تلقائياً كل نص ساعة.",
    h1: "وظائف تدريب الذكاء الاصطناعي بالعربي – شغل من البيت",
    body: `<div class="card"><p>شركات الذكاء الاصطناعي محتاجة متحدثين عرب ومتخصصين (طب، قانون، برمجة، مالية…) يقيّموا ويصححوا إجابات النماذج. الشغل عن بُعد وبالساعة وبالدولار.</p></div>
${featured.length ? `<div class="card"><b>فرص مختارة</b>${featured.filter((f) => f.arabic !== false).map(job).join("")}</div>` : ""}
<div class="card"><b>أحدث الوظائف العربية</b>${ar.slice(0, 25).map(job).join("") || "<p class='mu'>مفيش وظائف عربية مفتوحة دلوقتي، ارجع بعد شوية.</p>"}</div>
<div class="card"><p>القائمة الكاملة (أكتر من ${data.aiJobs?.items?.length || 0} وظيفة) ونصايح التقديم والمنصات في <a href="../?utm_source=seo#jobs">قسم الوظائف في تطبيق موجز</a>.</p></div>`,
  })]);

  for (const [dir, html] of pages) {
    await mkdir(new URL(dir, root), { recursive: true });
    await writeFile(new URL(dir + "index.html", root), html);
  }
  const day = String(up).slice(0, 10);
  const urls = ["", "gold/", "dollar/", "ai-jobs/"].map((p) => `<url><loc>${SITE}${p}</loc><lastmod>${day}</lastmod><changefreq>${p ? "hourly" : "daily"}</changefreq></url>`).join("");
  await writeFile(new URL("sitemap.xml", root), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>\n`);
}
