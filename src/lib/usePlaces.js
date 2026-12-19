import { useEffect, useState } from "react";
import { supabase } from "../supabase";
import guides from "../data/guides.json";
import { getLocalizedPlace } from "./placeLocalization";
import { useTranslation } from "react-i18next";

let catalog = guides;
let request;
async function refresh() {
  if (!supabase) return catalog;
  const { data } = await supabase
    .from("places")
    .select("*")
    .order("id")
    .abortSignal(AbortSignal.timeout(8000));
  if (data?.length) catalog = data;
  return catalog;
}

export function usePlaces() {
  const [places, setPlaces] = useState(catalog);
  useEffect(() => {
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
