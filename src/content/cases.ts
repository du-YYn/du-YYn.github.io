import type { CaseStudy } from "./types";

export const casesSection = {
  heading: "Cinco projetos, um aberto por vez.",
  intro: "Projetos anonimizados. Número de impacto só onde foi medido.",
};

export const cases: CaseStudy[] = [
  {
    id: "case-01",
    number: "01",
    title: "CRM/ERP interno de GTM e servidor MCP",
    short: "CRM/ERP e MCP",
    tagline: "O sistema próprio da operação de GTM da Payfy, com IA operando sobre os mesmos dados.",
    context: "Payfy · RevOps / GTM Engineer",
    usesAI: true,
    featured: true,
    overview: {
      problem:
        "Pipelines, qualificação, canais de atendimento e retorno de conversão precisavam viver sob as mesmas regras de dados e de acesso, sem o limite de um CRM de mercado.",
      solution: [
        "Pipelines de Inbound, Outbound e Closer, com lead scoring de 0 a 100.",
        "RBAC, MFA e RLS no banco, com dados pessoais tratados conforme a LGPD.",
        "WhatsApp (Meta Oficial, WAHA, Evolution) e ligações pela Twilio com análise por IA.",
        "Conversões server-side para Google Ads e Meta, e workflows n8n.",
        "Servidor MCP próprio: a IA consulta e opera o CRM com as mesmas permissões.",
      ],
      impact: [
        "Migração do HubSpot para um sistema próprio, com as regras do time no código.",
        "Operação assistida por IA sobre os dados do CRM, via MCP.",
      ],
      stats: [
        { figure: "1.000+", spoken: "Mais de mil", label: "PRs mergeados no sistema" },
        {
          figure: "17/dia → 3/sem",
          spoken: "De cerca de 17 por dia para 3 por semana",
          label: "Alertas de SLA: de cerca de 17 falsos por dia para 3 legítimos por semana, com workflows n8n",
        },
      ],
    },
    architecture: {
      caption: "Canais de entrada, o CRM/ERP no centro e as saídas, com o servidor MCP abrindo o sistema para a IA.",
      cols: 3,
      lanes: 3,
      nodes: [
        { id: "whatsapp", label: "WhatsApp", sub: "Meta, WAHA, Evolution", col: 0, lane: 0, kind: "entrada", role: "Conversas chegam por três provedores de WhatsApp e caem no mesmo histórico do lead." },
        { id: "twilio", label: "Twilio", sub: "ligações + IA", col: 0, lane: 1, kind: "entrada", role: "Ligações pela Twilio, com análise por IA do que foi conversado." },
        { id: "leads", label: "Leads", sub: "Inbound e Outbound", col: 0, lane: 2, kind: "entrada", role: "Leads de formulário, anúncio e prospecção entram com origem registrada." },
        { id: "n8n", label: "n8n", sub: "workflows e SLA", col: 1, lane: 0, kind: "nucleo", role: "Workflows n8n cuidam de alertas e rotinas, como o SLA de primeiro contato." },
        { id: "crm", label: "CRM/ERP", sub: "Django/DRF + Next.js", col: 1, lane: 1, kind: "nucleo", role: "O centro: pipelines, lead scoring de 0 a 100, RBAC e MFA. Backend em Django/DRF, interface em Next.js." },
        { id: "db", label: "PostgreSQL", sub: "RLS + Redis", col: 1, lane: 2, kind: "dados", role: "PostgreSQL com RLS, para cada pessoa ver só o que lhe cabe. Redis para filas e cache." },
        { id: "ads", label: "Conversões", sub: "Google Ads e Meta", col: 2, lane: 0, kind: "saida", role: "Conversões enviadas server-side para Google Ads e Meta, fechando o ciclo com os anúncios." },
        { id: "mcp", label: "Servidor MCP", sub: "IA operando", col: 2, lane: 1, kind: "ia", role: "Servidor MCP próprio: assistentes de IA consultam e operam o CRM pelos mesmos dados e permissões." },
        { id: "pipes", label: "Pipelines", sub: "do Inbound ao Closer", col: 2, lane: 2, kind: "saida", role: "Cada lead anda pelo pipeline certo, com dono, etapa e prazo." },
      ],
      edges: [
        { from: "whatsapp", to: "crm" },
        { from: "twilio", to: "crm" },
        { from: "leads", to: "crm" },
        { from: "n8n", to: "crm", type: "controle" },
        { from: "crm", to: "db", type: "controle" },
        { from: "crm", to: "ads" },
        { from: "crm", to: "mcp" },
        { from: "crm", to: "pipes" },
      ],
    },
    stack: [
      { group: "Base", items: ["Python", "Django/DRF", "Next.js", "TypeScript", "PostgreSQL", "Redis"] },
      { group: "Entrega", items: ["Docker", "GitHub Actions"] },
      { group: "Integrações", items: ["WhatsApp (Meta Oficial, WAHA, Evolution)", "Twilio", "Google Ads", "Meta", "n8n", "MCP"] },
    ],
  },
  {
    id: "case-02",
    number: "02",
    title: "Motor de automações GTM com n8n, WhatsApp, Ads e IA",
    short: "Automações GTM",
    tagline: "Fluxos que levam o lead da captura ao atendimento e devolvem a conversão aos anúncios.",
    context: "Automação de GTM",
    usesAI: true,
    overview: {
      problem:
        "Entre a chegada do lead e o retorno da conversão há muitas passagens entre sistemas. Feitas à mão, atrasam a resposta e mudam de pessoa para pessoa.",
      solution: [
        "O n8n orquestra: recebe o lead por webhook e decide o caminho.",
        "Qualificação aplicada no fluxo, com as mesmas regras para todo lead.",
        "Atendimento aberto no WhatsApp e conversão devolvida para Google Ads e Meta.",
        "Etapas de IA dentro do fluxo, com entrada e saída definidas.",
      ],
      impact: [
        "Menos trabalho manual entre sistemas.",
        "Processos mais consistentes: todo lead passa pelas mesmas etapas.",
        "Respostas mais rápidas para quem acabou de chegar.",
      ],
    },
    architecture: {
      caption: "Cada etapa do lead, coordenada pelo n8n.",
      cols: 4,
      lanes: 3,
      nodes: [
        { id: "captura", label: "Captura", sub: "formulário e anúncio", col: 0, lane: 1, kind: "entrada", role: "O lead chega por formulário ou anúncio e dispara um webhook." },
        { id: "n8n", label: "n8n", sub: "orquestrador", col: 1, lane: 1, kind: "nucleo", role: "O orquestrador: recebe o evento, chama cada etapa na ordem e trata as falhas." },
        { id: "qualifica", label: "Qualificação", sub: "regras do time", col: 2, lane: 0, kind: "nucleo", role: "Aplica as regras de qualificação, iguais para todo lead." },
        { id: "ia", label: "Etapa de IA", sub: "LLM no fluxo", col: 2, lane: 1, kind: "ia", role: "Uma etapa com LLM, com entrada e saída definidas como qualquer outra etapa do fluxo." },
        { id: "whats", label: "WhatsApp", sub: "atendimento", col: 2, lane: 2, kind: "saida", role: "Abre o atendimento no WhatsApp para quem acabou de chegar." },
        { id: "crm", label: "CRM", sub: "registro", col: 3, lane: 0, kind: "dados", role: "Tudo fica registrado no CRM, com histórico de cada etapa." },
        { id: "ads", label: "Ads", sub: "Google Ads e Meta", col: 3, lane: 2, kind: "saida", role: "A conversão volta para Google Ads e Meta." },
      ],
      edges: [
        { from: "captura", to: "n8n" },
        { from: "n8n", to: "qualifica" },
        { from: "n8n", to: "ia" },
        { from: "n8n", to: "whats" },
        { from: "qualifica", to: "crm" },
        { from: "ia", to: "crm", type: "controle" },
        { from: "whats", to: "ads" },
      ],
    },
    stack: [
      { group: "Orquestração", items: ["n8n", "Webhooks", "Integrações via API"] },
      { group: "Canais", items: ["WhatsApp", "Google Ads", "Meta"] },
      { group: "IA", items: ["LLMs"] },
    ],
  },
  {
    id: "case-03",
    number: "03",
    title: "ERP sob medida para gestão comercial, estoque e financeiro",
    short: "ERP sob medida",
    tagline: "Comercial, estoque e financeiro numa só plataforma, sobre um único banco.",
    context: "Projeto sob medida para cliente",
    usesAI: false,
    overview: {
      problem:
        "Com comercial, estoque e financeiro em ferramentas separadas, o mesmo dado era lançado mais de uma vez e os números de cada área não batiam.",
      solution: [
        "Uma plataforma em Next.js e TypeScript para as três áreas.",
        "Drizzle sobre um único PostgreSQL: o que uma área registra, as outras já veem.",
        "Fluxo desenhado a partir do processo do cliente.",
      ],
      impact: [
        "Um só lugar para comercial, estoque e financeiro.",
        "O sistema segue o processo do cliente, e não o contrário.",
      ],
    },
    architecture: {
      caption: "Três módulos, uma plataforma, um banco.",
      cols: 4,
      lanes: 3,
      nodes: [
        { id: "comercial", label: "Comercial", sub: "pedidos e clientes", col: 0, lane: 0, kind: "entrada", role: "Pedidos e clientes. Uma venda já reserva o estoque e gera o lançamento financeiro." },
        { id: "estoque", label: "Estoque", sub: "entradas e saídas", col: 0, lane: 1, kind: "entrada", role: "Entradas e saídas, atualizadas pelo que o comercial registra." },
        { id: "financeiro", label: "Financeiro", sub: "contas e fluxo", col: 0, lane: 2, kind: "entrada", role: "Contas a pagar e a receber, a partir dos mesmos registros." },
        { id: "app", label: "Plataforma", sub: "Next.js + TypeScript", col: 1, lane: 1, kind: "nucleo", role: "Uma aplicação só, em Next.js e TypeScript, com as regras de cada área." },
        { id: "orm", label: "Drizzle", sub: "ORM tipado", col: 2, lane: 1, kind: "nucleo", role: "Drizzle faz a ponte tipada entre o código e o banco." },
        { id: "db", label: "PostgreSQL", sub: "banco único", col: 3, lane: 1, kind: "dados", role: "Um único PostgreSQL: a mesma verdade para as três áreas." },
      ],
      edges: [
        { from: "comercial", to: "app" },
        { from: "estoque", to: "app" },
        { from: "financeiro", to: "app" },
        { from: "app", to: "orm" },
        { from: "orm", to: "db" },
      ],
    },
    stack: [
      { group: "Aplicação", items: ["Next.js", "TypeScript"] },
      { group: "Dados", items: ["Drizzle", "PostgreSQL"] },
    ],
  },
  {
    id: "case-04",
    number: "04",
    title: "App mobile e plataforma web de ofertas e afiliados",
    short: "App de ofertas",
    tagline: "App publicado na Google Play e plataforma web, com alertas de ofertas por WhatsApp.",
    context: "Produto publicado na Google Play",
    usesAI: false,
    overview: {
      problem:
        "Oferta vale por pouco tempo. Quem acompanha precisa saber dela enquanto ainda vale, no celular, com o link de afiliado certo em cada canal.",
      solution: [
        "App em Expo/React Native e plataforma web sobre a mesma API.",
        "Backend em Node e Django, com PostgreSQL para ofertas e links.",
        "Tarefas pesadas em filas no Celery, com Redis.",
        "n8n dispara os alertas de ofertas por WhatsApp.",
      ],
      impact: [
        "App publicado na Google Play.",
        "Alertas chegam por WhatsApp, sem depender de abrir o app.",
        "Web e mobile sobre o mesmo backend.",
      ],
    },
    architecture: {
      caption: "Clientes, API, dados, fila e o caminho do alerta até o WhatsApp.",
      cols: 5,
      lanes: 3,
      nodes: [
        { id: "app", label: "App mobile", sub: "Expo/React Native", col: 0, lane: 0, kind: "entrada", role: "App em Expo/React Native, publicado na Google Play." },
        { id: "web", label: "Web", sub: "plataforma", col: 0, lane: 2, kind: "entrada", role: "Plataforma web sobre a mesma API do app." },
        { id: "api", label: "API", sub: "Node e Django", col: 1, lane: 1, kind: "nucleo", role: "A API única, em Node e Django, que serve web e mobile." },
        { id: "db", label: "PostgreSQL", sub: "ofertas e links", col: 2, lane: 0, kind: "dados", role: "Guarda ofertas e links de afiliado." },
        { id: "fila", label: "Celery", sub: "filas + Redis", col: 2, lane: 2, kind: "nucleo", role: "Tarefas recorrentes e pesadas vão para filas no Celery, com Redis." },
        { id: "n8n", label: "n8n", sub: "alertas", col: 3, lane: 2, kind: "nucleo", role: "Recebe o que as filas produzem e monta os alertas." },
        { id: "whats", label: "WhatsApp", sub: "alerta de oferta", col: 4, lane: 2, kind: "saida", role: "O alerta chega no WhatsApp enquanto a oferta ainda vale." },
      ],
      edges: [
        { from: "app", to: "api" },
        { from: "web", to: "api" },
        { from: "api", to: "db", type: "controle" },
        { from: "api", to: "fila" },
        { from: "fila", to: "n8n" },
        { from: "n8n", to: "whats" },
      ],
    },
    stack: [
      { group: "Clientes", items: ["Expo/React Native", "Web"] },
      { group: "Backend", items: ["Node", "Django", "Celery"] },
      { group: "Dados e automação", items: ["PostgreSQL", "Redis", "n8n", "WhatsApp"] },
    ],
  },
  {
    id: "case-05",
    number: "05",
    title: "Pipeline autônomo de conteúdo em vídeo com IA",
    short: "Vídeo com IA",
    tagline: "Do roteiro à publicação no YouTube, com IA em cada etapa e o n8n orquestrando.",
    context: "Canal de vídeos no YouTube",
    usesAI: true,
    overview: {
      problem:
        "Produzir vídeo em série tem muitas etapas repetidas. Feitas à mão, cada vídeo custa o mesmo esforço do anterior.",
      solution: [
        "LLMs escrevem o roteiro e o texto.",
        "Whisper cuida da narração e da transcrição.",
        "Visão computacional e ffmpeg tratam imagem e vídeo.",
        "YouTube Data API publica, com o n8n orquestrando tudo em Python.",
      ],
      impact: [
        "Do roteiro à publicação sem edição manual a cada vídeo.",
        "Cada etapa é uma peça separada: dá para trocar uma sem refazer as outras.",
      ],
    },
    architecture: {
      caption: "Quatro etapas em sequência, orquestradas pelo n8n.",
      cols: 4,
      lanes: 2,
      nodes: [
        { id: "roteiro", label: "Roteiro", sub: "LLMs", col: 0, lane: 0, kind: "ia", role: "LLMs escrevem o roteiro e os textos de cada vídeo." },
        { id: "voz", label: "Narração", sub: "Whisper", col: 1, lane: 0, kind: "ia", role: "Whisper cuida da narração e da transcrição para legenda." },
        { id: "edicao", label: "Imagem e vídeo", sub: "visão + ffmpeg", col: 2, lane: 0, kind: "nucleo", role: "Visão computacional escolhe e trata a imagem; ffmpeg monta o vídeo." },
        { id: "publica", label: "Publicação", sub: "YouTube Data API", col: 3, lane: 0, kind: "saida", role: "A YouTube Data API publica o vídeo pronto." },
        { id: "n8n", label: "n8n", sub: "orquestra em Python", col: 1.5, lane: 1, kind: "nucleo", role: "O n8n chama cada etapa em Python, na ordem, e segura o estado do pipeline." },
      ],
      edges: [
        { from: "roteiro", to: "voz" },
        { from: "voz", to: "edicao" },
        { from: "edicao", to: "publica" },
        { from: "n8n", to: "roteiro", type: "controle" },
        { from: "n8n", to: "voz", type: "controle" },
        { from: "n8n", to: "edicao", type: "controle" },
        { from: "n8n", to: "publica", type: "controle" },
      ],
    },
    stack: [
      { group: "Linguagem", items: ["Python"] },
      { group: "IA e mídia", items: ["LLMs", "Whisper", "Visão computacional", "ffmpeg"] },
      { group: "Orquestração", items: ["n8n", "YouTube Data API"] },
    ],
  },
];

export const caseTabs = [
  { id: "visao", label: "Visão geral" },
  { id: "arquitetura", label: "Arquitetura" },
  { id: "stack", label: "Stack" },
] as const;

export function getCase(id: string): CaseStudy {
  return cases.find((c) => c.id === id) ?? cases[0]!;
}
