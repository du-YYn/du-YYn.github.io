import type { KeyboardEvent } from "react";

/** Teclado de abas (WAI-ARIA): setas trocam e focam, Home e End vão às pontas. */
export function handleTabKeys<T extends string>(
  e: KeyboardEvent,
  ids: readonly T[],
  current: T,
  select: (id: T) => void,
  domId: (id: T) => string,
) {
  const idx = ids.indexOf(current);
  let next = -1;
  if (e.key === "ArrowRight" || e.key === "ArrowDown") next = (idx + 1) % ids.length;
  else if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = (idx - 1 + ids.length) % ids.length;
  else if (e.key === "Home") next = 0;
  else if (e.key === "End") next = ids.length - 1;
  else return;
  e.preventDefault();
  const id = ids[next];
  if (id === undefined) return;
  select(id);
  document.getElementById(domId(id))?.focus();
}
