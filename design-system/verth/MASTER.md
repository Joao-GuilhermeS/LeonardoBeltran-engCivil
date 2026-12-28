# Sistema visual VERTH

## Fonte da identidade

- Arte original compartilhada pelo cliente: `public/images/brand/VERTH.svg`.
- Design compartilhado no Canva: VERTH, duas páginas, texto rasterizado; consultado pelo conector Canva.
- O vetor contém duas sequências de degradê horizontal com 255 pontos. A leitura dos extremos dá carvão `#1A1A1A` e violeta `#7B2CBF`; há também um brilho violeta sobre fundo carvão.
- O SVG entregue traz retângulos de fundo branco/cinza e não se integra ao cabeçalho. O header usa um wordmark responsivo com dois arcos em degradê inspirado na assinatura original; o arquivo recebido permanece intacto em `public/images/brand/VERTH.svg`.
- Navbar: alinhada à grade da página, sem cápsula, vidro ou brilho. Item ativo marcado pelo arco da marca; ação principal em `--verth-purple` sólido. Até 860 px, os links ficam em um painel branco opaco que fecha com Esc, toque fora ou ao sair pelo teclado.
- O arquivo não declara de forma legível uma família tipográfica. Tratar tipografia abaixo como escolha de interface, não como fonte oficial da marca.

## Paleta

| Token | Valor | Uso |
| --- | --- | --- |
| `--verth-bg` | `#FFFFFF` | Fundo principal branco. |
| `--verth-bg-alt` | `#EAEAEA` | Cinza do arquivo do cliente; só apoio. |
| `--verth-card` | branco → branco 72% | Superfície de cards e painéis, com `--verth-card-shadow`. |
| `--verth-purple` / `--verth-accent` | `#7B2CBF` | Ação principal, links, ícones e textos de destaque. |
| `--verth-purple-deep` | `#512078` | Início dos degradês da marca e traços técnicos. |
| `--verth-lilac` | `#C77DFF` | Somente decoração: não tem contraste para texto no claro. |
| `--verth-text` | `#121214` | Texto principal. |
| `--verth-muted` | `#4F4D56` | Texto secundário. |
| `--verth-subtle` | `#5B5962` | Legendas e metadados. |

O tema claro foi pedido pelo cliente e substitui a versão escura (referência: commit `6d1b274`). A migração alterou cores; layout, cards e movimento aprovados foram mantidos. Linhas, malha de pontos e brilho do cursor também são tokens em `src/styles/tokens.css`; não fixar cores de superfície nos componentes.

## Degradês

O vetor contém um degradê horizontal de carvão para violeta e a versão inversa, além de uma área de luz violeta difusa sobre o carvão. Para a interface, usar a transição de forma contida: uma aurora radial no hero ou um destaque em uma seção, mantendo texto e CTA com contraste sólido.

```css
background: linear-gradient(105deg, #512078, #7B2CBF);
background: radial-gradient(ellipse at 70% 40%, rgb(123 44 191 / 12%), transparent 55%);
```

Os valores intermediários dos exemplos são tratamento de interface, não pontos exatos do vetor. Evitar espalhar gradientes por todos os cartões ou por textos longos.

## Tipografia

- Usar inicialmente `Inter`, com fallback para `Aptos`, `Segoe UI Variable`, `Segoe UI` e fontes de sistema, priorizando uma aparência geométrica e carregamento imediato.
- Preferir títulos curtos, fortes e com poucas linhas; corpo com pelo menos `16px` e altura de linha confortável.
- Fonte de marca oficial: não identificada no ativo recebido; perguntar ao cliente antes de definir uma família externa.

## Interface e comportamento

- Direção visual: engenharia contemporânea, precisa e editorial; usar branco, violeta e áreas de respiro.
- Navbar enxuta inspirada na hierarquia da Linear: marca, categorias principais e CTA secundário contornado.
- Cabeçalho fixo com vidro branco (`rgba(255, 255, 255, 0.85)`), desfoque de 14px, raio de 14px, sombra suave e CTA contornado em violeta.
- Hero explica VERTH em uma frase, com ação para explorar serviços e ação para conversar; os dois arcos percorrem a planta, um edifício em L se monta em cascata e os arcos estacionam sob o nome. Em seguida, o prédio se recolhe à planta e se constrói no fundo, conforme a rolagem: Projetos ergue fundação e pódio; Serviços, estrutura e fachada; Sobre, os terraços; e, em Contato, o prédio pronto pousa sobre o painel. A obra é plano de fundo e fica à direita: os títulos de Projetos e Serviços abrem espaço ao lado dela, os cards deslizam por cima e o traço clareia aos poucos sob o conteúdo (`UNDER_CONTENT`). Em telas de até 900 px ela fica abaixo do título e quase some sob o texto. No fim, desliza para o centro. Câmera e tempos em `src/scripts/building/states.ts`, peças em `geometry.ts` e avanço por seção em `UNTIL` e `BESIDE_TITLE` (`scene.ts`).
- Arcos: superior de carvão a violeta; inferior de violeta a carvão. Não usar lilás no logo.
- Movimento de cursor e parallax devem ter limites pequenos e ser desativados com `prefers-reduced-motion`; em toque, a arte permanece estática e legível.
- Catálogo organizado por categoria/serviço; cada item conduz ao WhatsApp do engenheiro com o nome do serviço pré-preenchido.
- Portfólio grande e visual. Imagens podem iniciar em escala de cinza e revelar cor em hover/foco. Em telas sem hover, exibir em cor desde o início.
- Usar fotos autorizadas e não transformar os exemplos em alegações de obras concluídas.
- Sem animação necessária para entender o conteúdo; respeitar `prefers-reduced-motion`.
- Manter conteúdo navegável sem JavaScript e foco visível para teclado.

## Acessibilidade e responsividade

- Contraste de texto normal mínimo de 4.5:1.
- Alvos interativos de pelo menos 44×44px.
- Não comunicar uma ação só por cor ou hover.
- Verificar layout em 375px, 768px, 1024px e 1440px, sem rolagem horizontal.
- `alt` descritivo para fotos de projetos; `alt=""` para imagens decorativas.
