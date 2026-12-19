import { useEffect, useState } from "react";
import { supabase } from "../supabase";

export function usePlaces() {
  const [places, setPlaces] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function fetchPlaces() {
      setLoading(true);
      setError(null);

      const { data, error: fetchError } = await supabase.from("places").select("*");

      if (cancelled) return;

      if (fetchError) {
        setError(fetchError.message);
        setPlaces([]);
      } else {
        setPlaces(data || []);
      }

      setLoading(false);
    }

    fetchPlaces();

    return () => {
      cancelled = true;
    };
  }, [attempt]);

  return { places, loading, error, reload: () => setAttempt((value) => value + 1) };
}