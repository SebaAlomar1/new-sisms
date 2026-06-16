type KbPageBackdropProps = {
  variant?: "visitor" | "internal";
};

/** Layered KB page background — gradient, glass, grid, light sweep. */
export function KbPageBackdrop({ variant = "visitor" }: KbPageBackdropProps) {
  return (
    <div className={`kb-page-backdrop kb-page-backdrop--${variant}`} aria-hidden>
      <span className="kb-page-backdrop__gradient" />
      <span className="kb-page-backdrop__glass" />
      <span className="kb-page-backdrop__grid" />
      <span className="kb-page-backdrop__curves">
        <svg viewBox="0 0 1440 320" preserveAspectRatio="none" className="kb-page-backdrop__curves-svg">
          <path
            d="M0,180 C240,120 480,240 720,180 C960,120 1200,220 1440,160 L1440,320 L0,320 Z"
            fill="rgb(179 207 229 / 0.06)"
          />
          <path
            d="M0,220 C320,160 640,280 960,210 C1200,150 1320,200 1440,190"
            fill="none"
            stroke="rgb(74 127 167 / 0.1)"
            strokeWidth="1.5"
          />
        </svg>
      </span>
      <span className="kb-page-backdrop__sweep" />
    </div>
  );
}
