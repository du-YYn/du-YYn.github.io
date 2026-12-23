"use client";

import { motion } from "motion/react";
import { hero, linkedin, site } from "@/content/profile";
import { GuideInstrument } from "./guide/GuideInstrument";
import { RouteDial } from "./guide/RouteDial";
import { CropMarks } from "./ui/Marks";
import styles from "./Hero.module.css";

const EASE = [0.22, 1, 0.36, 1] as const;

export function Hero() {
  return (
    <section id="guia" className={styles.hero} aria-labelledby="guia-titulo">
      <div className="wrap">
        <div className={`papel ${styles.sheet}`}>
          <CropMarks />

          <motion.div
            className={styles.meta}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            <span className="mono">PR 00 · Folha de consulta</span>
            <span className="mono">Rev. 3 · 2026</span>
          </motion.div>

          <header className={styles.mast}>
            <motion.p
              className={styles.name}
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.15, ease: EASE }}
            >
              <span className={styles.nameText}>{site.name}</span>
              <span className={`mono ${styles.alias}`}>{site.alias}</span>
            </motion.p>
          </header>

          <h1 id="guia-titulo" className={styles.headline}>
            {hero.headline.map((line, i) => (
              <span key={line} className={styles.line}>
                <motion.span
                  className={styles.lineInner}
                  initial={{ y: "108%" }}
                  animate={{ y: "0%" }}
                  transition={{ duration: 0.8, delay: 0.2 + i * 0.08, ease: EASE }}
                >
                  {line}
                </motion.span>
              </span>
            ))}
            <span className={styles.line}>
              <motion.span
                className={styles.lineInner}
                initial={{ y: "108%" }}
                animate={{ y: "0%" }}
                transition={{ duration: 0.8, delay: 0.2 + hero.headline.length * 0.08, ease: EASE }}
              >
                {hero.headlineEnd.lead} <em>{hero.headlineEnd.italic}</em>
              </motion.span>
            </span>
          </h1>

          <div className={styles.console}>
            <GuideInstrument />
            <div className={styles.dialCol}>
              <RouteDial />
            </div>
          </div>

          <motion.div
            className={styles.aside}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.45, ease: EASE }}
          >
            <p className={styles.support}>{hero.support}</p>
            <dl className={styles.stamp} aria-label="Identificação">
              {hero.stamp.map((row) => (
                <div key={row.label} className={styles.stampRow}>
                  <dt className="rotulo">{row.label}</dt>
                  <dd>{row.value}</dd>
                </div>
              ))}
              <div className={styles.stampRow}>
                <dt className="rotulo">Contato</dt>
                <dd>
                  <a href={linkedin.href} target="_blank" rel="noopener noreferrer" className={styles.stampLink}>
                    LinkedIn
                    <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true">
                      <path d="M4.5 11.5l7-7M5.5 4.5h6v6" fill="none" stroke="currentColor" strokeWidth="1.6" />
                    </svg>
                    <span className="sr-only">(abre em nova aba)</span>
                  </a>
                </dd>
              </div>
            </dl>
          </motion.div>
          <a href="#cases" className={`rotulo ${styles.skip}`}>
            {hero.skip}
            <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true">
              <path d="M8 3v10M3.5 8.5L8 13l4.5-4.5" fill="none" stroke="currentColor" strokeWidth="1.6" />
            </svg>
          </a>
        </div>
      </div>
    </section>
  );
}
