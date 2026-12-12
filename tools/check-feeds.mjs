import { writeFile } from "node:fs/promises";
const r=await fetch("https://api.rippling.com/platform/api/ats/v1/board/perle/jobs",{signal:AbortSignal.timeout(40000)}); const j=await r.json();
const l=Array.isArray(j)?j:(j.items||j.jobs||j.results||[]);
const keys=Object.keys(Array.isArray(j)?{}:j);
const eg=l.filter(x=>/egypt|arab/i.test((x.name||"")+" "+(x.workLocation?.label||"")));
const pov=[...new Set(l.filter(x=>/egocentric|pov|first.?person|head|wearable|video|photo|capture/i.test(x.name||"")).map(x=>x.name+" @ "+(x.workLocation?.label||"")))];
await writeFile("tools/feed-check.json", JSON.stringify({keys,n:l.length,sample:l[0],eg:eg.map(x=>({n:x.name,u:x.url,loc:x.workLocation?.label})),pov},null,1));
