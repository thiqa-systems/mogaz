// تشخيص مؤقت على GitHub: يجرّب التحديث الآلي ويطبع النتائج
import { readFile } from "node:fs/promises";
import { updateFood, updateIndicators, applyIndicators } from "../scripts/auto.mjs";
const base = JSON.parse(await readFile(new URL("../food.json", import.meta.url), "utf8"));
const f = await updateFood(null, base);
console.log("FOOD STATUS", JSON.stringify(f.status));
console.log("FOOD", JSON.stringify(f.food.items.map((x) => [x.id, x.price, x.asOf])));
const cfg = JSON.parse(await readFile(new URL("../feeds.json", import.meta.url), "utf8"));
const i = await updateIndicators({}, console.log, cfg.trusted, 24 * 40);
console.log("IND", JSON.stringify(i.auto));
const ind = JSON.parse(await readFile(new URL("../indicators.json", import.meta.url), "utf8")).items;
console.log("APPLIED", JSON.stringify(applyIndicators(ind, i.auto).map((x) => [x.name, x.value, x.note])));
