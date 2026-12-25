"use client";

import { AnimatePresence, motion } from "motion/react";
import { usePortfolioController } from "../PortfolioController";
import type { PulseTarget } from "../PortfolioController";
import { EASE_IN, EASE_OUT, REVEAL } from "@/lib/motion";
import styles from "./Ui.module.css";

const CORNERS = ["tl", "tr", "br", "bl"] as const;
type Corner = (typeof CORNERS)[number];

/** Ângulo de cada canto: o mesmo "L" girado. */
const ROTATE: Record<Corner, number> = { tl: 0, tr: 90, br: 180, bl: 270 };
/** De onde cada marca chega: de fora para o canto. */
const FROM: Record<Corner, { x: number; y: number }> = {
  tl: { x: -14, y: -14 },
  tr: { x: 14, y: -14 },
  br: { x: 14, y: 14 },
  bl: { x: -14, y: 14 },
};

function Corner({ corner, size }: { corner: Corner; size: number }) {
  return (
    <svg className={styles.corner} data-corner={corner} width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M1 23 V1 H23" transform={`rotate(${ROTATE[corner]} 12 12)`} />
    </svg>
  );
}

/** Marcas de corte fixas nos cantos de uma prancha. Desenham-se na entrada. */
export function CropMarks({ tone = "tinta", delay = 0 }: { tone?: "tinta" | "placa"; delay?: number }) {
  return (
    <span className={styles.crop} data-tone={tone} aria-hidden="true">
      {CORNERS.map((c, i) => (
        <motion.span
          key={c}
          className={styles.cropItem}
          data-corner={c}
          {...REVEAL}
          initial={{ opacity: 0, scale: 0.6 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.36, delay: delay + i * 0.04, ease: EASE_OUT }}
        >
          <Corner corner={c} size={18} />
        </motion.span>
      ))}
    </span>
  );
}

/**
 * Marcas do guia: quatro cantos em vermelhão que se fecham em volta do bloco que o guia abriu.
 * O pai precisa de `position: relative`.
 */
export function TargetMarks({ target }: { target: PulseTarget }) {
  const { pulse } = usePortfolioController();
  const on = pulse?.target === target;
  return (
    <AnimatePresence>
      {on && (
        <motion.span
          key={pulse.key}
          className={styles.target}
          aria-hidden="true"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.24, ease: EASE_IN } }}
        >
          {CORNERS.map((c, i) => (
            <motion.span
              key={c}
              className={styles.targetItem}
              data-corner={c}
              initial={{ opacity: 0, x: FROM[c].x, y: FROM[c].y }}
              animate={{ opacity: 1, x: 0, y: 0 }}
              transition={{ duration: 0.3, delay: i * 0.03, ease: EASE_OUT }}
            >
              <Corner corner={c} size={26} />
            </motion.span>
          ))}
        </motion.span>
      )}
    </AnimatePresence>
  );
}
