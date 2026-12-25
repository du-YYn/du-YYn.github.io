import { hero, linkedin, site } from "@/content/profile";
import { entra } from "@/lib/motion";
import { GuideInstrument } from "./guide/GuideInstrument";
import { RouteDial } from "./guide/RouteDial";
import { CropMarks } from "./ui/Marks";
import styles from "./Hero.module.css";

/** Mask up da manchete: cada linha sobe 60 ms depois da anterior. */
const LINE_DELAY = (i: number) => 140 + i * 60;

/**
 * Primeira dobra. A entrada é CSS puro (classe `.entra`): começa no primeiro paint, sem esperar o JavaScript,
 * e com movimento reduzido tudo aparece já no lugar.
 */
export function Hero() {
  return (
    <section id="guia" className={styles.hero} aria-labelledby="guia-titulo">
      <div className="wrap">
        <div className={`papel ${styles.sheet}`}>
          <CropMarks />

          <div className={`entra ${styles.meta}`} style={entra(60, 360)}>
            <span className="mono">PR 00 · Folha de consulta</span>
            <span className="mono">Rev. 3 · 2026</span>
          </div>

          <header className={styles.mast}>
            <p className={`entra ${styles.name}`} data-entra="lado" style={entra(100, 460)}>
              <span className={styles.nameText}>{site.name}</span>
              <span className={`mono ${styles.alias}`}>{site.alias}</span>
            </p>
          </header>

          <h1 id="guia-titulo" className={styles.headline}>
            {hero.headline.map((line, i) => (
              <span key={line} className={styles.line}>
                <span className={`entra ${styles.lineInner}`} data-entra="mascara" style={entra(LINE_DELAY(i), 620)}>
                  {line}
                </span>
              </span>
            ))}
            <span className={styles.line}>
              <span className={`entra ${styles.lineInner}`} data-entra="mascara" style={entra(LINE_DELAY(hero.headline.length), 620)}>
                {hero.headlineEnd.lead} <em>{hero.headlineEnd.italic}</em>
              </span>
            </span>
          </h1>

          <div className={styles.console}>
            <GuideInstrument />
            <div className={styles.dialCol}>
              <RouteDial />
            </div>
          </div>

          <div className={`entra ${styles.aside}`} data-entra="sobe" style={entra(360, 460)}>
            <p className={styles.support}>{hero.support}</p>
            <dl className={styles.stamp} aria-label="Identificação">
              {hero.stamp.map((row) => (
                <div key={row.label} className={styles.stampRow}>
                  <dt className="rotulo">{row.label}</dt>
                  <dd>{row.value}</dd>
                </div>
              ))}
              <div className={styles.stampRow}>
                <dt className="rotulo">Contato</dt>
                <dd>
                  <a href={linkedin.href} target="_blank" rel="noopener noreferrer" className={`toque ${styles.stampLink}`}>
                    LinkedIn
                    <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true">
                      <path d="M4.5 11.5l7-7M5.5 4.5h6v6" fill="none" stroke="currentColor" strokeWidth="1.6" />
                    </svg>
                    <span className="sr-only">(abre em nova aba)</span>
                  </a>
                </dd>
              </div>
            </dl>
          </div>
          <a href="#cases" className={`rotulo ${styles.skip}`}>
            {hero.skip}
            <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true">
              <path d="M8 3v10M3.5 8.5L8 13l4.5-4.5" fill="none" stroke="currentColor" strokeWidth="1.6" />
            </svg>
          </a>
        </div>
      </div>
    </section>
  );
}
