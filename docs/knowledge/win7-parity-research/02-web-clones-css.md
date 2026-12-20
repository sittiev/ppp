# 02 - Clones web de Windows 7 (CSS/JS): auditoria de código-fonte

> Escopo: leitura do código real (dist, SCSS, TS, Vue), não README. Cada valor abaixo foi extraído do arquivo citado; o que não foi lido está marcado **UNVERIFIED**.
> Data da coleta: 2026-12-13. Método: tarball via `codeload.github.com` + `unpkg`/`jsdelivr` + `raw.githubusercontent.com`, inspeção local.

## TL;DR

1. **Não existe clone 1:1 de Aero na web, e não é por preguiça.** A plataforma não permite o efeito central: `backdrop-filter: url(#svg)` com `feDisplacementMap`/`feTurbulence` não é interoperável (WebKit bug 245510) e canvas/WebGL não pode amostrar pixels do backdrop de DOM por segurança. Fonte primária: [w3c/svgwg#1142](https://github.com/w3c/svgwg/issues/1142). Todo clone sério para em `blur() + saturate() + tint rgba + listras pintadas`.
2. **7.css é a melhor referência disponível e é a base de fato do ecossistema** (win7-ui importa `7.css/dist/gui/*.css` por componente; desk.glitchy importa `7.css@0.3.0`; vista.css é um fork declarado). Mas ele cobre **só controles + janela**: `grep -c "taskbar\|start-menu"` no dist = **0**. Sem taskbar, sem Start, sem desktop, sem boot, sem Aero Snap.
3. **A técnica de botão do 7.css é a mais copiável do conjunto**: três camadas (normal/hover/active) em `::before`/`::after` com cross-fade por `opacity`, não troca de `background-image`. `min-height: 23px`, `min-width: 75px`, `padding: 0 12px`, `radius: 3px`, gradiente com hard stop em **45%**.
4. **A "glass" do 7.css é pintada, não calculada**: 2 highlights de canto + **10 listras diagonais** num gradiente `54deg` com ~40 paradas, ancorado em `100vw 100vh ... fixed` (screen space, como o Aero real) + `backdrop-filter: blur(4px)` opcional via classe `.glass`. Funciona porque o Aero real também é, em boa parte, um padrão fixo de listras.
5. **98.css/XP.css acertaram por motivo oposto**: a UI 9x é chapada e 1-bit. `box-shadow` inset em 4 camadas + fonte bitmap + glifos em SVG reproduzem o bevel *exatamente*. Em Aero isso não fecha: gradiente contínuo, blur gaussiano real, rim AA por pixel.
6. **A paleta real de "Window Color" do Win7 está publicada** em [Visnalize/makeaero](https://github.com/Visnalize/makeaero): 16 cores (`sky #aad1fb` … `frost #e9e9e9`), com `--glass-opacity` default `0.60`. É o dado mais útil achado para o rebuild.

---

## 1. `7.css` (khang-nd) - v0.21.1

- Arquivos lidos: `dist/7.css` (jsdelivr, **80.848 bytes minificados**), `gui/_variables.scss`, `gui/_button.scss`, `gui/_window.scss`, `gui/_textbox.scss`, `gui/_slider.scss`, `gui/_tabs.scss`, `gui/index.scss`, `package.json`, `README.md`.
- Stack: **SCSS sem JS**, build PostCSS (`nested`, `calc`, `base64` → por isso os PNGs viram data-URI), `cssnano`, `autoprefixer`. npm `7.css@0.21.1`, publicado **2025-07-27**, MIT, **0 dependências**.
- Linhagem declarada no `gui/index.scss`: *"Based on XP GUI.css by Adam Hammad"*, e no README: `98.css → XP.css → 7.css`.

### 1.1 Tokens (citação literal de `gui/_variables.scss`)

```scss
--w7-font: 9pt "Segoe UI", "SegoeUI", "Noto Sans", sans-serif;   /* 9pt = 12px @96dpi */
--w7-surface: #f0f0f0;

--w7-el-bg: #f2f2f2;
--w7-el-bg-d: #f4f4f4;
--w7-el-bg-s-1: #ebebeb;
--w7-el-bg-s-2: #cfcfcf;

--w7-el-sd: inset 0 0 0 1px #fffc;
--w7-el-sd-a: inset 1px 1px 0 #0003, inset -1px 1px 0 #0001;

--w7-el-bd: #8e8f8f;
--w7-el-bd-h: #3c7fb1;
--w7-el-bd-a: #6d91ab;
--w7-el-bd-d: #adb2b5;
--w7-el-bdr: 3px;

--w7-el-c: #000000;
--w7-el-c-d: #838383;

--w7-el-grad:   linear-gradient(var(--w7-el-bg) 45%, var(--w7-el-bg-s-1) 45%, var(--w7-el-bg-s-2));
--w7-el-grad-h: linear-gradient(#eaf6fd 45%, #bee6fd 45%, #a7d9f5);
--w7-el-grad-a: linear-gradient(#e5f4fc, #c4e5f6 30% 50%, #98d1ef 50%, #68b3db);

--w7-li-bd-hl: #aaddfa;
--w7-li-bg-hl: linear-gradient(#fff9, #e6ecf5cc 90%, #fffc);
```

Leitura: `--w7-el-grad` tem **duas paradas em 45%** (hard stop) → metade superior chapada em `#f2f2f2`, base caindo para `#cfcfcf`. Essa é a assinatura visual do botão do Win7 (não é um gradiente linear limpo). `--w7-el-grad-a` usa a sintaxe de posição dupla (`#c4e5f6 30% 50%`) e termina em `#68b3db`.

### 1.2 Botão: `gui/_button.scss` + dist

```scss
button, [role="button"] {
  font: var(--w7-font);
  box-sizing: border-box;
  border: 1px solid var(--w7-el-bd);        /* #8e8f8f */
  border-radius: var(--w7-el-bdr);          /* 3px */
  box-shadow: var(--w7-el-sd);              /* inset 0 0 0 1px #fffc */
  color: #222;
  min-width: 75px;
  min-height: 23px;
  padding: 0 12px;
  text-align: center;
  background: var(--w7-el-grad);
  position: relative;
  z-index: 0;
}
```

Três camadas, **sem trocar background**:

```scss
&::before { /* hover */  background: var(--w7-el-grad-h); opacity: 0; transition: opacity .3s; z-index: -1; border-radius: 3px; }
&::after  { /* active */ background: var(--w7-el-grad-a); box-shadow: var(--w7-el-sd-a); opacity: 0; transition: opacity .3s; z-index: -1; border-radius: 2px; }
```

Saída/entrada com tempos diferentes (do dist):

```css
button:not(:disabled):hover        { border-color:#3c7fb1; transition:border-color .3s }
button:not(:disabled):not(:hover)  { border-color:#8e8f8f; transition:border-color 1s linear }
button:not(:disabled):active       { border-color:#6d91ab }
button:focus-visible               { box-shadow: inset 0 0 0 2px #98d1ef; outline: 1px dotted #000; outline-offset: -4px }
button.default, button:focus       { background-image: var(--w7-el-grad-h); border-color: #5586a3;
                                     animation: pulse-anim 1s ease infinite alternate }
@keyframes pulse-anim { 0% { box-shadow: inset 0 0 3px 1px #34deffdd } to { box-shadow: inset 0 0 1px 1px #34deffdd } }
button:disabled { background:#f4f4f4; border-color:#adb2b5; color:#838383 }
```

Pontos finos que valem copiar: fade-in 0.3s / fade-out **1s** (assimetria proposital, imita o "decaimento" do Aero), `border-radius: 2px` só na camada active (o estado pressionado perde 1px de raio), e o **default button pulsa** com halo ciano `#34deffdd`.

### 1.3 Janela e barra de título: `gui/_window.scss`

```scss
--w7-w-space: 6px;
--w7-w-bd:  #000000b3;
--w7-w-bdr: 6px;
--w7-w-bg:  #4580c4;
--w7-w-grad: linear-gradient(to right, #ffffff66, #0000001a, #ffffff33), var(--w7-w-bg);

.window {
  box-shadow: 2px 2px 10px 1px var(--w7-w-bd), inset 0 0 0 1px #fffa;
  border: 1px solid var(--w7-w-bd);
  border-radius: var(--w7-w-bdr);
  &::before {                      /* o "vidro" */
    background: linear-gradient(transparent 20%, #ffffffb3 40%, transparent 41%), var(--w7-w-grad);
    background-color: var(--w7-w-bg);
    box-shadow: inset 0 0 0 1px #fffd;
  }
}
.window-body { margin: 6px; margin-top: 0; background: #f0f0f0; border: 1px solid var(--w7-w-bd); box-shadow: 0 0 0 1px #fff9; }

.title-bar { padding: 6px; padding-top: 0; border-radius: 6px 6px 0 0; box-shadow: inset 0 0 0 1px #fff9; }
.title-bar-text { line-height: 15px; padding-top: 6px;
  text-shadow: 0 0 10px #fff /* ×8 repetições no arquivo */; }
.title-bar-controls { border-radius: 0 0 5px 5px; background: #fff3; border: 1px solid #0000004d; border-top: 0;
  box-shadow: 0 1px 0 #fffa, 1px 0 0 #fffa, -1px 0 0 #fffa; }
```

O `::before` é o truque estrutural: a janela em si não tem fundo; o vidro é um pseudo-elemento com **banda branca em 20%→40%→41%** (highlight superior de 1% de espessura) sobre o gradiente horizontal `#ffffff66 → #0000001a → #ffffff33` (translúcido → escurece o centro → clareia). `#4580c4` é o azul base do frame.

### 1.4 `.glass`: as listras (o dado mais valioso)

```scss
--w7-w-glass: linear-gradient(135deg, #fff5 70px, transparent 100px),
              linear-gradient(225deg, #fff5 70px, transparent 100px),
              linear-gradient(54deg, /* 10 grupos de listras */ ...
                #0002 0 4%, #6661 6% 6%, #0002 8% 10%,
                #0002 15% 16%, #aaa1 17% 18%, #0002 23% 24%, ...
                #bbb2 69.5% 70%, #0002 73.5% 74%,
                #bbb2 74.5% 79%, #0002 80% 84%,
                #aaa2 85% 86%, #0002 87%, #bbb1 90%)
              left center / 100vw 100vh no-repeat fixed;

.window.glass::before { opacity: .6 }
.window.glass::after  { backdrop-filter: blur(4px); border-radius: 6px; z-index: -10 }
.window.glass > .title-bar { background: var(--w7-w-glass); background-attachment: fixed }
```

Duas decisões que explicam por que "parece Aero":
- `background-size: 100vw 100vh` + `attachment: fixed` → as listras são **ancoradas na viewport**, não no elemento. Duas janelas mostram o mesmo trecho do padrão, como no Aero real (o brilho é calculado em screen space). Custo: em mobile/scroll o padrão desliza — `desk.glitchy` sobrescreve com `background-size: contain` justamente por isso (§4).
- Listras em `54deg` com opacidades `#0002` (~8%) e `#bbb2` (~73% de cinza a 13%) — contraste baixíssimo. É por isso que "glass" de clone que usa branco puro `#fff3` fica com cara de plástico.

Controles de janela (hover/active) e fechar:

```scss
--w7-wct-bg-h: radial-gradient(circle at bottom, #2aceda, transparent 65%), linear-gradient(#b6d9ee 50%, #1a6ca1 50%);
--w7-wct-bg-a: radial-gradient(circle at bottom, #0bfdfa, transparent 65%), linear-gradient(#86a7bc 50%, #092747 50%);
/* close hover */
background: radial-gradient(circle at 50% 170%, #f4e676 10% 20%, #0000 60%),
            radial-gradient(circle at -60% 50%, #000a 5% 10%, #0000 50%),
            radial-gradient(circle at 160% 50%, #000a 5% 10%, #0000 50%),
            linear-gradient(#fb9d8b, #ee6d56 25% 50%, #d42809 50%);
box-shadow: 0 0 7px 3px #e68e75, var(--w7-wct-sd);
```

Geometria dos controles: `min-width: 29px; min-height: 19px`, fechar `min-width: 48px`, cápsula com `border-radius: 0 0 5px 5px` pendurada na borda superior. Glifos são **PNG base64 pixelados** (`image-rendering: pixelated`), 4 estados cada — não são SVG. É o único ponto onde 7.css abre mão de vetor.

### 1.5 Outros controles (valores lidos)

| Controle | Valores |
|---|---|
| Textbox | `height: 23px`, `padding: 3px 4px 5px`, `border-radius: 2px`, `border-color: #abadb3 #dbdfe6 #e3e9f5 #e2e3ea`, hover `#5794bf #b7d5ea #c7e2f1 #c5daed`, focus `#3d7bad #a4c9e3 #b7d9ed #b5cfe7`, `transition: border-color .5s` |
| Checkbox / Radio | `14px`, `border-radius: 50%` no radio, shadown empilhado `inset 0 0 0 1px #f4f4f4, inset 1px 1px 0 1px #aeaeae, inset -1px -1px 0 1px #ddd, inset 3px 3px 6px #ccc`; check é o caractere `\2714` em `#4a5f97` |
| Progressbar | `height: 15px`, verde `#0bd82c`, pausado `#e6df1b`, erro `#ef0000`, endcaps `radial-gradient(circle at 0 50%, #0000001f 10px, transparent 30px)` |
| Scrollbar | `width: 16px` / horizontal `17px`, polegares com PNG base64 + gradiente, `:hover` `#eaf6fd→#bee6fd`, `:active` `#c4e5f6→#98d1ef` |
| Menubar | `linear-gradient(#fff 20%, #f1f4fa 25%, #f1f4fa 43%, #d4dbee 48%, #e6eaf6)` |
| Listview/table | header `linear-gradient(180deg,#fff 45%,#fafafa 0,#f0f0f0)`, `height: 22px`, `padding: 0 8px`; linha `height: 14px`, `padding: 2px 8px`; seleção `#aaddfa` + `linear-gradient(#fff9,#e6ecf5cc 90%,#fffc)` |
| Dialog | abre com `perspective(1000px) rotateX(-15deg) scale(.9)` → 0.5s; fecha rotateX(+15deg) 0.25s |

### 1.6 Lacunas declaradas pelo próprio código

`grep -c "taskbar\|start-menu\|startmenu" dist/7.css` → **0**. Não há taskbar, Start orb, jumplist, Aero Peek, Snap, alt-tab, boot screen, nem som. Também não há `prefers-reduced-motion` no dist (as animações de pulse/dialog rodam sempre).

**Confiável como referência visual?** **SIM, com ressalva de escopo.** É a referência mais fiel e mais bem medida para *controles e moldura de janela*; não serve como referência de *comportamento de shell* (taskbar/Start/gestão de janelas), que simplesmente não existe no pacote.

---

## 2. `web-aero` (KasimAhmic) - TypeScript

- Arquivos lidos: `README.md`, `package.json`, `index.html`, `src/style.css`, `src/components/window.ts`, `src/components/taskbar.ts`, `src/system/registry.ts`.
- Stack: Vite + **TypeScript puro** (sem framework), `uuid`. 3 estrelas, último push 2023-09-01.

O CSS é **inexistente**: `src/style.css` tem 8 linhas de reset (`html, body, #app { width/height 100% }`). Todo o visual é `element.style` inline:

```ts
// src/system/registry.ts
const properties = {
  wallpaper: 'url(assets/wallpapers/bliss.jpg)',
  blurAmount: 5,
  glassColor: 'rgba(0, 162, 237, 0.25)',
};

// src/components/window.ts
this.container.style.background = `
    ${registry.get('glassColor')}
    linear-gradient(180deg, rgba(255,255,255,0) 35px, rgba(255,255,255,0.5) 30%,
                    rgba(255,255,255,0) 30%, rgba(255,255,255,0) 0%)`;
this.container.style.borderRadius = '7px';
this.container.style.backdropFilter = `blur(${registry.get('blurAmount')}px)`;
this.container.style.boxShadow = `
      inset 0 0 0 1px rgba(255, 255, 255, 0.5),
      0 0 0 1px rgba(0, 0, 0, 0.65),
      0 0 10px rgba(0, 0, 0, 0.75),
      0 0 10px rgba(0, 0, 0, 0.75)`;
```

Título: `fontSize: 12px`, `fontFamily: 'Segoe UI, Open Sans, sans-serif'`, `textShadow: 0 0 10px #fff ×2`.

O que existe de verdade: `Draggable`, `Resizable` (231 linhas, 8 handles), `Stackable`, registry de tema. O que **não** existe: botões minimize/maximize/close (só um "Close Window" dentro do conteúdo), menu Iniciar, ícones, barra de título com controles.

Detalhe que vale registrar: o gradiente do window é **geometricamente inconsistente** — para em `35px` e depois em `30%`; num elemento de 450px os dois pontos coincidem (35px < 135px), mas em qualquer outra altura a ordem inverte e o navegador corrige o stop sozinho. É bug, não intenção.

**Confiável como referência visual?** **NÃO.** É um esqueleto de window manager (registry de tema + drag/resize/stack), sem chrome. Único valor: a ideia de um `registry` de propriedades de tema (`glassColor`, `blurAmount`) em vez de hardcode, e a composição `background: <rgba> <gradiente>` na mesma declaração.

---

## 3. Simuladores de desktop

### 3.1 `khang-nd/win7` (mesmo autor do 7.css) - jQuery + SCSS

- Lidos: `readme.md`, `package.json`, `src/css/core.scss`, `src/css/_windows.scss` (917 linhas), `src/css/_taskbar.scss` (455), `src/css/_themes.scss` (617), `src/css/_desktop.scss`.
- Stack: **jQuery + jQuery UI + jQuery UI Touch Punch**, html2canvas, Font Awesome 4.7, `x-frame-bypass`; SCSS + Webpack 4. 47★.
- Tamanho: 3.926 linhas (CSS+JS), sendo 1.989 só de SCSS.

Janela (topo de `_windows.scss`):

```scss
.window {
  @include size(36vmax);            /* <-- tamanho em vmax, não px */
  padding: 5px;
  border: 1px solid #000;
  border-radius: 5px;
  box-shadow: inset 0 0 0 1px #fff, 0 0 5px #000;
  &:before { @extend %mask; }
}

// core.scss
%mask { @include size(100%); @include position(absolute, 0, 0); content: ''; z-index: -1; background: rgba(0, 0, 0, 0.25); }
```

A "glass" aqui é **literalmente `rgba(0,0,0,.25)`** — sem `backdrop-filter`, sem gradiente. O wallpaper atravessa o `.window` (que não tem fundo) e o `::before` apenas escurece 25%. Não há blur em nenhum lugar do repositório (`grep backdrop|filter:` → só `grayscale`, `brightness`).

Barra de título: `line-height: 3.5vmax`, `padding-left: 3.5vmax`, `text-shadow: 0 0 10px #fff` ×8. Controles: `width: 4vmax`, `line-height: 2.6vmax`, fechar `6vmax` e `background-color: #d04a37`, com um gradiente de verniz compartilhado:

```scss
background-image: linear-gradient(
  rgba(255,255,255,0.3), rgba(255,255,255,0.3) 45%,
  rgba(0,0,0,0.1) 50%, rgba(0,0,0,0.1) 70%,
  rgba(255,255,255,0.5));
```

Taskbar: `background: linear-gradient(to bottom, rgba(255,255,255,.7), transparent 0.5vmax)` + `%mask` + 1px `#666` no topo. Temas em `_themes.scss` com pares `rgba(170,209,251,.6) / .3` (aero-1) até `basic-4` preto/branco — incluindo tema "Basic" sem transparência, o que é fiel ao Win7 Basic.

**Confiável como referência visual?** **PARCIAL, e só histórica.** É o antecessor do 7.css (mesmo autor) e ilustra bem dois erros a não repetir: (a) dimensionar chrome em `vmax` (o Windows não escala com viewport, escala com DPI); (b) fingir vidro com preto translúcido — sem blur, a moldura fica "suja" sobre wallpaper claro. Valor real: tema Aero vs Basic e a estrutura de `%mask`/`%hover` como mixins.

### 3.2 `nainemom/win7` - Vue 3

- Lidos: `README.md`, `package.json`, `src/C:/Windows/system/components/Window.vue` (template + `<style>`), `Taskbar/Taskbar.vue`, `styles/utils.js`, `styles/constants.js`.
- Stack: **Vue 3 + Vite + `vue-component-style`** (estilos como objeto JS retornado por um método `style({ className })`). 143★. Pastas com nome literal de path Windows (`src/C:/Windows/system/...`) — charme, não técnica.

```js
// styles/constants.js
export const panelSize = '46px';          // taskbar
export const contextMenuWidth = '180px';
export const contextMenuItemHeight = '30px';

// Window.vue
background: `linear-gradient(180deg,
  ${rgba(250, 0.1)} 0%, ${rgba(255, 0.4)} 30%,
  ${rgba(70, 0.2)} 40%, ${rgba(170, 0.1)} 100%)`,
boxShadow: `0 0 0 1px ${rgba(255, 0.8)}, 0 0 8px 3px ${rgba(10, 0.8)}`,
backdropFilter: 'blur(7px) brightness(0.9)',
borderRadius: '8px',
fontSize: '15px',
minWidth: '400px', minHeight: '32px',

'&:not(.focused)': {
  opacity: 0.9,
  backdropFilter: 'blur(4px)',
  boxShadow: `0 0 0 1px ${rgba(255, 0.9)}, 0 0 8px 3px ${rgba(10, 0.4)}`,
},
```

`rgba()` aqui é helper: `rgba(250, 0.1)` → `rgba(250,250,250,0.1)` (cinza claro). Title bar `32px`, controles `19px` de altura, `28px` de largura, fechar `46px`, com `backdropFilter: 'grayscale(1)'` nos botões e `filter: brightness(1.3)/brightness(0.9)` em hover/active.

Taskbar: `linear-gradient(180deg, rgba(10,.8) 0%, rgba(200,.9) 4%, rgba(70,.4) 5%, rgba(70,.4) 100%)` + `blur(4px)`, altura `46px`.

**Confiável como referência visual?** **PARCIAL.** Tem a melhor ideia de estado visual do conjunto: **janela desfocada perde blur (7px→4px), opacidade e sombra** — comportamento real do Aero (janela inativa é mais fosca e menos contrastada) que o 7.css não modela. Mas os números fogem do alvo: taskbar 46px (o Win7 é 40px @100%), `font-size: 15px` (o alvo é 12px), `border-radius: 8px`. Serve como referência de *transição de estado*, não de métrica.

### 3.3 `goph-R/WebWin7` - HTML/CSS/JS puro

- Lidos: `README.md`, `index.html` (head + estilos inline), `7.css` vendorizado (**v0.21.0**, idêntico ao upstream em tokens).
- Stack: "**pure HTML + CSS + JavaScript**", single-file, sem build. Usa 7.css como base visual.

O README é explícito: *"Main implementation & UI logic: **ChatGPT**"*, e lista limitações: *"Single-window demo, No taskbar (yet), No real window persistence, Accessibility is 'good enough', not perfect"*.

JS próprio: Pointer Events para drag/resize, `aspect-ratio` para vídeo, tabs. CSS próprio: `body { background: url("bg.jpg") center center / cover no-repeat fixed }`, `.window.draggable { position: absolute; left: 80px; top: 80px; width: 400px; max-width: 90vw }`.

**Confiável como referência visual?** **NÃO como clone** (é um demo de window manager), **SIM como evidência de adoção**: mostra que a resposta da comunidade para "preciso de um desktop Win7" é *vendorizar 7.css e escrever o WM à mão*.

### 3.4 `KaeruCT/desk.glitchy.website` - Parcel + JS vanilla sobre 7.css

- Lidos: `README.md`, `package.json`, `src/index.js`, `src/styles.css` (656 linhas), `src/img/`.
- Stack: **Parcel**, `interactjs 1.10.2` (drag/resize), `webamp`, `butterchurn`, `termly.js`, `markov`, **`7.css: 0.3.0`** (versão de 2021, muito antiga), ~46 MB de assets.

```js
// src/index.js, linha 1
import "7.css/dist/7.css";
```

Auto-avaliação no README: *"A nostalgic (**and not very faithful**) recreation of the Windows 7 desktop UI."* e *"You WILL find weird hacks and work-arounds and lots of inefficients stuff."*

O único override estrutural relevante:

```css
/* src/styles.css:543 */
.window-wrapper .window.glass > .title-bar {
  background-size: contain;
  background-attachment: fixed;
}
```

Isso é a tentativa de consertar a folha de vidro `100vw 100vh` do 7.css em telas pequenas/scroll (o padrão deixa de acompanhar a viewport). Taskbar própria: `height: 45px`, `border-radius: 0`, reaproveitando `.title-bar` como corpo da barra.

**Confiável como referência visual?** **NÃO** (o autor declara que não é fiel, e a base é 7.css 0.3.0 com 4 anos de correções perdidas). **SIM como catálogo de armadilhas**: mostra que `background-attachment: fixed` no vidro é o primeiro item a quebrar em mobile, e que herdar `.title-bar` para montar a taskbar gera dívida.

### 3.5 `Visnalize/win7-simu` (contexto, não auditável)

O repositório público é apenas *"Win7 Simu repo for issue reports and tracking"* — **sem código**. O produto (win7simu.visnalize.com) é o simulador comercial mais completo do nicho. **Não é possível auditar a técnica → UNVERIFIED.** Mas o mesmo autor publica as ferramentas abertas de onde os valores podem ser extraídos (§5).

---

## 4. Linhagem 98.css → XP.css → 7.css

Arquivos lidos: `98.css@0.1.20` (`unpkg`, 23.982 bytes), `xp.css@0.2.6` (`unpkg`, 256.202 bytes), README do 7.css, `gui/index.scss`.

| | 98.css | XP.css | 7.css |
|---|---|---|---|
| npm / data | `0.1.21`, 2025-04-28 | `0.2.6`, **2022-10-25** (parado) | `0.21.1`, 2025-07-27 |
| Tamanho dist | 24 KB | **256 KB** (10×) | 81 KB |
| Assets | fonte `Pixelated MS Sans Serif` (woff2) + **~20 SVG inline** | **59 SVG inline data-URI** | PNG base64 (glifos, setas, thumbs) + 4 SVG |
| Bevel | `box-shadow` inset 4 camadas | idem | gradientes + `::before/::after` |
| 9-slice | `fieldset { border-image: url(svg) 2 }` | idem | `border-image` só em balloon |

98.css (literal):

```css
.window { background: silver;
  box-shadow: inset -1px -1px #0a0a0a, inset 1px 1px #dfdfdf,
              inset -2px -2px grey,    inset 2px 2px #fff; padding: 3px }
.title-bar { background: linear-gradient(90deg, navy, #1084d0); padding: 3px 2px 3px 3px }
.title-bar.inactive { background: linear-gradient(90deg, grey, #b5b5b5) }
.window, button, input, label { -webkit-font-smoothing: none;
  font-family: "Pixelated MS Sans Serif", Arial; font-size: 11px }
button { color: transparent; text-shadow: 0 0 #222; min-height: 23px; min-width: 75px; padding: 0 12px }
fieldset { border-image: url("data:image/svg+xml,...") 2 }
```

XP.css (literal) - a barra Luna em **7 paradas**:

```css
.title-bar { font-family: Trebuchet MS;
  background: linear-gradient(180deg, #0997ff, #0053ee 8%, #0050ee 40%,
              #06f 88%, #06f 93%, #005bff 95%, #003dd7 96%, #003dd7);
  padding: 3px 5px 3px 3px;
  border-top: 1px solid #0831d9; border-left: 1px solid #0831d9; border-right: 1px solid #001ea0;
  border-top-left-radius: 8px; border-top-right-radius: 7px;
  font-size: 13px; text-shadow: 1px 1px #0f1089; height: 21px }
.window { background: #ece9d8; box-shadow: inset ...4 camadas; padding: 3px }
button { background: #ece9d8;
  box-shadow: inset -1px -1px #0a0a0a, inset 1px 1px #fff,
              inset -2px -2px grey,    inset 2px 2px #dfdfdf;
  border-radius: 0; min-width: 75px; min-height: 23px; padding: 0 12px }
```

### Por que 98.css conseguiu fidelidade

1. **O alvo é discreto.** A UI 9x é chapada (`silver`), com bevel de 4 pixels e **sem gradiente, sem alpha, sem blur**. `inset -1px -1px #0a0a0a` + `inset 1px 1px #dfdfdf` + `inset -2px -2px grey` + `inset 2px 2px #fff` reconstrói o bevel **exatamente**, sem aproximação.
2. **Texto é bitmap.** `-webkit-font-smoothing: none` + fonte pixelada reproduzem o hinting do GDI. O truque `color: transparent; text-shadow: 0 0 #222` desenha o glifo pela sombra, ficando mais nítido que o preenchimento normal.
3. **Glifos são 1-bit.** SVG inline com `fill` chapado reproduz ícone de 6x2 px sem antialias — não precisa de sprite nem de retina.
4. **Escala 1:1.** Tudo em px inteiros (23, 75, 12, 8, 3), sem `rem`/`vmax`/`%`. O Windows 9x é rígido; copiar as medidas basta.

**Por que a receita não se transfere para o Aero:** o Win7 depende de (a) gradiente contínuo com paradas fracionárias, (b) blur gaussiano do backdrop (efeito de compositor, não de box), (c) rim/glow antialiasado por pixel, (d) vidro ancorado em screen space, (e) cores de vidro derivadas do wallpaper. Nada disso é reproduzível por `box-shadow` inset. O 7.css só chega perto porque **pinta** (a) e (d) com gradientes e delega (b) para o `backdrop-filter` mais simples possível.

---

## 5. Experimentos de Aero glass em CSS

### 5.1 Limite duro da plataforma (fonte primária)

[w3c/svgwg#1142](https://github.com/w3c/svgwg/issues/1142) (aberto em 2026-06-25, ainda *open*), lista as quatro saídas e por que nenhuma entrega refração de backdrop:

1. `backdrop-filter: url(#svg-filter)` — *"ideal in concept, but not interoperable for SVG filters such as `<feDisplacementMap>`"*; cita **WebKit Bug 245510** e nota que o Chromium renderiza alguns casos e o Safari/WebKit não.
2. `filter: url(#svg-filter)` num clone do conteúdo — dessincroniza scroll, duplica IDs, cria armadilha de foco.
3. **WebGL/WebGPU** — *"cannot sample arbitrary DOM/backdrop pixels for security reasons, so authors must recreate the page inside a canvas/texture"*.
4. `backdrop-filter: blur(...)` — *"interoperable and performant, but cannot create real refractive displacement"*.

Um contribuidor do SVG WG (longsonr) respondeu que `feDisplacementMap` *deveria* funcionar com backdrop-filter e que a limitação é de implementação, não de spec. Ou seja: **não há previsão de mudança**; o teto prático hoje é `blur() + saturate() + tint` + textura pintada.

### 5.2 `Visnalize/makeaero` - gerador de janela Aero (o melhor material aberto)

- Lido: `app/window-glass/window-glass-client.tsx` (linhas ~48-460), `app/globals.css`.
- Stack: Next.js + Tailwind; gera CSS+HTML autocontido. Web: [makeaero.com/window-glass](https://makeaero.com/window-glass).

A **paleta real** (comentário no código: *"The 16 Windows 7 glass colors, same values as Aero Home"*):

```ts
const glassColors = {
  sky: "#aad1fb", twilight: "#5986ca", sea: "#61d4d7", leaf: "#6bc35b",
  lime: "#b3e165", sun: "#fcec8a", pumpkin: "#f0b85b", ruby: "#d35352",
  fuchsia: "#fb83cb", blush: "#fbd7f9", violet: "#9f81bf", lavender: "#d9c8db",
  taupe: "#cbc2a5", chocolate: "#8c6a6b", slate: "#ababab", frost: "#e9e9e9",
};
```

CSS gerado (defaults: `opacity 0.6`, `radius 8px`, `width 520px`, `TITLE_H 30`, `MENU_H 29`, `STATUS_H 24`, `frame 8px`):

```css
.aero-window {
  --tint: <rgb>;
  --glass: rgb(var(--tint) / var(--glass-opacity));   /* default 0.60 */
  --frame: 8px;
  font: 12px "Segoe UI", Tahoma, ...;
  box-shadow: 0 0 0 1px rgba(0,0,0,.6),
              inset 0 0 0 1px rgba(255,255,255,.55),
              0 4px 22px 2px rgba(0,0,0,.45);
}
.aero-window::before {                 /* folha de vidro: listras + halo + tint */
  background:
    linear-gradient(112deg,
      transparent 18%, rgba(255,255,255,.14) 20%, transparent 24%,
      transparent 44%, rgba(255,255,255,.10) 47%, rgba(255,255,255,.04) 52%, transparent 55%,
      transparent 70%, rgba(255,255,255,.12) 72%, transparent 73.5%),
    radial-gradient(90% 120px at 25% 0, rgba(255,255,255,.4), transparent),
    linear-gradient(rgba(255,255,255,.32), rgba(255,255,255,.08) 30px, rgba(255,255,255,.02)),
    var(--glass);
}
.aero-window::after { backdrop-filter: blur(6px) saturate(1.3); }
.aero-window.inactive::before {
  background: linear-gradient(rgba(255,255,255,.5), rgba(255,255,255,.08) 44%, rgba(255,255,255,0) 46%),
              color-mix(in srgb, rgb(var(--tint)) 20%, #d4d4d4);
  opacity: .82;
}
```

Controles: `26x19` (max `27`, close `47`), cápsula `0 0 5px 5px`, gradiente com paradas em `48% / 50% / 92%`; glifos **desenhados em CSS** (`min` = barra 9x2, `max` = retângulo 9x7 com `border`, `close` = `"\2715"` com 4 text-shadows). Hover/active usam `radial-gradient` na base (o "glow de baixo") sobre gradiente vertical.

**Confiável?** **SIM, e é a melhor base para o rebuild.** Diferenças a corrigir: `MENU_H 29` (a menu bar do Win7 é ~20px), title 30px ok, e o glifo de fechar em fonte (`✕`) nunca vai bater pixel a pixel com o PNG original.

### 5.3 `VladIftime/vista.css` - fork declarado do 7.css

- Lidos: `README.md`, `gui/_variables.scss`, `gui/_window.scss`.
- Stack: idêntica ao 7.css (SCSS + PostCSS + cssnano), **sem npm** ("just drop the files").

```scss
/* gui/_variables.scss - começa com --vista-font, não --w7-font */
--vista-font: 9pt "Segoe UI", "SegoeUI", "Noto Sans", sans-serif;
--vista-font: ...; --vista-el-grad: linear-gradient(var(--vista-el-bg) 45%, var(--vista-el-bg-s-1) 45%, var(--vista-el-bg-s-2));
/* gui/_window.scss */
--vista-w-glass: linear-gradient(135deg, #fff5 70px, transparent 100px), linear-gradient(225deg, #fff5 70px, transparent 100px), linear-gradient(54deg, ...);
```

Ou seja: **mesmos valores, prefixo renomeado**. O README é honesto (*"I built it as an extension of 7.css"*) e publica a tabela de delta Vista→7:

| Elemento | 7.css (Win7) | vista.css (Vista) |
|---|---|---|
| Chrome da janela | `#4580c4` | `#3a6e9c` |
| Cantos | 6px | 7px |
| Ícones da janela | PNG pixelado | SVG suave |
| Taskbar + Start orb | ausente | incluído |

Ganho real: **Taskbar e Start orb em CSS puro** (o que falta no 7.css) e tema Aero↔Basic por custom properties.

**Confiável?** **PARCIAL e com risco de proveniência.** Herda os valores do 7.css (então não é evidência independente de fidelidade); é útil só pelo que *adiciona* (taskbar, orb, delta de paleta).

### 5.4 Tentativas com filtro SVG / canvas

- **Não foi encontrado** nenhum projeto público que reproduza Aero com `feTurbulence`/`feGaussianBlur` num backdrop real e funcione cross-browser. Os resultados de busca para "aero glass css" caem em (a) `blur()+saturate` genérico, (b) "liquid glass" da Apple com `feDisplacementMap` sobre cópia de DOM, (c) shaders WebGL que **recriam** o conteúdo num canvas (justamente o caso 3 do w3c).
- A thread clássica do Stack Overflow *"Background blur with CSS"* (id 14565520) apareceu na busca, mas **o fetch retornou 403** — o código dela está **UNVERIFIED** e não é citado aqui.
- Conclusão operacional: tratar "Aero glass com filtro SVG" como **não solucionado** hoje. O caminho realista é `backdrop-filter: blur() saturate()` + folha de listras pintada (7.css / makeaero) e, se precisar de mais, pré-renderizar o fundo (imagem) e deslocá-lo, aceitando o custo de sincronização.

---

## 6. Bibliotecas de componentes e status de manutenção

| Pacote npm | Versão | Publicado | Licença | Técnica | Status |
|---|---|---|---|---|---|
| `7.css` | 0.21.1 | 2025-07-27 | MIT | CSS puro, 0 deps | **ativo** |
| `98.css` | 0.1.21 | 2025-04-28 | MIT | CSS puro, inline SVG + fonte | **ativo** |
| `xp.css` | 0.2.6 | **2022-10-25** | MIT | CSS puro | **parado** |
| `react95` | 4.0.0 | 2022-11-13 | MIT | (monolito legado) | substituído |
| `@react95/core` | 10.4.11 | **2026-12-04** | MIT | **vanilla-extract + rainbow-sprinkles** (zero-runtime CSS-in-JS), `@neodrag/react`, `@react95/icons` | **muito ativo** |
| `win7-ui` | 1.2.2 | 2026-01-25 | MIT | **wrapper Vue 2 sobre `7.css/dist/gui/*.css`** | ativo |
| `aero.css` | — | — | — | **404 no registry** | não existe |
| `win7.css`, `win7-css`, `aero-glass`, `windows7-css` | — | — | — | **404** | não existem |

`win7-ui` (literal, `src/components/Button/Button.vue`):

```vue
<template><button class="winui-button" v-on="$listeners"><slot /></button></template>
<style scoped src="7.css/dist/gui/button.css"></style>
<style lang="scss" scoped>
.winui-button { color: #222;
  &:disabled { background: #f4f4f4; border-color: #aeb2b5; box-shadow: none; }
  &.round { width: 24px; height: 24px; border-radius: 50%; min-width: unset; padding: 0; }
}
</style>
```

Não é um framework independente: é **7.css + slot**. Cobre 15 componentes (Balloon, Button, Checkbox, Collapse, Dropdown, Groupbox, Icon, Link, Listbox, Menu, Progress, Radio, Searchbox, Slider, Tabs, Textbox, Treeview) — mesma lacuna de shell.

**Nota sobre react95:** é Windows **95**, não 7 — entra aqui só como precedente de manutenção. A stack mudou de `styled-components` para **vanilla-extract** (build-time, zero runtime), o que é o padrão atual correto para uma lib de skin. **UNVERIFIED**: a versão 4.0.0 não foi lida em código, só o registry.

---

## O que é incerto

1. **`#4580c4` é a cor certa do frame do Win7?** O 7.css usa `--w7-w-bg: #4580c4`; a paleta oficial de "Window Color" começa em `sky #aad1fb`. `#4580c4` provavelmente representa o *resultado renderizado* (tint 60% + escurecimento do vidro), não a cor do swatch. **UNVERIFIED** qual dos dois é o token correto para o rebuild. Testar sobre wallpaper claro e escuro antes de fixar.
2. **Altura da menu bar.** makeaero usa `MENU_H = 29`; a menu bar do Explorer no Win7 mede ~20px. Não medi em máquina real → **UNVERIFIED**. O 7.css não define altura de menubar (`padding: 6px 10px` por item).
3. **Altura da taskbar.** nainemom usa `46px`, desk.glitchy usa `45px`, o Win7 @100% usa **40px**. Nenhum dos dois é fiel; adoto 40 como alvo, mas **UNVERIFIED por medição**.
4. **Glifos dos controles.** 7.css usa PNG base64 pixelado (`image-rendering: pixelated`); makeaero desenha em CSS/pseudo-elemento; nainemom usa PNG externo. Qual bate 1:1 com o original em 125%/150% de DPI: **UNVERIFIED** — precisa de screenshot comparativo.
5. **`background-attachment: fixed` no vidro.** Funciona em desktop, mas quebra/desliza em mobile e em contêineres com `transform`/`will-change` (o `fixed` passa a ser relativo ao ancestral). desk.glitchy já contorna com `background-size: contain`. Não testei em iOS → **UNVERIFIED**.
6. **Cor da barra de título "active" vs "inactive".** 7.css modela `--w7-w-grad` única e uma variante `.window.active` para os botões; o Aero real dessatura a janela inativa. Só nainemom e makeaero modelam isso (via opacidade/blur). Falta o valor de dessaturação correto → **UNVERIFIED**.
7. **`win7-simu` e o site dynart.net/fun/win7** não foram auditados em código (fechado / apenas demo) → qualquer afirmação sobre eles seria invenção.
8. **Stack Overflow 14565520** (blur de backdrop com filtro SVG) retornou **403** no fetch: o snippet dela não foi lido e não é citado.

---

## Tabela final

| Clone | Stack | Técnica principal | O que dá para copiar | O que não dá |
|---|---|---|---|---|
| **7.css 0.21.1** | SCSS → CSS, 0 deps, 81 KB | 3 camadas `::before/::after` por `opacity`; gradientes com hard stop 45%; vidro = highlight + gradiente translúcido; `.glass` com 10 listras `54deg` em `100vw/100vh fixed` + `blur(4px)` | **Todos os tokens de controle** (23/75px, radius 3px, `#eaf6fd→#bee6fd→#a7d9f5`), a mecânica de hover 0.3s/fade 1s, o pulso do botão default, a banda `transparent 20% / #ffffffb3 40% / transparent 41%`, as listras screen-anchored | Taskbar, Start, Snap, jumplist, alt-tab, estado inativo real; glifos são PNG (não escala limpo); vidro é pintado e o blur é um único `blur(4px)` |
| **web-aero** | Vite + TS, sem CSS | `element.style` inline + registry de tema | Ideia de `registry` (`glassColor`, `blurAmount`) e composição `rgba + gradiente` na mesma declaração | Praticamente tudo: sem chrome, sem controles, sem CSS; gradiente com stop inconsistente (35px vs 30%) |
| **khang-nd/win7** | jQuery + jQuery UI + SCSS/Webpack | `%mask` = `rgba(0,0,0,.25)` sobre wallpaper; chrome em `vmax`; temas aero/basic em mapa SCSS | Estrutura de temas (Aero vs Basic), mixins `%mask`/`%hover`, controle de fechar `#d04a37` | Tamanhos em `vmax`; vidro sem blur; nenhuma métrica em px é confiável |
| **nainemom/win7** | Vue 3 + Vite + `vue-component-style` | Objetos de estilo em JS; `blur(7px) brightness(.9)`; janela inativa perde blur/opacidade | **Modelo de estado inativo** (7px→4px blur, opacity .9, sombra ×0.5) e o gradiente de 4 paradas do frame | Taskbar 46px, `font-size: 15px`, radius 8px — métricas fora do alvo |
| **goph-R/WebWin7** | HTML/CSS/JS single-file | 7.css vendorizado + Pointer Events | Evidência de que a comunidade vendoriza 7.css; drag/resize manual limpo | Não é clone (single window, sem taskbar) |
| **desk.glitchy.website** | Parcel + `interactjs` + **7.css 0.3.0** | 7.css + WM próprio; taskbar feita de `.title-bar` | **Anti-padrões**: `background-attachment: fixed` quebra em mobile; herdar `.title-bar` para taskbar | Base 4 versões atrás; autor declara "not very faithful" |
| **vista.css** | SCSS/PostCSS (fork do 7.css) | Valores do 7.css com prefixo `--vista-`; adiciona taskbar/orb | **Taskbar + Start orb em CSS puro**; tabela de delta de paleta Vista↔7 | Não é referência independente (cópia de tokens); é Vista, não 7 |
| **makeaero (Visnalize)** | Next.js (gerador) | `--glass: rgb(tint / 0.6)`, `::before` com 3 listras + halo radial + gradiente vertical, `::after` `blur(6px) saturate(1.3)`, inativo via `color-mix` | **As 16 cores de vidro reais**, `blur(6px) saturate(1.3)`, composição da folha, glifos em CSS, `frame: 8px` | `MENU_H 29` (alto demais), glifo `✕` em fonte não bate com o original |
| **98.css / XP.css** | CSS puro | `box-shadow` inset 4 camadas + SVG inline + fonte bitmap | **Método** (medir em px inteiros, tokenizar, asset 1-bit em SVG, `border-image` 9-slice) | Os valores: UI 9x é chapada; nada de gradiente/blur/alpha transfere para Aero |
| **win7-ui** | Vue 2 | `<style src="7.css/dist/gui/x.css" scoped>` + ajustes | Padrão de distribuição por componente (CSS granular do 7.css) | Não é implementação própria; sem shell |
| **react95 / @react95/core** | React + vanilla-extract | zero-runtime CSS-in-JS | **Precedente de stack** para uma lib de skin mantida (build-time, sem runtime CSS) | É Windows 95; não serve como referência visual do Aero |

---

## Fontes

| # | Fonte | Versão / data | O que foi lido | Status |
|---|---|---|---|---|
| 1 | [khang-nd/7.css](https://github.com/khang-nd/7.css) | 0.21.1, 2025-07-27 | `dist/7.css` (jsdelivr), `gui/{_variables,_button,_window,_textbox,_slider,_tabs}.scss`, `gui/index.scss`, `package.json`, `README.md` | lido |
| 2 | [jsdelivr package API](https://data.jsdelivr.com/v1/package/npm/7.css) | — | lista de versões 0.1.0 → 0.21.1 | lido |
| 3 | [KasimAhmic/web-aero](https://github.com/KasimAhmic/web-aero) | push 2023-09-01 | `src/style.css`, `src/components/{window,taskbar}.ts`, `src/system/registry.ts`, `package.json`, `README.md` | lido |
| 4 | [khang-nd/win7](https://github.com/khang-nd/win7) | 1.0.1 | `src/css/{_windows,_taskbar,_themes,_desktop}.scss`, `src/css/core.scss`, `readme.md` | lido |
| 5 | [nainemom/win7](https://github.com/nainemom/win7) | — | `src/C:/Windows/system/components/Window.vue`, `Taskbar/Taskbar.vue`, `styles/{utils,constants}.js` | lido |
| 6 | [goph-R/WebWin7](https://github.com/goph-R/WebWin7) | 7.css 0.21.0 vendorizado | `index.html`, `README.md` | lido |
| 7 | [KaeruCT/desk.glitchy.website](https://github.com/KaeruCT/desk.glitchy.website) | 7.css **0.3.0** | `src/index.js`, `src/styles.css`, `package.json`, `README.md` | lido |
| 8 | [jdan/98.css](https://github.com/jdan/98.css) | 0.1.20 dist / 0.1.21 npm | `98.css` (unpkg) | lido |
| 9 | [botoxparty/XP.css](https://github.com/botoxparty/XP.css) | 0.2.6 | `XP.css` (unpkg) | lido |
| 10 | [VladIftime/vista.css](https://github.com/VladIftime/vista.css) | master | `gui/_variables.scss`, `gui/_window.scss`, `README.md` | lido |
| 11 | [Visnalize/makeaero](https://github.com/Visnalize/makeaero) | main | `app/window-glass/window-glass-client.tsx` (L48-460), `tailwind.config.ts` | lido |
| 12 | [makeaero.com/window-glass](https://makeaero.com/window-glass) | — | UI do gerador (defaults: opacity .60, radius 8px, 520x360) | lido |
| 13 | [w3c/svgwg#1142](https://github.com/w3c/svgwg/issues/1142) | aberto 2026-06-25 | corpo completo + resposta do WG | lido |
| 14 | [Visnalize/win7-ui](https://github.com/Visnalize/win7-ui) | 1.2.2, 2026-01-25 | `src/components/Button/Button.vue`, `src/index.js`, `package.json` | lido |
| 15 | npm registry | — | `7.css`, `98.css`, `xp.css`, `react95`, `@react95/core`, `win7-ui`, `aero.css`, `win7.css`, `aero-glass` | lido |
| 16 | [Visnalize/win7-simu](https://github.com/Visnalize/win7-simu) | — | só issue tracker, sem código | **não auditável** |
| 17 | Stack Overflow 14565520 (*Background blur with CSS*) | — | fetch **403** | **UNVERIFIED** |
