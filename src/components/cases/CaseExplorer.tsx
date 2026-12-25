"use client";

import { motion } from "motion/react";
import { Fragment, useState } from "react";
import { caseTabs, cases, casesSection, getCase } from "@/content/cases";
import type { CaseId, CaseStudy, CaseTab, ImpactStat } from "@/content/types";
import { EASE_OUT, REVEAL, SPRING_MICRO, isHydrated } from "@/lib/motion";
import { handleTabKeys } from "@/lib/tabs";
import { usePortfolioController } from "../PortfolioController";
import { GuideNoteSlot } from "../guide/GuideNote";
import { SectionHead } from "../ui/SectionHead";
import { CountUp, hasCounted } from "../ui/CountUp";
import { TargetMarks } from "../ui/Marks";
import { ArchitectureDiagram } from "./ArchitectureDiagram";
import styles from "./Cases.module.css";

const CASE_IDS = cases.map((c) => c.id);
const TAB_IDS = caseTabs.map((t) => t.id);
const selectorDomId = (id: CaseId) => `seletor-${id}`;
/**
 * Troca frequente (case, aba): a folha antiga sai na hora (sem animação de saída) e a nova aparece já
 * quase opaca e só assenta 4 px em 160 ms. Nada espera nada.
 */
const SWAP_IN = { opacity: 0.4, y: 4 };
const SWAP = { duration: 0.16, ease: EASE_OUT } as const;

export function CaseExplorer() {
  const { activeCase, caseTab, markedCases, selectCase, selectCaseTab } = usePortfolioController();
  const study = getCase(activeCase);
  const idx = CASE_IDS.indexOf(activeCase);
  const prev = getCase(CASE_IDS[(idx - 1 + CASE_IDS.length) % CASE_IDS.length]!);
  const next = getCase(CASE_IDS[(idx + 1) % CASE_IDS.length]!);

  return (
    <section id="cases" className="section" aria-labelledby="cases-title">
      <div className="wrap">
        <SectionHead
          section="cases"
          id="cases-title"
          title={
            <>
              Cinco projetos, <em>um aberto por vez.</em>
            </>
          }
          intro={casesSection.intro}
        />

        <div id="case-panel" className={styles.explorer}>
          <TargetMarks target="case-panel" />
          <GuideNoteSlot target="case-panel" />

          <div role="tablist" aria-label="Escolha um case" className={styles.balloons}>
            <span className={styles.balloonLine} aria-hidden="true" />
            {cases.map((c, i) => {
              const selected = c.id === activeCase;
              const marked = markedCases.includes(c.id);
              return (
                <motion.button
                  key={c.id}
                  id={selectorDomId(c.id)}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  aria-controls="case-folha"
                  aria-label={`Case ${c.number}: ${c.short}${c.usesAI ? ", usa IA" : ""}`}
                  tabIndex={selected ? 0 : -1}
                  className={styles.balloonButton}
                  data-selected={selected ? "true" : undefined}
                  data-marked={marked ? "true" : undefined}
                  onClick={() => selectCase(c.id)}
                  onKeyDown={(e) => handleTabKeys(e, CASE_IDS, activeCase, selectCase, selectorDomId)}
                  {...REVEAL}
                  initial={{ opacity: 0, y: 10 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.28, delay: i * 0.04, ease: EASE_OUT }}
                >
                  <span className={styles.ball}>
                    {selected && <motion.span layoutId="case-ball" className={styles.ballFill} transition={SPRING_MICRO} />}
                    {marked && (
                      <motion.span
                        className={styles.ballMark}
                        initial={{ opacity: 0, scale: 1.3 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.3, delay: 0.45 + i * 0.05, ease: EASE_OUT }}
                      />
                    )}
                    <span className={styles.ballNum}>{c.number}</span>
                  </span>
                  <span className={styles.balloonLabel}>{c.short}</span>
                  {c.usesAI && <span className={`mono ${styles.aiTag}`}>IA</span>}
                </motion.button>
              );
            })}
          </div>

          {/* Na hidratação a folha já nasce assentada; depois, cada troca de case faz o assentamento curto. */}
          <motion.article
            key={study.id}
            id="case-folha"
            role="tabpanel"
            aria-labelledby={selectorDomId(study.id)}
            className={styles.sheet}
            initial={isHydrated() ? SWAP_IN : false}
            animate={{ opacity: 1, y: 0 }}
            transition={SWAP}
          >
            <CaseHeader study={study} />
            <CaseTabs study={study} tab={caseTab} onSelect={selectCaseTab} />
            <footer className={styles.sheetFoot}>
              <button type="button" className={`${styles.footLink} ${styles.footPrev}`} onClick={() => selectCase(prev.id)}>
                <span aria-hidden="true" className={styles.footArrow}>
                  <svg width="16" height="16" viewBox="0 0 16 16">
                    <path d="M13.5 8h-11M7 3.5L2.5 8 7 12.5" fill="none" stroke="currentColor" strokeWidth="1.6" />
                  </svg>
                </span>
                <span>
                  <span className="mono">Case {prev.number}</span>
                  <span className={styles.footTitle}>{prev.short}</span>
                </span>
              </button>
              <button type="button" className={`${styles.footLink} ${styles.footNext}`} onClick={() => selectCase(next.id)}>
                <span>
                  <span className="mono">Case {next.number}</span>
                  <span className={styles.footTitle}>{next.short}</span>
                </span>
                <span aria-hidden="true" className={styles.footArrow}>
                  <svg width="16" height="16" viewBox="0 0 16 16">
                    <path d="M2.5 8h11M9 3.5L13.5 8 9 12.5" fill="none" stroke="currentColor" strokeWidth="1.6" />
                  </svg>
                </span>
              </button>
            </footer>
          </motion.article>
        </div>
      </div>
    </section>
  );
}

function CaseHeader({ study }: { study: CaseStudy }) {
  return (
    <header className={styles.head}>
      <dl className={styles.stamp}>
        <div>
          <dt className="rotulo">Case</dt>
          <dd className={styles.stampNum}>{study.number}</dd>
        </div>
        <div>
          <dt className="rotulo">Contexto</dt>
          <dd>{study.context}</dd>
        </div>
        <div>
          <dt className="rotulo">IA</dt>
          <dd>{study.usesAI ? "Usa IA" : "Sem IA"}</dd>
        </div>
        {study.featured && (
          <div>
            <dt className="rotulo">Nota</dt>
            <dd className={styles.featured}>Destaque</dd>
          </div>
        )}
      </dl>
      <h3 className={styles.title}>{study.title}</h3>
      <p className={styles.tagline}>{study.tagline}</p>
    </header>
  );
}

function CaseTabs({ study, tab, onSelect }: { study: CaseStudy; tab: CaseTab; onSelect: (t: CaseTab) => void }) {
  const domId = (t: CaseTab) => `${study.id}-aba-${t}`;
  // A aba com que a folha nasceu não anima (a folha inteira já assenta); as trocas seguintes, sim.
  const [firstTab] = useState(tab);
  return (
    <div className={styles.tabsBlock}>
      <div role="tablist" aria-label={`Detalhes do case ${study.number}`} className={styles.tabs}>
        {caseTabs.map((t, i) => {
          const selected = t.id === tab;
          return (
            <button
              key={t.id}
              id={domId(t.id)}
              type="button"
              role="tab"
              aria-selected={selected}
              aria-controls={`${study.id}-painel`}
              tabIndex={selected ? 0 : -1}
              className={styles.tab}
              onClick={() => onSelect(t.id)}
              onKeyDown={(e) => handleTabKeys(e, TAB_IDS, tab, onSelect, domId)}
            >
              <span className={`mono ${styles.tabNum}`}>{String.fromCharCode(65 + i)}</span>
              {t.label}
              {selected && <motion.span layoutId={`aba-${study.id}`} className={styles.tabMark} transition={SPRING_MICRO} />}
            </button>
          );
        })}
      </div>

      <div id={`${study.id}-painel`} role="tabpanel" aria-labelledby={domId(tab)} className={styles.tabPanel}>
        <motion.div key={tab} initial={tab === firstTab ? false : SWAP_IN} animate={{ opacity: 1, y: 0 }} transition={SWAP}>
          {tab === "visao" && <Overview study={study} />}
          {tab === "arquitetura" && <ArchitectureDiagram study={study} />}
          {tab === "stack" && <BillOfMaterials study={study} />}
        </motion.div>
      </div>
    </div>
  );
}

function Overview({ study }: { study: CaseStudy }) {
  const { problem, solution, impact, stats } = study.overview;
  return (
    <div className={styles.overview}>
      <div className={styles.col}>
        <p className={`rotulo ${styles.colLabel}`}>Problema</p>
        <p className={styles.problem}>{problem}</p>
      </div>
      <div className={styles.col}>
        <p className={`rotulo ${styles.colLabel}`}>Solução</p>
        <ol className={styles.solution}>
          {solution.map((s, i) => (
            <li key={s}>
              <span className={styles.step} aria-hidden="true">
                {i + 1}
              </span>
              <span>{s}</span>
            </li>
          ))}
        </ol>
      </div>
      <div className={styles.col}>
        <p className={`rotulo ${styles.colLabel}`}>Impacto</p>
        {stats && stats.length > 0 && (
          <div className={styles.stats}>
            {stats.map((s, i) => (
              <Dimension key={s.label} stat={s} delay={i * 160} />
            ))}
          </div>
        )}
        <ul className={styles.impact}>
          {impact.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/**
 * Número medido desenhado como cota: o valor sobre uma linha com setas nas duas pontas.
 * Ao entrar na tela, cada número conta até o valor real (uma vez por visita) e a linha de cota se estende.
 * O valor final está no HTML; o leitor de tela lê a frase completa (`spoken`).
 */
function Dimension({ stat, delay }: { stat: ImpactStat; delay: number }) {
  const parts = stat.figure.split("→").map((p) => p.trim());
  const lineId = `${stat.label}-0`;
  return (
    <figure className={styles.cota}>
      <p className={styles.cotaFig}>
        <span className="sr-only">{stat.spoken}</span>
        {parts.map((p, i) => (
          <Fragment key={p}>
            {i > 0 && (
              <svg className={styles.cotaArrow} width="22" height="16" viewBox="0 0 22 16" aria-hidden="true">
                <path d="M1 8h19M14 2.5L20 8l-6 5.5" fill="none" stroke="currentColor" strokeWidth="2" />
              </svg>
            )}
            <span aria-hidden="true">
              <CountUp text={p} id={`${stat.label}-${i}`} delay={delay + i * 220} />
            </span>
          </Fragment>
        ))}
      </p>
      <motion.svg
        className={styles.cotaLine}
        viewBox="0 0 200 10"
        preserveAspectRatio="none"
        aria-hidden="true"
        {...REVEAL}
        initial={hasCounted(lineId) ? false : { scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ once: true, amount: 0.6 }}
        transition={{ duration: 0.5, delay: delay / 1000, ease: EASE_OUT }}
      >
        <path d="M0 1v8M200 1v8M1 5h198" />
        <path d="M1 5l7-3.5v7zM199 5l-7-3.5v7z" className={styles.cotaHead} />
      </motion.svg>
      <figcaption className={styles.cotaCaption}>{stat.label}</figcaption>
    </figure>
  );
}

/** Stack do case como lista de materiais da prancha. */
function BillOfMaterials({ study }: { study: CaseStudy }) {
  return (
    <table className={styles.bom}>
      <caption className="sr-only">{`Stack do case ${study.number}, por grupo`}</caption>
      <thead>
        <tr>
          <th scope="col" className="rotulo">
            Item
          </th>
          <th scope="col" className="rotulo">
            Grupo
          </th>
          <th scope="col" className="rotulo">
            Componentes
          </th>
        </tr>
      </thead>
      <tbody>
        {study.stack.map((g, i) => (
          <motion.tr
            key={g.group}
            {...REVEAL}
            initial={{ opacity: 0, x: -6 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.2, delay: i * 0.03, ease: EASE_OUT }}
          >
            <td className={`mono ${styles.bomItem}`}>{String(i + 1).padStart(2, "0")}</td>
            <th scope="row" className={styles.bomGroup}>
              {g.group}
            </th>
            <td className={styles.bomParts}>
              {g.items.map((item, j) => (
                <span key={item} className={styles.part}>
                  {item}
                  {j < g.items.length - 1 && <span className={styles.partSep} aria-hidden="true" />}
                </span>
              ))}
            </td>
          </motion.tr>
        ))}
      </tbody>
    </table>
  );
}
