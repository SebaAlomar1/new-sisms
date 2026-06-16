import { ExternalLink, MapPinned } from "lucide-react";
import { useTranslation } from "react-i18next";
import { buildMapsEmbedUrl, buildMapsSearchUrl } from "../../utils/mapLinks";
import { btnSecondary, cardPadding, mutedText, sectionIconPrimary, sectionTitle } from "../../theme/classes";

export function MapBlock({
  location,
  title,
}: {
  location: string;
  title: string;
}) {
  const { t } = useTranslation();
  const trimmed = location.trim();
  if (!trimmed) return null;

  const mapSrc = buildMapsEmbedUrl(trimmed);
  const openUrl = buildMapsSearchUrl(trimmed);

  return (
    <section className={cardPadding}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <h2 className={`flex items-center gap-2 ${sectionTitle}`}>
          <MapPinned className={sectionIconPrimary} aria-hidden />
          {title}
        </h2>
        <a
          href={openUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={`${btnSecondary} inline-flex items-center gap-2 text-sm`}
        >
          <ExternalLink className="h-4 w-4 shrink-0" aria-hidden />
          {t("ui.openLocation")}
        </a>
      </div>
      <p className={`mt-1 text-xs ${mutedText}`}>{trimmed}</p>
      <div className="mt-3 overflow-hidden rounded-xl border border-border">
        <iframe title={title} src={mapSrc} className="h-56 w-full" loading="lazy" />
      </div>
    </section>
  );
}
