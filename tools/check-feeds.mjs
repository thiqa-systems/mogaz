// تشخيص مؤقت
import { readFile } from "node:fs/promises";
import { updateFood } from "../scripts/auto.mjs";
import { fetchMarkets } from "../scripts/markets.mjs";
const base = JSON.parse(await readFile(new URL("../food.json", import.meta.url), "utf8"));
const f = await updateFood(null, base);
console.log("FOODST", JSON.stringify(f.status));
console.log("FOOD", JSON.stringify(f.food.items.map((x) => [x.id, x.price, x.asOf])));
const m = await fetchMarkets([]);
console.log("MK", JSON.stringify(m.markets.filter((x) => x.group === "fx").map((x) => [x.id, x.value, x.change, x.source])), "ERR", JSON.stringify(m.errors));
