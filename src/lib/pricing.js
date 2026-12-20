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
export function budgetTotal(form) {
  if (
    !form ||
    !Number.isInteger(form.days) ||
    form.days < 1 ||
    !Number.isInteger(form.travelers) ||
    form.travelers < 1 ||
    !Number.isFinite(form.daily)
  )
    return null;
  const total =
    (form.daily * form.days + Number(form.flightPerPerson)) * form.travelers +
    Number(form.extrasTotal);
  return Number.isFinite(total) ? Math.round(total * 100) / 100 : null;
}

export function tripBudgetKey(key, id, days) {
  return "voya-budget-" + key + "-" + id + "-" + days;
}

export function buildDays(target, length, stops = []) {
  return Array.from({ length }, (_, i) => ({
    target,
    note: stops
      .slice(
        Math.ceil((i * stops.length) / length),
        Math.ceil(((i + 1) * stops.length) / length),
      )
      .join("\n"),
  }));
}
