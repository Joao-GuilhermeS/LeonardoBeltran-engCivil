# Site profissional — Leonardo Beltran

Site institucional e portfólio profissional para apresentar a atuação de Leonardo Beltran como engenheiro civil e facilitar o contato de potenciais clientes.

> **Status:** estrutura técnica inicial. O conteúdo, identidade visual definitiva, serviços, projetos, contatos, domínio e integrações ainda dependem de confirmação do cliente. Textos marcados como provisórios não devem ser publicados sem aprovação.

## Objetivos do projeto

- Apresentar o profissional com clareza e credibilidade.
- Explicar os serviços efetivamente oferecidos e as regiões atendidas.
- Exibir projetos autorizados, com contexto e imagens aprovadas.
- Tornar simples solicitar informações ou um orçamento.
- Oferecer uma experiência acessível, responsiva e rápida, especialmente em celulares.

## Escopo inicial proposto

Site institucional estático, inicialmente organizado como uma página com navegação por seções:

1. Apresentação e chamada para contato.
2. Perfil profissional.
3. Serviços confirmados pelo cliente.
4. Projetos autorizados para divulgação.
5. Processo de trabalho ou diferenciais, se aprovados.
6. Contato e áreas de atendimento.

O escopo é uma hipótese de partida e será ajustado depois do briefing. Loja, portal de clientes, pagamentos, agendamento, blog com CMS, orçamento automatizado e integrações não estão incluídos até serem solicitados e estimados.

## Tecnologias

- [Astro](https://astro.build/) para geração de páginas estáticas e componentes.
- TypeScript para dados estruturados do site.
- CSS nativo com variáveis de design; sem framework visual adicional neste início.
- npm para dependências e scripts.
- Git e GitHub para versionamento.
- Vercel como opção inicial de hospedagem; a conta, o domínio e a publicação serão definidos com o cliente.

## Requisitos

- Node.js `>=22.23.4` (a versão 24 LTS é adequada).
- npm compatível com a versão instalada do Node.js.

## Começar localmente

```bash
npm install
npm run dev
```

O servidor local mostra o endereço no terminal (por padrão, `http://localhost:4321`).

## Comandos disponíveis

| Comando | Uso |
| --- | --- |
| `npm run dev` | Inicia o servidor de desenvolvimento. |
| `npm run build` | Gera o site de produção em `dist/`. |
| `npm run preview` | Abre localmente a versão gerada em `dist/`. |
| `npm run astro -- --help` | Exibe os comandos disponíveis do Astro. |

## Estrutura do repositório

```text
.
├── design-system/             # Diretrizes visuais e regras por página
├── docs/                       # Briefing, escopo, arquitetura e operação
├── public/                     # Arquivos servidos sem processamento (favicon etc.)
├── src/
│   ├── components/             # Componentes compartilhados
│   ├── data/                   # Conteúdo institucional e dados editáveis
│   ├── layouts/                # Estrutura comum de páginas e metadados
│   ├── pages/                  # Rotas do site
│   └── styles/                 # Tokens e estilos globais
├── .editorconfig
├── astro.config.mjs
├── package.json
└── tsconfig.json
```

## Conteúdo e aprovações

1. O cliente preenche [`docs/briefing-cliente.md`](docs/briefing-cliente.md) e fornece materiais autorizados.
2. As respostas são consolidadas em [`docs/pendencias-cliente.md`](docs/pendencias-cliente.md) e [`docs/inventario-de-conteudo.md`](docs/inventario-de-conteudo.md).
3. O escopo, a arquitetura e o visual são aprovados antes da implementação final.
4. Conteúdo e imagens são revisados pelo cliente antes da publicação.

Não inventar formação, registro profissional, experiência, obras, depoimentos, serviços, resultados ou áreas de atuação. Tratar imagens de clientes/obras e dados pessoais somente com autorização e instruções do responsável.

## Configuração e segredos

Atualmente o projeto não requer variáveis de ambiente. Se uma integração futura exigir chaves, documentar nomes e finalidade em `.env.example`; nunca versionar valores reais. O `.gitignore` exclui arquivos `.env` locais.

## Publicação

A publicação ainda não foi configurada. Quando o cliente confirmar domínio, conta de hospedagem e responsável pelos custos, conectar o repositório a uma plataforma aprovada (Vercel é a opção inicial) e configurar o domínio. Uma integração contínua deve gerar prévias para revisão antes de publicar em produção.

## Decisões e próximos passos

- Hipóteses e escolhas técnicas: [`docs/decisoes.md`](docs/decisoes.md).
- Plano de execução: [`docs/plano-do-projeto.md`](docs/plano-do-projeto.md).
- Organização do código: [`docs/arquitetura.md`](docs/arquitetura.md).
- Checklist de revisão e publicação: [`docs/publicacao-e-revisao.md`](docs/publicacao-e-revisao.md).
- Direção visual inicial: [`design-system/leonardo-beltran-engenharia-civil/MASTER.md`](design-system/leonardo-beltran-engenharia-civil/MASTER.md).

## Licença e direitos

Licença, titularidade do código e regras de reutilização devem ser acordadas entre o desenvolvedor e o cliente antes da entrega. Não reutilizar imagens, marcas, textos ou projetos sem autorização.
