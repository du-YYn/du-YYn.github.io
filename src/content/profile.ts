import type { SectionId } from "./types";

export const site = {
  url: "https://du-yyn.github.io",
  name: "Giovane Almeida",
  alias: "duYn",
  role: "RevOps / GTM Engineer Junior na Payfy",
  title: "Giovane Almeida (duYn) · GTM Engineering, RevOps e IA aplicada",
  description:
    "Engenharia de software, automação e IA aplicadas a Go-To-Market: CRM próprio, fluxos no n8n, WhatsApp, conversões de anúncios e agentes de IA operando sobre os dados.",
  /** Mesmo valor de --porcelana em globals.css, para a barra do navegador no celular. */
  themeColor: "#EEF2FA",
} as const;

/** O único contato externo do site. */
export const linkedin = {
  label: "LinkedIn",
  href: "https://www.linkedin.com/in/giovane-duyn/",
} as const;

export const navigation: { label: string; section: SectionId }[] = [
  { label: "Guia IA", section: "guia" },
  { label: "Cases", section: "cases" },
  { label: "Laboratório", section: "laboratorio" },
  { label: "Stack", section: "stack" },
  { label: "Trajetória", section: "trajetoria" },
];

export const sectionNames: Record<SectionId, string> = {
  guia: "Guia IA",
  cases: "Cases",
  laboratorio: "Laboratório GTM",
  stack: "Stack",
  "como-trabalho": "Como trabalho",
  trajetoria: "Trajetória",
  contato: "Contato",
};

/** Número de prancha de cada seção: a página é um jogo de pranchas técnicas, PR 00 a PR 06. */
export const sheetNumbers: Record<SectionId, string> = {
  guia: "00",
  cases: "01",
  laboratorio: "02",
  stack: "03",
  "como-trabalho": "04",
  trajetoria: "05",
  contato: "06",
};

export const sectionOrder: SectionId[] = ["guia", "cases", "laboratorio", "stack", "como-trabalho", "trajetoria", "contato"];

export const hero = {
  /** Linhas da manchete: cada uma sobe por trás de uma máscara na entrada. A última leva o itálico. */
  headline: ["Engenharia de software,", "automação e IA aplicadas"],
  headlineEnd: { lead: "a", italic: "Go-To-Market." },
  support:
    "Construo o CRM, as integrações e os fluxos que o time comercial usa todo dia, com agentes de IA operando sobre os mesmos dados.",
  stamp: [
    { label: "Cargo", value: "RevOps / GTM Engineer Junior" },
    { label: "Empresa", value: "Payfy" },
    { label: "Foco", value: "GTM, automação e IA" },
  ],
  guideLabel: "Guia de IA",
  guideHint: "Pergunte em português. A resposta aparece aqui e a página vai até o lugar certo.",
  placeholder: "Ex.: como funciona o CRM da Payfy?",
  privacy: "Roda no seu navegador, sobre o conteúdo deste site. Sem chave de API, sem servidor: o que você digita não sai daqui.",
  routesLabel: "Rotas prontas",
  skip: "Ir direto aos cases",
};

export const trajectory = {
  heading: "Engenharia de software levada para o GTM.",
  text: [
    "Trabalho entre a operação comercial e a engenharia. Na Payfy, construo e mantenho o sistema que o time de vendas usa no dia a dia.",
    "Levo para o GTM o que a engenharia faz bem: testes, revisão de código, integração contínua e segurança desde o primeiro commit. O curso de Ciência da Computação corre junto, e o que aprendo nele volta para o código.",
  ],
  award: { title: "1º lugar no Desafio Modo IA da Payfy", detail: "Categoria IA Aplicada" },
  education: { title: "Ciência da Computação", detail: "Cruzeiro do Sul Virtual, 2025 a 2029" },
  certifications: [
    { issuer: "Anthropic", items: ["Claude Cowork", "AI Fluency", "Claude 101"] },
    { issuer: "RD Station", items: ["Certificações RD Station"] },
    { issuer: "Make", items: ["Certificações Make"] },
  ],
};

export const contact = {
  heading: "Vamos conversar?",
  text: "Sobre GTM, automação ou engenharia aplicada a vendas, o caminho mais curto é o LinkedIn.",
  action: "Chamar no LinkedIn",
  copyright: "© 2026 Giovane Almeida (duYn)",
  note: "Site estático, sem rastreamento. O guia de IA roda no seu navegador.",
};
