import { motion, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";
import { easeOutExpo } from "../../theme/motion";

type TextRevealProps = {
  text: string;
  as?: "h1" | "h2" | "p" | "span";
  className?: string;
  /** Word-by-word stagger (subtle, not typewriter). */
  mode?: "words" | "lines";
  delay?: number;
};

export function TextReveal({
  text,
  as: Tag = "h1",
  className = "",
  mode = "words",
  delay = 0,
}: TextRevealProps) {
  const reduce = useReducedMotion();

  if (reduce) {
    return <Tag className={className}>{text}</Tag>;
  }

  if (mode === "lines") {
    return (
      <motion.div
        className={className}
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay, ease: easeOutExpo }}
      >
        <Tag className="m-0">{text}</Tag>
      </motion.div>
    );
  }

  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length <= 1) {
    return (
      <motion.div
        className={className}
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay, ease: easeOutExpo }}
      >
        <Tag className="m-0 break-words">{text}</Tag>
      </motion.div>
    );
  }

  return (
    <Tag className={`${className} break-words`.trim()} aria-label={text}>
      <motion.span
        className="inline-flex max-w-full flex-wrap justify-[inherit] gap-x-[0.28em]"
        initial="hidden"
        animate="visible"
        variants={{
          hidden: {},
          visible: {
            transition: { staggerChildren: 0.04, delayChildren: delay },
          },
        }}
        aria-hidden
      >
        {words.map((word, i) => (
          <motion.span
            key={`${word}-${i}`}
            className="inline-block max-w-full break-words"
            variants={{
              hidden: { opacity: 0, y: 10 },
              visible: {
                opacity: 1,
                y: 0,
                transition: { duration: 0.35, ease: easeOutExpo },
              },
            }}
          >
            {word}
          </motion.span>
        ))}
      </motion.span>
    </Tag>
  );
}

export function HeroReveal({ children, className = "", delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const reduce = useReducedMotion();
  if (reduce) return <div className={className}>{children}</div>;
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay, ease: easeOutExpo }}
    >
      {children}
    </motion.div>
  );
}
