"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { labSection, scenarios } from "@/content/practice";
import type { ScenarioId } from "@/content/types";
import { EASE_OUT, EASE_STATE, REVEAL, SPRING_MICRO, SPRING_PANEL } from "@/lib/motion";
import { handleTabKeys } from "@/lib/tabs";
import { usePortfolioController } from "../PortfolioController";
import { GuideNoteSlot } from "../guide/GuideNote";
import { SectionHead } from "../ui/SectionHead";
import { TargetMarks } from "../ui/Marks";
import styles from "./Lab.module.css";

const SCENARIO_IDS = scenarios.map((s) => s.id);
const scenarioDomId = (id: ScenarioId) => `cenario-${id}`;
/** Posição de cada cenário no seletor rotativo, em graus (0 = para cima). */
const KNOB_ANGLE: Record<ScenarioId, number> = { inbound: -55, whatsapp: 0, mcp: 55 };

type Status = "ocioso" | "rodando" | "concluido";

interface RunState {
  scenario: ScenarioId;
  status: Status;
  /** Índice da estação em execução; igual ao total quando acabou. */
  step: number;
  logs: { t: string; text: string; final?: boolean }[];
}

const idle = (scenario: ScenarioId): RunState => ({ scenario, status: "ocioso", step: -1, logs: [] });
const seconds = (ms: number) => `t+${(ms / 1000).toFixed(1).replace(".", ",")}s`;

function Knob({ scenario, onTurn }: { scenario: ScenarioId; onTurn: () => void }) {
  return (
    <button type="button" className={styles.knob} onClick={onTurn} aria-hidden="true" tabIndex={-1}>
      <svg viewBox="0 0 140 140" className={styles.knobScale}>
        {Array.from({ length: 23 }, (_, i) => -66 + i * 6).map((a) => {
          const rad = ((a - 90) * Math.PI) / 180;
          const major = a === -54 || a === 0 || a === 54;
          const r1 = 66;
          const r2 = major ? 56 : 61;
          return (
            <line
              key={a}
              x1={70 + r1 * Math.cos(rad)}
              y1={70 + r1 * Math.sin(rad)}
              x2={70 + r2 * Math.cos(rad)}
              y2={70 + r2 * Math.sin(rad)}
              className={major ? styles.knobTickMajor : styles.knobTick}
            />
          );
        })}
        {scenarios.map((s, i) => {
          const a = KNOB_ANGLE[s.id];
          const rad = ((a - 90) * Math.PI) / 180;
          return (
            <text key={s.id} x={70 + 47 * Math.cos(rad)} y={70 + 47 * Math.sin(rad) + 4} textAnchor="middle" className={styles.knobNum}>
              {i + 1}
            </text>
          );
        })}
      </svg>
      <motion.span className={styles.knobBody} initial={false} animate={{ rotate: KNOB_ANGLE[scenario] }} transition={SPRING_MICRO}>
        <span className={styles.knobPointer} />
      </motion.span>
    </button>
  );
}

function RunButton({ status, progress, onRun }: { status: Status; progress: number; onRun: () => void }) {
  const running = status === "rodando";
  return (
    <motion.button
      type="button"
      className={styles.run}
      onClick={onRun}
      disabled={running}
      whileTap={running ? undefined : { scale: 0.95, transition: { duration: 0.06, ease: EASE_STATE } }}
      transition={SPRING_MICRO}
      data-status={status}
    >
      <svg viewBox="0 0 140 140" className={styles.runRing} aria-hidden="true">
        <circle cx="70" cy="70" r="64" className={styles.runTrack} />
        <motion.circle
          cx="70"
          cy="70"
          r="64"
          className={styles.runProgress}
          initial={false}
          animate={{ pathLength: progress }}
          transition={{ duration: 0.5, ease: EASE_STATE }}
          transform="rotate(-90 70 70)"
        />
      </svg>
      <span className={styles.runFace}>
        {/* O ícone troca (play, pausa, repetir) com um pop curto: a chave nova remonta e a animação CSS roda. */}
        <svg key={status} width="18" height="18" viewBox="0 0 18 18" aria-hidden="true" className={styles.runIcon}>
          {status === "concluido" ? (
            <path d="M14.5 9A5.5 5.5 0 1 1 9 3.5c1.7 0 3.2.8 4.2 2M13.5 2v3.8H9.7" fill="none" stroke="currentColor" strokeWidth="1.8" />
          ) : running ? (
            <path d="M5 4h2.6v10H5zM10.4 4H13v10h-2.6z" fill="currentColor" />
          ) : (
            <path d="M5 3.2l9.5 5.8L5 14.8z" fill="currentColor" />
          )}
        </svg>
        <span className={styles.runText}>{running ? "Executando…" : status === "concluido" ? "Executar de novo" : "Executar fluxo"}</span>
      </span>
    </motion.button>
  );
}

export function GtmLab() {
  const { scenario, selectScenario, runRequest } = usePortfolioController();
  const reduce = useReducedMotion();
  const [run, setRun] = useState<RunState>(() => idle(scenario));
  const timers = useRef<number[]>([]);

  // Trocar de cenário mostra o novo parado; a execução anterior fica para trás.
  const view = run.scenario === scenario ? run : idle(scenario);
  const current = scenarios.find((s) => s.id === scenario)!;
  const total = current.steps.length;

  const clear = useCallback(() => {
    for (const t of timers.current) window.clearTimeout(t);
    timers.current.length = 0;
  }, []);

  const start = useCallback(
    (id: ScenarioId) => {
      clear();
      const s = scenarios.find((x) => x.id === id)!;
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const stepMs = reduce ? 420 : 1000;
      setRun({ scenario: id, status: "rodando", step: 0, logs: [{ t: seconds(0), text: s.steps[0]!.log }] });
      s.steps.forEach((step, i) => {
        if (i === 0) return;
        timers.current.push(
          window.setTimeout(() => {
            setRun((r) => (r.scenario === id ? { ...r, step: i, logs: [...r.logs, { t: seconds(i * stepMs * 0.6), text: step.log }] } : r));
          }, i * stepMs),
        );
      });
      timers.current.push(
        window.setTimeout(() => {
          setRun((r) =>
            r.scenario === id
              ? {
                  ...r,
                  status: "concluido",
                  step: s.steps.length,
                  logs: [...r.logs, { t: seconds(s.steps.length * stepMs * 0.6), text: "Fluxo concluído. Nenhum dado real foi usado.", final: true }],
                }
              : r,
          );
        }, s.steps.length * stepMs),
      );
    },
    [clear],
  );

  // Pedido do guia: a página rola até aqui e o fluxo começa quando a placa chega.
  useEffect(() => {
    if (!runRequest) return;
    const t = window.setTimeout(() => start(runRequest.scenario), 800);
    return () => window.clearTimeout(t);
  }, [runRequest, start]);

  useEffect(() => clear, [clear]);

  const choose = (id: ScenarioId) => {
    if (id === scenario) return;
    clear();
    selectScenario(id);
  };

  const turn = () => {
    const i = SCENARIO_IDS.indexOf(scenario);
    choose(SCENARIO_IDS[(i + 1) % SCENARIO_IDS.length]!);
  };

  const running = view.status === "rodando";
  const progress = view.status === "concluido" ? 1 : running ? (view.step + 1) / (total + 1) : 0;

  return (
    <section id="laboratorio" className={`section ${styles.plate}`} aria-labelledby="lab-title">
      <div className={`wrap ${styles.inner}`}>
        <SectionHead
          section="laboratorio"
          id="lab-title"
          tone="placa"
          title={
            <>
              Laboratório <em>GTM</em>
            </>
          }
          intro={labSection.intro}
          aside={<p className={`mono ${styles.disclaimer}`}>{labSection.disclaimer}</p>}
        />

        <div id="lab-panel" className={styles.bench}>
          <TargetMarks target="lab-panel" />
          <GuideNoteSlot target="lab-panel" tone="placa" />

          <div className={styles.grid}>
            <div className={styles.controls}>
              <p className={`rotulo ${styles.controlLabel}`} id="cenarios-titulo">
                Cenário
              </p>
              <div className={styles.selector}>
                <Knob scenario={scenario} onTurn={turn} />
                <div role="radiogroup" aria-labelledby="cenarios-titulo" className={styles.options}>
                  {scenarios.map((s, i) => {
                    const selected = s.id === scenario;
                    return (
                      <button
                        key={s.id}
                        id={scenarioDomId(s.id)}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        tabIndex={selected ? 0 : -1}
                        className={styles.option}
                        onClick={() => choose(s.id)}
                        onKeyDown={(e) => handleTabKeys(e, SCENARIO_IDS, scenario, choose, scenarioDomId)}
                      >
                        <span className={`mono ${styles.optionNum}`}>{i + 1}</span>
                        <span className={styles.optionText}>
                          <span className={styles.optionName}>{s.name}</span>
                          <span className={styles.optionSummary}>{s.summary}</span>
                        </span>
                        {selected && <motion.span layoutId="lab-opcao" className={styles.optionMark} transition={SPRING_MICRO} />}
                      </button>
                    );
                  })}
                </div>
              </div>
              <RunButton status={view.status} progress={progress} onRun={() => start(scenario)} />
            </div>

            <div className={styles.stage}>
              <p className={`rotulo ${styles.controlLabel}`}>
                Trilho · {current.name}
              </p>
              <ol className={styles.track} aria-label={`Etapas de ${current.name}`}>
                <motion.span
                  className={styles.rail}
                  aria-hidden="true"
                  {...REVEAL}
                  initial={{ scaleX: 0, scaleY: 0 }}
                  whileInView={{ scaleX: 1, scaleY: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, ease: EASE_OUT }}
                />
                {current.steps.map((step, i) => {
                  const state = view.step > i ? "feito" : view.step === i && running ? "rodando" : "aguardando";
                  return (
                    <li key={`${scenario}-${step.id}`} className={styles.station} data-state={state}>
                      <span className={styles.stationDot} aria-hidden="true">
                        {state === "feito" ? (
                          <svg width="14" height="14" viewBox="0 0 14 14" className={styles.stationCheck}>
                            <path d="M2.5 7.5l3 3 6-7" fill="none" stroke="currentColor" strokeWidth="2" />
                          </svg>
                        ) : (
                          <span className="mono">{i + 1}</span>
                        )}
                        {view.step === i && running && <motion.span layoutId="lab-sinal" className={styles.signal} transition={SPRING_PANEL} />}
                      </span>
                      <span className={styles.stationText}>
                        <span className={styles.stationLabel}>{step.label}</span>
                        <span className={styles.stationDetail}>{step.detail}</span>
                        <span className={`mono ${styles.stationState}`}>
                          {state === "feito" ? "Concluído" : state === "rodando" ? "Executando" : "Aguardando"}
                        </span>
                      </span>
                    </li>
                  );
                })}
              </ol>

              <div className={styles.tape}>
                <p className={`mono ${styles.tapeHead}`}>Fita da demonstração</p>
                <ol className={styles.tapeList} role="log" aria-live="polite" aria-label="Log da execução">
                  {view.logs.length === 0 && <li className={styles.tapeEmpty}>Escolha um cenário e toque em Executar fluxo.</li>}
                  <AnimatePresence initial={false}>
                    {view.logs.map((l, i) => (
                      <motion.li
                        key={`${view.scenario}-${i}`}
                        className={styles.tapeLine}
                        data-final={l.final ? "true" : undefined}
                        initial={reduce ? { opacity: 0 } : { opacity: 0, clipPath: "inset(0 100% 0 0)" }}
                        animate={reduce ? { opacity: 1 } : { opacity: 1, clipPath: "inset(0 0% 0 0)" }}
                        transition={{ duration: reduce ? 0.1 : 0.28, ease: EASE_OUT }}
                      >
                        <span className={`mono ${styles.tapeTime}`}>{l.t}</span>
                        <span>{l.text}</span>
                      </motion.li>
                    ))}
                  </AnimatePresence>
                </ol>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
