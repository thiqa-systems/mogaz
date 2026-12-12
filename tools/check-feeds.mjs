import { writeFile } from "node:fs/promises";
const cands = [
 ["lever","appen"],["lever","babelaudio"],["ashby","babelaudio"],["ashby","babel-audio"],["ashby","babel"],["gh","babelaudio"],["lever","babel-audio"],
 ["levereu","lionbridge"],["lever","lionbridge"],["lever","oneforma"],["ashby","oneforma"],["gh","definedai"],["lever","definedai"],["lever","defined"],
 ["gh","twine"],["ashby","twine"],["lever","twine"],["gh","shaip"],["lever","telusdigital"],["gh","telusinternational"],["lever","telusinternational"],
 ["lever","clickworker"],["gh","clickworker"],["ashby","alignerr"],["gh","labelbox"],["ashby","labelbox"],["lever","toloka"],["ashby","toloka"],["gh","datacurve"],
 ["ashby","outlier"],["gh","outlierai"],["lever","pactera"],["lever","summa-linguae"],["levereu","summalinguae"],["lever","welocalize"],["gh","sigmaai"],["lever","sigma"],
 ["ashby","sepalai"],["ashby","micro1"],["lever","andovor"],["lever","datatang"],["lever","e2f"],["lever","yandex"],["ashby","protege"],["ashby","wirestock"],["lever","wirestock"]
];
const url = { gh: s=>`https://boards-api.greenhouse.io/v1/boards/${s}/jobs`, lever: s=>`https://api.lever.co/v0/postings/${s}?mode=json`, levereu: s=>`https://api.eu.lever.co/v0/postings/${s}?mode=json`, ashby: s=>`https://api.ashbyhq.com/posting-api/job-board/${s}` };
const AR=/arab|egypt/i, AV=/voice|audio|speech|record|transcri|video|photo|image|camera|selfie/i;
const out=[];
for (const [k,s] of cands) { try { const r=await fetch(url[k](s),{signal:AbortSignal.timeout(20000)}); if(!r.ok){continue;} const j=await r.json(); const l=k.startsWith("lever")?j:(j.jobs||[]); if(!l.length) continue;
  const rows=l.map(x=>({t:x.title||x.text||"",loc:(x.location?.name||x.categories?.location||x.location||"")+""}));
  out.push({k,s,n:l.length,ar:rows.filter(x=>AR.test(x.t+" "+x.loc)).length,av:rows.filter(x=>AV.test(x.t)).length,arav:rows.filter(x=>AR.test(x.t+" "+x.loc)&&AV.test(x.t)).map(x=>x.t+" @ "+x.loc).slice(0,8),sample:rows.filter(x=>AR.test(x.t+" "+x.loc)).map(x=>x.t+" @ "+x.loc).slice(0,10)}); } catch(e){} }
await writeFile("tools/feed-check.json", JSON.stringify(out,null,1));
