import { writeFile } from "node:fs/promises";
const out = [];
for (const n of ["", "_2", "_3", "_4", "_5"]) {
  const k = (process.env["GEMINI_API_KEY" + n] || "").trim();
  const row = { key: "GEMINI_API_KEY" + n, present: !!k, len: k.length, prefix: k.slice(0, 3) };
  if (k) {
    for (const model of ["gemini-3.8-flash", "gemini-2.5-flash"]) {
      try {
        const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
          method: "POST", headers: { "content-type": "application/json", "x-goog-api-key": k }, signal: AbortSignal.timeout(30000),
          body: JSON.stringify({ contents: [{ role: "user", parts: [{ text: "قل: تمام" }] }], generationConfig: { maxOutputTokens: 20 } }) });
        const j = await r.json().catch(() => ({}));
        row[model] = r.status + (r.ok ? " ok" : " " + String(j.error?.status || j.error?.message || "").slice(0, 80));
        if (r.ok) break;
      } catch (e) { row[model] = "err " + e.message; }
    }
  }
  out.push(row);
}
await writeFile("tools/feed-check.json", JSON.stringify(out, null, 1));
