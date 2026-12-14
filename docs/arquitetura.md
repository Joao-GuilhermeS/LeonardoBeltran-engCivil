# Arquitetura técnica — VERTH

## Visão geral

O site usa Astro para gerar páginas estáticas e TypeScript/CSS para os dados e a interface. Não existe backend, banco de dados, CMS ou coleta de leads no código atual. A navegação principal usa rotas de página independentes.

## Rotas

| Arquivo | URL | Estado atual |
| --- | --- | --- |
| `src/pages/index.astro` | `/` | Home com Header, Hero e previews das demais áreas. |
| `src/pages/projetos/index.astro` | `/projetos/` | Estrutura provisória; aguarda projetos aprovados. |
| `src/pages/servicos/index.astro` | `/servicos/` | Estrutura provisória; o catálogo ainda não está renderizado. |
| `src/pages/sobre/index.astro` | `/sobre/` | Estrutura provisória; perfil aguarda validação. |
| `src/pages/contato/index.astro` | `/contato/` | Estrutura provisória com aviso de contato pendente. |

## Responsabilidades dos arquivos

- `src/layouts/BaseLayout.astro`: documento HTML comum, metadados básicos, fontes, skip link, scroll reveal e destaque da rota atual.
- `src/components/Header.astro`: marca, navegação desktop/mobile, CTA de contato e estado de página ativa.
- `src/components/Hero.astro`: mensagem de apresentação, iluminação, arcos vetoriais, arte técnica e efeitos de mouse/rolagem.
- `src/components/PagePreview.astro`: layout compartilhado das quatro páginas estruturais secundárias.
- `src/data/site.ts`: textos, destinos da navegação, número do WhatsApp, mensagens, categorias provisórias e coleção de projetos.
- `src/styles/tokens.css`: tokens de identidade, tipografia, espaçamentos, movimento e utilitário de reveal.
- `src/styles/global.css`: estilos globais, container, foco, skip link e rolagem.
- `src/components/SiteFooter.astro`: componente disponível para uso futuro; ainda não está montado nas páginas.
- `public/images/brand/VERTH.svg`: ativo original da marca. O Header usa um wordmark vetorial inline adaptado ao fundo escuro.

## Dados e links de contato

`site` centraliza conteúdo geral, textos da Home e previews, além de `whatsappNumber`, `contactMessage` e `contactFallback`.

`createWhatsAppLink(message)` transforma o telefone configurado em dígitos e cria um link `wa.me` com a mensagem codificada. Se o telefone estiver vazio, retorna `null`. `contactLink(message)` fornece o fallback `/#contato` enquanto o número aguarda validação.

`serviceCategories` contém seis exemplos provisórios. `serviceWhatsAppLink(service)` já prepara uma mensagem contextual, mas os cards de serviço e os respectivos links ainda não estão ligados à interface atual. `projects` está vazio, então nenhum projeto real é mostrado.

## Interações e acessibilidade

- O menu mobile é um elemento `<details>` nativo. O estado `aria-expanded` acompanha a abertura e o menu fecha após selecionar uma rota.
- A rota atual recebe `aria-current="page"` e um indicador visual no Header.
- Os elementos com `data-reveal` são observados por `IntersectionObserver`, recebem `.is-visible` uma única vez e podem usar `data-reveal-delay` para stagger.
- Sem suporte ao observer, os reveals são liberados imediatamente. Com movimento reduzido, conteúdo e parallax permanecem estáticos.
- A Hero limita a inclinação 3D a 5 graus e só ativa tracking de mouse em dispositivos com ponteiro fino.
- Estilos globais definem foco de teclado e link para pular ao conteúdo.

## Estilos e recursos externos

As cores e fontes usam tokens em `tokens.css`. Inter e JetBrains Mono são carregadas pelo Google Fonts no layout. Essa dependência deve ser revisada em relação à privacidade, disponibilidade e desempenho antes do lançamento.

O projeto não adiciona framework de UI ou integração de dados. O JavaScript de cliente serve apenas ao scroll reveal, estado da rota, menu mobile e efeitos da Hero.

## Build e publicação

O Astro está configurado sem adaptador (`astro.config.mjs` usa a configuração padrão). O build estático é gerado em `dist/` com `npm run build`. Não há projeto de hospedagem, domínio ou fluxo de produção configurado neste repositório. Vercel permanece uma opção a confirmar.
