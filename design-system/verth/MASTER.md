# Sistema visual VERTH

## Fonte da identidade

- Arte original compartilhada pelo cliente: `public/images/brand/VERTH.svg`.
- Design compartilhado no Canva: VERTH, duas páginas, texto rasterizado; consultado pelo conector Canva.
- O vetor contém duas sequências de degradê horizontal com 255 pontos. A leitura dos extremos dá carvão `#1A1A1A` e violeta `#7B2CBF`; há também um brilho violeta sobre fundo carvão.
- O arquivo não declara de forma legível uma família tipográfica. Tratar tipografia abaixo como escolha de interface, não como fonte oficial da marca.

## Paleta

| Token | Valor | Uso |
| --- | --- | --- |
| `--verth-ink` | `#1A1A1A` | Fundo principal e superfícies escuras. |
| `--verth-purple` | `#7B2CBF` | Ação principal, links de destaque e detalhes de marca. |
| `--verth-purple-deep` | `#512078` | Variação de apoio para estados e profundidade. |
| `--verth-white` | `#F7F5FA` | Texto sobre carvão e superfície clara de apoio. |
| `--verth-muted` | `#B8B2C2` | Texto secundário em superfícies escuras. |

Os dois primeiros valores vêm do SVG. Os três tokens restantes são neutros/tons derivados para uso de interface, não cores adicionais declaradas como oficiais no arquivo da marca. Validar contraste sempre que o roxo for usado como fundo de botão ou em texto pequeno.

## Degradês

O vetor contém um degradê horizontal de carvão para violeta e a versão inversa, além de uma área de luz violeta difusa sobre o carvão. Para a interface, usar a transição de forma contida: uma aurora radial no hero ou um destaque em uma seção, mantendo texto e CTA com contraste sólido.

```css
background: linear-gradient(105deg, #1A1A1A 8%, #31183F 58%, #7B2CBF 100%);
background: radial-gradient(ellipse at 70% 40%, rgb(123 44 191 / 32%), transparent 55%);
```

Os valores intermediários dos exemplos são tratamento de interface, não pontos exatos do vetor. Evitar espalhar gradientes por todos os cartões ou por textos longos.

## Tipografia

- Usar inicialmente uma sans-serif de sistema, priorizando boa renderização e carregamento imediato.
- Preferir títulos curtos, fortes e com poucas linhas; corpo com pelo menos `16px` e altura de linha confortável.
- Fonte de marca oficial: não identificada no ativo recebido; perguntar ao cliente antes de definir uma família externa.

## Interface e comportamento

- Direção visual: engenharia contemporânea, precisa e editorial; usar carvão, violeta e áreas de respiro.
- Navbar enxuta inspirada na hierarquia da Linear: marca, categorias principais e um CTA primário.
- Hero explica VERTH em uma frase, com ação para explorar serviços e ação para conversar.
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
