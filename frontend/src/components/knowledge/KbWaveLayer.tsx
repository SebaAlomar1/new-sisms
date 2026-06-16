/** Softer wave header for the public knowledge-base page — fixed, gentle swell. */
export function KbWaveLayer() {
  const wavePathBack =
    "M0,62 C160,98 320,28 480,62 C640,96 800,34 960,62 C1120,90 1280,38 1440,62 L1440,120 L0,120 Z";
  const wavePathFront =
    "M0,74 C160,40 320,88 480,74 C640,60 800,92 960,74 C1120,56 1280,86 1440,74 L1440,120 L0,120 Z";

  return (
    <div className="kb-wave-layer" aria-hidden>
      <div className="kb-wave-top" />
      <div className="kb-wave-svg-wrap">
        <svg className="kb-wave-svg kb-wave-svg--back" viewBox="0 0 1440 120" preserveAspectRatio="none">
          <g className="auth-wave-swell auth-wave-swell--slow">
            <path d={wavePathBack} />
          </g>
        </svg>
        <svg className="kb-wave-svg kb-wave-svg--front" viewBox="0 0 1440 120" preserveAspectRatio="none">
          <g className="auth-wave-swell auth-wave-swell--fast">
            <path d={wavePathFront} />
          </g>
        </svg>
      </div>
      <div className="kb-wave-bottom-tint" />
    </div>
  );
}
