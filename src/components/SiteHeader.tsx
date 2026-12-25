"use client";

import { AnimatePresence, motion, useReducedMotion, useScroll, useSpring } from "motion/react";
import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import type { MouseEvent } from "react";
import { linkedin, navigation, sectionOrder, sheetNumbers } from "@/content/profile";
import type { SectionId } from "@/content/types";
import { EASE_OUT, EXIT, SPRING_MICRO, SPRING_PANEL } from "@/lib/motion";
import { usePortfolioController } from "./PortfolioController";
import { Monogram } from "./ui/Monogram";
import styles from "./SiteHeader.module.css";

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

/** Índice do celular: nasce do botão "Índice" (transform-origin no botão) e os itens descem em cascata curta. */
const MENU = {
  closed: { opacity: 0, scale: 0.96, y: -6 },
  open: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: { ...SPRING_PANEL, opacity: { duration: 0.16, ease: EASE_OUT }, staggerChildren: 0.03, delayChildren: 0.02 },
  },
  exit: { opacity: 0, scale: 0.98, y: -4, transition: EXIT },
};

const MENU_ITEM = {
  closed: { opacity: 0, y: -4 },
  open: { opacity: 1, y: 0, transition: { duration: 0.18, ease: EASE_OUT } },
};

function subscribeScroll(onChange: () => void) {
  window.addEventListener("scroll", onChange, { passive: true });
  return () => window.removeEventListener("scroll", onChange);
}

/** Página fora do topo (scrollY > 0). Só re-renderiza quando o valor muda; no servidor, falso. */
function useScrolled(): boolean {
  return useSyncExternalStore(
    subscribeScroll,
    () => window.scrollY > 0,
    () => false,
  );
}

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
  const header = useRef<HTMLElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const menuButton = useRef<HTMLButtonElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [menuOrigin, setMenuOrigin] = useState("100% 0px");
  // Barra compacta assim que a página sai do topo: sombra sutil e recolhimento por transform.
  const compact = useScrolled();
  const current = useCurrentSection();
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 220, damping: 40, restDelta: 0.001 });

  // --header-h: a altura que a barra ocupa já compacta (a medida real menos o recolhimento). Toda âncora para abaixo dela.
  useIsoLayoutEffect(() => {
    const el = bar.current;
    const root = header.current;
    if (!el || !root) return;
    const apply = () => {
      const shrink = parseFloat(getComputedStyle(root).getPropertyValue("--header-shrink")) || 0;
      document.documentElement.style.setProperty("--header-h", `${Math.round(el.offsetHeight - shrink)}px`);
    };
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
      if (!header.current?.contains(e.target as Node)) setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onPointer);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onPointer);
    };
  }, [menuOpen]);

  const toggleMenu = () => {
    const b = menuButton.current?.getBoundingClientRect();
    const host = bar.current?.getBoundingClientRect();
    if (b && host) setMenuOrigin(`${Math.round(b.left + b.width / 2 - host.left)}px 0px`);
    setMenuOpen((o) => !o);
  };

  const go = (e: MouseEvent, section: SectionId) => {
    e.preventDefault();
    setMenuOpen(false);
    goToSection(section);
  };

  return (
    <header ref={header} className={styles.header} data-compact={compact ? "true" : undefined}>
      <div className={styles.dock}>
        <div ref={bar} className={styles.bar}>
          <div className={`wrap ${styles.inner}`}>
            <a href="#guia" className={styles.brand} onClick={(e) => go(e, "guia")} aria-label="Giovane Almeida, duYn: ir ao início">
              <span className={styles.brandMark}>
                <Monogram size={34} />
              </span>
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
                        {active && <motion.span layoutId="nav-atual" className={styles.navMark} transition={SPRING_MICRO} />}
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
                <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true" data-seta="sai">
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
                onClick={toggleMenu}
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
            <motion.span className={styles.rulerFill} style={{ scaleX: reduce ? scrollYProgress : progress }} />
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
              style={{ transformOrigin: menuOrigin }}
              variants={MENU}
              initial="closed"
              animate="open"
              exit="exit"
            >
              <ol className="wrap">
                {navigation.map((item) => (
                  <motion.li key={item.section} variants={MENU_ITEM}>
                    <a
                      href={`#${item.section}`}
                      className={styles.menuLink}
                      aria-current={current === item.section ? "location" : undefined}
                      onClick={(e) => go(e, item.section)}
                    >
                      <span className="mono">PR {sheetNumbers[item.section]}</span>
                      {item.label}
                    </a>
                  </motion.li>
                ))}
                <motion.li variants={MENU_ITEM}>
                  <a href={linkedin.href} target="_blank" rel="noopener noreferrer" className={styles.menuLink}>
                    <span className="mono">link</span>
                    LinkedIn
                    <span className="sr-only">(abre em nova aba)</span>
                  </a>
                </motion.li>
              </ol>
            </motion.nav>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
}
