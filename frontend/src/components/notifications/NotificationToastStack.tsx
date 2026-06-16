import { AnimatePresence, motion } from "framer-motion";
import { Bell, X } from "lucide-react";
import type { ToastAlert } from "../../hooks/useRealtimeAlerts";

export function NotificationToastStack({
  toasts,
  onDismiss,
}: {
  toasts: ToastAlert[];
  onDismiss: (id: string) => void;
}) {
  return (
    <div
      className="pointer-events-none fixed end-4 top-20 z-[90] flex w-[min(100%,22rem)] flex-col gap-2"
      aria-live="polite"
    >
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            initial={{ opacity: 0, x: 24, scale: 0.96 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 24, scale: 0.96 }}
            transition={{ type: "spring", stiffness: 420, damping: 32 }}
            className="pointer-events-auto flex items-start gap-3 rounded-2xl border border-primary/20 bg-surface/95 p-4 shadow-glow backdrop-blur-2xl"
          >
            <Bell className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden />
            <p className="min-w-0 flex-1 text-sm text-text-main">{t.message}</p>
            <button
              type="button"
              className="shrink-0 rounded p-1 text-text-muted hover:bg-bg-secondary hover:text-text-main"
              aria-label="Dismiss"
              onClick={() => onDismiss(t.id)}
            >
              <X className="h-4 w-4" aria-hidden />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
