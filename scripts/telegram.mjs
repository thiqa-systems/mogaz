// نشر تلقائي على قناة تليجرام. يشتغل بس لو السرّين TELEGRAM_BOT_TOKEN و TELEGRAM_CHAT_ID موجودين.
// - وظائف تدريب AI العربية الجديدة (3 على الأكثر كل دورة) + الوظائف المختارة بروابط الإحالة (مرة واحدة لكل وظيفة)
// - ملخص الأسعار الساعة 9 الصبح و9 بالليل بتوقيت القاهرة
import { readFile } from "node:fs/promises";

const APP = "https://thiqa-systems.github.io/mogaz/";
const link = (src) => `${APP}?utm_source=telegram&utm_medium=${src}`;
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const h36 = (s) => { let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) | 0; return (h >>> 0).toString(36); };
const fmt = (v) => Number(v).toLocaleString("en-US", { maximumFractionDigits: 2 });

async function send(token, chat, html) {
  const r = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: "POST", signal: AbortSignal.timeout(20000),
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ chat_id: chat, text: html, parse_mode: "HTML", disable_web_page_preview: true }),
  });
  const j = await r.json().catch(() => ({}));
  if (!j.ok) throw new Error(`telegram ${r.status} ${j.description || ""}`);
}

export function pricesMessage(markets) {
  const g = (id) => markets.find((m) => m.id === id);
  const line = (id, label, unit) => {
    const m = g(id); if (!m) return null;
    const ch = typeof m.change === "number" ? ` (${m.change > 0 ? "▲" : m.change < 0 ? "▼" : "•"} ${Math.abs(m.change).toFixed(2)}%)` : "";
    return `${label}: <b>${fmt(m.value)}</b> ${unit}${ch}`;
  };
  return ["📊 <b>أسعار اليوم في مصر</b>",
    line("usdegp", "💵 الدولار", "ج.م"), line("euregp", "💶 اليورو", "ج.م"), line("saregp", "🇸🇦 الريال", "ج.م"),
    line("gold21", "🟡 ذهب عيار 21", "ج.م/جرام"), line("gold24", "🟡 ذهب عيار 24", "ج.م/جرام"), line("goldpound", "🪙 الجنيه الذهب", "ج.م"),
    line("egx30", "📈 البورصة EGX30", "نقطة"),
    "", "<i>أسعار الذهب تقديرية بدون مصنعية.</i>", `التفاصيل والحاسبة: ${link("prices")}`].filter((x) => x !== null).join("\n");
}

export function jobMessage(j, featured) {
  return [featured ? "⭐ <b>فرصة مختارة – تدريب ذكاء اصطناعي</b>" : "🤖 <b>وظيفة تدريب ذكاء اصطناعي جديدة</b>",
    `<b>${esc(j.title)}</b>`, `🏢 ${esc(j.company)}${j.loc ? " · 📍 " + esc(j.loc) : ""}${j.pay ? " · 💰 " + esc(j.pay) : ""}`,
    `🔗 قدّم من هنا: ${esc(j.url)}`, "", `وظايف أكتر في تطبيق موجز: ${link("jobs")}`].join("\n");
}

export async function postTelegram(data, prev, env = process.env, now = new Date()) {
  const token = env.TELEGRAM_BOT_TOKEN, chat = env.TELEGRAM_CHAT_ID;
  const st = { posted: [], slots: {}, ...(prev.telegram || {}) };
  if (!token || !chat) return prev.telegram || undefined;

  let featured = [];
  try { featured = (JSON.parse(await readFile(new URL("../jobs.json", import.meta.url), "utf8")).aiTraining?.featured || []).filter((f) => f.arabic !== false).map((f) => ({ ...f, company: f.company || f.platform || "" })); } catch {}
  const jobs = [...featured.map((f) => ({ ...f, featured: true })), ...(data.aiJobs?.items || []).filter((x) => x.arabic)];
  const posted = new Set(st.posted);
  const first = !st.init; // أول تشغيل: نعلّم الموجود كمنشور من غير ما نغرق القناة
  let sent = 0;
  const okUrl = (u) => { try { return new URL(u).protocol === "https:"; } catch { return false; } };
  for (const j of jobs) {
    if (!okUrl(j.url)) continue;
    const k = h36(j.url);
    if (posted.has(k)) continue;
    if (first && !j.featured) { posted.add(k); continue; }
    if (sent >= 3) break;
    try { await send(token, chat, jobMessage(j, j.featured)); posted.add(k); sent++; } catch (e) { st.error = e.message; break; }
  }

  // ملخص الأسعار: 9 الصبح و9 بالليل بتوقيت القاهرة
  const hour = +now.toLocaleString("en-US", { timeZone: "Africa/Cairo", hour: "2-digit", hour12: false }) % 24;
  const day = now.toLocaleDateString("en-CA", { timeZone: "Africa/Cairo" });
  const slot = hour >= 21 ? "pm" : hour >= 9 ? "am" : null;
  if (slot && st.slots[slot] !== day && data.markets?.length) {
    try { await send(token, chat, pricesMessage(data.markets)); st.slots[slot] = day; } catch (e) { st.error = e.message; }
  }
  if (st.error) st.error = String(st.error).split(token).join("***").slice(0, 200);
  return { ...st, init: true, posted: [...posted].slice(-400), at: now.toISOString(), sent };
}
