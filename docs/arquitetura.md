# Arquitetura do projeto

## Visão geral

O projeto começa como um site institucional estático em Astro. A maior parte do conteúdo é editorial e pode ser gerada durante o build, evitando servidor e banco de dados enquanto não houver uma necessidade funcional que os justifique.

## Organização

- `src/pages/`: páginas e rotas públicas.
- `src/layouts/`: HTML compartilhado, idioma, metadados e estilos globais.
- `src/components/`: navegação, rodapé, cartões e chamadas reutilizáveis.
- `src/data/`: informações de marca, contatos e conteúdo que precisa de validação.
- `src/styles/`: tokens visuais, reset e estilos globais.
- `public/`: favicon e arquivos estáticos referenciados por URL.
- `design-system/`: sistema visual e possíveis regras específicas de página.
- `docs/`: documentação funcional e operacional.

## Fluxo de dados

O conteúdo institucional deve ter uma fonte clara em `src/data/` ou, quando aprovado o volume e fluxo editorial, em coleções de conteúdo Astro (por exemplo, projetos em Markdown/MDX com metadados). A adoção de CMS só será decidida se o cliente precisar editar conteúdo sem suporte de desenvolvimento.

## Decisões de implementação

- HTML semântico e acessibilidade são requisitos de base.
- Mobile-first, CSS responsivo e componentes pequenos.
- Imagens devem ter autorização, texto alternativo e tamanho/formato adequados.
- Formulários só serão considerados concluídos quando houver destino de envio, feedback de sucesso/erro e tratamento apropriado dos dados.
- Não incluir segredos no código ou no Git.
- Evitar dependências e JavaScript client-side sem necessidade observável.
- A direção tipográfica usa Archivo e Space Grotesk como candidatas; nesta base há fallbacks locais para evitar dependência externa. Confirmar a escolha e a forma de carregamento (preferencialmente arquivos locais licenciados) antes do lançamento.

## Evolução

Adicionar backend, CMS, banco de dados ou renderização sob demanda apenas quando o briefing confirmar uma necessidade concreta (login, agendamento, dados ao vivo, edição pelo cliente ou automação). Registrar toda mudança relevante em `docs/decisoes.md`.
