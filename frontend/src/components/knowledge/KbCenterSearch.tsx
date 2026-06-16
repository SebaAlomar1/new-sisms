import { useEffect, useId, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { useTranslation } from "react-i18next";
import { Search } from "lucide-react";
import { type KbSuggestion, useKbSuggestions } from "../../api/hooks/useKnowledgeBase";

type KbCenterSearchProps = {
  draft: string;
  onDraftChange: (value: string) => void;
  onSubmit: () => void;
  onPickSuggestion: (suggestion: KbSuggestion) => void;
  disabled?: boolean;
};

export function KbCenterSearch({
  draft,
  onDraftChange,
  onSubmit,
  onPickSuggestion,
  disabled = false,
}: KbCenterSearchProps) {
  const { t } = useTranslation();
  const inputId = useId();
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
      event.preventDefault();
      onSubmit();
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

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    onSubmit();
  };

  return (
    <form className="kb-center__search-wrap" onSubmit={handleSubmit}>
      <label htmlFor={inputId} className="kb-center__search-label">
        {t("kb.queryLabel")}
      </label>
      <div className="kb-center__search-row">
        <div ref={wrapRef} className="kb-center__search-input-wrap">
          <Search className="kb-center__search-icon" aria-hidden strokeWidth={2} />
          <input
            id={inputId}
            type="search"
            value={draft}
            onChange={(e) => onDraftChange(e.target.value)}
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
            className="kb-center__search-input"
            disabled={disabled}
          />
          {showDropdown ? (
            <ul id={listId} role="listbox" className="kb-center__suggestions" aria-label={t("kb.suggestions")}>
              {isFetching && suggestions.length === 0 ? (
                <li className="kb-center__suggestion kb-center__suggestion--muted" role="presentation">
                  <span className="kb-center__suggestion-title">{t("kb.searchingSuggestions")}</span>
                </li>
              ) : null}
              {suggestions.map((suggestion, index) => (
                <li key={suggestion.id} role="option" aria-selected={index === activeIndex}>
                  <button
                    type="button"
                    id={`${listId}-option-${index}`}
                    className={`kb-center__suggestion${index === activeIndex ? " kb-center__suggestion--active" : ""}`}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => pick(suggestion)}
                  >
                    <span className="kb-center__suggestion-title">{suggestion.title}</span>
                    {suggestion.category?.name ? (
                      <span className="kb-center__suggestion-cat">{suggestion.category.name}</span>
                    ) : null}
                  </button>
                </li>
              ))}
              {!isFetching && suggestions.length === 0 ? (
                <li className="kb-center__suggestion" role="presentation">
                  <span className="kb-center__suggestion-title">{t("kb.noSuggestions")}</span>
                </li>
              ) : null}
            </ul>
          ) : null}
        </div>
        <button type="submit" className="kb-center__search-btn" disabled={disabled || draft.trim().length === 0}>
          <Search className="h-4 w-4" aria-hidden strokeWidth={2} />
          {t("kb.search")}
        </button>
      </div>
      <p className="kb-center__search-hint">{t("kb.hint")}</p>
    </form>
  );
}
