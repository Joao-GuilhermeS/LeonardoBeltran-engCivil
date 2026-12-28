# Plano de construção — VERTH

## Estado atual

A v0.1.0 tem a base visual clara off-white, tokens, Header responsivo, Hero cinematográfica, rotas independentes para cada item da navegação e previews das páginas na Home. O scroll reveal está implementado com fallback para movimento reduzido e navegadores sem `IntersectionObserver`.

As rotas de Projetos, Serviços, Sobre nós e Contato ainda são previews. A navegação estrutural não significa que o conteúdo comercial esteja concluído. A release aguarda revisão visual, responsiva, de acessibilidade e build; não considerar publicada ou pronta para produção.

## Releases

### v0.1.0 — Fundamentos visuais e navegação

- [x] Tokens de cor, tipografia e movimento.
- [x] Header responsivo com rotas Home, Projetos, Serviços, Sobre nós e Contato.
- [x] Hero com iluminação, arte técnica, spotlight, tilt e parallax.
- [x] Scroll reveal reaproveitável com atraso escalonado.
- [x] Previews e rotas estruturais para as páginas do site.
- [ ] Revisar em navegadores e tamanhos de tela. Chromium conferido de 320 a 1920 px; faltam Safari, Firefox e aparelhos reais.
- [x] Executar build e corrigir eventuais problemas.
- [ ] Revisar acessibilidade e desempenho. Verificação automática e contraste conferidos; falta teste manual com leitor de tela.
- [ ] Validar conteúdo visual da v0.1.0 com o cliente.

### v0.2.0 — Projetos

- [ ] Inserir projetos e imagens autorizadas.
- [ ] Adicionar fichas técnicas aprovadas.
- [x] Implementar tratamento em escala de cinza com cor em hover/foco; mostrar cor por padrão em touch.

### v0.3.0 — Serviços

- [ ] Validar os seis exemplos atuais ou substituir/remover categorias.
- [ ] Apresentar descrições e diferenciais técnicos aprovados.
- [ ] Ligar cada serviço a uma mensagem contextual de WhatsApp/Contato. Código pronto; aguarda o número.

### v0.4.0 — Sobre, Contato e lançamento

- [ ] Publicar perfil aprovado do engenheiro e informações da startup.
- [x] Incluir rodapé e página 404.
- [ ] Finalizar canal de contato.
- [ ] Completar metadados, Open Graph e imagem de compartilhamento. Título e descrição prontos; URL e imagem aguardam o domínio.
- [ ] Fazer auditoria final de conteúdo, acessibilidade, responsividade e performance.
- [ ] Definir hospedagem, domínio e responsável por custos; publicar após aprovação.

## Pendências do cliente

- Proposta de valor, segmentos e regiões atendidas.
- Catálogo real, escopo, entregáveis e exclusões de cada serviço.
- Telefone público do WhatsApp, mensagem final e responsável pelo atendimento.
- Bio, formação, registro profissional e especialidades que podem ser divulgados.
- Projetos, papel do engenheiro, descrições, datas, imagens, créditos e autorizações.
- E-mail ou canal alternativo, se aplicável.
- Domínio, hospedagem, titularidade, custos e aprovador final.

## Fluxo de trabalho

1. Fechar uma release por vez e validar o resultado antes de começar a seguinte.
2. Manter textos editáveis e dados de contato em `src/data/site.ts`.
3. Evitar publicar conteúdo comercial, profissional ou visual sem aprovação.
4. Antes do lançamento, verificar as rotas, os links de contato, mobile, teclado, contraste, movimento reduzido e build estático.

Para a lista detalhada de dados pendentes, consulte [`pendencias-cliente.md`](pendencias-cliente.md). O estado técnico detalhado está em [`estado-atual-do-site.md`](estado-atual-do-site.md).
