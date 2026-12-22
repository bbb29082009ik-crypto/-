import { changeEntry, tripsKey } from "./journalStore";
import { createContext, useContext, useEffect, useState } from "react";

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

export const JournalContext = createContext(null);

function clean(key, data, initial) {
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
  return initial;
}

function read(key, initial) {
  if (!key) return initial;
  try {
    return clean(key, JSON.parse(localStorage.getItem(key)), initial);
  } catch {
    // Storage can be disabled, or an earlier write may be unreadable.
  }
  return initial;
}

export function validateEntries(data) {
  for (const [key, value] of Object.entries(data)) {
    if (key === "voya-favorites" || value == null ||
      JSON.stringify(clean(key, value)) !== JSON.stringify(value)) throw Error("Invalid journal");
  }
}

export function guestEntries() {
  const data = {};
  for (const key of Object.keys(localStorage)) {
    if (key === tripsKey || key === "voya-name" || key.startsWith("voya-budget-")) {
      const value = read(key);
      if (value && (!Array.isArray(value) || value.length)) data[key] = value;
    }
  }
  return data;
}

export function useBudgetStorage() {
  const cloud = useContext(JournalContext);
  return {
    get: key => cloud ? cloud.entries[key] : read(key),
    set(key, value) {
      if (cloud) return cloud.store.update(entries => changeEntry(entries, key, value));
      try {
        localStorage.setItem(key, JSON.stringify(value));
        return true;
      } catch { return false; }
    },
  };
}

export function useSaved(key, initial) {
  const cloud = useContext(JournalContext);
  const guest = useGuest(cloud ? null : key, initial);
  if (!cloud) return guest;
  function save(change) {
    return cloud.store.update(entries => {
      const value = typeof change === "function" ? change(entries[key] ?? initial) : change;
      return changeEntry(entries, key, value);
    });
  }
  return [cloud.entries[key] ?? initial, save, false];
}

function useGuest(key, initial) {
  const [state, setState] = useState(() => ({ key, value: read(key, initial), warning: false }));
  if (state.key !== key) setState({ key, value: read(key, initial), warning: false });
  useEffect(() => {
    if (!key) return;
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
