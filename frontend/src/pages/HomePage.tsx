import { useTranslation } from "react-i18next";
import {
  BookOpen,
  Building2,
  ClipboardCheck,
  FileText,
  LayoutDashboard,
  LogIn,
  Shield,
  ShieldCheck,
  UserPlus,
  Users,
  ClipboardList,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useAppSelector } from "../hooks/useAppSelector";
import { homePathForUser } from "../utils/authPaths";
import { PortalHeroIllustration } from "../components/illustrations/PortalIllustration";

type HeroButton = {
  to: string;
  label: string;
  icon: typeof LogIn;
  variant: "primary" | "secondary";
};

export function HomePage() {
  const { t } = useTranslation();
  const user = useAppSelector((s) => s.auth.user);
  const dashboardHref = user ? homePathForUser(user) : "/login";

  const heroButtons: HeroButton[] = user
    ? [
        { to: dashboardHref, label: t("home.goDashboard"), icon: LayoutDashboard, variant: "primary" },
        { to: "/kb", label: t("home.browseKb"), icon: BookOpen, variant: "secondary" },
      ]
    : [
        { to: "/login", label: t("home.signIn"), icon: LogIn, variant: "primary" },
        { to: "/register", label: t("home.createAccount"), icon: UserPlus, variant: "secondary" },
        { to: "/kb", label: t("home.browseKb"), icon: BookOpen, variant: "secondary" },
      ];

  const trustItems = [
    { icon: ShieldCheck, label: t("home.trustSecure") },
    { icon: ClipboardList, label: t("home.trustAudit") },
    { icon: ClipboardCheck, label: t("home.trustSla") },
  ];

  const stats = [
    { icon: Building2, value: t("home.statDepartmentsValue"), label: t("home.statDepartmentsLabel") },
    { icon: ClipboardCheck, value: t("home.statSlaValue"), label: t("home.statSlaLabel") },
    { icon: FileText, value: t("home.statAuditValue"), label: t("home.statAuditLabel") },
    { icon: Users, value: t("home.statRolesValue"), label: t("home.statRolesLabel") },
  ];

  const goals = [
    { title: t("home.goal1Title"), desc: t("home.goal1Desc") },
    { title: t("home.goal2Title"), desc: t("home.goal2Desc") },
    { title: t("home.goal3Title"), desc: t("home.goal3Desc") },
  ];

  const services = [
    { to: "/login", icon: LogIn, title: t("home.quickLinkLoginTitle"), desc: t("home.quickLinkLoginDesc") },
    { to: "/register", icon: UserPlus, title: t("home.quickLinkRegisterTitle"), desc: t("home.quickLinkRegisterDesc") },
    { to: "/kb", icon: BookOpen, title: t("home.quickLinkKbTitle"), desc: t("home.quickLinkKbDesc") },
  ];

  const roles = [
    { icon: Users, title: t("home.citizenTitle"), desc: t("home.citizenDesc"), tag: t("home.citizenTag") },
    { icon: FileText, title: t("home.employeeTitle"), desc: t("home.employeeDesc"), tag: t("home.employeeTag") },
    { icon: Shield, title: t("home.adminTitle"), desc: t("home.adminDesc"), tag: t("home.adminTag") },
  ];

  return (
    <div className="gov-home">
      <section className="gov-hero" aria-labelledby="gov-hero-title">
        <div className="gov-hero__inner gov-container">
          <div className="gov-hero__grid">
            <div className="gov-hero__content">
              <span className="gov-hero__badge">{t("public.brandTagline")}</span>
              <h1 id="gov-hero-title" className="gov-hero__title">
                {t("home.title")}
              </h1>
              <p className="gov-hero__lead">
                {t("home.subtitleLine1")} {t("home.subtitleLine2")}
              </p>
              <div className="gov-hero__actions">
                {heroButtons.map((btn) => (
                  <Link
                    key={`${btn.to}-${btn.label}`}
                    to={btn.to}
                    className={`gov-btn gov-btn--${btn.variant}`}
                  >
                    <btn.icon className="h-4 w-4 shrink-0" aria-hidden strokeWidth={2} />
                    <span>{btn.label}</span>
                  </Link>
                ))}
              </div>
              <ul className="gov-hero__trust" aria-label={t("home.statsSection")}>
                {trustItems.map((item) => (
                  <li key={item.label} className="gov-hero__trust-item">
                    <item.icon className="h-4 w-4 shrink-0" aria-hidden strokeWidth={2} />
                    <span>{item.label}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="gov-hero__visual" aria-hidden>
              <PortalHeroIllustration className="gov-hero__illus" />
            </div>
          </div>
        </div>
      </section>

      <section className="gov-stats" aria-label={t("home.statsSection")}>
        <div className="gov-container">
          <header className="gov-stats__header">
            <h2 className="gov-section__title">{t("home.statsSection")}</h2>
          </header>
          <div className="gov-stats__grid">
            {stats.map((item) => (
              <article key={item.label} className="gov-stat-card">
                <span className="gov-stat-card__icon" aria-hidden>
                  <item.icon className="h-5 w-5" strokeWidth={1.75} />
                </span>
                <div>
                  <p className="gov-stat-card__value">{item.value}</p>
                  <p className="gov-stat-card__label">{item.label}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="gov-section" aria-labelledby="about-heading">
        <div className="gov-container gov-about-grid">
          <header className="gov-section__header">
            <h2 id="about-heading" className="gov-section__title">
              {t("home.aboutTitle")}
            </h2>
            <p className="gov-section__lead">{t("home.ctaLead")}</p>
          </header>
          <div className="gov-about-panel">
            <p>{t("home.aboutDesc")}</p>
          </div>
        </div>
      </section>

      <section className="gov-section gov-section--alt" aria-labelledby="goals-heading">
        <div className="gov-container">
          <header className="gov-section__header">
            <h2 id="goals-heading" className="gov-section__title">
              {t("home.goalsTitle")}
            </h2>
          </header>
          <div className="gov-goals-grid">
            {goals.map((goal, index) => (
              <article key={goal.title} className="gov-goal-card">
                <span className="gov-goal-card__num" aria-hidden>
                  {index + 1}
                </span>
                <h3 className="gov-goal-card__title">{goal.title}</h3>
                <p className="gov-goal-card__desc">{goal.desc}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="gov-section" aria-labelledby="services-heading">
        <div className="gov-container">
          <header className="gov-section__header">
            <h2 id="services-heading" className="gov-section__title">
              {t("home.servicesTitle")}
            </h2>
            <p className="gov-section__lead">{t("home.servicesLead")}</p>
          </header>
          <div className="gov-services-grid">
            {services.map((service) => (
              <Link key={service.to} to={service.to} className="gov-service-card">
                <span className="gov-service-card__icon" aria-hidden>
                  <service.icon className="h-5 w-5" strokeWidth={1.75} />
                </span>
                <h3 className="gov-service-card__title">{service.title}</h3>
                <p className="gov-service-card__desc">{service.desc}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="gov-section gov-section--alt" aria-labelledby="roles-heading">
        <div className="gov-container">
          <header className="gov-section__header">
            <h2 id="roles-heading" className="gov-section__title">
              {t("home.featuresTitle")}
            </h2>
            <p className="gov-section__lead">{t("home.rolesLead")}</p>
          </header>
          <div className="gov-roles-grid">
            {roles.map((role) => (
              <article key={role.title} className="gov-role-card">
                <span className="gov-role-card__icon" aria-hidden>
                  <role.icon className="h-6 w-6" strokeWidth={1.75} />
                </span>
                <h3 className="gov-role-card__title">{role.title}</h3>
                <p className="gov-role-card__desc">{role.desc}</p>
                <span className="gov-role-card__tag">{role.tag}</span>
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
