"use client";

import { MotionConfig } from "motion/react";
import type { ReactNode } from "react";
import { PortfolioControllerProvider } from "./PortfolioController";

/** Sem campo de estrelas e sem guia flutuante: o guia é o instrumento do topo da página. */
export function AppShell({ children }: { children: ReactNode }) {
  return (
    <MotionConfig reducedMotion="user" transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}>
      <PortfolioControllerProvider>{children}</PortfolioControllerProvider>
    </MotionConfig>
  );
}
