/** Wave header for the public home page — fixed position, gentle swell only. */
export function HomeWaveLayer() {
  const wavePathBack =
    "M0,58 C120,98 240,22 360,58 C480,94 600,26 720,58 C840,90 960,30 1080,58 C1200,86 1320,34 1440,58 L1440,120 L0,120 Z";
  const wavePathFront =
    "M0,72 C120,36 240,88 360,72 C480,56 600,92 720,72 C840,52 960,86 1080,72 C1200,58 1320,90 1440,72 L1440,120 L0,120 Z";

  return (
    <div className="home-wave-layer" aria-hidden>
      <div className="home-wave-top" />
      <div className="home-wave-svg-wrap">
        <svg className="home-wave-svg home-wave-svg--back" viewBox="0 0 1440 120" preserveAspectRatio="none">
          <g className="auth-wave-swell auth-wave-swell--slow">
            <path d={wavePathBack} />
          </g>
        </svg>
        <svg className="home-wave-svg home-wave-svg--front" viewBox="0 0 1440 120" preserveAspectRatio="none">
          <g className="auth-wave-swell auth-wave-swell--fast">
            <path d={wavePathFront} />
          </g>
        </svg>
      </div>
      <div className="home-wave-bottom-tint" />
    </div>
  );
}
