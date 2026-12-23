export type SectionId = "guia" | "cases" | "laboratorio" | "stack" | "como-trabalho" | "trajetoria" | "contato";

export type CaseId = "case-01" | "case-02" | "case-03" | "case-04" | "case-05";

export type CaseTab = "visao" | "arquitetura" | "stack";

export type StackLayerId = "gtm" | "automacao" | "ia" | "infra";

export type ScenarioId = "inbound" | "whatsapp" | "mcp";

export type PrincipleId = "copiloto" | "cicd" | "testes" | "seguranca" | "lgpd" | "documentacao";

/** Papel visual do nó no diagrama: muda a cor e o contorno, nunca só a cor (o rótulo diz o papel). */
export type NodeKind = "entrada" | "nucleo" | "saida" | "ia" | "dados";

export interface ArchNode {
  id: string;
  label: string;
  /** Linha de apoio, só no desenho largo. */
  sub?: string;
  /** Coluna no fluxo (eixo principal). Aceita meio passo, ex.: 1.5. */
  col: number;
  /** Faixa paralela ao fluxo. */
  lane: number;
  kind: NodeKind;
  /** O papel do componente, em uma ou duas frases curtas. */
  role: string;
}

export interface ArchEdge {
  from: string;
  to: string;
  /** "controle" desenha tracejado e sem pacote de sinal. */
  type?: "fluxo" | "controle";
}

export interface ImpactStat {
  figure: string;
  /** Leitura completa do número, para leitor de tela. */
  spoken: string;
  label: string;
}

export interface CaseStudy {
  id: CaseId;
  number: string;
  title: string;
  /** Rótulo curto do seletor. */
  short: string;
  tagline: string;
  context: string;
  usesAI: boolean;
  featured?: boolean;
  overview: {
    problem: string;
    solution: string[];
    impact: string[];
    stats?: ImpactStat[];
  };
  architecture: {
    caption: string;
    cols: number;
    lanes: number;
    nodes: ArchNode[];
    edges: ArchEdge[];
  };
  stack: { group: string; items: string[] }[];
}

export interface StackLayer {
  id: StackLayerId;
  name: string;
  description: string;
  items: string[];
  cases: CaseId[];
}

export interface Principle {
  id: PrincipleId;
  title: string;
  text: string;
}

export interface LabStep {
  id: string;
  label: string;
  detail: string;
  log: string;
}

export interface LabScenario {
  id: ScenarioId;
  name: string;
  summary: string;
  steps: LabStep[];
}
