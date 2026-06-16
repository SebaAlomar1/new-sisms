import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import axios from "axios";
import type { TFunction } from "i18next";
import { BookOpen, FileText, Layers, X } from "lucide-react";
import {
  type KbPublishedArticle,
  type KbSuggestion,
  useKbOverview,
  useKbSearch,
} from "../../api/hooks/useKnowledgeBase";
import { KbCategoryGrid } from "../../components/knowledge/KbCategoryGrid";
import { KbCenterSearch } from "../../components/knowledge/KbCenterSearch";
import {
  categoryMatchesSection,
  excerptContent,
  KB_SECTIONS,
  type KbSectionId,
} from "../../domain/kb-sections";

type ArticleHit = KbPublishedArticle;

function formatKbError(e: unknown, t: TFunction): string {
  if (axios.isAxiosError(e)) {
    if (e.code === "ERR_NETWORK" || e.message === "Network Error") return t("errors.networkShort");
    const body = e.response?.data as { error?: { message?: string; details?: unknown } } | undefined;
    if (body?.error?.message === "Validation failed" && body.error.details) {
      return t("errors.validation", { details: JSON.stringify(body.error.details) });
    }
    return body?.error?.message ?? e.message ?? t("errors.requestFailed");
  }
  if (e instanceof Error) return e.message;
  return t("errors.requestFailed");
}

type Props = {
  showVisitorChrome?: boolean;
};

export function KnowledgeSearchPage({ showVisitorChrome = false }: Props) {
  const { t } = useTranslation();
  const [draft, setDraft] = useState("");
  const [liveQuery, setLiveQuery] = useState("");
  const [openArticleId, setOpenArticleId] = useState<number | null>(null);
  const [activeSection, setActiveSection] = useState<KbSectionId | "all">("all");
  const [categoryFilter, setCategoryFilter] = useState<number | null>(null);

  const overview = useKbOverview(categoryFilter);
  const { data, isLoading, isError, error } = useKbSearch(liveQuery);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const q = draft.trim();
      setLiveQuery(q);
      if (q.length === 0) setOpenArticleId(null);
    }, 320);
    return () => window.clearTimeout(timer);
  }, [draft]);

  const hasActiveSearch = liveQuery.length > 0;
  const searchHits = (data ?? []) as ArticleHit[];
  const openArticle = useMemo(() => {
    if (openArticleId === null) return undefined;
    const fromSearch = hasActiveSearch ? searchHits.find((a) => a.id === openArticleId) : undefined;
    if (fromSearch) return fromSearch;
    return overview.data?.articles.find((a) => a.id === openArticleId);
  }, [openArticleId, hasActiveSearch, searchHits, overview.data?.articles]);

  const browseArticles = useMemo(() => {
    const base = overview.data?.articles ?? [];
    if (activeSection === "all") return base;
    return base.filter((a) => categoryMatchesSection(a.category?.name ?? "", activeSection));
  }, [overview.data?.articles, activeSection]);

  const clearSearch = () => {
    setDraft("");
    setLiveQuery("");
    setOpenArticleId(null);
  };

  const flushSearch = () => {
    const q = draft.trim();
    setLiveQuery(q);
    if (q.length === 0) clearSearch();
    else setOpenArticleId(null);
  };

  const pickSuggestion = (suggestion: KbSuggestion) => {
    const q = suggestion.title.trim();
    setDraft(q);
    setLiveQuery(q);
    setOpenArticleId(suggestion.id);
  };

  const stats = overview.data?.stats;
  const categories = overview.data?.categories ?? [];

  const rootClass = showVisitorChrome ? "kb-center" : "kb-center kb-center--internal";

  return (
    <div className={rootClass}>
      <section className="kb-center__hero" aria-labelledby="kb-center-title">
        <div className="kb-center__hero-inner">
          <span className="kb-center__badge">
            <BookOpen className="h-3.5 w-3.5" aria-hidden strokeWidth={2} />
            {t("kb.badge")}
          </span>
          <h1 id="kb-center-title" className="kb-center__title">
            {t("kb.title")}
          </h1>
          <p className="kb-center__lead">{t("kb.mainLead")}</p>

          {stats ? (
            <div className="kb-center__stats" aria-label={t("kb.statsLabel")}>
              <span className="kb-center__stat">
                <FileText className="h-4 w-4 shrink-0 opacity-80" aria-hidden />
                <strong>{stats.articleCount}</strong>
                {t("kb.statArticles")}
              </span>
              <span className="kb-center__stat">
                <Layers className="h-4 w-4 shrink-0 opacity-80" aria-hidden />
                <strong>{stats.categoryCount}</strong>
                {t("kb.statCategories")}
              </span>
            </div>
          ) : null}

          <KbCenterSearch
            draft={draft}
            onDraftChange={(value) => {
              setDraft(value);
              if (value.trim().length === 0) clearSearch();
            }}
            onSubmit={flushSearch}
            onPickSuggestion={pickSuggestion}
          />
        </div>
      </section>

      <div className="kb-center__body">
        {openArticle ? (
          <article className="kb-center__detail" aria-labelledby="kb-article-title">
            <h2 id="kb-article-title" className="kb-center__detail-title">
              {openArticle.title}
            </h2>
            <p className="kb-center__detail-meta">
              {openArticle.category?.name ?? "—"}
              {openArticle.author?.fullName ? ` · ${openArticle.author.fullName}` : null}
            </p>
            <div className="kb-center__detail-body">{openArticle.content}</div>
            <div className="kb-center__detail-actions">
              <button type="button" className="kb-center__clear-btn" onClick={() => setOpenArticleId(null)}>
                <X className="h-4 w-4" aria-hidden />
                {t("common.close")}
              </button>
            </div>
          </article>
        ) : null}

        {hasActiveSearch && !openArticle ? (
          <section className="kb-center__results" aria-label={t("kb.resultsTitle")}>
            <div className="kb-center__results-header">
              <h2 className="kb-center__results-title">
                {t("kb.resultsTitle")} ({searchHits.length})
              </h2>
              <button type="button" className="kb-center__clear-btn" onClick={clearSearch}>
                <X className="h-4 w-4" aria-hidden />
                {t("kb.clearSearch")}
              </button>
            </div>

            {isLoading ? <p className="kb-center__loading">{t("kb.searching")}</p> : null}
            {isError ? (
              <p className="kb-center__error">{formatKbError(error, t)}</p>
            ) : null}

            {!isLoading && !isError ? (
              searchHits.length === 0 ? (
                <p className="kb-center__empty">{t("kb.noResults")}</p>
              ) : (
                <ul className="kb-center__result-list" role="list">
                  {searchHits.map((article) => (
                    <li key={article.id}>
                      <button
                        type="button"
                        className="kb-center__result-item"
                        onClick={() => setOpenArticleId(article.id)}
                      >
                        <span className="kb-center__article-cat">{article.category?.name ?? "—"}</span>
                        <h3 className="kb-center__article-title">{article.title}</h3>
                        <p className="kb-center__article-excerpt">{excerptContent(article.content)}</p>
                      </button>
                    </li>
                  ))}
                </ul>
              )
            ) : null}
          </section>
        ) : null}

        {!hasActiveSearch && !openArticle ? (
          <>
            <section className="kb-center__sections" aria-labelledby="kb-sections-title">
              <h2 id="kb-sections-title" className="kb-center__sections-title">
                {t("kb.sectionsTitle")}
              </h2>
              <div className="kb-center__section-grid">
                <button
                  type="button"
                  className={`kb-center__section-card${activeSection === "all" ? " kb-center__section-card--active" : ""}`}
                  onClick={() => setActiveSection("all")}
                >
                  <span className="kb-center__section-icon" aria-hidden>
                    <Layers className="h-4 w-4" strokeWidth={1.75} />
                  </span>
                  <span className="kb-center__section-name">{t("kb.sectionAll")}</span>
                  <span className="kb-center__section-desc">{t("kb.sectionAllDesc")}</span>
                </button>
                {KB_SECTIONS.map((section) => (
                  <button
                    key={section.id}
                    type="button"
                    className={`kb-center__section-card${activeSection === section.id ? " kb-center__section-card--active" : ""}`}
                    onClick={() => setActiveSection(section.id)}
                  >
                    <span className="kb-center__section-icon" aria-hidden>
                      <section.icon className="h-4 w-4" strokeWidth={1.75} />
                    </span>
                    <span className="kb-center__section-name">{t(section.labelKey)}</span>
                    <span className="kb-center__section-desc">{t(section.descKey)}</span>
                  </button>
                ))}
              </div>
            </section>

            {categories.length > 0 ? (
              <KbCategoryGrid
                categories={categories}
                selectedId={categoryFilter}
                onSelect={setCategoryFilter}
              />
            ) : null}

            <section aria-labelledby="kb-articles-title">
              <div className="kb-center__articles-header">
                <h2 id="kb-articles-title" className="kb-center__articles-title">
                  {activeSection === "all" ? t("kb.articlesTitle") : t(KB_SECTIONS.find((s) => s.id === activeSection)!.labelKey)}
                </h2>
                <span className="kb-center__articles-count">
                  {t("kb.articlesCount", { count: browseArticles.length })}
                </span>
              </div>

              {overview.isLoading ? <p className="kb-center__loading">{t("ui.loading")}</p> : null}
              {overview.isError ? (
                <p className="kb-center__error">{formatKbError(overview.error, t)}</p>
              ) : null}

              {!overview.isLoading && !overview.isError ? (
                browseArticles.length === 0 ? (
                  <p className="kb-center__empty">{t("kb.noArticlesInSection")}</p>
                ) : (
                  <div className="kb-center__article-grid">
                    {browseArticles.map((article) => (
                      <button
                        key={article.id}
                        type="button"
                        className="kb-center__article-card"
                        onClick={() => setOpenArticleId(article.id)}
                      >
                        <span className="kb-center__article-cat">{article.category?.name ?? "—"}</span>
                        <h3 className="kb-center__article-title">{article.title}</h3>
                        <p className="kb-center__article-excerpt">{excerptContent(article.content)}</p>
                        {article.author?.fullName ? (
                          <p className="kb-center__article-meta">{article.author.fullName}</p>
                        ) : null}
                      </button>
                    ))}
                  </div>
                )
              ) : null}
            </section>
          </>
        ) : null}
      </div>
    </div>
  );
}
