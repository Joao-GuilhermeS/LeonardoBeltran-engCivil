# Prédio 3D montado pelos arcos — plano

**Goal:** arcos da marca desenham um prédio 3D no hero e o prédio acompanha a rolagem da home.
**Architecture:** canvas fixo atrás do conteúdo. Geometria e percurso são funções puras e testáveis; a cena cuida de câmera, desenho e eventos.
**Spec:** `docs/superpowers/specs/2026-12-28-predio-3d-arcos-design.md`

## Restrições
- Sem novas dependências. Fundo `#FFFFFF`, apoio `#EAEAEA`, carvão `#1A1A1A`, violeta `#7B2CBF`.
- Cards aprovados intactos; texto do hero visível desde o início.

## Tarefas
- [x] 1. Tokens, logo e fundos: branco puro, degradês opostos nos arcos, sem manchas de cor.
- [x] 2. `src/scripts/building/geometry.ts`: `createBuilding(detailed)` devolve segmentos com momento de nascimento (0–1 planta, 1–2 subida).
- [x] 3. `src/scripts/building/flight.ts`: percurso dos arcos; no fim, o rastro coincide com o arco do logo. Testes em `tests/building.test.ts`.
- [x] 4. `src/scripts/building/scene.ts` e `src/components/BuildingScene.astro`: câmera, entrada, repouso, cursor e rolagem.
- [x] 5. Verificação em 1440, 768 e 375 px e com movimento reduzido.

## Foco de revisão
- Rolar durante a entrada: os arcos vão direto ao logo.
- Abrir a página já rolada: sem animação de entrada.
- Redimensionar durante a animação: o destino acompanha o logo.
- Falha do script: os arcos do logo aparecem mesmo assim.
- Aba oculta: o desenho pausa.
