import { placeMeta } from "../data/placeMeta";

export const PRICE_SOURCE = "Voya planning estimate (editorial, 20 Dec 2026)";
export const PRICE_UPDATED = "2026-12-20";

export function getPriceEstimate(id) {
  const meta = placeMeta[id];
  if (!meta) return null;

  return {
    economy: meta.prices.economy,
    comfort: meta.prices.comfort,
    luxury: meta.prices.luxury,
    source: PRICE_SOURCE,
    updated: PRICE_UPDATED,
  };
}