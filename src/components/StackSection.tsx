"use client";

import { motion } from "motion/react";
import type { CSSProperties } from "react";
import { getCase } from "@/content/cases";
import { stackLayers } from "@/content/practice";
import type { StackLayerId } from "@/content/types";
import { EASE_OUT, REVEAL } from "@/lib/motion";
import { usePortfolioController } from "./PortfolioController";
import { GuideNoteSlot } from "./guide/GuideNote";
import { SectionHead } from "./ui/SectionHead";
import { TargetMarks } from "./ui/Marks";
import styles from "./StackSection.module.css";

const layerDomId = (id: StackLayerId) => `camada-${id}`;

/**
 * Stack como corte em camadas: um estrato aberto por vez, com hachura de corte.
 * Acordeão sem animar height: a linha da grade vai de 0fr a 1fr em CSS. O estrato fechado continua no HTML,
 * mas fica `inert` (fora do Tab e do leitor de tela), como se não existisse.
 */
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
                  {...REVEAL}
                  initial={{ opacity: 0, y: -14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "0px 0px -8% 0px" }}
                  transition={{ duration: 0.36, delay: i * 0.05, ease: EASE_OUT }}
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
                        {/* Mais vira menos: o traço vertical recolhe (scaleY), sem trocar o desenho. */}
                        <svg width="14" height="14" viewBox="0 0 14 14">
                          <path d="M2 7h10" stroke="currentColor" strokeWidth="1.6" />
                          <path d="M7 2v10" stroke="currentColor" strokeWidth="1.6" className={styles.toggleBar} />
                        </svg>
                      </span>
                    </button>
                  </h3>
                  <div
                    id={`${layerDomId(l.id)}-conteudo`}
                    role="region"
                    aria-labelledby={layerDomId(l.id)}
                    className={styles.body}
                    inert={!open}
                  >
                    <div className={styles.bodyClip}>
                      <div className={styles.bodyInner}>
                        <span className={styles.hatch} aria-hidden="true" />
                        <div className={styles.content}>
                          <p className={styles.descriptionMobile}>{l.description}</p>
                          <p className={styles.items}>
                            {l.items.map((item, j) => (
                              <span key={item} className={styles.item} style={{ "--j": j } as CSSProperties}>
                                {item}
                                {j < l.items.length - 1 && <span className={styles.sep} aria-hidden="true" />}
                              </span>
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
                    </div>
                  </div>
                </motion.li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
