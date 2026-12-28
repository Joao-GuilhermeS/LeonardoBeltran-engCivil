# Registro de decisões

Registre aqui escolhas que afetam escopo, implementação, custos, conteúdo ou publicação. Atualize o status quando uma hipótese for confirmada ou descartada.

| ID | Decisão / hipótese | Status | Motivo / consequência |
| --- | --- | --- | --- |
| D-001 | A marca principal do produto é VERTH; Leonardo Beltran é o engenheiro responsável pela iniciativa. | Aprovada pelo cliente | Identidade e textos do site devem priorizar VERTH. |
| D-002 | Usar Astro estático, TypeScript e CSS nativo para a primeira versão. | Aprovada como base técnica | Landing page e catálogo editorial não precisam de servidor ou banco neste início. |
| D-003 | Usar carvão `#1A1A1A`, violeta `#7B2CBF` e degradês derivados do SVG VERTH. | Substituída por D-012 no fundo; violeta mantido | Ver tokens e limites em `design-system/verth/MASTER.md`. |
| D-004 | Usar navegação enxuta inspirada na hierarquia da Linear. | Aprovada como referência | Referência de layout; não copiar componentes, textos ou identidade. |
| D-005 | Mostrar fotos do portfólio em cinza e revelar cor no hover. | Aprovada como referência | Em touch, mostrar cor por padrão; a informação não pode depender do hover. |
| D-006 | Principal fluxo: visitante escolhe serviço, lê resumo e conversa com o engenheiro pelo WhatsApp. | Aprovada | Link terá mensagem pré-preenchida com o serviço selecionado. Ativar após receber o número. |
| D-007 | Exibir exemplos iniciais de catálogo (projetos, acompanhamento, laudos, regularização, orçamento/planejamento, consultoria). | Provisória aprovada para estrutura | O engenheiro deve confirmar nomes, escopo e disponibilidade antes da publicação. |
| D-008 | Manter identidade profissional e escopo regulatório em aberto até validação. | A confirmar | Não afirmar formação, CREA, habilitação, especialidades ou áreas atendidas sem confirmação. |
| D-009 | Não adicionar CMS, backend ou banco antes de confirmar necessidade. | Aprovada como base técnica | Reduz custo e manutenção da primeira versão. |
| D-010 | Vercel é uma opção de hospedagem; não configurar produção ainda. | A confirmar | Domínio, titularidade, conta e custos precisam ser acordados. |
| D-011 | Não publicar projetos, credenciais ou depoimentos sem validação e autorização. | Regra do projeto | Evita informação inexata ou divulgação sem consentimento. |
| D-012 | Usar tema claro off-white `#F8F6F3`, com violeta como acento. | Substituída por D-014 no fundo | Substitui o fundo escuro; layout, cards, scroll e efeitos de cursor já validados são preservados. |
| D-013 | Usar projetos e textos fictícios durante o desenvolvimento. | Provisória | Conteúdo sinalizado como demonstrativo; substituir por material aprovado antes de publicar (D-011). |
| D-014 | Fundo branco `#FFFFFF`, com logo e arcos em carvão e violeta conforme o arquivo do cliente. | Aprovada | Substitui o off-white de D-012; `#EAEAEA` fica só como apoio. |
| D-015 | Hero com prédio 3D montado pelos arcos da marca, que continua atrás das seções da home. | Aprovada | Canvas próprio, sem biblioteca; estático com movimento reduzido. |
| D-016 | Edifício em L com sete camadas, montado em cascata pelos arcos e desmontado conforme a rolagem. | Substituída por D-017 na rolagem | Evolui D-015 no mesmo canvas, sem biblioteca; Projetos e Serviços ganham respiro no título. |
| D-017 | Cena fixa após a hero em que a rolagem constrói o edifício em cinco etapas, da fundação à obra pronta. | Substituída por D-018 | Guiada pelas imagens do usuário e redesenhada no canvas; substitui a vista explodida e o respiro nos títulos. |
| D-018 | A obra se constrói no fundo da home conforme a rolagem, sem tela de etapas: cada card conclui uma parte do prédio e se liga a ela por uma linha de chamada. | Substituída por D-019 no layout | Pedido do usuário; o conteúdo ocupa a coluna esquerda no desktop e ganha respiro acima de cada seção em telas de até 900 px, para o prédio aparecer. O visual do prédio e dos cards não muda. |
| D-019 | A obra é plano de fundo: as informações do site têm prioridade e ocupam a largura toda. O prédio aparece inteiro só na hero, nos intervalos antes das seções e no fim, pousado sobre o painel de contato. | Ajustada por D-020 | Pedido do usuário, prevendo mais conteúdo; atrás de textos e cards o traço cai para cerca de 13%, e saem a borda ativa e a linha de chamada. |
| D-020 | O prédio fica à direita e se mescla à página: os títulos de Projetos e Serviços abrem espaço ao lado dele e os cards deslizam por cima. A obra sobe por etapas durante toda a rolagem e termina completa e centralizada sobre o contato. | Aprovada | Vídeo do usuário com a primeira versão (`d267dcc`) como referência de mesclagem; saem as telas vazias entre seções. |
| D-021 | Navbar de largura total, transparente no topo e branca com linha fina ao rolar. O item ativo recebe um arco da marca, que na home acompanha a seção visível. Home sai do menu e Contato só entra quando o botão abrir o WhatsApp. | Aprovada | Substitui a cápsula flutuante de vidro, com item ativo quase invisível e dois links para a mesma página. |

## Modelo para novas decisões

| ID | Decisão / hipótese | Status | Motivo / consequência |
| --- | --- | --- | --- |
| D-XXX |  | Provisória / Aprovada / Rejeitada |  |
