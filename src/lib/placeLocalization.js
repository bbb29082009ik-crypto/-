import { countryTranslations, placeTranslations } from "../data/placeTranslations";

export function getLocalizedPlace(place, language) {
  if (!place) return place;

  if (language === "en" || !placeTranslations[place.id]?.[language]) {
    return {
      ...place,
      country: place.country,
    };
  }

  const translation = placeTranslations[place.id][language];

  return {
    ...place,
    name: translation.name || place.name,
    description: translation.description || place.description,
    attractions: translation.attractions || place.attractions,
    best_time: translation.best_time || place.best_time,
    recommended_duration: translation.recommended_duration || place.recommended_duration,
    cuisine: translation.cuisine || place.cuisine,
    tips: translation.tips || place.tips,
    country: countryTranslations[place.country]?.[language] || place.country,
  };
}