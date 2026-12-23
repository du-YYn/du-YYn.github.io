/**
 * Guia de IA do portfólio: motor local de intenção em português.
 *
 * Roda 100% no navegador, sobre o conteúdo tipado de src/content. Não chama API, não usa chave,
 * não envia o que a pessoa digita para lugar nenhum. O fluxo é:
 *   normalizar (minúsculas, sem acento, sem pontuação) → radical leve (plural) → correção de
 *   digitação contra o vocabulário → pontuar intenções e entidades → decidir → montar a resposta
 *   curta e a lista de ações que a página executa (rolar, abrir case e aba, trocar camada, rodar
 *   cenário, destacar).
 *
 * Ponto de extensão: `guideConfig.externalAdapter` permite, no futuro, consultar um modelo externo
 * antes do motor local. Está DESLIGADO (undefined). Se for ligado e falhar, o motor local responde.
 */
import { cases, caseTabs, getCase } from "../content/cases";
import { principles, scenarios, stackLayers } from "../content/practice";
import { linkedin, sectionNames } from "../content/profile";
import type { CaseId, CaseTab, PrincipleId, ScenarioId, SectionId, StackLayerId } from "../content/types";

/* ───────────────────────── Tipos públicos ───────────────────────── */

export type GuideAction =
  | { type: "goTo"; section: SectionId }
  | { type: "openCase"; caseId: CaseId; tab: CaseTab }
  | { type: "markCases"; caseIds: CaseId[] }
  | { type: "setStackLayer"; layer: StackLayerId }
  | { type: "runScenario"; scenario: ScenarioId }
  | { type: "focusPrinciple"; principle: PrincipleId };

export type GuideIntent =
  | "vazio"
  | "restrito"
  | "simulador"
  | "contato"
  | "guia"
  | "case"
  | "ia-cases"
  | "stack"
  | "principios"
  | "trajetoria"
  | "sobre"
  | "cases"
  | "proximo"
  | "saudacao"
  | "agradecimento"
  | "ajuda"
  | "desconhecido";

export interface GuideSuggestion {
  label: string;
  query: string;
}

export interface GuideReply {
  intent: GuideIntent;
  text: string;
  actions: GuideAction[];
  suggestions: GuideSuggestion[];
  link?: { label: string; href: string };
}

/** O que o guia lembra entre uma pergunta e outra, para entender "e a arquitetura dele?". */
export interface GuideMemory {
  lastCaseId?: CaseId;
  lastIntent?: GuideIntent;
}

/** Adaptador opcional para um modelo externo. Retornar null devolve a vez ao motor local. */
export interface ExternalAdapter {
  id: string;
  ask(question: string, memory: GuideMemory): Promise<GuideReply | null>;
}

export interface GuideConfig {
  /** Desligado por padrão: o guia é local. */
  externalAdapter?: ExternalAdapter;
}

export const guideConfig: GuideConfig = {
  externalAdapter: undefined,
};

/* ───────────────────────── Normalização ───────────────────────── */

export function normalize(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[-_/]/g, " ")
    .replace(/[^a-z0-9.\s]/g, " ")
    .replace(/(\d)\.(\d)/g, "$1$2")
    .replace(/\./g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Radical leve do plural em português: projetos → projeto, automações → automacao, canais → canal. */
export function stem(token: string): string {
  if (token.length <= 3) return token;
  if (token.endsWith("oes") || token.endsWith("aes")) return `${token.slice(0, -3)}ao`;
  if (token.endsWith("ais")) return `${token.slice(0, -3)}al`;
  if (token.endsWith("eis")) return `${token.slice(0, -3)}el`;
  if (token.endsWith("ns")) return `${token.slice(0, -2)}m`;
  if (token.endsWith("res") || token.endsWith("zes")) return token.slice(0, -2);
  if (token.endsWith("s") && !token.endsWith("ss")) return token.slice(0, -1);
  return token;
}

function stemPhrase(phrase: string): string {
  return normalize(phrase).split(" ").map(stem).join(" ");
}

/** Distância de edição com corte: para a busca de erro de digitação. */
function editDistance(a: string, b: string, max: number): number {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    let rowMin = i;
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      const v = Math.min(prev[j]! + 1, cur[j - 1]! + 1, prev[j - 1]! + cost);
      cur.push(v);
      if (v < rowMin) rowMin = v;
    }
    if (rowMin > max) return max + 1;
    prev = cur;
  }
  return prev[b.length]!;
}

/* ───────────────────────── Léxicos ───────────────────────── */

type Lexicon = Record<string, number>;

/** Termo → peso. Frases com várias palavras valem como uma unidade. */
const LEX = {
  saudacao: { oi: 3, ola: 3, opa: 2, "bom dia": 3, "boa tarde": 3, "boa noite": 3, "e ai": 2, eai: 2, hey: 2, hello: 2, salve: 2, "tudo bem": 2 },
  agradecimento: { obrigado: 3, obrigada: 3, valeu: 3, brigado: 3, "muito obrigado": 3, perfeito: 1, show: 1 },
  ajuda: {
    ajuda: 3, help: 3, "o que voce sabe": 3, "o que posso perguntar": 4, "o que da pra perguntar": 4, "como te uso": 3,
    "como usar": 2, comando: 2, opcao: 1, "por onde comeco": 3, "o que tem aqui": 3, "o que voce consegue": 3,
  },
  guia: {
    api: 1, chave: 2, "api key": 3, backend: 1, "como voce funciona": 4, "voce e uma ia": 4, "voce e ia": 4, "e uma ia": 2,
    "ia de verdade": 3, chatgpt: 3, gpt: 2, openai: 3, "modelo de linguagem": 2, local: 2, offline: 2, grava: 3, coleta: 3,
    coletar: 3, "o que eu digito": 4, digito: 2, "usa api": 3, "precisa de api": 3, cookie: 3, rastreia: 3, rastreamento: 3, "meus dado": 3, "envia o que": 3, "como esse guia": 4, "esse guia": 3,
    "este guia": 3, "o guia": 2, robo: 2, bot: 2, chatbot: 3,
  },
  restrito: {
    salario: 4, "quanto ganha": 4, ganha: 3, cliente: 2, "qual o cliente": 4, remuneracao: 4, faturamento: 4, receita: 3, "quanto fatura": 4, "quantos lead": 4,
    "quantos cliente": 4, "numero de lead": 4, mql: 4, "nome do cliente": 4, "nomes do cliente": 4, "qual cliente": 4,
    "quem e o cliente": 4, "quais cliente": 3, colega: 3, chefe: 3, gestor: 2, senha: 4, credencial: 4, ip: 3,
    "dominio interno": 4, incidente: 4, "dado interno": 4, "numeros da payfy": 4, "numeros interno": 4,
  },
  contato: {
    contato: 3, contatar: 3, "entrar em contato": 4, "falar com": 3, conversar: 3, chamar: 2, "me chama": 3, mensagem: 1,
    linkedin: 4, email: 3, "e mail": 3, telefone: 3, "numero dele": 3, "whatsapp dele": 4, "zap dele": 4, contratar: 3,
    proposta: 2, vaga: 2, entrevista: 2, recrutador: 2, recrutar: 2, "falar com ele": 4,
  },
  simulador: {
    simular: 4, simula: 4, simulacao: 4, simulador: 4, laboratorio: 4, lab: 3, demo: 3, demonstracao: 3, rodar: 2, roda: 2,
    rode: 2, executar: 2, executa: 2, execute: 2, disparar: 2, dispara: 2, "ver funcionando": 3, "na pratica": 2,
    "fluxo gtm": 2, cenario: 2, "rodar fluxo": 4, "executar fluxo": 4, "testar o fluxo": 4, "teste o fluxo": 4,
  },
  stack: {
    stack: 4, stak: 4, tecnologia: 3, ferramenta: 3, linguagem: 3, framework: 3, tech: 2, "com o que": 2, "usa o que": 3,
    "que usa": 1, "programa em": 3, domina: 2, "sabe usar": 2, conhece: 1, "feito com": 2, "construido com": 2, camada: 2,
  },
  principios: {
    "como trabalha": 4, "como voce trabalha": 4, "como ele trabalha": 4, metodo: 3, metodologia: 3, processo: 2,
    "forma de trabalhar": 4, "jeito de trabalhar": 4, "boas pratica": 3, principio: 3, rigor: 2, qualidade: 2,
  },
  trajetoria: {
    trajetoria: 4, carreira: 3, experiencia: 2, historia: 2, formacao: 4, faculdade: 4, universidade: 4, curso: 3,
    graduacao: 4, estuda: 3, estudando: 3, "ciencia da computacao": 4, "cruzeiro do sul": 4, premio: 4, premiado: 4,
    premiacao: 4, ganhou: 2, desafio: 3, "modo ia": 4, reconhecimento: 4, certificacao: 4, certificado: 4,
    anthropic: 3, "rd station": 4, make: 2, "ai fluency": 4, "claude 101": 4, cowork: 3,
  },
  sobre: {
    "quem e": 3, "quem e voce": 3, "quem e ele": 4, giovane: 3, duyn: 3, "sobre ele": 3, "sobre voce": 2, apresenta: 2,
    apresentacao: 2, perfil: 2, bio: 2, cargo: 4, funcao: 2, "onde trabalha": 4, "trabalha onde": 4, empresa: 1,
    atualmente: 2, "o que voce faz": 3, "o que ele faz": 4, "o que faz": 2,
  },
  cases: {
    case: 3, caso: 2, projeto: 3, portfolio: 2, trabalho: 1, "o que ja fez": 4, "o que voce fez": 4, "o que ele fez": 4,
    "o que construiu": 4, exemplo: 2, entrega: 1,
  },
  proximo: { proximo: 3, "outro case": 4, "outro projeto": 4, seguinte: 3, "mais um": 2 },
  ia: {
    ia: 3, "inteligencia artificial": 4, ai: 2, llm: 3, gpt: 2, agente: 2, "machine learning": 3, ml: 1, claude: 2,
  },
  devIa: {
    "ia no desenvolvimento": 4, "programa com ia": 4, "codigo com ia": 4, "ia para programar": 4, "ia no trabalho": 3,
    "usa ia no": 3, "como usa ia": 3, copiloto: 4, "revisao humana": 4, "claude code": 4, "ia para codar": 4,
  },
  pronome: { dele: 2, dela: 2, desse: 2, deste: 2, nesse: 2, neste: 2, disso: 2, "e a": 1, "e o": 1, esse: 1, este: 1 },
} satisfies Record<string, Lexicon>;

const CASE_LEX: Record<CaseId, Lexicon> = {
  "case-01": {
    crm: 4, "crm interno": 5, "erp interno": 5, payfy: 3, mcp: 4, "servidor mcp": 5, hubspot: 4, "lead scoring": 2,
    pipeline: 1, closer: 3, outbound: 2, rbac: 2, mfa: 2, rls: 2, twilio: 3, ligacao: 3, sla: 3, pr: 2, "pull request": 2,
    erp: 1, whatsapp: 2, waha: 4, evolution: 4,
  },
  "case-02": {
    motor: 4, "motor de automacao": 5, automacao: 3, "automacao gtm": 5, n8n: 2, fluxo: 1, whatsapp: 1, ads: 2,
    conversao: 2, captura: 3, qualificacao: 2, webhook: 2,
  },
  "case-03": {
    erp: 3, "erp sob medida": 5, "sob medida": 4, estoque: 5, financeiro: 5, gestao: 3, "gestao comercial": 5, drizzle: 5,
    "contas a pagar": 4, inventario: 4,
  },
  "case-04": {
    app: 4, aplicativo: 4, mobile: 4, celular: 3, android: 4, "google play": 5, "play store": 5, expo: 4,
    "react native": 4, oferta: 5, afiliado: 5, cupom: 4, promocao: 4, celery: 4,
  },
  "case-05": {
    video: 5, youtube: 5, conteudo: 3, whisper: 4, ffmpeg: 5, narracao: 4, roteiro: 4, "visao computacional": 3,
    canal: 2, "pipeline de video": 5, "pipeline autonomo": 5, edicao: 3, publicacao: 2,
  },
};

const TAB_LEX: Record<CaseTab, Lexicon> = {
  arquitetura: {
    arquitetura: 5, diagrama: 5, "como funciona": 4, funciona: 2, fluxo: 2, componente: 3, desenho: 3, estrutura: 2,
    "por dentro": 4, integra: 2, "como foi feito": 4, "como e feito": 4, arquitetado: 4,
  },
  stack: {
    stack: 5, tecnologia: 4, ferramenta: 3, linguagem: 3, "feito com": 4, "construido com": 4, "usa o que": 3,
    "quais tecnologia": 5, framework: 3,
  },
  visao: {
    resumo: 4, "visao geral": 5, problema: 4, solucao: 4, impacto: 5, resultado: 5, metrica: 4, numero: 3, "o que e": 2,
    "conta mais": 3, detalhe: 2, "me mostra": 1, mostra: 1, abre: 1,
  },
};

const LAYER_LEX: Record<StackLayerId, Lexicon> = {
  gtm: {
    gtm: 3, "go to market": 4, revops: 4, "rev ops": 4, crm: 2, hubspot: 3, pipeline: 2, "lead scoring": 3, venda: 2,
    comercial: 2, ads: 2, "google ads": 3, "meta ads": 3, twilio: 3,
  },
  automacao: {
    automacao: 4, automatizar: 4, automatizacao: 4, n8n: 4, webhook: 3, integracao: 3, api: 2, whatsapp: 2, waha: 3,
    evolution: 3,
  },
  ia: {
    ia: 4, "inteligencia artificial": 4, mcp: 4, llm: 4, claude: 3, agente: 3, whisper: 3, "visao computacional": 3, ai: 2,
  },
  infra: {
    infra: 4, infraestrutura: 4, "full stack": 4, fullstack: 4, backend: 3, frontend: 3, python: 3, django: 3, drf: 3,
    next: 2, nextjs: 3, typescript: 3, "react native": 2, expo: 2, postgres: 3, postgresql: 3, redis: 3, docker: 3,
    "github action": 3, supabase: 3, "banco de dado": 3, deploy: 2, devops: 3,
  },
};

const SCENARIO_LEX: Record<ScenarioId, Lexicon> = {
  inbound: {
    inbound: 4, "lead inbound": 5, formulario: 3, landing: 3, qualificado: 3, qualificacao: 2, "lead scoring": 3,
    score: 3, pontuacao: 3, conversao: 2, anuncio: 2, lead: 1,
  },
  whatsapp: { whatsapp: 4, whats: 4, zap: 4, wpp: 4, atendimento: 3, mensagem: 2, n8n: 3 },
  mcp: { mcp: 5, "operacao assistida": 5, assistida: 3, assistente: 3, agente: 3, "linguagem natural": 4, claude: 2, rbac: 2, rls: 2 },
};

const PRINCIPLE_LEX: Record<PrincipleId, Lexicon> = {
  copiloto: { copiloto: 5, "revisao humana": 5, "claude code": 4, "ia no desenvolvimento": 5, "programa com ia": 5, "como usa ia": 4 },
  cicd: { ci: 3, cd: 2, "ci cd": 5, cicd: 5, "integracao continua": 5, deploy: 3, "github action": 4, "pull request": 3, "entrega continua": 5 },
  testes: { teste: 4, "teste automatizado": 5, testado: 3, testa: 3, cobertura: 4, tdd: 5, bug: 3, qualidade: 2 },
  seguranca: { seguranca: 5, seguro: 3, rbac: 4, mfa: 4, rls: 4, permissao: 3, acesso: 2, autenticacao: 4, login: 2, "2fa": 4 },
  lgpd: { lgpd: 5, privacidade: 4, "dado pessoal": 5, "protecao de dado": 5, gdpr: 4 },
  documentacao: { documentacao: 5, documenta: 4, documentar: 4, rastreabilidade: 5, adr: 4, "registro de decisao": 5, doc: 3 },
};

const ORDINALS: Record<string, number> = { primeiro: 1, segundo: 2, terceiro: 3, quarto: 4, quinto: 5, ultimo: 5 };

/* ───────────────────────── Pontuação ───────────────────────── */

interface Analysis {
  text: string;
  score(lex: Lexicon): number;
}

const stemmedLexCache = new WeakMap<Lexicon, [string, number][]>();

function stemmedEntries(lex: Lexicon): [string, number][] {
  let entries = stemmedLexCache.get(lex);
  if (!entries) {
    entries = Object.entries(lex).map(([term, weight]) => [stemPhrase(term), weight]);
    stemmedLexCache.set(lex, entries);
  }
  return entries;
}

let vocabulary: Set<string> | null = null;

function getVocabulary(): Set<string> {
  if (vocabulary) return vocabulary;
  const all: Lexicon[] = [
    ...Object.values(LEX),
    ...Object.values(CASE_LEX),
    ...Object.values(TAB_LEX),
    ...Object.values(LAYER_LEX),
    ...Object.values(SCENARIO_LEX),
    ...Object.values(PRINCIPLE_LEX),
  ];
  const words = new Set<string>();
  for (const lex of all) for (const [term] of stemmedEntries(lex)) for (const w of term.split(" ")) if (w.length >= 4) words.add(w);
  vocabulary = words;
  return words;
}

/** Corrige erro de digitação contra o vocabulário do guia (ex.: "simulasao" → "simulacao"). */
function correct(token: string): string {
  if (token.length < 5 || /\d/.test(token)) return token;
  const vocab = getVocabulary();
  if (vocab.has(token)) return token;
  const max = token.length >= 9 ? 2 : 1;
  let best = token;
  let bestDist = max + 1;
  for (const word of vocab) {
    if (Math.abs(word.length - token.length) > max) continue;
    const d = editDistance(token, word, max);
    if (d < bestDist) {
      bestDist = d;
      best = word;
    }
  }
  return best;
}

export function analyze(question: string): Analysis {
  const tokens = normalize(question).split(" ").filter(Boolean).map(stem).map(correct);
  const text = ` ${tokens.join(" ")} `;
  return {
    text,
    score(lex) {
      let total = 0;
      for (const [term, weight] of stemmedEntries(lex)) if (text.includes(` ${term} `)) total += weight;
      return total;
    },
  };
}

function best<K extends string>(a: Analysis, table: Record<K, Lexicon>): { id: K | null; score: number } {
  let id: K | null = null;
  let top = 0;
  for (const key of Object.keys(table) as K[]) {
    const s = a.score(table[key]);
    if (s > top) {
      top = s;
      id = key;
    }
  }
  return { id, score: top };
}

function explicitCase(a: Analysis): CaseId | null {
  const m = a.text.match(/ (?:case|caso|projeto) (?:numero )?0?([1-5]) /) ?? a.text.match(/ 0([1-5]) /);
  if (m?.[1]) return `case-0${m[1]}` as CaseId;
  for (const [word, n] of Object.entries(ORDINALS)) {
    if (a.text.includes(` ${word} case `) || a.text.includes(` ${word} projeto `) || a.text.includes(` case ${word} `)) {
      return `case-0${n}` as CaseId;
    }
  }
  return null;
}

/* ───────────────────────── Texto ───────────────────────── */

const listFormat = new Intl.ListFormat("pt-BR", { style: "long", type: "conjunction" });
const list = (items: string[]) => listFormat.format(items);

const CASE_SUMMARY: Record<CaseId, string> = {
  "case-01":
    "É o sistema próprio da operação de GTM da Payfy: pipelines de Inbound, Outbound e Closer, lead scoring de 0 a 100, WhatsApp, Twilio e conversões server-side, com um servidor MCP para a IA operar sobre os mesmos dados.",
  "case-02":
    "Fluxos no n8n que levam o lead da captura à qualificação, abrem o atendimento no WhatsApp e devolvem a conversão para Google Ads e Meta, com etapas de IA no caminho.",
  "case-03": "Uma plataforma sob medida que junta comercial, estoque e financeiro sobre um único PostgreSQL.",
  "case-04":
    "Um app em Expo/React Native publicado na Google Play e uma plataforma web de ofertas e afiliados, com alertas de ofertas por WhatsApp.",
  "case-05":
    "Um pipeline em Python que produz vídeos do roteiro à publicação: LLMs, Whisper, visão computacional, ffmpeg e YouTube Data API, orquestrados no n8n.",
};

const tabLabel = (tab: CaseTab) => caseTabs.find((t) => t.id === tab)?.label ?? "Visão geral";

export function describeAction(action: GuideAction): string {
  switch (action.type) {
    case "goTo":
      return `Rolou até ${sectionNames[action.section]}`;
    case "openCase":
      return `Abriu o case ${getCase(action.caseId).number} em ${tabLabel(action.tab)}`;
    case "markCases":
      return `Marcou os cases ${list(action.caseIds.map((id) => getCase(id).number))}`;
    case "setStackLayer":
      return `Abriu a camada ${stackLayers.find((l) => l.id === action.layer)?.name ?? ""} da stack`;
    case "runScenario":
      return `Executou o cenário ${scenarios.find((s) => s.id === action.scenario)?.name ?? ""}`;
    case "focusPrinciple":
      return `Destacou ${principles.find((p) => p.id === action.principle)?.title ?? ""}`;
  }
}

/** Destino curto de uma ação, para o índice de rotas e o mostrador ("CASE 01 · ARQUITETURA"). */
export function describeDestination(action: GuideAction): string {
  switch (action.type) {
    case "goTo":
      return sectionNames[action.section];
    case "openCase":
      return `Case ${getCase(action.caseId).number} · ${tabLabel(action.tab)}`;
    case "markCases":
      return `Cases ${action.caseIds.map((id) => getCase(id).number).join(", ")}`;
    case "setStackLayer":
      return `Stack · ${stackLayers.find((l) => l.id === action.layer)?.name ?? ""}`;
    case "runScenario":
      return `Laboratório · ${scenarios.find((s) => s.id === action.scenario)?.name ?? ""}`;
    case "focusPrinciple":
      return `Como trabalho · ${principles.find((p) => p.id === action.principle)?.title ?? ""}`;
  }
}

/** Seção da página afetada por uma ação: é para ela que a página rola e a agulha aponta. */
export function sectionOfAction(action: GuideAction): SectionId {
  switch (action.type) {
    case "goTo":
      return action.section;
    case "openCase":
    case "markCases":
      return "cases";
    case "setStackLayer":
      return "stack";
    case "runScenario":
      return "laboratorio";
    case "focusPrinciple":
      return "como-trabalho";
  }
}

/* ───────────────────────── Atalhos ───────────────────────── */

export const quickChips: GuideSuggestion[] = [
  { label: "CRM da Payfy", query: "Como funciona o CRM da Payfy?" },
  { label: "Projetos com IA", query: "Quais projetos usam IA?" },
  { label: "Rodar simulação GTM", query: "Roda uma simulação GTM" },
  { label: "App mobile", query: "Me mostra o app mobile" },
  { label: "Stack de automação", query: "Qual sua stack de automação?" },
  { label: "Contato", query: "Como entrar em contato?" },
];

const S = {
  crm: { label: "Arquitetura do CRM", query: "Mostra a arquitetura do CRM" },
  ia: { label: "Projetos com IA", query: "Quais projetos usam IA?" },
  app: { label: "App mobile", query: "Me mostra o app mobile" },
  stack: { label: "Stack de automação", query: "Qual sua stack de automação?" },
  sim: { label: "Rodar simulação", query: "Roda uma simulação GTM" },
  simWhats: { label: "Simular WhatsApp", query: "Simula o atendimento no WhatsApp" },
  simMcp: { label: "Simular MCP", query: "Roda a operação assistida via MCP" },
  contato: { label: "Contato", query: "Como entrar em contato?" },
  trab: { label: "Como trabalha", query: "Como ele trabalha?" },
  traj: { label: "Formação e prêmio", query: "Qual a formação e o prêmio?" },
  prox: { label: "Próximo case", query: "Próximo case" },
  stackCase: { label: "Stack deste case", query: "E a stack dele?" },
  arqCase: { label: "Arquitetura deste", query: "E a arquitetura dele?" },
} satisfies Record<string, GuideSuggestion>;

/* ───────────────────────── Decisão ───────────────────────── */

function caseReply(caseId: CaseId, tab: CaseTab): GuideReply {
  const c = getCase(caseId);
  let text: string;
  if (tab === "arquitetura") {
    text = `Case ${c.number}, ${c.title}. ${c.architecture.caption} Toque em um nó do diagrama para ver o papel de cada peça.`;
  } else if (tab === "stack") {
    const items = c.stack.flatMap((g) => g.items);
    text = `Case ${c.number}, ${c.title}. Feito com ${list(items)}.`;
  } else {
    text = `Case ${c.number}, ${c.title}. ${CASE_SUMMARY[caseId]}`;
  }
  const suggestions: GuideSuggestion[] = [];
  if (tab !== "arquitetura") suggestions.push(S.arqCase);
  if (tab !== "stack") suggestions.push(S.stackCase);
  suggestions.push(S.prox);
  if (caseId === "case-01") suggestions.push(S.simMcp);
  return { intent: "case", text, actions: [{ type: "openCase", caseId, tab }], suggestions: suggestions.slice(0, 3) };
}

function decide(a: Analysis, memory: GuideMemory): GuideReply {
  const sc = (k: keyof typeof LEX) => a.score(LEX[k]);

  const restrito = sc("restrito");
  if (restrito >= 3) {
    return {
      intent: "restrito",
      text: "Isso fica fora do portfólio: números internos, nomes de clientes e de colegas não são publicados. O que foi medido e liberado está nos cases, como os mais de 1.000 PRs mergeados no CRM.",
      actions: [{ type: "openCase", caseId: "case-01", tab: "visao" }],
      suggestions: [S.crm, S.ia, S.contato],
    };
  }

  const caseHit = best(a, CASE_LEX);
  const explicit = explicitCase(a);
  const tabHit = best(a, TAB_LEX);
  const layerHit = best(a, LAYER_LEX);
  const simulador = sc("simulador");
  const stackScore = sc("stack");
  const iaScore = sc("ia");
  const casesScore = sc("cases");
  const pronome = sc("pronome");

  const scenarioHit = best(a, SCENARIO_LEX);
  const simContext = / (fluxo|gtm|cenario) /.test(a.text) || scenarioHit.score >= 4;
  if (simulador >= 4 || (simulador >= 2 && simContext)) {
    const scenario: ScenarioId = scenarioHit.id ?? (memory.lastCaseId === "case-01" ? "mcp" : "inbound");
    const s = scenarios.find((x) => x.id === scenario)!;
    const others = scenarios.filter((x) => x.id !== scenario);
    return {
      intent: "simulador",
      text: `Rodando "${s.name}" no Laboratório GTM. ${s.summary} Os dados são fictícios.`,
      actions: [{ type: "runScenario", scenario }],
      suggestions: [
        ...others.map((o) => (o.id === "mcp" ? S.simMcp : o.id === "whatsapp" ? S.simWhats : { label: "Simular Inbound", query: "Simula o lead inbound" })),
        S.crm,
      ],
    };
  }

  const contato = sc("contato");
  if (contato >= 3) {
    const askedPrivate = a.score({ email: 1, "e mail": 1, telefone: 1, "numero dele": 1, "whatsapp dele": 1, "zap dele": 1 }) > 0;
    return {
      intent: "contato",
      text: askedPrivate
        ? "Este site não publica e-mail nem telefone. O contato é pelo LinkedIn, onde dá para conversar sobre GTM, automação ou engenharia."
        : "O contato é pelo LinkedIn. Lá dá para conversar sobre GTM, automação ou engenharia aplicada a vendas.",
      actions: [{ type: "goTo", section: "contato" }],
      suggestions: [S.crm, S.trab],
      link: { label: "Abrir o LinkedIn", href: linkedin.href },
    };
  }

  const guia = sc("guia");
  const privacidadeDoGuia = a.text.includes(" privacidade ") && /( guia | site | voce | coleta | dado )/.test(a.text);
  if (guia >= 3 || privacidadeDoGuia) {
    return {
      intent: "guia",
      text: "Sou um guia local: rodo no seu navegador, sobre o conteúdo deste portfólio, sem chave de API, sem servidor e sem enviar o que você digita. Entendo a pergunta por palavras, sinônimos e intenção, e mostro a resposta na própria página.",
      actions: [],
      suggestions: [S.ia, S.sim, S.contato],
    };
  }

  if (explicit) {
    const tab = tabHit.id && tabHit.score >= 2 ? tabHit.id : "visao";
    return caseReply(explicit, tab);
  }

  const devIa = sc("devIa");
  if (devIa >= 3) {
    const p = principles.find((x) => x.id === "copiloto")!;
    return {
      intent: "principios",
      text: `${p.title}: ${p.text}`,
      actions: [{ type: "focusPrinciple", principle: "copiloto" }],
      suggestions: [S.ia, S.trab, S.sim],
    };
  }

  const askedWhich = / (quai|qual|onde|que) /.test(a.text);
  if (iaScore >= 2 && (casesScore >= 2 || askedWhich) && stackScore < 3 && caseHit.score < 4) {
    const ids = cases.filter((c) => c.usesAI).map((c) => c.id);
    return {
      intent: "ia-cases",
      text: "Três cases usam IA: o 01, com o servidor MCP e a análise de ligações; o 02, com etapas de LLM nos fluxos do n8n; e o 05, com LLMs, Whisper e visão computacional no pipeline de vídeo. Marquei os três e abri o 01.",
      actions: [
        { type: "openCase", caseId: "case-01", tab: "visao" },
        { type: "markCases", caseIds: ids },
      ],
      suggestions: [S.simMcp, { label: "Pipeline de vídeo", query: "Mostra o pipeline de vídeo" }, S.stack],
    };
  }

  // "qual sua stack de automação?": a camada vence o case quando a pergunta é sobre stack.
  if (stackScore >= 3 && layerHit.id && !(caseHit.score >= 4 && caseHit.score > layerHit.score)) {
    return layerReply(layerHit.id);
  }

  if (caseHit.id && caseHit.score >= 3) {
    let tab: CaseTab = "visao";
    if (stackScore >= 3) tab = "stack";
    else if (tabHit.id && tabHit.score >= 2) tab = tabHit.id;
    return caseReply(caseHit.id, tab);
  }

  // Pergunta de seguimento: "e a arquitetura dele?", "mostra a stack desse".
  if (memory.lastCaseId && tabHit.id && tabHit.score >= 3 && (pronome > 0 || memory.lastIntent === "case")) {
    return caseReply(memory.lastCaseId, tabHit.id);
  }

  if (sc("proximo") >= 3) {
    const idx = cases.findIndex((c) => c.id === memory.lastCaseId);
    const next = cases[(idx + 1) % cases.length]!;
    return caseReply(next.id, "visao");
  }

  const principleHit = best(a, PRINCIPLE_LEX);
  const principiosScore = sc("principios");
  if (principleHit.id && principleHit.score >= 4) {
    const p = principles.find((x) => x.id === principleHit.id)!;
    return {
      intent: "principios",
      text: `${p.title}: ${p.text}`,
      actions: [{ type: "focusPrinciple", principle: p.id }],
      suggestions: [S.trab, S.crm, S.contato],
    };
  }
  if (stackScore >= 3 || (layerHit.id && layerHit.score >= 4)) {
    return layerReply(layerHit.id ?? "gtm", !layerHit.id);
  }

  if (principiosScore >= 3) {
    return {
      intent: "principios",
      text: "Seis princípios guiam o trabalho: IA como copiloto com revisão humana, CI/CD com GitHub Actions, testes automatizados, segurança por padrão, privacidade e LGPD, e documentação junto do código.",
      actions: [{ type: "goTo", section: "como-trabalho" }],
      suggestions: [S.crm, S.sim, S.traj],
    };
  }

  const traj = sc("trajetoria");
  if (traj >= 3) {
    const topics = {
      certificacoes: a.score({ certificacao: 1, certificado: 1, anthropic: 1, "rd station": 1, make: 1, "ai fluency": 1, cowork: 1, "claude 101": 1 }) > 0,
      premio: a.score({ premio: 1, premiado: 1, premiacao: 1, desafio: 1, "modo ia": 1, ganhou: 1, reconhecimento: 1 }) > 0,
      formacao: a.score({ formacao: 1, faculdade: 1, universidade: 1, curso: 1, graduacao: 1, estuda: 1, estudando: 1, "ciencia da computacao": 1, "cruzeiro do sul": 1 }) > 0,
    };
    const asked = Object.values(topics).filter(Boolean).length;
    let text =
      "Hoje ele é RevOps / GTM Engineer Junior na Payfy, cursa Ciência da Computação na Cruzeiro do Sul Virtual, de 2025 a 2029, e ficou em 1º lugar no Desafio Modo IA da Payfy, na categoria IA Aplicada.";
    if (asked === 1 && topics.certificacoes) {
      text = "Certificações: Anthropic (Claude Cowork, AI Fluency e Claude 101), RD Station e Make.";
    } else if (asked === 1 && topics.premio) {
      text = "Ele ficou em 1º lugar no Desafio Modo IA da Payfy, na categoria IA Aplicada.";
    } else if (asked === 1 && topics.formacao) {
      text = "Ele cursa Ciência da Computação na Cruzeiro do Sul Virtual, de 2025 a 2029, em paralelo ao trabalho na Payfy.";
    }
    return {
      intent: "trajetoria",
      text,
      actions: [{ type: "goTo", section: "trajetoria" }],
      suggestions: [S.trab, S.ia, S.contato],
    };
  }

  if (sc("sobre") >= 3) {
    const toGuide = a.text.includes(" quem e voce ");
    return {
      intent: "sobre",
      text: `${toGuide ? "Sou o guia local deste portfólio. Quem está por trás é Giovane Almeida, o duYn," : "Giovane Almeida, o duYn, é"} RevOps / GTM Engineer Junior na Payfy. Trabalha entre a operação comercial e a engenharia: CRM, integrações, automações e agentes de IA para o time de vendas.`,
      actions: [{ type: "goTo", section: "trajetoria" }],
      suggestions: [S.crm, S.traj, S.contato],
    };
  }

  if (casesScore >= 3 || (caseHit.id && caseHit.score >= 2)) {
    const target = caseHit.id && caseHit.score >= 2 ? caseHit.id : "case-01";
    if (target !== "case-01") return caseReply(target, "visao");
    return {
      intent: "cases",
      text: "São cinco cases anonimizados: CRM/ERP com MCP, automações GTM, ERP sob medida, app de ofertas e pipeline de vídeo com IA. Abri o 01, o destaque.",
      actions: [{ type: "openCase", caseId: "case-01", tab: "visao" }],
      suggestions: [S.ia, S.app, S.prox],
    };
  }

  if (sc("saudacao") >= 2) {
    return {
      intent: "saudacao",
      text: "Oi. Pergunte sobre os cases, a stack ou o jeito de trabalhar, ou peça uma simulação de fluxo GTM. Eu respondo e mostro na página.",
      actions: [],
      suggestions: [S.crm, S.ia, S.sim],
    };
  }

  if (sc("agradecimento") >= 3) {
    return {
      intent: "agradecimento",
      text: "Por nada. Se quiser seguir, dá para abrir outro case ou falar com ele no LinkedIn.",
      actions: [],
      suggestions: [S.prox, S.contato],
    };
  }

  if (sc("ajuda") >= 2) {
    return {
      intent: "ajuda",
      text: "Posso abrir um case na aba certa, trocar a camada da stack, rodar um cenário do Laboratório GTM ou levar você ao contato. Experimente uma das rotas:",
      actions: [],
      suggestions: [S.crm, S.sim, S.stack],
    };
  }

  if (iaScore >= 2) return layerReply("ia");
  if (caseHit.id && caseHit.score >= 1) return caseReply(caseHit.id, "visao");
  if (layerHit.id && layerHit.score >= 2) return layerReply(layerHit.id);

  return {
    intent: "desconhecido",
    text: "Não achei isso no portfólio. Tente perguntar sobre um case, a stack, o jeito de trabalhar ou o contato.",
    actions: [],
    suggestions: [S.ia, S.app, S.sim],
  };
}

function layerReply(layer: StackLayerId, generic = false): GuideReply {
  const l = stackLayers.find((x) => x.id === layer)!;
  const nums = l.cases.map((id) => getCase(id).number);
  const text = generic
    ? `A stack se divide em quatro camadas: GTM / RevOps, Automação, IA / MCP e Full-stack / Infra. Abri a primeira: ${list(l.items)}.`
    : `Na camada ${l.name}: ${list(l.items)}. Aparece nos cases ${list(nums)}.`;
  const next = stackLayers[(stackLayers.findIndex((x) => x.id === layer) + 1) % stackLayers.length]!;
  return {
    intent: "stack",
    text,
    actions: [{ type: "setStackLayer", layer }],
    suggestions: [
      { label: `Camada ${next.name}`, query: `Mostra a stack de ${next.name}` },
      layer === "automacao" ? S.simWhats : S.sim,
      S.ia,
    ],
  };
}

/** Motor local. Puro: a mesma pergunta e a mesma memória dão a mesma resposta. */
export function interpret(question: string, memory: GuideMemory = {}): { reply: GuideReply; memory: GuideMemory } {
  const trimmed = question.trim().slice(0, 280);
  if (!trimmed) {
    return {
      reply: { intent: "vazio", text: "Escreva uma pergunta ou escolha uma rota pronta.", actions: [], suggestions: quickChips.slice(0, 3) },
      memory,
    };
  }
  const reply = decide(analyze(trimmed), memory);
  const opened = reply.actions.find((x) => x.type === "openCase");
  return {
    reply,
    memory: {
      lastCaseId: opened && opened.type === "openCase" ? opened.caseId : memory.lastCaseId,
      lastIntent: reply.intent,
    },
  };
}

/** Porta de entrada da interface: tenta o adaptador externo (desligado) e cai no motor local. */
export async function askGuide(question: string, memory: GuideMemory = {}): Promise<{ reply: GuideReply; memory: GuideMemory }> {
  const adapter = guideConfig.externalAdapter;
  if (adapter) {
    try {
      const reply = await adapter.ask(question, memory);
      if (reply) return { reply, memory: { ...memory, lastIntent: reply.intent } };
    } catch {
      // Falha do modelo externo nunca deixa a pessoa sem resposta: segue no motor local.
    }
  }
  return interpret(question, memory);
}

export interface GuideRoute extends GuideSuggestion {
  /** Destino calculado pelo próprio motor, para o índice de rotas. */
  destination: string;
  section: SectionId;
}

/** Índice de rotas do topo: cada atalho com o destino que o motor dá a ele (sem texto duplicado à mão). */
export function routeIndex(): GuideRoute[] {
  return quickChips.map((chip) => {
    const main = interpret(chip.query).reply.actions[0];
    return {
      ...chip,
      destination: main ? describeDestination(main) : sectionNames.guia,
      section: main ? sectionOfAction(main) : "guia",
    };
  });
}
