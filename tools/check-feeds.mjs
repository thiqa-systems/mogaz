// تشخيص مؤقت: فحص واجهات الوظائف العامة لشركات تدريب الذكاء الاصطناعي
const UA = { "user-agent": "Mozilla/5.0 mogaz-bot", accept: "application/json" };
const C = [
  ["gh", "prolific"], ["gh", "scaleai"], ["gh", "toloka"], ["gh", "invisibletech"], ["gh", "agency"], ["gheu", "agency"], ["gh", "turing"], ["gh", "handshake"], ["gh", "datature"],
  ["lever", "weloglobal"], ["lever", "appen"], ["lever", "toloka"], ["lever", "invisible"],
  ["ashby", "mercor"], ["ashby", "micro1"], ["ashby", "labelbox"], ["ashby", "alignerr"], ["ashby", "outlier"], ["ashby", "handshake"], ["ashby", "snorkel"], ["ashby", "turing"], ["ashby", "perle"], ["ashby", "surge"],
];
const url = ([k, o]) => k === "gh" ? `https://boards-api.greenhouse.io/v1/boards/${o}/jobs` : k === "gheu" ? `https://boards-api.eu.greenhouse.io/v1/boards/${o}/jobs` : k === "lever" ? `https://api.lever.co/v0/postings/${o}?mode=json` : `https://api.ashbyhq.com/posting-api/job-board/${o}`;
const AR = /arab|egypt|عرب|مصر|cairo|mena|middle east/i;
for (const c of C) {
  try {
    const r = await fetch(url(c), { headers: UA, signal: AbortSignal.timeout(15000) });
    if (!r.ok) { console.log(`${r.status} ${c.join(":")}`); continue; }
    const j = await r.json();
    const list = c[0].startsWith("gh") ? j.jobs : c[0] === "lever" ? j : j.jobs;
    const rows = list.map((x) => ({ t: x.title || x.text, loc: x.location?.name || x.categories?.location || x.location || "", u: x.absolute_url || x.hostedUrl || x.jobUrl, d: x.updated_at || x.createdAt || x.publishedAt }));
    const ar = rows.filter((x) => AR.test(x.t + " " + x.loc));
    console.log(`OK ${c.join(":")} total=${rows.length} arabic=${ar.length}`);
    ar.slice(0, 4).forEach((x) => console.log(`   ${x.t} | ${x.loc} | ${x.d} | ${x.u}`));
  } catch (e) { console.log(`ERR ${c.join(":")} ${e.message}`); }
}
