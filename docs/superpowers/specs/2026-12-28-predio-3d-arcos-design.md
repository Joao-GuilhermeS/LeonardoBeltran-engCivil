# Prédio 3D montado pelos arcos — desenho aprovado

Aprovado pelo usuário em 2026-12-28.

## Intenção

O site parecia simples e o fundo, "branco e seco". Os arcos da VERTH passam a ser o traço do engenheiro: desenham um edifício em 3D e assinam embaixo do nome.

## Objetivos

- Fundo branco puro (`#FFFFFF`); `#EAEAEA`, do arquivo do cliente, só como apoio.
- Logo e arcos com carvão `#1A1A1A` e violeta `#7B2CBF`. Arco superior: carvão → violeta. Inferior: violeta → carvão.
- Hero, cerca de 4 s: planta baixa percorrida pelos arcos; prédio sobe com os arcos em espiral; arcos descem e estacionam no lugar exato do logo; prédio em repouso, com giro lento e reação leve ao cursor.
- Demais seções: o mesmo prédio, bem suave, gira com a rolagem (planta, fachada, estrutura).

## Limites

- Texto e botões do hero visíveis desde o início.
- Cards e animações aprovados não mudam.
- Celular: prédio mais simples e animação mais curta.
- `prefers-reduced-motion`: prédio pronto, arcos no lugar, sem movimento.
- Sem JavaScript, o logo e o conteúdo continuam completos.

## Abordagens consideradas

- **Canvas 2D com projeção própria (escolhida):** leve, sem dependências, reage a cursor e rolagem.
- Biblioteca 3D: peso extra sem ganho visível em desenho de linhas.
- Vídeo: não reage ao cursor nem à rolagem.

## A critério de quem implementa

Geometria do prédio, tempos exatos, opacidades e curvas do percurso.
