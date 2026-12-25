"use client";

import { motion } from "motion/react";
import type { ReactNode } from "react";
import { sectionNames, sheetNumbers } from "@/content/profile";
import type { SectionId } from "@/content/types";
import { EASE_OUT, REVEAL } from "@/lib/motion";
import styles from "./Ui.module.css";

interface SectionHeadProps {
  section: SectionId;
  id: string;
  title: ReactNode;
  intro?: ReactNode;
  aside?: ReactNode;
  tone?: "tinta" | "placa";
}

/**
 * Cabeçalho de prancha: balão numerado com linha de chamada, rótulo da folha e título editorial.
 * Entrada ao rolar: o balão se desenha, a linha de chamada se estende e o título sobe da máscara (mask up).
 */
export function SectionHead({ section, id, title, intro, aside, tone = "tinta" }: SectionHeadProps) {
  const number = sheetNumbers[section];
  return (
    <motion.header
      className={styles.head}
      data-tone={tone}
      initial="hidden"
      whileInView="shown"
      viewport={{ once: true, margin: "0px 0px -12% 0px" }}
    >
      <div className={styles.headLine}>
        <svg className={styles.balloon} viewBox="0 0 56 56" aria-hidden="true">
          <motion.circle
            cx="28"
            cy="28"
            r="26"
            {...REVEAL}
            variants={{ hidden: { pathLength: 0 }, shown: { pathLength: 1 } }}
            transition={{ duration: 0.5, ease: EASE_OUT }}
          />
          <text x="28" y="33" textAnchor="middle">
            {number}
          </text>
        </svg>
        <motion.span
          className={styles.leader}
          aria-hidden="true"
          {...REVEAL}
          variants={{ hidden: { scaleX: 0 }, shown: { scaleX: 1 } }}
          transition={{ duration: 0.56, delay: 0.14, ease: EASE_OUT }}
        />
        <motion.span
          className={`rotulo ${styles.headLabel}`}
          {...REVEAL}
          variants={{ hidden: { opacity: 0, x: -8 }, shown: { opacity: 1, x: 0 } }}
          transition={{ duration: 0.28, delay: 0.26, ease: EASE_OUT }}
        >
          <span className="sr-only">Prancha </span>PR {number} · {sectionNames[section]}
        </motion.span>
      </div>
      <div className={styles.headBody}>
        <div className={styles.headText}>
          <span className={styles.mask}>
            <motion.h2
              id={id}
              className={styles.headTitle}
              {...REVEAL}
              variants={{ hidden: { y: "105%" }, shown: { y: "0%" } }}
              transition={{ duration: 0.6, delay: 0.06, ease: EASE_OUT }}
            >
              {title}
            </motion.h2>
          </span>
          {intro && (
            <motion.p
              className={styles.headIntro}
              {...REVEAL}
              variants={{ hidden: { opacity: 0, y: 10 }, shown: { opacity: 1, y: 0 } }}
              transition={{ duration: 0.36, delay: 0.18, ease: EASE_OUT }}
            >
              {intro}
            </motion.p>
          )}
        </div>
        {aside && <div className={styles.headAside}>{aside}</div>}
      </div>
    </motion.header>
  );
}
