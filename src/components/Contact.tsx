"use client";

import { motion } from "motion/react";
import { contact, linkedin, sheetNumbers } from "@/content/profile";
import { EASE_OUT, REVEAL } from "@/lib/motion";
import { GuideNoteSlot } from "./guide/GuideNote";
import { CropMarks, TargetMarks } from "./ui/Marks";
import { Monogram } from "./ui/Monogram";
import styles from "./Contact.module.css";

const LINES = ["Vamos", "conversar?"];

/** PR 06: placa ultramar de ponta a ponta, um único caminho (LinkedIn) e o rodapé. */
export function Contact() {
  return (
    <footer className={styles.footer}>
      <section id="contato" className={styles.plate} aria-labelledby="contato-title">
        <div className="wrap">
          <div className={styles.frame}>
            <CropMarks tone="placa" />
            <TargetMarks target="contato" />
            <GuideNoteSlot target="contato" tone="placa" />

            <p className={`rotulo ${styles.label}`}>
              <span className="sr-only">Prancha </span>PR {sheetNumbers.contato} · Contato
            </p>
            <motion.h2 id="contato-title" className={styles.title} initial="hidden" whileInView="shown" viewport={{ once: true }}>
              {LINES.map((line, i) => (
                <span key={line} className={styles.line}>
                  <motion.span
                    className={styles.lineInner}
                    {...REVEAL}
                    variants={{ hidden: { y: "108%" }, shown: { y: "0%" } }}
                    transition={{ duration: 0.62, delay: 0.06 + i * 0.08, ease: EASE_OUT }}
                  >
                    {line}
                  </motion.span>
                </span>
              ))}
            </motion.h2>
            <div className={styles.row}>
              <p className={styles.text}>{contact.text}</p>
              <a href={linkedin.href} target="_blank" rel="noopener noreferrer" className={`chanfro ${styles.button}`} data-variante="claro">
                {contact.action}
                <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" data-seta="sai">
                  <path d="M4.5 11.5l7-7M5.5 4.5h6v6" fill="none" stroke="currentColor" strokeWidth="1.8" />
                </svg>
                <span className="sr-only">(abre em nova aba)</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      <div className={`wrap ${styles.bottom}`}>
        <p className={styles.sign}>
          <Monogram size={28} />
          <span>{contact.copyright}</span>
        </p>
        <p className={styles.note}>{contact.note}</p>
      </div>
    </footer>
  );
}
