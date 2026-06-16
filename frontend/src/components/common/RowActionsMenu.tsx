import { useEffect, useRef, useState, type ReactNode } from "react";
import { MoreHorizontal } from "lucide-react";
import { useTranslation } from "react-i18next";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { iconBtn } from "../../theme/classes";

export type RowAction = {
  label: string;
  onClick: () => void;
  destructive?: boolean;
  icon?: ReactNode;
};

export function RowActionsMenu({
  actions,
  label,
  compact = false,
}: {
  actions: RowAction[];
  label?: string;
  compact?: boolean;
}) {
  const { t } = useTranslation();
  const menuLabel = label ?? t("ui.rowActions");
  const [open, setOpen] = useState(false);
  const [focusIndex, setFocusIndex] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const reduce = useReducedMotion();

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  useEffect(() => {
    if (open) {
      setFocusIndex(0);
      requestAnimationFrame(() => itemRefs.current[0]?.focus());
    }
  }, [open]);

  const onMenuKeyDown = (e: React.KeyboardEvent) => {
    if (!actions.length) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      const next = (focusIndex + 1) % actions.length;
      setFocusIndex(next);
      itemRefs.current[next]?.focus();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      const next = (focusIndex - 1 + actions.length) % actions.length;
      setFocusIndex(next);
      itemRefs.current[next]?.focus();
    } else if (e.key === "Home") {
      e.preventDefault();
      setFocusIndex(0);
      itemRefs.current[0]?.focus();
    } else if (e.key === "End") {
      e.preventDefault();
      const last = actions.length - 1;
      setFocusIndex(last);
      itemRefs.current[last]?.focus();
    }
  };

  return (
    <div className="relative inline-flex" ref={ref}>
      <button
        type="button"
        className={compact ? "row-actions-btn--compact" : iconBtn}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label={menuLabel}
        onClick={() => setOpen((v) => !v)}
      >
        <MoreHorizontal className={compact ? "h-3.5 w-3.5" : "h-4 w-4"} aria-hidden />
      </button>
      <AnimatePresence>
        {open ? (
          <motion.ul
            role="menu"
            onKeyDown={onMenuKeyDown}
            initial={reduce ? false : { opacity: 0, scale: 0.96, y: -4 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={reduce ? undefined : { opacity: 0, scale: 0.96, y: -4 }}
            transition={{ duration: 0.18 }}
            className="absolute end-0 top-full z-50 mt-1 min-w-[10rem] overflow-hidden rounded-xl border border-border/80 bg-surface/95 py-1 shadow-modal backdrop-blur-xl"
          >
            {actions.map((action, index) => (
              <li key={action.label} role="none">
                <button
                  type="button"
                  role="menuitem"
                  ref={(el) => {
                    itemRefs.current[index] = el;
                  }}
                  className={`type-small flex w-full items-center gap-2 px-3 py-2 text-start transition-colors hover:bg-bg-secondary ${
                    action.destructive ? "text-error hover:bg-error/10" : "text-text-main"
                  }`}
                  onClick={() => {
                    setOpen(false);
                    action.onClick();
                  }}
                >
                  {action.icon}
                  {action.label}
                </button>
              </li>
            ))}
          </motion.ul>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
