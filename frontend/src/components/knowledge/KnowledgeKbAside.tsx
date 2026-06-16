import { useTranslation } from "react-i18next";
import { AlertTriangle, BookOpen, Radio, Wrench } from "lucide-react";

const FLOATING_ICONS = [
  { Icon: BookOpen, className: "start-[6%] top-[14%] h-14 w-14 rotate-6" },
  { Icon: AlertTriangle, className: "end-[8%] top-[20%] h-12 w-12 -rotate-6" },
  { Icon: Wrench, className: "start-[14%] bottom-[16%] h-11 w-11 rotate-3" },
  { Icon: Radio, className: "end-[12%] bottom-[12%] h-16 w-16 -rotate-12" },
] as const;

export function KnowledgeKbAside() {
  const { t } = useTranslation();

  return (
    <aside className="kb-page-hero relative hidden min-h-[20rem] flex-1 flex-col justify-center lg:flex lg:max-w-[24rem] xl:max-w-md">
      <div className="relative px-1 py-2 xl:px-2">
        {FLOATING_ICONS.map(({ Icon, className }, index) => (
          <Icon
            key={index}
            className={`pointer-events-none absolute text-sky-300/14 dark:text-sky-200/18 ${className}`}
            strokeWidth={1.25}
            aria-hidden
          />
        ))}
        <p className="kb-hero-badge relative">{t("kb.badge")}</p>
        <h1 className="kb-page-title relative mt-5">{t("kb.title")}</h1>
        <p className="kb-main-lead relative mt-5">{t("kb.mainLead")}</p>
      </div>
    </aside>
  );
}
