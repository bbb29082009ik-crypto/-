import { useEffect, useState } from "react";
import guides from "../data/guides.json";
import { getLocalizedPlace } from "./placeLocalization";
import { useTranslation } from "react-i18next";

function validGuide(row) {
  return Number.isSafeInteger(row?.id) && row.id > 0 &&
    ["name","country","category","image"].every(k => typeof row[k] === "string" && row[k].trim()) &&
    ["description","best_time","recommended_duration","cuisine"].every(k =>
      row[k] == null || typeof row[k] === "string") &&
    ["attractions","tips"].every(k => Array.isArray(row[k]) && row[k].every(x => typeof x === "string"));
}

// Keep bundled photographs available even when the image CDN is offline.
const bundled = new Map(guides.map(p => [p.id, p.image.split("?")[0]]));
function withPhoto(place) {
  const image = place.image.trim();
  return bundled.get(place.id) === image.split("?")[0]
    ? { ...place, image: `/place${place.id}.webp` }
    : place;
}

let catalog = guides.map(withPhoto);
let request;
let updated = 0;
async function refresh() {
  const { supabase } = await import("../supabase");
  if (!supabase) return catalog;
  const { data } = await supabase
    .from("places")
    .select("id,name,country,category,image,description,attractions,best_time,recommended_duration,cuisine,tips")
    .order("id")
    .abortSignal(AbortSignal.timeout(8000));
  if (Array.isArray(data) && data.length &&
      data.every(validGuide) && new Set(data.map(row => row.id)).size === data.length) {
    catalog = data.map(withPhoto);
    updated = Date.now();
  }
  return catalog;
}

export function usePlaces() {
  const [places, setPlaces] = useState(catalog);
  useEffect(() => {
    if (!import.meta.env.VITE_SUPABASE_URL || Date.now() - updated < 60000)
      return;
    let active = true;
    request ??= refresh()
      .catch(() => catalog)
      .finally(() => {
        request = null;
      });
    request.then((rows) => {
      if (active) setPlaces(rows);
    });
    return () => {
      active = false;
    };
  }, []);
  return { places };
}

export function useGuides() {
  const { i18n } = useTranslation();
  const { places } = usePlaces();
  return places.map((p) => getLocalizedPlace(p, i18n.language));
}
