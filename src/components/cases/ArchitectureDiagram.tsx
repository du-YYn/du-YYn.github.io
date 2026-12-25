"use client";

import { motion, useReducedMotion } from "motion/react";
import { useId, useState } from "react";
import type { ArchEdge, ArchNode, CaseStudy, NodeKind } from "@/content/types";
import { EASE_OUT } from "@/lib/motion";
import { useMediaQuery } from "@/lib/useMediaQuery";
import styles from "./Diagram.module.css";

const KIND_LABEL: Record<NodeKind, string> = {
  entrada: "Entrada",
  nucleo: "Núcleo",
  ia: "IA",
  dados: "Dados",
  saida: "Saída",
};

const KIND_ORDER: NodeKind[] = ["entrada", "nucleo", "ia", "dados", "saida"];

interface Geometry {
  pad: number;
  stepMain: number;
  stepCross: number;
  w: number;
  h: number;
  tall: boolean;
}

function geometry(tall: boolean): Geometry {
  return tall
    ? { pad: 10, stepMain: 96, stepCross: 120, w: 108, h: 50, tall }
    : { pad: 16, stepMain: 184, stepCross: 104, w: 148, h: 60, tall };
}

interface Pt {
  x: number;
  y: number;
}

/** Desenho largo: o fluxo corre da esquerda para a direita. Estreito: de cima para baixo. */
function center(n: ArchNode, g: Geometry): Pt {
  const main = g.pad + (n.col + 0.5) * g.stepMain;
  const cross = g.pad + (n.lane + 0.5) * g.stepCross;
  return g.tall ? { x: cross, y: main } : { x: main, y: cross };
}

/** Forma do símbolo de fluxograma de cada papel, desenhada numa caixa w×h. */
export function shapePath(kind: NodeKind, w: number, h: number): string {
  switch (kind) {
    case "entrada": {
      const s = Math.min(12, w * 0.1);
      return `M ${s} 0 H ${w} L ${w - s} ${h} H 0 Z`;
    }
    case "nucleo": {
      const c = Math.min(10, h * 0.22);
      return `M ${c} 0 H ${w - c} L ${w} ${c} V ${h - c} L ${w - c} ${h} H ${c} L 0 ${h - c} V ${c} Z`;
    }
    case "ia": {
      const s = h * 0.32;
      return `M ${s} 0 H ${w - s} L ${w} ${h / 2} L ${w - s} ${h} H ${s} L 0 ${h / 2} Z`;
    }
    case "dados": {
      const ry = Math.min(7, h * 0.15);
      return `M 0 ${ry} A ${w / 2} ${ry} 0 0 1 ${w} ${ry} V ${h - ry} A ${w / 2} ${ry} 0 0 1 0 ${h - ry} Z`;
    }
    case "saida": {
      const r = h / 2;
      return `M ${r} 0 H ${w - r} A ${r} ${r} 0 0 1 ${w - r} ${h} H ${r} A ${r} ${r} 0 0 1 ${r} 0 Z`;
    }
  }
}

const sign = (v: number) => (v > 0 ? 1 : v < 0 ? -1 : 0);

/**
 * Ligação ortogonal com cantos arredondados. O fluxo sai pelo eixo principal; a ligação de controle
 * sai pelo eixo cruzado (de cima ou de baixo, no desenho largo).
 */
function route(a: Pt, b: Pt, e: ArchEdge, g: Geometry): string {
  const hw = g.w / 2;
  const hh = g.h / 2;
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  if (Math.abs(dx) < 1) {
    const sy = sign(dy);
    return `M ${a.x} ${a.y + sy * hh} V ${b.y - sy * hh}`;
  }
  if (Math.abs(dy) < 1) {
    const sx = sign(dx);
    return `M ${a.x + sx * hw} ${a.y} H ${b.x - sx * hw}`;
  }
  const mainIsX = !g.tall;
  const firstAlongX = e.type === "controle" ? !mainIsX : mainIsX;
  const r = 10;
  if (firstAlongX) {
    const sx = sign(dx);
    const sy = sign(dy);
    const x0 = a.x + sx * hw;
    const x1 = b.x - sx * hw;
    const mx = (x0 + x1) / 2;
    const rr = Math.min(r, Math.abs(dy) / 2, Math.abs(mx - x0));
    return `M ${x0} ${a.y} H ${mx - sx * rr} Q ${mx} ${a.y} ${mx} ${a.y + sy * rr} V ${b.y - sy * rr} Q ${mx} ${b.y} ${mx + sx * rr} ${b.y} H ${x1}`;
  }
  const sx = sign(dx);
  const sy = sign(dy);
  const y0 = a.y + sy * hh;
  const y1 = b.y - sy * hh;
  const my = (y0 + y1) / 2;
  const rr = Math.min(r, Math.abs(dx) / 2, Math.abs(my - y0));
  return `M ${a.x} ${y0} V ${my - sy * rr} Q ${a.x} ${my} ${a.x + sx * rr} ${my} H ${b.x - sx * rr} Q ${b.x} ${my} ${b.x} ${my + sy * rr} V ${y1}`;
}

/** Ícone pequeno da forma, para a legenda e a lista de componentes. */
export function KindIcon({ kind }: { kind: NodeKind }) {
  return (
    <svg width="22" height="14" viewBox="-1 -1 24 16" className={styles.kindIcon} data-kind={kind} aria-hidden="true">
      <path d={shapePath(kind, 22, 14)} />
    </svg>
  );
}

export function ArchitectureDiagram({ study }: { study: CaseStudy }) {
  const { nodes, edges, cols, lanes, caption } = study.architecture;
  const reduce = useReducedMotion();
  const tall = useMediaQuery("(max-width: 639px)");
  const g = geometry(tall);
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const titleId = `${uid}-titulo`;
  const descId = `${uid}-desc`;
  const defaultNode = nodes.find((n) => n.kind === "nucleo")?.id ?? nodes[0]!.id;
  const [selected, setSelected] = useState(defaultNode);
  const sel = nodes.find((n) => n.id === selected) ?? nodes[0]!;

  const mainLen = g.pad * 2 + cols * g.stepMain;
  const crossLen = g.pad * 2 + lanes * g.stepCross;
  const viewW = tall ? crossLen : mainLen;
  const viewH = tall ? mainLen : crossLen;

  const byId = new Map(nodes.map((n) => [n.id, n]));
  const kinds = KIND_ORDER.filter((k) => nodes.some((n) => n.kind === k));
  const hasControl = edges.some((e) => e.type === "controle");

  return (
    <div className={styles.wrap}>
      <div className={styles.canvas} style={{ maxWidth: `${Math.round(viewW * 1.25)}px` }}>
        <svg viewBox={`0 0 ${viewW} ${viewH}`} className={styles.svg} role="img" aria-labelledby={`${titleId} ${descId}`}>
          <title id={titleId}>{`Arquitetura do case ${study.number}`}</title>
          <desc id={descId}>{`${caption} Componentes: ${nodes.map((n) => `${n.label} (${KIND_LABEL[n.kind]})`).join(", ")}.`}</desc>
          <defs>
            <marker id={`${uid}-seta`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M 0 0 L 10 5 L 0 10 z" className={styles.arrowHead} />
            </marker>
            <marker id={`${uid}-seta-ativa`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M 0 0 L 10 5 L 0 10 z" className={styles.arrowHeadActive} />
            </marker>
            <pattern id={`${uid}-grade`} width="24" height="24" patternUnits="userSpaceOnUse">
              <path d="M 24 0 H 0 V 24" className={styles.gridLine} />
            </pattern>
          </defs>
          <rect width={viewW} height={viewH} fill={`url(#${uid}-grade)`} />

          {edges.map((e, i) => {
            const a = byId.get(e.from);
            const b = byId.get(e.to);
            if (!a || !b) return null;
            const d = route(center(a, g), center(b, g), e, g);
            const active = e.from === selected || e.to === selected;
            const flow = e.type !== "controle";
            return (
              <g key={`${e.from}-${e.to}`}>
                <motion.path
                  d={d}
                  className={styles.edge}
                  data-type={e.type ?? "fluxo"}
                  data-active={active ? "true" : undefined}
                  markerEnd={flow ? `url(#${uid}-${active ? "seta-ativa" : "seta"})` : undefined}
                  // O tracejado da ligação de controle não convive com o traçado animado: ela só aparece.
                  // Com movimento reduzido, nada se desenha: as ligações já nascem prontas.
                  initial={reduce ? false : flow ? { pathLength: 0, opacity: 0 } : { opacity: 0 }}
                  animate={flow ? { pathLength: 1, opacity: 1 } : { opacity: 1 }}
                  transition={{ duration: 0.5, delay: 0.12 + i * 0.04, ease: EASE_OUT }}
                />
                {!reduce && flow && (
                  <rect
                    x={-3.5}
                    y={-3.5}
                    width={7}
                    height={7}
                    transform="rotate(45)"
                    className={styles.packet}
                    data-active={active ? "true" : undefined}
                  >
                    <animateMotion dur={`${2.6 + (i % 3) * 0.4}s`} begin={`${1 + i * 0.35}s`} repeatCount="indefinite" path={d} rotate="auto" />
                  </rect>
                )}
              </g>
            );
          })}

          {nodes.map((n, i) => {
            const c = center(n, g);
            const isSel = n.id === selected;
            return (
              <g key={n.id} transform={`translate(${c.x - g.w / 2} ${c.y - g.h / 2})`}>
                <motion.g
                  className={styles.node}
                  data-kind={n.kind}
                  data-selected={isSel ? "true" : undefined}
                  onClick={() => setSelected(n.id)}
                  initial={reduce ? false : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.24, delay: i * 0.03, ease: EASE_OUT }}
                >
                  <path d={shapePath(n.kind, g.w, g.h)} className={styles.shape} />
                  {n.kind === "dados" && (
                    <path d={`M 0 ${Math.min(7, g.h * 0.15)} A ${g.w / 2} ${Math.min(7, g.h * 0.15)} 0 0 0 ${g.w} ${Math.min(7, g.h * 0.15)}`} className={styles.shapeEdge} />
                  )}
                  <text x={g.w / 2} y={tall || !n.sub ? g.h / 2 + 5 : g.h / 2 - 2} textAnchor="middle" className={styles.label}>
                    {n.label}
                  </text>
                  {!tall && n.sub && (
                    <text x={g.w / 2} y={g.h / 2 + 15} textAnchor="middle" className={styles.sub}>
                      {n.sub}
                    </text>
                  )}
                </motion.g>
              </g>
            );
          })}
        </svg>
      </div>

      <div className={styles.legend} aria-hidden="true">
        {kinds.map((k) => (
          <span key={k} className={styles.legendItem}>
            <KindIcon kind={k} />
            {KIND_LABEL[k]}
          </span>
        ))}
        {hasControl && (
          <span className={styles.legendItem}>
            <span className={styles.dash} />
            Controle
          </span>
        )}
      </div>

      <div className={styles.explain}>
        <div className={styles.nodePick}>
          <p className={`rotulo ${styles.explainLabel}`}>Componentes</p>
          <ul className={styles.nodeList}>
            {nodes.map((n) => (
              <li key={n.id}>
                <button type="button" className={`toque ${styles.nodeButton}`} aria-pressed={n.id === selected} onClick={() => setSelected(n.id)}>
                  <KindIcon kind={n.kind} />
                  {n.label}
                </button>
              </li>
            ))}
          </ul>
        </div>
        {/* Clique frequente: o detalhe anterior sai na hora e o novo assenta em 160 ms (nada espera nada). */}
        <div className={styles.detail} aria-live="polite">
          <motion.div
            key={sel.id}
            initial={sel.id === defaultNode ? false : { opacity: 0.4, x: 6 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.16, ease: EASE_OUT }}
          >
            <p className={`mono ${styles.detailKind}`}>
              {KIND_LABEL[sel.kind]}
              {sel.sub ? ` · ${sel.sub}` : ""}
            </p>
            <p className={styles.detailName}>{sel.label}</p>
            <p className={styles.detailText}>{sel.role}</p>
          </motion.div>
        </div>
      </div>
      <p className={styles.caption}>{caption}</p>
    </div>
  );
}
