# VERTH — documentação do estado atual

Este documento descreve o que está implementado no código, como as partes se conectam e o que ainda precisa ser desenvolvido ou confirmado. Os textos e telas marcados como preview são estrutura de navegação; não representam serviços, projetos ou credenciais já validados.

## Resumo

- **Produto:** site institucional da VERTH, startup de engenharia civil.
- **Tecnologia:** Astro estático, TypeScript e CSS nativo. Não há backend, banco de dados ou CMS.
- **Estado:** base visual e rotas estruturais da v0.1.0 em desenvolvimento. O conteúdo comercial, WhatsApp e portfólio ainda dependem de validação.
- **Conversão:** quando o número estiver configurado, os links podem abrir o WhatsApp com mensagem contextual. Enquanto isso, apontam para a página de Contato, que informa que o canal está pendente.
- **Qualidade:** a estrutura inclui recursos de acessibilidade e movimento reduzido, mas ainda falta uma revisão visual, responsiva, de acessibilidade e de build antes de considerar a versão validada.

## Páginas disponíveis

Cada item principal da navegação abre uma rota própria. A Home também contém previews das outras áreas para demonstrar o scroll reveal.

| Página | Rota | Implementação atual |
| --- | --- | --- |
| Home | `/` | Header, Hero e previews de Projetos, Serviços, Sobre nós e Contato. |
| Projetos | `/projetos/` | Grade com três projetos fictícios, sinalizados como demonstrativos. |
| Serviços | `/servicos/` | Lista dos seis serviços provisórios com link contextual. |
| Sobre nós | `/sobre/` | Apresentação e pilares; retrato e dados profissionais aguardam validação. |
| Contato | `/contato/` | Página estrutural com aviso de que os dados de contato estão pendentes. |

## Como o site está organizado

### Layout e componentes

- [`src/layouts/BaseLayout.astro`](../src/layouts/BaseLayout.astro) fornece o documento HTML em português, título, descrição, favicon, cor do navegador e carregamento das fontes Inter e JetBrains Mono. Também inicializa os reveals e destaca a rota atual na navegação.
- [`src/components/Header.astro`](../src/components/Header.astro) renderiza a marca, navegação para páginas, estado da rota ativa e CTA de contato. Em telas menores, usa um menu expansível com `aria-expanded` que fecha quando uma rota é selecionada.
- [`src/components/Hero.astro`](../src/components/Hero.astro) contém a apresentação principal, desenho técnico vetorial, arcos de marca, iluminação radial, efeito de cursor, inclinação 3D e parallax de rolagem.
- [`src/components/PagePreview.astro`](../src/components/PagePreview.astro) fornece o layout da página de Contato.
- [`src/pages/index.astro`](../src/pages/index.astro) monta Header, Hero e os quatro previews com IDs para navegação interna e teste do reveal.
- `src/pages/{projetos,servicos,sobre,contato}/index.astro` fornece as rotas próprias e passa os textos correspondentes ao componente `PagePreview`.
- `src/components/SiteFooter.astro` existe como componente, mas ainda não é incluído nas páginas; o rodapé pertence a uma etapa futura.

### Dados editáveis e contato

[`src/data/site.ts`](../src/data/site.ts) concentra nome da marca, textos da Home e dos previews, mensagens, destinos da navegação, telefone e dados de contato.

- `whatsappNumber` está vazio até o cliente fornecer o telefone público com DDI e DDD.
- `createWhatsAppLink(message)` remove caracteres não numéricos do telefone e retorna um link `wa.me` codificado. Sem telefone, retorna `null`.
- `contactLink(message)` usa o link do WhatsApp quando possível; caso contrário, retorna `/contato/`, que avisa que o canal ainda será ativado e aponta para os serviços.
- `serviceCategories` contém seis exemplos de serviços e `serviceWhatsAppLink(service)` gera mensagens com o nome do serviço. O catálogo aparece na Home e na página de Serviços.
- `projetos.ts` contém três projetos fictícios com ilustrações. Não há imagens de obras aprovadas no diretório público.
- `email` e `location` também estão vazios.

### Estilos e movimento

- [`src/styles/tokens.css`](../src/styles/tokens.css) define a paleta off-white/violeta e os tokens de superfície, linha e efeitos, fontes, dimensões e a curva de movimento da interface.
- `src/styles/global.css` aplica estilos base, container, foco de teclado e rolagem suave quando o usuário não solicita movimento reduzido.
- Os elementos com `data-reveal` usam `IntersectionObserver`. Ao entrarem na área visível, recebem `.is-visible` uma vez e deixam de ser observados. `data-reveal-delay` define o atraso em milissegundos para o escalonamento.
- Sem JavaScript ou suporte a `IntersectionObserver`, o conteúdo permanece visível. Com `prefers-reduced-motion: reduce`, os reveals e o parallax não ocultam nem deslocam o conteúdo.
- O spotlight e a inclinação da Hero só respondem a mouse/ponteiro fino. Em dispositivos touch, a arte permanece estática.
- O cabeçalho usa SVG vetorial inline com wordmark e arcos inspirados no ativo original `public/images/brand/VERTH.svg`; o arquivo original permanece disponível no repositório.

## O que já foi feito

- Base Astro organizada para páginas estáticas, dados compartilhados e componentes reutilizáveis.
- Direção visual clara off-white com tokens de cor, tipografia, superfícies, bordas e foco visível.
- Header responsivo com navegação para cinco páginas e CTA provisório.
- Hero com entrada escalonada, aurora violeta, desenho técnico, spotlight, perspectiva e parallax com respeito a movimento reduzido.
- Rotas iniciais para Home, Projetos, Serviços, Sobre nós e Contato.
- Previews estruturais das quatro áreas secundárias na Home, todos equipados com scroll reveal.
- Fallback de contato que leva todas as páginas a `/contato/` enquanto não há número de WhatsApp.

## O que falta

### Conteúdo e aprovação do cliente

- Confirmar a proposta de valor da VERTH e revisar os textos da Hero.
- Confirmar quais serviços são realmente oferecidos, seus escopos, entregáveis, limites e regiões atendidas.
- Fornecer e aprovar o número de WhatsApp, a mensagem inicial e o fluxo de atendimento.
- Validar o perfil do engenheiro e quais formação, registro profissional, especialidades e experiência podem ser publicados.
- Selecionar projetos e fornecer descrições, imagens, créditos, papel do engenheiro e autorizações de divulgação.
- Confirmar se haverá e-mail público ou outro canal alternativo.

### Próximas fases de produto

1. **v0.2.0 — Projetos:** construir o portfólio com conteúdo aprovado, ficha técnica e transição de preto e branco para cor no hover/foco; em touch, exibir as imagens coloridas.
2. **v0.3.0 — Serviços:** apresentar os seis serviços confirmados, diferenciais técnicos e CTAs contextuais para WhatsApp/Contato.
3. **v0.4.0 — Sobre e Contato:** finalizar apresentação do engenheiro/startup, canal de contato, rodapé, Open Graph e auditoria final.

### Revisão técnica e publicação

- Executar o build do Astro e corrigir erros antes de aprovar a release.
- Conferir as cinco rotas, links, âncoras, estados do menu e CTA do WhatsApp em desktop e mobile.
- Revisar tamanhos de tela de 320 px a ultrawide, incluindo overflow horizontal e menu.
- Fazer auditoria de contraste, teclado, leitor de tela, alvos touch, texto alternativo e movimento reduzido.
- Revisar o uso de fontes externas do Google Fonts e medir o impacto de desempenho.
- Alinhar `package.json` com a versão de release aprovada (o valor atual informado é `0.0.1`).
- Definir metadados sociais, imagem de compartilhamento, domínio, hospedagem, titularidade e responsável por custos.
- Obter aprovação final do engenheiro antes da publicação.

## Rodar e atualizar

Requisito de Node: o arquivo `.nvmrc` aponta para a versão 24; `package.json` declara Node `>=22.23.4`.

Instalar dependências e iniciar o servidor em segundo plano conforme `AGENTS.md`:

```bash
npm install
npx astro dev --background
```

Gerenciar o servidor:

```bash
npx astro dev status
npx astro dev logs
npx astro dev stop
```

Gerar e visualizar o build estático:

```bash
npm run build
npm run preview
```

Para editar textos, links ou telefone, atualizar `src/data/site.ts`. Para ajustar cores, fontes e movimento, editar `src/styles/tokens.css`. As rotas estruturais são arquivos em `src/pages/`; o layout visual compartilhado delas está em `src/components/PagePreview.astro`.

## Observação sobre validação

Esta documentação descreve a estrutura encontrada no código-fonte. Ela não confirma que o site já passou por build, testes automatizados, auditoria de acessibilidade ou revisão visual em navegadores. Essas verificações seguem pendentes antes da validação da v0.1.0.
