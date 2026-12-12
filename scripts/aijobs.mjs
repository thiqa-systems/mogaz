// وظائف تدريب الذكاء الاصطناعي (عن بُعد) من واجهات الوظائف العامة الرسمية للشركات: Greenhouse وLever وAshby.
// هذه واجهات مخصصة لعرض الوظائف على مواقع أخرى. الأولوية للوظائف العربية والمفتوحة لمصر.
const UA = { "user-agent": "Mozilla/5.0 (compatible; mogaz-bot; +https://thiqa-systems.github.io/mogaz/)", accept: "application/json" };

// [نوع اللوحة، اسمها، الاسم الظاهر، كل الوظائف تدريب ذكاء اصطناعي؟]
// تصنيف الوظيفة من عنوانها: تصوير وفيديو / صوت / خبراء / تقييم وكتابة
export function jobCat(title = "") {
  const t = title.toLowerCase();
  if (/egocentric|first.?person|\bpov\b|head.?mount|headstrap|head strap|wearable|smart glasses/.test(t)) return "pov";
  if (/video|photo|image|camera|selfie|filming|picture|face motion/.test(t)) return "media";
  if (/voice|audio|speech|recording|transcri|pronunciation|accent|conversation partner|podcast|call/.test(t)) return "voice";
  if (/attorney|lawyer|legal|law\b|medical|doctor|physician|nurse|pharma|finance|accountant|engineer|software|coding|developer|physics|chemistry|biology|math|phd|expert/.test(t)) return "expert";
  return "eval";
}

export const BOARDS = [
  ["gh", "agency", "Meridial (Invisible)", true],
  ["lever", "weloglobal", "Welo Data", true],
  ["ashby", "mercor", "Mercor", true],
  ["gh", "scaleai", "Scale AI", false],
  ["gh", "prolific", "Prolific", false],
  ["gh", "toloka", "Toloka", false],
  ["gh", "invisibletech", "Invisible", false],
  ["gh", "turing", "Turing", false],
  ["ashby", "handshake", "Handshake AI", false],
  ["lever", "rws", "RWS TrainAI", false],
  ["ashby", "cohere", "Cohere", false],
  ["levereu", "lionbridge", "Lionbridge AI", false],
  ["rippling", "perle", "Perle", true],
];
const AI_RE = /trainer|annotat|evaluat|rlhf|label(?:l)?ing|linguist|language (?:expert|specialist)|red.?team|rater|contributor|freelance|transcri|dialect|tutor|ai (?:expert|specialist|data)|data (?:specialist|contributor|collection)|expert\b|voice|audio|speech|recording|conversation partner|voice actor|video|photo|image collection|selfie|egocentric/i;
const STAFF_RE = /\b(?:technical staff|manager|director|head of|recruit|account executive|engineering manager|vp|chief|counsel|sales|marketing|finance|people|talent|operations lead)\b/i;
// وظائف «للجميع»: عن بُعد عالمياً وبدون لغة أخرى غير الإنجليزية أو العربية
const REMOTE_RE = /remote|world ?wide|anywhere|global/i;
const OTHER_LANG_RE = /japanese|korean|chinese|mandarin|cantonese|spanish|portuguese|brazil|latin america|mexic|french|german|italian|dutch|russian|turkish|hindi|urdu|bengali|bangla|indonesian|thai|vietnamese|polish|serbian|swedish|norwegian|danish|finnish|greek|hebrew|persian|farsi|malay|tagalog|filipino|swahili|ukrainian|czech|romanian|hungarian|tamil|telugu|marathi|gujarati|punjabi|kannada|malayalam|catalan|croatian|slovak|bulgarian|lithuanian|latvian|estonian|slovenian|amharic|yoruba|hausa|zulu|afrikaans|assamese|bosnian|icelandic|kyrgyz|kazakh|uzbek|azerbaijani|armenian|georgian|albanian|macedonian|mongolian|nepali|sinhala|sinhalese|khmer|lao\b|burmese|pashto|somali|igbo|xhosa|maltese|welsh|irish|basque|galician|luxembourgish|belarusian|tajik|turkmen|uyghur|kurdish|odia|oriya|sindhi|cebuano|javanese|sundanese|quechua|tigrinya|oromo|kinyarwanda|lingala|wolof|shona|malagasy|yiddish|faroese|frisian|bulgarian|slovene/i;
// arabic = وظيفة عربية أو مفتوحة لمن في مصر
const AR_RE = /arab|egypt|عرب|مصر|cairo|alexandria|levant|gulf|khaleeji|hijazi|maghreb|mena|middle east/i;

function boardUrl(kind, org) {
  if (kind === "gh") return `https://boards-api.greenhouse.io/v1/boards/${org}/jobs`;
  if (kind === "lever") return `https://api.lever.co/v0/postings/${org}?mode=json`;
  if (kind === "levereu") return `https://api.eu.lever.co/v0/postings/${org}?mode=json`;
  if (kind === "rippling") return `https://api.rippling.com/platform/api/ats/v1/board/${org}/jobs`;
  return `https://api.ashbyhq.com/posting-api/job-board/${org}`;
}
export function boardPage(kind, org) {
  if (kind === "gh") return `https://job-boards.greenhouse.io/${org}`;
  if (kind === "lever") return `https://jobs.lever.co/${org}`;
  if (kind === "levereu") return `https://jobs.eu.lever.co/${org}`;
  if (kind === "rippling") return `https://ats.rippling.com/${org}/jobs`;
  return `https://jobs.ashbyhq.com/${org}`;
}
function normalize(kind, j) {
  if (kind === "gh") return { title: j.title, loc: j.location?.name || "", url: j.absolute_url, date: j.updated_at };
  if (kind === "lever" || kind === "levereu") return { title: j.text, loc: j.categories?.location || (j.workplaceType === "remote" ? "Remote" : ""), url: j.hostedUrl, date: j.createdAt ? new Date(j.createdAt).toISOString() : null };
  if (kind === "rippling") return { title: j.name, loc: j.workLocation?.label || "", url: j.url, date: null };
  return { title: j.title, loc: j.location || (j.isRemote ? "Remote" : ""), url: j.jobUrl, date: j.publishedAt };
}

export async function fetchAiJobs(log = console.log, prevItems = [], now = new Date().toISOString()) {
  const seenBefore = new Map((prevItems || []).map((x) => [x.url, x.seen]));
  const all = [], errors = [];
  for (const [kind, org, company, allAi] of BOARDS) {
    try {
      const r = await fetch(boardUrl(kind, org), { headers: UA, signal: AbortSignal.timeout(20000) });
      if (!r.ok) throw new Error("HTTP " + r.status);
      const j = await r.json();
      let list = kind === "lever" || kind === "levereu" ? j : kind === "rippling" ? (Array.isArray(j) ? j : j.items || []) : j.jobs || [];
      // Rippling بيكرر نفس الوظيفة لكل بلد: نخلي نسخة واحدة، ونفضّل نسخة مصر لو موجودة
      if (kind === "rippling") {
        const byUrl = new Map();
        for (const x of list) { const loc = x.workLocation?.label || ""; const cur = byUrl.get(x.url); if (!cur || (/egypt/i.test(loc) && !/egypt/i.test(cur.workLocation?.label || ""))) byUrl.set(x.url, x); }
        list = [...byUrl.values()];
      }
      let n = 0;
      for (const x of list) {
        const it = normalize(kind, x);
        if (!it.title || !/^https:\/\//.test(it.url || "")) continue;
        const text = it.title + " " + it.loc;
        const arabic = AR_RE.test(text) && !(OTHER_LANG_RE.test(it.title) && !AR_RE.test(it.title));
        const ai = allAi ? !STAFF_RE.test(it.title) : AI_RE.test(it.title) && !STAFF_RE.test(it.title);
        if (!ai) continue;
        if (!arabic && !(REMOTE_RE.test(it.loc) && !OTHER_LANG_RE.test(it.title + " " + it.loc))) continue; // الموقع نفسه لازم يكون عن بُعد عالمياً
        all.push({ title: it.title.trim().slice(0, 140), company, loc: String(it.loc).trim().slice(0, 60), url: it.url, date: it.date || null, arabic });
        n++;
      }
      log(`aijobs ${company}: ${n}/${list.length}`);
    } catch (e) { errors.push(company); log(`aijobs ${company} failed: ${e.message}`); }
  }
  // العربية أولاً ثم الأحدث، وحد أقصى للعدد حتى يبقى الملف صغيراً
  const seen = new Set();
  // أي رابط من مصدر خارجي لازم يكون https عادي (مفيش javascript: أو data: أو http)
  const okUrl = (u) => { try { return new URL(u).protocol === "https:"; } catch { return false; } };
  const items = all.filter((x) => okUrl(x.url) && typeof x.title === "string" && x.title.length < 300)
    .filter((x) => !seen.has(x.url) && seen.add(x.url))
    .sort((a, b) => (b.arabic - a.arabic) || (Date.parse(b.date) || 0) - (Date.parse(a.date) || 0));
  // seen: أول مرة الوظيفة ظهرت عندنا، عشان علامة «جديد» في التطبيق
  const hadSeen = (prevItems || []).some((x) => x.seen), prevUrls = new Set((prevItems || []).map((x) => x.url));
  items.forEach((x) => { x.cat = jobCat(x.title); x.seen = seenBefore.get(x.url) || (hadSeen && !prevUrls.has(x.url) ? now : x.date || now); });
  const arabic = items.filter((x) => x.arabic).slice(0, 40), other = items.filter((x) => !x.arabic).slice(0, 40);
  // قائمة الشركات: رابط صفحة وظايفها وعدد المفتوح عندها (كله، والعربي)
  const companies = BOARDS.map(([kind, org, company]) => ({ name: company, url: boardPage(kind, org),
    n: items.filter((x) => x.company === company).length, ar: items.filter((x) => x.company === company && x.arabic).length }))
    .filter((c) => !errors.includes(c.name));
  return { items: [...arabic, ...other], companies, counts: { arabic: items.filter((x) => x.arabic).length, total: items.length }, errors };
}
