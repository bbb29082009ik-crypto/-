// Builds the offline country catalog for Voya 2.0.
// Sources: mledoze/countries (ISO + facts), countrydataapi.com (timezone),
// Wikipedia (short descriptions), Wikivoyage/Wikimedia Commons (banner photos),
// FlagCDN (flags), Intl.DisplayNames (localized names, languages, currencies).
// Run: node scripts/build-country-data.mjs

import fs from "node:fs/promises";
import path from "node:path";

const ROOT = process.cwd();
const DATA_DIR = path.join(ROOT, "src", "data");
const CACHE_DIR = path.join(ROOT, ".country-cache");
const UA = "VoyaTravelCatalog/2.0 (educational project; contact: local developer)";

const NAMES_RU = {
  US: "США",
  GB: "Великобритания",
  AE: "ОАЭ",
  KR: "Южная Корея",
  KP: "Северная Корея",
  CZ: "Чехия",
  KG: "Кыргызстан",
  VA: "Ватикан",
  PS: "Палестина",
  CD: "ДР Конго",
  CG: "Республика Конго",
  CI: "Кот-д’Ивуар",
  LA: "Лаос",
  SY: "Сирия",
  TZ: "Танзания",
  MD: "Молдова",
  BN: "Бруней",
  CV: "Кабо-Верде",
  TL: "Восточный Тимор",
  SZ: "Эсватини",
  TR: "Турция",
  RU: "Россия",
};

const NAMES_KY = {
  US: "АКШ",
  GB: "Улуу Британия",
  AE: "БАЭ",
  KR: "Түштүк Корея",
  KP: "Түндүк Корея",
  CZ: "Чехия",
  KG: "Кыргызстан",
  VA: "Ватикан",
  PS: "Палестина",
  CD: "ДР Конго",
  CG: "Конго Республикасы",
  CI: "Кот-д’Ивуар",
  LA: "Лаос",
  SY: "Сирия",
  TZ: "Танзания",
  MD: "Молдова",
  TR: "Түркия",
  RU: "Россия",
  CH: "Швейцария",
  DE: "Германия",
  FR: "Франция",
  IT: "Италия",
  ES: "Испания",
  JP: "Япония",
  CN: "Кытай",
  IN: "Индия",
};

const REGION_RU = {
  Africa: "Африка",
  Americas: "Америка",
  Asia: "Азия",
  Europe: "Европа",
  Oceania: "Океания",
  Antarctic: "Антарктика",
};

const REGION_KY = {
  Africa: "Африка",
  Americas: "Америка",
  Asia: "Азия",
  Europe: "Европа",
  Oceania: "Океания",
  Antarctic: "Антарктика",
};

async function fetchJson(url, options = {}, retries = 3) {
  let lastError;
  for (let attempt = 0; attempt < retries; attempt += 1) {
    try {
      const response = await fetch(url, {
        ...options,
        headers: { "User-Agent": UA, ...(options.headers || {}) },
        signal: AbortSignal.timeout(30000),
      });
      if (!response.ok) throw new Error(`HTTP ${response.status} for ${url}`);
      return await response.json();
    } catch (error) {
      lastError = error;
      await new Promise((resolve) => setTimeout(resolve, 700 * (attempt + 1)));
    }
  }
  throw lastError;
}

async function mapLimit(items, limit, worker) {
  const results = new Array(items.length);
  let index = 0;
  async function run() {
    while (index < items.length) {
      const current = index;
      index += 1;
      results[current] = await worker(items[current], current);
    }
  }
  await Promise.all(Array.from({ length: limit }, run));
  return results;
}

function trimToSentence(text, max = 560) {
  if (!text) return "";
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max);
  const lastStop = Math.max(cut.lastIndexOf(". "), cut.lastIndexOf("! "), cut.lastIndexOf("? "));
  return `${lastStop > max * 0.55 ? cut.slice(0, lastStop + 1) : cut.trimEnd()}…`;
}

function displayName(locale, type, code, fallback = "") {
  try {
    const value = new Intl.DisplayNames([locale], { type }).of(code);
    return value && value !== code ? value : fallback;
  } catch {
    return fallback;
  }
}

async function cached(key, loader) {
  const file = path.join(CACHE_DIR, `${key}.json`);
  try {
    return JSON.parse(await fs.readFile(file, "utf8"));
  } catch {
    const value = await loader();
    await fs.mkdir(CACHE_DIR, { recursive: true });
    await fs.writeFile(file, JSON.stringify(value));
    return value;
  }
}

function pagesByRequestedTitle(data) {
  const pages = data?.query?.pages || {};
  const byTitle = new Map(Object.values(pages).map((page) => [page.title, page]));
  const normalized = new Map((data?.query?.normalized || []).map((item) => [item.from, item.to]));
  const redirected = new Map((data?.query?.redirects || []).map((item) => [item.from, item.to]));
  const lookup = (title) => {
    let current = normalized.get(title) || title;
    current = redirected.get(current) || current;
    return byTitle.get(current);
  };
  return { lookup };
}

async function fetchExtracts(titles, wikiLang) {
  const result = {};
  const chunks = [];
  for (let i = 0; i < titles.length; i += 20) chunks.push(titles.slice(i, i + 20));
  let done = 0;
  for (const chunk of chunks) {
    const params = new URLSearchParams({
      action: "query",
      format: "json",
      origin: "*",
      redirects: "1",
      titles: chunk.join("|"),
      prop: "extracts",
      exintro: "1",
      explaintext: "1",
      exlimit: "max",
    });
    const url = `https://${wikiLang}.wikipedia.org/w/api.php?${params}`;
    try {
      const data = await cached(`extracts2-${wikiLang}-${done}`, () => fetchJson(url));
      const { lookup } = pagesByRequestedTitle(data);
      for (const title of chunk) {
        const page = lookup(title);
        if (!page || page.missing !== undefined || !page.extract) continue;
        result[title] = trimToSentence(page.extract);
      }
    } catch (error) {
      console.warn(`Extract batch failed (${wikiLang}):`, error.message);
    }
    if (wikiLang !== "en") await new Promise((resolve) => setTimeout(resolve, 900));
    done += 1;
  }
  return result;
}

async function fetchBanners(countries) {
  const output = {};
  const findBanners = async (entries) => {
    const chunks = [];
    for (let i = 0; i < entries.length; i += 20) chunks.push(entries.slice(i, i + 20));
    for (const chunk of chunks) {
      const params = new URLSearchParams({
        action: "query",
        format: "json",
        origin: "*",
        redirects: "1",
        titles: chunk.map((entry) => entry.title).join("|"),
        prop: "revisions",
        rvslots: "main",
        rvprop: "content",
      });
      try {
        const data = await fetchJson(`https://en.wikivoyage.org/w/api.php?${params}`);
        const pages = data?.query?.pages || {};
        const byTitle = new Map(Object.values(pages).map((page) => [page.title, page]));
        const normalized = new Map((data?.query?.normalized || []).map((item) => [item.from, item.to]));
        const redirected = new Map((data?.query?.redirects || []).map((item) => [item.from, item.to]));
        for (const entry of chunk) {
          let title = normalized.get(entry.title) || entry.title;
          title = redirected.get(title) || title;
          const page = byTitle.get(title);
          const wikitext = page?.revisions?.[0]?.slots?.main?.["*"] || "";
          const match = wikitext.match(/\{\{pagebanner\s*\|([^|}]+)/i);
          const file = match?.[1]?.trim();
          if (file && !/^(default|yes|no|unesco|dotm|otbp|fotm|star|title|pgname)/i.test(file)) {
            output[entry.country] = file;
          }
        }
      } catch (error) {
        console.warn("Banner batch failed:", error.message);
      }
      await new Promise((resolve) => setTimeout(resolve, 350));
    }
  };

  await findBanners(countries.map((country) => ({ country: country.cca2, title: country.name.common })));
  const missing = countries.filter((country) => !output[country.cca2]);
  if (missing.length) {
    await findBanners(missing.map((country) => ({ country: country.cca2, title: country.name.official })));
  }
  return output;
}

async function main() {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.mkdir(CACHE_DIR, { recursive: true });

  console.log("1/5 Downloading country facts…");
  const source = await cached("mledoze", () =>
    fetchJson("https://raw.githubusercontent.com/mledoze/countries/master/countries.json"),
  );
  const tzSource = await cached("timezones", () =>
    fetchJson("https://countrydataapi.com/datasets/countries.json"),
  );
  const tzByCode = new Map(tzSource.map((item) => [item.iso2, item.timezone]));

  const selected = source
    .filter((country) => country.unMember || ["VA", "PS"].includes(country.cca2))
    .sort((a, b) => a.name.common.localeCompare(b.name.common));

  if (selected.length !== 195) {
    console.warn(`Expected 195 countries, got ${selected.length}`);
  }

  const titlesEn = selected.map((country) => country.name.common);
  const titlesRu = selected.map(
    (country) => NAMES_RU[country.cca2] || displayName("ru", "region", country.cca2, country.name.common),
  );

  console.log("2/5 Fetching Wikipedia intros (en, ru)…");
  const extractsEn = await fetchExtracts(titlesEn, "en");
  const extractsRu = await fetchExtracts(titlesRu, "ru");
  const titlesOfficial = selected.map((country) => country.name.official);
  const missingEn = selected
    .map((country, index) => [country, titlesEn[index]])
    .filter(([, title]) => !extractsEn[title]);
  if (missingEn.length) {
    const moreEn = await fetchExtracts(titlesOfficial, "en");
    for (const [country] of missingEn) {
      extractsEn[titlesEn[selected.indexOf(country)]] =
        moreEn[country.name.official] || extractsEn[titlesEn[selected.indexOf(country)]];
    }
  }

  console.log("3/5 Fetching Wikivoyage banners…");
  const bannerEntries = await cached("banners-v2", () => fetchBanners(selected));
  const bannerUrls = Object.fromEntries(
    Object.entries(bannerEntries).map(([country, file]) => [
      country,
      `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(file)}?width=1600`,
    ]),
  );

  console.log("4/5 Building catalog…");
  const countries = [];
  const photos = {};
  const descriptions = {};

  function pickExtract(map, title) {
    return map[title] || "";
  }

  for (const country of selected) {
    const code = country.cca2;
    const nameEn = country.name.common;
    const nameRu =
      NAMES_RU[code] || displayName("ru", "region", code, nameEn) || nameEn;
    const nameKy =
      NAMES_KY[code] || displayName("ky", "region", code, nameEn) || nameEn;

    const currencies = Object.entries(country.currencies || {}).map(([currencyCode, info]) => ({
      code: currencyCode,
      symbol: info.symbol || currencyCode,
      name: {
        en: info.name || displayName("en", "currency", currencyCode, currencyCode),
        ru: displayName("ru", "currency", currencyCode, info.name || currencyCode),
        ky: displayName("ky", "currency", currencyCode, info.name || currencyCode),
      },
    }));

    const languages = Object.entries(country.languages || {}).map(([langCode, langName]) => ({
      code: langCode,
      name: {
        en: langName,
        ru: displayName("ru", "language", langCode, langName),
        ky: displayName("ky", "language", langCode, langName),
      },
    }));

    const timezone = tzByCode.get(code) || null;
    const iddRoot = country.idd?.root || "";
    const iddSuffix = country.idd?.suffixes?.[0] || "";
    const callingCode = iddRoot ? `${iddRoot}${iddSuffix}` : "";

    countries.push({
      code,
      code3: country.cca3,
      name: { en: nameEn, ru: nameRu, ky: nameKy },
      official: country.name.official,
      capital: country.capital?.[0] || "",
      region: country.region || "",
      subregion: country.subregion || "",
      population: country.population || 0,
      area: country.area || 0,
      currencies,
      languages,
      timezones: timezone ? [timezone] : [],
      latlng: country.latlng?.length === 2 ? country.latlng.map((n) => Number(n.toFixed(3))) : null,
      borders: country.borders || [],
      callingCode,
      flag: `https://flagcdn.com/w320/${code.toLowerCase()}.png`,
      flagSmall: `https://flagcdn.com/w80/${code.toLowerCase()}.png`,
    });

    const banner = bannerUrls[code];
    if (banner) photos[code] = banner;

    const en = pickExtract(extractsEn, nameEn);
    const ru = pickExtract(extractsRu, nameRu);
    if (en || ru) {
      descriptions[code] = {
        en: en || ru,
        ru: ru || en,
        source: "Wikipedia",
      };
    }
  }

  console.log("5/5 Writing files…");
  await fs.writeFile(path.join(DATA_DIR, "countries.json"), JSON.stringify(countries));
  await fs.writeFile(path.join(DATA_DIR, "countryPhotos.json"), JSON.stringify(photos));
  await fs.writeFile(path.join(DATA_DIR, "countryDescriptions.json"), JSON.stringify(descriptions));

  console.log(`Countries: ${countries.length}`);
  console.log(`Photos: ${Object.keys(photos).length}`);
  console.log(`Descriptions: ${Object.keys(descriptions).length}`);
  console.log(`Missing photos: ${countries.filter((c) => !photos[c.code]).map((c) => c.code).join(", ")}`);
  console.log(`Missing EN descriptions: ${countries.filter((c) => !descriptions[c.code]?.en).map((c) => c.code).join(", ")}`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
