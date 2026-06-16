import { useTranslation } from "react-i18next";

export function PublicFooter() {
  const { t } = useTranslation();
  const year = new Date().getFullYear();

  return (
    <footer className="public-site-footer relative z-10" role="contentinfo">
      <div className="public-site-footer-inner">
        <p className="public-site-footer-tagline">{t("public.footerTagline")}</p>
        <p className="public-site-footer-copy">{t("public.footerCopy", { year })}</p>
      </div>
    </footer>
  );
}
