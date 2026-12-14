# VERTH — engenharia civil

Site institucional da VERTH, startup em desenvolvimento por Leonardo Beltran. O site terá duas funções conectadas: apresentar soluções/serviços de engenharia civil com clareza e demonstrar trabalhos do engenheiro, encaminhando cada interessado ao WhatsApp para conversar sobre o serviço escolhido.

> **Estado atual:** base de desenvolvimento. A lista de serviços é composta por exemplos iniciais aprovados para orientar a navegação e deve ser confirmada/atualizada pelo engenheiro. Número de WhatsApp, descrições finais, fotos e projetos dependem de validação antes da publicação.

## Objetivos da experiência

- Ajudar visitantes com diferentes necessidades de engenharia civil a encontrar uma categoria e entender o serviço.
- Apresentar projetos reais com contexto, participação do engenheiro e imagens autorizadas.
- Oferecer uma próxima ação direta: contato no WhatsApp com o serviço escolhido pré-identificado na mensagem.
- Construir reconhecimento da marca VERTH com uma interface ágil, responsiva e acessível.

## Direção aprovada até agora

- **Marca:** VERTH.
- **Paleta extraída do SVG:** carvão `#1A1A1A` e violeta `#7B2CBF`, com degradês horizontais entre essas cores e um brilho violeta sobre fundo escuro. Veja [`design-system/verth/MASTER.md`](design-system/verth/MASTER.md).
- **Referência de navegação:** clareza e hierarquia de navbar, hero e CTA inspiradas na Linear; sem copiar sua identidade.
- **Referência de portfólio:** imagens de projetos em escala de cinza que revelam cor no hover e no foco por teclado, inspirada na Studio MK27. Em telas touch as imagens permanecem coloridas.
- **Conversão:** selecionar/consultar o serviço → abrir WhatsApp do engenheiro com mensagem de contexto.

## Stack

- Astro com TypeScript: site estático por padrão, adequado à página de apresentação e catálogo editorial.
- CSS nativo e HTML semântico; JavaScript só quando uma interação realmente precisar.
- npm e GitHub.
- Hospedagem sugerida: Vercel ou serviço estático equivalente, a confirmar antes de configurar produção.

Não há banco de dados ou backend na primeira etapa. A chamada para WhatsApp é um link, não um formulário de captação. Se depois forem necessários formulário, CRM, painel de conteúdo ou métricas, documentar o requisito e avaliar o menor serviço que o resolva.

## Serviços de exemplo

O catálogo inicial está em `src/data/site.ts` e pode incluir, enquanto aguarda validação: projetos, acompanhamento de obras, laudos/inspeções, regularização, orçamento/planejamento e consultoria técnica. Esses itens são exemplos para estruturar a primeira versão; o engenheiro deve confirmar escopo, nomes, descrições e disponibilidade antes de publicar.

## Rodar localmente

Requisito: Node.js `>=22.23.4` (o projeto está fixado em Node 24 via `.nvmrc`).

```bash
npm install
npx astro dev --background
```

Comandos adicionais:

| Comando | Finalidade |
| --- | --- |
| `npm run build` | Gerar a versão estática em `dist/`. |
| `npm run preview` | Visualizar localmente o build. |
| `npx astro dev status` | Consultar o servidor em segundo plano. |
| `npx astro dev logs` | Consultar os logs do servidor. |
| `npx astro dev stop` | Encerrar o servidor em segundo plano. |
| `npm run astro -- --help` | Consultar comandos do Astro. |

## Estrutura

```text
.
├── design-system/verth/        # Paleta, tipografia e regras visuais VERTH
├── docs/                        # Briefing, escopo, fluxo, roadmap e publicação
├── public/
│   ├── favicon.svg
│   └── images/brand/             # Logo e ativos de marca
└── src/
    ├── components/              # Header, Hero, previews e rodapé
    ├── data/site.ts             # Marca, textos, categorias, projetos e contato
    ├── layouts/                 # Shell comum e metadados
    ├── pages/                   # Rotas do site
    └── styles/                  # Tokens, reveal e estilos responsivos
```

## Documentação do projeto

- [Estado atual do site: o que foi feito, como funciona e o que falta](docs/estado-atual-do-site.md)
- [Briefing do cliente](docs/briefing-cliente.md)
- [Resumo do produto e requisitos](docs/escopo.md)
- [Plano e etapas](docs/plano-do-projeto.md)
- [Arquitetura](docs/arquitetura.md)
- [Pendências do engenheiro](docs/pendencias-cliente.md)
- [Inventário de conteúdo e direitos de uso](docs/inventario-de-conteudo.md)
- [Decisões registradas](docs/decisoes.md)
- [Checklist de revisão e publicação](docs/publicacao-e-revisao.md)

## Regras de conteúdo e publicação

- Não inventar formação, registro profissional, experiência, resultados, depoimentos ou projetos.
- Usar as categorias de serviço como provisórias até validação expressa do engenheiro.
- Publicar imagens, nomes de clientes e detalhes de obras somente com autorização.
- Não publicar o site até que o telefone/WhatsApp, conteúdo, domínio, hospedagem e aprovação final estejam definidos.
- Não inserir senhas, tokens ou dados de acesso no repositório.

## GitHub

O branch principal é `main`. O trabalho deve ser dividido em issues por etapa: produto/conteúdo, identidade e sistema visual, landing page e conversão, portfólio, revisão responsiva/acessibilidade e publicação. Usar branches curtos por entrega e abrir PR quando houver revisão de outra pessoa disponível.
