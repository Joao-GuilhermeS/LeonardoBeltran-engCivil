# Sistema visual VERTH

## Fonte da identidade

- Arte original compartilhada pelo cliente: `public/images/brand/VERTH.svg`.
- Design compartilhado no Canva: VERTH, duas páginas, texto rasterizado; consultado pelo conector Canva.
- O vetor contém duas sequências de degradê horizontal com 255 pontos. A leitura dos extremos dá carvão `#1A1A1A` e violeta `#7B2CBF`; há também um brilho violeta sobre fundo carvão.
- O SVG entregue traz retângulos de fundo branco/cinza e perde contraste no cabeçalho escuro. O header usa um wordmark responsivo com dois arcos em degradê inspirado na assinatura original; o arquivo recebido permanece intacto em `public/images/brand/VERTH.svg`.
- O arquivo não declara de forma legível uma família tipográfica. Tratar tipografia abaixo como escolha de interface, não como fonte oficial da marca.

## Paleta

| Token | Valor | Uso |
| --- | --- | --- |
| `--verth-carbon` | `#121212` | Fundo principal. |
| `--verth-ink` | `#1A1A1A` | Superfície escura secundária. |
| `--verth-surface` | `#1E1E22` | Cards, painéis e superfícies elevadas. |
| `--verth-purple` | `#7B2CBF` | Ação principal, links de destaque e detalhes de marca. |
| `--verth-purple-deep` | `#512078` | Variação de apoio para estados e profundidade. |
| `--verth-lilac` | `#C77DFF` | Realce luminoso e gradiente de texto. |
| `--verth-text` | `#F5F5F7` | Texto principal sobre fundos escuros. |
| `--verth-muted` | `#A1A1AA` | Texto secundário em superfícies escuras. |
| `--verth-subtle` | `#71717A` | Legendas e metadados com contraste adequado ao contexto. |

Os dois primeiros valores vêm do SVG. Os três tokens restantes são neutros/tons derivados para uso de interface, não cores adicionais declaradas como oficiais no arquivo da marca. Validar contraste sempre que o roxo for usado como fundo de botão ou em texto pequeno.

## Degradês

O vetor contém um degradê horizontal de carvão para violeta e a versão inversa, além de uma área de luz violeta difusa sobre o carvão. Para a interface, usar a transição de forma contida: uma aurora radial no hero ou um destaque em uma seção, mantendo texto e CTA com contraste sólido.

```css
background: linear-gradient(105deg, #1A1A1A 8%, #31183F 58%, #7B2CBF 100%);
background: radial-gradient(ellipse at 70% 40%, rgb(123 44 191 / 32%), transparent 55%);
```

Os valores intermediários dos exemplos são tratamento de interface, não pontos exatos do vetor. Evitar espalhar gradientes por todos os cartões ou por textos longos.

## Tipografia

- Usar inicialmente `Inter`, com fallback para `Aptos`, `Segoe UI Variable`, `Segoe UI` e fontes de sistema, priorizando uma aparência geométrica e carregamento imediato.
- Preferir títulos curtos, fortes e com poucas linhas; corpo com pelo menos `16px` e altura de linha confortável.
- Fonte de marca oficial: não identificada no ativo recebido; perguntar ao cliente antes de definir uma família externa.

## Interface e comportamento

- Direção visual: engenharia contemporânea, precisa e editorial; usar carvão, violeta e áreas de respiro.
- Navbar enxuta inspirada na hierarquia da Linear: marca, categorias principais e CTA secundário contornado.
- Cabeçalho fixo com vidro escuro (`rgba(26, 26, 26, 0.75)`), desfoque de 12px, linha inferior sutil e CTA contornado com brilho violeta.
- Hero explica VERTH em uma frase, com ação para explorar serviços e ação para conversar; usa aurora radial, desenho técnico abstrato, entrada escalonada e profundidade 3D sutil.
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
