"use client";

import { AnimatePresence, motion, useScroll, useSpring } from "motion/react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { MouseEvent } from "react";
import { linkedin, navigation, sectionOrder, sheetNumbers } from "@/content/profile";
import type { SectionId } from "@/content/types";
import { usePortfolioController } from "./PortfolioController";
import { Monogram } from "./ui/Monogram";
import styles from "./SiteHeader.module.css";

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

/** Seção mais perto do topo, logo abaixo do cabeçalho. */
function useCurrentSection(): SectionId {
  const [current, setCurrent] = useState<SectionId>("guia");
  useEffect(() => {
    const els = sectionOrder.map((id) => document.getElementById(id)).filter((el): el is HTMLElement => Boolean(el));
    const seen = new Map<string, boolean>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) seen.set(e.target.id, e.isIntersecting);
        const first = sectionOrder.find((id) => seen.get(id));
        if (first) setCurrent(first);
      },
      { rootMargin: "-30% 0px -60% 0px" },
    );
    for (const el of els) io.observe(el);
    return () => io.disconnect();
  }, []);
  return current;
}

export function SiteHeader() {
  const { goToSection, backToGuide } = usePortfolioController();
  const bar = useRef<HTMLDivElement>(null);
  const menuButton = useRef<HTMLButtonElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const current = useCurrentSection();
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 220, damping: 40, restDelta: 0.001 });

  // A altura real da barra vira --header-h: toda âncora para abaixo dela (scroll-margin-top em globals.css).
  useIsoLayoutEffect(() => {
    const el = bar.current;
    if (!el) return;
    const apply = () => document.documentElement.style.setProperty("--header-h", `${Math.round(el.getBoundingClientRect().height)}px`);
    apply();
    const ro = new ResizeObserver(apply);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
        menuButton.current?.focus();
      }
    };
    const onPointer = (e: PointerEvent) => {
      if (!bar.current?.parentElement?.contains(e.target as Node)) setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onPointer);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onPointer);
    };
  }, [menuOpen]);

  const go = (e: MouseEvent, section: SectionId) => {
    e.preventDefault();
    setMenuOpen(false);
    goToSection(section);
  };

  return (
    <header className={styles.header}>
      <div ref={bar} className={styles.bar}>
        <div className={`wrap ${styles.inner}`}>
          <a href="#guia" className={styles.brand} onClick={(e) => go(e, "guia")} aria-label="Giovane Almeida, duYn: ir ao início">
            <Monogram size={34} />
            <span className={styles.brandText}>duYn</span>
          </a>

          <nav aria-label="Seções" className={styles.nav}>
            <ol className={styles.navList}>
              {navigation.map((item) => {
                const active = current === item.section;
                return (
                  <li key={item.section}>
                    <a
                      href={`#${item.section}`}
                      className={styles.navLink}
                      aria-current={active ? "location" : undefined}
                      onClick={(e) => go(e, item.section)}
                    >
                      <span className={`mono ${styles.navNum}`}>{sheetNumbers[item.section]}</span>
                      {item.label}
                      {active && <motion.span layoutId="nav-atual" className={styles.navMark} transition={{ type: "spring", stiffness: 420, damping: 38 }} />}
                    </a>
                  </li>
                );
              })}
            </ol>
          </nav>

          <div className={styles.actions}>
            <button type="button" className={`${styles.ask}`} onClick={backToGuide}>
              Perguntar
            </button>
            <a href={linkedin.href} target="_blank" rel="noopener noreferrer" className={`chanfro ${styles.linkedin}`}>
              LinkedIn
              <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true">
                <path d="M4.5 11.5l7-7M5.5 4.5h6v6" fill="none" stroke="currentColor" strokeWidth="1.6" />
              </svg>
              <span className="sr-only">(abre em nova aba)</span>
            </a>
            <button
              ref={menuButton}
              type="button"
              className={styles.menuButton}
              aria-expanded={menuOpen}
              aria-controls="indice-celular"
              onClick={() => setMenuOpen((o) => !o)}
            >
              <span className={styles.menuIcon} data-open={menuOpen ? "true" : undefined} aria-hidden="true">
                <span />
                <span />
              </span>
              Índice
            </button>
          </div>
        </div>

        {/* Régua de rolagem: um traço por prancha e o preenchimento que acompanha a página. */}
        <div className={styles.ruler} aria-hidden="true">
          <motion.span className={styles.rulerFill} style={{ scaleX: progress }} />
          {sectionOrder.map((s, i) => (
            <span key={s} className={styles.rulerTick} style={{ left: `${(i / (sectionOrder.length - 1)) * 100}%` }} />
          ))}
        </div>
      </div>

      <AnimatePresence>
        {menuOpen && (
          <motion.nav
            id="indice-celular"
            aria-label="Índice"
            className={styles.menu}
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6, transition: { duration: 0.14 } }}
            transition={{ duration: 0.22 }}
          >
            <ol className="wrap">
              {navigation.map((item) => (
                <li key={item.section}>
                  <a
                    href={`#${item.section}`}
                    className={styles.menuLink}
                    aria-current={current === item.section ? "location" : undefined}
                    onClick={(e) => go(e, item.section)}
                  >
                    <span className="mono">PR {sheetNumbers[item.section]}</span>
                    {item.label}
                  </a>
                </li>
              ))}
              <li>
                <a href={linkedin.href} target="_blank" rel="noopener noreferrer" className={styles.menuLink}>
                  <span className="mono">link</span>
                  LinkedIn
                  <span className="sr-only">(abre em nova aba)</span>
                </a>
              </li>
            </ol>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
