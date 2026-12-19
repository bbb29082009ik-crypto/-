import { useState, useEffect } from "react";

export function useSaved(key, initial) {
  const [value, setValue] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(key)) ?? initial;
    } catch {
      return initial;
    }
  });
  const [warning, setWarning] = useState(false);
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      queueMicrotask(() => setWarning(true));
    }
  }, [key, value]);
  return [value, setValue, warning];
}
