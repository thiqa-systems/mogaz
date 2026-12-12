import { writeFile } from "node:fs/promises";
const out = {};
const UA={"user-agent":"Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/124 Safari/537.36","accept":"text/html,application/json"};
async function T(u){ const r=await fetch(u,{headers:UA,signal:AbortSignal.timeout(40000),redirect:"follow"}); return [r.status,r.url,await r.text()]; }
for (const u of ["https://ats.rippling.com/perle/jobs","https://api.rippling.com/platform/api/ats/v1/board/perle/jobs","https://ats.rippling.com/api/v2/board/perle/jobs","https://apps.apple.com/eg/app/atlas-capture/id6755671397","https://www.atlascapture.io/","https://ats.rippling.com/perle/jobs/52a3f5ca-3d2e-41ef-b407-9fdd16015f2c"]) {
  try { const [s,f,b]=await T(u); const eg=(b.match(/.{0,160}Egypt.{0,160}/g)||[]).slice(0,8); const ids=[...new Set((b.match(/\/perle\/jobs\/[0-9a-f-]{36}/g)||[]))].slice(0,40);
    let j=null; try { j=JSON.parse(b); } catch{}
    out[u]={s,final:f,len:b.length,title:(b.match(/<title>([^<]+)/)||[])[1],eg,ids,json:j?JSON.stringify(j).slice(0,1500):null,next:(b.match(/<script id="__NEXT_DATA__"[^>]*>(.{0,3000})/)||[])[1]||null}; } catch(e){ out[u]=String(e); } }
await writeFile("tools/feed-check.json", JSON.stringify(out,null,1));
