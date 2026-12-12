import { writeFile } from "node:fs/promises";
const out = {};
async function get(u, t=60000){ const r = await fetch(u,{signal:AbortSignal.timeout(t),headers:{"user-agent":"Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/124 Safari/537.36"}}); return [r.status, await r.text()]; }
for (const u of ["https://jobs.lever.co/appen?location=Egypt","https://jobs.lever.co/appen?location=Any","https://jobs.lever.co/appen","https://api.lever.co/v0/postings/appen?mode=json&skip=0&limit=10","https://api.lever.co/v0/postings/appen"]) {
  try { const [s,b]=await get(u); const titles=[...b.matchAll(/data-qa="posting-name">([^<]+)</g)].map(m=>m[1]); const links=[...b.matchAll(/href="(https:\/\/jobs\.lever\.co\/appen\/[0-9a-f-]{36})"/g)].map(m=>m[1]);
    out[u]={s,len:b.length,n:titles.length,links:links.length,ar:titles.filter(t=>/arab|egypt/i.test(t)).slice(0,40),head:b.slice(0,200)}; } catch(e){ out[u]=String(e); } }
await writeFile("tools/feed-check.json", JSON.stringify(out,null,1));
