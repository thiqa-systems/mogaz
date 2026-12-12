import { writeFile } from "node:fs/promises";
const slugs = ["xai","snorkelai","labelbox","alignerr","micro1","deccanai","outlier","datacurve","abakaai","surgeai","cohere","perplexity","appen","telusdigital","rws","lionbridge","welocalize","toloka","prolific","mindrift","gloz","sepalai","besimple","revelo","andela","crossing-hurdles","g2i","pareto","hirequotient","braintrust"];
const kinds = { gh: s=>`https://boards-api.greenhouse.io/v1/boards/${s}/jobs`, lever: s=>`https://api.lever.co/v0/postings/${s}?mode=json`, ashby: s=>`https://api.ashbyhq.com/posting-api/job-board/${s}` };
const out = [];
const AI=/trainer|tutor|annotat|evaluat|rlhf|linguist|rater|expert|contributor|freelance/i, AR=/arab|egypt|mena/i;
for (const s of slugs) for (const [k,f] of Object.entries(kinds)) {
  try { const r = await fetch(f(s),{signal:AbortSignal.timeout(15000)}); if(!r.ok) continue; const j=await r.json(); const l=k==="lever"?j:j.jobs||[]; if(!l.length) continue;
    const t=l.map(x=>x.title||x.text||""); out.push({s,k,n:l.length,ai:t.filter(x=>AI.test(x)).length,ar:t.filter(x=>AR.test(x)).length,sample:t.filter(x=>AR.test(x)||AI.test(x)).slice(0,6)}); } catch {}
}
await writeFile("tools/feed-check.json", JSON.stringify(out,null,1));
