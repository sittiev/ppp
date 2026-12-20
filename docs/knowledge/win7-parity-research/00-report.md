# Windows 7 Aero 1:1 em stack web - relatório de viabilidade e método

Escopo: reconstruir a interface do Windows 7 (Aero) em HTML/CSS/JS com paridade
verificável, sem código-fonte do Windows e **sem VM nem ISO** (excluído pelo dono
do projeto). Data: 2026-12-13.

Dossiês detalhados nesta pasta:

| # | Arquivo | Cobre |
|---|---|---|
| 01 | `01-msstyles-groundtruth.md` | formato `.msstyles`, APIs, extração offline |
| 02 | `02-web-clones-css.md` | auditoria de 11 clones web (código-fonte real) |
| 03 | `03-aero-glass-rendering.md` | blur/colorização do DWM, receita CSS |
| 04 | `04-visual-parity-harness.md` | três oráculos, ledger, determinismo |
| 05 | `05-assets-fonts-legal.md` | fontes, ícones, licenças, marca |
| 06 | `06-design-system-metrics.md` | tokens, métricas por componente |
| 07 | `07-implementation-plan.md` | plano executável com ledger |

---

## TL;DR

1. **1:1 é alcançável em geometria, cor e tipografia; não é alcançável em vidro.**
   Tamanhos, gradientes, bordas e estados são números finitos e verificáveis contra
   o binário do tema. O blur do Aero depende de composição do DWM por trás de
   janelas nativas, o que a plataforma web não expõe (WebKit 245510, w3c/svgwg#1142).
2. **A verdade está no arquivo, não no sistema operacional.** O `Aero.msstyles` é um
   PE com 482 `RT_BITMAP` + registros de propriedade de 32 bytes; `pefile`/`LIEF` em
   Python puro leem tudo em Linux. Nenhum Windows é necessário para extrair geometria.
3. **Nenhum clone web é 1:1.** O 7.css é a melhor base e o padrão de fato do
   ecossistema, mas é aproximação por gradiente: **zero `border-image`**, corte de
   gradiente em 45% onde o original corta em 50%, e nenhuma cobertura de taskbar ou
   Start menu.
4. **O oráculo de pixel é o sprite, não o screenshot.** Renderizar o bitmap 9-slice
   com `border-image` dá o alvo geométrico exato; screenshots de documentação servem
   para especificação visual, não para diff de pixel.
5. **O que não é verificável deve ser declarado, não maquiado.** Vidro, ClearType e
   sombras ficam como `unverifiable` no ledger, com tolerância explícita - em vez de
   entrarem como "quase igual" e contaminarem a métrica.

---

## 1. Hierarquia de ground truth (sem VM)

Ordenada por força probatória. O plano usa esta ordem para decidir o que vira
asserção e o que vira `unverifiable`.

| Nível | Fonte | O que prova | Limite |
|---|---|---|---|
| **G1** | `.msstyles` (binário do tema) | sprites, margens 9-slice, sizing, cores, fontes por parte/estado | exige o arquivo; assets são Microsoft (uso local) |
| **G2** | sprite renderizado via `border-image` | geometria e cor do controle, sem SO | só o que o bitmap cobre |
| **G3** | spec numérica publicada (APIs, WPF `SystemParameters`) | métricas de sistema: caption, borda, scrollbar | valores de sistema, não por controle |
| **G4** | screenshots de documentação | aparência agregada, ordem visual | JPEG, DPI desconhecido, mockups |
| **G5** | clones web (7.css, makeaero, vista.css) | ponto de partida, tokens já minerados | aproximações, algumas erradas |
| **G6** | memória/opinião de fórum | pistas | não é asserção |

Regra do plano: **nenhum número entra no CSS sem apontar para G1-G3.** G4 e G5
podem sugerir, nunca decidir.

### 1.1 O achado que viabiliza tudo

`aero.msstyles` do Wine (LGPL) existe nesta máquina: 7.589.907 bytes, 482
`RT_BITMAP`, INI `BLUE_INI` legível com `[Button.Pushbutton] SizingMargins = 8,8,8,8`.
Ou seja: **há um arquivo de tema aberto, parseável e legal para calibrar o
pipeline hoje**, mesmo sem o binário genuíno do Windows 7. O genuíno
(`6.1.7601.17514`) tem SHA256 `cae5a560...45c2` documentado; quando aparecer, o
mesmo parser lê.

Pipeline exercitado nesta sessão, não só descrito: `pefile` + `PIL` leram as 482
entradas e **decodificaram 482/482 bitmaps** para PNG (274 combinações de
tamanho/modo; as tiras de estado aparecem como `52x1040`, `19x152` etc.). Header
`BITMAPV5HEADER` (124 bytes) exige reconstruir o `BITMAPFILEHEADER` com
`bfOffBits = 14 + headerSize + palette`. Detalhe que custa uma hora de debug: no
`pefile`, `RT_BITMAP` é **Id 2**, não 3.

Cuidado registrado no dossiê 01: o Wine **não abre temas v4** e sua geometria é
aproximação - ele serve para validar o pipeline, não como alvo final de pixel.

---

## 2. O que é 1:1 possível, e o que não é

### 2.1 Reproduzível com fidelidade alta

- **Geometria**: caixa de botão `75x23`, `border-radius` 3, caption 21-22 px,
  scrollbar 17 px, checkbox/radio 14 px, linha de listview, altura de menu.
- **Gradientes e estados**: paradas de cor, hard stops, bordas por estado
  (normal/hover/active/disabled/default), cores exatas.
- **Tipografia**: Segoe UI 9 pt = 12 px a 96 DPI, fallback métrico Selawik.
- **Espaçamento**: margens de dialog, gutters, `9-slice` como `border-image`.
- **Glifos de caption**: são bitmaps pequenos, reproduzíveis como PNG ou SVG.

### 2.2 Aproximável, com diff declarado

- **Vidro (blur + colorização)**: o kernel é Gaussiano com **σ = 3 px**
  (`filterRadius = ceil(σ × 2.3) = 7`, confirmado em `D3DGlassRealizer.cpp` do
  OpenGlass, comentário "Mirrors Win7 DWM logic"). `backdrop-filter: blur(3px)` usa
  o mesmo parâmetro (`stdDeviation`), então o raio é reproduzível. O que não é:
  o blur pegar o desktop atrás da janela, e a cadeia de colorização completa.
- **Sheen/reflexo da moldura**: camadas de gradiente, mensurável por amostragem.
- **Sombras de janela**: aproximável, sem métrica oficial publicada.

### 2.3 Não reproduzível

- **Composição por trás de janelas nativas**: `backdrop-filter` só amostra o que
  está na própria página. `backdrop-filter: url(#svg)` com `feDisplacementMap` não
  é interoperável e WebGL não pode ler o backdrop por segurança.
- **ClearType/subpixel**: o rasterizador do browser não expõe o mesmo controle;
  a própria comparação entre máquinas já varia.
- **Aero Peek / Flip 3D**: dependem do compositor do SO.

---

## 3. Diagnóstico do código atual

O site usa 7.css v0.21.1. Antes de apontar desvio, uma correção de escopo que evita
trabalho errado: **as superfícies de vidro do site não são alvos de paridade.**
`.aero-dock` (`styles.scss:4084`), `.drawing-all` (`4387`) e `#window-blur` (`214`)
são chrome próprio do site, com `blur(14-16px) saturate(1.8)` escolhido a dedo. O
Aero do Windows 7 não tem dock nem esse overlay: mexer ali seria piorar o design
para perseguir um original que não existe.

O que é desvio de paridade de verdade, e é herdado do 7.css:

| Onde | Hoje (7.css) | Alvo | Evidência |
|---|---|---|---|
| `--w7-el-grad` | hard stop em **45%** | **50%** | dossiê 04 (conflito declarado) |
| todo controle | gradiente, **sem `border-image`** | sprite 9-slice do tema | dossiê 02 |
| `.window.glass` | `backdrop-filter: blur(4px)` | `blur(3px)` + tint | σ=3 do DWM (dossiê 03) |
| escopo | controles + moldura | falta taskbar e Start menu | dossiê 02 |

Os três primeiros são mudanças pequenas e verificáveis sem oráculo externo. O quarto
é escopo: o 7.css nunca cobriu o shell.

---

## 4. Método: três oráculos

Detalhe e comandos no dossiê 04. Resumo:

- **O1 - sprite-as-oracle (mais forte)**: o PNG do tema renderizado com
  `border-image` é o alvo. Compara-se o componente CSS puro contra ele. Testa
  geometria e cor sem SO. Gotcha: `border-width: 0` impede a pintura.
- **O2 - screenshot-as-oracle**: corpus local de 122 figuras em
  `docs/knowledge/windows-7-uxguide/images/`. Escala detectada por âncora conhecida
  (botão 75x23), recorte por `matchTemplate`/`TM_CCOEFF_NORMED` com abort em
  score < 0.95, cor por mediana de patch (JPEG). Serve para especificação, não para
  pixel-perfect.
- **O3 - spec numérica**: asserções discretas, sem imagem:
  `box === {w:75,h:23}`, `pixel(x,y) ≈ #eaf6fd` com ΔE, `borderTop === 1px`,
  `radius === 3px`. É o oráculo que roda em CI sem flake.

### 4.1 Ledger

Uma linha por (componente, parte, estado, viewport, oráculo, asserção, tolerância,
status). `unverifiable` é estado de primeira classe, com motivo. Cobertura é
calculada, não declarada.

---

## 5. Licença e marca

Resumo do dossiê 05, porque isso decide o que pode ir para produção:

| Item | Pode? |
|---|---|
| Recriar o visual em CSS próprio | sim - layout de UI não é protegido |
| `font-family: "Segoe UI"` (se instalada) | sim |
| Self-host de Segoe UI (`@font-face url()`) | **não** - proibido pelo FAQ de fontes da Microsoft |
| Selawik (OFL 1.1, métrico) | sim, renomeando se converter formato |
| Sprites/ícones/sons/wallpapers do Windows | uso local de pesquisa; **não redistribuir** |
| Copiar 7.css inteiro | MIT no código, mas os PNGs embutidos são da Microsoft |
| web-aero | AGPL-3.0, inviável em site fechado |
| Logo e nome "Windows 7" em domínio/produto | **não** - diretriz de marca |

Consequência para o plano: a camada de paridade usa assets só em `dev/parity/`
(gitignored), e a produção usa equivalentes livres.

---

## 6. Veredito

**Confio** no método: geometria e cor são extraíveis e verificáveis sem Windows, com
oráculo forte (sprite) e oráculo determinístico (spec numérica). **Desconfio** de
qualquer afirmação de "1:1" que inclua vidro, ClearType ou sombra sem marcar
tolerância - nesses três, "1:1" é indiferenciável de "parecido".

O plano executável está em `07-implementation-plan.md`.
