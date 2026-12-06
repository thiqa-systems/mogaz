// تشخيص مؤقت: تشغيل كامل لسكربت التحديث وطباعة الحقول الجديدة
import { execSync } from "node:child_process";
import { readFile } from "node:fs/promises";
execSync("node scripts/update.mjs", { stdio: "inherit" });
const d = JSON.parse(await readFile(new URL("../data.json", import.meta.url), "utf8"));
console.log("AUTOSTATUS", JSON.stringify(d.autoStatus));
console.log("FOOD", d.food?.asOf, d.food?.auto, d.food?.items?.length);
console.log("IND", JSON.stringify(d.indicators.map((x) => [x.name, x.value, x.auto || false])));
console.log("TRENDS", d.jobTrends?.total, JSON.stringify(d.jobTrends?.top));
