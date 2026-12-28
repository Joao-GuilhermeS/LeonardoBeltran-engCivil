export interface Projeto {
  id: string;
  titulo: string;
  categoria: string;
  local: string;
  ano: string;
  resumoCurto: string;
  imagem: string;
  alt: string;
  destaqueHome: boolean;
  imagemProvisoria: boolean;
}

/** CONTEÚDO FICTÍCIO DE TESTE: substituir pelos projetos reais aprovados antes de publicar. */
export const projetos: Projeto[] = [
  {
    id: 'projeto-01',
    titulo: 'Residência Pátio das Águas',
    categoria: 'Residencial',
    local: 'Campinas, SP',
    ano: '2025',
    resumoCurto: 'Projeto estrutural e acompanhamento de uma casa térrea organizada em torno de um pátio central, com grandes vãos livres.',
    imagem: '/images/projetos/placeholder-estrutura-01.svg',
    alt: 'Ilustração em linhas de um volume residencial com três planos verticais.',
    destaqueHome: true,
    imagemProvisoria: true,
  },
  {
    id: 'projeto-02',
    titulo: 'Galpão Logístico Horizonte',
    categoria: 'Industrial',
    local: 'Jundiaí, SP',
    ano: '2024',
    resumoCurto: 'Planejamento de fundações, estrutura metálica e etapas de montagem para um galpão de operação contínua.',
    imagem: '/images/projetos/placeholder-estrutura-02.svg',
    alt: 'Ilustração em linhas de um galpão com cobertura em dois níveis.',
    destaqueHome: true,
    imagemProvisoria: true,
  },
  {
    id: 'projeto-03',
    titulo: 'Edifício Mirante',
    categoria: 'Comercial',
    local: 'Sorocaba, SP',
    ano: '2023',
    resumoCurto: 'Compatibilização de projetos e controle de execução de um edifício de escritórios com cinco pavimentos.',
    imagem: '/images/projetos/placeholder-estrutura-03.svg',
    alt: 'Ilustração em linhas de um edifício com volumes escalonados.',
    destaqueHome: true,
    imagemProvisoria: true,
  },
];

export const projetosEmDestaque = projetos.filter((projeto) => projeto.destaqueHome);
