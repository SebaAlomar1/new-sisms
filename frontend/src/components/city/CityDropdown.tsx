import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Check, ChevronDown, HelpCircle, MapPin } from "lucide-react";
import { useTranslation } from "react-i18next";
import { CITY_NOT_LISTED } from "../../constants/city";
import { cityAuthLabel, dedupeCitiesByNormalizedName, filterCitiesForAuthPicker } from "../../utils/cityDisplay";
import { cityLabel, useCities, type CityRow } from "../../api/hooks/useCities";
import { easeOutExpo } from "../../theme/motion";

export type CityDropdownVariant = "auth" | "dashboard";

export type CityDropdownProps = {
  value: string;
  onChange: (cityId: string) => void;
  onBlur?: () => void;
  disabled?: boolean;
  variant?: CityDropdownVariant;
  id?: string;
  compact?: boolean;
  className?: string;
  /** Show "My city is not listed" — login/register only. */
  showNotListedOption?: boolean;
  /** Dark dashboard top bar styling */
  inHeader?: boolean;
  /** Highlight auth field when validation failed */
  invalid?: boolean;
  ariaDescribedBy?: string;
};

const MENU_GAP = 8;

export function CityDropdown({
  value,
  onChange,
  onBlur,
  disabled = false,
  variant = "dashboard",
  id,
  compact = false,
  className = "",
  showNotListedOption = false,
  inHeader = false,
  invalid = false,
  ariaDescribedBy,
}: CityDropdownProps) {
  const { t, i18n } = useTranslation();
  const isAuth = variant === "auth";
  const citiesQuery = useCities();
  const rawCities = citiesQuery.data ?? [];
  const cities = isAuth ? filterCitiesForAuthPicker(rawCities) : dedupeCitiesByNormalizedName(rawCities);
  const reactId = useId();
  const listId = `city-dropdown-${reactId.replace(/:/g, "")}`;
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [menuStyle, setMenuStyle] = useState<{ top: number; left: number; width: number } | null>(null);

  const isNotListed = value === CITY_NOT_LISTED;

  useEffect(() => {
    if (citiesQuery.isLoading || cities.length === 0) return;
    if (!value || isNotListed) return;
    if (!cities.some((c) => String(c.id) === value)) {
      onChange("");
    }
  }, [citiesQuery.isLoading, cities, value, isNotListed, onChange]);

  const selectedCity = cities.find((c) => String(c.id) === value);
  const selectedLabel = isNotListed
    ? t("city.notListed")
    : selectedCity
      ? isAuth
        ? cityAuthLabel(selectedCity)
        : cityLabel(selectedCity, i18n.language)
      : citiesQuery.isLoading
        ? t("city.loading")
        : t("city.selectPlaceholder");

  const updateMenuPosition = () => {
    const el = triggerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    setMenuStyle({
      top: rect.bottom + MENU_GAP,
      left: rect.left,
      width: Math.max(rect.width, isAuth ? rect.width : 200),
    });
  };

  const close = () => {
    setOpen(false);
    onBlur?.();
  };

  const pick = (cityId: string) => {
    onChange(cityId);
    close();
  };

  useLayoutEffect(() => {
    if (!open) {
      setMenuStyle(null);
      return;
    }
    updateMenuPosition();
  }, [open, value, isAuth]);

  useEffect(() => {
    if (!open) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    const onScroll = (e: Event) => {
      const menu = document.getElementById(listId);
      if (menu?.contains(e.target as Node)) return;
      close();
    };

    window.addEventListener("resize", close);
    window.addEventListener("scroll", onScroll, true);
    window.addEventListener("keydown", onKeyDown);

    return () => {
      window.removeEventListener("resize", close);
      window.removeEventListener("scroll", onScroll, true);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, listId]);

  useEffect(() => {
    if (!open) return;

    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node;
      if (rootRef.current?.contains(target)) return;
      const menu = document.getElementById(listId);
      if (menu?.contains(target)) return;
      close();
    };

    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open, listId]);

  const shellClass = isAuth
    ? "relative w-full"
    : inHeader
      ? "city-dropdown city-dropdown--header relative inline-flex min-w-[8.5rem] items-center gap-2 rounded-[0.625rem] border px-2.5 shadow-none"
      : `relative inline-flex min-w-[10rem] items-center gap-2 rounded-xl border border-border/70 bg-surface px-3 py-2 shadow-sm transition-shadow duration-200 ${
          open ? "shadow-md ring-2 ring-primary/20" : "hover:shadow-md hover:ring-1 hover:ring-primary/15"
        }`;

  const triggerClass = isAuth
    ? "portal-field flex w-full cursor-pointer items-center gap-2 text-start outline-none transition-[box-shadow,ring-color] duration-200 focus-visible:ring-2 focus-visible:ring-primary/30"
    : inHeader
      ? "city-dropdown__trigger flex min-w-0 flex-1 cursor-pointer items-center gap-2 border-0 bg-transparent text-sm font-semibold outline-none"
      : "flex min-w-[8.5rem] flex-1 cursor-pointer items-center gap-2 border-0 bg-transparent text-sm font-semibold text-text-main outline-none";

  const isDisabled = disabled || citiesQuery.isLoading || cities.length === 0;

  return (
    <div ref={rootRef} className={`${shellClass} ${className}`.trim()}>
      {!isAuth ? (
        <motion.span
          animate={open ? { scale: 1.08 } : { scale: 1 }}
          transition={{ duration: 0.2, ease: easeOutExpo }}
          className="pointer-events-none shrink-0 text-primary"
        >
          <MapPin className="h-4 w-4" aria-hidden />
        </motion.span>
      ) : null}

      {!isAuth && !compact ? (
        <span className="pointer-events-none text-xs font-medium text-text-muted">{t("city.selectLabel")}</span>
      ) : null}

      <div className={isAuth ? "portal-field-wrap relative w-full" : "relative min-w-0 flex-1"}>
        {isAuth ? (
          <motion.span
            animate={open ? { scale: 1.1, rotate: -6 } : { scale: 1, rotate: 0 }}
            transition={{ duration: 0.25, ease: easeOutExpo }}
            className="portal-field-icon pointer-events-none"
          >
            <MapPin strokeWidth={1.75} aria-hidden />
          </motion.span>
        ) : null}

        <button
          ref={triggerRef}
          id={id}
          type="button"
          disabled={isDisabled}
          className={`${triggerClass} ${isAuth ? "pe-10 ps-[2.65rem]" : "pe-7"} ${open && isAuth ? "ring-2 ring-primary/25" : ""} ${invalid && isAuth ? "portal-field--invalid" : ""}`}
          onClick={() => !isDisabled && setOpen((prev) => !prev)}
          aria-expanded={open}
          aria-haspopup="listbox"
          aria-controls={listId}
          aria-label={t("city.selectLabel")}
          aria-describedby={ariaDescribedBy}
          aria-invalid={invalid || undefined}
        >
          <span className={`truncate ${!selectedCity && !isNotListed ? "text-text-muted" : ""}`}>{selectedLabel}</span>
        </button>

        <motion.span
          animate={{ rotate: open ? 180 : 0 }}
          transition={{ duration: 0.25, ease: easeOutExpo }}
          className={`pointer-events-none absolute top-1/2 -translate-y-1/2 text-text-muted ${
            isAuth ? "end-3" : "end-0"
          }`}
        >
          <ChevronDown className="h-4 w-4" aria-hidden />
        </motion.span>
      </div>

      {createPortal(
        <AnimatePresence>
          {open && menuStyle ? (
            <motion.div
              key="city-menu-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
              className="fixed inset-0 z-[199]"
              aria-hidden
              onClick={close}
            />
          ) : null}
        </AnimatePresence>,
        document.body
      )}

      {createPortal(
        <AnimatePresence>
          {open && menuStyle ? (
            <motion.ul
              id={listId}
              role="listbox"
              aria-label={t("city.selectLabel")}
              initial={{ opacity: 0, y: -10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6, scale: 0.97 }}
              transition={{ duration: 0.22, ease: easeOutExpo }}
              className="fixed z-[200] origin-top overflow-y-auto overscroll-contain rounded-xl border border-border/80 bg-surface/95 py-1.5 shadow-[0_16px_40px_rgba(15,23,42,0.16)] backdrop-blur-md"
              style={{
                top: menuStyle.top,
                left: menuStyle.left,
                width: menuStyle.width,
                maxHeight: `min(${(cities.length + (showNotListedOption ? 1 : 0)) * 2.85 + 0.75}rem, calc(100dvh - ${menuStyle.top + 12}px))`,
              }}
            >
              {showNotListedOption ? (
                <>
                  <motion.li
                    role="presentation"
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0, duration: 0.2, ease: easeOutExpo }}
                  >
                    <button
                      type="button"
                      role="option"
                      aria-selected={isNotListed}
                      className={`group flex w-full items-center gap-2.5 px-3 py-2.5 text-start text-sm transition-colors duration-150 ${
                        isNotListed
                          ? "bg-amber-500/12 font-semibold text-amber-700 dark:text-amber-400"
                          : "font-medium text-text-main hover:bg-amber-500/8"
                      }`}
                      onClick={() => pick(CITY_NOT_LISTED)}
                    >
                      <span
                        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg transition-colors duration-150 ${
                          isNotListed
                            ? "bg-amber-500/15 text-amber-700 dark:text-amber-400"
                            : "bg-bg-secondary text-text-muted group-hover:bg-amber-500/10 group-hover:text-amber-600"
                        }`}
                      >
                        <HelpCircle className="h-3.5 w-3.5" aria-hidden />
                      </span>
                      <span className="min-w-0 flex-1">{t("city.notListed")}</span>
                      {isNotListed ? <Check className="h-4 w-4 shrink-0 text-amber-600" aria-hidden /> : null}
                    </button>
                  </motion.li>
                  <li role="separator" className="my-1 border-t border-border/60" />
                </>
              ) : null}
              {cities.map((city: CityRow, index) => {
                const active = String(city.id) === value;
                const staggerIndex = showNotListedOption ? index + 1 : index;
                return (
                  <motion.li
                    key={city.id}
                    role="presentation"
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: staggerIndex * 0.035, duration: 0.2, ease: easeOutExpo }}
                  >
                    <button
                      type="button"
                      role="option"
                      aria-selected={active}
                      className={`group flex w-full items-center gap-2.5 px-3 py-2.5 text-start text-sm transition-colors duration-150 ${
                        active
                          ? "bg-primary/12 font-semibold text-primary"
                          : "font-medium text-text-main hover:bg-primary/8"
                      }`}
                      onClick={() => pick(String(city.id))}
                    >
                      <span
                        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg transition-colors duration-150 ${
                          active
                            ? "bg-primary/15 text-primary"
                            : "bg-bg-secondary text-text-muted group-hover:bg-primary/10 group-hover:text-primary"
                        }`}
                      >
                        <MapPin className="h-3.5 w-3.5" aria-hidden />
                      </span>
                      <span className="min-w-0 flex-1 truncate">
                        {isAuth ? cityAuthLabel(city) : cityLabel(city, i18n.language)}
                      </span>
                      <AnimatePresence>
                        {active ? (
                          <motion.span
                            initial={{ scale: 0, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0, opacity: 0 }}
                            transition={{ duration: 0.18, ease: easeOutExpo }}
                          >
                            <Check className="h-4 w-4 shrink-0 text-primary" aria-hidden />
                          </motion.span>
                        ) : null}
                      </AnimatePresence>
                    </button>
                  </motion.li>
                );
              })}
            </motion.ul>
          ) : null}
        </AnimatePresence>,
        document.body
      )}
    </div>
  );
}
