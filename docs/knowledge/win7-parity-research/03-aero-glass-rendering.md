# 03 - Aero Glass: como o DWM renderiza de verdade e como aproximar na web

> Pesquisa para reconstrução 1:1 da UI do Windows 7. Foco em números verificáveis, não em adjetivos.
> Data da coleta: 2026-12-13. Todo valor numérico traz a fonte (`[S1]`...) ou a marca **UNVERIFIED**.
> Convenção de confiança: **alta** (documentação primária ou código-fonte citado), **média** (fonte secundária que cita primária), **baixa** (medição de terceiro, fórum, sem reprodutibilidade).

---

## TL;DR

1. O vidro do Aero não é CSS nem tema: é composição do `dwm.exe`. O app só marca a região (`DwmExtendFrameIntoClientArea` ou `DwmEnableBlurBehindWindow`) e pinta alpha 0; o DWM aplica blur, grayscale, tint e reflexo. **Nenhum peso de cor, raio de blur, textura de reflexo ou opacidade padrão foi publicado pela Microsoft** [S5][S9].
2. O blur do Windows 7 é **Gaussiano com sigma = 3,0 px** a 96 DPI, raio de kernel `ceil(2.3 * sigma) = 7 px`, 15 amostras comprimidas em **8 taps bilineares** por passe, separável (H depois V). Isso vem de engenharia reversa do bytecode do shader do `dwmcore`, espelhada no OpenGlass [S11][S12][S13]. **Confiança alta** para o algoritmo, média para o valor exato de sigma como "o" valor do Win7 (o próprio OpenGlass fixa 3 px no renderizador D3D).
3. Como `blur()` em CSS **é** `stdDeviation` do filtro gaussiano (`blur(3px)` = sigma 3) [S16], a receita fiel é `backdrop-filter: blur(3px)` + tint ciano `#74B8FC` com alpha ~42%, não os 12-20 px de "glassmorphism" que a maioria dos clones usa.
4. O que quebra a paridade não é o blur: é a **camada de colorização** (tint + afterglow em tons de cinza + blur balance, na ordem do shader) e o **reflexo diagonal** ("aero stripes"), ambos sem números oficiais [S13].
5. Métricas de frame: caption de **21 px** (Win7, `AeroStyle.xml`) ou 22 px (`WindowMetrics` = -330/15), **padded border 4 px**, raio de canto Win7 **6 px** (OpenGlass) ou 12 (glass8, unidade ambígua), glow de texto **10-15 px**. Botões de caption do Win7: **UNVERIFIED** (Win8 medido: 26x20 e 45x20; Win10: 45x29).
6. Irreproduzível no browser: blur do desktop inteiro e de janelas nativas atrás da página, colorização derivada do wallpaper pelo DWM, ClearType sobre vidro (o próprio Aero usa grayscale + glow), Aero Peek/Flip 3D (thumbnails do compositor), e a quantização 8-bit por passe do shader PS 2.0.
7. Receita e tolerância de diff no fim do documento. Resumo: se o wallpaper está no DOM, `backdrop-filter` reproduz o Aero fielmente; se o conteúdo por trás é externo à página, você está imitando, não reproduzindo.

---

## 1. Escopo e método

O que foi pesquisado: documentação Microsoft (DWM, blur behind, theme metrics, `DrawThemeTextEx`), engenharia reversa pública (glass8 / Big Muscle, OpenGlass / ALTaleX531, DWMBlurGlass), medições de fórum, e a especificação web (`backdrop-filter`, `filter`, SVG).

O que **não** existe publicamente: os pesos numéricos do blend de colorização, o raio de blur declarado pela Microsoft, a textura de reflexo, a opacidade padrão da moldura, as dimensões dos botões de caption do Win7 em documento oficial.

Regra aplicada: número sem fonte virou **UNVERIFIED**, inclusive quando "todo mundo sabe". Duas fontes discordantes aparecem como conflito explícito, não como média.

---

## 2. O pipeline real

### 2.1 Composição

Desde o Vista, janela não desenha na tela: desenha em superfície off-screen em VRAM e o DWM compõe o frame final [S1]. É esse modelo que permite blur atrás da moldura, thumbnails ao vivo, Flip 3D e transições 3D [S1][S7].

Consequência prática para quem replica: no Windows 7, **o vidro vê o que está atrás da janela na composição final**, inclusive outras janelas e o desktop. No browser, `backdrop-filter` vê apenas o que está atrás do elemento **dentro da página**, limitado pelo backdrop root [S17]. É a diferença conceitual central, e ela explica 90% dos clones que "parecem mas não são".

### 2.2 O que o aplicativo controla (e o que ele não controla)

Duas APIs, nenhuma delas pinta blur:

| API | O que faz | Observação |
| --- | --- | --- |
| `DwmExtendFrameIntoClientArea(hwnd, MARGINS)` | estende a moldura (vidro) para dentro da área cliente | margem `-1` = moldura inteira; app pinta alpha 0 na região |
| `DwmEnableBlurBehindWindow(hwnd, DWM_BLURBEHIND)` | marca região do cliente para blur atrás | `hRgnBlur = NULL` = janela inteira; `DWM_BB_BLURREGION` para sub-região [S3][S4] |

Fatos documentados que importam para a réplica:

- `DwmEnableBlurBehindWindow` **deixou de produzir blur a partir do Windows 8** ("style change in the way windows are rendered") [S3]. Ou seja, todo "Aero no Win10/11" é reimplementação de terceiro.
- Chamar antes de `BeginPaint` para o efeito aparecer no primeiro paint [S3].
- Alpha 255 em superfície com blur vira transparência aditiva: quem pinta texto preto puro sobre vidro obtém texto ilegível, porque preto GDI em frame estendido é alpha 0 [S9].
- O shader do DWM é **Pixel Shader 2.0 customizado** rodando na GPU, por isso o custo baixo em 2007 [S10].

### 2.3 O blur: algoritmo exato

Engenharia reversa do bytecode do `dwmcore` do Windows 7, reproduzida no OpenGlass [S12][S13]:

```
filterRadius = ceil(sigma * 2.3)                     // sigma=3 -> 7
inputCount   = 2*radius + 1                          // 15 amostras
w[i]         = exp(-(i-radius)^2 / (2*sigma^2))       // gaussiana, não normalizada
// pares (0,1), (2,3)... viram 1 tap bilinear:
wHw  = w[2k] + w[2k+1]
off  = (2k - radius) + w[2k+1]/wHw                    // offset em pixels
// 8 taps, pesos normalizados por sum(wHw)
```

- **Separável**: passe horizontal, depois vertical (2 x 8 taps, não 8x8).
- **sigma = 3,0 px** a 96 DPI no renderizador D3D do OpenGlass (fixo) [S13].
- No glass8, `BlurDeviation` é uma codificação histórica, **não** é sigma: `BlurAmount = min(BlurDeviation * 0.3, 250)`, default `30` -> `9`; a própria documentação avisa que "blur amount" não é intercambiável com sigma nem com raio [S13][S14].
- Bordas: o DWM precisa de margem extra de pixels ao redor da região, senão a borda do blur amostra lixo. O glass8 relata artefatos de borda ao repintar regiões parciais justamente por isso [S14]. Um `backdrop-filter` faz clamp automático na borda, o que é *melhor* que o DWM nesse ponto.

Verificação independente do valor: `Aero Glass` do Big Muscle permite `BlurDeviation` de 0 a 100+ e usuários descrevem o default como "sutil"; o OpenGlass documenta sigma 3 px e raio `ceil(2.3σ)=7`, coerente com a aparência do Win7 (vidro suave, não leitoso) [S12][S13][S14].

### 2.4 Colorização: a parte que ninguém documentou

O DWM guarda a colorização em registry (`HKCU\Software\Microsoft\Windows\DWM`):

| Valor | Papel | Default Win7 |
| --- | --- | --- |
| `ColorizationColor` | cor base do vidro, `0xAARRGGBB` | `0x6B74B8FC` = `#74B8FC` com alpha `0x6B` = 42% [S6][S15] |
| `ColorizationAfterglow` | cor do "brilho" | mesma família de azul [S15] |
| `ColorizationColorBalance` | peso do tint | 8 em um dump de usuário, 43 em outro contexto [S15][S13] - **conflito** |
| `ColorizationBlurBalance` | peso do blur "puro" | 49 [S13] |
| `ColorizationAfterglowBalance` | peso do afterglow em tons de cinza | 43 (default no código do OpenGlass) [S13][S12] |

A cadeia reconstruída a partir do shader (resposta aceita por quem desmontou o bytecode, ALTaleX531) [S13]:

```
backdrop -> gaussian_blur -> blurred
blurred  -> greyscale    -> grey
out = balanced_color
    + grey  * (afterglow  * afterglowBalance)
    + blurred * blurBalance
```

Ou seja: **o afterglow não é uma cor somada por cima, é a versão em tons de cinza do blur multiplicada pela cor de afterglow e pelo peso**. Isso é o que dá o aspecto "prateado leitoso" nas áreas claras e o azul nas escuras. Quem replica só com `background: rgba(tint, .4)` acerta o tom médio e erra o contraste local.

O DWMBlurGlass descreve o mesmocomo camada `normal` de baixa opacidade sobre uma camada `multiply` [S13]. A ordem relativa (multiply embaixo, normal em cima) é o que faz o vidro escurecer fundos claros em vez de lavar tudo.

Confiança: **média**. É engenharia reversa de terceiro, sem publicação Microsoft. Trate como hipótese de trabalho e valide por diff contra screenshots reais.

### 2.5 Reflexo ("aero stripes") e parallax

- O vidro do Win7 tem um reflexo diagonal sutil na barra de título, herdado do Vista. O glass8 implementou como "glass reflection (aero stripes only)" controlado por `ColorizationGlassReflectionIntensity` [S14].
- No OpenGlass: `ColorizationGlassReflectionIntensity` 0-100% (default 0 na ferramenta), `ColorizationGlassReflectionParallaxIntensity` default **13%** (0% = ancorado na tela, 100% = segue a janela) e política de alvos (frame, Aero Peek, Aero Snap) [S13].
- A textura (dimensões, opacidade, ângulo) **não foi publicada** e o formato do atlas muda por tema. **UNVERIFIED**.

Réplica honesta: gradiente linear branco em ângulo raso, `mix-blend-mode: screen`/`soft-light`, opacidade 0.04-0.10, posicionado nos ~40% superiores da barra, com deslocamento horizontal proporcional ao `background-position` do wallpaper (parallax).

---

## 3. Métricas do frame Aero

| Item | Valor | Fonte / confiança |
| --- | --- | --- |
| Altura da caption bar | **21 px** (Win7), 19 px (Vista), a 96 DPI | [S9], a partir de `AeroStyle.xml` / UX Guide. **Média-alta** |
| Altura da caption bar (system metric) | **22 px** (`CaptionHeight = -330`, `-330 / -15`) | [S19]. **Média** - conflita com 21 px; a diferença é entre métrica de sistema e métrica de tema |
| Padded border | **4 px** (`PaddedBorderWidth = -60`; default documentado `iPaddedBorderWidth = 4`) | [S19][S20]. **Alta** |
| Sizing border (`TMT_SIZINGBORDERWIDTH`) | 4 px no tema clássico; no Aero o padded border domina a percepção | [S20][S21]. Valor exato do `aero.msstyles`: **UNVERIFIED** |
| Frame superior total (derivado) | 21-22 px de caption + 4 px de padding = **25-26 px**, mais 1 px de contorno | **DERIVED** da soma das duas linhas acima |
| Raio de canto do vidro | **6 px** (Win7) | [S13]. O glass8 usa `RoundRectRadius` e cita "Win7 = 12" para o mesmo campo [S14]; a unidade diverge (DWORD x2 ou DPI). **Conflito, média** |
| Botão minimizar/maximizar | 26 x 20 px (Win8 medido); Win7 **UNVERIFIED** (estimativa 26-27 x 21 pelo caption de 21 px) | [S22] Win8; Win7 sem fonte |
| Botão fechar | 45 x 20 px (Win8 medido); 45 x 29 px (Win10/11) | [S22][S23]; Win7 sem fonte |
| Glifo do botão | 8x7 a 10x10 px, centralizado, branco com brilho | [S22]. **Baixa** |
| Fonte da caption | Segoe UI 9 pt = **12 px**, regular, preta | [S9]. **Alta** |
| Glow do texto sobre vidro | **~12 px** medido; amostras oficiais usam `iGlowSize = 15`; tutoriais usam 10 | [S9][S24][S25]. **Média** |
| Texto sobre vidro | grayscale antialiasing, **sem ClearType**, via `DrawThemeTextEx` + `DTT_GLOWSIZE` | [S9]. **Alta** |
| Sombra de popup (`CS_DROPSHADOW`) | retângulo deslocado **+5,+5**, `#71000000` (44% preto), banda de 5 px com multiplicadores 1, .743, .381, .124, .027, 0 | [S9] (WPF `SystemDropShadowChrome`). **Alta** para popup |
| Sombra de janela | **não publicada**; não há API para obter dimensões | [S9][S26]. **UNVERIFIED** (medição Win10: ~7 px de margem visível [S27]) |

Notas de uso:

- `TMT_SIZINGBORDERWIDTH` = 1201, `TMT_CAPTIONBARHEIGHT` = 1205, `TMT_PADDEDBORDERWIDTH` = 1210, conforme `vssym32.h`/winsafe [S21]. São IDs de propriedade; os **valores** vivem no `aero.msstyles` e mudam por DPI.
- `GetThemeSysSize` escala pela DPI do tema; `GetSystemMetrics` só escala se o processo for DPI-aware [S20]. Em réplica web, isso vira: **multiplique todas as métricas por `devicePixelRatio` normalizado para 1.0 a 96 DPI**.
- Para medir Win7 de verdade (procedimento, não número): screenshot 1:1 em VM a 96 DPI, sem sombra (PrintScreen captura sem sombra; `BitBlt` também), contar colunas até a borda do cliente. Anote DPI e tema.

---

## 4. Aproximação web

### 4.1 `backdrop-filter`: semântica exata

- `blur(<length>)` **define o desvio padrão** da gaussiana, não o raio [S16]. Logo `blur(3px)` = sigma 3 = o sigma do DWM a 96 DPI. Não existe fator de conversão a aplicar.
- `saturate()` existe porque a média gaussiana **dessatura** a imagem. O DWM compensa isso com a camada de afterglow; no CSS, `saturate(1.1-1.3)` faz papel parecido, mas não igual.
- A ordem importa: `backdrop-filter` roda antes do `background` do elemento. Para imitar DWM (blur -> tint), pinte o tint no `background`, nunca em `::before` acima do filtro.

### 4.2 Limitações estruturais (as que realmente mordem)

| Limitação | Efeito | Contorno |
| --- | --- | --- |
| **Backdrop root** [S17] | o filtro só vê até o ancestral que cria backdrop root: `html`, elemento com `filter != none`, `opacity < 1`, `mask`, etc. | manter a cadeia limpa entre wallpaper e janela; `isolation: isolate` consciente |
| Ancestral com `transform`/`filter` [S28] | cria stacking context e o blur passa a amostrar superfície vazia (efeito "não faz nada") | não animar `transform` em ancestral de vidro; animar o próprio elemento |
| Blur fora da página | impossível: não há acesso ao desktop nem a janelas nativas | wallpaper precisa ser DOM |
| Custo | kernel cresce com sigma; blur grande em área grande é caro [S29] | limitar sigma e área; `will-change` com parcimônia; testar 60 fps |
| Safari | prefixo `-webkit-` até Safari 17; sem prefixo a partir do 18 [S30] | declarar os dois |
| Firefox | suporte a partir do 103 [S30] | fallback de imagem borrada via `@supports not` [S31] |
| `url(#svg)` em `backdrop-filter` | **não interoperável**: Chromium às vezes renderiza, WebKit não [S32] | usar só funções nativas no backdrop; SVG filter fica para `filter` em cópia do conteúdo |
| `opacity()`/`drop-shadow()` no backdrop | ignorados por Chrome/Edge/Safari [S28] | não usar |

### 4.3 Alternativas e quando cada uma ganha

1. **`backdrop-filter` + wallpaper no DOM** - a única combinação que reproduz o DWM de fato, inclusive blur de janela sobre janela (cada camada amostra o resultado já borrado abaixo).
2. **`filter: url(#svg)` em cópia do conteúdo** - fidelidade de kernel (dá para reproduzir os 8 taps e a ordem blur->grayscale->multiply), mas exige duplicar DOM e sincronizar scroll; quebra acessibilidade e é frágil [S32]. Só vale se você precisar de `feColorMatrix` no backdrop.
3. **Canvas + StackBlur** - controle total (dá para implementar exatamente `exp(-x²/2σ²)`, 8 taps, e a colorização), custo de CPU/GPU e sincronização manual. Faz sentido para um "modo fidelidade" que renderiza um frame estático.
4. **SVG `feGaussianBlur` em `filter`** - mesma matemática do `blur()`, com controle de `color-interpolation-filters`; útil para o halo de texto e para o glow dos botões, não para o vidro.

### 4.4 Camadas do vidro (ordem de pintura que fecha com o DWM)

1. **blur** do backdrop (sigma 3).
2. **tint** (`#74B8FC` @ 42% no default do Win7) - muda com o tema do usuário, então fixe um valor e documente.
3. **afterglow** equivalente: véu cinza-azulado de baixa opacidade sobre áreas claras (aproxime com `linear-gradient` branco 6-10%).
4. **sheen/gradiente vertical**: topo mais claro, base levemente escura (o vidro do Win7 tem brilho no topo e afunda na base).
5. **reflexo diagonal** (aero stripes) a 4-10% de opacidade, `screen`.
6. **borda**: 1 px branco translúcido interno + 1 px escuro externo.
7. **glow externo** de foco: halo branco-azulado de 1-6 px (o "outer glow" do frame ativo).
8. **sombra** de janela (não publicada; use 0 8px 24px rgba(0,20,60,.35) como aproximação estética, não como paridade).

---

## 5. Elementos Aero além do vidro

| Elemento | O que é | Números |
| --- | --- | --- |
| Sheen/reflexo na title bar | gradiente + streaks diagonais | opacidade e ângulo **UNVERIFIED**; parallax default 13% no OpenGlass [S13] |
| Borda luminosa externa | contorno claro de 1 px + halo no frame ativo | espessura 1 px [S9]; cor do glow **UNVERIFIED** |
| Aero Peek | thumbnails ao vivo do compositor + desktop "espelhado" ao passar o mouse no Show Desktop | mecanismo = DWM thumbnails [S1][S7]; sem métricas publicadas |
| Flip 3D | empilhamento 3D das janelas (`Win+Tab`) | depende do compositor 3D [S1][S7]; não há spec de perspectiva publicada |
| Animação de minimizar/maximizar | `AnimateWindow`/DWM, 100-300 ms, "preferencialmente" 167 ou 250 ms, começando em até 50 ms | [S9] (UX Guide). **Média**; duração exata do Win7 **UNVERIFIED** |
| Hover de botão | 300 ms entrada, 200 ms saída, 100 ms press | [S9] (WPF Aero) |
| Pulso do botão default | 0->1 em 0.5 s, segura até 0.75 s, volta em 2.0 s, loop a 10 fps | [S9] |
| Sombra de janela | DWM, sem métricas públicas | [S9][S26] |
| Cursores Aero | `.cur`/`.ani` em `%SystemRoot%\cursors\aero`, mapeados no `.theme` (`Arrow`, `Hand`, `Wait` = `aero_busy.ani`, etc.) | [S33]. Tamanhos vêm de `CursorBaseSize`; 32 px é o padrão de 96 DPI. **UNVERIFIED** para o Win7 exato |
| Busy cursor | 18 frames x 50 ms = ciclo de 900 ms | [S9] (medido no Win11, não no Vista) |

---

## 6. O que NÃO é reproduzível no browser, e por quê

1. **Blur do desktop inteiro / de janelas nativas atrás da página.** `backdrop-filter` só amostra pixels dentro do backdrop root do documento [S17]. Não existe API para ler o framebuffer do compositor do SO. Se o wallpaper não está no DOM, não há o que borrar.
2. **Colorização derivada do wallpaper.** O Win7 escolhe a cor automática a partir do wallpaper e da saturação; a fórmula não é pública. No browser você teria que amostrar a imagem em canvas e reproduzir o heurístico - aproximação, não paridade.
3. **ClearType.** Texto sobre vidro no Aero é grayscale AA com glow, justamente porque subpixel não faz sentido sobre superfície translúcida [S9]. No browser, `-webkit-font-smoothing: antialiased` aproxima o grayscale, mas o glow tem que ser desenhado (`text-shadow`), e o resultado nunca é idêntico ao `DrawThemeTextEx`.
4. **Aero Peek e Flip 3D.** Dependem de thumbnails ao vivo e de composição 3D do SO [S1][S7]. Dá para simular com `element.animate`/CSS 3D e snapshots estáticos, mas não é o mesmo mecanismo nem o mesmo resultado em conteúdo dinâmico (vídeo, jogos).
5. **Quantização 8-bit por passe.** O shader PS 2.0 do DWM processa em faixas de 8 bits por passe, o que produz banding específico em gradientes. `backdrop-filter` moderno trabalha em precisão maior; para "igual", você teria que *adicionar* banding, não remover.
6. **Métricas por DPI do frame.** O DWM arredonda bordas e caption por monitor/DPI; a réplica web escala por CSS px e vai divergir 1-2 px em telas fracionárias. Aceite ou trave em DPR 1.

---

## 7. Receita CSS recomendada + tolerância de diff esperada

### 7.1 Nível A - fiel ao DWM (recomendado para paridade)

```css
/* Frame Aero fiel: sigma 3 (igual ao DWM a 96 DPI), tint default do Win7. */
.aero-frame {
  --aero-tint: 116 184 252;         /* #74B8FC, default ColorizationColor */
  --aero-tint-a: 0.42;              /* alpha 0x6B = 107/255 */
  --aero-caption: 21px;             /* caption bar Win7 */
  --aero-radius: 6px;

  position: relative;
  isolation: isolate;               /* backdrop root próprio, cadeia limpa */
  border-radius: var(--aero-radius);
  border: 1px solid rgb(255 255 255 / 0.55);
  box-shadow:
    inset 0 1px 0 rgb(255 255 255 / 0.85),   /* borda luminosa interna */
    inset 0 -1px 0 rgb(255 255 255 / 0.18),
    0 0 0 1px rgb(0 0 0 / 0.35),             /* contorno escuro externo */
    0 8px 24px rgb(0 20 60 / 0.35);          /* sombra: aproximação, não paridade */

  /* ordem DWM: blur do backdrop, depois tint */
  background:
    linear-gradient(180deg,
      rgb(255 255 255 / 0.42) 0%,
      rgb(255 255 255 / 0.10) 38%,
      rgb(255 255 255 / 0.04) 62%,
      rgb(255 255 255 / 0.16) 100%),
    rgb(var(--aero-tint) / var(--aero-tint-a));

  backdrop-filter: blur(3px) saturate(1.15) brightness(1.04);
  -webkit-backdrop-filter: blur(3px) saturate(1.15) brightness(1.04);
}

/* Reflexo diagonal (aero stripes) - geometria é aproximação, opacidade é livre. */
.aero-frame::before {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: inherit;
  pointer-events: none;
  background: linear-gradient(
    115deg,
    rgb(255 255 255 / 0) 0%,
    rgb(255 255 255 / 0.09) 18%,
    rgb(255 255 255 / 0) 34%,
    rgb(255 255 255 / 0) 56%,
    rgb(255 255 255 / 0.06) 66%,
    rgb(255 255 255 / 0) 78%
  );
  mix-blend-mode: screen;
  opacity: 0.9;
}

/* Texto de caption: grayscale + glow, nunca preto puro sobre vidro. */
.aero-caption-title {
  font: 400 12px/var(--aero-caption) "Segoe UI", system-ui, sans-serif;
  color: #000;
  -webkit-font-smoothing: antialiased;
  text-shadow:
    0 0 1px rgb(255 255 255 / 0.95),
    0 0 2px rgb(255 255 255 / 0.85),
    0 0 10px rgb(255 255 255 / 0.65);   /* ~ glow 12 px do DrawThemeTextEx */
}
```

### 7.2 Nível B - "vidro visível" (quando o fundo é foto e sigma 3 desaparece)

Use sigma 6-8 e compense a dessaturação. Não é paridade, é legibilidade:

```css
.aero-frame--strong {
  backdrop-filter: blur(8px) saturate(1.35) brightness(1.06);
  -webkit-backdrop-filter: blur(8px) saturate(1.35) brightness(1.06);
}
```

### 7.3 Nível C - glassmorphism (o que a maioria dos clones faz, inclusive este projeto hoje)

`blur(14-16px) saturate(1.8)` com `rgba(255,255,255,.3-.7)`: lê como "frosted glass" de 2020, não como Aero de 2009. Serve para estética, não para diff. Se o objetivo declarado é 1:1, mantenha isso apenas em superfícies que no Win7 não eram vidro.

### 7.4 Fallback sem `backdrop-filter`

```css
@supports not (backdrop-filter: blur(3px)) {
  .aero-frame {
    background:
      linear-gradient(180deg, rgb(255 255 255 / 0.55), rgb(160 200 240 / 0.75)),
      #9fc3e8;
  }
}
```

### 7.5 Como medir se ficou igual (teste de aceitação)

Não compare "no olho". Três medições objetivas:

1. **PSF do blur.** Desenhe um degrau (metade preta, metade branca) atrás do vidro. Para gaussiana, a transição 10%-90% tem largura `2.563 * sigma` px (**DERIVED** da função erro). Com sigma 3: **7,7 px**. Meça a largura e compare; erro > 15% significa sigma errado.
2. **DeltaE2000 médio na região do frame** entre screenshot do Win7 e sua renderização, com o mesmo wallpaper e mesma posição de janela. Proposta de limiar (do autor, sem fonte): **<= 2,0 = paridade**, 2,0-4,0 = próximo, > 4,0 = outra coisa. Isole a região do vidro; texto e ícones dominam o erro se você medir a janela inteira.
3. **Perfil vertical de luminância** em uma coluna no meio da caption bar, do topo até o cliente. O Aero tem topo claro, queda e leve recuperação na base. Compare a curva (5-7 amostras), não só a média: é o que separa "vidro" de "retângulo translúcido".

Tolerâncias esperadas por dimensão, na prática:

| Dimensão | Esperado | Por quê |
| --- | --- | --- |
| tom médio do vidro | 1-3 níveis RGB | tint e balances são reproduzíveis |
| contraste local (áreas claras vs escuras) | 5-15 níveis | afterglow em grayscale não é 1:1 sem shader |
| blur de borda | 1-2 px | kernel DWM é 8 taps com offsets fracionários; CSS usa gaussiana completa |
| reflexo diagonal | 20-50% de erro relativo | textura original **UNVERIFIED** |
| glow de texto | visualmente próximo, nunca idêntico | `DrawThemeTextEx` vs `text-shadow` |
| sombra de janela | não comparável | sem métrica publicada |

---

## 8. Tabela de fontes

| ID | Fonte | O que sustenta |
| --- | --- | --- |
| S1 | [Desktop Window Manager - Win32 apps](https://learn.microsoft.com/en-us/windows/win32/dwm/dwm-overview) | composição off-screen, glass, Flip/Flip3D, DWM como serviço |
| S3 | [DwmEnableBlurBehindWindow (dwmapi.h)](https://learn.microsoft.com/en-us/windows/win32/api/dwmapi/nf-dwmapi-dwmenableblurbehindwindow) | semântica da API, nota "a partir do Win8 não produz blur" |
| S4 | [DWM Blur Behind Overview](https://learn.microsoft.com/en-us/windows/win32/dwm/blur-ovw) | blur por região, `hRgnBlur = NULL`, exemplo de código |
| S5 | [Aero Glass: Create Special Effects With the DWM (MSDN Magazine 2007)](https://learn.microsoft.com/en-us/archive/msdn-magazine/2007/april/aero-glass-create-special-effects-with-the-desktop-window-manager) | `DWM_BLURBEHIND`, `DwmExtendFrameIntoClientArea`, uso de região |
| S6 | [Theme file format](https://learn.microsoft.com/en-us/windows/desktop/Controls/themesfileformat-overview) (via S9) | `ColorizationColor` default `0x6B74B8FC` |
| S7 | [Windows Aero - Wikipedia](https://en.wikipedia.org/wiki/Windows_Aero) | Peek/Flip 3D/thumbnails, cursores Aero, botões maiores no Win7 |
| S9 | [Aero - libwinui](https://libwinui.com/background/themes/aero) | caption 21/19 px, padded border 4, fonte 9 pt, glow ~12 px, `DTT_GLOWSIZE`, sombra de popup WPF, tabela de motion; cita `AeroStyle.xml` e WPF `PresentationFramework.Aero` |
| S10 | [DWM's use of DirectX, GPUs, and hardware acceleration (Greg Schechter)](https://learn.microsoft.com/en-us/archive/blogs/greg_schechter/dwms-use-of-directx-gpus-and-hardware-acceleration) | blur por pixel shader PS 2.0 customizado |
| S11 | [OpenGlass.dcomp (ALTaleX531)](https://github.com/ALTaleX531/OpenGlass.dcomp) | `BlurDeviation` = desvio padrão, default 30 = sigma 3.0; `RoundRectRadius` Win7 |
| S12 | [OpenGlass - Configuration and registry reference](https://github.com/ALTaleX531/OpenGlass/wiki/Configuration-and-registry-reference) | `BlurAmount = min(BlurDeviation*0.3,250)`; sigma 3 px fixo no D3D; `RoundRectRadius` 6; reflexo/parallax; policies |
| S13 | [DWMBlurGlass discussion #195 - Research into Windows 7 colorization](https://github.com/Maplespe/DWMBlurGlass/discussions/195) | cadeia do shader (blur -> greyscale -> multiply -> add), pesos 43/49, multiply+normal |
| S14 | [Aero Glass changelog (glass81/glass8)](https://glass81.github.io/out/changelog80.txt) e [features](https://www.glass8.eu/features) | `BlurDeviation` default 30, `GlassTransparency` 64/175, `RoundRectRadius` Win7=12, glass reflection, artefatos de borda por margem de blur |
| S15 | [Stack Overflow - Disabling the Aero Blur from the Windows 7 taskbar](https://stackoverflow.com/questions/16024678/disabling-the-aero-blur-from-the-windows-7-taskbar-using-c) e [tweaks.com - Windows 7 DWM Registry Keys](https://tweaks.com/windows/39465/windows-7-dwm-registry-keys) | valores de `Colorization*` no registry |
| S16 | [MDN - blur() CSS function](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/filter-function/blur) | `blur()` = `stdDeviation` da gaussiana |
| S17 | [MDN - backdrop-filter](https://developer.mozilla.org/en-US/docs/Web/CSS/backdrop-filter) | definição de backdrop root e lista de filtros |
| S19 | [Windows Title Bar and Border Padding Registry Path](https://salivity.github.io/regedit/article/windows-title-bar-and-border-padding-registry-path) | `CaptionHeight=-330` -> 22 px, `PaddedBorderWidth=-60` -> 4 px |
| S20 | [NONCLIENTMETRICS (winuser.h)](https://learn.microsoft.com/en-us/windows/win32/api/winuser/ns-winuser-nonclientmetricsw) e [GetThemeSysSize](https://learn.microsoft.com/en-us/windows/win32/api/uxtheme/nf-uxtheme-getthemesyssize) | `iPaddedBorderWidth` default 4, escala por DPI |
| S21 | [Property Identifiers (vssym32)](https://learn.microsoft.com/en-us/windows/win32/controls/property-typedefs) e [winsafe consts.rs](https://rodrigocfd.github.io/winsafe/src/winsafe/uxtheme/co/consts.rs.html) | IDs `TMT_SIZINGBORDERWIDTH` 1201, `TMT_CAPTIONBARHEIGHT` 1205, `TMT_PADDEDBORDERWIDTH` 1210 |
| S22 | [UX StackExchange - Correct window dimensions](https://ux.stackexchange.com/questions/51777/correct-window-dimensions) | medição Win8: title bar 29 px (22 maximizado), botões 26x20, close 45x20, glifo ~8x7 |
| S23 | [Reddit r/shutterencoder](https://reddit.com/r/shutterencoder/comments/1elf96e/nonstandard_title_bar) e [Stardock - Windows Title Bar Heights](https://forums.stardock.com/513237/windows-title-bar-heights) | Win10/11: 45x29 e title bar 30 px (23 maximizado) |
| S24 | [Custom Window Frame Using DWM (Microsoft)](https://learn.microsoft.com/en-us/windows/win32/dwm/customframe) | amostra oficial com `DTT_GLOWSIZE` e `iGlowSize = 15` |
| S25 | [AutoIt - DrawThemeTextEx glowing text](https://www.autoitscript.com/forum/topic/105123-how-do-i-use-drawthemetextex-to-get-glowing-text-on-aero-glass) | uso típico `iGlowSize = 10` |
| S26 | [Stack Overflow - Get drop shadow dimensions of window](https://stackoverflow.com/questions/12744117/get-drop-shadow-dimensions-of-window) | não há API; sombra só por screenshot |
| S27 | [Stack Overflow - DwmGetWindowAttribute EXTENDED_FRAME_BOUNDS](https://stackoverflow.com/questions/49002910/why-does-dwmgetwindowattribute-with-dwmwa-extended-frame-bounds-behave-unexpectede) | diferença de ~7 px atribuída à sombra (Win10) |
| S28 | [CSS Backdrop Filter: Browser Support, Filters, Limitations](https://www.testmuai.com/learning-hub/css-backdrop-filter-browser-support) | ancestral com transform/filter quebra o backdrop; `opacity()`/`drop-shadow()` ignorados |
| S29 | [CSS backdrop-filter: blur, saturate, performance fallbacks](https://www.mironsoft.de/en/blog/css-backdrop-filter-frosted-glass-effects) | custo cresce com o quadrado do raio |
| S30 | [caniuse - css-backdrop-filter](https://caniuse.com/css-backdrop-filter) e [web.dev - backdrop-filter](https://web.dev/articles/backdrop-filter) | Chrome 76, Edge 79, Firefox 103, Safari 18 sem prefixo |
| S31 | [web.dev - Create OS-style backgrounds with backdrop-filter](https://web.dev/articles/backdrop-filter) | fallback com `@supports not` |
| S32 | [w3c/svgwg issue #1142](https://github.com/w3c/svgwg/issues/1142) e [mdn/browser-compat-data #24110](https://github.com/mdn/browser-compat-data/issues/24110) | `backdrop-filter: url(#svg)` não interoperável (WebKit) |
| S33 | [Windows 7 .theme file (Deskmodder wiki)](https://www.deskmodder.de/wiki/index.php?title=Windows_7_.theme_Datei_bearbeiten) | mapeamento de cursores `cursors\aero\*`, `Transparency=1`, `ColorizationColor` |

---

## 9. UNVERIFIED (o que falta medir)

| Item | Estado | Como resolver |
| --- | --- | --- |
| Dimensões exatas dos botões de caption do **Win7** (largura de min/max e de close, offsets do glifo) | **UNVERIFIED**; Win8 medido e Win10 medido, Win7 não | VM Win7 96 DPI, screenshot 1:1, contar px na caption; ou `GetThemeRect` de `WP_MINBUTTON`/`WP_CLOSEBUTTON` num Win7 real |
| `TMT_SIZINGBORDERWIDTH` real do `aero.msstyles` | **UNVERIFIED** | `GetThemeMetric(hTheme, ..., WP_FRAMELEFT, ..., TMT_SIZINGBORDERWIDTH, ...)` no Win7 |
| Opacidade padrão da moldura / alpha do tint além do `0x6B` do default | **UNVERIFIED** (default documentado só para a cor) | varrer `ColorizationColorBalance` 0-100 e medir alpha efetivo por screenshot |
| Pesos de colorização "de fábrica" | **CONFLITO**: 43/49 (comunidade) vs 8 no `ColorizationColorBalance` de um dump | comparar `HKCU\...\DWM` de instalação limpa Win7 SP1 |
| Textura do reflexo (dimensões, opacidade, ângulo) | **UNVERIFIED** | extrair do stream do `aero.msstyles` (`DWM Window > Reflections`) |
| Sigma do blur em DPI > 96 | **UNVERIFIED** (assume-se proporcional à DPI) | medir PSF em VM a 144 DPI |
| Duração da animação de minimizar/maximizar no Win7 | **UNVERIFIED** (UX Guide dá 100-300 ms como faixa) | capturar a 60/120 fps e contar frames |
| Métricas da sombra de janela | **UNVERIFIED** e sem API | medir alpha por screenshot com fundo conhecido |
| Raio de canto: 6 vs 12 | **CONFLITO** entre OpenGlass e glass8 | medir o arco na caption de um screenshot 1:1 |
| Tamanho base dos cursores Aero | **UNVERIFIED** para o Win7 (32 px é o default de 96 DPI em geral) | ler `CursorBaseSize` em instalação limpa |

---

## 10. Recomendação final

Para paridade: **sigma 3, tint `#74B8FC` a 42%, caption 21 px, padded 4 px, raio 6 px, texto 12 px com glow**, e trate a colorização (afterglow em grayscale) como o parâmetro que você ajusta por último, comparando com screenshot real, porque é o único sem número publicado.

Para estética: os 14-16 px de blur com `saturate(1.8)` que o projeto usa hoje entregam "vidro de 2020" e são incompatíveis com diff contra o Win7. Escolha um dos dois e registre a escolha; misturar os dois é o que produz aquele resultado "quase Aero" que ninguém consegue apontar o que está errado.
