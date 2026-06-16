/** Animated wave header for login / register backdrops — palette-aligned, decorative only. */
export function AuthWaveLayer() {
  const wavePathBack =
    "M0,58 C120,98 240,22 360,58 C480,94 600,26 720,58 C840,90 960,30 1080,58 C1200,86 1320,34 1440,58 L1440,120 L0,120 Z";
  const wavePathFront =
    "M0,72 C120,36 240,88 360,72 C480,56 600,92 720,72 C840,52 960,86 1080,72 C1200,58 1320,90 1440,72 L1440,120 L0,120 Z";

  return (
    <div className="auth-wave-layer" aria-hidden>
      <div className="auth-wave-top" />

      <div className="auth-wave-svg-wrap">
        <svg
          className="auth-wave-svg auth-wave-svg--back"
          viewBox="0 0 1440 120"
          preserveAspectRatio="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <g className="auth-wave-swell auth-wave-swell--slow">
            <path d={wavePathBack} />
          </g>
        </svg>

        <svg
          className="auth-wave-svg auth-wave-svg--front"
          viewBox="0 0 1440 120"
          preserveAspectRatio="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <g className="auth-wave-swell auth-wave-swell--fast">
            <path d={wavePathFront} />
          </g>
        </svg>
      </div>

      <div className="auth-wave-bottom-tint" />
    </div>
  );
}
