"use client";

import { motion } from "motion/react";
import { site, trajectory } from "@/content/profile";
import { GuideNoteSlot } from "./guide/GuideNote";
import { SectionHead } from "./ui/SectionHead";
import { TargetMarks } from "./ui/Marks";
import styles from "./Trajectory.module.css";

const EASE = [0.22, 1, 0.36, 1] as const;
const YEARS = [2025, 2026, 2027, 2028, 2029];
/** Hoje (dezembro de 2026) na régua do curso, de 2025 a 2029. */
const TODAY = (2026 + 11.5 / 12 - 2025) / (2029 - 2025);

/** Régua do curso: os anos marcados e o ponto de hoje. */
function CourseRuler() {
  return (
    <div className={styles.ruler} aria-hidden="true">
      <div className={styles.rulerBar}>
        <motion.span
          className={styles.rulerFill}
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: TODAY }}
          viewport={{ once: true }}
          transition={{ duration: 1.1, delay: 0.2, ease: EASE }}
        />
        <motion.span
          className={styles.today}
          style={{ left: `${TODAY * 100}%` }}
          initial={{ opacity: 0, y: -6 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.4, delay: 1.1 }}
        >
          <span className="mono">hoje</span>
        </motion.span>
      </div>
      <div className={styles.years}>
        {YEARS.map((y, i) => (
          <motion.span
            key={y}
            className={styles.year}
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.3, delay: 0.2 + i * 0.12 }}
          >
            <span className={styles.yearTick} />
            <span className="mono">{y}</span>
          </motion.span>
        ))}
      </div>
    </div>
  );
}

export function Trajectory() {
  return (
    <section id="trajetoria" className="section" aria-labelledby="trajetoria-title">
      <div className="wrap">
        <SectionHead
          section="trajetoria"
          id="trajetoria-title"
          title={
            <>
              Engenharia de software <em>levada para o GTM.</em>
            </>
          }
        />

        <div className={styles.layout}>
          <TargetMarks target="trajetoria" />
          <div className={styles.full}>
            <GuideNoteSlot target="trajetoria" />
          </div>

          <div className={styles.about}>
            <p className={styles.now}>
              <span className="rotulo">Hoje</span>
              <span>{site.role}</span>
            </p>
            {trajectory.text.map((t) => (
              <p key={t} className={styles.text}>
                {t}
              </p>
            ))}
          </div>

          <dl className={styles.record}>
            <div className={styles.row} data-highlight="true">
              <dt className="rotulo">Reconhecimento</dt>
              <dd>
                <span className={styles.award}>
                  <span className={styles.awardBall} aria-hidden="true">
                    1º
                  </span>
                  <span>
                    <span className={styles.rowTitle}>{trajectory.award.title}</span>
                    <span className={styles.rowDetail}>{trajectory.award.detail}</span>
                  </span>
                </span>
              </dd>
            </div>
            <div className={styles.row}>
              <dt className="rotulo">Formação</dt>
              <dd>
                <span className={styles.rowTitle}>{trajectory.education.title}</span>
                <span className={styles.rowDetail}>{trajectory.education.detail}</span>
                <CourseRuler />
              </dd>
            </div>
            <div className={styles.row}>
              <dt className="rotulo">Certificações</dt>
              <dd>
                <ul className={styles.certs}>
                  {trajectory.certifications.map((c) => (
                    <li key={c.issuer}>
                      <span className={styles.rowTitle}>{c.issuer}</span>
                      {c.issuer === "Anthropic" && <span className={styles.rowDetail}>{c.items.join(", ")}</span>}
                    </li>
                  ))}
                </ul>
              </dd>
            </div>
          </dl>
        </div>
      </div>
    </section>
  );
}
