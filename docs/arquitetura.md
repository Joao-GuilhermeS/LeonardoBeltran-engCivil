# Arquitetura técnica — VERTH

## Visão geral

Site de marketing estático em Astro com TypeScript e CSS nativo. O conteúdo inicial é pequeno e editorial; gera-se o HTML durante o build e não há banco/API necessários para a navegação do catálogo. O WhatsApp recebe o lead diretamente e mantém a primeira versão operacional simples.

## Estrutura e responsabilidades

- `src/pages/`: página pública e futuras rotas de campanha/serviço aprovadas.
- `src/layouts/BaseLayout.astro`: HTML semântico, idioma, metadados e layout comum.
- `src/components/`: navbar, rodapé, cards e chamadas reutilizáveis.
- `src/data/site.ts`: marca, serviços, telefone, projetos e função de mensagem contextual.
- `src/styles/global.css`: tokens VERTH, layout responsivo, estados e interação visual.
- `public/images/brand/VERTH.svg`: arte original entregue pelo cliente.
- `public/images/projects/`: fotos otimizadas e aprovadas para portfólio.
- `design-system/verth/`: identidade, paleta, degradês e padrões de interface.
- `docs/`: escopo, briefing, pendências, decisões, roteiro e critérios de entrega.

## Modelos de conteúdo

### Serviço

Cada serviço tem `id`, `title` e `description`. A mesma categoria/objeto alimenta o card e o texto do WhatsApp, reduzindo divergência entre o que o visitante escolhe e o assunto da conversa.

### Projeto

Cada item do portfólio deve ter `title`, `category`, `location` (quando publicável), `image`, `imageAlt` e `summary`. Só entra após autorização de uso de imagens e aprovação do texto. Projetos podem futuramente ter páginas próprias se houver conteúdo e benefício suficientes.

## Fluxo do contato

1. Visitante seleciona um card de serviço.
2. O código gera `https://wa.me/<telefone>?text=<mensagem codificada>` com nome do serviço.
3. O link abre em nova aba após o telefone ser confirmado e configurado.
4. Sem número configurado, o CTA leva à seção de contato e o site sinaliza que o canal aguarda configuração.

Não coletamos nem armazenamos leads na primeira versão. Se surgir requisito de formulário, CRM ou análise de conversão, definir campos, destino, retenção, consentimento e custos antes da implementação.

## Desempenho e segurança

- Evitar dependências de UI e JavaScript no cliente sem requisito comprovado.
- Usar imagens WebP/AVIF ou SVG apropriados, dimensões responsivas e lazy loading abaixo da dobra.
- Não carregar fontes externas enquanto a tipografia da marca não estiver confirmada.
- Não incluir segredos, números privados ou dados de clientes no Git.
- Configurar domínio e HTTPS na hospedagem aprovada; não manter um telefone fictício de exemplo.

## Hospedagem

Build estático Astro em `dist/`; Vercel é uma opção, sujeita à confirmação de domínio, conta, titularidade e custos. Não há configuração de produção neste momento.
