# 06 - Design system e métricas do Windows 7 / Aero

> Pesquisa: 2026-12-13. Escopo: números canônicos de UI (tamanhos, espaçamentos, tipografia, cores, timing) para reconstruir o Windows 7 1:1 em web.
> Regra: todo número tem fonte ou método. Sem fonte = **UNVERIFIED** com o range observado.
> Convenção de confiança: **alta** (doc primária Microsoft ou código-fonte citado), **média** (fonte secundária que cita primária, ou medição própria reprodutível), **baixa** (fórum/terceiro sem reprodutibilidade).
> Complementa `03-aero-glass-rendering.md` (vidro/DWM) e `01-msstyles-groundtruth.md` (formato do tema). Aqui o foco é o **client area e o chrome mensurável**.

---

## TL;DR

1. O documento canônico é o **Windows User Experience Interaction Guidelines** (criado para o Win7, congelado em 2021), ainda publicado em `learn.microsoft.com/windows/win32/uxguide/*`. A tabela de tamanhos e a de espaçamento estão em **`vis-layout` § Recommended sizing and spacing** e são a fonte primária deste documento [S1][S2].
2. Tamanhos oficiais a 96 DPI com Segoe UI 9 pt: **botão 75x23**, **textbox/combobox 23 de altura** (+16 por linha extra), **checkbox/radio 17 de linha (glifo 13x13)**, **slider 24**, **progress bar 160 ou 355 x 15**, **texto estático 13**, **scrollbar 17** [S1][S3].
3. Espaçamento oficial: **margem de dialog 11 px**, **7 px entre controles relacionados / botões**, **11 px entre não relacionados**, **5 px entre label e controle**, **3 px entre não interativos**, **indent de dependência 18 px**. Não existe regra "7/12": o "12" que circula é o **indent em DLU (=18 px)**; o "7" é o espaçamento relacionado [S1][S3].
4. **Armadilha do DLU**: 1 DLU horizontal = **1,75 px** e vertical = **1,875 px** para Segoe UI 9 pt; a coluna em pixels da UX Guide foi convertida com fatores de **Tahoma 8 pt** (1,50/1,625), por isso 50x14 DLU aparece como 75x23 e não 88x26. **Use os pixels impressos, não reconverta** [S3].
5. Tipografia: **Segoe UI 9 pt = 12 px**, ClearType, **line-height nativo 15 px**; caption é **regular, não bold**; instrução principal **12 pt (16 px) #003399**; grupo de listview 11 pt; tooltip #575757 [S1][S3][S4].
6. Cores de sistema Aero: `Btnface #F0F0F0`, `Window #FFFFFF`, `Highlight #3399FF`, `Hotlight #0066CC`, `GrayText #6D6D6D` (Win7; Vista era #808080), `WindowFrame #646464`, `Scrollbar #C8C8C8`; caption inativo `#BFCDDB → #D7E4F2` [S3].
7. Métricas de janela medidas em screenshot 1:1: **caption 21 px** (+ padded border 4 px em cima e embaixo = faixa de ~29-30 px), **borda 8 px** (7 de vidro + 1 de sombra), **botões de caption ~28/28/47 x 19-20** (fechar mais largo), **taskbar 40 px**, **scrollbar 17 px**, **menu bar ~20 px**, **linha de listview 21 px** [S4][S5][S6][MED].
8. Start menu medido em screenshot 1:1 1024x768: **402 x 456 px**, painel esquerdo **251 px**, direito **150 px**, passo de item **38 px** (esquerda) e **~35 px** (direita), caixa de busca **250 x ~32 px**. Orb visível **~36-38 px**; ícone da taskbar **32 px**; passo de botão **~61-62 px** [MED].
9. Animação: a UX Guide manda **100-300 ms**, de preferência **167 ms (1/6 s) ou 250 ms (1/4 s)**, começando em **<50 ms**; hover/click **<50 ms**; transições "breves" **<200 ms** [S7]. O WPF Aero documenta hover-in 300 / hover-out 200 / press 100 ms e checkbox 300 ms; o pulse do botão default é um loop de 2 s a 10 fps [S3].
10. Kit mais fiel pronto: **7.css** (o que o projeto já usa) para componentes; para Figma, "Aero UI (Windows 7)" e "Aero Styles (UI Kit)" são os únicos kits Win7-específicos localizados - **não auditados**, trate como referência visual, não como verdade numérica.

---

## 1. Como ler os números (unidades)

| Unidade | Definição | Equivalência a 96 DPI | Fonte |
|---|---|---|---|
| pixel relativo | 1 px de tela a 96 DPI com Segoe UI 9 pt | 1 px | [S1] |
| DLU horizontal | 1/4 da largura média de caractere da fonte do dialog | **1,75 px** (Segoe UI 9 pt) | [S3][S8] |
| DLU vertical | 1/8 da altura de caractere da fonte do dialog | **1,875 px** | [S3][S8] |
| dialog base unit | largura x altura médias da fonte | **7 x 15 px** (Segoe UI 9 pt) | [S3] |
| pt | 1/72 pol | 9 pt = 12 px; 12 pt = 16 px | [S1][S3] |

Regras práticas:

- A coluna "pixels" das tabelas oficiais é a que **os diálogos realmente medem**. Reconverter DLU com 1,75/1,875 gera valores ~17% maiores [S3].
- Tudo neste documento é **96 DPI**. Em 120/144 DPI o SO escala, mas com arredondamento próprio; para paridade web, escale por `rem`/`em` a partir de uma base de 12 px, não por px fixo.
- "Relative pixel" e "px" aqui são a mesma coisa; "DLU" é a unidade de layout do Win32.

---

## 2. Tabela de tokens (nome, valor, unidade, fonte)

### 2.1 Layout e espaçamento

| Token | Valor | Unidade | Fonte |
|---|---|---|---|
| margem de dialog (todos os lados) | 11 | px | [S1] |
| label -> controle associado | 5 | px | [S1] |
| controles relacionados | 7 | px | [S1] |
| controles não relacionados | 11 | px | [S1] |
| primeiro controle em group box | 16 (do topo) | px | [S1] |
| controles dentro de group box | 7 | px | [S1] |
| botões lado a lado (h/v) | 7 | px | [S1] |
| último controle em group box | 11 (da base) | px | [S1] |
| da borda esquerda do group box | 9 | px | [S1] |
| label ao lado de controle | 5 (do topo do controle) | px | [S1] |
| entre parágrafos | 11 | px | [S1] |
| mínimo entre interativos | 5 (ou 0, encostado) | px | [S1] |
| mínimo entre não interativo e qualquer | 3 | px | [S1] |
| indent de controle dependente | 18 (12 DLU) | px | [S3] |
| faixa de comandos do dialog (1 linha de botões) | 40 | px | [S3] |
| separador conteúdo/comandos | 1 px `#DFDFDF` | px | [S3] |
| margem interna de janela (7.css) | 6 (`--w7-w-space`) | px | [S9] |
| raio de janela (7.css) | 6 (`--w7-w-bdr`) | px | [S9] |

> O par "18 px / 12 DLU" do indent vem assim da fonte; a 1,75 px/DLU daria 21 px. Use **18 px** (valor impresso/medido), pela mesma razão da §1.

### 2.2 Controles

| Componente | Largura | Altura | Fonte |
|---|---|---|---|
| command button (padrão Win32) | 75 (visível 73) | 23 (visível 21) | [S1][S3] |
| text box / combo (1 linha) | conteúdo + 30% | 23 | [S1] |
| linha extra de text box | - | +16 | [S1] |
| checkbox (linha) | - | 17; glifo 13x13 | [S1][S3] |
| radio (linha) | - | 17; glifo 13x13 | [S1][S3] |
| static text (linha) | - | 13 | [S1] |
| slider | - | 24 (thumb 11x22) | [S1][S3] |
| progress bar | 160 ou 355 | 15 | [S1] |
| command link | - | 41 (1 linha) / 58 (2 linhas) | [S1] |
| drop-down list | conteúdo + 30% | 23 | [S1] |
| scrollbar | 17 | - | [S1][S3] |
| botão de drop do combo | 17 | 23 | [S3] |
| seta do combo | 7 | 4 | [S3] |
| tab (7.css) | conteúdo | ~21-22 | [S9] (baixa) |
| header de listview (7.css) | - | 22 | [S9] |

### 2.3 Chrome de janela / shell (medido, ver §5)

| Token | Valor | Unidade | Fonte |
|---|---|---|---|
| caption height (métrica do tema) | 21 (Win7) / 19 (Vista) | px | [S3] |
| padded border | 4 | px | [S3] |
| faixa total acima do cliente | 29-30 | px | [S4][MED] |
| borda redimensionável total | 8 (4 frame + 4 padded) | px | [S3][S4] |
| botão minimizar/maximizar | ~28 x 19-20 | px | [MED] |
| botão fechar | ~45-47 x 19-20 | px | [MED] |
| grupo de botões de caption | ~103-105 x 20 | px | [MED] |
| menu bar | ~20 | px | [MED] |
| taskbar | 40 | px | [S5][S6] |
| ícone na taskbar | 32 | px | [S6] |
| orb (glifo visível) | 36-38 | px | [MED] |
| passo de botão da superbar | 61-62 | px | [MED] |
| listview row (details, 16 px icon) | 21 | px | [MED] |
| start menu (largura x altura) | 402 x 456 | px | [MED] |
| start menu, painel esquerdo | 251 | px | [MED] |
| start menu, painel direito | 150 | px | [MED] |
| start menu, passo de item (esq/dir) | 38 / ~35 | px | [MED] |
| start menu, search box | 250 x ~32 | px | [MED] |

### 2.4 Cores

| Token | Valor | Fonte |
|---|---|---|
| superfície de dialog (`COLOR_BTNFACE`) | `#F0F0F0` | [S3] |
| cliente / campos | `#FFFFFF` | [S3] |
| texto | `#000000` | [S1][S3] |
| texto desabilitado (`GrayText`) | `#6D6D6D` (Win7) / `#808080` (Vista) | [S3] |
| seleção (`COLOR_HIGHLIGHT`) | `#3399FF` + texto branco | [S3] |
| link (`COLOR_HOTLIGHT`) | `#0066CC`; hot/pressed `#3399FF` | [S1][S3] |
| instrução principal | `#003399` em 12 pt | [S1][S3] |
| tooltip texto / borda / corpo | `#575757` / `#767676` / `#FFFFFF -> #E4E5F0` | [S3] |
| borda de campo | `#ABADB3` topo, `#E2E3EA` lados, `#E3E9EF` base | [S3] |
| borda de botão (repouso) | `#707070` (WPF/screenshot) ou `#8E8F8F` (hint Win32) | [S3] |
| borda de list/tree/listbox | `#828790` | [S3] |
| borda de group box | `#D5DFE5` | [S3] |
| caption inativo (Basic/Classic) | `#BFCDDB -> #D7E4F2` | [S3] |
| caption ativo (Basic/Classic) | `#99B4D1 -> #B9D1EA` | [S3] |
| glass padrão ("Sky") | `#74B8FC` a ~42% de alpha | [S3] |
| anel do botão default | `#04CCFF` (hint) / `#F900CCFF` (WPF) | [S3] |

### 2.5 Tipografia

| Token | Valor | Fonte |
|---|---|---|
| fonte de UI | Segoe UI (ClearType) | [S1][S3] |
| tamanho padrão | 9 pt = 12 px | [S1][S3] |
| line-height nativo | 15 px | [S3] |
| caption | 9 pt regular | [S1][S3] |
| body / label | 9 pt | [S1] |
| instrução principal | 12 pt = 16 px, `#003399` | [S1][S3] |
| header de grupo (listview) | 11 pt `#003399` | [S1][S3] |
| nome de arquivo em conteúdo | 11 pt preto | [S1] |
| documento (Calibri) | 9 pt corpo / 17 pt título | [S1] |
| mínimo | não usar Segoe UI abaixo de 9 pt | [S1] |
| comprimento de linha | ~65 caracteres | [S1] |

### 2.6 Movimento

| Token | Valor | Fonte |
|---|---|---|
| duração geral | 100-300 ms | [S7] |
| durações "preferidas" | 167 ms ou 250 ms | [S7] |
| início do animation | <50 ms após o evento | [S7] |
| hover / click / selection | <50 ms | [S7] |
| transição "breve" | <=200 ms | [S7] |
| botão: hover-in / hover-out / press | 300 / 200 / 100 ms (WPF Aero) | [S3] |
| checkbox/radio: press e check | 300 ms (WPF Aero) | [S3] |
| pulse do botão default | 0->1 em 0,5 s, segura até 0,75 s, ->0 em 2,0 s, loop a 10 fps | [S3] |
| marquee do progress | passo a cada 30 ms (`PBM_SETMARQUEE`) | [S3] |
| glint do progress (WPF) | 200 px/s + 1 s de pausa | [S3] |
| tooltip | 500 ms inicial, 5 s auto-pop, 100 ms reshow | [S3] |

---

## 3. Tipografia em detalhe

Fonte primária: `vis-fonts` § Fonts and colors [S1] + `AeroStyle.xml`/WPF via [S3].

| Papel | Theme symbol | Fonte, cor |
|---|---|---|
| Caption | `CaptionFont` | 9 pt `#000000` Segoe UI (**regular**) |
| Main instruction | `MainInstruction` | 12 pt `#003399` Segoe UI |
| Instruction | `Instruction` | 9 pt `#000000` |
| Body / label | `BodyText` | 9 pt `#000000`; bold ou italic com parcimônia |
| Texto desabilitado | `Disabled` | `#323232` na UX Guide [S1]; `#6D6D6D` no `AeroStyle.xml` [S3] |
| Link | `HyperLinkText` | 9 pt `#0066CC`; hot `#3399FF` |
| Header de grupo | - | 11 pt `#003399` |
| Nome de arquivo | - | 11 pt `#000000` |
| Documento | - | Calibri 9 pt / 17 pt |

Notas:

- **12 px = 9 pt a 96 DPI.** O line box nativo do Win7 para Segoe UI 9 pt é **15 px**; `line-height: 1.25` (15/12) é a aproximação correta, não 1.5 [S3].
- Caption **não é bold** no Aero; bold aparece em títulos de body e labels [S3].
- ClearType é o rasterizador; em web, `-webkit-font-smoothing: antialiased` piora a paridade (o ClearType é subpixel). Sobre vidro o Aero **desliga** o subpixel e usa grayscale + glow branco de ~12 px (`DrawThemeTextEx` + `DTT_GLOWSIZE`) [S3].
- **Fonte de ícones**: o Win7 não usa icon font na UI nativa - usa `.ico`/bitmaps (16/20/24/32/48/256) e, para símbolos avulsos, **Segoe UI Symbol** (fonte de sistema desde o Win7, listada pela Microsoft para "Windows 7") [S1][S10][S22]. Em web, mapear ícones para SVG/PNG é mais fiel que uma icon font; usar Segoe UI Symbol só para glifos textuais (setas, bullets, controles de player).
- A UX Guide manda no máximo **65 caracteres** por linha de texto [S1].

---

## 4. Tamanhos de controle e ícones (oficial)

### 4.1 Tabela oficial (9 pt Segoe UI, 96 DPI)

| Controle | DLU | Pixels |
|---|---|---|
| Check boxes | 10 | 17 |
| Combo boxes | largura do maior item + 30% x 14 | idem x 23 |
| Command buttons | 50 x 14 | **75 x 23** |
| Command links | 25 / 35 | 41 / 58 |
| Drop-down lists | largura + 30% x 14 | idem x 23 |
| List boxes | largura + 30% x N itens (mín. 3) | - |
| List views | colunas sem truncar x N itens | - |
| Progress bars | 107 / 237 x 8 | **160 / 355 x 15** |
| Radio buttons | 10 | 17 |
| Sliders | 15 | 24 |
| Text (static) | 8 | 13 |
| Text boxes | largura + 30% x 14 (+10/linha) | idem x 23 (+16/linha) |
| Tree views | largura + 30% x N itens (mín. 5) | - |

Fonte: [S1]. O acréscimo de 30% é para localização; para texto que será traduzido, até 200% em strings curtas.

### 4.2 Ícones

| Uso | Tamanhos | Fonte |
|---|---|---|
| Ícone de aplicação / item de Control Panel | 16, 32, 48, **256** | [S11] |
| Classic mode | 16, 24, 32, 48, 64 | [S11] |
| Toolbar | 16, 24, 32 (sempre flat) | [S11] |
| Dialog / wizard | 32, 48 | [S11] |
| Overlays de shell | 10, 16, 24, 128 | [S11] |
| Balloon | 32, 40 | [S11] |
| Taskbar / superbar | 32 | [S6] |
| Start menu (programas) | 16; painel usa 24 | [S10] |
| Alt+Tab / Quick Launch | escala de 48 | [S11] |
| Mínimo de alvo para mouse | 16x16 | [S1] |
| Alvo para toque | 23x23 (frequente: 40x40) | [S3] |

Perspectiva: 16 px e menores são frontais; acima disso, em perspectiva. Sombra 30-50% de opacidade nas versões pequenas [S11].

---

## 5. Métricas de janela, taskbar e Start menu (medidas)

### 5.1 Método

Medição em screenshots **1:1 a 96 DPI**, com a taskbar de 40 px como régua de calibração:

1. Desktop completo 1024x768 (toastytech.com, Win7 RTM, Start menu aberto) [S12].
2. Crop oficial da taskbar 800x40 da Wikipedia (`File:Windows 7 Taskbar.png`) [S5] - o próprio crop confirma 40 px.
3. Notepad com frame de vidro, 396x296, do arquivo local `docs/knowledge/windows-7-uxguide/images/win-window-frames-image1.png` [S4].
4. Explorer (Documents) 1024x768, `win7peek.png` [S13].

Script usado (reproduzível): varredura de linha/coluna com PIL detectando bordas e bandas de texto; cada número abaixo cita o arquivo de origem. Um recorte de 3x foi inspecionado visualmente para confirmar que as bandas medidas eram as esperadas.

### 5.2 Resultados

| Medida | Valor medido | Como | Confiança |
|---|---|---|---|
| taskbar | **40 px** | crop 800x40 + banda y728-767 no desktop | alta |
| caption (faixa não-cliente acima do cliente) | **29-30 px** | Notepad: y20..y48 até a menu bar | alta |
| borda esquerda | **8 px** (7 vidro + 1 sombra) | Notepad: x21..x28 | alta |
| botão minimizar | ~28 x 19 | separadores em x266/294 | média |
| botão maximizar | ~27 x 19 | x294..320 | média |
| botão fechar | **45-47 x 19-20** | fill vermelho x321..367, y20..38 | alta (Vista-era screenshot) |
| menu bar | ~19-20 px | y49..y67 | alta |
| scrollbar vertical | **17 px** | Notepad x350..365 | alta |
| listview row (details) | **21 px** | Explorer: baselines 239 e 260 | alta |
| start menu | **402 x 456** | x8..409, y252..707 | alta |
| painel esquerdo / direito | **251 / 150** | divisória x259 | alta |
| passo de item (esquerda) | **38 px** | 9 bandas de texto consecutivas | alta |
| passo de item (direita) | **~35 px** | 10 bandas | média |
| search box | **250 x ~32** | x9..258, y~654..686 | média |
| orb visível | **~36-38 px** | crop 3x da taskbar | média |
| passo de botão da superbar | **~61-62 px** | centros de IE/Explorer/WMP | média |
| ícone da taskbar | 32 px | glyph bbox | média |

Confronto com as APIs (o porquê da confusão 21 vs 30):

| Fonte | Caption | Borda | Observação |
|---|---|---|---|
| `SystemParameters.CaptionHeight` (Win7 + Aero) | **21** | `BorderWidth` = **5** | valores que o WPF retorna [S4] |
| `SystemParameters` com Aero desligado | 18 | 1 | [S4] |
| Observado na tela (mesma máquina) | **30** | **8** | autor do SO mediu 30 e 8 [S4] |
| `AeroStyle.xml` (Win7) | 21 | padded border 4 | [S3] |

Interpretação: 21 é a **área de caption**; a faixa visível soma o padded border nos dois lados (21 + 4 + 4 ≈ 29) e o 1 px de moldura; a borda lateral soma frame (4) + padded (4) = 8. Para o CSS, o token útil é **`--w7-titlebar-height: 30px`** e **`--w7-frame-border: 8px`**, não os valores de API isolados.

> Nota do `01-msstyles-groundtruth.md`: o valor definitivo sai de `GetThemePartSize(TS_TRUE)` / `GetThemeMargins` no `Aero.msstyles`. As medições acima são o alvo visual; a API é o árbitro.

### 5.3 Estados dos botões de caption

- No **Win7 Aero os botões são vidro neutro em repouso** - inclusive o fechar, que **só fica vermelho no hover**. O screenshot do Notepad com fechar vermelho é de era Vista (a UX Guide foi escrita no ciclo Vista/7) [S4][S13].
- No Win8/10 o fechar é vermelho em repouso. **Não portar esse comportamento para um clone de Win7** [S3].
- Tamanhos de botão de caption do Win7 não estão em documento oficial; as medidas de 28/28/47 x 19-20 vêm de screenshot. Doc 03 registra 26x20 e 45x20 medidos em Win8; o Win7 é próximo, **UNVERIFIED** no oficial [S3][MED].

---

## 6. Cores

### 6.1 Paleta de sistema (fixa, não depende do wallpaper)

Fonte: `AeroStyle.xml` (SDK) via [S3]; os mesmos valores aparecem em [S1] para texto/link.

| Slot | Valor | Uso |
|---|---|---|
| `Window` | `#FFFFFF` | cliente, campos, listas |
| `Btnface` | `#F0F0F0` | face de dialog, command band, menu/menu bar |
| `WindowText` | `#000000` | texto normal |
| `GrayText` | `#6D6D6D` | texto desabilitado (Win7) |
| `Highlight` | `#3399FF` | seleção + texto branco |
| `Hotlight` | `#0066CC` | links |
| `WindowFrame` | `#646464` | moldura de campos/popups |
| `Scrollbar` | `#C8C8C8` | trilho (tier clássico) |
| `3DLight` / `3DShadow` | `#E3E3E3` / `#A0A0A0` | bevel clássico |
| `InfoBk` / `InfoText` | `#FFFFE1` / `#000000` | tooltip **só no tier Classic** |

### 6.2 Cores desenhadas (WPF Aero, valores de gradiente)

| Família | Valores | Usado em |
|---|---|---|
| Face em repouso | `#F3F3F3 -> #EBEBEB` ‖ `#DDDDDD -> #CDCDCD` | botão, tab, drop-down |
| Hover | `#EAF6FD -> #D9F0FC` ‖ `#BEE6FD -> #A7D9F5` | botão, tab |
| Borda hover | `#3C7FB1` | botão, check, radio, thumb |
| Pressed | `#C2E4F6` ‖ `#ABDAF3 -> #90CBEB` | botão |
| Borda pressed | `#2C628B` | botão, check, radio, slider |
| Disabled | face `#F4F4F4`, borda `#ADB2B5`, texto `#ADADAD` | todo chrome WPF |
| Bordas neutras | `#707070` (botão), `#8E8F8F` (check), `#ABADB3` (campo), `#828790` (lista), `#767676` (tooltip), `#959595` (menu/scroll) | - |

`‖` = parada dura no mesmo offset - é o que produz o brilho "glossy" do Aero; um gradiente suave perde a assinatura [S3].

### 6.3 Vidro

- Cor padrão de colorização do Win7: **`#74B8FC` a ~42%** (`ColorizationColor=0X6B74B8FC`) [S3].
- **Não existe accent no Aero**: a cor do vidro tinge moldura, taskbar e Start menu, nunca controles. `Highlight` continua `#3399FF` com qualquer cor de vidro [S3].
- Glass é translúcido sobre o wallpaper: **cor amostrada em screenshot não é token**. Ex.: a taskbar sobre wallpaper azul mede `#335068`; sobre outro wallpaper muda. Use camadas com alpha, não hex [S3][MED].
- Blur do DWM: sigma 3 px, `backdrop-filter: blur(3px)`; detalhes em `03-aero-glass-rendering.md`.

### 6.4 O que NÃO é cor do Aero

- `#FFFFE1` (amarelo de tooltip) é `COLOR_INFOBK` do tier Classic - o tooltip Aero é branco-azulado [S3].
- "Accent color" aplicada a botões = Windows 10, não Aero [S3].
- `#FFFFE1` e `#99B4D1` só aparecem em Basic/Classic; não use como face de dialog [S3].

---

## 7. Anatomia por componente

Todos os valores de pintura vêm do WPF `PresentationFramework.Aero` (MIT) via [S3], salvo indicação.

### 7.1 Botão (push button)

- 4 camadas: face, borda 1 px raio **2,75**, anel interno branco 1 px (inset 1,5 / raio 1,75), label 9 pt.
- Repouso: `#F3F3F3@0 -> #EBEBEB@0.5 ‖ #DDDDDD@0.5 -> #CDCDCD@1`, borda `#707070`.
- Hover: `#EAF6FD -> #D9F0FC ‖ #BEE6FD -> #A7D9F5`, borda `#3C7FB1`.
- Pressed: `#C2E4F6 ‖ #ABDAF3 -> #90CBEB`, borda `#2C628B`; anel removido, sombra interna 2 px `#80333333` no topo/esquerda; **o label não desloca**.
- Disabled: face flat `#F4F4F4`, borda `#ADB2B5`, texto `#ADADAD`.
- **Default**: mesma face + anel interno ciano sólido `#F900CCFF` (hint Win32 `#04CCFF`) + overlay de hover pulsando em loop de 2 s (10 fps). É o "glow azul animado".
- Foco: retângulo pontilhado 1 px (dash 1 2), inset 2 px, na cor do texto; **só aparece com navegação por teclado** (`UISF_HIDEFOCUS`).
- Tamanho: 75x23 (visível 73x21 por causa da borda transparente de 1 px do Win32).

### 7.2 Checkbox e radio

- Glifo **13x13** em linha de **17 px**; borda `#8E8F8F`, poço `#F4F4F4`.
- Hover: borda `#3C7FB1`, poço `#DEF9FA`; pressed: borda `#2C628B`, poço `#C2E4F6`.
- Check em `#31347C`; estado misto é quadrado azul preenchido (a única vez que o check fica azul).
- Radio: mesmo poço redondo; dot radial `#E5E5E5@0.1 -> #5DCEDD@0.35 -> #0B82C7@1` com anel `#193B55`.
- Aero **não tem toggle switch** [S3].

### 7.3 Text box

- Altura 23; raio 1; borda em gradiente de **1 px sobre 20 px**: topo `#ABADB3`, lados `#E2E3EA`, base `#E3E9EF` (a "borda interna" que dá o aspecto afundado).
- Hover: `#5794BF / #B7D5EA / #C7E2F1`; foco: `#3D7BAD / #A4C9E3 / #B7D9ED`; **sem retângulo pontilhado dentro do campo**.
- Disabled: borda `#ADB2B5`, fundo `#F4F4F4`.
- Placeholder `#575757`, desaparece no foco; máscara de senha ● (U+25CF).

### 7.4 Combo box

- Drop-down list = botão de largura total, preso no estado pressed enquanto aberto.
- Combo editável = text box + botão quadrado de **17 px** de largura; seta **7x4** preta (`#AFAFAF` desabilitada).
- Lista branca, quadrada, moldura `#646464`, item destacado `#3399FF` chapado com texto branco, popup shadow.

### 7.5 Tab control

- Repouso: face de botão (gradiente cinza em duas bandas), bordas `#8C8E94` em três lados.
- Hover: azuis de hover + borda `#3C7FB1`.
- Selecionada: **flat `#F9F9F9`**, cresce 2 px para fundir com a página `#F9F9F9`; conteúdo 4 px dentro da página emoldurada.
- Hint Win32 traz accent laranja `#FFC83C` que nenhuma fonte desenhada confirma - **ignorar** [S3].

### 7.6 Progress bar

- Estado = cor: normal **verde `#52D763`**, erro **`#E40021`**, pausado **`#DCD400`**, parcial `#0094AD` (inacessível publicamente) [S3].
- Trilho WPF `#BABABA -> #C7C7C7 -> #BABABA`; indicador `#01D328` com wash verde (~`#5BE969` efetivo), glint branco de 100 px a 200 px/s com 1 s de pausa.
- Barra do Win32 é **lisa**; as partes "chunked" estão deprecated.
- Altura 15; larguras canônicas 160/355 [S1].

### 7.7 Scrollbar Aero

- **17 px** de largura; thumb com a mesma gramática de brilho do botão.
- Repouso thumb `#F3F3F3 #E8E8E9 ‖ #D6D6D8 #BCBDC0`, borda `#959595`; hover `#E3F4FC -> #A9DBF6`, borda `#3C7FB1`; pressed `#CAECF9 -> #66BADD`, borda `#15598A`.
- Setas **sem chrome até o ponteiro entrar na barra**; trilho `#E1E1E1 -> #EDEDED -> #E3E3E3` (ou `#F4F4F4` quando não há o que rolar).
- Thumb com 3 linhas de gripper quando >15 px; célula de canto `#F0F0F0`.
- A scrollbar do Win7 é **gutter permanente** (não overlay como no Win8+).

### 7.8 Menus

- Popup `#F5F5F5`, borda 1 px `#959595` (hint `#F4F4F4`), sombra de popup de 5 px.
- Gutter de ícone **28 px** `#F1F1F1`; item quente `#34C5EBFF -> #3481D8FF` dentro de borda `#8071CBF1`, raio 2.
- Linhas com padding 2,3,2,3; coluna de ícone 24 px; 37 px até o atalho; 17 px para a seta de cascata 4x7.
- Separador: par `#E0E0E0` + branco em slot de 12 px.
- Menu bar = `#F0F0F0` com gradiente cinza do WPF; item hover só contornado `#90717070`; aberto = pressed.

### 7.9 Tooltip e balloon

- Tooltip **não é amarelo**: corpo `#FFFFFF -> #E4E5F0`, borda `#767676`, raio ~2, texto `#575757`, sombra de 5 px.
- Balloon: mesmo corpo, canto mais arredondado, título 12 pt `#003399`; ícone 32x32 (48 no balloon grande) [S3][S11].
- Texto: título até 48 caracteres, corpo até 200 (255 máx) [S14].

### 7.10 Dialog

- Duas bandas: **conteúdo branco** em cima, **command band `#F0F0F0` de 40 px** embaixo, separadas por 1 px `#DFDFDF`.
- Ícone 32x32 em (10,10) numa grade de 10 px; instrução principal 12 pt `#003399`.
- Botões à direita, ordem OK / [Do it] / Yes, [Don't] / No, Cancel, Apply, Help.
- **Aero não escurece o desktop** atrás de modal comum; só o UAC usa secure desktop.
- Group box: borda `#D5DFE5`, degrau de 2 px no canto, título 12 px dentro, conteúdo 16 px abaixo / 9 px à esquerda / 11 px acima da base.

### 7.11 Taskbar (superbar), jump list, Start menu

- Taskbar **40 px**; ícones **32 px**; botão com passo ~61-62 px; grupos com indicador de instância.
- Botões: vidro translúcido; hover clareia; app ativo tem fundo mais claro e borda interna (o "vidro pressionado").
- Thumbnail previews: um popup por botão, com título e botão fechar; dimensões **UNVERIFIED** (derivadas do conteúdo/DPI).
- Jump list: painel escuro translúcido ancorado no botão; largura por conteúdo, **UNVERIFIED** (sem valor publicado).
- Start menu: **402 x 456**, painel esquerdo 251 (branco), direito 150 (vidro escuro), itens de 38 px à esquerda, search box 250x32, "All Programs" no rodapé do painel esquerdo, botão de shutdown à direita [MED].
- Orb: glifo ~36-38 px; o "54 px" que circula é **UNVERIFIED** (provável canvas do asset, não o tamanho visível).

---

## 8. Animação e timing

### 8.1 O que a UX Guide manda [S7]

- A maioria das animações: **100-300 ms**; "preferably" **167 ms (1/6 s)** ou **250 ms (1/4 s)**.
- **Começar em <50 ms** do evento; acima disso parece travado.
- Hover, click e seleção: **<50 ms** (fade in/out curto).
- Transições "breves": **<=200 ms**; operações frequentes: **100 ms**.
- Acelerar no início e desacelerar no fim (fast start, soft landing); evitar movimento linear, exceto durações muito curtas; sem overshoot; caminho mais curto.
- Animações de atenção: 1-3 s; abaixo de 50 ms a animação não é compreendida.
- Respeitar "Turn off all unnecessary animations" (Ease of Access).

### 8.2 Números de implementação (WPF Aero) [S3]

| Efeito | Duração/curva |
|---|---|
| Botão hover-in / hover-out / press | 300 / 200 / 100 ms |
| Checkbox e radio (press/check) | 300 ms |
| Pulse do botão default | 0,5 s sobe, segura até 0,75 s, cai até 2,0 s, loop 10 fps |
| Glint do progress | 200 px/s + 1 s de descanso |
| Marquee do progress Win32 | passo de 30 ms |
| Tooltip | 500 ms / 5 s / 100 ms |

### 8.3 Não publicado

- Minimizar/maximizar: **UNVERIFIED**. O valor "~200 ms" que circula é consistente com a UX Guide (transição breve <=200 ms) e com `AnimateWindow` ("typically 200 ms"), mas não há doc da animação de minimize do DWM [S7][S3].
- Curvas de easing exatas do DWM: **UNVERIFIED**. A UX Guide descreve o comportamento (acelera/desacelera), não a função.
- Fade do Start menu / menu: controlado por `SPI_GETMENUANIMATION`, `SPI_GETMENUFADE`, `SPI_GETCOMBOBOXANIMATION`; duração não documentada além do "typically 200 ms" do `AnimateWindow` [S3].

---

## 9. Recursos visuais já publicados

| Recurso | Tipo | Link | Fidelidade |
|---|---|---|---|
| **7.css** (khang-nd) | biblioteca CSS | https://khang-nd.github.io/7.css/ · https://github.com/khang-nd/7.css | **Alta** para componentes; valores conferidos à mão com screenshots. Divergências conhecidas: scrollbar 16 px (real 17), disabled `#838383` (real `#6D6D6D`), checkbox 14 px (real 13) [S9] |
| Aero UI (Windows 7) | Figma Community | https://figma.com/community/file/1094687946213356689/aero-ui-windows-7 | **Média** - kit de componentes + exemplos; não auditado [S15] |
| Aero Styles (UI Kit) | Figma Community | https://figma.com/community/file/1589672604651532327/aero-styles-ui-kit | **Média/baixa** - "elementos em estilo aero", genérico; não auditado [S16] |
| Windows 7 PSD (elfbiogreen) | PSD (DeviantArt) | https://deviantart.com/elfbiogreen/art/Windows-7-PSD-153708988 | **Média** - taskbar, start menu, jump list, context menu em camadas; bom para medidas visuais [S17] |
| Windows 7 Window PSD (Carlos-Way) | PSD | https://deviantart.com/carlos-way/art/Windows-7-Window-PSD-112530451 | **Média/baixa** - janela ativa completa; útil para o frame, não para controles [S18] |
| Windows UI kit (Microsoft, WinUI) | Figma | https://figma.com/community/file/1440832812269040007/windows-ui-kit | **Baixa para Win7** - é Fluent/WinUI, não Aero [S19] |
| Windows Design Kit (Microsoft) | Figma | https://learn.microsoft.com/en-us/windows/apps/design/downloads | **Baixa para Win7** - Fluent [S20] |

Não localizei kit Sketch/Adobe XD específico de Win7 com procedência confiável. A fonte visual mais fiel continua sendo screenshot oficial + `7.css`; para o frame de vidro, os PSDs acima.

---

## 10. UNVERIFIED e conflitos

| Item | Situação | Range observado / como resolver |
|---|---|---|
| Botões de caption do Win7 (tamanho oficial) | **UNVERIFIED** | ~28/28/47 x 19-20 medido; doc 03 cita 26x20 e 45x20 (Win8). Resolver com `GetThemePartSize` no `WP_CLOSEBUTTON`/`WP_MINBUTTON` |
| Orb 54 px | **UNVERIFIED** | glifo visível 36-38; 54 pode ser canvas do asset |
| Jump list (largura/altura) | **UNVERIFIED** | depende do conteúdo; sem doc |
| Taskbar thumbnail (tamanho) | **UNVERIFIED** | derivado do botão/DPI |
| Duração de minimize/maximize | **UNVERIFIED** | ~200 ms (UX Guide "brief <=200 ms") |
| Curva de easing do DWM | **UNVERIFIED** | descrição qualitativa apenas |
| Altura de tab no Win7 | **UNVERIFIED** | 7.css ~21-22; sem tabela oficial |
| Texto desabilitado | **conflito** | UX Guide `#323232` vs `AeroStyle.xml` `#6D6D6D`. Para Win32-desenhado, vale o `AeroStyle.xml` [S3] |
| Borda de botão | **conflito** | WPF/screenshot `#707070` vs hint Win32 `#8E8F8F`; o desenhado é `#707070` [S3] |
| Seleção de lista no Explorer | **UNVERIFIED** | gradiente `#D9F4FF -> #9BDDFB` (WPF GridView) é aproximação; o real está nos bitmaps |
| DPI > 96 | **UNVERIFIED** | escalar linearmente é aproximação; o SO arredonda por métrica |

---

## 11. Tokens propostos para o CSS

Base: a UI é desenhada em 12 px (9 pt). Se o projeto usar `rem`, fixe `html { font-size: 12px }` para `1rem = 12px`; os valores abaixo estão em `px` porque a paridade é 96 DPI.

```css
:root {
  /* tipografia */
  --w7-font: 9pt "Segoe UI", "SegoeUI", "Noto Sans", sans-serif;
  --w7-font-size: 12px;
  --w7-line-height: 15px;          /* line box nativo; 1.25 */
  --w7-font-caption: 400 12px/15px "Segoe UI", sans-serif; /* regular, não bold */
  --w7-font-instruction: 16px/19px "Segoe UI", sans-serif; /* 12 pt */

  /* superfícies e texto */
  --w7-surface: #f0f0f0;           /* Btnface / dialog / command band */
  --w7-window: #ffffff;            /* cliente, campos, listas */
  --w7-text: #000000;
  --w7-text-disabled: #6d6d6d;     /* Win7; Vista: #808080 */
  --w7-text-secondary: #575757;    /* tooltip, prompt */
  --w7-instruction: #003399;
  --w7-link: #0066cc;
  --w7-link-hot: #3399ff;
  --w7-highlight: #3399ff;         /* seleção chapada + texto branco */
  --w7-highlight-text: #ffffff;

  /* bordas */
  --w7-border-field: #abadb3;      /* topo do textbox */
  --w7-border-field-side: #e2e3ea;
  --w7-border-field-bottom: #e3e9ef;
  --w7-border-button: #707070;
  --w7-border-list: #828790;
  --w7-border-groupbox: #d5dfe5;
  --w7-border-menu: #959595;
  --w7-border-tooltip: #767676;

  /* estados do controle (gramática do botão) */
  --w7-face-rest: linear-gradient(#f3f3f3 0%, #ebebeb 50%, #dddddd 50%, #cdcdcd 100%);
  --w7-face-hover: linear-gradient(#eaf6fd 0%, #d9f0fc 50%, #bee6fd 50%, #a7d9f5 100%);
  --w7-face-pressed: linear-gradient(#c2e4f6 0%, #c2e4f6 50%, #abdaf3 50%, #90cbeb 100%);
  --w7-face-disabled: #f4f4f4;
  --w7-border-hover: #3c7fb1;
  --w7-border-pressed: #2c628b;
  --w7-border-disabled: #adb2b5;
  --w7-focus-glow: #04ccff;        /* anel do botão default / pulse */
  --w7-radius-button: 2.75px;
  --w7-radius-field: 1px;

  /* métricas de controle */
  --w7-control-height: 23px;
  --w7-button-min-width: 75px;
  --w7-checkbox-size: 13px;        /* glifo; linha 17px */
  --w7-checkbox-row: 17px;
  --w7-slider-height: 24px;
  --w7-progress-height: 15px;
  --w7-progress-width: 160px;      /* ou 355px */
  --w7-scrollbar-size: 17px;
  --w7-listview-row: 21px;
  --w7-menu-bar-height: 20px;

  /* espaçamento (UX Guide) */
  --w7-space-dialog: 11px;
  --w7-space-label: 5px;
  --w7-space-related: 7px;
  --w7-space-unrelated: 11px;
  --w7-space-min: 3px;
  --w7-indent-dependent: 18px;
  --w7-groupbox-pad-top: 16px;
  --w7-groupbox-pad-left: 9px;

  /* chrome de janela */
  --w7-titlebar-height: 30px;      /* 21 caption + 4+4 padded + moldura */
  --w7-caption-height: 21px;
  --w7-frame-border: 8px;
  --w7-caption-btn-width: 29px;    /* min/max; fechar ~46px */
  --w7-caption-btn-close-width: 46px;
  --w7-caption-btn-height: 20px;
  --w7-window-radius: 6px;         /* UNVERIFIED: 6 (OpenGlass) vs 12 (glass8) */
  --w7-command-band-height: 40px;

  /* shell */
  --w7-taskbar-height: 40px;
  --w7-taskbar-icon: 32px;
  --w7-taskbar-button: 62px;
  --w7-orb-size: 36px;
  --w7-startmenu-width: 402px;
  --w7-startmenu-height: 456px;
  --w7-startmenu-pane-left: 251px;
  --w7-startmenu-pane-right: 150px;
  --w7-startmenu-item: 38px;

  /* vidro (camadas, nunca hex de screenshot) */
  --w7-glass-tint: #74b8fc;
  --w7-glass-alpha: 0.42;
  --w7-glass-blur: 3px;

  /* movimento */
  --w7-duration-fast: 50ms;
  --w7-duration-base: 167ms;       /* 1/6 s */
  --w7-duration-slow: 250ms;       /* 1/4 s */
  --w7-ease: cubic-bezier(.25,.1,.25,1); /* aproximação; curva real UNVERIFIED */
}
```

Regras de uso que evitam regressão de paridade:

1. **Nunca** converter DLU -> px com 1,75/1,875; usar os px da tabela.
2. Um único tamanho de botão predominante por superfície (a UX Guide pede reduzir o número de larguras).
3. `line-height: 15px` em 12 px; sem `letter-spacing`.
4. Estados de botão em 3 camadas (face, borda, anel) com o corte duro em 50%.
5. Seleção padrão = `#3399FF` chapado; gradiente azul-claro é só Explorer/listview opt-in.
6. Vidro sempre em camadas (tint + blur), nunca `background: #335068`.
7. Foco só visível no teclado (`:focus-visible`), pontilhado 1 px.

---

## 12. Como medir de novo (reprodutibilidade)

```python
from PIL import Image
im = Image.open("desktop-1024x768.png").convert("RGB")  # 96 DPI, taskbar = 40px na base

# 1) taskbar: procurar a banda inferior de altura 40
# 2) caption: varrer a coluna no meio da janela; a primeira quebra forte abaixo do
#    topo do vidro até o cliente (menu/toolbar) é a faixa não-cliente (~29-30 px)
# 3) borda: varrer a linha no meio do cliente; vidro -> 1 px de sombra escura -> branco
# 4) linha de listview: detectar bandas de texto e medir o passo entre baselines (21 px)
def dark(y, x0, x1, th=120):
    return sum(1 for x in range(x0, x1) if sum(im.getpixel((x, y))) / 3 < th)
# passo de item do Start menu: bandas de texto no painel esquerdo -> 38 px
```

Checklist mínimo de validação: taskbar 40, scrollbar 17, botão 75x23, linha de listview 21, caption 29-30, borda 8.

---

## Fontes

| ID | URL | O que foi usado |
|---|---|---|
| S1 | https://learn.microsoft.com/en-us/windows/win32/uxguide/vis-layout | tabela de tamanhos e de espaçamento (Recommended sizing and spacing), 9 pt Segoe UI 96 DPI |
| S2 | https://learn.microsoft.com/en-us/windows/win32/uxguide/ | índice do guia (Win7, congelado) |
| S3 | https://libwinui.com/background/themes/aero | valores de `AeroStyle.xml` + WPF Aero (cores, controles, métricas, motion, DLU) |
| S4 | https://stackoverflow.com/questions/6032032/how-do-i-compute-the-non-client-window-size-in-wpf | `CaptionHeight=21`, `BorderWidth=5`, observado 30/8 no Win7 Aero |
| S5 | https://en.wikipedia.org/wiki/File:Windows_7_Taskbar.png | crop 800x40 (taskbar = 40 px) |
| S6 | https://vistastylebuilder.com/forum?topic=1564.0 | taskbar 40 px, ícones 32, orb 36x36 |
| S7 | https://learn.microsoft.com/en-us/windows/win32/uxguide/vis-animations | 100-300 ms, 167/250, <50 ms, <=200 ms |
| S8 | https://learn.microsoft.com/en-us/windows/win32/dlgbox/about-dialog-boxes | dialog base units (largura média / altura da fonte) |
| S9 | https://github.com/khang-nd/7.css | tokens e métricas do CSS de referência do projeto |
| S10 | https://stackoverflow.com/questions/5433553/what-does-windows-use-each-resolution-version-of-an-ico-for-e-g-start-menu | 32 px start menu popup, 16 px All Programs, 24 px painel |
| S11 | https://learn.microsoft.com/en-us/windows/win32/uxguide/vis-icons | tamanhos de ícone 16/24/32/48/256, toolbar, dialog, balloon |
| S12 | http://toastytech.com/guis/win7.html | desktop 1024x768 com Start menu (medição de shell) |
| S13 | http://toastytech.com/guis/win7peek.png | Explorer 1:1 (listview 21 px, botões de caption, superbar) |
| S14 | https://learn.microsoft.com/en-us/windows/win32/uxguide/ctrl-balloons | limites de texto de balloon |
| S15 | https://figma.com/community/file/1094687946213356689/aero-ui-windows-7 | kit Figma "Aero UI (Windows 7)" |
| S16 | https://figma.com/community/file/1589672604651532327/aero-styles-ui-kit | kit Figma "Aero Styles" |
| S17 | https://deviantart.com/elfbiogreen/art/Windows-7-PSD-153708988 | PSD taskbar/start menu/jump list |
| S18 | https://deviantart.com/carlos-way/art/Windows-7-Window-PSD-112530451 | PSD da janela ativa |
| S19 | https://figma.com/community/file/1440832812269040007/windows-ui-kit | kit Microsoft (WinUI, não Aero) |
| S20 | https://learn.microsoft.com/en-us/windows/apps/design/downloads | Windows Design Kit (Fluent) |
| S21 | https://learn.microsoft.com/en-us/windows/win32/uxguide/vis-fonts | Segoe UI 9 pt, tabela de fontes/cores, ClearType, 65 caracteres |
| S22 | https://learn.microsoft.com/en-us/typography/font-list/segoe-ui-symbol | Segoe UI Symbol listada para Windows 7 (glifos de UI) |
| MED | medição própria (PIL) em S5/S12/S13 + Notepad da UX Guide local (`docs/knowledge/windows-7-uxguide/images/win-window-frames-image1.png`) | caption 29-30, borda 8, scrollbar 17, menu 20, listview 21, start menu 402x456, item 38, orb 36-38 |
