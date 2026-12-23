"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import { hero } from "@/content/profile";
import { routeIndex } from "@/lib/aiGuide";
import { usePortfolioController } from "../PortfolioController";
import styles from "./Guide.module.css";

const MAX = 280;
const TICKS = 40;
const EASE = [0.22, 1, 0.36, 1] as const;

export const pad3 = (n: number) => String(n).padStart(3, "0");

function Arrow({ dir = "right" }: { dir?: "right" | "up" | "out" }) {
  const d = dir === "up" ? "M8 13V3M3.5 7.5L8 3l4.5 4.5" : dir === "out" ? "M4.5 11.5l7-7M5.5 4.5h6v6" : "M2.5 8h11M9 3.5L13.5 8 9 12.5";
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" className={styles.arrow}>
      <path d={d} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="square" />
    </svg>
  );
}

export { Arrow };

/** Régua do campo: cada traço vale 7 caracteres; enche conforme a pessoa digita e varre enquanto o guia lê. */
function Ruler({ length, reading }: { length: number; reading: boolean }) {
  const filled = Math.round((Math.min(length, MAX) / MAX) * TICKS);
  return (
    <div className={styles.ruler} data-reading={reading ? "true" : undefined} aria-hidden="true">
      <span className={styles.ticks}>
        {Array.from({ length: TICKS }, (_, i) => (
          <span key={i} className={styles.tick} data-on={i < filled ? "true" : undefined} data-major={i % 5 === 0 ? "true" : undefined} />
        ))}
      </span>
      <span className={`mono ${styles.count}`}>
        {pad3(length)}/{MAX}
      </span>
    </div>
  );
}

export function GuideInstrument() {
  const { ask, consultation, previewRoute, registerGuideInput } = usePortfolioController();
  const [text, setText] = useState("");
  const routes = useMemo(() => routeIndex(), []);
  const reading = consultation?.status === "lendo";

  // "/" põe o foco no campo, de qualquer ponto da página (fora de outro campo).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "/" || e.metaKey || e.ctrlKey || e.altKey) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable)) return;
      e.preventDefault();
      const input = document.getElementById("guia-campo");
      input?.scrollIntoView({ block: "center" });
      input?.focus({ preventScroll: true });
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const q = text.trim();
    void ask(q);
    if (q) setText("");
  };

  const runRoute = (query: string) => {
    setText("");
    void ask(query);
  };

  return (
    <div className={styles.instrument}>
      <motion.form
        className={styles.form}
        onSubmit={submit}
        role="search"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.4, delay: 0.55 }}
      >
        <div className={styles.labelRow}>
          <label htmlFor="guia-campo" className={`rotulo ${styles.label}`}>
            {hero.guideLabel}
          </label>
          <span className={`mono ${styles.local}`}>local · sem servidor</span>
        </div>
        <div className={styles.field}>
          <input
            id="guia-campo"
            ref={registerGuideInput}
            className={styles.input}
            type="text"
            inputMode="text"
            enterKeyHint="send"
            autoComplete="off"
            spellCheck={false}
            maxLength={MAX}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={hero.placeholder}
            aria-describedby="guia-ajuda"
          />
          <button type="submit" className={`chanfro ${styles.submit}`} disabled={reading}>
            {reading ? "Lendo…" : "Perguntar"}
            <Arrow />
          </button>
          <motion.span
            className={styles.fieldRule}
            aria-hidden="true"
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 0.9, delay: 0.6, ease: EASE }}
          />
        </div>
        <Ruler length={text.length} reading={reading} />
        <p id="guia-ajuda" className={styles.hint}>
          {hero.guideHint} <span className="sr-only">Atalho: tecla barra.</span>
        </p>
      </motion.form>

      <Reading />

      <div className={styles.routes}>
        <p className={`rotulo ${styles.routesLabel}`} id="rotas-titulo">
          {hero.routesLabel}
        </p>
        <ol className={styles.routeList} aria-labelledby="rotas-titulo">
          {routes.map((r, i) => (
            <motion.li
              key={r.label}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.75 + i * 0.045, ease: EASE }}
            >
              <button
                type="button"
                className={styles.route}
                onClick={() => runRoute(r.query)}
                onMouseEnter={() => previewRoute(r.section)}
                onMouseLeave={() => previewRoute(null)}
                onFocus={() => previewRoute(r.section)}
                onBlur={() => previewRoute(null)}
                disabled={reading}
              >
                <span className={`mono ${styles.routeNum}`}>{String(i + 1).padStart(2, "0")}</span>
                <span className={styles.routeQuery}>{r.query}</span>
                <span className={styles.routeLeader} aria-hidden="true" />
                <span className={`mono ${styles.routeDest}`}>
                  <span className="sr-only">Destino: </span>
                  {r.destination}
                </span>
              </button>
            </motion.li>
          ))}
        </ol>
        <p className={styles.privacy}>{hero.privacy}</p>
      </div>
    </div>
  );
}

/** Leitura da resposta: número da consulta, a resposta curta, a trilha do que foi feito e as próximas rotas. */
function Reading() {
  const { consultation, ask } = usePortfolioController();
  const r = consultation?.reading;
  return (
    <div className={styles.readingSlot} aria-live="polite">
      <AnimatePresence mode="wait" initial={false}>
        {consultation && (
          <motion.div
            key={`${consultation.n}-${consultation.status}`}
            className={styles.reading}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6, transition: { duration: 0.14 } }}
            transition={{ duration: 0.28, ease: EASE }}
          >
            <p className={`mono ${styles.readingHead}`}>
              <span>Consulta {pad3(consultation.n)}</span>
              <span aria-hidden="true">·</span>
              <span className={styles.readingQuestion}>“{consultation.question}”</span>
            </p>
            {consultation.status === "lendo" || !r ? (
              <p className={styles.readingWait}>Lendo a pergunta…</p>
            ) : (
              <>
                <p className={styles.answer}>{r.text}</p>
                {r.trail.length > 0 && (
                  <ol className={styles.trail} aria-label="O que o guia fez na página">
                    {r.trail.map((step, i) => (
                      <li key={step}>
                        {i > 0 && <Arrow />}
                        <span>{step}</span>
                      </li>
                    ))}
                  </ol>
                )}
                {(r.link || r.suggestions.length > 0) && (
                  <div className={styles.next}>
                    {r.link && (
                      <a className="chanfro" href={r.link.href} target="_blank" rel="noopener noreferrer">
                        {r.link.label}
                        <Arrow dir="out" />
                      </a>
                    )}
                    {r.suggestions.length > 0 && (
                      <p className={styles.nextList}>
                        <span className={`rotulo ${styles.nextLabel}`}>Seguir por</span>
                        {r.suggestions.map((s) => (
                          <button key={s.label} type="button" className={styles.nextLink} onClick={() => void ask(s.query)}>
                            {s.label}
                          </button>
                        ))}
                      </p>
                    )}
                  </div>
                )}
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
