# 04 - Harness de paridade visual: oráculos sem Windows

Pesquisa conduzida em 2026-12-13. Escopo: medir fidelidade de uma reimplementação CSS (7.css neste
repo) contra a aparência do Windows 7 **sem executar Windows 7 em lugar nenhum**. Todo valor,
flag e comando abaixo foi conferido em fonte primária e está citado na seção 9; o que não foi,
está marcado UNVERIFIED na seção 8.

---

## TL;DR

1. **Não existe "ground truth rodando", existem três oráculos de qualidade decrescente.**
   O1 = bitmap do tema (melhor), O2 = screenshot publicado (médio), O3 = spec numérica publicada
   (bom e frequentemente o mais confiável). O harness mede contra os três e declara `unverifiable`
   quando nenhum cobre o fenômeno.
2. **"Pixel-perfect" é a métrica errada para O2.** Depois de JPEG, resize e DPI desconhecido, o
   que sobrevive é **medida discreta**: caixa, cor amostrada, espessura de borda, raio, paradas
   de gradiente. O bitmap só é comparável pixel a pixel em O1, e só em escala 1.
3. **Sprite-as-oracle é o único caminho para "exatamente como o asset".** `border-image` é a
   renderização canônica de um asset 9-slice: o browser corta em 9 regiões por
   `border-image-slice`, desenha os 4 cantos **sem escala**, e estica/repete as 4 arestas por
   `border-image-repeat`. Nenhum código próprio reproduz isso com mais fidelidade que o browser.
4. **Sprite só serve para controle de tamanho fixo com asset 9-slice.** Um botão Win7 é um bitmap
   de 75x23 que **não** se estica: para ele, o oráculo é posicionamento direto em 1:1, e a
   asserção é `box == {75, 23}`. Confundir os dois casos gera diff sem sentido.
5. **O 7.css não usa `border-image` em nenhum ponto** (verificado no `dist/7.css` v0.21.1,
   80.848 bytes): ele monta o chrome com gradientes CSS, `box-shadow` inset e data-URI. Ou seja, o
   diff contra sprite mede "gradiente vs bitmap", e isso é a informação útil - não um defeito do
   teste.
6. **Métrica discreta é mais forte que pixel diff no modo O2, e mais fraca no modo O1.** Use as
   duas, para perguntas diferentes: `pixelmatch` responde "o bitmap bate?", `expect(box)` e
   `expect(pixel)` respondem "a geometria e a cor estão certas?".
7. **Determinismo do browser é pré-requisito, não detalhe.** `deviceScaleFactor: 1`,
   `animations: "disabled"`, `caret: "hide"`, `reducedMotion: "reduce"` e `--font-render-hinting=none`
   + `--disable-lcd-text`. Medição publicada: o par de flags caiu de 39.940 px para 1.907 px de
   diferença entre dois sistemas; `--disable-font-subpixel-positioning` **piorou** (4.931 px).
8. **No mesmo ambiente a repetibilidade é 0 px.** Toda tolerância existe para absorver a diferença
   entre *este* browser e o alvo, não flakiness própria. Se você precisa de tolerância para o
   mesmo ambiente, o problema é ambiente.
9. **`unverifiable` é estado de primeira classe**, não falha: glass/blur do DWM, glow de texto
   sobre glass, ClearType (subpixel RGB) e qualquer valor que só exista dentro do `dwm.exe` não
   são reproduzíveis em área de cliente. Declarar isso é mais honesto que fingir 98% de paridade.
10. **O ledger é o produto.** Uma linha por `(componente, parte, estado, viewport, oráculo,
    asserção, tolerância, status)`, com cobertura calculável e histórico auditável.
11. **Valores-alvo existem e são citáveis.** Botão 75x23 (visível 73x21), borda `#707070`, raio
    2.75, anel interno branco de 1 px, face em 4 paradas com corte duro em 50%, hover
    `#EAF6FD`→`#A7D9F5`, pressed `#C2E4F6`/`#90CBEB`, caption 21 px no 7, scrollbar 17 px, texto
    Segoe UI 9 pt (12 px). Não invente: use a tabela da seção 3.4.
12. **Escala se detecta por âncora de tamanho conhecido**, não por chute. O botão de 75x23 é a
    régua: mediu 150x46 → 200%; mediu 94x29 → 125%. Screenshot cuja escala não fecha em
    {1.0, 1.25, 1.5, 2.0} é rejeitada como oráculo.

---

## 0. A mudança de premissa

O método antigo ("capturar do sistema real e comparar") não está disponível. O substituto não é
"comparar com a memória" nem "confiar no 7.css": é **triangular três oráculos independentes** e
marcar o que nenhum cobre.

| Tier | Oráculo | O que prova | Fidelidade | Custo | Uso |
|---|---|---|---|---|---|
| **O1** | Bitmap do tema (PNG com margens 9-slice) | geometria exata, cor exata, AA exato do asset | pixel, em escala 1 | baixo (asset + browser) | chrome, frames, groupbox, tooltip, track |
| **O2** | Screenshot publicado (PNG/JPEG, 96 DPI) | layout real, composição de tela, estados | medida discreta | médio (normalizar) | validação cruzada de O1/O3 |
| **O3** | Spec numérica publicada (`AeroStyle.xml`, tema WPF Aero, UX Guide) | cor, métrica, raio, paradas de gradiente | valor declarado | baixo | todo controle, inclusive os sem asset |
| **O0** | `unverifiable` | nada | - | - | glass, blur, ClearType, glow |

Regra de precedência em conflito: **O1 > O3 > O2**. Motivo empírico: o próprio material de
referência registra que o hint do Win32 diz borda de botão `#8E8F8F` enquanto WPF e screenshots da
época desenham `#707070`; e que os hints do `AeroStyle.xml` nunca foram atualizados quando os
bitmaps foram redesenhados. Spec numérica e bitmap podem discordar - o bitmap ganha quando existe.

---

## 1. O1 - Sprite-as-oracle (`border-image`)

### 1.1 Por que `border-image` é a renderização canônica

Um asset 9-slice é uma imagem com margens fixas. `border-image` faz exatamente o que o tema faz:
corta em 9 regiões e desenha cada uma com a política correta. Mecânica verificada na MDN:

| Peça | Comportamento |
|---|---|
| `border-image-slice` | 1-4 valores (top, right, bottom, left no sentido horário), px para raster, ou `%` da imagem; `fill` mantém a região central |
| 4 cantos | desenhados **sem escala**, no tamanho da slice |
| 4 arestas | escaladas conforme `border-image-repeat` |
| `border-image-repeat` | `stretch` (estica), `repeat` (tile, pode cortar), `round` (tile, pode esticar), `space` (tile, distribui espaço). Um valor = todas as arestas; dois = `[top middle bottom]` e `[left right]` |
| `border-image-width` | espessura da imagem de borda; independente de `border-width` |
| `border-image-outset` | quanto a imagem avança para fora da border-box |

Gotcha que quebra o harness silenciosamente (documentado na MDN): **alguns browsers não
renderizam a border-image se `border-style: none` ou `border-width: 0`**. O elemento oráculo
precisa de `border-style: solid` e `border-width` não-zero, mesmo quando a espessura visual vem de
`border-image-width`.

### 1.2 O elemento oráculo

```html
<!-- oracle.html: renderiza o asset, nada mais -->
<style>
  html, body { margin: 0; padding: 0; background: transparent; }
  #oracle {
    --slice: 4;             /* margens do asset em px, medidas no PNG */
    --w: 4px;               /* espessura desenhada */
    box-sizing: border-box;
    border: var(--w) solid transparent;      /* obrigatorio: sem isso a imagem nao pinta */
    border-image-source: url("/oracle/frame-active.png");
    border-image-slice: var(--slice) fill;   /* fill = mantem o centro */
    border-image-width: var(--w);
    border-image-repeat: stretch;            /* stretch | repeat | round | space */
    width: 400px;
    height: 300px;
    background: none;
  }
</style>
<div id="oracle"></div>
```

Três regras que evitam artefato:

- `border-image-width` em px absolutos, nunca `%` nem `auto`: `auto` deriva de `border-width` e
  amarra a espessura visual a uma decisão de layout.
- `background: none` no oráculo. Se o asset tiver alpha, o fundo atrás dele define o resultado;
  deixe transparente e componha você mesmo no comparador, senão você mede o branco do browser.
- Sem `transform`, sem `zoom`, sem `filter` no oráculo. Qualquer um deles reamostra a imagem e
  destrói a prova.

### 1.3 Captura e comparação

```ts
// oracle.spec.ts
import { test, expect } from "@playwright/test";
import fs from "node:fs";
import pixelmatch from "pixelmatch";
import { PNG } from "pngjs";

test("frame: sprite oracle vs CSS", async ({ page }) => {
  await page.setViewportSize({ width: 420, height: 320 });

  await page.goto("/oracle.html");
  const golden = await page.locator("#oracle").screenshot({
    animations: "disabled", caret: "hide", scale: "css",
  });

  await page.goto("/components.html");           // a implementacao real
  const actual = await page.locator("#frame-demo").screenshot({
    animations: "disabled", caret: "hide", scale: "css",
  });

  const a = PNG.sync.read(golden);
  const b = PNG.sync.read(actual);
  expect([b.width, b.height]).toEqual([a.width, a.height]);   // falha explicita, sem resize

  const diff = new PNG({ width: a.width, height: a.height });
  const n = pixelmatch(a.data, b.data, diff.data, a.width, a.height, {
    threshold: 0.0, includeAA: false,
  });
  fs.writeFileSync("artifacts/frame.diff.png", PNG.sync.write(diff));
  expect(n).toBe(0);
});
```

`locator.screenshot()` captura exatamente o bounding box do elemento; `scale: "css"` garante 1
pixel de saída por pixel CSS (mesmo que o DPR ambiente seja outro). As duas opções são da API
oficial.

### 1.4 Quando o sprite NÃO é 9-slice

| Tipo de controle | Asset | Oráculo correto | Asserção |
|---|---|---|---|
| Frame de janela, groupbox, tooltip, track de progresso | sheet 9-slice | `border-image` | pixel diff em O1 |
| Botão, checkbox 13x13, radio, seta de scrollbar, glifo de árvore | bitmap tamanho fixo | posicionamento 1:1 | **`box == {75, 23}`** + pixel diff |
| Ícone, glyph de menu | bitmap fixo | `background-image` sem escala | pixel diff + `background-size` exato |
| Face de botão esticável em largura | sheet com arestas horizontais | `border-image` só nas laterais | pixel diff no canto + `box` |

Esta tabela é a diferença entre um harness que mede algo e um que gera 4.000 px de diff porque
você esticou um bitmap de 75 px para 200 px.

### 1.5 O que o O1 mede de fato neste repo

`7.css` v0.21.1 **não contém nenhuma declaração `border-image`** (grep no `dist/7.css` inteiro:
zero ocorrências). O chrome é composto assim:

```css
/* valores reais extraidos de 7.css@0.21.1/dist/7.css */
.window      { border: 1px solid var(--w7-w-bd);            /* #000000b3 */
               box-shadow: 2px 2px 10px 1px var(--w7-w-bd), inset 0 0 0 1px #fffa; }
.window-body { background: #fff; border: 1px solid var(--w7-w-bd);
               box-shadow: 0 0 0 1px #fff9; }
.title-bar   { background: var(--w7-w-grad), var(--w7-w-bg);
               border-radius: var(--w7-w-bdr) var(--w7-w-bdr) 0 0; }  /* 3px */
button       { min-height: 23px; min-width: 75px; padding: 0 12px;
               border: 1px solid var(--w7-el-bd);                    /* #8e8f8f */
               border-radius: var(--w7-el-bdr);                      /* 3px */
               box-shadow: var(--w7-el-sd);                          /* inset 0 0 0 1px #fffc */
               background: var(--w7-el-grad); }
--w7-el-grad: linear-gradient(var(--w7-el-bg) 45%, var(--w7-el-bg-s-1) 45%, var(--w7-el-bg-s-2));
--w7-font:    9pt "Segoe UI","SegoeUI","Noto Sans",sans-serif;
```

Consequências para o harness, todas verificáveis:

- O corte duro do gradiente do 7.css está em **45%**, e a referência descreve o Aero com corte em
  **50%**. Isso é uma divergência geométrica real, detectável por asserção de gradiente sem
  nenhum screenshot de Windows.
- A borda do botão do 7.css é `#8e8f8f` (o *hint* do Win32), enquanto WPF e screenshots da época
  desenham `#707070`. Duas fontes legítimas em conflito; o ledger precisa escolher e registrar.
- O raio é 3px no 7.css contra 2.75 na referência. 0.25px não é observável em 1x, então a
  asserção deve ser `|r - 2.75| <= 0.5`, não igualdade.

Ou seja: O1 contra sprite do tema **vai** falhar em vários componentes hoje, e cada falha é uma
tarefa de paridade concreta com número. É exatamente o que se quer de um harness.

---

## 2. O2 - Screenshot-as-oracle

### 2.1 O corpus disponível

Este repo já tem 122 imagens de referência em
`docs/knowledge/windows-7-uxguide/images/` (PNG e JPEG, 194x322 até 672x544). São screenshots
reais de diálogos Win7, com procedência registrada no README do diretório. Isso é material de O2
sem custo de aquisição.

Os três problemas, e o que fazer com cada um:

| Problema | Sintoma | Tratamento |
|---|---|---|
| JPEG (ex.: `mesta-old_messagebox.jpg`) | blocos 8x8, croma subsampleado, borda "sangrando" | amostrar cor como **mediana de patch 5x5** em região plana, nunca um pixel de borda |
| Escala desconhecida | texto com 1.4x do tamanho esperado | detectar escala por âncora (2.2); rejeitar se não fechar em {1.0, 1.25, 1.5, 2.0} |
| DPI/zoom desconhecido | métricas de fonte mudam, chrome não | inferir da âncora; se ambíguo, usar só medidas relativas (proporções), nunca absolutas |
| Recompressão / resize | nitidez perdida | proibir upscale para comparação; medir no espaço nativo e comparar **razões** |

Regra dura: **screenshot que não passa no teste de âncora não entra no ledger como oráculo.** Ele
vira `unverifiable` com nota apontando o arquivo, ou é usado só como evidência qualitativa.

### 2.2 Detecção de escala por âncora

A régua é um controle de tamanho publicado e universal. Tabela de âncoras (fonte: seção 9, item 3):

| Âncora | Tamanho em 96 DPI | Serve para |
|---|---|---|
| Command button | **75 x 23** px (visível 73x21, 1 px de borda transparente) | melhor régua: aparece em quase toda screenshot de diálogo |
| Text box / combo | 23 px de altura | diálogos de formulário |
| Checkbox / radio row | 17 px de altura, glifo 13x13 | páginas de opções |
| Scrollbar | 17 px | qualquer janela com conteúdo |
| Caption bar | 21 px (Win7), 19 px (Vista); borda 4 px | frames |
| Progress bar | 160 ou 355 x 15 py | diálogos de operação |

```python
# tools/measure-anchor.py - mede altura de uma ancora e deriva a escala
import sys
from PIL import Image
import numpy as np

def measure_height(path, box, bg_tol=12):
    """box = (x1,y1,x2,y2) contendo UM controle; retorna altura em px do conteudo."""
    a = np.asarray(Image.open(path).convert("RGB"))
    x1, y1, x2, y2 = box
    crop = a[y1:y2, x1:x2]
    bg = crop[0, 0].astype(int)                      # cor de fundo = canto do crop
    d = np.abs(crop.astype(int) - bg).sum(axis=2)
    rows = np.where((d > bg_tol).any(axis=1))[0]
    return (rows[-1] - rows[0] + 1) if len(rows) else 0

KNOWN = {"button": 23, "textbox": 23, "scrollbar": 17, "caption7": 21, "checkbox": 17}

path, kind, *box = sys.argv[1:]
h = measure_height(path, tuple(int(v) for v in box))
scale = h / KNOWN[kind]
print(f"{path}: {kind} h={h}px -> scale={scale:.3f}")

for s in (1.0, 1.25, 1.5, 2.0):
    if abs(scale - s) < 0.06:
        print(f"  aceito: escala {s}")
        break
else:
    print("  REJEITADO: escala nao confere; usar so medidas relativas")
```

Uso:

```bash
python3 tools/measure-anchor.py docs/knowledge/windows-7-uxguide/images/mesta-new_messagebox.png \
        button 0 240 459 293
```

Duas ressalvas que evitam erro de método:

- **No Win7, 125%/150% escala texto e alguns elementos, não o frame inteiro de forma uniforme.**
  Por isso a âncora preferida é o botão (nasce do mesmo cálculo de DLU que escala junto com o texto
  em app bem comportado) e não a caption. Se botão e caption derem escalas diferentes, o app não é
  DPI-aware: registre `dpi_aware: false` e não use screenshots desse app como O2.
- `bg_tol` de 12 é para JPEG. Para PNG use 4. Se a âncora tiver glow (botão default tem), meça a
  **borda** do controle contra o fundo, não o glow.

### 2.3 Crop por template matching

Sem DOM no oráculo, o recorte vem de correlação. API verificada na doc do OpenCV:
`matchTemplate` devolve matriz `(W-w+1, H-h+1)`; melhor match é **máximo** para `TM_CCOEFF_NORMED`
e os `TM_CCORR*`, e **mínimo** para `TM_SQDIFF`/`TM_SQDIFF_NORMED`.

```python
# tools/crop-oracle.py - localiza uma ancora e recorta o retangulo correspondente
import sys, cv2 as cv

target_path, anchor_path, out_path = sys.argv[1:4]
dx, dy, w, h = (int(v) for v in sys.argv[4:8])     # offset e tamanho do componente a recortar

img = cv.imread(target_path, cv.IMREAD_GRAYSCALE)
tpl = cv.imread(anchor_path, cv.IMREAD_GRAYSCALE)
res = cv.matchTemplate(img, tpl, cv.TM_CCOEFF_NORMED)
_, score, _, loc = cv.minMaxLoc(res)

if score < 0.95:
    raise SystemExit(f"ancora nao encontrada (score={score:.3f}); nao recortar as cegas")

x, y = loc[0] + dx, loc[1] + dy
full = cv.imread(target_path)
cv.imwrite(out_path, full[y:y+h, x:x+w])
print(f"score={score:.3f} crop=({x},{y},{w},{h}) -> {out_path}")
```

Regra de aceitação: **score < 0.95 aborta**. Crop "quase certo" produz diff que parece bug de
layout e não é. `TM_CCOEFF_NORMED` tolera variação de brilho, o que importa quando a imagem foi
reescalada pelo site que publicou.

Sensibilidade conhecida: `matchTemplate` não é invariante a escala. Se a âncora foi capturada em
100% e o alvo está em 125%, o score despenca - o que é o comportamento desejado (falha alto), mas
a mensagem precisa dizer "escala incompatível", não "não encontrado".

### 2.4 Normalização de cor em imagem JPEG

Para cada ponto de amostragem, em vez de ler 1 pixel:

```python
def sample(a, x, y, r=2):
    patch = a[y-r:y+r+1, x-r:x+r+1].reshape(-1, 3)
    return tuple(int(v) for v in np.median(patch, axis=0))
```

Justificativa: compressão com blocos 8x8 e croma subsampleado desloca valores em bordas de até
vários níveis; a mediana em região plana converge para o valor original, e o patch tem que estar
**inteiro dentro** da região plana (nunca sobre borda, gradiente ou texto).

Tolerância por canal, por tier de oráculo:

| Oráculo | Δ por canal | Por quê |
|---|---|---|
| O1 sprite PNG, escala 1 | **0** | mesmo decoder, mesmo asset |
| O2 screenshot PNG | **≤ 3** | reencode de PNG é lossless, mas a captura original teve AA |
| O2 screenshot JPEG | **≤ 8** | DCT + croma subsampling |
| O3 spec (`#707070`) | **≤ 2** | valor declarado vs renderizado |

---

## 3. Asserções discretas

O núcleo do harness. Cada asserção é um número ou uma tupla, com tolerância explícita, sem
depender de screenshot do Windows.

### 3.1 Anatomia de uma asserção

```yaml
- part: face
  kind: gradient           # box | color | gradient | radius | border | text | shadow | offset
  axis: vertical
  stops:
    - { pos: 0.00, color: "#F3F3F3" }
    - { pos: 0.50, color: "#EBEBEB" }
    - { pos: 0.50, color: "#DDDDDD", hard: true }   # corte duro: duas paradas no mesmo offset
    - { pos: 1.00, color: "#CDCDCD" }
  tolerance: { delta_rgb: 4, max_pos_error: 0.04 }
```

### 3.2 Como medir cada tipo, no browser

| Kind | Como medir | Armadilha |
|---|---|---|
| `box` | `await locator.boundingBox()` → `{x,y,width,height}` | relativo ao main frame; `null` se invisível; arredonda para inteiro em 1x |
| `radius` | `getComputedStyle(el).borderTopLeftRadius` | valor serializado pode vir em px ou `%`; normalizar |
| `border` | `borderTopWidth/Color/Style` (4 lados separados) | cor em `rgb()`/`rgba()`; converter e comparar por canal |
| `shadow` | `getComputedStyle(el).boxShadow` | múltiplas sombras separadas por vírgula; inset vem prefixado |
| `text` | `fontSize`, `fontFamily`, `fontWeight`, `lineHeight` + `document.fonts.check()` | `9pt` computa em `12px`; família resolvida não é a declarada |
| `color` | screenshot de 1x1 px + decode | ver 3.3 |
| `gradient` | N amostras de 1x1 ao longo do eixo + detecção de descontinuidade | ver 3.4 |
| `offset` | `box` de dois elementos, subtrair | não medir offset via screenshot: acumula erro de AA |

### 3.3 Amostragem de cor por 1x1

Playwright não expõe "cor do pixel". O caminho determinístico é pedir ao browser um screenshot de
um pixel e decodificar:

```ts
import { PNG } from "pngjs";

async function pixelAt(page: Page, x: number, y: number) {
  const buf = await page.screenshot({
    clip: { x: Math.round(x), y: Math.round(y), width: 1, height: 1 },
    type: "png", animations: "disabled", caret: "hide", scale: "css",
  });
  const { data } = PNG.sync.read(buf);
  return { r: data[0], g: data[1], b: data[2], a: data[3] };
}

const p = await pixelAt(page, box.x + 37, box.y + 11);   // centro da metade superior da face
expect(Math.abs(p.r - 0xf3)).toBeLessThanOrEqual(2);
```

`clip` e o retorno `Buffer` são da API oficial de `page.screenshot`. Decodificar com `pngjs` é o
mesmo caminho que o README do `pixelmatch` usa no exemplo Node, então não adiciona dependência
nova ao harness.

Duas armadilhas: (a) `clip` é em pixels CSS, e o arredondamento de `x`/`y` pode cair na borda -
some 0.5 e arredonde para o centro do pixel; (b) se a cor estiver sobre gradiente, 1 px de erro de
posição vira vários níveis de diferença: amostre em região plana ou compare contra o gradiente
esperado, não contra uma cor única.

### 3.4 Detecção de parada de gradiente

```ts
async function sampleColumn(page: Page, x: number, y0: number, h: number, n = 24) {
  const out = [];
  for (let i = 0; i < n; i++) {
    const y = y0 + Math.round((i * (h - 1)) / (n - 1));
    out.push({ pos: i / (n - 1), ...(await pixelAt(page, x, y)) });
  }
  return out;
}

// corte duro: maior salto entre amostras consecutivas
function hardStopAt(samples: {pos:number; r:number; g:number; b:number}[]) {
  let best = { pos: 0, delta: 0 };
  for (let i = 1; i < samples.length; i++) {
    const a = samples[i - 1], b = samples[i];
    const d = Math.abs(a.r-b.r) + Math.abs(a.g-b.g) + Math.abs(a.b-b.b);
    if (d > best.delta) best = { pos: (a.pos + b.pos) / 2, delta: d };
  }
  return best;
}

// esperado no Aero: 0.50   |   esperado no 7.css atual: 0.45
expect(Math.abs(hardStopAt(samples).pos - 0.50)).toBeLessThanOrEqual(0.04);
```

O `hardStopAt` é a asserção mais valiosa do conjunto: o corte duro em 50% é a assinatura visual do
Aero ("two gradients meeting at a coincident stop"), e a diferença 45% vs 50% é exatamente o tipo
de erro que nenhum olho pega e nenhuma métrica global de SSIM detecta.

### 3.5 Tabela de alvos (valores citáveis)

Fonte: seção 9 item 3 (`libwinui` Aero, que por sua vez cita `AeroStyle.xml` do SDK, o tema WPF
`PresentationFramework.Aero` MIT e o UX Guide). Use estes valores como O3.

| Componente / parte | Valor | Tolerância sugerida |
|---|---|---|
| Botão, caixa | 75 x 23 px (visível 73x21) | exato, `±0` |
| Botão, borda | 1 px, raio **2.75**, `#707070` (hint Win32 `#8E8F8F`) | raio ±0.5; cor Δ≤2 |
| Botão, anel interno | 1 px, inset 1.5 px, raio 1.75, `#FAFFFFFF`→`#85FFFFFF` | Δ≤4 (alpha) |
| Botão, face normal | `#F3F3F3`@0 → `#EBEBEB`@0.5 ‖ `#DDDDDD`@0.5 → `#CDCDCD`@1 | Δ≤4, pos ±0.04 |
| Botão, hover | face `#EAF6FD`→`#D9F0FC` ‖ `#BEE6FD`→`#A7D9F5`, borda `#3C7FB1` | Δ≤4 |
| Botão, pressed | face `#C2E4F6` ‖ `#ABDAF3`→`#90CBEB`, borda `#2C628B`, anel removido, **label não se move** | Δ≤4; offset label = 0 |
| Botão, disabled | face chapada `#F4F4F4`, borda `#ADB2B5`, texto `#ADADAD` | Δ≤3 |
| Botão, default | face normal, anel ciano `#F900CCFF`, pulso de hover em loop de 2 s | Δ≤4; pulso = `unverifiable` (animação) |
| Botão, foco | **não é estado**: retângulo pontilhado 1 px, dash `1 2`, inset 2 px, cor do texto | dash e inset exatos |
| Checkbox, glifo | 13 x 13, 5 camadas, borda `#8E8F8F`, well `#F4F4F4` | Δ≤3 |
| Checkbox, linha | 17 px de altura | exato |
| Textbox, borda normal | `#ABADB3` → `#E2E3EA` → `#E3E9EF` (topo/lados/base), raio 1 | Δ≤3 |
| Textbox, foco | `#3D7BAD` → `#A4C9E3` → `#B7D9ED`, sem pontilhado interno | Δ≤3; ausência de outline |
| Scrollbar | 17 px de largura, thumb em 4 paradas, borda `#959595` | exato; Δ≤4 |
| Caption bar | 21 px (Win7), borda com padding 4 px | exato |
| Progress bar | 160 ou 355 x 15 px | exato |
| Tooltip | `#FFFFFF`→`#E4E5F0`, borda 1 px `#767676`, raio ~2, texto `#575757`, **não é amarelo** | Δ≤3 |
| Diálogo, banda de comandos | 40 px, `#F0F0F0`, separador 1 px `#DFDFDF` | exato; Δ≤3 |
| Texto de UI | Segoe UI **9 pt = 12 px**, line-height 15 px, ClearType | tamanho exato; AA = `unverifiable` |
| Main instruction | 12 pt = 16 px, `#003399` | Δ≤3 |
| Base de diálogo | 1 DLU horizontal = 1.75 px, vertical = 1.875 px | - |
| Espaçamentos | 11 / 7 / 5 / 3 / 18 px (margem, botão-botão, label-controle, não-interativo, indent) | ±1 |

Armadilha documentada na fonte e que vale repetir: **não rederive pixel a partir de DLU.** A
coluna em px do UX Guide foi convertida com os fatores do Tahoma 8 pt (1.50/1.625), não do Segoe
UI 9 pt (1.75/1.875). Recalcular um botão de 50x14 DLU daria 88x26; o valor que existiu é 75x23.

### 3.6 Matcher de cor com delta perceptual

Para decisões de gate, `Δ_rgb` por canal é suficiente e explicável. Para relatório humano, vale
converter para CIELAB e reportar ΔE. Não use ΔE como gate único: dois cinzas a 2 níveis de
distância são visualmente idênticos e podem ser a diferença entre `#707070` e `#8E8F8F` (que é
justamente o conflito de fontes deste componente).

```ts
const close = (a: number[], b: number[], d: number) =>
  a.every((v, i) => Math.abs(v - b[i]) <= d);
```

---

## 4. Determinismo do browser

### 4.1 Config

```ts
// playwright.config.ts
import { defineConfig } from "@playwright/test";

export default defineConfig({
  use: {
    viewport: { width: 1280, height: 800 },
    deviceScaleFactor: 1,          // NUNCA >1: em Linux liga subpixel positioning e desliga hinting
    colorScheme: "light",
    reducedMotion: "reduce",       // prefere-reduced-motion: reduce
    launchOptions: {
      args: ["--font-render-hinting=none", "--disable-lcd-text"],
    },
  },
  expect: {
    toHaveScreenshot: {
      threshold: 0.2,
      maxDiffPixels: 0,
      animations: "disabled",
      caret: "hide",
      scale: "css",
      stylePath: "./tests/screenshot.css",
    },
  },
  snapshotPathTemplate: "{testDir}/__screenshots__/{testFilePath}/{arg}{ext}",
});
```

| Opção | Default | Efeito |
|---|---|---|
| `deviceScaleFactor` | 1 | emulação de DPR; `>1` em Linux muda o rasterizador de fonte |
| `reducedMotion: "reduce"` | `"no-preference"` | emula `prefers-reduced-motion` |
| `animations: "disabled"` | já é o default de `toHaveScreenshot` | animações CSS finitas vão ao fim; infinitas resetam |
| `caret: "hide"` | já é o default | esconde cursor de texto |
| `scale: "css"` | já é o default | 1 pixel de saída por pixel CSS |
| `threshold` | **0.2** | diferença de cor **por pixel** (não é % da imagem) |
| `stylePath` | - | CSS injetado só na captura; atravessa Shadow DOM |

`animations: "disabled"` cobre CSS/WAAPI, **não** JS (`setInterval`, Lottie). Para JS use
`page.clock` (`setFixedTime` / `install` + `pauseAt`) ou esconda via `stylePath`.

### 4.2 Por que o mesmo build difere entre máquinas

Medição publicada (Argos, out/2026; Playwright 1.63.0, Chrome Headless Shell 153.0.8010.12,
1280x800, `deviceScaleFactor: 1`, página texto-pesada de 1.024.000 px). Coluna = pixels marcados
por `toHaveScreenshot` entre macOS e container Linux:

| Flags | fonte do sistema | webfont |
|---|---|---|
| nenhuma | 38.503 | 39.940 |
| `--disable-lcd-text` | 37.713 | 34.318 |
| `--font-render-hinting=none` | 38.503 | **5.415** |
| par (`--disable-lcd-text` + `--font-render-hinting=none`) | 37.713 | **1.907** |
| par + `--disable-font-subpixel-positioning` | 39.213 | 4.931 |
| new headless (`channel: 'chromium'`) | 38.563 | 5.048 |

Leitura:

- **Hinting é a maior causa isolada** em webfont (39.940 → 5.415). `--font-render-hinting` aceita
  `none|slight|medium|full|max`, default `full` no headless shell, e **só é lido no headless
  shell**.
- **`--disable-font-subpixel-positioning` piorou** o par. Não empilhe as três flags de blog.
- **Menor valor alcançado: 1.907 px (0.19%)**, e vinha do rasterizador (Skia via CoreText vs via
  FreeType), não de flag. Zero não é atingível entre sistemas.
- **Dentro do mesmo ambiente a repetibilidade foi 0 px**, e Docker arm64 vs amd64 também 0 px.

Conclusão operacional: baseline é **por ambiente**, e o mesmo ambiente é uma imagem pinada.

### 4.3 Container pinado

```yaml
# .github/workflows/visual.yml (trecho)
jobs:
  visual:
    runs-on: ubuntu-latest
    container:
      image: mcr.microsoft.com/playwright:v1.63.0-noble
    steps:
      - uses: actions/checkout@v6
      - run: npm ci -E            # @playwright/test em versao exata
      - run: npx playwright test  # baseline gerado na MESMA imagem
```

Requisitos para o baseline ser reprodutível:

1. `@playwright/test` em versão exata (`npm i -D -E`) e tag da imagem casando.
2. **Fontes self-hosted e verificadas antes da captura**:
   ```ts
   await page.evaluate(() => document.fonts.ready);
   const ok = await page.evaluate(() =>
     document.fonts.check('12px "Segoe UI"') || document.fonts.check('9pt "Noto Sans"'));
   if (!ok) throw new Error("fonte ausente: captura invalida");
   ```
   Fonte ausente no container = fallback silencioso = diff de 3-4%.
3. `snapshotPathTemplate` sem sufixo de plataforma, e a regra de que todo baseline nasce na lane
   pinada. Nome padrão do Playwright inclui `-chromium-<platform>`, o que evita o acidente de
   comparar baseline de laptop com CI - mas você abre mão disso se remover o sufixo.

---

## 5. Ferramentas por modo

| Necessidade | Ferramenta | Por quê |
|---|---|---|
| O1: sprite vs CSS, pixel exato | **pixelmatch** | `threshold`, `includeAA`, `diffMask`, `windowSize`, `ignoreMask`; API oficial e usada pelo próprio Playwright |
| O1 em volume (centenas de pares) | **odiff** | Zig+SIMD, retorna `diffCount`/`diffPercentage`, `--server` evita fork por chamada |
| Localizar a mudança (bbox) | **odiff** | `--output-diff-lines` + `--output-diff-cols` dão retângulo da diferença |
| Gate de regressão do clone no tempo | **Playwright `toHaveScreenshot`** | baseline no repo, `stylePath`, `mask`, `--update-snapshots` |
| O2: screenshot publicado vs CSS | asserções discretas próprias | nenhuma ferramenta de VRT faz detecção de escala, crop por template e medida de gradiente |
| Cenários multi-viewport prontos | **BackstopJS** | runner de cenários + relatório HTML; sem release desde set/2024 |
| Review de PR em time | **Argos** / reg-suit | Argos usa odiff; self-host é "possível mas não suportado" |

Rejeitados para este caso: **Chromatic e Percy**, porque re-renderizam seu HTML na infraestrutura
deles. Numa comparação contra um alvo fixo, um terceiro rasterizador no meio é ruído puro. E
**Lost Pixel**, cujo repositório foi arquivado em 2026-04-22 (time foi para a Figma).

Configuração do `pixelmatch` por pergunta (opções verificadas no README oficial):

| Pergunta | Config |
|---|---|
| "o bitmap bate?" | `{threshold: 0, includeAA: false}` e comparar retorno com 0 |
| "bate ignorando AA legítimo?" | `{threshold: 0.2, includeAA: false}` |
| "existe regressão compacta escondida no ruído?" | `{windowSize: 16}` e comparar com budget de contagem |
| "mascarar só o texto" | `ignoreMask: Uint8Array(width*height)` com 1 nos pixels de texto |
| "ver o diff limpo" | `{diffMask: true}` + `diffColorAlt` para distinguir faltou/sobrou |

CLI: `pixelmatch a.png b.png diff.png 0 false`, exit 0 igual, 66 difere, 65 dimensões diferentes,
64 uso errado.

odiff, flags conferidas **no código-fonte** (`src/cli.zig`):

```
-t, --threshold <0-1>   --aa, --antialiasing    --fail-on-layout (exit 21)
--diff-mask             --diff-overlay          --diff-color <hex>
--output-diff-lines     --output-diff-cols      -i, --ignore x1:y1-x2:y2
--parsable-stdout       --reduce-ram-usage      --server
```

### 5.1 Versionamento de baseline

- **Baseline no repo**, em `tests/__screenshots__/` (default do Playwright), PNG lossless. A partir
  de ~50 MB, mover para git-lfs e manter o YAML do ledger no repo normal.
- **Aprovação é um commit.** `--update-snapshots` reescreve o PNG; o mesmo commit atualiza
  `status`, `sha256` e uma linha de motivo. Sem isso, "baseline atualizado" vira sinônimo de
  "regressão aceita por acidente".
- **Um baseline por ambiente**, nunca um compartilhado entre sistemas operacionais. Se precisar de
  review em PR, prefira o modelo do reg-suit/Argos (baseline vem do git history) a commitar PNG
  de duas plataformas.

---

## 6. Parity ledger

### 6.1 A unidade

Uma linha = `(componente, parte, estado, viewport, oráculo, asserção, tolerância, status)`.
`parte` é o que faz a linha ser acionável: `frame`, `caption`, `face`, `border`, `inner-ring`,
`label`, `glyph`, `glass`. Sem `parte`, um fail de botão não diz se o problema é a borda, o corte
do gradiente ou o anel interno.

### 6.2 Schema (YAML)

```yaml
# parity/ledger.yaml
schema: 1
meta:
  target:
    os: "Windows 7"
    tier: aero                 # aero-glass | aero-basic | classic
    dpi: 96
  subject:
    engine: chromium
    version: "153.0.8010.12"
    playwright: "1.63.0"
    container: "mcr.microsoft.com/playwright:v1.63.0-noble"
    flags: ["--font-render-hinting=none", "--disable-lcd-text"]
    device_scale_factor: 1
    font_stack_verified: true
  oracles:
    O1: { dir: "oracle/sprites", format: png }
    O2: { dir: "docs/knowledge/windows-7-uxguide/images", formats: [png, jpeg] }
    O3: { ref: "libwinui/aero (AeroStyle.xml + WPF Aero + UX Guide)", captured: "2026-12-13" }
  tolerance_profiles:
    exact:     { kind: pixel, threshold: 0.0, includeAA: false }
    asset:     { kind: pixel, threshold: 0.2, includeAA: false, max_pct: 0.15 }
    discrete:  { delta_rgb: 3, box_px: 0, radius_px: 0.5, pos_error: 0.04 }
    jpeg:      { delta_rgb: 8, box_px: 1 }

components:
  push-button:
    source: { file: "public/styles.scss", selector: "button" }
    parts: [border, face, inner-ring, label, focus-ring]
    states: [normal, hover, pressed, disabled, default, focused]
  window-frame:
    source: { file: "public/styles.scss", selector: ".window" }
    parts: [frame, caption, buttons, glass]
    states: [active, inactive, maximized, restored]

entries:
  # ---- O3 + O1: borda e face do botao, estado normal -------------------------------
  - id: push-button.border.normal
    component: push-button
    part: border
    state: normal
    viewport: { w: 1280, h: 800 }
    oracle: O3
    assertion:
      kind: color
      sample: { anchor: element, at: { x: 0.5, dy: 0 } }   # centro da borda superior
      expected: "#707070"
      alt_expected: "#8E8F8F"        # hint Win32; conflito declarado
    tolerance: discrete
    status: pass
    note: "7.css usa #8e8f8f (hint). Referencia desenhada usa #707070."

  - id: push-button.face.normal
    component: push-button
    part: face
    state: normal
    viewport: { w: 1280, h: 800 }
    oracle: O3
    assertion:
      kind: gradient
      axis: vertical
      stops:
        - { pos: 0.00, color: "#F3F3F3" }
        - { pos: 0.50, color: "#EBEBEB" }
        - { pos: 0.50, color: "#DDDDDD", hard: true }
        - { pos: 1.00, color: "#CDCDCD" }
    tolerance: discrete
    status: fail
    note: "7.css corta em 45% (--w7-el-grad), nao em 50%."

  # ---- O1: pixel diff contra sprite 9-slice --------------------------------------
  - id: window-frame.frame.9slice
    component: window-frame
    part: frame
    state: active
    viewport: { w: 1280, h: 800 }
    oracle: O1
    oracle_asset: { file: "oracle/sprites/frame-active.png", slice: [4,4,4,4], repeat: stretch }
    assertion:
      kind: pixel
      golden: "oracle/renders/frame-400x300.png"
      actual_selector: "#frame-demo"
      expect_exact_size: true
    tolerance: exact
    status: not-run
    note: "requer asset 9-slice; ausente no repo hoje."

  # ---- O2: screenshot publicado, medida discreta --------------------------------
  - id: dialog.command-band.height
    component: dialog
    part: command-band
    state: default
    viewport: { w: 1024, h: 768 }
    oracle: O2
    oracle_image: "docs/knowledge/windows-7-uxguide/images/mesta-new_messagebox.png"
    oracle_scale: 1.0
    oracle_scale_method: "anchor:button 75x23"
    assertion: { kind: box, height: 40, delta: 1 }
    tolerance: jpeg
    status: unverifiable
    note: "screenshot nao mostra a banda completa; medir em outro arquivo."

  # ---- O0: nao reproduzivel ------------------------------------------------------
  - id: window-frame.glass.blur
    component: window-frame
    part: glass
    state: active
    viewport: { w: 1280, h: 800 }
    oracle: O0
    assertion: null
    tolerance: null
    status: unverifiable
    note: "blur/tint/reflexo pertencem ao DWM. Nao existe em area de cliente; nenhum CSS reproduz."
```

### 6.3 Status: enum fechado

| Status | Significado | Pode divergir? | Requer |
|---|---|---|---|
| `pass` | asserção satisfeita dentro da tolerância | não | medição registrada |
| `fail` | divergiu além da tolerância | - | `note` + ticket |
| `partial` | parte do componente coberta, parte não | - | lista do que falta |
| `not-run` | linha existe, medição não executada | - | - |
| `unverifiable` | nenhum oráculo cobre o fenômeno | sim, por definição | `note` explicando **por que** |
| `accepted-risk` | divergência conhecida e aceita | sim | `note` obrigatória + quem aprovou |

`unverifiable` e `accepted-risk` são estados diferentes, e confundi-los corrompe a cobertura:
`unverifiable` é ausência de oráculo (glass, blur, ClearType, glow de caption); `accepted-risk` é
oráculo existente com divergência tolerada (ex.: raio 3px vs 2.75px).

### 6.4 Cobertura

```
cobertura = |{ (componente, parte, estado, viewport) : status in (pass, accepted-risk) }|
          / |{ (componente, parte, estado, viewport) : status != unverifiable }|

cobertura_declarada = |status != not-run| / |todas as linhas|
```

Duas métricas de propósito: a primeira mede fidelidade, a segunda mede se o harness está vivo. Um
projeto com 30% de cobertura e 100% de linhas medidas é mais honesto que um com 90% de cobertura
sobre 4 linhas.

Relatório por run:

```
$ npx tsx tools/ledger-report.ts
parity: 128 linhas  pass 74  fail 19  partial 6  not-run 9  unverifiable 17  accepted-risk 3
cobertura 74+3 / (128-17-9) = 77/102 = 75.5%
fails por componente: push-button 7, tab 4, scrollbar 3, menubar 2, tooltip 2, combo 1
```

### 6.5 Exemplo de linha preenchida (botão, normal)

```yaml
- id: push-button.box.normal
  component: push-button
  part: border
  state: normal
  viewport: { w: 1280, h: 800 }
  oracle: O3
  assertion:
    kind: box
    width: 75
    height: 23
    visible: { width: 73, height: 21 }     # 1px de borda transparente em cada lado
  tolerance: { box_px: 0 }
  status: pass
  measured: { width: 75, height: 23 }
  verified_at: "2026-12-13"
```

Se essa linha falhar com `measured: {width: 78, height: 23}`, o problema é `padding: 0 12px` do
7.css somado ao `min-width`, não o bitmap. É o nível de diagnóstico que o ledger tem que entregar.

---

## 7. Pipeline e comandos

```bash
# 1) subir o app e rodar o harness completo
pnpm dev &
npx playwright test --config=tests/visual/playwright.config.ts

# 2) apenas asserções discretas (rapido, sem render de baseline)
npx playwright test --grep @discrete

# 3) apenas O1 (sprite vs CSS)
npx playwright test --grep @oracle-sprite

# 4) aprovar baseline novo (commit obrigatorio junto com o ledger)
npx playwright test --update-snapshots --grep @oracle-sprite

# 5) reprocessar um oraculo O2: medir escala antes de qualquer coisa
python3 tools/measure-anchor.py \
  docs/knowledge/windows-7-uxguide/images/mesta-new_messagebox.png button 0 240 459 293

# 6) recortar o componente do screenshot publicado por template matching
python3 tools/crop-oracle.py \
  docs/knowledge/windows-7-uxguide/images/mesta-new_messagebox.png \
  oracle/anchors/win7-button-normal-75x23.png \
  artifacts/gt/button-normal.png \
  0 0 75 23

# 7) diff de bitmap (O1)
pixelmatch artifacts/gt/button-normal.png artifacts/web/button-normal.png \
           artifacts/diff/button-normal.png 0 false

# 8) diff rapido em lote (O1)
odiff artifacts/gt/frame.png artifacts/web/frame.png artifacts/diff/frame.png \
       -t 0 --aa --parsable-stdout

# 9) relatorio do ledger
npx tsx tools/ledger-report.ts --json > artifacts/parity-report.json
```

Onde as coisas vivem:

```
parity/
  ledger.yaml                  # contrato, versionado
  oracle/sprites/              # O1: assets 9-slice com margens declaradas
  oracle/renders/              # O1: render canonico do sprite (baseline)
  oracle/anchors/              # O2: templates 1:1 para matchTemplate
  web/                         # capturas do build
  gt/                          # recortes dos oraculos O2
tests/visual/
  playwright.config.ts
  discrete.spec.ts             # assercoes box/color/gradient/radius
  oracle.spec.ts               # O1 pixel diff
tools/
  measure-anchor.py
  crop-oracle.py
  ledger-report.ts
```

---

## 8. O que é incerto

1. **`--force-color-profile=srgb`** - amplamente usado para evitar cor "lavada", mas **não
   verifiquei no código-fonte do Chromium** nesta sessão. Há relato de que o flag
   `#force-color-profile` foi aposentado da UI por volta do Chrome 100, mantendo o switch de linha
   de comando. Valide empiricamente: renderize `#ff0000` sólido, capture 1x1, confira o byte.
   Ficou **fora** da config da seção 4.1 por esse motivo.
2. **`--disable-skia-runtime-opts`** - aparece em receita de issue do Playwright junto com as
   outras flags. **UNVERIFIED**: não achei em código nem em doc oficial.
3. **`--deterministic-mode`** - existe e é descrito como "experimental" no
   `headless/public/switches.h`, mas não medi efeito. Trate como opcional.
4. **Escala exata dos 122 screenshots locais** - nenhuma medição foi feita nesta sessão (o
   detector por cor de borda não converge nesse corpus, porque as imagens passaram por reencode e
   os botões têm glow). **O script da seção 2.2 é o método, e ele precisa ser rodado arquivo por
   arquivo antes de qualquer linha O2 entrar no ledger.** Nenhum número de escala é afirmado aqui.
5. **`7.css` usa corte em 45%, referência em 50%** - o valor do 7.css é fato (lido no
   `dist/7.css`); o valor 50% vem da referência O3. Se a referência estiver errada, a linha
   correspondente do ledger está errada. Marque como O3 e não como O1.
6. **Borda do botão `#707070` vs `#8E8F8F`** - conflito declarado na própria fonte: WPF e
   screenshots da época desenham `#707070`, o hint do Win32 diz `#8E8F8F`, e "qual um Vista real
   desenhava não está resolvido". O ledger tem `expected` + `alt_expected` justamente para isso;
   não finja resolução.
7. **`2.75` de raio** - valor fracionário em px CSS; em 1x o browser resolve para 2 ou 3 conforme
   o lado. Tolerância de ±0.5 é obrigatória, igualdade é impossível.
8. **Glow de texto sobre glass** - a referência descreve `DTT_GLOWSIZE` com glow de ~12 px. Não há
   valor de CSS equivalente e não há como medir sem capturar o DWM. `unverifiable`.
9. **`text-rendering: geometricPrecision` melhorar paridade** - o efeito documentado é não
   arredondar o font-size ao inteiro do sistema. Não medi se aproxima ou afasta; teste com crop de
   texto isolado.
10. **`matchTemplate` com anti-aliasing** - funciona bem para âncoras de borda dura (frame, seta),
    mal para âncora de texto. Não use texto como template.
11. **`border-image` + assets com alpha sobre fundo colorido** - o resultado composicional depende
    de como você monta o fundo no oráculo. Se o diff do O1 tiver franja de 1 px em toda a volta, a
    causa é quase sempre isso, não o CSS.
12. **Tolerâncias numéricas da seção 3.4** (`Δ≤2..8`, `pos ±0.04`) - são proposta derivada da
    natureza de cada oráculo, não medição do seu corpus. Recalibre com 3 execuções por tier antes
    de congelar.

---

## 9. Fontes

| # | Fonte | O que confirmou |
|---|---|---|
| 1 | [MDN `border-image`](https://developer.mozilla.org/en-US/docs/Web/CSS/border-image) | substitui a borda regular; gotcha: alguns browsers não pintam se `border-style: none` ou `border-width: 0` |
| 2 | [MDN `border-image-slice`](https://developer.mozilla.org/en-US/docs/Web/CSS/border-image-slice) | 1-4 valores no sentido horário, px para raster, `%` da imagem; `fill` mantém o centro |
| 3 | [MDN `border-image-repeat`](https://developer.mozilla.org/en-US/docs/Web/CSS/border-image-repeat) | `stretch` / `repeat` / `round` / `space`; 1 valor = 4 lados, 2 = `[t m b]` e `[l r]` |
| 4 | [libwinui: Aero](https://libwinui.com/background/themes/aero/) | tabela de métricas (botão 75x23, caption 21 px, scrollbar 17, textbox 23, DLU 1.75/1.875), camadas do push button com cores por estado, paradas de gradiente, bordas de textbox/tooltip/scrollbar, aviso de não rederivar px de DLU, conflito `#707070` vs `#8E8F8F`, glass pertence ao DWM |
| 5 | [UX Guide: Command Buttons](https://learn.microsoft.com/en-us/windows/win32/uxguide/ctrl-command-buttons) | botão padrão e "Recommended sizing and spacing"; tamanho default 50x14 DLU / 75x23 px |
| 6 | [7.css docs](https://khang-nd.github.io/7.css/) | "A standard button measures 75px wide and 23px tall with 12px of horizontal padding"; default button com borda verde-azulada |
| 7 | `7.css@0.21.1/dist/7.css` (80.848 bytes, unpkg) | zero ocorrências de `border-image`; valores `--w7-el-grad` (corte em 45%), `--w7-el-bd: #8e8f8f`, `--w7-el-bdr: 3px`, `min-width: 75px`, `min-height: 23px`, `--w7-font: 9pt "Segoe UI"` |
| 8 | [Playwright PageAssertions](https://playwright.dev/docs/api/class-pageassertions) | opções de `toHaveScreenshot`; `threshold` default **0.2**; `stylePath` (1.41); `scale`; `mask` |
| 9 | [Playwright Locator](https://playwright.dev/docs/api/class-locator) | `boundingBox()` relativo ao main frame e `null` se invisível; `locator.screenshot()` |
| 10 | [Playwright Page](https://playwright.dev/docs/api/class-page) | `page.screenshot({ clip, type, animations, caret, scale })`; `emulateMedia({ reducedMotion: "reduce" })` |
| 11 | [Playwright Clock](https://playwright.dev/docs/clock) | `setFixedTime` / `install` / `pauseAt`; sobrescreve `Date`, timers, `rAF` |
| 12 | [Playwright Visual comparisons](https://playwright.dev/docs/test-snapshots) | baseline inclui `-chromium-<platform>`; `snapshotPathTemplate`; `--update-snapshots`; aviso de variação por host |
| 13 | [Argos: why Playwright screenshots differ](https://argos-ci.com/blog/playwright-screenshots-differ-macos-linux) (out/2026) | tabela de pixels por flag; 0 px intra-ambiente; `deviceScaleFactor > 1` liga subpixel positioning e desliga hinting no Linux |
| 14 | [Chromium `headless/public/switches.h`](https://chromium.googlesource.com/chromium/src/+/HEAD/headless/public/switches.h) | `--font-render-hinting` com `none\|slight\|medium\|full\|max`, default `full`; `--deterministic-mode` "experimental" |
| 15 | [pixelmatch README](https://github.com/mapbox/pixelmatch) | `threshold`, `includeAA`, `alpha`, `aaColor`, `diffColor`, `diffColorAlt`, `diffMask`, `checkerboard`, `windowSize`, `ignoreMask`; exit codes 0/66/65/64; exemplo Node com `pngjs` |
| 16 | [odiff `src/cli.zig`](https://github.com/dmtrKovalenko/odiff/blob/main/src/cli.zig) | flags exatas, exit 21 para layout diff, `--server`, `--output-diff-lines/cols` |
| 17 | [OpenCV template matching](https://docs.opencv.org/4.x/d4/dc6/tutorial_py_template_matching.html) | saída `(W-w+1, H-h+1)`; mínimo para `TM_SQDIFF*`, máximo para os demais |
| 18 | [MDN `font-synthesis`](https://developer.mozilla.org/en-US/docs/Web/CSS/font-synthesis) | bold/italic sintéticos são inventados quando o peso não existe |
| 19 | [MDN `-webkit-font-smoothing`](https://developer.mozilla.org/en-US/docs/Web/CSS/-webkit-font-smoothing) | propriedade não-padrão; "It only works on macOS" |
| 20 | [MDN `text-rendering`](https://developer.mozilla.org/en-US/docs/Web/CSS/text-rendering) | `geometricPrecision` não arredonda font-size ao inteiro do sistema |
| 21 | [Argos: Lost Pixel alternatives](https://argos-ci.com/blog/lost-pixel-alternatives) + [Cloudzy](https://cloudzy.com/blog/argos-vs-lost-pixel-vs-backstopjs-compared) | Lost Pixel arquivado em 2026-04-22; BackstopJS sem release desde set/2024 e usa resemble.js; Argos usa odiff |
| 22 | [resemble.js 2.8.0](https://www.npmjs.com/package/resemblejs/v/2.8.0) | `ignoreAntialiasing`, `ignoreColors`, `ignoreAlpha`, tolerância por canal |
| 23 | [skimage.metrics](https://scikit-image.org/docs/stable/api/skimage.metrics.html) | `structural_similarity` como métrica de percepção, não de geometria |
| 24 | `docs/knowledge/windows-7-uxguide/images/` (122 arquivos, PNG+JPEG, 194x322 a 672x544) | corpus O2 disponível no repo, procedência no README do diretório |
