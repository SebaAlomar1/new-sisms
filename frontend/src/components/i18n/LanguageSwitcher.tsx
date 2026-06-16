import { Globe } from "lucide-react";
import { useTranslation } from "react-i18next";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

type Props = {
  /** @deprecated use variant="header" */
  onDarkBackdrop?: boolean;
  variant?: "default" | "header";
};

export function LanguageSwitcher({ onDarkBackdrop = false, variant }: Props) {
  void (onDarkBackdrop || variant);
  const { i18n, t } = useTranslation();
  const reduceMotion = useReducedMotion();
  const isAr = i18n.language.startsWith("ar");
  const currentLabel = isAr ? t("language.ar") : t("language.en");
  const switchLabel = isAr ? t("language.switchToEn") : t("language.switchToAr");

  const toggleLanguage = () => {
    void i18n.changeLanguage(isAr ? "en" : "ar");
  };

  const labelMotion = reduceMotion
    ? { initial: { opacity: 1 }, animate: { opacity: 1 }, exit: { opacity: 1 } }
    : {
        initial: { opacity: 0, y: 6 },
        animate: { opacity: 1, y: 0 },
        exit: { opacity: 0, y: -6 },
      };

  return (
    <button
      type="button"
      className="lang-toggle-btn lang-toggle-btn--active"
      dir="ltr"
      aria-label={switchLabel}
      aria-pressed={true}
      onClick={toggleLanguage}
    >
      <Globe className="lang-toggle-btn__icon" aria-hidden />
      <span className="lang-toggle-btn__label-slot" aria-live="polite">
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={isAr ? "ar" : "en"}
            className="lang-toggle-btn__label"
            {...labelMotion}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
          >
            {currentLabel}
          </motion.span>
        </AnimatePresence>
      </span>
    </button>
  );
}
