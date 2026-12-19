/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useEffect, useState } from "react";

const FavoritesContext = createContext(null);

export function FavoritesProvider({ children }) {
  const [ids, setIds] = useState(() => {
    try {
      const stored = localStorage.getItem("voya-favorites");
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem("voya-favorites", JSON.stringify(ids));
    } catch {
      // ignore storage errors
    }
  }, [ids]);

  const isFavorite = (id) => ids.includes(id);

  const toggleFavorite = (id) => {
    let added = false;
    setIds((prev) => {
      if (prev.includes(id)) {
        return prev.filter((item) => item !== id);
      }
      added = true;
      return [...prev, id];
    });
    return added;
  };

  const removeFavorite = (id) => setIds((prev) => prev.filter((item) => item !== id));

  return (
    <FavoritesContext.Provider value={{ ids, isFavorite, toggleFavorite, removeFavorite }}>
      {children}
    </FavoritesContext.Provider>
  );
}

export function useFavorites() {
  const context = useContext(FavoritesContext);
  if (!context) {
    throw new Error("useFavorites must be used within FavoritesProvider");
  }
  return context;
}