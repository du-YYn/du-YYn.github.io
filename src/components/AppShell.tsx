"use client";

import { MotionConfig } from "motion/react";
import { useEffect } from "react";
import type { ReactNode } from "react";
import { EASE_OUT, markHydrated } from "@/lib/motion";
import { PortfolioControllerProvider } from "./PortfolioController";

/**
 * Sem campo de estrelas e sem guia flutuante: o guia é o instrumento do topo da página.
 * `reducedMotion="user"`: com movimento reduzido, o Motion troca deslocamento, giro e layout por troca imediata.
 * A transição padrão é a de entrada (ease-out, abaixo de 300 ms).
 */
export function AppShell({ children }: { children: ReactNode }) {
  useEffect(() => {
    markHydrated();
  }, []);
  return (
    <MotionConfig reducedMotion="user" transition={{ duration: 0.24, ease: EASE_OUT }}>
      <PortfolioControllerProvider>{children}</PortfolioControllerProvider>
    </MotionConfig>
  );
}
