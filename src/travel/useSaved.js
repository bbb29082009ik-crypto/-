import { useEffect, useState } from "react";

function validTrip(trip) {
  return typeof trip?.id === "string" && !!trip.id &&
    typeof trip.title === "string" && typeof trip.start === "string" &&
    Array.isArray(trip.days) && trip.days.length > 0 &&
    trip.days.every(d => typeof d?.target === "string" &&
      /^(place=\d+|country=[A-Z]{2})$/.test(d.target) && typeof d.note === "string") &&
    ["checklist","packing","expenses"].every(key =>
      Array.isArray(trip[key]) && trip[key].every(row =>
        typeof row?.label === "string" &&
        (key !== "expenses" || Number.isFinite(row.amount))));
}

function read(key, initial) {
  try {
    const data = JSON.parse(localStorage.getItem(key));
    if (data == null) return initial;
    if (key === "voya-trips-v1") return Array.isArray(data) ? data.filter(validTrip) : [];
    if (key === "voya-favorites")
      return Array.isArray(data) ? [...new Set(data.filter(Number.isSafeInteger))] : [];
    if (key === "voya-name") return typeof data === "string" ? data.slice(0,38) : "";
    if (key.startsWith("voya-budget-") &&
        typeof data.key === "string" && /^(\d+|[A-Z]{2})$/.test(data.key) &&
        ["economy","comfort","luxury"].includes(data.tier) &&
        ["daily","days","travelers","flightPerPerson","extrasTotal"].every(k =>
          data[k] === "" || (Number.isFinite(data[k]) && data[k] >= 0 && data[k] <= 1e9)))
      return data;
  } catch {
    // Storage can be disabled, or an earlier write may be unreadable.
  }
  return initial;
}

export function useSaved(key, initial) {
  const [state, setState] = useState(() => ({ key, value: read(key, initial), warning: false }));
  if (state.key !== key) setState({ key, value: read(key, initial), warning: false });
  useEffect(() => {
    function sync(event) {
      if (event.key !== null && event.key !== key) return;
      setState({ key, value: read(key, initial), warning: false });
    }
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, [key, initial]);

  function save(change) {
    // Merge against the latest stored list, including changes from another tab.
    const base = state.warning ? state.value : read(key, initial);
    const value = typeof change === "function" ? change(base) : change;
    let warning = false;
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      warning = true;
    }
    setState({ key, value, warning });
    return !warning;
  }
  return [state.value, save, state.warning];
}
