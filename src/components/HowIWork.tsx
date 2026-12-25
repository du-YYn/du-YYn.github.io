"use client";

import { motion } from "motion/react";
import { principles } from "@/content/practice";
import { EASE_OUT, REVEAL } from "@/lib/motion";
import { usePortfolioController } from "./PortfolioController";
import { GuideNoteSlot } from "./guide/GuideNote";
import { SectionHead } from "./ui/SectionHead";
import { TargetMarks } from "./ui/Marks";
import styles from "./HowIWork.module.css";

/** Como trabalho, escrito como especificação: seis cláusulas numeradas, separadas por fio. */
export function HowIWork() {
  const { focusedPrinciple } = usePortfolioController();
  return (
    <section id="como-trabalho" className="section" aria-labelledby="como-title">
      <div className="wrap">
        <SectionHead
          section="como-trabalho"
          id="como-title"
          title={
            <>
              IA no fluxo de engenharia, <em>com rigor de produção.</em>
            </>
          }
        />
        <div className={styles.specWrap}>
          <TargetMarks target="como-trabalho" />
          <GuideNoteSlot target="como-trabalho" />
          <ol className={styles.spec}>
            {principles.map((p, i) => (
              <motion.li
                key={p.id}
                id={`principio-${p.id}`}
                className={styles.clause}
                data-focused={focusedPrinciple === p.id ? "true" : undefined}
                {...REVEAL}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "0px 0px -8% 0px" }}
                transition={{ duration: 0.4, delay: (i % 2) * 0.05, ease: EASE_OUT }}
              >
                <TargetMarks target={`principio-${p.id}`} />
                <motion.span
                  className={styles.rule}
                  aria-hidden="true"
                  {...REVEAL}
                  initial={{ scaleX: 0 }}
                  whileInView={{ scaleX: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.56, delay: 0.06 + (i % 2) * 0.05, ease: EASE_OUT }}
                />
                <span className={styles.number} aria-hidden="true">
                  § {i + 1}
                </span>
                <div className={styles.body}>
                  <h3 className={styles.title}>{p.title}</h3>
                  <p className={styles.text}>{p.text}</p>
                </div>
              </motion.li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
