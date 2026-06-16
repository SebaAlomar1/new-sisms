import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { useTranslation } from "react-i18next";
import { Search } from "lucide-react";
import { type KbSuggestion, useKbSuggestions } from "../../api/hooks/useKnowledgeBase";

type KbSearchAutocompleteProps = {
  draft: string;
  onDraftChange: (value: string) => void;
  onPickSuggestion: (suggestion: KbSuggestion) => void;
  onSubmit?: () => void;
  variant?: "visitor" | "internal";
  inputId?: string;
  disabled?: boolean;
};

export function KbSearchAutocomplete({
  draft,
  onDraftChange,
  onPickSuggestion,
  onSubmit,
  variant = "visitor",
  inputId,
  disabled = false,
}: KbSearchAutocompleteProps) {
  const { t } = useTranslation();
  const listId = useId();
  const wrapRef = useRef<HTMLDivElement>(null);
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [focused, setFocused] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedQuery(draft.trim()), 280);
    return () => window.clearTimeout(timer);
  }, [draft]);

  const suggestionsEnabled = debouncedQuery.length > 0 && !disabled;
  const { data: suggestions = [], isFetching } = useKbSuggestions(debouncedQuery, suggestionsEnabled);
  const showDropdown =
    debouncedQuery.length > 0 && !disabled && (focused || isFetching || suggestions.length > 0);

  useEffect(() => {
    setActiveIndex(-1);
  }, [debouncedQuery, suggestions.length]);

  const pick = (suggestion: KbSuggestion) => {
    onDraftChange(suggestion.title);
    onPickSuggestion(suggestion);
    setFocused(false);
    setActiveIndex(-1);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter") {
      if (showDropdown && activeIndex >= 0 && suggestions[activeIndex]) {
        event.preventDefault();
        pick(suggestions[activeIndex]!);
        return;
      }
      onSubmit?.();
      return;
    }

    if (!showDropdown || suggestions.length === 0) return;

    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((prev) => (prev + 1) % suggestions.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((prev) => (prev <= 0 ? suggestions.length - 1 : prev - 1));
    } else if (event.key === "Escape") {
      setFocused(false);
      setActiveIndex(-1);
    }
  };

  const handleBlur = () => {
    window.setTimeout(() => {
      if (!wrapRef.current?.contains(document.activeElement)) {
        setFocused(false);
        setActiveIndex(-1);
      }
    }, 120);
  };

  const inputClass =
    variant === "visitor"
      ? "kb-search-field-lg kb-search-field-glass"
      : "w-full rounded-xl border border-border bg-surface/80 px-10 py-2 text-sm text-text-main outline-none backdrop-blur-sm focus:border-accent focus:ring-2 focus:ring-accent/20";

  return (
    <div
      ref={wrapRef}
      className={variant === "visitor" ? "kb-search-autocomplete kb-search-input-wrap" : "relative min-w-0 flex-1"}
    >
      <Search className={variant === "visitor" ? "kb-search-field-leading-icon" : "pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted"} aria-hidden />
      <input
        id={inputId}
        type="search"
        value={draft}
        onChange={(event) => onDraftChange(event.target.value)}
        onFocus={() => setFocused(true)}
        onBlur={handleBlur}
        onKeyDown={handleKeyDown}
        placeholder={t("kb.searchPlaceholder")}
        autoComplete="off"
        role="combobox"
        aria-expanded={showDropdown}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={activeIndex >= 0 ? `${listId}-option-${activeIndex}` : undefined}
        className={inputClass}
        disabled={disabled}
      />

      {showDropdown ? (
        <ul id={listId} role="listbox" className="kb-suggestions-dropdown" aria-label={t("kb.suggestions")}>
          {isFetching && suggestions.length === 0 ? (
            <li className="kb-suggestions-item kb-suggestions-item--muted" role="presentation">
              {t("kb.searchingSuggestions")}
            </li>
          ) : null}

          {suggestions.map((suggestion, index) => (
            <li key={suggestion.id} role="option" aria-selected={index === activeIndex}>
              <button
                type="button"
                id={`${listId}-option-${index}`}
                className={`kb-suggestions-item${index === activeIndex ? " kb-suggestions-item--active" : ""}`}
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => pick(suggestion)}
              >
                <span className="kb-suggestions-title">{suggestion.title}</span>
                {suggestion.category?.name ? (
                  <span className="kb-suggestions-category">{suggestion.category.name}</span>
                ) : null}
              </button>
            </li>
          ))}

          {!isFetching && suggestions.length === 0 ? (
            <li className="kb-suggestions-item kb-suggestions-item--muted" role="presentation">
              {t("kb.noSuggestions")}
            </li>
          ) : null}
        </ul>
      ) : null}
    </div>
  );
}
