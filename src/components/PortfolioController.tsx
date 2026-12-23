"use client";

import { createContext, useCallback, useContext, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import { askGuide, describeAction, describeDestination, sectionOfAction } from "@/lib/aiGuide";
import type { GuideAction, GuideMemory, GuideSuggestion } from "@/lib/aiGuide";
import type { CaseId, CaseTab, PrincipleId, ScenarioId, SectionId, StackLayerId } from "@/content/types";

/** Blocos que o guia abre: recebem as marcas de corte e a nota do guia. */
export type NoteTarget = "case-panel" | "lab-panel" | "stack-panel" | Exclude<SectionId, "cases" | "laboratorio" | "stack">;
export type PulseTarget = NoteTarget | `principio-${PrincipleId}`;

export interface GuideReading {
  text: string;
  /** O que foi feito na página, na ordem. */
  trail: string[];
  destination?: string;
  suggestions: GuideSuggestion[];
  link?: { label: string; href: string };
}

export interface Consultation {
  n: number;
  question: string;
  status: "lendo" | "pronta";
  reading?: GuideReading;
}

export interface GuideNote {
  key: number;
  n: number;
  target: NoteTarget;
  text: string;
  trail: string[];
  link?: { label: string; href: string };
}

interface ControllerState {
  activeCase: CaseId;
  caseTab: CaseTab;
  markedCases: CaseId[];
  stackLayer: StackLayerId;
  scenario: ScenarioId;
  runRequest: { scenario: ScenarioId; token: number } | null;
  focusedPrinciple: PrincipleId | null;
  pulse: { target: PulseTarget; key: number } | null;
  consultation: Consultation | null;
  note: GuideNote | null;
  /** Seção para onde a agulha do mostrador aponta (a última rota) e a prévia ao passar numa rota. */
  dial: { section: SectionId; preview: SectionId | null };
}

interface ControllerApi extends ControllerState {
  selectCase(id: CaseId): void;
  selectCaseTab(tab: CaseTab): void;
  selectStackLayer(id: StackLayerId): void;
  selectScenario(id: ScenarioId): void;
  openCaseFromAnywhere(id: CaseId, tab?: CaseTab): void;
  ask(question: string): Promise<void>;
  previewRoute(section: SectionId | null): void;
  dismissNote(): void;
  /** Volta ao instrumento do topo e põe o foco no campo de pergunta. */
  backToGuide(): void;
  goToSection(section: SectionId): void;
  registerGuideInput(el: HTMLInputElement | null): void;
}

export const PortfolioControllerContext = createContext<ControllerApi | null>(null);

export function usePortfolioController(): ControllerApi {
  const ctx = useContext(PortfolioControllerContext);
  if (!ctx) throw new Error("usePortfolioController precisa estar dentro de PortfolioControllerProvider");
  return ctx;
}

function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** Distância certa do topo para um alvo ancorado: a altura real do cabeçalho mais a folga do scroll-margin. */
function anchorOffset(): number {
  const h = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--header-h"));
  return (Number.isFinite(h) ? h : 64) + 16;
}

/**
 * Rola até o alvo e confere quando a página assenta: a resposta do guia cresce no topo enquanto a página
 * rola, e o destino pode andar alguns pixels. Se andou, corrige (duas conferências, no máximo).
 */
function scrollToId(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  const behavior: ScrollBehavior = prefersReducedMotion() ? "auto" : "smooth";
  el.scrollIntoView({ behavior, block: "start" });
  const check = (left: number) => {
    window.setTimeout(() => {
      const off = el.getBoundingClientRect().top - anchorOffset();
      const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
      if (Math.abs(off) > 4 && !atBottom) el.scrollIntoView({ behavior, block: "start" });
      if (left > 1) check(left - 1);
    }, behavior === "smooth" ? 750 : 120);
  };
  check(2);
}

/** Bloco que a ação abre: é para lá que a página rola e onde a nota aparece. */
function noteTargetOf(action: GuideAction): NoteTarget {
  const section = sectionOfAction(action);
  if (section === "cases") return "case-panel";
  if (section === "laboratorio") return "lab-panel";
  if (section === "stack") return "stack-panel";
  return section;
}

function pulseOf(action: GuideAction): PulseTarget {
  return action.type === "focusPrinciple" ? `principio-${action.principle}` : noteTargetOf(action);
}

export function PortfolioControllerProvider({ children }: { children: ReactNode }) {
  const [activeCase, setActiveCase] = useState<CaseId>("case-01");
  const [caseTab, setCaseTab] = useState<CaseTab>("visao");
  const [markedCases, setMarkedCases] = useState<CaseId[]>([]);
  const [stackLayer, setStackLayer] = useState<StackLayerId>("gtm");
  const [scenario, setScenario] = useState<ScenarioId>("inbound");
  const [runRequest, setRunRequest] = useState<ControllerState["runRequest"]>(null);
  const [focusedPrinciple, setFocusedPrinciple] = useState<PrincipleId | null>(null);
  const [pulse, setPulse] = useState<ControllerState["pulse"]>(null);
  const [consultation, setConsultation] = useState<Consultation | null>(null);
  const [note, setNote] = useState<GuideNote | null>(null);
  const [dial, setDial] = useState<ControllerState["dial"]>({ section: "guia", preview: null });

  const memory = useRef<GuideMemory>({});
  const count = useRef(0);
  const tokens = useRef(0);
  const guideInput = useRef<HTMLInputElement | null>(null);

  const later = useCallback((fn: () => void, ms: number) => window.setTimeout(fn, ms), []);

  const firePulse = useCallback(
    (target: PulseTarget, delay: number) => {
      later(() => {
        tokens.current += 1;
        const key = tokens.current;
        setPulse({ target, key });
        later(() => setPulse((p) => (p && p.key === key ? null : p)), 2600);
      }, delay);
    },
    [later],
  );

  const execute = useCallback(
    (actions: GuideAction[], reading?: { n: number; text: string; trail: string[]; link?: GuideNote["link"] }) => {
      const main = actions[0];
      if (!main) return;
      for (const action of actions) {
        switch (action.type) {
          case "openCase":
            setActiveCase(action.caseId);
            setCaseTab(action.tab);
            break;
          case "markCases":
            setMarkedCases(action.caseIds);
            break;
          case "setStackLayer":
            setStackLayer(action.layer);
            break;
          case "runScenario":
            tokens.current += 1;
            setScenario(action.scenario);
            setRunRequest({ scenario: action.scenario, token: tokens.current });
            break;
          case "focusPrinciple":
            setFocusedPrinciple(action.principle);
            break;
          case "goTo":
            break;
        }
      }
      if (!actions.some((a) => a.type === "markCases")) setMarkedCases([]);

      const target = noteTargetOf(main);
      setDial({ section: sectionOfAction(main), preview: null });
      if (reading) {
        tokens.current += 1;
        setNote({ key: tokens.current, n: reading.n, target, text: reading.text, trail: reading.trail, link: reading.link });
      }
      // Com o mostrador à vista, a agulha gira primeiro e a página anda depois.
      const reduce = prefersReducedMotion();
      const dialVisible = window.matchMedia("(min-width: 1024px)").matches;
      const wait = reduce ? 40 : dialVisible ? 420 : 90;
      later(() => scrollToId(target), wait);
      firePulse(pulseOf(main), wait + (reduce ? 60 : 520));
    },
    [firePulse, later],
  );

  const ask = useCallback(
    async (question: string) => {
      const q = question.trim().slice(0, 280);
      if (!q) {
        guideInput.current?.focus();
        return;
      }
      count.current += 1;
      const n = count.current;
      setNote(null);
      setConsultation({ n, question: q, status: "lendo" });
      const started = performance.now();
      const { reply, memory: nextMemory } = await askGuide(q, memory.current);
      memory.current = nextMemory;
      // "Lendo a pergunta": curto, sem segurar a pessoa (no máximo 0,4 s).
      const wait = Math.max(0, (prefersReducedMotion() ? 100 : 360) - (performance.now() - started));
      later(() => {
        const trail = reply.actions.map(describeAction);
        const main = reply.actions[0];
        const reading: GuideReading = {
          text: reply.text,
          trail,
          destination: main ? describeDestination(main) : undefined,
          suggestions: reply.suggestions,
          link: reply.link,
        };
        setConsultation({ n, question: q, status: "pronta", reading });
        if (reply.actions.length > 0) {
          // No celular, o teclado fecha para a pessoa ver a página andar até o destino.
          if (document.activeElement === guideInput.current) guideInput.current?.blur();
          execute(reply.actions, { n, text: reply.text, trail, link: reply.link });
        }
      }, wait);
    },
    [execute, later],
  );

  const clearNote = useCallback(() => setNote(null), []);

  const selectCase = useCallback(
    (id: CaseId) => {
      setActiveCase(id);
      setCaseTab("visao");
      clearNote();
    },
    [clearNote],
  );

  const selectCaseTab = useCallback(
    (tab: CaseTab) => {
      setCaseTab(tab);
      clearNote();
    },
    [clearNote],
  );

  const selectStackLayer = useCallback(
    (id: StackLayerId) => {
      setStackLayer(id);
      clearNote();
    },
    [clearNote],
  );

  const selectScenario = useCallback(
    (id: ScenarioId) => {
      setScenario(id);
      clearNote();
    },
    [clearNote],
  );

  const openCaseFromAnywhere = useCallback(
    (id: CaseId, tab: CaseTab = "visao") => {
      setNote(null);
      execute([{ type: "openCase", caseId: id, tab }]);
    },
    [execute],
  );

  const previewRoute = useCallback((section: SectionId | null) => setDial((d) => ({ ...d, preview: section })), []);

  const backToGuide = useCallback(() => {
    scrollToId("guia");
    later(() => guideInput.current?.focus({ preventScroll: true }), prefersReducedMotion() ? 0 : 450);
  }, [later]);

  const goToSection = useCallback((section: SectionId) => {
    if (section === "guia") {
      backToGuide();
      return;
    }
    scrollToId(section);
  }, [backToGuide]);

  const registerGuideInput = useCallback((el: HTMLInputElement | null) => {
    guideInput.current = el;
  }, []);

  const value = useMemo<ControllerApi>(
    () => ({
      activeCase,
      caseTab,
      markedCases,
      stackLayer,
      scenario,
      runRequest,
      focusedPrinciple,
      pulse,
      consultation,
      note,
      dial,
      selectCase,
      selectCaseTab,
      selectStackLayer,
      selectScenario,
      openCaseFromAnywhere,
      ask,
      previewRoute,
      dismissNote: clearNote,
      backToGuide,
      goToSection,
      registerGuideInput,
    }),
    [
      activeCase,
      caseTab,
      markedCases,
      stackLayer,
      scenario,
      runRequest,
      focusedPrinciple,
      pulse,
      consultation,
      note,
      dial,
      selectCase,
      selectCaseTab,
      selectStackLayer,
      selectScenario,
      openCaseFromAnywhere,
      ask,
      previewRoute,
      clearNote,
      backToGuide,
      goToSection,
      registerGuideInput,
    ],
  );

  return <PortfolioControllerContext.Provider value={value}>{children}</PortfolioControllerContext.Provider>;
}
