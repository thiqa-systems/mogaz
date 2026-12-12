import { writeFile } from "node:fs/promises";
const out = { logos: {}, links: {} };
const UA={"user-agent":"Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/124 Safari/537.36"};
for (const [k,d] of [["appen","crowdgen.com"],["babel","babel.audio"],["lionbridge","lionbridge.com"],["dataforce","dataforce.ai"],["appen2","appen.com"]]) {
  try { const r=await fetch(`https://www.google.com/s2/favicons?domain=${d}&sz=128`,{headers:UA,signal:AbortSignal.timeout(20000)}); const b=Buffer.from(await r.arrayBuffer()); out.logos[k]={s:r.status,type:r.headers.get("content-type"),b64:b.toString("base64")}; } catch(e){ out.logos[k]=String(e); } }
for (const u of ["https://dataforce.recruitee.com/","https://dataforce.recruitee.com/o/video-library-project-tourmaline-egypt","https://crowdgen.com/","https://babel.audio/jobs","https://jobs.eu.lever.co/lionbridge"]) {
  try { const r=await fetch(u,{headers:UA,signal:AbortSignal.timeout(30000),redirect:"follow"}); const b=await r.text(); out.links[u]={s:r.status,final:r.url,title:(b.match(/<title>([^<]+)/)||[])[1],eg:(b.match(/[^<>]{0,80}(Egypt|Arabic)[^<>]{0,80}/g)||[]).slice(0,12)}; } catch(e){ out.links[u]=String(e); } }
await writeFile("tools/feed-check.json", JSON.stringify(out));
