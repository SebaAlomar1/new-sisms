type FloatMotion = "drift" | "orbit" | "glow";

type FloatIcon = {
  emoji: string;
  top: string;
  inset: "start" | "end";
  insetValue: string;
  size: string;
  motion: FloatMotion;
  duration: number;
  delay: number;
};

const FLOATING_ICONS: FloatIcon[] = [
  { emoji: "⚙️", top: "10%", inset: "start", insetValue: "1.5%", size: "0.8125rem", motion: "drift", duration: 56, delay: 0 },
  { emoji: "🌐", top: "68%", inset: "start", insetValue: "4%", size: "1rem", motion: "orbit", duration: 62, delay: -8 },
  { emoji: "💡", top: "24%", inset: "start", insetValue: "9%", size: "0.875rem", motion: "glow", duration: 48, delay: -16 },
  { emoji: "⚙️", top: "78%", inset: "start", insetValue: "14%", size: "0.9375rem", motion: "drift", duration: 58, delay: -24 },
  { emoji: "🌐", top: "16%", inset: "start", insetValue: "20%", size: "0.875rem", motion: "orbit", duration: 64, delay: -5 },
  { emoji: "💡", top: "52%", inset: "start", insetValue: "26%", size: "0.8125rem", motion: "glow", duration: 52, delay: -13 },
  { emoji: "⚙️", top: "36%", inset: "start", insetValue: "32%", size: "0.9375rem", motion: "drift", duration: 60, delay: -21 },
  { emoji: "🌐", top: "82%", inset: "start", insetValue: "38%", size: "0.875rem", motion: "orbit", duration: 66, delay: -29 },
  { emoji: "💡", top: "14%", inset: "end", insetValue: "36%", size: "0.875rem", motion: "glow", duration: 50, delay: -11 },
  { emoji: "⚙️", top: "58%", inset: "end", insetValue: "30%", size: "0.8125rem", motion: "drift", duration: 54, delay: -19 },
  { emoji: "🌐", top: "30%", inset: "end", insetValue: "24%", size: "1rem", motion: "orbit", duration: 68, delay: -27 },
  { emoji: "💡", top: "72%", inset: "end", insetValue: "18%", size: "0.9375rem", motion: "glow", duration: 46, delay: -7 },
  { emoji: "⚙️", top: "20%", inset: "end", insetValue: "12%", size: "0.875rem", motion: "drift", duration: 57, delay: -15 },
  { emoji: "🌐", top: "64%", inset: "end", insetValue: "8%", size: "0.8125rem", motion: "orbit", duration: 63, delay: -23 },
  { emoji: "💡", top: "42%", inset: "end", insetValue: "3%", size: "0.9375rem", motion: "glow", duration: 51, delay: -31 },
  { emoji: "⚙️", top: "8%", inset: "end", insetValue: "1.5%", size: "0.8125rem", motion: "drift", duration: 59, delay: -9 },
  { emoji: "🌐", top: "46%", inset: "start", insetValue: "46%", size: "0.875rem", motion: "orbit", duration: 65, delay: -17 },
  { emoji: "💡", top: "86%", inset: "end", insetValue: "42%", size: "0.8125rem", motion: "glow", duration: 49, delay: -25 },
];

/** Subtle floating tech icons — decorative only, behind toolbar content. */
export function DashboardHeaderBackdrop() {
  return (
    <div className="dashboard-top-header__backdrop" aria-hidden>
      {FLOATING_ICONS.map((item, index) => {
        const insetProp = item.inset === "end" ? "insetInlineEnd" : "insetInlineStart";
        return (
          <span
            key={`${item.emoji}-${index}`}
            className={`dashboard-top-header__float dashboard-top-header__float--${item.motion}`}
            style={{
              top: item.top,
              [insetProp]: item.insetValue,
              fontSize: item.size,
              animationDuration: `${item.duration}s`,
              animationDelay: `${item.delay}s`,
            }}
          >
            {item.emoji}
          </span>
        );
      })}
    </div>
  );
}
