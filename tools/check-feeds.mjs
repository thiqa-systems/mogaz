import { writeFile } from "node:fs/promises";
const out = {};
async function get(u, t=60000){ const r = await fetch(u,{signal:AbortSignal.timeout(t),headers:{"user-agent":"Mozilla/5.0 (compatible; MogazBot/1.0)"}}); return [r.status, await r.text()]; }
try { const [s,b]=await get("https://api.lever.co/v0/postings/appen?mode=json&location=Egypt"); const j=JSON.parse(b); out.appenEgypt={s,n:j.length,t:j.map(x=>x.text+" @ "+(x.categories?.location||"")+" | "+(x.categories?.team||"")).slice(0,60)}; } catch(e){ out.appenEgypt=String(e); }
try { const [s,b]=await get("https://api.lever.co/v0/postings/appen?mode=json&limit=50"); const j=JSON.parse(b); out.appenAny={s,n:j.length}; } catch(e){ out.appenAny=String(e); }
try { const [s,b]=await get("https://api.lever.co/v0/postings/appen?mode=json&location=Any"); const j=JSON.parse(b); out.appenAnyLoc={s,n:j.length,t:j.filter(x=>/arab/i.test(x.text)).map(x=>x.text).slice(0,30)}; } catch(e){ out.appenAnyLoc=String(e); }
for (const u of ["https://babel.audio/jobs","https://www.babel.audio/jobs","https://babel.audio/api/jobs"]) { try { const [s,b]=await get(u,30000); out[u]={s,len:b.length,head:b.slice(0,300),arabic:(b.match(/.{0,200}Arabic.{0,300}/g)||[]).slice(0,4),links:[...new Set((b.match(/https?:\/\/[^"' )]+/g)||[]).filter(x=>/job|apply|ashby|lever|greenhouse|api|workable|forms|typeform/i.test(x)))].slice(0,30),nextData:/__NEXT_DATA__/.test(b)}; } catch(e){ out[u]=String(e); } }
await writeFile("tools/feed-check.json", JSON.stringify(out,null,1));
