"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef } from "react";
import { usePortfolioController } from "../PortfolioController";
import type { NoteTarget } from "../PortfolioController";
import { Arrow, pad3 } from "./GuideInstrument";
import styles from "./Guide.module.css";

/**
 * Nota do guia no destino: a resposta viaja com a navegação e aparece no topo do bloco aberto,
 * no fluxo do texto (nunca por cima do conteúdo). O foco vem para ela; "Voltar ao guia" devolve.
 */
export function GuideNoteSlot({ target, tone = "papel" }: { target: NoteTarget; tone?: "papel" | "placa" }) {
  const { note, dismissNote, backToGuide } = usePortfolioController();
  const ref = useRef<HTMLElement>(null);
  const mine = note?.target === target ? note : null;

  useEffect(() => {
    if (!mine) return;
    const t = window.setTimeout(() => ref.current?.focus({ preventScroll: true }), 160);
    return () => window.clearTimeout(t);
  }, [mine]);

  return (
    <AnimatePresence initial={false}>
      {mine && (
        <motion.aside
          key={mine.key}
          ref={ref}
          tabIndex={-1}
          className={styles.note}
          data-tone={tone}
          aria-label={`Nota do guia, consulta ${pad3(mine.n)}`}
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={{ opacity: 0, height: 0, transition: { duration: 0.2 } }}
          transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className={styles.noteInner}>
            <span className={styles.noteBalloon} aria-hidden="true">
              G
            </span>
            <div className={styles.noteBody}>
              <p className={`mono ${styles.noteHead}`}>Guia · consulta {pad3(mine.n)}</p>
              <p className={styles.noteText}>{mine.text}</p>
              <div className={styles.noteActions}>
                <button type="button" className={styles.noteBack} onClick={backToGuide}>
                  <Arrow dir="up" />
                  Voltar ao guia
                </button>
                {mine.link && (
                  <a className={styles.noteBack} href={mine.link.href} target="_blank" rel="noopener noreferrer">
                    {mine.link.label}
                    <Arrow dir="out" />
                  </a>
                )}
              </div>
            </div>
            <button type="button" className={styles.noteClose} onClick={dismissNote} aria-label="Fechar a nota do guia">
              <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
                <path d="M2 2l10 10M12 2L2 12" stroke="currentColor" strokeWidth="1.6" />
              </svg>
            </button>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
