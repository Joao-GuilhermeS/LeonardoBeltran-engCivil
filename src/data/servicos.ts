export const servicos = [
  {
    id: 'projetos',
    numero: '01',
    title: 'Projetos de engenharia',
    resumoCurto: 'Planejamento técnico para orientar cada etapa do projeto.',
    description: 'Soluções de projeto para planejar e orientar uma demanda de engenharia civil.',
  },
  {
    id: 'acompanhamento',
    numero: '02',
    title: 'Acompanhamento de obras',
    resumoCurto: 'Apoio técnico para acompanhar etapas e decisões da obra.',
    description: 'Apoio técnico para acompanhar etapas, decisões e andamento da obra.',
  },
  {
    id: 'laudos',
    numero: '03',
    title: 'Laudos e inspeções',
    resumoCurto: 'Avaliações técnicas conforme a necessidade do imóvel.',
    description: 'Avaliação técnica e documentação conforme a necessidade do imóvel ou projeto.',
  },
  {
    id: 'regularizacao',
    numero: '04',
    title: 'Regularização',
    resumoCurto: 'Orientação para organizar documentos e etapas do processo.',
    description: 'Orientação sobre documentação e etapas para regularizar uma obra ou imóvel.',
  },
  {
    id: 'orcamento',
    numero: '05',
    title: 'Orçamento e planejamento',
    resumoCurto: 'Organização preliminar de custos, escopo e cronograma.',
    description: 'Organização preliminar de custos, escopo e etapas do projeto ou da obra.',
  },
  {
    id: 'consultoria',
    numero: '06',
    title: 'Consultoria técnica',
    resumoCurto: 'Conversa técnica para definir os próximos passos.',
    description: 'Conversa técnica para entender o cenário e identificar os próximos passos.',
  },
] as const;

export type Servico = (typeof servicos)[number];
