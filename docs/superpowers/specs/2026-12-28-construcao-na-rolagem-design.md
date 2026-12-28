# Construção na rolagem — desenho aprovado

> **Revisado em 2026-12-28 (D-018):** o usuário aprovou o prédio e a animação, mas pediu a retirada da tela fixa com as etapas. A obra agora avança no fundo da página, como plano de fundo e com prioridade para o conteúdo (D-019 e D-020). O que segue sobre cena fixa, textos de etapa, indicador e link de pular não vale mais.

Aprovado pelo usuário em 2026-12-28. Substitui a geometria e os estados de rolagem de `2026-12-28-edificio-modular-design.md`. A entrada com os arcos continua valendo.

## Intenção

Primeiro contato: arcos, nome VERTH e montagem rápida. Logo depois, a rolagem constrói a obra, da fundação à entrega.

## Desenho

- **Transição:** ao sair da hero, o prédio se recolhe até restar a planta.
- **Cena fixa em 5 etapas:** fundação, pódio, estrutura, fachada e obra pronta. Pilares crescem, lajes pousam e a fachada chega de lado, com linhas de encaixe. Rolar para cima desfaz.
- **Textos:** título, uma frase e indicador de 1 a 5, com link para pular a cena.
- **Depois da cena:** o prédio pronto fica discreto atrás das demais seções. A vista explodida e o respiro extra saem.
- **Edifício:** planta em L de frente para a câmera, pódio de 2 pavimentos, transição recuada, torre de 4 pavimentos, 3 terraços escalonados, casa de máquinas e pergolado.

## Limites

- Cotas sem valores e textos sem alegações sobre obras reais.
- Celular: prédio em cima, texto embaixo, menos traços e percurso menor.
- `prefers-reduced-motion`: cinco desenhos parados, um por etapa. Sem JavaScript, a lista de etapas continua legível.

## Abordagens consideradas

- **Cena dedicada em canvas (escolhida):** prédio inteiro à vista e controle contínuo.
- Sequência das imagens de referência: proporções diferentes entre elas causariam saltos.
- Etapas espalhadas pelas seções atuais: os cards cobririam o prédio.
