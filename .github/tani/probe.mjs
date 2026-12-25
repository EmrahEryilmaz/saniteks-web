// Temporary read-only check of the live site after the product restructure.
const B = "https://www.saniteks.com.tr";
const get = (p, o = {}) => fetch(B + p, { redirect: "manual", headers: { cookie: "NEXT_LOCALE=tr", "accept-language": "tr" }, ...o });
const xml = await (await get("/sitemap.xml")).text();
const urls = [...new Set([...xml.matchAll(/(?:<loc>|href=")([^<"]+)/g)].map((m) => new URL(m[1]).pathname))];
console.log("sitemap urls:", urls.length, "product urls:", urls.filter((u) => u.includes("/urunler")).length);
const bad = [], imgs = new Set(), links = new Set();
const pool = async (items, n, fn) => { let i = 0; await Promise.all(Array.from({ length: n }, async () => { while (i < items.length) await fn(items[i++]); })); };
await pool(urls, 8, async (u) => {
  const r = await get(u);
  if (r.status !== 200) { bad.push([u, r.status, r.headers.get("location")]); return; }
  const h = await r.text();
  for (const m of h.matchAll(/(?:src|srcSet|srcset)="(\/(?:images|_next\/static)[^" ,]+)/g)) imgs.add(m[1]);
  for (const m of h.matchAll(/href="(\/[^"#?]*)/g)) if (!/^\/(_next|images|documents)\//.test(m[1])) links.add(m[1]);
});
console.log("sitemap non-200:", JSON.stringify(bad));
const badLinks = [];
await pool([...links].filter((l) => !urls.includes(l)), 8, async (l) => { const r = await get(l); if (r.status !== 200) badLinks.push([l, r.status, r.headers.get("location")]); });
console.log("extra internal links:", links.size, "non-200:", JSON.stringify(badLinks));
const badImgs = [];
await pool([...imgs], 8, async (s) => { const r = await get(s, { method: "HEAD" }); if (r.status !== 200) badImgs.push([s, r.status]); });
console.log("images/static:", imgs.size, "non-200:", JSON.stringify(badImgs));
const legacy = ["/urunler/temizlik-sungerleri", "/urunler/temizlik-bezleri", "/urunler/ovucu-materyaller", "/urunler/ozel-formlu-sungerler", "/urunler/dogal-urunler", "/urunler/hammadde",
  "/urunler/temizlik-sungerleri/super-tekli-oluklu", "/urunler/temizlik-bezleri/110-0-840-12", "/urunler/hammadde/kece-lamineli-plaka", "/urunler/hammadde/rulo-kece", "/urunler/hammadde/kece-plakasi",
  "/urunler/hammadde/111-0-999", "/urunler/hammadde/dokme-urunler", "/urunler/ozel-formlu-sungerler/sihirli-sunger", "/urunler/hammadde/rulo-hammadde", "/en/urunler/hammadde", "/ar/urunler/temizlik-bezleri/110-0-840-12", "/ru/urunler/dogal-urunler"];
for (const u of legacy) {
  let cur = u, chain = [];
  for (let i = 0; i < 5; i++) { const r = await get(cur); chain.push(r.status); if (r.status >= 300 && r.status < 400) cur = new URL(r.headers.get("location"), B).pathname; else break; }
  console.log("legacy", chain.join(">"), u, "→", cur);
}
for (const u of ["/urunler", "/urunler/sanitex-urunleri", "/urunler/yari-mamuller/kesilmis-katlanmis-bezler", "/en/urunler/hammaddeler", "/ar/urunler/yari-mamuller"]) {
  const h = await (await get(u)).text();
  console.log("page", u, "h1:", (h.match(/<h1[^>]*>(.*?)<\/h1>/s) || [])[1]?.replace(/<[^>]+>/g, ""), "| Doğal Ürünler:", h.includes("Doğal Ürünler"));
}
for (const s of ["/images/products/sanitex-urunleri-paketler.webp", "/images/products/kesilmis-katlanmis-bezler.webp", "/_next/image?url=%2Fimages%2Fproducts%2Fsanitex-urunleri-paketler.webp&w=1080&q=75", "/_next/image?url=%2Fimages%2Fproducts%2Fkesilmis-katlanmis-bezler.webp&w=640&q=75"]) {
  const r = await get(s); console.log("asset", r.status, r.headers.get("content-type"), s);
}
