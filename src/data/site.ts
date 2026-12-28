import { projetos } from './projetos';
import { servicos, type Servico } from './servicos';

export { projetos as projects, servicos as serviceCategories };
export type { Servico as ServiceCategory };

export const site = {
  name: 'VERTH',
  engineer: 'Leonardo Beltran',
  description: 'Engenharia civil com clareza, precisão e responsabilidade em cada etapa.',
  heroKicker: 'Engenharia civil / soluções técnicas',
  heroTitle: ['Engenharia civil,', 'construir', 'melhor.'],
  heroDescription: 'A VERTH conecta pessoas a soluções de engenharia com clareza, precisão e responsabilidade em cada etapa da sua obra.',
  heroPrimaryLabel: 'Solicitar orçamento',
  heroSecondaryLabel: 'Ver projetos',
  contactMessage: 'Olá! Encontrei a VERTH pelo site e gostaria de conversar.',
  contactTitle: 'Vamos conversar sobre o seu projeto.',
  contactDescription: 'Conte em que etapa você está, o tipo de obra e a cidade. Com isso, a primeira conversa já começa pelo que importa.',
  projectPreviewTitle: 'Projetos que traduzem rigor em resultado.',
  projectPreviewDescription: 'Portfólio demonstrativo da VERTH: exemplos ilustrativos que darão lugar aos projetos reais.',
  servicePreviewTitle: 'Engenharia para cada etapa.',
  servicePreviewDescription: 'Exemplos de frentes de atuação da VERTH, do primeiro estudo à entrega da obra, em fase de confirmação.',
  aboutPreviewTitle: 'Técnica, clareza e responsabilidade.',
  aboutPreviewDescription: 'A VERTH aproxima o rigor da engenharia de quem vai construir: decisões explicadas, etapas organizadas e atenção ao que acontece no canteiro.',
  whatsappNumber: '', // TODO: incluir DDI + DDD + número, apenas dígitos, após validação.
  contactPendingDescription: 'O canal direto será ativado assim que os dados de contato forem confirmados. Enquanto isso, conheça os serviços e veja qual se aproxima da sua necessidade.',
  contactFallback: '/contato/',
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
