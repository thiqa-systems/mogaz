// تشخيص مؤقت
import { fetchAiJobs } from "../scripts/aijobs.mjs";
const r = await fetchAiJobs();
console.log("COUNTS", JSON.stringify(r.counts), "ERR", r.errors, "BYTES", JSON.stringify(r.items).length);
r.items.slice(0, 12).forEach((x) => console.log(" AR", x.company, "|", x.title, "|", x.loc));
r.items.filter((x) => !x.arabic).slice(0, 10).forEach((x) => console.log(" XX", x.company, "|", x.title, "|", x.loc));
