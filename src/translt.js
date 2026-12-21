import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import en from "./locales/en.js";
import ru from "./locales/ru.js";
import ky from "./locales/ky.js";

const storedLanguage = (() => {
  try {
    const lang = localStorage.getItem("voya-language");
    return ["en", "ru", "ky"].includes(lang) ? lang : null;
  } catch {
    return null;
  }
})();

i18n.use(initReactI18next).init({
  resources: {
    en: { translation: en },
    ru: { translation: ru },
    ky: { translation: ky },
  },
  lng: storedLanguage || ({ru:"ru",ky:"ky"}[navigator.language.slice(0,2)] ?? "en"),
  fallbackLng: "en",
  interpolation: {
    escapeValue: false,
  },
});

document.documentElement.lang = i18n.language;

i18n.on("languageChanged", (language) => {
  try {
    localStorage.setItem("voya-language", language);
  } catch {
    // ignore storage errors
  }
  document.documentElement.lang = language;
});

export default i18n;