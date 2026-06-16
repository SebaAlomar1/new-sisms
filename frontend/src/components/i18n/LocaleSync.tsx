import { useEffect } from "react";
import { useTranslation } from "react-i18next";

/** Syncs `lang` and `dir` on `<html>` for RTL and screen readers. */
export function LocaleSync() {
  const { i18n } = useTranslation();

  useEffect(() => {
    const lng = i18n.language.startsWith("ar") ? "ar" : "en";
    document.documentElement.lang = lng;
    document.documentElement.dir = lng === "ar" ? "rtl" : "ltr";
  }, [i18n.language]);

  return null;
}
