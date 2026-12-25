import type { CSSProperties } from "react";

/**
 * Presets de movimento do site (skill de motion e microinterações).
 * Entrada: ease-out expressivo. Saída: ease-in rápido. Estado: ease-in-out. Nunca linear.
 */
export const EASE_OUT = [0.22, 1, 0.36, 1] as const;
export const EASE_IN = [0.4, 0, 1, 1] as const;
export const EASE_STATE = [0.4, 0, 0.2, 1] as const;

/** Microinteração (indicador, agulha, botão): resposta rápida, quase sem rebote. */
export const SPRING_MICRO = { type: "spring", stiffness: 420, damping: 28, mass: 0.8 } as const;
/** Painel, folha e menu: assenta sem rebote. */
export const SPRING_PANEL = { type: "spring", stiffness: 320, damping: 32, mass: 1 } as const;

/** Saída curta padrão (120 a 180 ms). */
export const EXIT = { duration: 0.14, ease: EASE_IN } as const;

/**
 * Marca as entradas por rolagem. Com `prefers-reduced-motion: reduce` (e sem JavaScript), o CSS global
 * força o estado final desses elementos: nada fica preso em opacidade zero, fora da máscara ou sem traço.
 */
export const REVEAL = { "data-reveal": "" } as const;

/** Estilo das entradas em CSS puro (classe global `.entra`): atraso e, se preciso, duração. */
export function entra(delayMs: number, durationMs?: number): CSSProperties {
  const style: Record<string, string> = { "--entra-d": `${delayMs}ms` };
  if (durationMs !== undefined) style["--entra-t"] = `${durationMs}ms`;
  return style as CSSProperties;
}

let hydrated = false;

/** Chamado uma vez pelo AppShell depois da hidratação. */
export function markHydrated() {
  hydrated = true;
}

/** Falso durante a hidratação da página; verdadeiro para tudo o que monta depois (troca de aba, de case). */
export function isHydrated(): boolean {
  return hydrated;
}
