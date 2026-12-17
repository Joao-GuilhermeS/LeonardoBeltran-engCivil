import { projetos } from './projetos';
import { servicos, type Servico } from './servicos';

export { projetos as projects, servicos as serviceCategories };
export type { Servico as ServiceCategory };

export const site = {
  name: 'VERTH',
  engineer: 'Leonardo Beltran',
  description: 'Engenharia civil com clareza, precisão e responsabilidade em cada etapa.',
  heroKicker: 'Engenharia civil / soluções técnicas',
  heroTitle: ['Engenharia civil,', 'para construir melhor.'],
  heroDescription: 'A VERTH conecta pessoas a soluções de engenharia com clareza, precisão e responsabilidade em cada etapa do projeto.',
  heroPrimaryLabel: 'Conversar sobre um projeto',
  heroSecondaryLabel: 'Explorar projetos',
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

export function createWhatsAppLink(message: string): string | null {
  const phone = site.whatsappNumber.replace(/\D/g, '');
  if (!phone) return null;
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}

export function serviceWhatsAppLink(service: Servico): string | null {
  return createWhatsAppLink(
    `Olá! Encontrei a VERTH pelo site e gostaria de conversar sobre: ${service.title}.`,
  );
}
