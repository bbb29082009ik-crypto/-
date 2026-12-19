// Retries Wikivoyage banner lookup for countries that hit Wikimedia rate limits.
// Run after build-country-data.mjs: node scripts/fix-country-photos.mjs
import fs from "node:fs/promises";
import path from "node:path";

const ROOT = process.cwd();
const countries = JSON.parse(await fs.readFile(path.join(ROOT, "src/data/countries.json"), "utf8"));
const photos = JSON.parse(await fs.readFile(path.join(ROOT, "src/data/countryPhotos.json"), "utf8"));
const UA = "VoyaTravelCatalog/2.0 (educational project; contact: local developer)";
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function getBanner(country) {
  const params = new URLSearchParams({
    action: "parse",
    format: "json",
    origin: "*",
    page: country.name.en,
    prop: "wikitext",
    section: "0",
    redirects: "1",
  });
  for (let attempt = 0; attempt < 4; attempt += 1) {
    const response = await fetch(`https://en.wikivoyage.org/w/api.php?${params}`, {
      headers: { "User-Agent": UA },
      signal: AbortSignal.timeout(30000),
    });
    if (response.status === 429) {
      await sleep(12000 * (attempt + 1));
      continue;
    }
    if (!response.ok) return null;
    const data = await response.json();
    const wikitext = data?.parse?.wikitext?.["*"] || "";
    const match = wikitext.match(/\{\{pagebanner\s*\|([^|}]+)/i);
    const file = match?.[1]?.trim();
    if (file && !/^(default|yes|no|unesco|dotm|otbp|fotm|star|title|pgname)/i.test(file)) {
      return file;
    }
    return null;
  }
  return null;
}

const missing = countries.filter((country) => !photos[country.code]);
console.log("Missing photos:", missing.length);
for (const country of missing) {
  const file = await getBanner(country);
  if (file) {
    photos[country.code] =
      `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(file)}?width=1600`;
    console.log("Found:", country.code, country.name.en);
  } else {
    console.log("No banner:", country.code, country.name.en);
  }
  await fs.writeFile(path.join(ROOT, "src/data/countryPhotos.json"), JSON.stringify(photos));
  await sleep(2200);
}
console.log("Done. Photos:", Object.keys(photos).length, "/", countries.length);
