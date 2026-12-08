// تشخيص مؤقت: عناوين فرص Invisible
for (const id of ["oppo_invi_VpHua2QiSsr3HUXLg4W8kb", "oppo_invi_BvgoJpA8a8WnfK4eQFrMyz", "oppo_invi_K38DhDkxWNHoh6uStmYAKQ"]) {
  try {
    const r = await fetch(`https://marketplace.inv.tech/invi/opportunity/${id}`, { headers: { "user-agent": "Mozilla/5.0 (X11; Linux x86_64) Chrome/124" }, signal: AbortSignal.timeout(20000) });
    const h = await r.text();
    const g = (re) => (h.match(re) || [])[1] || "";
    console.log("INV", id, r.status, "|", g(/<title>([^<]*)/i), "|", g(/og:title"\s+content="([^"]*)/i), "|", g(/og:description"\s+content="([^"]*)/i).slice(0, 200), "| len", h.length);
    const m = h.match(/"title":"([^"]{5,120})"/g); if (m) console.log("  JSON titles:", m.slice(0, 5).join(" ; "));
  } catch (e) { console.log("INV", id, "ERR", e.message); }
}
