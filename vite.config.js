import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import {
  countryTranslations,
  placeTranslations,
} from "./src/data/placeTranslations.js";

// Only names are needed for search. The guide route loads the full translations.
const names = Object.fromEntries(
  Object.entries(placeTranslations).map(([id, translations]) => [
    id,
    Object.fromEntries(
      Object.entries(translations).map(([lang, row]) => [lang, row.name]),
    ),
  ]),
);

export default defineConfig({
  plugins: [react()],
  define: {
    "__VOYA_INDEX__": JSON.stringify({ names, countryTranslations }),
  },
});
