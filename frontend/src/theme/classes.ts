/**
 * Semantic Tailwind class compositions — global premium UI tokens.
 */

const transition = "transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]";
const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 focus-visible:ring-offset-2 focus-visible:ring-offset-bg-main";

/* Layout */
export const shell = `min-h-screen bg-bg-main font-sans text-text-main ${transition}`;

export const shellDashboard = "h-dvh max-h-dvh overflow-hidden bg-transparent font-sans text-text-main";

export const aside = "bg-surface dark:bg-[image:var(--gradient-sidebar)]";

export const dashboardSidebar = "dashboard-sidebar";

export const asideHeader =
  "flex h-14 items-center border-b border-border px-4 type-card-title text-text-main";

export const headerBar =
  "flex h-14 shrink-0 items-center gap-3 border-b border-border bg-surface/85 px-4 shadow-nav backdrop-blur-xl";

export const glassHeader =
  "dashboard-top-header flex h-[4.25rem] w-full shrink-0 items-center gap-3 border-b border-border bg-surface/90 px-4 shadow-nav backdrop-blur-xl sm:gap-4 sm:px-6";

export const dashboardSearch =
  "w-full max-w-md rounded-2xl border border-border bg-bg-secondary/80 py-2.5 pe-4 ps-10 type-body text-text-main shadow-sm outline-none transition-all duration-200 placeholder:text-text-muted hover:border-primary/25 focus:border-primary/40 focus:bg-surface focus:ring-2 focus:ring-primary/15";

export const dashboardPageTitle = "type-page-title";

export const headerFixedSpacer = "site-header__spacer";

/** Fixed public site header — sticky with glass background and soft shadow. */
export const publicSiteHeader =
  "public-site-header fixed top-0 left-0 right-0 z-50 w-full border-b border-border bg-surface/94 shadow-nav backdrop-blur-xl backdrop-saturate-150 supports-[backdrop-filter]:bg-surface/88";

export const publicHeader = publicSiteHeader;

export const publicBackdropHeader =
  "public-site-header public-site-header--backdrop fixed top-0 left-0 right-0 z-50 w-full";

export const publicBrandMark =
  "public-brand-mark";

export const navLink = `sidebar-nav-link group relative flex items-center gap-3 rounded-2xl px-3.5 py-2.5 type-body font-medium text-text-muted ${transition} hover:bg-primary-soft hover:text-text-main`;

export const navLinkActive =
  "sidebar-nav-link-active bg-primary-soft text-text-main shadow-none ring-0 dark:bg-primary-soft/80 dark:ring-1 dark:ring-primary/15";

export const navLinkIcon = "h-[1.375rem] w-[1.375rem] shrink-0 text-text-muted transition-colors duration-300 group-hover:text-primary";

export const navLinkIconActive = "h-[1.375rem] w-[1.375rem] shrink-0 text-primary dark:text-[color:var(--palette-300)]";

export const sidebarSectionLabel =
  "px-3.5 pb-2 pt-4 type-table-header text-text-muted first:pt-2";

export const iconBtn = `inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-border bg-surface text-text-secondary shadow-sm ${transition} hover:border-primary/30 hover:bg-primary-soft hover:text-primary hover:shadow-md ${focusRing}`;

export const mobileMenuBtn = `inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border bg-surface text-text-secondary shadow-sm ${transition} hover:bg-primary-soft hover:text-primary md:hidden ${focusRing}`;

export const logoutBtn = `inline-flex items-center gap-1.5 rounded-xl border border-border bg-surface px-3 py-2 type-button font-medium text-text-main shadow-sm ${transition} hover:border-error/30 hover:bg-error/10 hover:text-error ${focusRing}`;

export const headerUserMeta = "min-w-0 flex-1 text-end type-small text-text-secondary md:text-start";

/* Public nav */
export const publicNavLink = `rounded-xl px-3.5 py-2.5 type-button text-text-secondary ${transition} hover:bg-primary-soft hover:text-text-main hover:shadow-sm`;

export const publicNavActive = "bg-primary-soft text-primary ring-1 ring-primary/20 shadow-sm";

export const publicFooter =
  "border-t border-border bg-surface/90 py-12 type-small text-text-secondary backdrop-blur-sm";

export const publicBackdropNavLinkBase =
  `inline-flex w-full items-center gap-2 rounded-xl px-3.5 py-2.5 type-button text-text-main ${transition} hover:bg-primary-soft hover:text-text-main hover:shadow-sm`;

export const publicBackdropNavLinkActive =
  "bg-primary-soft text-text-main shadow-sm";

export const modalBackdrop = "fixed inset-0 cursor-default bg-[var(--overlay)] backdrop-blur-md";

export const modalPanel =
  "relative z-[1] w-full max-w-md rounded-2xl border border-border bg-[image:var(--gradient-surface)] p-6 shadow-modal sm:max-w-lg";

export const publicBrandTitle =
  "truncate type-card-title font-bold text-text-main";

export const publicBrandTagline =
  "hidden truncate type-caption text-text-secondary xl:block";

export const brandMarkLg =
  "flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[image:var(--gradient-brand)] type-card-title font-bold text-[color:var(--on-primary)] shadow-glow ring-2 ring-[color:var(--palette-300)]/40";

export const publicBackdropFooter =
  "relative z-10 border-t border-border bg-surface/90 py-12 type-small text-text-secondary backdrop-blur-md dark:border-white/10 dark:bg-[color:var(--palette-900)]/88 dark:text-white/75";

/** @deprecated use publicBackdropFooter */
export const publicFooterDark = publicBackdropFooter;

export const publicHeroSection = "relative px-4 py-24 sm:px-8 sm:py-32";

export const publicHeroBadge =
  "inline-flex rounded-full border border-primary/25 bg-primary-soft/80 px-5 py-1.5 type-caption font-bold text-primary shadow-sm dark:border-sky-300/35 dark:bg-sky-500/20 dark:text-sky-100";

export const publicTextShadow = "dark:[text-shadow:0_1px_3px_rgb(0_0_0/0.45)]";

export const publicPageLead = `type-body-lg font-medium text-text-main ${publicTextShadow}`;

export const publicSectionTitle = `type-section-title text-text-main dark:text-white/90 ${publicTextShadow}`;

export const publicPageTitle = `type-page-title text-text-main dark:text-white/90 ${publicTextShadow}`;

export const publicPageTitleLg = `type-page-title-lg text-text-main dark:text-white/90 ${publicTextShadow}`;

export const publicBodyText = `type-body text-text-main dark:text-white/85 ${publicTextShadow}`;

export const publicMutedText = `type-small text-text-secondary dark:text-white/80 ${publicTextShadow}`;

export const publicMetaText = `type-caption text-text-muted dark:text-white/70 ${publicTextShadow}`;

export const publicArticleBody = `type-body-lg text-text-main dark:text-white/90 ${publicTextShadow}`;

export const publicGlassCard =
  "login-glass-card rounded-2xl border border-border/80 text-text-main shadow-card transition-all duration-300 hover:-translate-y-0.5 hover:shadow-card-hover dark:border-white/15 dark:text-white dark:shadow-[0_16px_48px_-20px_rgba(0,0,0,0.65)] dark:hover:shadow-[0_24px_56px_-20px_rgba(59,130,246,0.22)]";

export const publicBtnSecondaryOnDark =
  "inline-flex items-center justify-center gap-2 rounded-xl border border-border bg-surface/90 px-6 py-3 type-button text-text-main shadow-sm transition-all duration-300 hover:-translate-y-px hover:border-primary/35 hover:bg-surface hover:shadow-md active:scale-[0.98] dark:border-white/20 dark:bg-white/10 dark:text-white dark:shadow-none dark:hover:border-white/30 dark:hover:bg-white/15";

export const publicLinkOnDark =
  "type-button text-primary underline-offset-2 transition-all duration-300 hover:text-primary-hover hover:underline";

export const brandMark =
  "flex h-9 w-9 items-center justify-center rounded-xl bg-[image:var(--gradient-brand)] type-button font-bold text-[color:var(--on-primary)] shadow-glow";

export const skipLink =
  "sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[100] focus:rounded-xl focus:bg-primary focus:px-4 focus:py-2 type-button focus:text-[color:var(--on-primary)] focus:shadow-glow rtl:focus:left-auto rtl:focus:right-4";

/* Typography — semantic SaaS scale */
export const typePageTitleLg = "type-page-title-lg";
export const typePageTitle = "type-page-title";
export const typeSectionTitle = "type-section-title";
export const typeCardTitle = "type-card-title";
export const typeTableHeader = "type-table-header";
export const typeFormLabel = "type-form-label";
export const typeButton = "type-button";
export const typeBody = "type-body";
export const typeBodyLg = "type-body-lg";
export const typeSmall = "type-small";
export const typeCaption = "type-caption";

export const pageTitle = typePageTitle;
export const pageTitleLg = typePageTitleLg;
export const pageLead = `${typeBodyLg} mt-2 text-text-secondary`;
export const sectionTitle = typeSectionTitle;
export const cardTitle = typeCardTitle;
export const bodyText = typeBody;
export const mutedText = `${typeSmall} text-text-secondary`;

/* Surfaces */
export const card = `relative overflow-hidden rounded-[var(--radius-xl)] border border-border/70 bg-surface/98 shadow-card backdrop-blur-sm ${transition}`;
export const cardPadding = `${card} p-5 sm:p-6`;
export const cardInteractive = `${card} hover:border-primary/30 hover:shadow-card-hover hover:-translate-y-0.5`;

export const kpiCard =
  "stat-card relative overflow-hidden rounded-3xl border border-border bg-surface p-6 shadow-card transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] dark:bg-[image:var(--gradient-stat-card)]";
export const kpiCardHover =
  "hover:-translate-y-1 hover:scale-[1.015] hover:shadow-card-hover";
export const kpiLabel = `relative z-[1] ${typeFormLabel} text-text-muted`;
export const kpiValue = "relative z-[1] mt-3 text-3xl font-semibold leading-none tracking-normal text-text-main tabular-nums";
export const kpiHint = `relative z-[1] mt-2.5 ${typeCaption} text-text-muted`;

export const dashboardPageShell = "mx-auto max-w-[1440px] space-y-6 lg:space-y-8";

export const dashboardMain =
  "min-h-0 flex-1 overflow-y-auto overflow-x-hidden bg-transparent p-5 sm:p-6 lg:p-8";

export const dashboardOverlay =
  "fixed inset-0 z-40 bg-[color:var(--overlay)] backdrop-blur-[2px] md:hidden";

export const dashboardSidebarHeader =
  "flex h-[length:var(--header-height)] shrink-0 items-center border-b border-border";

export const dashboardSidebarPromo =
  "rounded-3xl border border-border/60 bg-[color:var(--surface-soft)] p-4";

export const dashboardControlSelect = `rounded-xl border border-border bg-surface px-3 py-2.5 type-body font-medium text-text-main shadow-sm outline-none ${transition} hover:border-primary/30 focus:border-primary/45 focus:ring-2 focus:ring-primary/15`;

export const dashboardFilterWrap = "relative min-w-0";

export const dashboardCardGrid = "dashboard-card-grid";

export const dashboardMiniStatGrid = dashboardCardGrid;

export const dashboardMiniStatCard = `${card} p-5 sm:p-6`;

export const dashboardQueueRow = `${cardInteractive} block p-4 sm:p-5`;

export const dashboardMetricValue =
  "mt-2 text-2xl font-semibold leading-tight tabular-nums text-text-main";

export const dashboardMetricLabel =
  "type-table-header text-text-muted";

export const dashboardProgressTrack =
  "flex h-2.5 overflow-hidden rounded-full bg-bg-secondary";

export const dashIconSm = "h-5 w-5 shrink-0";

export const dashIconMd = "h-[1.375rem] w-[1.375rem] shrink-0";

export const dashboardWidget =
  "overflow-hidden rounded-3xl border border-border/80 bg-surface/95 shadow-card backdrop-blur-sm dark:bg-surface";

export const dashboardWidgetHover =
  "transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:shadow-card-hover";

export const dashboardWidgetTitle = "type-card-title text-text-main";

export const dashboardGridGap = "gap-6 lg:gap-8";

export const iconBoxTones = {
  primary: "bg-primary/10 text-primary",
  success: "bg-success/10 text-success",
  warning: "bg-warning/10 text-warning",
  danger: "bg-error/10 text-error",
  accent: "bg-accent/10 text-accent",
  neutral: "bg-text-muted/15 text-text-muted",
} as const;

export const dashboardSectionTitle = typeSectionTitle;

/* Forms */
export const label = `${typeFormLabel} mb-1.5 block`;

export const input = `w-full rounded-[var(--radius-md)] border border-border bg-surface px-4 py-2.5 type-body text-text-main shadow-sm outline-none ${transition} placeholder:text-text-muted hover:border-primary/25 focus:border-primary focus:shadow-glow focus:ring-2 focus:ring-primary/20 disabled:cursor-not-allowed disabled:opacity-50`;

export const textarea = `${input} min-h-[7rem] resize-y`;

export const select = input;

/* Buttons */
const btnBase = `inline-flex items-center justify-center gap-2 rounded-[var(--radius-md)] px-5 py-2.5 type-button shadow-sm ${transition} disabled:cursor-not-allowed disabled:opacity-50 ${focusRing}`;

export const btnPrimary = `${btnBase} btn-brand-gradient text-[color:var(--on-primary)] hover:brightness-[1.03] active:scale-[0.98]`;

export const btnSecondary = `${btnBase} border border-border bg-surface text-text-main hover:border-primary/35 hover:bg-primary-soft hover:text-primary`;

export const btnGhost = `${btnBase} bg-transparent text-text-secondary shadow-none hover:bg-bg-secondary hover:text-text-main active:scale-[0.98]`;

export const btnDanger = `${btnBase} bg-error text-white hover:brightness-110 hover:shadow-md active:scale-[0.98]`;

export const btnLink = `inline-flex items-center gap-1.5 type-button text-primary ${transition} hover:text-primary-hover hover:underline underline-offset-4`;

export const linkBack = btnLink;

/* Tables — see table-classes.ts */
export {
  tableWrap,
  tableScroll,
  table,
  tableHead,
  tableHeadCell,
  tableRow,
  tableCell,
  premiumTableShell,
  premiumTable,
  premiumTableHead,
  premiumTableCell,
  premiumTableRow,
  premiumPageTitle,
  premiumTitleLink,
  incidentTitleLink,
  incidentTitleQueue,
  incidentTitlePage,
  premiumColClass,
  PREMIUM_COL_CLASS,
} from "./table-classes";

/* Alerts */
export const alertBase = "rounded-xl border px-4 py-3 type-small";
export const alertSuccess = `${alertBase} border-success/30 bg-success/10 text-success`;
export const alertWarning = `${alertBase} border-warning/30 bg-warning/10 text-warning`;
export const alertError = `${alertBase} border-error/30 bg-error/10 text-error`;

/* Hero / marketing */
export const heroSection =
  "relative overflow-hidden border-b border-border bg-[image:var(--gradient-hero)] px-4 py-20 sm:px-6 sm:py-28";

export const heroBadge =
  "inline-flex rounded-full border border-primary/20 bg-primary-soft px-4 py-1 type-caption font-semibold text-primary";

export const featureCard = `${cardInteractive} p-6 sm:p-8`;

export const featureIconWrap = (tone: "primary" | "accent" | "secondary" = "primary") => {
  const tones = {
    primary: "bg-primary-soft text-primary ring-1 ring-primary/20",
    accent: "bg-accent-soft text-accent ring-1 ring-accent/20",
    secondary: "bg-secondary-soft text-secondary ring-1 ring-secondary/20",
  };
  return `flex h-14 w-14 items-center justify-center rounded-2xl ${tones[tone]} transition-transform duration-300 group-hover:scale-110`;
};

/* Auth pages */
export const loginPageShell = "login-page-shell relative flex min-h-[calc(100dvh-3.5rem)] flex-col items-center justify-center overflow-hidden px-4 py-10 sm:min-h-[calc(100dvh-4rem)] sm:py-14";

export const loginCard =
  "login-card relative z-[1] w-full max-w-[420px] rounded-3xl border border-border/60 bg-surface/90 p-6 shadow-card backdrop-blur-xl sm:p-8";

export const loginLogoWrap = "login-logo-glow mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl text-xl font-bold text-[color:var(--on-primary)]";

export const loginTitle = "type-page-title-lg text-center";

export const loginSubtitle = `mt-2 text-center ${typeSmall}`;

export const loginDemoBox = "mt-6 rounded-2xl border border-border/80 bg-bg-secondary/50 p-4";

export const loginSubmitBtn =
  "login-submit-btn btn-brand-gradient w-full rounded-xl py-3 type-button text-[color:var(--on-primary)] transition-all duration-300 hover:brightness-[1.04] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50";

/** Shared with register page */
export const authShell = loginPageShell;

export const authCard = `${loginCard} mx-auto max-w-md animate-fade-in-up`;

/* Chart container */
export const chartCard = cardPadding;
export const chartPanel =
  "overflow-hidden rounded-2xl border border-border/70 bg-surface shadow-sm";

/* Mobile nav panel */
export const mobileNavPanel = "border-t border-border bg-surface px-4 py-4 shadow-nav md:hidden";

/* Language switcher */
export const langSwitcher =
  "inline-flex items-center rounded-full border border-border bg-bg-secondary/80 p-1 shadow-sm";

export const langBtn = `rounded-full px-3 py-1.5 type-caption font-semibold text-text-secondary ${transition} hover:text-text-main focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40`;

export const langBtnActive = "bg-surface text-primary shadow-sm ring-1 ring-primary/20";

export const textError = "type-small font-medium text-error";

export const headerMetaDivider = "text-text-muted";

export const sidebarIcon = "h-4 w-4 shrink-0 text-primary";

export const sidebarNavItemCollapsed = "justify-center px-2.5";

export const sidebarTooltip =
  "pointer-events-none absolute start-full top-1/2 z-[60] ms-2 hidden -translate-y-1/2 whitespace-nowrap rounded-xl border border-border bg-surface px-3 py-1.5 type-caption text-text-main opacity-0 shadow-card transition-all duration-200 group-hover:opacity-100 md:group-hover:block rtl:start-auto rtl:end-full rtl:ms-0 rtl:me-2";

/* Status badges — see badge-classes.ts */
export { badgeBase, statusBadgeFallback, statusBadgeStyles } from "./badge-classes";

/* Priority */
export const priorityLow = "text-success";
export const priorityMedium = "text-warning";
export const priorityHigh = "text-error";
export const priorityUnknown = "text-text-muted";

export const sectionIconPrimary = "h-6 w-6 text-primary";
export const sectionIconWarning = "h-6 w-6 text-warning";

export const notificationItem = `${card} flex flex-col gap-2 p-4 sm:flex-row sm:items-center sm:justify-between`;
