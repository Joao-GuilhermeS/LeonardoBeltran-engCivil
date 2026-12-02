/**
 * Dados de apresentação do site.
 * Substitua os campos marcados como provisórios somente após aprovação do cliente.
 */
export const site = {
  name: 'Leonardo Beltran',
  profession: 'Engenheiro Civil',
  title: 'Engenharia civil com planejamento e responsabilidade.',
  description:
    'Site profissional de Leonardo Beltran, engenheiro civil. Apresentação de serviços, projetos e contato.',
  email: '', // TODO: confirmar e-mail público com o cliente
  phone: '', // TODO: confirmar telefone público com o cliente
  whatsapp: '', // TODO: confirmar DDI/DDD e número antes de montar link wa.me
  location: '', // TODO: confirmar cidade, estado e áreas atendidas
  instagram: '', // TODO: confirmar URL pública, se houver
  linkedin: '', // TODO: confirmar URL pública, se houver
} as const;

export const navigation = [
  { label: 'Sobre', href: '#sobre' },
  { label: 'Serviços', href: '#servicos' },
  { label: 'Projetos', href: '#projetos' },
] as const;

/** Conteúdo demonstrativo para orientar a estrutura. Substituir após o briefing. */
export const draftServices = [
  { number: '01', title: 'Serviço a definir', description: 'Descrição aprovada pelo cliente será adicionada aqui.' },
  { number: '02', title: 'Serviço a definir', description: 'Descrição aprovada pelo cliente será adicionada aqui.' },
  { number: '03', title: 'Serviço a definir', description: 'Descrição aprovada pelo cliente será adicionada aqui.' },
] as const;

export const projects: Array<{
  title: string;
  category: string;
  location: string;
  image: string;
  imageAlt: string;
}> = [];
