import { useTranslation } from "react-i18next";
import {
  KB_CATEGORY_ALL_ICON,
  resolveKbCategoryIcon,
  shortKbCategoryLabel,
} from "../../domain/kb-category-icons";

type CategoryItem = {
  id: number;
  name: string;
  articleCount: number;
};

type KbCategoryGridProps = {
  categories: CategoryItem[];
  selectedId: number | null;
  onSelect: (categoryId: number | null) => void;
};

export function KbCategoryGrid({
  categories,
  selectedId,
  onSelect,
}: KbCategoryGridProps) {
  const { t } = useTranslation();
  const AllIcon = KB_CATEGORY_ALL_ICON;

  return (
    <section className="kb-center__categories" aria-labelledby="kb-categories-title">
      <header className="kb-center__categories-header">
        <h2 id="kb-categories-title" className="kb-center__categories-title">
          {t("kb.filterCategories")}
        </h2>
        <p className="kb-center__categories-lead">{t("kb.categoriesLead")}</p>
      </header>

      <div className="kb-center__category-grid" role="group" aria-label={t("kb.filterCategories")}>
        <button
          type="button"
          className={`kb-center__category-card${selectedId === null ? " kb-center__category-card--active" : ""}`}
          onClick={() => onSelect(null)}
          aria-pressed={selectedId === null}
        >
          <span className="kb-center__category-icon kb-center__category-icon--all" aria-hidden>
            <AllIcon className="h-5 w-5" strokeWidth={1.75} />
          </span>
          <span className="kb-center__category-name">{t("kb.filterAll")}</span>
        </button>

        {categories.map((cat) => {
          const Icon = resolveKbCategoryIcon(cat.name);
          const isActive = selectedId === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              className={`kb-center__category-card${isActive ? " kb-center__category-card--active" : ""}`}
              onClick={() => onSelect(cat.id)}
              aria-pressed={isActive}
            >
              <span className="kb-center__category-icon" aria-hidden>
                <Icon className="h-5 w-5" strokeWidth={1.75} />
              </span>
              <span className="kb-center__category-name">{shortKbCategoryLabel(cat.name)}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
