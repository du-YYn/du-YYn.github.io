"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import { isHydrated } from "@/lib/motion";
import styles from "./Ui.module.css";

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;
const DURATION = 720;

/** Cada métrica conta uma vez por visita: voltar à aba não repete a contagem (frequência de uso). */
const counted = new Set<string>();

export function hasCounted(id: string): boolean {
  return counted.has(id);
}

/** "1.000+" → prefixo "", número 1000, casas 0, sufixo "+". Sem número, não há contagem. */
export function parseFigure(text: string): { prefix: string; value: number; decimals: number; grouped: boolean; suffix: string } | null {
  const m = /^(\D*?)(\d{1,3}(?:\.\d{3})+|\d+)(?:,(\d+))?(.*)$/.exec(text);
  if (!m) return null;
  const [, prefix = "", int = "", frac, suffix = ""] = m;
  const decimals = frac ? frac.length : 0;
  const value = Number(int.replace(/\./g, "")) + (frac ? Number(`0.${frac}`) : 0);
  return Number.isFinite(value) ? { prefix, value, decimals, grouped: int.includes("."), suffix } : null;
}

/** Formato do próprio texto (ponto de milhar e vírgula decimal), igual em qualquer navegador. */
function format(n: number, decimals: number, grouped: boolean): string {
  const [int = "0", frac] = n.toFixed(decimals).split(".");
  const head = grouped ? int.replace(/\B(?=(\d{3})+(?!\d))/g, ".") : int;
  return frac ? `${head},${frac}` : head;
}

/**
 * Contador que sobe até o valor real ao entrar na tela (count up), com algarismos tabulares.
 * O valor final já está no HTML (leitor de tela e página sem JavaScript leem o número certo) e o texto
 * final reserva a largura: o número cresce sem empurrar o que está ao lado.
 * Não conta com movimento reduzido nem quando já está à vista durante a hidratação (evita piscar).
 */
export function CountUp({ text, id = text, delay = 0 }: { text: string; id?: string; delay?: number }) {
  const live = useRef<HTMLSpanElement>(null);

  useIsoLayoutEffect(() => {
    const el = live.current;
    const node = el?.firstChild;
    const fig = parseFigure(text);
    if (!el || !(node instanceof Text) || !fig || counted.has(id)) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const r = el.getBoundingClientRect();
    const visible = r.bottom > 0 && r.top < window.innerHeight;
    if (visible && !isHydrated()) return;

    const write = (v: number) => {
      node.nodeValue = `${fig.prefix}${format(v, fig.decimals, fig.grouped)}${fig.suffix}`;
    };
    write(0);

    let raf = 0;
    let timer = 0;
    const run = () => {
      const t0 = performance.now();
      const tick = (now: number) => {
        const p = Math.min(1, (now - t0) / DURATION);
        const eased = 1 - Math.pow(1 - p, 3);
        if (p >= 1) node.nodeValue = text;
        else {
          write(fig.value * eased);
          raf = requestAnimationFrame(tick);
        }
      };
      raf = requestAnimationFrame(tick);
    };

    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        io.disconnect();
        counted.add(id);
        timer = window.setTimeout(run, delay);
      },
      { threshold: 0.6 },
    );
    io.observe(el);

    return () => {
      io.disconnect();
      window.clearTimeout(timer);
      cancelAnimationFrame(raf);
      node.nodeValue = text;
    };
  }, [text, id, delay]);

  return (
    <span className={styles.count}>
      <span className={styles.countGhost} aria-hidden="true">
        {text}
      </span>
      <span ref={live} className={styles.countLive}>
        {text}
      </span>
    </span>
  );
}
