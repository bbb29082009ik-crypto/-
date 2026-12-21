/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext } from "react";
import { useSaved } from "../travel/useSaved";

const FavoritesContext = createContext(null);

export function FavoritesProvider({ children }) {
  const [ids, save] = useSaved("voya-favorites", []);
  const isFavorite = (id) => ids.includes(id);
  const toggleFavorite = (id) => {
    const added = !isFavorite(id);
    const saved = save(current => added
      ? [...new Set([...current, id])]
      : current.filter(value => value !== id));
    return saved ? added : null;
  };
  const removeFavorite = id => save(current => current.filter(value => value !== id));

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