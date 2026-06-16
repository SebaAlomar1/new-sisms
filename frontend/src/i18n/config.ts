import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import en from "../locales/en.json";
import ar from "../locales/ar.json";

const STORAGE_KEY = "sisms_locale";

function readStoredLng(): string {
  if (typeof window === "undefined") return "ar";
  try {
    const v = window.localStorage.getItem(STORAGE_KEY);
    if (v === "en") return "en";
    return "ar";
  } catch {
    return "ar";
  }
}

void i18n.use(initReactI18next).init({
  resources: {
    en: { translation: en as Record<string, unknown> },
    ar: { translation: ar as Record<string, unknown> },
  },
  lng: readStoredLng(),
  fallbackLng: "ar",
  interpolation: { escapeValue: false },
  react: { useSuspense: false },
});

i18n.on("languageChanged", (lng) => {
  try {
    window.localStorage.setItem(STORAGE_KEY, lng);
  } catch {
    /* ignore */
  }
});

export default i18n;
