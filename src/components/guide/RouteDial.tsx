"use client";

import { motion } from "motion/react";
import { sectionNames, sectionOrder, sheetNumbers } from "@/content/profile";
import type { SectionId } from "@/content/types";
import { SPRING_MICRO, entra } from "@/lib/motion";
import { usePortfolioController } from "../PortfolioController";
import { pad3 } from "./GuideInstrument";
import styles from "./Guide.module.css";

const SIZE = 440;
const C = SIZE / 2;
const R_RING = 196;
const R_TRACK = 170;
const R_LABEL = 138;
const SPAN = 280; // graus cobertos pelas 7 pranchas
const START = -SPAN / 2;
const STEP = SPAN / (sectionOrder.length - 1);

const angleOf = (s: SectionId) => START + sectionOrder.indexOf(s) * STEP;

function polar(r: number, deg: number) {
  const rad = ((deg - 90) * Math.PI) / 180;
  return { x: C + r * Math.cos(rad), y: C + r * Math.sin(rad) };
}

const TICKS = Array.from({ length: 72 }, (_, i) => i * 5 - 180);
const VIEW = `0 0 ${SIZE} ${SIZE}`;

/** Nome curto no mostrador: o espaço em volta do círculo é pouco. */
const DIAL_NAME: Record<SectionId, string> = {
  guia: "Guia IA",
  cases: "Cases",
  laboratorio: "Laboratório",
  stack: "Stack",
  "como-trabalho": "Método",
  trajetoria: "Trajetória",
  contato: "Contato",
};

/**
 * Mostrador de rotas: as 7 pranchas em volta; a agulha aponta o destino da última consulta e,
 * ao passar por uma rota, a prévia do destino dela. Os nomes levam às seções.
 * Camadas em HTML (anel, rótulos, agulha) para cada giro acontecer em torno do centro do mostrador.
 * Entrada em CSS (anel gira 24°, rótulos acendem em cascata, a agulha varre até o Guia e assenta).
 * Depois disso a agulha segue a rota com a mola de microinteração: responde na hora, interrompível.
 */
export function RouteDial() {
  const { dial, consultation, goToSection } = usePortfolioController();
  const pointing = dial.preview ?? dial.section;
  const angle = angleOf(pointing);
  const trackA = polar(R_TRACK, START);
  const trackB = polar(R_TRACK, -START);

  return (
    <div className={styles.dialWrap}>
      <div className={styles.dial} role="img" aria-label={`Mostrador de rotas: aponta para ${sectionNames[pointing]}`}>
        <div className={`entra ${styles.dialLayer}`} data-entra="gira" style={entra(200, 700)}>
          <svg viewBox={VIEW} aria-hidden="true">
            <circle cx={C} cy={C} r={R_RING + 16} className={styles.dialOuter} />
            <circle cx={C} cy={C} r={R_RING} className={styles.dialRing} />
            {TICKS.map((t) => {
              const major = t % 30 === 0;
              const a = polar(R_RING, t);
              const b = polar(R_RING - (major ? 14 : 7), t);
              return <line key={t} x1={a.x} y1={a.y} x2={b.x} y2={b.y} className={major ? styles.tickMajor : styles.tickMinor} />;
            })}
            <path d={`M ${trackA.x} ${trackA.y} A ${R_TRACK} ${R_TRACK} 0 1 1 ${trackB.x} ${trackB.y}`} className={styles.dialArc} />
          </svg>
        </div>

        <svg viewBox={VIEW} className={styles.dialLayer} aria-hidden="true">
          {sectionOrder.map((s, i) => {
            const a = angleOf(s);
            const p = polar(R_LABEL, a);
            const dot = polar(R_TRACK, a);
            const active = s === pointing;
            return (
              <g
                key={s}
                className={`entra ${styles.dialStop}`}
                data-active={active ? "true" : undefined}
                onClick={() => goToSection(s)}
                style={entra(380 + i * 40, 300)}
              >
                <circle cx={dot.x} cy={dot.y} r={14} className={styles.dialHit} />
                <circle cx={dot.x} cy={dot.y} r={6} className={styles.dialDot} />
                <text x={p.x} y={p.y - 3} textAnchor="middle" className={styles.dialNum}>
                  {sheetNumbers[s]}
                </text>
                <text x={p.x} y={p.y + 12} textAnchor="middle" className={styles.dialName}>
                  {DIAL_NAME[s]}
                </text>
              </g>
            );
          })}
        </svg>

        {/* A varredura de entrada fica no invólucro (CSS); a agulha já nasce no destino, inclusive sem JavaScript. */}
        <div className={`entra ${styles.dialLayer}`} data-entra="agulha" style={entra(520, 760)}>
          <motion.div className={styles.dialLayer} initial={false} animate={{ rotate: angle }} transition={SPRING_MICRO}>
            <svg viewBox={VIEW} aria-hidden="true">
              <line x1={C} y1={C + 36} x2={C} y2={C - (R_TRACK - 22)} className={styles.needleLine} />
              <path d={`M ${C - 6} ${C - (R_TRACK - 34)} L ${C} ${C - (R_TRACK - 14)} L ${C + 6} ${C - (R_TRACK - 34)} Z`} className={styles.needleTip} />
            </svg>
          </motion.div>
        </div>

        <svg viewBox={VIEW} className={styles.dialLayer} aria-hidden="true">
          <circle cx={C} cy={C} r={60} className={styles.hub} />
          <circle cx={C} cy={C} r={4.5} className={styles.pin} />
          <text x={C} y={C - 24} textAnchor="middle" className={styles.hubLabel}>
            {consultation ? `CONSULTA ${pad3(consultation.n)}` : "DESTINO"}
          </text>
          <text x={C} y={C + 34} textAnchor="middle" className={styles.hubValue}>
            PR {sheetNumbers[pointing]}
          </text>
        </svg>
      </div>
      <p className={`mono ${styles.dialCaption}`}>
        Agulha em {sectionNames[pointing]}
        {dial.preview ? ", prévia da rota" : ""}
      </p>
    </div>
  );
}
