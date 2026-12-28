# Edifício em L modular — desenho aprovado

Aprovado pelo usuário em 2026-12-28. Substitui a geometria e a rolagem de `2026-12-28-predio-3d-arcos-design.md`; o percurso dos arcos continua valendo.

## Intenção

O prédio anterior parecia um wireframe genérico. O novo é um edifício misto em L, com 8 pavimentos e subsolo, que se monta na entrada e mostra a engenharia por camadas ao longo da home.

## Desenho

- **Camadas:** `layer_grid_cotas`, `layer_fundacao`, `layer_nucleo_roxo`, `layer_terreo_podio`, `layer_torre_tipo`, `layer_cobertura`, `layer_fachada`.
- **Traço:** linhas de carvão com faces brancas translúcidas; núcleo e destaques em violeta `#7B2CBF`.
- **Entrada, cerca de 3,1 s:** planta, cascata de baixo para cima com os arcos em hélice e pouso no logo. Rolar antes do fim acelera a entrada.
- **Rolagem reversível, ancorada nas seções:** hero montado; Projetos em vista explodida; Serviços com a estrutura exposta; Sobre em reencaixe; Contato compacto, com grid e cotas completos.
- **Respiro:** os títulos de Projetos e Serviços ganham altura para o prédio aparecer. Os cards não mudam.

## Limites

- Câmera sempre no mesmo quadrante isométrico, do qual depende a ordem de pintura das faces.
- Cotas sem valores: não inventar medidas.
- Celular: menos traços, menor separação e entrada mais curta.
- `prefers-reduced-motion`: prédio montado e parado, sem respiro extra.

## Abordagens consideradas

- **Canvas 2D próprio (escolhida):** evolui a base existente, sem dependências.
- Three.js: peso extra sem ganho visível em desenho de linhas.
- SVG em camadas com GSAP: exigiria redesenhar o prédio para cada ângulo e não permitiria girá-lo.

## Ajustes

Separação, opacidade, destaque, câmera e tempos ficam em `src/scripts/building/states.ts`.
