// Builds the offline country catalog for Voya 2.0.
// Sources: mledoze/countries (ISO + facts), countrydataapi.com (timezone),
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

async function main() {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.mkdir(CACHE_DIR, { recursive: true });

  console.log("Downloading country facts…");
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

  const countries = [];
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
  }

  await fs.writeFile(path.join(DATA_DIR, "countries.json"), JSON.stringify(countries));
  console.log(`Countries: ${countries.length}`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
