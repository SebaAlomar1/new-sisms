/** Clean flat backdrop — no glass, waves, or decorative effects. */
export function PublicBackdrop() {
  return <div className="gov-backdrop pointer-events-none fixed inset-0 z-0" aria-hidden />;
}
