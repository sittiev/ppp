# 01 — `.msstyles` / Aero (Windows 7): ground truth para paridade 1:1

> Pesquisa: 2026-12-13. Escopo: formato do arquivo de tema, modelo classe/parte/estado, APIs, ferramentas, e **como obter o ground truth sem instalar Windows 7**.
> Regra: todo número tem URL. O que não tem, está **UNVERIFIED** com o método de medição.
> Confiança: **alta** no formato e nas APIs (docs oficiais + headers do SDK + código de parsers); **média** nos detalhes internos do `Aero.msstyles` do Win7 (só existe evidência de comunidade + o que o parser extrair do arquivo).

---

## TL;DR

- `.msstyles` **não é formato de imagem**: é uma **DLL PE resource-only** com tipos próprios — `CMAP` (classes em UTF-16), `VARIANT/<NOME>` (tabela binária de propriedades, header de 32 bytes), `IMAGE` (PNGs), `STREAM` (atlas PNG), `RMAP` (globais), `BCMAP`, e string tables. [S2][S3][S19]
- A tríade é **classe → parte → estado**, endereçada por `(classId, partId, stateId)`; `part=0` vale para todas as partes, `state=0` para todos os estados, e `iStateId` é **índice 1-based** do quadro dentro do strip. [S1][S4][S6]
- As APIs públicas (`GetThemeMargins`, `GetThemeMetric`, `GetThemeRect`, `GetThemeInt`, `GetThemeColor`, `GetThemeFont`, `GetThemeFilename`, `GetThemeEnumValue`, `GetThemePartSize`, `GetThemeStream`, `GetThemeBitmap`) leem tudo — mas **não existem `EnumThemeBitmaps` nem `GetThemePartName`**, e `IsThemePartDefined` ignora `iStateId`. [S7][S8][S9]
- **O ground truth é o arquivo, não o SO.** Com o `.msstyles` em mãos, `pefile`/`lief` (puros Python, rodam em Linux) enumeram e extraem `IMAGE`/`STREAM` em segundos; o `VARIANT` é parseável pela struct documentada. Não é preciso Windows, VM nem ISO. [S2][S3][S58]
- **Wine não abre** `.msstyles` do Win7: suporta só o formato v3 (XP); o v4 do Vista/7 é "largely undocumented" para o Wine. Mas o **tema Aero do próprio Wine é open-source (LGPL) e legível** — serve como exemplo executável da estrutura, não como valores da Microsoft. [S48][S49][S50]

---

## 1. Modelo do formato: `.theme` ≠ `.msstyles`

### 1.1 `.theme` é INI (texto); `.msstyles` é o binário

MS: "This document discusses the format of Theme (.theme) files. A .theme file is a .ini text file that is divided into sections…" [S1]

```ini
[VisualStyles]
Path=%SystemRoot%\resources\Themes\Aero\Aero.msstyles
ColorStyle=NormalColor
Size=NormalSize
ColorizationColor=0X6B74B8FC
Transparency=1
```

Fonte: [S1]. `ColorStyle`/`Size` **selecionam variantes dentro do `.msstyles`**; no Aero do Win7 os valores de fábrica são `NormalColor` / `NormalSize` [S1][S14].

### 1.2 Windows 7 Basic usa o **mesmo** `Aero.msstyles`

Trecho literal da doc (seção *Visual Styles*), exemplo do tema Windows 7 Basic:

```ini
[VisualStyles]
Path=%ResourceDir%\Themes\Aero\Aero.msstyles
Composition=0
ColorStyle=NormalColor
Size=NormalSize
ColorizationColor=0x6B74B8FC
Transparency=1
```

Fonte: [S1]. **Consequência**: "Aero Basic" não é outro arquivo — é o mesmo `Aero.msstyles` sem composição, o que explica as classes `WINDOW` (fallback GDI, Basic / DWM off) e `DWMWindow` (composição ligada) no mesmo binário. [S10][S15]
`AeroLite.msstyles` é arquivo separado (`%ResourceDir%\Themes\Aero\AeroLite.msstyles`) [S16].

### 1.3 Como o uxtheme identifica classe, parte e estado

> "Pointer to a string that contains a semicolon-separated list of classes. **OpenThemeData** tries to match each class, one at a time, to a class data section in the active theme. If a match is found, an associated HTHEME handle is returned." — [S7]

**Classe = string** (`"BUTTON"`, `"WINDOW"`, `"DWMWindow"`, `"TASKBAND"`…), resolvida contra o `CMAP`. `::` significa herança (`BrowserTab::Tab` reusa as partes de `Tab`). [S2]

Parte/estado são **inteiros**:

> "At run time, the appropriate image can be selected by using an *iStateId* value as the **1-based index** to the correct image." — [S4]

> "Part 0 can be interpreted as 'data that is the same for all parts of this element', and state 0 as 'data that is the same for all states of this part'. Use *stateId*=0 only when there are no states defined." — [S4]

Valores exatos (header do SDK 7.1A, autoridade primária):

| Classe | Parte | ID | Estados |
|---|---|---|---|
| `BUTTON` | `BP_PUSHBUTTON` | 1 | `PBS_NORMAL=1, PBS_HOT=2, PBS_PRESSED=3, PBS_DISABLED=4, PBS_DEFAULTED=5, PBS_DEFAULTED_ANIMATING=6` |
| `BUTTON` | `BP_RADIOBUTTON` | 2 | `RBS_UNCHECKEDNORMAL=1 … RBS_CHECKEDDISABLED=8` |
| `BUTTON` | `BP_CHECKBOX` | 3 | `CBS_UNCHECKEDNORMAL=1 … CBS_EXCLUDEDDISABLED=20` |
| `BUTTON` | `BP_GROUPBOX` | 4 | `GBS_NORMAL=1, GBS_DISABLED=2` |
| `BUTTON` | `BP_COMMANDLINK` | 6 | `CMDLS_NORMAL=1 … CMDLS_DEFAULTED_ANIMATING=6` |
| `WINDOW` | `WP_CAPTION` | 1 | — |
| `WINDOW` | `WP_FRAMELEFT/RIGHT/BOTTOM` | 7/8/9 | — |
| `WINDOW` | `WP_MINBUTTON` | 15 | — |
| `WINDOW` | `WP_MAXBUTTON` | 17 | — |
| `WINDOW` | `WP_CLOSEBUTTON` | 18 | — |
| `WINDOW` | `WP_RESTOREBUTTON` | 21 | — |

Fonte: [S5] (`vssym32.h`/`vsstyle.h` do SDK 7.1A) e [S4] (nomes por classe).

`VSCLASS_BUTTON = L"BUTTON"`, `VSCLASS_WINDOW = L"WINDOW"` [S5]. **`DWMWindow`, `TASKBAND`, `STARTPANEL` não estão no `vsstyle.h`** — existem só no `CMAP` do arquivo; por isso ferramentas embutem tabelas de nome. [S5][S17]

### 1.4 Layout binário do registro de propriedade (32 bytes)

```c
struct PropertyHeader
{
    int32_t nameID;      // 0   TMT_* (vssym32.h)
    int32_t typeID;      // 4   TMT_INT/TMT_COLOR/... (200..215)
    int32_t classID;     // 8   índice no CMAP
    int32_t partID;      // 12  vsstyle.h
    int32_t stateID;     // 16
    int32_t shortFlag;   // 20  se != 0, não há dados: o valor (ex.: ID da imagem) está aqui
    int32_t reserved;    // 24  sempre 0
    int32_t sizeInBytes; // 28  tamanho dos dados (sem padding)
};
```

Padding: "Pad until size of Header+Data is a multiple of 8 byte." Ordenação obrigatória: `classId, partId, stateId, nameId` — "If the order is not kept, the OS will reject the theme." [S3]

No libmsstyle, para `TMT_FILENAME`/`TMT_DISKSTREAM` inline, **`shortFlag` é o nome/ID do recurso** (`IMAGE`/`STREAM`) — é assim que a parte aponta para `508.png` ou para um atlas. [S18]

---

## 2. O que tem dentro de `%SystemRoot%\resources\themes\Aero\Aero.msstyles`

### 2.1 Tipos de recurso

| Recurso | Conteúdo | Evidência |
|---|---|---|
| `PACKTHEM_VERSION` | 2 bytes: `0x0003` (XP/v3) ou `0x0004` (Vista/Win7/v4) | [S2][S50] |
| `CMAP` | nomes de classe em UTF-16, terminados em `\0\0`; **índice = classID** | [S2][S19] |
| `VARIANT/<NOME>` | tabela de propriedades (registros de 32 bytes) | [S2][S3] |
| `VMAP` | lista de variantes | [S2] |
| `IMAGE/<id>` | **PNG** por parte, ou strip vertical de estados | [S2][S20] |
| `STREAM/<id>` | **atlas PNG** (partes recortadas por `TMT_ATLASRECT`) | [S2][S13][S21] |
| `RMAP` | globais (SysMetrics: fontes, cores, sizes) | [S2] |
| `BCMAP` | "Base Class Map": herança de classe | [S2] |
| `AMAP` | animation map — **só Win8+** | [S2][S19] |
| `RT_STRING` id **7** | nome do estilo + copyright | [S19] |
| `RT_STRING` id **32** | **definições de fonte** | [S19] |
| trailer | assinatura: `magic=0x84692426`, `sigSize`, `fileSize`, `0` (16 bytes no fim) | [S22] |

O libmsstyle lê **`VARIANT`/`NORMAL`** hard-coded e o `OpenThemeFile` recebe `colorName="NormalColor"` — coerente com o `.theme`: o Aero do Win7 tem uma variante útil só. [S18][S10][S1]

### 2.2 Números do arquivo

- **Identidade do arquivo genuíno (Win7 SP1)** — publicado no bug do Wine: `SHA256 cae5a560fe3603dc8c8ad3ca08e6b93a5e277e44c3ea06146083ea859ce745c2`, `FileVersion 6.1.7601.17514 (win7sp1_rtm.101119-1850)`. [S48] → **critério para saber se o arquivo que você tem é o RTM/SP1 de fábrica**.
- Faixa de `IMAGE` na `Aero.msstyles` original: **508 … 1108**. Origem comunitária (Deskmodder mantém o índice por faixas exatamente com esses limites e diz "…in der **originalen** Aero.msstyles enthalten"). [S20]
- Existe **`STREAM` id 971** na `Aero.msstyles` do Win7 (dois relatos independentes). [S21][S23][S57]
- Win8 RP/RTM: imagens **508 … 1263**. [S24]
- **Tamanho em bytes do arquivo original: UNVERIFIED.** O valor do Wine (build diferente) é 7 589 907 bytes [S58] — não use como referência do Win7.

> Regra: a numeração 508..1108 é convenção de build, não especificação. **Sempre enumere** `IMAGE`/`STREAM`; nunca assuma IDs.

### 2.3 Win7 vs Win8+ (diferenças que importam)

| Mudança | Onde | Evidência |
|---|---|---|
| `AMAP` (animation map) passa a existir | Win8+ | [S2]; "There is no AMAP before Win8" [S19] |
| Recursos `DESKTOP`, `PVL`, `IMMERSIVE` | Win8+ | [S2] |
| `DWMWindow` migra para **atlas** (`STREAM` + `TMT_ATLASRECT`) | Win8+ | [S13][S25] |
| Tipos `240 COLORLIST`, `241 HIGHCONTRASTCOLORTYPE`, `242 BITMAPIMAGETYPE`, `243 FILENAME_LITE` | Win10/AeroLite | [S26] |
| `PACKTHEM_VERSION`: `03 00` XP → `04 00` Vista+ | — | [S2][S50] |
| Detecção de plataforma por classe (`DWMTouch`, `DWMPen`, `W8::TaskbandExtendedUI`, `QueryBuilder`) | libmsstyle | [S27] |

O Aero do Win7 é, portanto, **PNG por parte em `IMAGE`** como caminho principal — ideal para rebuild web (extrai o PNG, sem desmontar atlas). O `STREAM 971` existe e deve ser inspecionado, mas o caminho `IMAGE` cobre os controles. [S2][S20][S21]

---

## 3. APIs: o que dá para dumpar (e o que não existe)

| Função | Devolve | Uso no dump | Fonte |
|---|---|---|---|
| `OpenThemeData(hwnd, classList)` | `HTHEME` | classe do **tema ativo** | [S7] |
| `OpenThemeFile(file, color, size, &hFile, 0)` (ord. 2) | `HTHEMEFILE` | **arquivo arbitrário** | [S10][S28] |
| `OpenThemeDataFromFile(hFile, hwnd, class, flags)` (ord. 16) | `HTHEME` | classe no arquivo aberto | [S10][S28] |
| `CloseThemeData` / `CloseThemeFile` (ord. 3) | — | liberar | [S10] |
| `IsThemePartDefined(h, part, state)` | `BOOL` | sonda **parte**; `state` ignorado ("Currently unused. The value should be 0") | [S9] |
| `GetThemePropertyOrigin(h, part, state, prop, &origin)` | `PO_STATE/PART/CLASS/GLOBAL/NOTFOUND` | **oráculo de existência** por (parte,estado,prop) | [S8][S29] |
| `GetThemeInt` / `GetThemeMetric` | `int` | `TMT_IMAGECOUNT` 2401, `TMT_BORDERSIZE` 2403, `TMT_WIDTH/HEIGHT` | [S12][S30] |
| `GetThemeMargins` | `MARGINS{L,R,T,B}` | `TMT_SIZINGMARGINS` 3601, `TMT_CONTENTMARGINS` 3602, `TMT_CAPTIONMARGINS` | [S12] |
| `GetThemeRect` | `RECT` | `TMT_ATLASRECT` 8002 | [S8] |
| `GetThemeColor` | `COLORREF` | `TMT_TEXTCOLOR` 3803, `TMT_BORDERCOLOR` 3801, `TMT_GRADIENTCOLOR1..5` 3810+ | [S8] |
| `GetThemeEnumValue` | `int` | `TMT_BGTYPE` 4001, `TMT_SIZINGTYPE` 4004, `TMT_IMAGELAYOUT` 4011, `TMT_FILLTYPE` 4003 | [S8][S6] |
| `GetThemeBool` | `BOOL` | `TMT_TRANSPARENT` 2201, `TMT_BORDERONLY` | [S6] |
| `GetThemeFilename` | `WCHAR[]` | `TMT_IMAGEFILE` 3001, `TMT_IMAGEFILE1..5`, `TMT_GLYPHIMAGEFILE` 3008 | [S6] |
| `GetThemeFont` / `GetThemeSysFont` | `LOGFONT` | `TMT_GLYPHFONT` 2601; `TMT_CAPTIONFONT` 801 … `TMT_BODYFONT` 809 | [S6] |
| `GetThemePartSize(..., TS_TRUE, &size)` | `SIZE` | tamanho nativo da parte | [S30] |
| `GetThemeBackgroundContentRect` | `RECT` | área de conteúdo (padding efetivo) | [S31] |
| `GetThemeStream(..., TMT_DISKSTREAM, &p, &cb, hInst)` | bytes | **atlas** (`STREAM`) | [S32] |
| `GetThemeBitmap(..., TMT_DIBDATA, GBF_COPY, &hbmp)` | `HBITMAP` | bitmap decodificado — **ignora o state**, devolve o strip | [S33][S34] |

### 3.1 O que **não** existe

- **`EnumThemeBitmaps`: não existe.** Ausente na lista completa de `uxtheme.h` [S8], nos exports do `uxtheme.dll` (Wine/ReactOS/WinExports) [S28][S35].
- **`GetThemePartName` / `GetThemeStateName`: não existem.** Nome de **classe** sai do `CMAP`; nome de **parte/estado** não está no arquivo — só o número. A tradução vem de `vssym32.h`/`vsstyle.h` [S5] ou de tabelas embutidas (`VisualStylePartMap.cs`, 1527 linhas) [S17].
- **Sem API para descobrir o tipo de uma propriedade**: `GetThemePropertyOrigin` diz *onde*, não *o que*. O tipo vem da tabela `TMT_* → tipo` do header (ou do `typeID` no `VARIANT`). [S8][S3]
- Exports **não documentados** úteis: `EnumThemes`(8), `EnumThemeColors`(9), `EnumThemeSizes`(10), `GetThemeDefaults`(7), `DumpLoadedThemeToTextFile`(15). [S28][S35]

### 3.2 Receita do dump via API (quando houver Windows)

1. `LoadLibraryEx(path, 0, LOAD_LIBRARY_AS_DATAFILE)`; ler `CMAP`, `IMAGE`, `STREAM`.
2. `OpenThemeFile` + `OpenThemeDataFromFile` por classe.
3. `part = 0..N`: `IsThemePartDefined`.
4. `state = 0..31`: para cada `TMT_*`, `GetThemePropertyOrigin`; se `!= PO_NOTFOUND`, chamar o getter do tipo.
5. Exportar `IMAGE`/`STREAM` crus e recortar offline.

Mas: **a mesma informação sai do arquivo sem Windows** — seção 6. [S3][S58]

---

## 4. Ferramentas: repo, licença, o que extrai

| Ferramenta | Licença | O que faz | Fonte |
|---|---|---|---|
| **msstyleEditor** (`nptr/msstyleEditor`) | **MIT** | Vista/7/8/10/11; árvore classe→parte→estado→propriedade; exporta/substitui imagem; edita props. Limites: não cria estilo, não adiciona fontes, **sem preview de atlas**, só PNG, .NET 4.5. | [S36] |
| **libmsstyle** (mesmo repo) | MIT | O parsing real: `CMAP`, `VARIANT/NORMAL`, `IMAGE`, `STREAM`, assinatura. Base para script próprio. | [S19][S22] |
| **libqmsstyles** (`Msstyles-Research-Institute`) | **AGPL-3.0** | Parser C++/Qt (biblioteca). | [S37] |
| **pymstheme** (mesmo instituto) | não verificada | "Python interpreter for the Windows XP Visual Style Format" — **XP only**. | [S37] |
| **Craftplacer.Windows.VisualStyles** | **GPL-3.0** | Leitor C# "API-less" (parse direto do PE). | [S38] |
| **aero-darkmode-parser** | **MIT** | Parser C++ de mapeamentos DarkMode (Win10+). | [S39] |
| **pefile** (Python) | MIT | Lê `.rsrc` de qualquer PE, **incluindo tipos customizados** — testado nesta máquina. | [S58] |
| **LIEF** | Apache-2.0 | Alternativa ao pefile; também instalado aqui. | [S58] |
| **wrestool/icoutils** | GPL | Lista/extrai recursos de PE por tipo; não instalado aqui, mas equivalente ao pefile. | [S61] |
| **Windows Style Builder** (Ave's) | **comercial €25** | Editor completo Vista/7; "Control all theme properties"; preview de margens; edita STREAM. Só roda em Windows. | [S41] |
| **Resource Hacker** | **freeware** (5.2.8, 2025-03-06) | CLI: `-action extract -mask IMAGE,,` / `STREAM,,`. Windows. | [S42] |
| **Restorator 2018** | **comercial €60** | Editor de recursos PE; usado pela cena de theming. Windows. | [S43] |
| **7-Zip** | LGPL | **Não serve.** Teste local: `7z l aero.msstyles` → `Cannot open the file as archive`. | [S44] |
| **Wine `uxtheme`** | LGPL | **Não lê v4 (Vista/7)**: "wine only supports the v3 format used by XP". | [S48][S50] |

---

## 5. Ground truth **sem** Windows 7

### 5.1 A virada de chave: o ground truth é o arquivo

Tudo o que o uxtheme usa está **dentro do `.msstyles`**: classes (`CMAP`), propriedades (`VARIANT`), imagens (`IMAGE`/`STREAM`). O SO só é necessário para *renderizar* e para as APIs `GetTheme*`. Consequência prática:

- **Com o arquivo**: dá para extrair 100% dos bitmaps e ~100% das métricas (margens, sizing, cores, enums, contagens, fontes) em Linux com Python puro. [S2][S3]
- **Sem o arquivo**: nenhuma quantidade de blog/screenshot substitui os números — e é aí que entra o resto desta seção.

Identidade do arquivo de fábrica: `SHA256 cae5a560…45c2`, `FileVersion 6.1.7601.17514` [S48]. Se o seu arquivo bater, é o Win7 SP1 original; se não, é tema modificado (e os IDs de imagem podem ter sido renumerados pelo Windows Style Builder — aviso explícito do Deskmodder [S20]).

### 5.2 Bitmaps já publicados (o que existe de verdade)

| Fonte | Licença | O que contém | Limite |
|---|---|---|---|
| **Wine — `dlls/aero.msstyles/`** | **LGPL-2.1+** | Tema Aero do Wine **construído a partir de fonte**: `aero.rc` (157 KiB de INI legível) + ~482 BMPs (`blue_button.bmp`, `blue_checkbox_13/16/20/26/32px.bmp`, `blue_window_caption.bmp`…) + **SVG** de alguns controles (`blue_button.svg`, `blue_checkbox_13px.svg`); o build instalado neste prefixo tem 482 `RT_BITMAP`. | **Não é o Aero da Microsoft** — é a aproximação do Wine, formato **v3**. Serve para estrutura, pipeline e testes, não para pixel-parity. [S49][S58] |
| **WPF — `PresentationFramework.Aero`** | **MIT** | `themes/Aero.NormalColor.xaml` (607 KiB) com cores, gradientes, bordas, paddings e templates dos controles no estilo Aero. | **Zero bitmaps**: o XAML não referencia nenhuma imagem (`ImageSource`/`.png` = 0 ocorrências). Aproximação vetorial, não o msstyles. [S51] |
| **`khang-nd/7.css`** | **MIT** | 23 imagens; os glifos de caption são minúsculos: `close.png` 11×10, `minimize.png` 12×5, `maximize.png` 12×10, `restore.png` 12×12; slider 10×18. O resto é gradiente CSS. | Não é dump do tema; cobre só ícones pequenos. [S52] |
| **`LittleFox2024/Aero7-11`** | **GPL-3.0** | msstyles + recursos para deixar o Win11 com cara de Aero 7 (inclui start orb e wallpapers). | Tema **modificado** para Win11; não são os assets originais. [S53] |
| **`vaporvance/aero10`** (releases) | verificar no repo | `aero10-seven.zip` e variantes: msstyles binários que recriam Win7 no Win10. | Modificado; binário. [S54] |
| **DeviantArt** ("Aero Revised", "Windows Aero 7.3", "Aero+") | CC BY-NC-ND (na maioria) | **Temas completos**: o `.msstyles` inteiro dentro do zip. | Licença proíbe uso derivado em produto; valores alterados pelo autor. [S62] |
| **archive.org** | varia | Transformation packs (Aero Ultimate 7, Aero Woods, "Windows Julia") — msstyles dentro de packs. Busca "windows 7 aero theme resources" → 28 itens, **nenhum dump de sprites**. | Não é fonte de asset limpa. [S59] |
| **MSFN — "theme atlas" (Aero Glass for Win8+)** | fórum | PNGs de **atlas do DWM** publicados por usuários (Win8/10). | Não é Win7; útil como exemplo de atlas + `ATLASRECT`. [S55] |
| **Deskmodder — índice 508–1108** | wiki | **Mapa ID → componente** ("1018 = progress da taskbar", "1040–1043 = close small/normal/medium/big", "1098–1103 = back/forward normal/medium/big"). | **Não são os bitmaps** — é o índice. [S20][S57] |

**Veredito**: não existe (até esta pesquisa) um pack público, limpo e completo de sprites do Aero Win7 com margens documentadas. Quando alguém pede "os assets do Aero" em fórum, a resposta é sempre "extraia você mesmo do `aero.msstyles`" [S60]. O que existe são (a) o **binário** em packs de tema, (b) **aproximações** legais (Wine/WPF/7.css), (c) **índices** de ID. Logo, o caminho correto é **parsear o binário**, não caçar PNG solto.

### 5.3 Dumps de métricas já publicados

| Fonte | O que dá | Confiabilidade |
|---|---|---|
| **Wine `aero.rc`** (dentro do repo, e o INI compilado dentro do `.msstyles`) | 263 seções no formato `[Classe.Parte(Estado)]` com `BgType`, `SizingMargins`, `ContentMargins`, `CaptionMargins`, `SizingType`, `ImageFile`, `ImageCount`, `ImageLayout`, `TextColor`, `MinSize`, `Transparent`, `ImageSelectType`. Exemplo real, extraído do build local: `[Button.Pushbutton] SizingMargins = 8, 8, 8, 8 / ContentMargins = 3, 3, 3, 3 / ImageCount = 6 / ImageLayout = Vertical`; `[Window.Caption] SizingMargins = 28, 35, 9, 17`; `[SysMetrics] ScrollbarWidth = 17`. | **Estrutura = alta; valores = aproximação do Wine**, não da Microsoft. [S49][S58] |
| **Deskmodder — "Layoutdatei"** (thread do Aero Glass) | Dump real de `TMT_ATLASRECT` (8002) e `TMT_SIZINGMARGINS` (3601) por parte do `DWMWindow`, no formato `id;state;prop=valores` (Win10). | Publicado por usuário; útil como **formato de dump**, não como valor do Win7. [S55] |
| **SevenForums / Deskmodder** | Dimensões pontuais: imagem `1018` = progress da taskbar **42×5 px**. | Relato de comunidade; verificar. [S56] |
| **msstyleEditor** | Não publica dump; exporta a árvore e imagens pela GUI (relatos: "Alles als Txtdatei exportieren"). | Ferramenta, não dataset. [S36][S55] |

### 5.4 WPF / WinForms: o que dá para extrair sem Windows 7

- **WPF `PresentationFramework.Aero`**: o XAML está no repo `dotnet/wpf` (MIT) — `src/Microsoft.DotNet.Wpf/src/Themes/PresentationFramework.Aero/themes/Aero.NormalColor.xaml`, 607 095 bytes, **sem imagens** (verificado: 0 referências a `png`/`ImageSource`). [S51]
  Dá para extrair com `git clone` + leitura direta do `.xaml` (não precisa de ILSpy nem de Windows): cores (`#FF3C7FB1`), gradientes com offsets, `BorderThickness`, `Padding`, templates de `Button`, `TextBox`, `ComboBox`, `Calendar` etc. É a **melhor fonte pública de "intenção de design"** do Aero em formato texto — mas é a *interpretação do WPF*, que difere do uxtheme (o WPF não usa o `Aero.msstyles`).
  O `.dll` compilado (`PresentationFramework.Aero.dll`) contém o mesmo XAML em **BAML** + um `.g.resources`; extrair do assembly exigiria BAML→XAML (mais trabalho, mesmo conteúdo). Prefira o repo.
- **WinForms**: não embute assets de tema — usa `uxtheme` em runtime. **Não é fonte.** [S15]
- **AeroLite**: `PresentationFramework.AeroLite` (mesmo repo) — variante de alto contraste/basic; útil para o estado "Basic". [S51]

### 5.5 Wine: o que cobre e o que não cobre

- **Cobre**: um `.msstyles` **v3 legível** (fonte + binário), com o modelo classe/parte/estado completo, `SizingMargins`/`ContentMargins`/`ImageCount`/`ImageLayout`, e ~482 BMPs + SVGs. Ótimo para **desenvolver e testar o pipeline offline** e para validar o parser (o INI compilado é um oráculo do que o parser deveria extrair). [S49][S58]
- **Não cobre**: o **formato v4** (Vista/7) — "wine only supports the v3 format used by XP. v4 is a file format that's compressed and largely undocumented". [S48] Portanto: **não tente "abrir o Aero do Win7 no Wine"**; não funciona. O `uxtheme` do Wine também não serve de oráculo de render para o Win7.
- **Conflito registrado**: o dev do Wine descreve o v4 como "compressed"; a engenharia reversa do msstyleEditor descreve registros **não comprimidos** de 32 bytes. O que é verificável: ler `PACKTHEM_VERSION` (2 bytes) distingue v3 de v4; os registros do v4 seguem a struct da seção 1.4. [S2][S3][S48]

### 5.6 Inspeção offline do arquivo que você já tem (mínimo viável)

Instalado e testado nesta máquina: `pefile 2024.8.26`, `lief`, Python 3. [S58]

```bash
python3 - <<'PY'
import pefile
p = "aero.msstyles"                     # qualquer .msstyles que você já tenha
pe = pefile.PE(p, fast_load=True)
pe.parse_data_directories([pefile.DIRECTORY_ENTRY['IMAGE_DIRECTORY_ENTRY_RESOURCE']])
for t in pe.DIRECTORY_ENTRY_RESOURCE.entries:
    name = t.name.string.decode() if t.name else pefile.RESOURCE_TYPE.get(t.struct.Id, t.struct.Id)
    n = sum(len(l.directory.entries) for l in t.directory.entries)
    print(f"{name:20} {n}")
PY
```

Saída real no `aero.msstyles` do Wine (v3): `PACKTHEM_VERSION 1`, `COLORNAMES 1`, `SIZENAMES 1`, `FILERESNAMES 1`, `TEXTFILE 2`, `RT_BITMAP 482`, `RT_STRING 154`, `RT_VERSION 1`. [S58]
Num `.msstyles` v4 do Win7, os tipos serão `CMAP`, `VARIANT`, `IMAGE`, `STREAM`, `RMAP`, `BCMAP` (e `AMAP` só em Win8+). [S2]

**O que o pefile sozinho não resolve**: nomes de parte/estado (não estão no arquivo) e render. Nomes: tabela de `vsstyle.h` [S5]. Render: seção 6.4.

---

## 6. Pipeline offline reproduzível: recursos → geometria → 9-slice

### 6.1 Extrair `IMAGE`/`STREAM` como bytes (são PNG)

```python
import pefile, os
os.makedirs("dump", exist_ok=True)
pe = pefile.PE("aero.msstyles")
for t in pe.DIRECTORY_ENTRY_RESOURCE.entries:
    tname = t.name.string.decode() if t.name else None
    if tname not in ("IMAGE", "STREAM"):
        continue
    for n in t.directory.entries:
        rid = n.name.string.decode() if n.name else n.struct.Id
        for lang in n.directory.entries:
            d = lang.data.struct
            blob = pe.get_memory_mapped_image()[d.OffsetToData:d.OffsetToData + d.Size]
            open(f"dump/{tname}-{rid}.png", "wb").write(blob)
```

`IMAGE`/`STREAM` são PNGs (ou strips de PNG) — não precisam de decode do Windows. [S2][S21]

### 6.2 Extrair classes e propriedades

```python
import pefile, struct, json

def resource(pe, rtype, name):
    for t in pe.DIRECTORY_ENTRY_RESOURCE.entries:
        if (t.name.string.decode() if t.name else None) != rtype:
            continue
        for n in t.directory.entries:
            nid = n.name.string.decode() if n.name else n.struct.Id
            if str(nid) != str(name):
                continue
            d = n.directory.entries[0].data.struct
            return pe.get_memory_mapped_image()[d.OffsetToData:d.OffsetToData + d.Size]
    return None

pe = pefile.PE("aero.msstyles")

cmap = resource(pe, "CMAP", "CMAP")
classes = [s for s in cmap.decode("utf-16le").split("\x00") if len(s) > 1]

blob = resource(pe, "VARIANT", "NORMAL")
off, props = 0, []
while off + 32 <= len(blob):
    nameID, typeID, classID, partID, stateID, shortFlag, _r, size = struct.unpack_from("<8i", blob, off)
    off += 32
    data, off = blob[off:off + size], off + size
    off += (-off) % 8                       # padding até múltiplo de 8
    v = None
    if   typeID == 202: v = struct.unpack_from("<i", data)[0]                    # INT
    elif typeID == 200: v = struct.unpack_from("<i", data)[0]                    # ENUM
    elif typeID == 203: v = struct.unpack_from("<i", data)[0]                    # BOOL
    elif typeID == 205: v = struct.unpack_from("<4i", data)                      # MARGINS L,R,T,B
    elif typeID == 209: v = struct.unpack_from("<4i", data)                      # RECT
    elif typeID == 207: v = struct.unpack_from("<2i", data)                      # SIZE
    elif typeID == 204: v = data.hex()                                           # COLOR (byte order a confirmar)
    elif typeID == 206: v = shortFlag if shortFlag else data.decode("utf-16le", "replace")  # FILENAME/ID
    props.append(dict(cls=classes[classID] if classID < len(classes) else classID,
                      part=partID, state=stateID, prop=nameID, type=typeID,
                      short=shortFlag, value=v))
json.dump(props, open("dump/properties.json", "w"), indent=1)
```

Notas de fidelidade: o padding é por registro, "até Header+Data ser múltiplo de 8" [S3]; `shortFlag != 0` significa valor inline (ID de imagem/atlas) [S18]. A ordem dos bytes de cor (`TMT_COLOR`) **não** está confirmada por fonte primária — trate como **UNVERIFIED** e confira contra um `GetThemeColor`, se houver Windows à mão; o wiki modela `r,g,b,a` [S3], o que sugere RGB.

### 6.3 Fatiar estados e montar 9-slice

- `TMT_IMAGECOUNT` (`2401`) = estados empilhados; `TMT_IMAGELAYOUT` (`4011`) = `IL_VERTICAL`(1)/`IL_HORIZONTAL`(2). [S12][S6]
- `iStateId` é 1-based → estado *k* = k-ésimo quadro. [S4]
- `TMT_SIZINGMARGINS` (`3601`) = os 4 cortes (equivale a `border-image-slice`); `TMT_CONTENTMARGINS` (`3602`) = padding. [S12][S45]
- `TMT_SIZINGTYPE` (`4004`): `ST_TRUESIZE=0, ST_STRETCH=1, ST_TILE=2, ST_TILEHORZ=3, ST_TILEVERT=4, ST_TILECENTER=5`. [S6]

```python
def nine_slice(src, w, h, m, tile=False):
    l, r, t, b = m                      # MARGINS: left, right, top, bottom
    sw, sh = src.size
    out = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    for box, pos in [((0, 0, l, t), (0, 0)),
                     ((sw - r, 0, sw, t), (w - r, 0)),
                     ((0, sh - b, l, sh), (0, h - b)),
                     ((sw - r, sh - b, sw, sh), (w - r, h - b))]:
        out.paste(src.crop(box), pos)   # cantos nunca escalam
    out.paste(src.crop((l, 0, sw - r, t)).resize((w - l - r, t)), (l, 0))
    out.paste(src.crop((l, sh - b, sw - r, sh)).resize((w - l - r, b)), (l, h - b))
    out.paste(src.crop((0, t, l, sh - b)).resize((l, h - t - b)), (0, t))
    out.paste(src.crop((sw - r, t, sw, sh - b)).resize((r, h - t - b)), (w - r, t))
    center = src.crop((l, t, sw - r, sh - b))
    out.paste(center.resize((w - l - r, h - t - b)), (l, t))   # ou tile, se SIZINGTYPE≠STRETCH
    return out
```

### 6.4 Validação sem Windows

1. **Geométrica (forte)**: `SIZINGMARGINS + CONTENTMARGINS + IMAGECOUNT` extraídos batem com o que o CSS precisa; renderize em 3 tamanhos e verifique que canto/aresta/centro não "sangram".
2. **Estrutural**: para cada parte com `ImageFile`, o `IMAGE-<id>.png` existe e abre; `altura % IMAGECOUNT == 0`.
3. **Visual (fraca, mas necessária no fim)**: comparar com **screenshot 1:1** do Win7 (do dono do projeto ou referência publicada), sobrepondo com diferença de pixel. Não existe substituto para isso — e não é preciso VM para *ter* o screenshot.
4. **Oráculo definitivo, se houver um Windows 7 real**: `DrawThemeBackground` no mesmo tamanho. Sem ele, o critério é (1)+(2)+screenshot.

---

## 7. Como verificar localmente

### 7.1 Nesta máquina (Linux): validar o documento e o pipeline

```bash
# 1. fontes primárias vivas?
for u in \
 https://learn.microsoft.com/en-us/windows/win32/controls/themesfileformat-overview \
 https://learn.microsoft.com/en-us/windows/win32/controls/parts-and-states \
 https://learn.microsoft.com/en-us/windows/win32/controls/property-typedefs \
 https://github.com/nptr/msstyleEditor/wiki/.msstyles-Format ; do
  printf '%s -> %s\n' "$u" "$(curl -s -o /dev/null -w '%{http_code}' "$u")"
done

# 2. IDs numéricos, sem acreditar neste doc
curl -sL https://raw.githubusercontent.com/tpn/winsdk-7/master/v7.1A/Include/vssym32.h -o /tmp/vssym32.h
curl -sL https://raw.githubusercontent.com/tpn/winsdk-7/master/v7.1A/Include/vsstyle.h -o /tmp/vsstyle.h
grep -nE 'TMT_(SIZINGMARGINS|CONTENTMARGINS|IMAGECOUNT|IMAGELAYOUT|SIZINGTYPE|ATLASRECT|IMAGEFILE)\b' /tmp/vssym32.h
grep -nA6 'enum PUSHBUTTONSTATES' /tmp/vsstyle.h

# 3. 7-Zip não serve (teste negativo, no próprio msstyles)
7z l ~/.wine/drive_c/windows/resources/themes/aero/aero.msstyles   # -> Cannot open the file as archive

# 4. o parser funciona? (roda no msstyles do Wine, que você já tem instalado)
python3 -c "import pefile; print(pefile.__version__)"
# e rode os scripts das seções 6.1/6.2 apontando para esse arquivo
```

### 7.2 Quando você tiver o `.msstyles` do Win7

```bash
sha256sum Aero.msstyles
# esperado no SP1 de fábrica: cae5a560fe3603dc8c8ad3ca08e6b93a5e277e44c3ea06146083ea859ce745c2
python3 - <<'PY'
import pefile
pe = pefile.PE("Aero.msstyles", fast_load=True)
pe.parse_data_directories([pefile.DIRECTORY_ENTRY['IMAGE_DIRECTORY_ENTRY_RESOURCE']])
print([ (t.name.string.decode() if t.name else t.struct.Id) for t in pe.DIRECTORY_ENTRY_RESOURCE.entries ])
PY
# esperado: PACKTHEM_VERSION, CMAP, VARIANT, VMAP, IMAGE, STREAM, RMAP, BCMAP, ...
```

Critérios de aceite do dump: (1) `properties.json` tem `SIZINGMARGINS` para `BUTTON/1`; (2) `IMAGE-<id>.png` abre e `altura % IMAGECOUNT == 0`; (3) o `nine_slice()` em 200×50 não distorce cantos; (4) `RT_STRING` 32 (fontes) e o XAML do WPF concordam com Segoe UI 9 pt [S19][S46][S51].

---

## Tabela de fontes

| # | URL | O que prova | Data |
|---|---|---|---|
| S1 | https://learn.microsoft.com/en-us/windows/win32/controls/themesfileformat-overview | `.theme` = INI; `[VisualStyles]` Path/ColorStyle/Size/Composition/ColorizationColor/Transparency; **Win7 Basic = Aero.msstyles + Composition=0** | 2023-04-05 |
| S2 | https://github.com/nptr/msstyleEditor/wiki/.msstyles-Format | `.msstyles` = PE resource-only; `CMAP`/`VARIANT`/`VMAP`/`IMAGE`/`STREAM`/`RMAP`/`BCMAP`/`AMAP`; recursos Win8+ | 2025-05-09 |
| S3 | idem, seção *VARIANT Format* | header de 32 bytes; union de tipos; padding múltiplo de 8; ordenação obrigatória | idem |
| S4 | https://learn.microsoft.com/en-us/windows/win32/controls/parts-and-states | partes/estados por classe; `iStateId` 1-based; `part=0`/`state=0` | — |
| S5 | https://github.com/tpn/winsdk-7/blob/master/v7.1A/Include/vssym32.h · .../vsstyle.h | IDs: `BP_PUSHBUTTON=1`, `PBS_*`, `WP_CAPTION=1`, `WP_CLOSEBUTTON=18`, `TMT_*` | SDK 7.1A |
| S6 | https://learn.microsoft.com/en-us/windows/win32/controls/property-typedefs | tipo por propriedade + função; `TMT_BGTYPE`, `TMT_SIZINGTYPE`, `TMT_IMAGELAYOUT`, `TMT_TRANSPARENT`, `TMT_IMAGEFILE`, `TMT_GLYPHFONT`… | 2022-11-19 |
| S7 | https://learn.microsoft.com/en-us/windows/win32/api/uxtheme/nf-uxtheme-openthemedata | classe como string; lista `;`-separada; match no tema ativo | 2025-07-01 |
| S8 | https://learn.microsoft.com/en-us/windows/win32/api/uxtheme/ | índice completo de `uxtheme.h` — **sem `EnumThemeBitmaps`** | 2023-01-24 |
| S9 | https://learn.microsoft.com/en-us/windows/win32/api/uxtheme/nf-uxtheme-isthemepartdefined | `iStateId` "Currently unused. The value should be 0." | — |
| S10 | https://github.com/nptr/msstyleEditor/blob/c82db82b960206da74fa0baa98b765a2378c7ac1/msstyleEditor/UxthemeUndocumented.h | `OpenThemeFile`(2), `CloseThemeFile`(3), `OpenThemeDataFromFile`(16), `SetSystemTheme`(65), `GetCurrentThemeName`(94); "Can open the aero.msstyles just fine, but fails on custom themes" | 2019 |
| S11 | https://winexports.info/dlls/uxtheme_dll/ | ordinal 15 (`DumpLoadedThemeToTextFile`) existe no NT 6.1 | snapshot |
| S12 | https://learn.microsoft.com/en-us/windows/win32/api/uxtheme/nf-uxtheme-getthememargins · nf-uxtheme-getthememetric | `MARGINS`; métricas `TMT_WIDTH/HEIGHT/BORDERSIZE/IMAGECOUNT` | — |
| S13 | https://github.com/nptr/msstyleEditor/wiki/Window-Frames | `Window` (GDI/Basic) vs `DWMWindow` (composição); atlas + `ATLASRECT` | — |
| S14 | https://pastebin.com/DfGD5vU5 | `.theme` real do Win7: `ColorStyle=NormalColor`, `Size=NormalSize`, `VisualStyleVersion=10`, `Composition=1` | 2010-12-14 |
| S15 | https://github.com/dotnet/winforms/issues/3691 | "the bitmaps … weren't updated in the WINDOW class. Dwm uses the DWMWINDOW class"; MDI child cai no `Window` | 2023 |
| S16 | https://gist.github.com/AveYo/657c319820dd74f44d281cdf3c585879 | `.theme` apontando `AeroLite.msstyles` (arquivo separado) | — |
| S17 | https://github.com/nptr/msstyleEditor/blob/master/libmsstyle/VisualStylePartMap.cs | tabela hard-coded parte→nome (1527 linhas) — nome **não** vem do arquivo | — |
| S18 | https://github.com/nptr/msstyleEditor/blob/master/libmsstyle/VisualStyle.cs | `CMAP`→classes; `VARIANT`/`NORMAL`; `shortFlag` = ID do recurso `IMAGE`/`STREAM` | — |
| S19 | idem, L339-L400 | "There is no AMAP before Win8"; `RT_STRING` 7 (nome/copyright) e 32 (fontes); `LOAD_LIBRARY_AS_DATAFILE_EXCLUSIVE` | — |
| S20 | https://www.deskmodder.de/wiki/index.php?title=Msstyles_Windows_7_Images_508_-_599 (…600-699, 700-799, 800-899, 900-999, 1000-1108) | faixa de `IMAGE` da Aero.msstyles original = **508..1108**; aviso de renumeração por editores | 2011-04-03 |
| S21 | https://autoit-script.ru/threads/soxranit-fajl-atlasov-iz-tekuschego-vizualnogo-stilja.26166/ | `STREAM` 971 da Aero.msstyles do Win7 salvo como PNG | 2018-10-12 |
| S22 | https://github.com/nptr/msstyleEditor/blob/master/libmsstyle/Signature.cs | trailer de assinatura: `magic=0x84692426`, `sigSize`, `fileSize`, `0` | — |
| S23 | https://www.sevenforums.com/threads/start-menu-aero-theme-color-change.39591/page-2 | "all basic and aero are in 508.png - 1108.png (picture 971.png is under STREAM)" | 2011 |
| S24 | https://www.eightforums.com/threads/aero-msstyles-image-s-for-windows-8-release-preview.21635/ | Win8 RP: imagens 508..1263 | 2013 |
| S25 | https://stackoverflow.com/questions/69524059/how-to-create-control-buttons-exactly-like-windows-os-control-buttons-in-wxwi | `DWMWindow` não documentado; `GetThemeStream(TMT_DISKSTREAM)` = PNG do atlas; `TMT_ATLASRECT`/`TMT_IMAGECOUNT`; margens "don't seem to give good results" | 2021 |
| S26 | https://github.com/nptr/msstyleEditor/blob/master/libmsstyle/VisualStyleDefinitions.cs | tipos `240`–`243` (Win10/AeroLite); `DIBDATA=2`, `GLYPHDIBDATA=8`, `STREAM=214` | — |
| S27 | idem VisualStyle.cs#L515-L556 | detecção de plataforma por `DWMTouch`, `DWMPen`, `W8::TaskbandExtendedUI`, `QueryBuilder` | — |
| S28 | https://raw.githubusercontent.com/wine-mirror/wine/master/dlls/uxtheme/uxtheme.spec | exports: `EnumThemes`(8), `EnumThemeColors`(9), `EnumThemeSizes`(10), `DumpLoadedThemeToTextFile`(15), `OpenThemeDataFromFile`(16); **sem `EnumThemeBitmaps`** | master 2026 |
| S29 | https://learn.microsoft.com/en-us/windows/win32/api/uxtheme/ne-uxtheme-propertyorigin | `PO_STATE=0 … PO_NOTFOUND=4` | 2024-02-22 |
| S30 | https://learn.microsoft.com/en-us/windows/win32/api/uxtheme/nf-uxtheme-getthemepartsize · ne-uxtheme-themesize | `TS_MIN/TS_TRUE/TS_DRAW` | 2024-02-22 |
| S31 | https://learn.microsoft.com/en-us/windows/win32/api/uxtheme/nf-uxtheme-getthemebackgroundcontentrect | área de conteúdo dentro do fundo | — |
| S32 | https://learn.microsoft.com/en-us/windows/win32/api/uxtheme/nf-uxtheme-getthemestream | `TMT_STREAM` (hInst=NULL) vs `TMT_DISKSTREAM` (hInst=arquivo); stream não é cópia | — |
| S33 | https://learn.microsoft.com/en-us/windows/win32/api/uxtheme/nf-uxtheme-getthemebitmap | `TMT_DIBDATA`/`TMT_GLYPHDIBDATA`, `GBF_DIRECT/COPY`; `TMT_HBITMAP` "Not currently supported" | — |
| S34 | https://stackoverflow.com/questions/47488359/how-to-save-windows-theme-part-using-getthemestream-other-than-dwmwindow | `GetThemeStream` falha com `0x80070490` fora de `DWMWindow`; `GetThemeBitmap` ignora o state | 2017 |
| S35 | https://github.com/reactos/reactos/blob/master/dll/win32/uxtheme/uxtheme.spec | mesma lista de exports não documentados | — |
| S36 | https://github.com/nptr/msstyleEditor/ | MIT; Vista/7/8/10/11; limitações (sem preview de atlas, só PNG, .NET 4.5) | 2.1.2 (2026-01-27) |
| S37 | https://github.com/Msstyles-Research-Institute | `libqmsstyles` (AGPL-3.0, C++/Qt), `pymstheme` (XP), `LibWres` (PE) | 2025-10 |
| S38 | https://github.com/Craftplacer/Craftplacer.Windows.VisualStyles | leitor C# "API-less", GPL-3.0 | 2021-07 |
| S39 | https://github.com/memoarfaa/aero-darkmode-parser | parser C++ DarkMode, MIT | 2026-03 |
| S41 | https://vistastylebuilder.com/download.html · /about.html | €25; "only work on Windows Vista and Windows 7"; "Control all theme properties"; edita STREAM | — |
| S42 | https://www.angusj.com/resourcehacker/ | freeware, v5.2.8 (2025-03-06); CLI `-action extract -mask TYPE,,` | 2025-03-06 |
| S43 | https://www.bome.com/shop/restorator | €60; Restorator 2018 (3.90 build 1792) | 2018 |
| S44 | teste local (7-Zip 26.06) | `7z l aero.msstyles` → **Cannot open the file as archive** | 2026-12-13 |
| S45 | https://libwinui.com/background/studies/win32-theme-stacks/ | `TMT_SIZINGMARGINS` ≈ `border-image-slice`, `TMT_CONTENTMARGINS` ≈ padding (secundária, Win11) | — |
| S46 | https://learn.microsoft.com/en-us/windows/win32/uxguide/vis-fonts | Segoe UI é a fonte do sistema; tamanho padrão 9 pt; CaptionFont 9 pt | 2025-04-15 |
| S47 | https://learn.microsoft.com/en-us/archive/msdn-magazine/2007/april/aero-glass-create-special-effects-with-the-desktop-window-manager | glass = composição do DWM (blend com o desktop), não bitmap estático | 2007/2019 |
| S48 | https://bugs.winehq.org/show_bug.cgi?id=52481 | **SHA256 `cae5a560…45c2`**, `FileVersion 6.1.7601.17514 (win7sp1_rtm.101119-1850)`; "Windows 7 theme file uses theme file format v4… wine only supports the v3 format used by XP. v4 is … compressed and largely undocumented" | 2022-01-29/31 |
| S49 | https://gitlab.winehq.org/wine/wine/-/tree/master/dlls/aero.msstyles · `.../aero.rc` | tema Aero do Wine em fonte: INI + BMP/SVG; 482 bitmaps no build; estrutura `[Classe.Parte(Estado)]` | 2025 (rename light→aero) |
| S50 | https://source.winehq.org/source/dlls/uxtheme/msstyles.c | `#define MSSTYLES_VERSION 0x0003`; valida `PACKTHEM_VERSION` (2 bytes) | wine-9.x |
| S51 | https://github.com/dotnet/wpf/blob/main/src/Microsoft.DotNet.Wpf/src/Themes/PresentationFramework.Aero/themes/Aero.NormalColor.xaml | XAML Aero do WPF (MIT), 607 095 bytes, **0 imagens**; cores/gradientes/paddings | main 2026 |
| S52 | https://github.com/khang-nd/7.css | MIT; 23 PNGs pequenos (close 11×10, minimize 12×5, maximize 12×10, restore 12×12) | 2021 |
| S53 | https://github.com/LittleFox2024/Aero7-11 | GPL-3.0; msstyles + recursos "Aero 7" para Win11 | 2024-10 |
| S54 | https://github.com/vaporvance/aero10/releases | `aero10-seven.zip` etc. (msstyles binários) | releases 2026 |
| S55 | https://www.deskmodder.de/phpBB3/viewtopic.php?t=22823 | dump real de `TMT_ATLASRECT`/`TMT_SIZINGMARGINS` no formato `id;state;prop=` (Win10) | 2019-11 |
| S56 | https://www.sevenforums.com/threads/images-in-aero-msstyles.34218/ | imagem `1018` = progress da taskbar, **42×5 px**; `1021` = overlay | 2009-10 |
| S57 | https://www.deskmodder.de/wiki/index.php?title=Msstyles_Windows_7_Images_1000_-_1108 | 1010–1014 taskbar; 1018–1021 progress; 1040–1043 close; 1098–1103 back/forward | 2011 |
| S58 | teste local nesta máquina (2026-12-13) | `pefile 2024.8.26` + `lief` instalados; `aero.msstyles` do Wine: 7 589 907 bytes, `PACKTHEM_VERSION/COLORNAMES/SIZENAMES/FILERESNAMES/TEXTFILE×2/RT_BITMAP×482/RT_STRING×154`; trechos de `BLUE_INI` (`[Button.Pushbutton] SizingMargins = 8, 8, 8, 8`, `[Window.Caption] SizingMargins = 28, 35, 9, 17`, `[SysMetrics] ScrollbarWidth = 17`) | 2026-12-13 |
| S59 | https://archive.org/advancedsearch.php?q=windows+7+aero+theme+resources | 28 itens: transformation packs; nenhum pack de sprites | 2026-12-13 |
| S60 | https://winclassic.net/thread/1689/assets-windows-7-aero-theme | "extract from aero.msstyles with resource hacker"; ninguém publica pack | 2023-05 |
| S61 | https://www.nongnu.org/icoutils/ | `wrestool` lista/extrai recursos de PE por tipo | — |
| S62 | https://www.deviantart.com/sagorpirbd/art/Aero-Revised-for-Windows-7-172409211 · https://www.deviantart.com/leosss/art/Windows-Aero-7.3-255033984 | packs de tema completos (msstyles dentro), CC BY-NC-ND | 2010–2011 |

---

## O que é incerto / UNVERIFIED

1. **Tamanho em bytes do `Aero.msstyles` do Win7.** Só o hash/versão estão publicados [S48]. Meça com `Get-Item .Length`/`ls -l` quando tiver o arquivo.
2. **Faixa de `IMAGE` 508..1108** — dois sites comunitários concordam; nenhum é Microsoft. Verificar enumerando.
3. **O que é o `STREAM 971`** do Win7: relatos dizem atlas do `DWMWindow`, mas ninguém publicou o mapeamento `ATLASRECT`. Verificar: as partes de `DWMWindow` têm `TMT_ATLASRECT` (8002)? Apontam para 971?
4. **Se o `DWMWindow` do Win7 usa `ATLASRECT` ou PNGs por parte** — a doc comunitária descreve atlas para o caso "moderno" (Win8+). O dump resolve em 1 minuto.
5. **Ordem de bytes de `TMT_COLOR`** no `VARIANT` (RGB vs BGR): o wiki modela `r,g,b,a`; não há confirmação primária. Comparar com um `GetThemeColor` ou com o `.theme` (`Control Panel\Colors`) [S1][S3].
6. **Semântica de `TMT_CONTENTMARGINS` no `DWMWindow`** — relato de que os valores não batem com o desenho; o DWM aplica ajustes. Validar por pixel [S25].
7. **`PACKTHEM_VERSION 04 00`** — o wiki marca o significado como incerto ("Theme format or theme creator version?"). Usar só como discriminador v3/v4, que é verificável [S2][S50].
8. **`DumpLoadedThemeToTextFile` (ordinal 15)** — existe no Win7 [S11], mas assinatura/formato não documentados nem testados aqui.
9. **`OpenThemeFile` em tema modificado** — "fails on custom themes" (provavelmente assinatura) [S10]. No arquivo original deve funcionar.
10. **Lista fechada de classes no `CMAP` do Aero Win7** — não publique lista de blog; rode o enumerador. Certas: as do `vsstyle.h` + `DWMWindow`/`TASKBAND`/`STARTPANEL` citadas em fontes comunitárias.
11. **V4 "comprimido" (Wine) vs registros planos (msstyleEditor)** — conflito não resolvido; o que é verificável é a struct de 32 bytes e o `PACKTHEM_VERSION` [S2][S3][S48].
12. **Valores do Wine não são os da Microsoft** (SizingMargins 8,8,8,8 do `Button.Pushbutton`, `ScrollbarWidth 17`, etc.) — são a aproximação do Wine. Não copiar como verdade do Win7 [S49][S58].

---

## Notas finais

- **Não reconstrua por screenshot nem por blog.** O caminho correto é: obter o `.msstyles` (o seu, de um Windows 7 legítimo/backup) → parsear com `pefile` → `properties.json` + PNGs → 9-slice → comparar com screenshot 1:1.
- **Sem o arquivo, o teto é aproximação.** WPF (MIT) dá cores/gradientes/paddings; Wine (LGPL) dá a estrutura executável; 7.css dá glifos pequenos. Nenhum é pixel-parity.
- **Ordem de ataque**: `BUTTON`, `EDIT`, `COMBOBOX`, `SCROLLBAR`, `TAB`, `MENU`, `TOOLBAR`, `LISTVIEW` (controles que dominam a UI); `WINDOW`/`DWMWindow` por último (mais irregular, depende de blur/colorização do DWM [S47]).
- **Licença antes de ship**: assets extraídos da Microsoft não são redistribuíveis; trate o dump como referência de medição e produza assets próprios (ou use WPF MIT / Wine LGPL, com atribuição).
