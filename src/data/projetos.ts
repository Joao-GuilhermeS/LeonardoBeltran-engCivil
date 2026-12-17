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

/** Placeholders visuais; substituir pelos projetos reais após aprovação do engenheiro. */
export const projetos: Projeto[] = [
  {
    id: 'projeto-01',
    titulo: 'Título do projeto',
    categoria: 'Categoria a confirmar',
    local: 'Local a confirmar',
    ano: 'Ano a confirmar',
    resumoCurto: 'A ficha técnica será preenchida com informações aprovadas pelo engenheiro.',
    imagem: '/images/projetos/placeholder-estrutura-01.svg',
    alt: 'Ilustração arquitetônica abstrata para substituir por imagem de projeto aprovada.',
    destaqueHome: true,
    imagemProvisoria: true,
  },
  {
    id: 'projeto-02',
    titulo: 'Título do projeto',
    categoria: 'Categoria a confirmar',
    local: 'Local a confirmar',
    ano: 'Ano a confirmar',
    resumoCurto: 'A ficha técnica será preenchida com informações aprovadas pelo engenheiro.',
    imagem: '/images/projetos/placeholder-estrutura-02.svg',
    alt: 'Ilustração arquitetônica abstrata para substituir por imagem de projeto aprovada.',
    destaqueHome: true,
    imagemProvisoria: true,
  },
  {
    id: 'projeto-03',
    titulo: 'Título do projeto',
    categoria: 'Categoria a confirmar',
    local: 'Local a confirmar',
    ano: 'Ano a confirmar',
    resumoCurto: 'A ficha técnica será preenchida com informações aprovadas pelo engenheiro.',
    imagem: '/images/projetos/placeholder-estrutura-03.svg',
    alt: 'Ilustração arquitetônica abstrata para substituir por imagem de projeto aprovada.',
    destaqueHome: true,
    imagemProvisoria: true,
  },
];

export const projetosEmDestaque = projetos.filter((projeto) => projeto.destaqueHome);
