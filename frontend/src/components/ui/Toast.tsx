import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { CheckCircle2, AlertCircle, Info, TriangleAlert, X } from "lucide-react";
import { playNotificationSound } from "../../utils/notificationSound";

export type ToastVariant = "success" | "error" | "info" | "warning";

type ToastItem = {
  id: string;
  message: string;
  variant: ToastVariant;
};

type ToastContextValue = {
  toast: (message: string, variant?: ToastVariant) => void;
  success: (message: string) => void;
  error: (message: string) => void;
  info: (message: string) => void;
  warning: (message: string) => void;
};

const ToastContext = createContext<ToastContextValue | null>(null);

const variantStyles: Record<ToastVariant, string> = {
  success: "border-success/25 bg-surface/95 text-text-main ring-success/20",
  error: "border-error/25 bg-surface/95 text-text-main ring-error/20",
  info: "border-primary/20 bg-surface/95 text-text-main ring-primary/15",
  warning: "border-warning/25 bg-surface/95 text-text-main ring-warning/20",
};

const variantIcon: Record<ToastVariant, typeof CheckCircle2> = {
  success: CheckCircle2,
  error: AlertCircle,
  info: Info,
  warning: TriangleAlert,
};

const iconColor: Record<ToastVariant, string> = {
  success: "text-success",
  error: "text-error",
  info: "text-primary",
  warning: "text-warning",
};

function ToastStack({ items, onDismiss }: { items: ToastItem[]; onDismiss: (id: string) => void }) {
  const reduce = useReducedMotion();

  return (
    <div
      className="pointer-events-none fixed bottom-4 end-4 z-[100] flex w-[min(100vw-2rem,24rem)] flex-col gap-2 sm:bottom-6 sm:end-6"
      aria-live="polite"
    >
      <AnimatePresence initial={false}>
        {items.map((item) => {
          const Icon = variantIcon[item.variant];
          return (
            <motion.div
              key={item.id}
              layout={!reduce}
              initial={reduce ? false : { opacity: 0, y: 12, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={reduce ? undefined : { opacity: 0, y: 8, scale: 0.98 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className={`pointer-events-auto flex items-start gap-3 rounded-xl border px-4 py-3 shadow-modal ring-1 backdrop-blur-xl ${variantStyles[item.variant]}`}
            >
              <Icon className={`mt-0.5 h-5 w-5 shrink-0 ${iconColor[item.variant]}`} aria-hidden />
              <p className="min-w-0 flex-1 type-body leading-snug">{item.message}</p>
              <button
                type="button"
                className="shrink-0 rounded-lg p-1 text-text-muted transition-colors hover:bg-bg-secondary hover:text-text-main"
                onClick={() => onDismiss(item.id)}
                aria-label="Dismiss"
              >
                <X className="h-4 w-4" aria-hidden />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);

  const dismiss = useCallback((id: string) => {
    setItems((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const push = useCallback((message: string, variant: ToastVariant = "info") => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    playNotificationSound();
    setItems((prev) => [...prev.slice(-4), { id, message, variant }]);
    window.setTimeout(() => dismiss(id), 5000);
  }, [dismiss]);

  const value = useMemo<ToastContextValue>(
    () => ({
      toast: push,
      success: (m) => push(m, "success"),
      error: (m) => push(m, "error"),
      info: (m) => push(m, "info"),
      warning: (m) => push(m, "warning"),
    }),
    [push]
  );

  return (
    <ToastContext.Provider value={value}>
      {children}
      <ToastStack items={items} onDismiss={dismiss} />
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error("useToast must be used within ToastProvider");
  }
  return ctx;
}
