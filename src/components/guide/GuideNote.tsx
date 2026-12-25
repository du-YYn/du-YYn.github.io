"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useRef } from "react";
import { EASE_IN, EASE_OUT, SPRING_PANEL } from "@/lib/motion";
import { usePortfolioController } from "../PortfolioController";
import type { NoteTarget } from "../PortfolioController";
import { Arrow, pad3 } from "./GuideInstrument";
import styles from "./Guide.module.css";

/**
 * Nota do guia no destino: a resposta viaja com a navegação e aparece no topo do bloco aberto,
 * no fluxo do texto (nunca por cima do conteúdo). O foco vem para ela; "Voltar ao guia" devolve.
 *
 * Abertura em acordeão sem animar height (grid-template-rows 0fr → 1fr). A folha da nota desce de cima,
 * de onde veio a resposta, com o transform-origin no balão "G"; o fio vermelhão se desenha da esquerda.
 */
export function GuideNoteSlot({ target, tone = "papel" }: { target: NoteTarget; tone?: "papel" | "placa" }) {
  const { note, dismissNote, backToGuide } = usePortfolioController();
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const mine = note?.target === target ? note : null;

  useEffect(() => {
    if (!mine) return;
    const t = window.setTimeout(() => ref.current?.focus({ preventScroll: true }), 160);
    return () => window.clearTimeout(t);
  }, [mine]);

  // Com movimento reduzido: o espaço abre na hora e a nota só aparece num crossfade curto.
  const enter = reduce ? { gridTemplateRows: { duration: 0 }, opacity: { duration: 0.1 } } : { duration: 0.24, ease: EASE_OUT };
  const leave = reduce ? { gridTemplateRows: { duration: 0 }, opacity: { duration: 0.1 } } : { duration: 0.16, ease: EASE_IN };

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
          initial={{ gridTemplateRows: "0fr", opacity: 0 }}
          animate={{ gridTemplateRows: "1fr", opacity: 1 }}
          exit={{ gridTemplateRows: "0fr", opacity: 0, transition: leave }}
          transition={enter}
        >
          <div className={styles.noteClip}>
            <motion.div
              className={styles.noteInner}
              style={{ transformOrigin: "32px 0px" }}
              initial={{ y: -8, scale: 0.98 }}
              animate={{ y: 0, scale: 1 }}
              transition={SPRING_PANEL}
            >
              <span className={styles.noteBalloon} aria-hidden="true">
                G
              </span>
              <div className={styles.noteBody}>
                <p className={`mono ${styles.noteHead}`}>Guia · consulta {pad3(mine.n)}</p>
                <p className={styles.noteText}>{mine.text}</p>
                <div className={styles.noteActions}>
                  <button type="button" className={`toque ${styles.noteBack}`} onClick={backToGuide}>
                    <Arrow dir="up" />
                    Voltar ao guia
                  </button>
                  {mine.link && (
                    <a className={`toque ${styles.noteBack}`} href={mine.link.href} target="_blank" rel="noopener noreferrer">
                      {mine.link.label}
                      <Arrow dir="out" />
                    </a>
                  )}
                </div>
              </div>
              <button type="button" className={`toque ${styles.noteClose}`} onClick={dismissNote} aria-label="Fechar a nota do guia">
                <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
                  <path d="M2 2l10 10M12 2L2 12" stroke="currentColor" strokeWidth="1.6" />
                </svg>
              </button>
            </motion.div>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
