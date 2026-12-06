# VERTH — resumo do produto e requisitos

## Entendimento atual

VERTH é uma startup em desenvolvimento por um engenheiro civil. A primeira experiência web deve apresentar soluções e serviços relacionados à engenharia civil, exibir o portfólio do engenheiro e ajudar a pessoa a identificar o serviço que deseja contratar. O contato comercial seguirá diretamente para o WhatsApp de Leonardo Beltran.

O posicionamento ainda precisa de refinamento. Até aqui, o cliente descreveu que a VERTH atuará em diferentes frentes da engenharia civil e quer facilitar a descoberta de serviços e o contato. Não há confirmação sobre marketplace, rede de profissionais, automação ou atendimento por terceiros; o site não deve sugerir essas capacidades.

## Usuários e tarefa

- **Público inicial:** pessoas e organizações que buscam algum serviço de engenharia civil. Os segmentos prioritários ainda precisam ser descobertos.
- **Tarefa principal:** encontrar uma categoria de serviço, entender o que ela cobre e falar com o engenheiro.
- **Ação de conversão:** abrir o WhatsApp com a categoria/serviço escolhida já incluída na mensagem.
- **Tarefa secundária:** avaliar confiança e adequação por meio do perfil e dos projetos apresentados.

## Escopo inicial da landing page

1. Hero que explica em linguagem simples o que a VERTH facilita.
2. Catálogo agrupado por categoria/serviço, com descrições aprovadas.
3. CTA contextual por serviço que abre WhatsApp com mensagem pré-preenchida.
4. Portfólio com imagem, tipo de trabalho, papel do engenheiro, local/ano quando autorizados, descrição e resultado aprovado.
5. Perfil do engenheiro responsável, com formação/registro apenas após confirmação.
6. Área de contato, localização/área atendida e canais autorizados.

## Exemplos de categorias para iniciar a estrutura

Estes exemplos estão no código e **ainda não são confirmação de oferta comercial**:

- Projetos de engenharia.
- Acompanhamento de obras.
- Laudos e inspeções.
- Regularização.
- Orçamento e planejamento.
- Consultoria técnica.

O engenheiro deve editar, priorizar, adicionar ou remover categorias e fornecer o escopo exato de cada serviço.

## Fora do escopo confirmado

Não há requisito aprovado para login, marketplace com múltiplos profissionais, pagamento, orçamento automático, agendamento, painel, CMS, CRM, blog ou banco de dados. Incluir apenas após decisão de escopo e estimativa.

## Referências de experiência

- **Linear:** hierarquia da barra de navegação, clareza de agrupamento, hero conciso e foco em uma ação principal. Usar como referência de composição, não como template literal.
- **Studio MK27:** tratamento do portfólio com imagem em escala de cinza que revela cor em hover. Em dispositivos touch, manter imagens coloridas; manter nomes, descrições e ações disponíveis sem hover.

## Requisitos de qualidade

- Mobile-first, sem rolagem horizontal; páginas de conteúdo úteis sem JavaScript.
- Carregamento leve: assets otimizados, imagens abaixo da dobra em lazy loading, sem bibliotecas de interface até haver necessidade.
- Foco visível e navegação por teclado; texto alternativo e contraste suficientes.
- Mensagem de WhatsApp contextual, com telefone validado e fallback enquanto o número não estiver configurado.
- Portfólio e afirmações comerciais publicados somente com revisão do engenheiro.
