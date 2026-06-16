import { motion, useReducedMotion } from "framer-motion";
import { Loader2 } from "lucide-react";
import { useTranslation } from "react-i18next";

export function LoadingOverlay({
  show,
  label,
  fullscreen = false,
}: {
  show: boolean;
  label?: string;
  fullscreen?: boolean;
}) {
  const { t } = useTranslation();
  const reduce = useReducedMotion();
  const text = label ?? t("ui.loading");

  if (!show) return null;

  const position = fullscreen
    ? "fixed inset-0 z-[80]"
    : "absolute inset-0 z-20 rounded-[inherit]";

  if (reduce) {
    return (
      <div
        className={`${position} flex items-center justify-center bg-bg-main/70 backdrop-blur-[2px]`}
        role="status"
        aria-live="polite"
        aria-busy="true"
      >
        <span className="type-small font-medium text-text-secondary">{text}</span>
      </div>
    );
  }

  return (
    <motion.div
      className={`${position} flex flex-col items-center justify-center gap-3 bg-bg-main/60 backdrop-blur-sm`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      role="status"
      aria-live="polite"
      aria-busy="true"
    >
      <Loader2 className="h-8 w-8 animate-spin text-primary" aria-hidden />
      <span className="type-small font-medium text-text-secondary">{text}</span>
    </motion.div>
  );
}
