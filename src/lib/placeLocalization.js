/* global __VOYA_INDEX__ */
const { names, countryTranslations } = __VOYA_INDEX__;

export function getLocalizedPlace(place, language) {
  if (!place) return place;
  return {
    ...place,
    originalName: place.name,
    originalCountry: place.country,
    name: names[place.id]?.[language] || place.name,
    country: countryTranslations[place.country]?.[language] || place.country,
  };
}

export function normalizeQuery(value) {
  return value
    .trim()
    .toLowerCase()
    .replaceAll("ё", "е")
    .replace(/[-–\s]+/g, " ");
}

export function matchesPlace(place, query) {
  const country = place.originalCountry || place.country;
  return [
    place.originalName || place.name,
    country,
    ...Object.values(names[place.id] || {}),
    ...Object.values(countryTranslations[country] || {}),
  ].some((name) => name && normalizeQuery(name).includes(query));
}
