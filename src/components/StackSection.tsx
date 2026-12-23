"use client";

import { AnimatePresence, motion } from "motion/react";
import { getCase } from "@/content/cases";
import { stackLayers } from "@/content/practice";
import type { StackLayerId } from "@/content/types";
import { usePortfolioController } from "./PortfolioController";
import { GuideNoteSlot } from "./guide/GuideNote";
import { SectionHead } from "./ui/SectionHead";
import { TargetMarks } from "./ui/Marks";
import styles from "./StackSection.module.css";

const EASE = [0.22, 1, 0.36, 1] as const;
const layerDomId = (id: StackLayerId) => `camada-${id}`;

/** Stack como corte em camadas: um estrato aberto por vez, com hachura de corte. */
export function StackSection() {
  const { stackLayer, selectStackLayer, openCaseFromAnywhere } = usePortfolioController();

  return (
    <section id="stack" className="section" aria-labelledby="stack-title">
      <div className="wrap">
        <SectionHead
          section="stack"
          id="stack-title"
          title={
            <>
              Quatro camadas, <em>do pipeline comercial à infraestrutura.</em>
            </>
          }
        />

        <div id="stack-panel" className={styles.cut}>
          <TargetMarks target="stack-panel" />
          <GuideNoteSlot target="stack-panel" />

          <ol className={styles.strata}>
            {stackLayers.map((l, i) => {
              const open = l.id === stackLayer;
              return (
                <motion.li
                  key={l.id}
                  className={styles.stratum}
                  data-open={open ? "true" : undefined}
                  initial={{ opacity: 0, y: -14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "0px 0px -8% 0px" }}
                  transition={{ duration: 0.5, delay: i * 0.09, ease: EASE }}
                >
                  <h3 className={styles.stratumHead}>
                    <button
                      id={layerDomId(l.id)}
                      type="button"
                      className={styles.stratumButton}
                      aria-expanded={open}
                      aria-controls={`${layerDomId(l.id)}-conteudo`}
                      onClick={() => selectStackLayer(l.id)}
                    >
                      <span className={`mono ${styles.index}`}>C{i + 1}</span>
                      <span className={styles.name}>{l.name}</span>
                      <span className={styles.description}>{l.description}</span>
                      <span className={styles.toggle} aria-hidden="true">
                        <svg width="14" height="14" viewBox="0 0 14 14">
                          <path d={open ? "M2 7h10" : "M2 7h10M7 2v10"} stroke="currentColor" strokeWidth="1.6" />
                        </svg>
                      </span>
                    </button>
                  </h3>
                  <AnimatePresence initial={false}>
                    {open && (
                      <motion.div
                        key="conteudo"
                        id={`${layerDomId(l.id)}-conteudo`}
                        role="region"
                        aria-labelledby={layerDomId(l.id)}
                        className={styles.body}
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0, transition: { duration: 0.2 } }}
                        transition={{ duration: 0.4, ease: EASE }}
                      >
                        <div className={styles.bodyInner}>
                          <span className={styles.hatch} aria-hidden="true" />
                          <div className={styles.content}>
                            <p className={styles.descriptionMobile}>{l.description}</p>
                            <p className={styles.items}>
                              {l.items.map((item, j) => (
                                <motion.span
                                  key={item}
                                  className={styles.item}
                                  initial={{ opacity: 0, y: 6 }}
                                  animate={{ opacity: 1, y: 0 }}
                                  transition={{ duration: 0.28, delay: 0.12 + j * 0.035 }}
                                >
                                  {item}
                                  {j < l.items.length - 1 && <span className={styles.sep} aria-hidden="true" />}
                                </motion.span>
                              ))}
                            </p>
                            <div className={styles.cases}>
                              <p className={`rotulo ${styles.casesLabel}`}>Aparece nos cases</p>
                              <ul className={styles.caseLinks}>
                                {l.cases.map((id) => {
                                  const c = getCase(id);
                                  return (
                                    <li key={id}>
                                      <button type="button" className={styles.caseLink} onClick={() => openCaseFromAnywhere(id)}>
                                        <span className={styles.caseBall}>{c.number}</span>
                                        <span>{c.short}</span>
                                      </button>
                                    </li>
                                  );
                                })}
                              </ul>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
