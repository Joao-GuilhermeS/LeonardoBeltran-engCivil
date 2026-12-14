export const site = {
  name: 'VERTH',
  engineer: 'Leonardo Beltran',
  description: 'Engenharia civil com clareza, precisão e responsabilidade em cada etapa.',
  heroKicker: 'Engenharia civil / soluções técnicas',
  heroTitle: ['Engenharia civil,', 'para construir melhor.'],
  heroDescription: 'A VERTH conecta pessoas a soluções de engenharia com clareza, precisão e responsabilidade em cada etapa do projeto.',
  heroPrimaryLabel: 'Conversar sobre um projeto',
  heroSecondaryLabel: 'Ver contato provisório',
  contactMessage: 'Olá! Encontrei a VERTH pelo site e gostaria de conversar.',
  contactTitle: 'Vamos conversar sobre o seu projeto.',
  contactDescription: 'O canal direto será ativado assim que os dados de contato forem confirmados.',
  projectPreviewTitle: 'Projetos que traduzem rigor em resultado.',
  projectPreviewDescription: 'Uma seleção de estudos e obras com contexto e ficha técnica será apresentada aqui.',
  servicePreviewTitle: 'Engenharia para cada etapa.',
  servicePreviewDescription: 'As frentes de atuação da VERTH serão organizadas para facilitar a escolha do próximo passo.',
  aboutPreviewTitle: 'Técnica, clareza e responsabilidade.',
  aboutPreviewDescription: 'Conheça a equipe e a visão por trás da VERTH em uma próxima etapa.',
  whatsappNumber: '', // TODO: incluir DDI + DDD + número, apenas dígitos, após validação.
  contactFallback: '/#contato',
  contactPendingLabel: 'Contato provisório: dados do WhatsApp aguardam validação.',
  email: '', // TODO: confirmar se haverá um e-mail público.
  location: '', // TODO: confirmar cidades e regiões atendidas.
} as const;

export const navigation = [
  { label: 'Home', href: '/' },
  { label: 'Projetos', href: '/projetos/' },
  { label: 'Serviços', href: '/servicos/' },
  { label: 'Sobre nós', href: '/sobre/' },
  { label: 'Contato', href: '/contato/' },
] as const;

export function contactLink(message: string): string {
  return createWhatsAppLink(message) ?? site.contactFallback;
}

/**
 * Exemplos de catálogo aprovados para a estrutura inicial.
 * O engenheiro precisa confirmar, editar ou remover cada item antes da publicação.
 */
export const serviceCategories = [
  {
    id: 'projetos',
    title: 'Projetos de engenharia',
    description: 'Soluções de projeto para planejar e orientar uma demanda de engenharia civil.',
  },
  {
    id: 'acompanhamento',
    title: 'Acompanhamento de obras',
    description: 'Apoio técnico para acompanhar etapas, decisões e andamento da obra.',
  },
  {
    id: 'laudos',
    title: 'Laudos e inspeções',
    description: 'Avaliação técnica e documentação conforme a necessidade do imóvel ou projeto.',
  },
  {
    id: 'regularizacao',
    title: 'Regularização',
    description: 'Orientação sobre documentação e etapas para regularizar uma obra ou imóvel.',
  },
  {
    id: 'orcamento',
    title: 'Orçamento e planejamento',
    description: 'Organização preliminar de custos, escopo e etapas do projeto ou da obra.',
  },
  {
    id: 'consultoria',
    title: 'Consultoria técnica',
    description: 'Conversa técnica para entender o cenário e identificar os próximos passos.',
  },
] as const;

export type ServiceCategory = (typeof serviceCategories)[number];

export function createWhatsAppLink(message: string): string | null {
  const phone = site.whatsappNumber.replace(/\D/g, '');
  if (!phone) return null;
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}

export function serviceWhatsAppLink(service: ServiceCategory): string | null {
  return createWhatsAppLink(
    `Olá! Encontrei a VERTH pelo site e gostaria de conversar sobre: ${service.title}.`,
  );
}

/** Projetos reais só entram após conteúdo e direitos de divulgação aprovados. */
export const projects: Array<{
  title: string;
  category: string;
  location: string;
  image: string;
  imageAlt: string;
  summary: string;
}> = [];
