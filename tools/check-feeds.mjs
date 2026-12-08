// تشخيص مؤقت: تنزيل شعارات المنصات وطباعتها base64
const D = { outlier: "outlier.ai", mercor: "mercor.com", begun: "begun.com", turing: "turing.com", micro1: "micro1.ai", dataannotation: "dataannotation.tech",
  welo: "welodata.ai", welo2: "welocalize.com", invisible: "invisibletech.ai", meridial: "meridial.ai", scale: "scale.com", prolific: "prolific.com", toloka: "toloka.ai", handshake: "joinhandshake.com", opentrain: "opentrain.ai" };
for (const [k, d] of Object.entries(D)) {
  try {
    const r = await fetch(`https://www.google.com/s2/favicons?domain=${d}&sz=128`, { signal: AbortSignal.timeout(15000) });
    const b = Buffer.from(await r.arrayBuffer());
    console.log(`LOGO ${k} ${r.status} ${r.headers.get("content-type")} ${b.length} ${b.toString("base64")}`);
  } catch (e) { console.log(`LOGO ${k} ERR ${e.message}`); }
}
