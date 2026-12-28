/** CONTEÚDO FICTÍCIO DE TESTE: confirmar nomes e escopos com o engenheiro antes de publicar. */
export const servicos = [
  {
    id: 'projetos',
    numero: '01',
    title: 'Projetos de engenharia',
    resumoCurto: 'Planejamento técnico para orientar cada etapa do projeto.',
    description: 'Concepção estrutural, dimensionamento e detalhamento, com desenhos organizados para que a obra comece sem dúvidas.',
  },
  {
    id: 'acompanhamento',
    numero: '02',
    title: 'Acompanhamento de obras',
    resumoCurto: 'Apoio técnico para acompanhar etapas e decisões da obra.',
    description: 'Visitas técnicas, conferência da execução e registro de cada etapa, para que as decisões sejam tomadas na hora certa.',
  },
  {
    id: 'laudos',
    numero: '03',
    title: 'Laudos e inspeções',
    resumoCurto: 'Avaliações técnicas conforme a necessidade do imóvel.',
    description: 'Vistoria do imóvel, registro fotográfico e documento técnico com as condições encontradas e as recomendações.',
  },
  {
    id: 'regularizacao',
    numero: '04',
    title: 'Regularização',
    resumoCurto: 'Orientação para organizar documentos e etapas do processo.',
    description: 'Levantamento do imóvel, organização dos documentos e orientação em cada etapa do processo de regularização.',
  },
  {
    id: 'orcamento',
    numero: '05',
    title: 'Orçamento e planejamento',
    resumoCurto: 'Organização preliminar de custos, escopo e cronograma.',
    description: 'Estimativa de custos, definição de escopo e cronograma por etapa, para planejar o investimento antes de construir.',
  },
  {
    id: 'consultoria',
    numero: '06',
    title: 'Consultoria técnica',
    resumoCurto: 'Conversa técnica para definir os próximos passos.',
    description: 'Análise do cenário e das alternativas, com uma recomendação clara sobre o próximo passo.',
  },
] as const;

export type Servico = (typeof servicos)[number];
