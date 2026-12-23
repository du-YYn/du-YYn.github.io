import type { LabScenario, Principle, StackLayer } from "./types";

export const stackSection = {
  heading: "Quatro camadas, do pipeline comercial à infraestrutura.",
};

export const stackLayers: StackLayer[] = [
  {
    id: "gtm",
    name: "GTM / RevOps",
    description: "Onde a operação comercial vive: pipelines, qualificação e o retorno para os anúncios.",
    items: ["CRM", "HubSpot", "Pipelines Inbound, Outbound e Closer", "Lead scoring", "Google Ads e Meta (conversões server-side)", "Twilio"],
    cases: ["case-01", "case-02"],
  },
  {
    id: "automacao",
    name: "Automação",
    description: "Fluxos que ligam sistemas sem trabalho manual no meio.",
    items: ["n8n", "WhatsApp (Meta Oficial, WAHA, Evolution API)", "Webhooks", "Integrações via API"],
    cases: ["case-02", "case-04", "case-05"],
  },
  {
    id: "ia",
    name: "IA / MCP",
    description: "IA dentro do fluxo, com entrada, saída e permissão definidas.",
    items: ["Claude", "LLMs", "Servidores MCP", "Agentes de IA", "Whisper", "Visão computacional"],
    cases: ["case-01", "case-02", "case-05"],
  },
  {
    id: "infra",
    name: "Full-stack / Infra",
    description: "A base que sustenta tudo, do banco ao deploy.",
    items: ["Python", "Django/DRF", "Next.js", "TypeScript", "React Native/Expo", "PostgreSQL", "Redis", "Docker", "GitHub Actions", "Supabase"],
    cases: ["case-01", "case-03", "case-04"],
  },
];

export const practiceSection = {
  heading: "IA no fluxo de engenharia, com rigor de produção.",
};

export const principles: Principle[] = [
  { id: "copiloto", title: "IA como copiloto", text: "Agentes de IA planejam, escrevem e revisam comigo. A decisão e a revisão final são humanas." },
  { id: "cicd", title: "CI/CD com GitHub Actions", text: "Toda mudança passa por pull request, build e testes antes da produção." },
  { id: "testes", title: "Testes automatizados", text: "Caminho feliz e casos de falha: entrada inválida, permissão negada, duplicidade." },
  { id: "seguranca", title: "Segurança por padrão", text: "RBAC nos papéis, MFA no login e RLS no banco." },
  { id: "lgpd", title: "Privacidade e LGPD", text: "Dado pessoal com finalidade definida e acesso restrito desde o desenho." },
  { id: "documentacao", title: "Documentação e rastreabilidade", text: "Planos, decisões e mudanças registrados junto do código." },
];

export const labSection = {
  heading: "Laboratório GTM",
  intro: "Escolha um cenário e execute o fluxo. Cada nó acende na ordem e o log mostra o que acontece.",
  disclaimer: "Demonstração interativa com dados fictícios",
};

export const scenarios: LabScenario[] = [
  {
    id: "inbound",
    name: "Lead Inbound qualificado",
    summary: "Do formulário à conversão devolvida para os anúncios.",
    steps: [
      { id: "form", label: "Formulário", detail: "Um lead fictício preenche a landing.", log: "Lead fictício \"Empresa Exemplo\" chegou pelo formulário." },
      { id: "webhook", label: "Webhook", detail: "O evento chega e é validado.", log: "Webhook recebido, campos validados e normalizados." },
      { id: "score", label: "Lead scoring", detail: "Pontuação de 0 a 100 pelas regras do time.", log: "Score calculado: 82 de 100 (valor fictício)." },
      { id: "pipeline", label: "Pipeline Inbound", detail: "Entra no pipeline certo, com dono e prazo.", log: "Card criado no pipeline Inbound, SLA iniciado." },
      { id: "conversao", label: "Conversão", detail: "Volta server-side para Google Ads e Meta.", log: "Conversão enviada server-side para Google Ads e Meta." },
    ],
  },
  {
    id: "whatsapp",
    name: "Atendimento WhatsApp + n8n",
    summary: "Da mensagem recebida ao histórico no CRM.",
    steps: [
      { id: "msg", label: "WhatsApp", detail: "Chega uma mensagem nova.", log: "Mensagem fictícia: \"Quero entender os planos\"." },
      { id: "n8n", label: "n8n", detail: "O workflow recebe o evento e decide o caminho.", log: "Workflow n8n acionado pelo webhook do WhatsApp." },
      { id: "ia", label: "IA classifica", detail: "Uma etapa de IA identifica a intenção.", log: "Intenção identificada: interesse comercial (fictício)." },
      { id: "rota", label: "Roteamento", detail: "A conversa vai para a pessoa certa.", log: "Conversa atribuída ao atendimento comercial." },
      { id: "crm", label: "CRM + SLA", detail: "Histórico salvo, alerta só se precisar.", log: "Histórico salvo no CRM, alerta de SLA agendado." },
    ],
  },
  {
    id: "mcp",
    name: "Operação assistida via MCP",
    summary: "Um pedido em linguagem natural, respondido com dados permitidos.",
    steps: [
      { id: "pedido", label: "Pedido", detail: "Alguém pergunta em linguagem natural.", log: "Pedido fictício: \"Quais leads quentes estão sem retorno?\"" },
      { id: "assistente", label: "Assistente de IA", detail: "Entende o pedido e escolhe a ferramenta.", log: "Assistente escolheu a ferramenta de busca de leads." },
      { id: "mcp", label: "Servidor MCP", detail: "Expõe o CRM como ferramentas controladas.", log: "Chamada MCP feita com o papel de quem pediu." },
      { id: "rbac", label: "RBAC + RLS", detail: "Só passa o que a pessoa pode ver.", log: "Permissões aplicadas: só dados do próprio time." },
      { id: "resposta", label: "Resposta", detail: "Dados e próximo passo, em segundos.", log: "Resposta entregue: 3 leads fictícios para retomar." },
    ],
  },
];
