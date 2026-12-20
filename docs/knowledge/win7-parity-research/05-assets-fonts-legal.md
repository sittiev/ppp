# 05 - Assets, fontes, icones, cursores, sons e licenciamento (paridade Windows 7)

Pesquisa de 2026-12-13. Fontes primarias lidas (texto da licenca, nao resumo de terceiro) estao marcadas com o link no fim.

**Legenda de confianca**

- `ALTA` - texto de licenca lido na fonte primaria.
- `MEDIA` - documentacao oficial que descreve a licenca, sem o texto integral.
- `UNVERIFIED` - nao achei texto primario; trate como nao confirmado.

**Escopo**: este dossie cobre assets, fontes e licenciamento. Nao cobre obtencao de sistema operacional nem execucao de maquina virtual - assunto fora do escopo do projeto.

---

## TL;DR

1. **A aparencia/layout de uma UI nao e protegida como ideia.** O que e protegido sao os **assets concretos**: bitmaps de icones, arquivos de fonte, walls, `.wav`, cursores. Clonar o *desenho* da janela Aero em CSS e recriar icones e baixo risco; copiar `imageres.dll`, `segoeui.ttf`, `Harmony.jpg` e `Windows Logon Sound.wav` para o site e alto risco.
2. **Segoe UI: nao pode self-host.** O FAQ oficial da Microsoft proibe copiar fontes do Windows para um servidor web e converter para WOFF/WOFF2. Usar o *nome* no `font-family` e permitido e nao exige licenca. O CDN de Segoe UI da Microsoft (Fabric) e licenciado **so** para add-ins/apps do Office.
3. **Selawik e a saida limpa**: **SIL OFL 1.1** (texto lido), metricamente compativel com Segoe UI (confirmado pela propria Microsoft), com a ressalva de que **falta kerning** - o texto nao quebra e nao muda de largura, mas pares de letras ficam levemente diferentes.
4. **7.css e MIT de verdade** (lido), **mas** o repo redistribui sprites 11x11 extraidos da UI do Windows 7 (`gui/icon/close.png` etc.). O MIT do autor nao pode relicenciar obra da Microsoft: para uso comercial serio, substitua esses sprites por equivalentes desenhados por voce. **web-aero e AGPL-3.0** - usar em site publico obriga a oferecer o fonte aos usuarios da rede.
5. **Nome e logo sao o maior risco pratico, nao o CSS.** As diretrizes de marca da Microsoft (2026) listam "fonts, sounds, trade dress, icons" como Brand Assets e proibem usar marca/logo em nome de produto, app, dominio ou conta social. "Windows 7" no titulo descritivo e uso nominativo; logo do Windows, icone do Windows e "Win7" no dominio, nao.
6. **Da para extrair tudo no Linux**, sem Windows: `7z x` le PE e cospe `.rsrc/ICON/*.ico`; `wrestool -x -t14` reconstroi o `.ico` multi-tamanho; `icotool -x` vira PNG. Testado nesta maquina (detalhes na secao 2.3).

---

## Regra de ouro: 4 camadas de risco

| Camada | Exemplo | Protegida? | Risco ao publicar |
|---|---|---|---|
| Layout / aparencia | barra de titulo com gradiente, taskbar, sombra Aero | Nao (ideia/functional) | Baixo |
| Assets literais | PNG do icone, `.ttf`, `.wav`, `.jpg`, `.cur` | Sim, copyright | Alto |
| Marca | logo Windows, nome "Windows 7" como marca do site | Sim, trademark | Medio-alto |
| Patente | tecnicas de composicao/glass | Possivel, mas 15+ anos | Baixo (expiracao provavel) |

O ponto juridico central: **"look and feel" como conceito unificado nao existe em copyright**. Juizes dissecam a UI em elementos e descartam os funcionais (secao 8).

---

## Tabela mestra

`Redistribuir?` = pode incluir o arquivo no seu repo/site publico.

| Asset | Origem | Licenca | Redistribuir? | Alternativa livre |
|---|---|---|---|---|
| **Segoe UI** (`.ttf`) | `C:\Windows\Fonts\segoeui.ttf` | EULA do Windows + FAQ de fontes: proibido self-host e conversao | **Nao** | **Selawik** (OFL 1.1, metrica igual); Noto Sans / Open Sans / Inter (OFL); ou so o nome no stack |
| **Fontes Segoe UI do CDN Microsoft** | `appsforoffice.microsoft.com/fabric/...` | Licenca Fabric: so Office Add-ins / SharePoint / O365 Apps | **Nao** | Selawik self-hosted |
| **Icones do sistema** | `imageres.dll`, `shell32.dll`, `moricons.dll`, `pifmgr.dll`, `ddores.dll`, `accessibilitycpl.dll`, `wmploc.dll`, `oobefldr.dll` | EULA: "licensed, not sold", proibe engenharia reversa e "publish the software for others to copy" | **Nao** | Tango (dominio publico), Papirus (GPL-3), Lucide (ISC), Adwaita (LGPL-3), ou redesenhar |
| **Icones ja extraidos por terceiros** | `Visnalize/resources/icons/win7`, `bartekl1/windows-ui-assets`, `archive.org/details/windows-7-icons_202202` | Sem licenca valida; o repo pode dizer MIT/CC mas nao tem direito de relicenciar | **Nao** (so pesquisa local) | idem acima |
| **Cursores Aero** | `%SystemRoot%\Cursors\aero_*.cur` / `.ani` | EULA do Windows | **Nao** | Bibata (GPL-3), Adwaita cursors (LGPL-3 / CC-BY-SA-3) |
| **Sons** | `C:\Windows\Media\*.wav` (46 arquivos) | EULA do Windows | **Nao** | sintetizar os seus; freesound CC0 |
| **Wallpaper Harmony** | `C:\Windows\Web\Wallpaper\Windows\img0.jpg` | Termos do Personalization Gallery: "solely for your own personal use... redistribution... prohibited" | **Nao** | recriacao propria; Unsplash/Pexels; `Project_7` (CC BY 4.0, ver ressalva) |
| **Outros wallpapers Win7** | `C:\Windows\Web\Wallpaper\{Architecture,Characters,Landscapes,Nature,Scenes}` | licenciados de Getty/Corbis/4Corners pela Microsoft, nao redistribuiveis | **Nao** | idem |
| **7.css** | github.com/khang-nd/7.css | **MIT** (lido) para o CSS; sprites de icone sao obra da MS | Codigo sim; sprites: nao | trocar `gui/icon/*` |
| **XP.css / 98.css** | botoxparty/XP.css, jdan/98.css | MIT (lido no XP.css) | Sim | - |
| **web-aero** | github.com/KasimAhmic/web-aero | **AGPL-3.0** (lido) | Sim, mas copyleft de rede | 7.css (MIT) |
| **win7-ui (Vue)** | github.com/Visnalize/win7-ui | MIT (lido) | Sim | - |
| **7-Aero-Stylesheet** | github.com/Z2r-YT/7-Aero-Stylesheet | MIT (lido), mas inclui `startup.mp3`, `logon.png`, orb | Codigo sim; assets nao | idem |
| **Project_7 (recriacoes)** | github.com/maxik34/Project_7 | CC BY 4.0 sobre a *recriacao*; design original segue da MS | Medio (marca/derivado) | desenhar o seu |

---

## 1. Fontes

### 1.1 O que a Microsoft diz (texto lido)

Do **Font redistribution FAQ** (learn.microsoft.com/typography/fonts/font-faq, atualizado 2024-11-19), secao *Web*:

> "Web fonts are fonts that are hosted on a web server. You do not have rights to:
> - copy fonts from a Windows installation to a web server, a process known as web font 'self-hosting'.
> - convert the font to the formats typically associated with web fonts, such as the WOFF or WOFF2 format."

E, sobre o stack:

> "Web content publishers are free to specify Windows supplied fonts in their font stacks. In fact, as a web page creator you don't even need to be a Windows licensee to include a Windows font name in a CSS font stack, as the 'use' of the font occurs on the Windows device, not on your web server."

Na pagina do produto **Segoe UI font family** (learn.microsoft.com/typography/font-list/segoe-ui):

> "Download: N/A - Exclusively included with Microsoft products and services where applicable."

O FAQ tambem diz que Segoe UI **pode** ser licenciada via Monotype para app/game, mas Segoe UI Variable nao e licenciavel fora de produtos Microsoft.

O **CDN de Segoe UI** que muita gente copia (`appsforoffice.microsoft.com/fabric/...`) tem licenca propria (lida): permite instalar e usar "solely for the purpose of developing UI for any web applications that extend the Office User Experience including: Office Add-Ins..., SharePoint Apps or Add-Ins and Office 365 Apps". Nao cobre site pessoal, portifolio ou clone.

### 1.2 As tres formas de "usar Segoe UI" (e o que cada uma permite)

| Forma | O que acontece | Licenca | Veredito |
|---|---|---|---|
| `font-family: "Segoe UI", ...` | o browser procura a fonte instalada no device | Grant explicito do FAQ: "free to specify Windows supplied fonts in their font stacks" | **Permitido** `ALTA` |
| `@font-face { src: local("Segoe UI") }` | idem: usa a instalada, nao baixa nada | Nao ha clausula especifica; a logica e a mesma ("the use occurs on the device") | **Provavelmente ok**, `UNVERIFIED` textual |
| `@font-face { src: url("/segoeui.woff2") }` | voce distribui copia convertida | Proibido em duas linhas do FAQ (copiar para servidor + converter formato) | **Proibido** `ALTA` |

Sobre `local()`: alem da zona cinzenta juridica, funciona mal na pratica - o matching e por nome completo ou PostScript name, varia entre browsers, e **nao ajuda quem esta em Linux/macOS/Android**, que e exatamente o publico que vai ver o clone. Use o stack, nao `local()`.

```css
/* 1o: quem tem Windows usa o Segoe UI real, de graca e legalmente */
/* 2o: Selawik self-hosted cobre Linux/macOS/Android com metrica igual */
@font-face {
  font-family: "Selawik Web";
  src: url("/assets/fonts/selawik-web.woff2") format("woff2");
  font-weight: 400;
  font-display: swap;
}

:root {
  --w7-font: 9pt "Segoe UI", "Selawik Web", "Noto Sans", system-ui, sans-serif;
}
```

- `9pt` = 12px. E o tamanho real da UI do Win7.
- `system-ui` sozinho resolve no Windows, mas em Linux cai em Cantarell/Ubuntu e a metrica muda. Por isso Selawik **depois** de "Segoe UI" e **antes** de `system-ui`.

### 1.3 Selawik: o que a SIL OFL permite

Repo `microsoft/Selawik`, `LICENSE.txt` lido na integra:

> "Copyright 2015, Microsoft Corporation (www.microsoft.com), with Reserved Font Name Selawik. All Rights Reserved. Selawik is a trademark of Microsoft Corporation...
> This Font Software is licensed under the SIL Open Font License, Version 1.1."

Permissoes (texto lido, secao "PERMISSION & CONDITIONS"):

> "Permission is hereby granted, free of charge, to any person obtaining a copy of the Font Software, to use, study, copy, merge, **embed**, modify, redistribute, and sell modified and unmodified copies of the Font Software, subject to the following conditions..."

Condicoes que importam para um site:

1. **Nao vender a fonte sozinha** ("Neither the Font Software nor any of its individual components, in Original or Modified Versions, may be sold by itself").
2. **Acompanhar copyright + licenca** em toda copia redistribuida - no caso de web, um `OFL.txt` no repo e um comentario no CSS bastam.
3. **Reserved Font Name**: "No Modified Version of the Font Software may use the Reserved Font Name(s) unless explicit written permission".

O ponto que quase todo mundo erra: a propria OFL define Modified Version como

> "'Modified Version' refers to any derivative made by adding to, deleting, or substituting -- in part or in whole -- any of the components of the Original Version, **by changing formats** or by porting the Font Software to a new environment."

Ou seja, **converter `selawk.ttf` para `.woff2` ja e Modified Version**. Chamar o resultado de "Selawik" viola a condicao 3. Renomeie para `Selawik Web` (ou qualquer nome que nao seja o reservado) e mantenha o copyright no CSS. `ALTA`

Qualidade: `README.md` do repo diz

> "Selawik is an open source replacement for Segoe UI.
> Known open issues: Selawik is missing kerning to match Segoe UI. Selawik needs improved hinting."

E a doc de tipografia do Windows confirma a metrica:

> "Selawik - An open-source font that's metrically compatible with Segoe UI, intended for apps on other platforms that don't want to bundle Segoe UI."

Traduzindo: larguras de avanco e line-height batem, entao o layout nao "pula" ao trocar de fonte. **Kerning ausente** significa que pares como "AV", "To", "Yo" ficam alguns subpixels mais largos - invisivel em 9pt de UI, perceptivel em titulo grande. Design diferente de proposito (o autor, Aaron Bell, conta no Axis-Praxis que teve que diferenciar para nao colidir com a marca).

### 1.4 Alternativas em OFL, se Selawik nao bastar

| Fonte | Licenca | Uso |
|---|---|---|
| **Selawik** | OFL 1.1 | drop-in com metrica de Segoe UI |
| **Noto Sans** | OFL 1.1 | cobertura gigante, neutra, largura diferente |
| **Open Sans** | OFL 1.1 | humanista, mais arredondada |
| **Inter** | OFL 1.1 | otimizada para tela, x-height alta |
| **Carlito** | OFL 1.1 | metrica de **Calibri** (util se o clone tiver trechos de Office) |

Nenhuma delas e "Segoe UI com outro nome", e todas sao redistribuiveis.

---

## 2. Icones

### 2.1 Onde estao no Windows 7

No Win7 os icones ficam em DLLs (nao em `.mun`, que e coisa do Windows 10 1903+):

| DLL | Conteudo |
|---|---|
| `imageres.dll` | maior conjunto, icones de shell/Explorer, imagens do logon |
| `shell32.dll` | pastas, unidades, acoes, rede |
| `moricons.dll` | icones "legacy" (herdados do DOS/Win3.x) |
| `pifmgr.dll` | icones de executaveis MS-DOS |
| `ddores.dll` | dispositivos/hardware |
| `accessibilitycpl.dll` | acessibilidade |
| `wmploc.dll` | Windows Media Player |
| `oobefldr.dll` | Welcome Center |
| `explorer.exe` | bitmaps do Start orb (Bitmap 6801-6812) |

Em Win7 os recursos localizados ficam em `System32\en-US\*.dll.mui`, nao no DLL principal. Em x64 existem duas copias: `System32` (64-bit) e `SysWOW64` (32-bit), com o mesmo artwork - o que resolve qualquer limitacao de ferramenta (2.3).

### 2.2 Ferramentas no Windows

| Ferramenta | Licenca | Nota |
|---|---|---|
| **IconsExtract** (NirSoft) | freeware (texto no pacote, `UNVERIFIED`) | varre DLL/EXE/CPL, salva `.ico`/`.cur`, tem CLI `/save` |
| **Resource Hacker** (Angus Johnson) | "Freeware - no nags, no ads and fully functional" (lido no site) | melhor para escolher um Icon Group com todos os tamanhos |
| **ResourcesExtract** (NirSoft) | freeware | extrai todos os recursos de uma vez, CLI |
| **Greenfish Icon Editor Pro** | freeware | editor, nao extrator |

### 2.3 Extracao **sem Windows** (Linux) - testado nesta maquina

Tres ferramentas, tres papeis diferentes. Nenhuma exige Windows.

**`7z` - abre PE como arquivo e despeja o `.rsrc`**

Teste real (7-Zip 26.06, binario `AStyleHelper.exe` com 4 recursos de icone):

```bash
7z l app.exe | grep rsrc
#   .rsrc/version.txt
#   .rsrc/ICON/1.ico
#   .rsrc/ICON/2.ico
#   .rsrc/ICON/3.ico
#   .rsrc/GROUP_ICON/32512
#   .rsrc/MANIFEST/1

7z x -oout/ app.exe
file out/.rsrc/ICON/1.ico
# MS Windows icon resource - 1 icon, 16x16
file out/.rsrc/ICON/2.ico
# MS Windows icon resource - 1 icon, 32x32
```

O que isso significa na pratica:

- `7z` entende o formato **PE** (32 e 64-bit) e lista os recursos por tipo/nome.
- Ele entrega `.ico` **de um tamanho so** (`ICON/1`, `ICON/2`, ...), nao o grupo multi-resolucao.
- `GROUP_ICON/32512` e o indice binario do grupo, **cru** - nao e um `.ico` usavel.
- `7z` nao converte para PNG. Para isso, `icotool`.

**`wrestool` (icoutils) - reconstroi o `.ico` completo**

A doc oficial diz:

> "wrestool - extract resources from Microsoft Windows(R) binaries. Wrestool reads 16- or 32-bit Microsoft Windows(R) binaries and lists or extracts the resources they contain. Some resources require processing before they can be written to files; wrestool is able to do this with icon and cursor resources."

Opcoes que importam (man page lida):

| Flag | Efeito |
|---|---|
| `-l`, `--list` | lista recursos (default), com offset/tamanho |
| `-x`, `--extract` | extrai |
| `-t`, `--type=[+|-]ID` | filtra por tipo; aceita nome (`icon`, `group_icon`, `cursor`) ou numero |
| `-n`, `--name=ID` | filtra por nome (ex.: `-n 1`) |
| `-L`, `--language=ID` | filtra idioma (ignorado em 16-bit) |
| `-o`, `--output=PATH` | diretorio de saida |
| `-R`, `--raw` | nao interpreta; despeja bytes crus |
| `-a`, `--all` | todos os recursos (default) |

Mapa de tipos Windows (relevante): `1` = `RT_CURSOR`, `2` = `RT_BITMAP`, `3` = `RT_ICON` (quadro unico), `12` = `RT_GROUP_CURSOR`, `14` = `RT_GROUP_ICON` (grupo completo).

```bash
# listar grupos de icones de um DLL
wrestool -l -t14 imageres.dll

# extrair todos os grupos como .ico multi-tamanho
wrestool -x -t14 -o ico/ imageres.dll

# cursores: o grupo e o tipo 12, nao o 1
wrestool -x -t12 -o cur/ aero_arrow.cur   # ou de dentro de um DLL
```

**Use `-t14`, nao `-t3`.** O tipo 3 e apenas um frame cru (DIB) e o `wrestool` nao o decodifica em `.ico` utilizavel - o proprio KDE descreveu isso ao implementar o thumbnailer de `.exe`. O grupo (14/12) e quem carrega a tabela de tamanhos e profundidades.

Sobre 64-bit: a man page e a home do projeto falam em "16- or 32-bit". Na pratica `wrestool` lida com **PE32+** (64-bit) - ha relato consolidado em Stack Exchange e o codigo usa o parser de PE generico - mas a documentacao oficial nao promete. `MEDIA`. Se falhar num DLL x64, aponte para a copia `SysWOW64` (32-bit), que tem os mesmos icones.

**`icotool` - `.ico`/`.cur` para PNG**

> "The icotool program converts and creates icon (.ico) and cursor (.cur) files. At the moment icons can only be created from and extracted into PNG files."

```bash
icotool -l ico/imageres_14_1.ico
# --icon --index=1 --width=16  --height=16  --bit-depth=32 ...
# --icon --index=2 --width=32  --height=32  --bit-depth=32 ...

# extrai cada tamanho como PNG
icotool -x -o png/ ico/*.ico

# caminho inverso: montar um .ico a partir de PNGs
icotool -c -o meu.ico png/16.png png/32.png png/256.png
```

Pipeline completo, sem Windows:

```bash
7z x -oout/ imageres.dll                     # PE -> .rsrc/ICON/*
wrestool -x -t14 -o ico/ imageres.dll        # melhor: grupos completos
icotool -x -o png/ ico/*.ico                 # .ico -> PNGs
magick mogrify -format png -resize 256x256 png/*
oxipng -o4 png/*.png
```

Alternativa Linux sem `icoutils` instalado: `binwalk -e` (extrai recursos brutos) ou um script Python com `pefile` (`pefile` le `RT_GROUP_ICON` e `RT_ICON`).

**Licenca das ferramentas** (nao dos assets): icoutils e GPL-3+; 7-Zip e LGPL (com partes BSD/public domain, ver `License.txt` do pacote); ImageMagick e ImageMagick License (Apache-2.0-like). Nenhuma delas contamina o PNG que voce extrai - GPL cobre o programa, nao o output.

### 2.4 Packs ja extraidos por terceiros

Ver a tabela da secao 6. Resumo: existem, sao faceis de achar, e **nenhum tem licenca valida para redistribuir**. Para pesquisa local, economizam horas.

---

## 3. Cursores Aero

Arquivos em `%SystemRoot%\Cursors` (`C:\Windows\Cursors`), formato `.cur` (estatico) e `.ani` (animado):

`aero_arrow.cur`, `aero_arrow_l.cur`, `aero_arrow_xl.cur`, `aero_helpsel.cur`, `aero_working.ani`, `aero_busy.ani`, `aero_unavail.cur`, `aero_pen.cur`, `aero_link.cur`, `aero_text.cur`, `aero_move.cur`, `aero_up.cur`, `aero_nesw.cur`, `aero_nwse.cur`, `aero_ns.cur`, `aero_we.cur`, `aero_precision.cur`, `aero_pin.cur`, `aero_person.cur`, `aero_select.cur`.

Esquemas no registro (`HKCU\Control Panel\Cursors`): `Windows Aero`, `Windows Aero (large)`, `Windows Aero (extra large)`, mais `Windows Black`, `Windows Inverted`, `Windows Standard` nas mesmas 3 variantes - **18 esquemas**. O Win7 foi a versao que introduziu as variantes *large* e *extra large*.

Tamanhos: `UNVERIFIED`. Fontes de forum descrevem base 32px e variantes `_l`/`_xl` com mais area usada, mas nao medi os arquivos. Meça com `file aero_arrow*.cur` ou `icotool -l`.

Licenca: mesma EULA. Nao redistribuir.

Alternativas: **Bibata** (GPL-3.0, lido) e **Adwaita cursors** (LGPL-3.0 ou CC-BY-SA-3.0, lido). Sao flat/modernos; nao existe tema de cursor OFL que reproduza o Aero com fidelidade. Cursor e o item onde "desenhar o seu" e mais viavel: sao 20 arquivos pequenos, e `.cur`/`.ani` se monta com `icotool` ou qualquer editor de icone.

---

## 4. Sons

Local: `C:\Windows\Media`. O Win7 trouxe **46 arquivos** no esquema padrao, incluindo:

`Windows Logon Sound.wav`, `Windows Logoff Sound.wav`, `Windows Startup.wav`, `Windows Shutdown.wav`, `Windows Notify.wav`, `Windows Ding.wav`, `Windows Error.wav`, `Windows Exclamation.wav`, `Windows Critical Stop.wav`, `Windows Balloon.wav`, `Windows Background.wav`, `Windows Recycle.wav`, `Windows Hardware Insert.wav`, `Windows Hardware Remove.wav`, `Windows Hardware Fail.wav`, `Windows Battery Low.wav`, `Windows Battery Critical.wav`, `Windows Print complete.wav`, `Windows Navigation Start.wav`, `Windows Menu Command.wav`, `Windows Minimize.wav`, `Windows Restore.wav`, `Windows Pop-up Blocked.wav`, `Windows User Account Control.wav`, `chimes.wav`, `chord.wav`, `ding.wav`, `notify.wav`, `recycle.wav`, `ringout.wav`, `tada.wav`, `ir_begin.wav`, `ir_end.wav`, `ir_inter.wav`, `Speech *.wav`.

Creditos (VGMdb, `MEDIA`): composicao/design **Steve Ball, Matthew Bennett, Dave Gross**; soundscape **Robert Fripp**; o som de startup e reaproveitado do Vista (Robert Fripp). O blog oficial Windows Experience (2011-01-10) confirma os **14 sound schemes** (Afternoon, Calligraphy, Characters, Cityscape, Delta, Festival, Garden, Heritage, Landscape, Quirky, Raga, Savanna, Sonata, Windows 7) e a equipe.

Licenca: EULA. Nao ha licenca separada para os `.wav`; a regra e a mesma dos icones. Sites de clone (winsounds.com, appnee) redistribuem os 46 arquivos sem autorizacao - nao e precedente, e o mesmo risco.

Alternativa viavel: **sintetizar**. Sao 0,3-2s de senoide com envelope. Um `Windows Notify` de 2 notas (E->A, ~150ms) e trivial em Web Audio API ou Audacity. O "motivo" musical de duas notas nao e protegido; o arquivo `.wav` especifico e.

---

## 5. Wallpapers

- Default: **Harmony / `img0`**, 1920x1200, por **Chuck Anderson e Erik Attkisson**, encomendado pela Microsoft (art direction de Ayo Seligman/Landor). Starter usa variante simplificada.
- Temas: Architecture, Characters, Landscapes, Nature, Scenes - imagens licenciadas de Getty, Corbis, SIME/4Corners, Photolibrary e PhotoShelter de fotografos individuais. A Microsoft **nao** e dona do copyright; ela licenciou para distribuir no Windows.
- Logon background: derivado de Harmony.

Politica da Microsoft, texto literal do Personalization Gallery (arquivado em 2016-06-22, lido):

> "These desktop background (wallpaper) images contain the intellectual property of Microsoft and other third parties. They are offered for download solely for your own personal use. Any other use, including the redistribution of the desktop backgrounds, or any other conduct in contravention of the applicable Terms of Use or Microsoft Software License Terms, is prohibited."

Isso e o mais claro que existe: **wallpaper = uso pessoal como fundo de tela, nada mais**. Publicar `img0.jpg` no seu site e redistribuicao proibida, e no caso dos temas ha ainda o fotografo original.

Alternativas:

- `Project_7` (maxik34): recriacoes "from scratch" de Harmony, Starter e logon, **CC BY 4.0** sobre a recriacao. A ressalva do proprio README: o design original e da Microsoft, entao a licenca cobre o trabalho do recriador, nao imuniza contra trademark/derivacao. Melhor que copiar o original, mas nao e risco zero.
- Desenhar a sua propria versao "7-ish" (ceu azul, silhueta, folhas) sem reproduzir Harmony 1:1. E o caminho que nao depende de terceiro.
- Unsplash/Pexels para paisagem generica (licencas permissivas, sem marca).

---

## 6. Packs de terceiros ja extraidos (link, conteudo, licenca declarada)

Todos os itens abaixo foram abertos e conferidos. A coluna **licenca declarada** e o que o host/repo diz - nao o que a lei permite.

| Pack | Link | Conteudo | Licenca declarada | Serve para |
|---|---|---|---|---|
| **Win7 icons (Visnalize)** | `github.com/Visnalize/resources` -> `icons/win7/`; viewer em `win7icons.visnalize.com` | ~centenas de `.ico` por categoria, extraidos de DLL | **nenhuma** (repo sem LICENSE) | pesquisa local; o autor avisa que tudo e da Microsoft |
| **windows-ui-assets** | `github.com/bartekl1/windows-ui-assets` | walls, icones, cursores e sons de XP a 11, organizados por versao | **MIT so para README/estrutura**; texto literal: "All graphical and audio materials extracted from Windows remain subject to Microsoft's original licensing terms" | pesquisa local; melhor documentado de todos |
| **Windows 7 icons (archive.org)** | `archive.org/details/windows-7-icons_202202` | `.ico` soltos (`Autoplay 01.ico`...), ~10k downloads | **nenhuma** (`licenseurl` vazio) | pesquisa local |
| **Windows 7 Cursor Pack (archive.org)** | `archive.org/details/Windows7CursorPack` | `.rar` com o set de cursores | campo `rights: Microsoft` apenas | pesquisa local |
| **Windows 7 System Sounds (archive.org)** | `archive.org/details/Microsoft_Windows-7-System-Sounds` | `.wav`/`.flac`/`.mp3` de todos os schemes | `rights: Microsoft, winsounds.com` | pesquisa local |
| **WinSounds Archive** | `archive.org/details/winsounds` | dump completo do winsounds.com (2020), `.zip` por scheme | `rights: WinSounds` | pesquisa local |
| **Win7 default sounds** | `winsounds.com/windows-7-default-sounds/` | 46 `.wav`, 3,5 MB, `.zip` | nenhuma; site redistribui | pesquisa local |
| **Project_7** | `github.com/maxik34/Project_7` | PSD + export de walls (Harmony, Starter, logon) recriados | **CC BY 4.0** sobre a recriacao | uso permitido com ressalva de marca |
| **Frutiger Aero Icons** | `github.com/skeuoss/frutiger-aero-icons` -> `frutiger-aero.org/icons` | icones de Win7/Vista/MSN/WMP/Wii | **nenhuma** | pesquisa local |
| **DeviantArt** | `deviantart.com/search?q=windows%207%20icons` | packs variados, muitos "free for personal use" | "free for personal use" nao e licenca | pesquisa local |

Padrao que se repete: **"free for personal use" / "public domain" declarado por quem extraiu nao cria direito**. Quem copiou nao pode relicenciar. O unico item da lista com licenca real e o `Project_7` (e so sobre a recriacao) e o `windows-ui-assets` (e so sobre o README).

Uso defensavel: baixar, comparar lado a lado, medir, e **nao** comitar em `public/`.

---

## 7. Bibliotecas CSS

| Projeto | Licenca | Lido? | Observacao |
|---|---|---|---|
| **7.css** (khang-nd) | MIT | sim, `LICENSE` | Copyright (c) 2021 Khang Nguyen Duy. CSS/SCSS 100% reaproveitavel, inclusive comercial. **Mas** `gui/icon/*.png` sao sprites 11x11 da UI do Windows (close, minimize, maximize, restore, help) - obra da Microsoft redistribuida sob MIT, o que o autor nao tem poder de fazer. Para publicar, troque por SVGs proprios. |
| **XP.css** (botoxparty) | MIT | sim | base do 7.css |
| **98.css** (jdan) | MIT | nao | base do XP.css |
| **web-aero** (KasimAhmic) | **AGPL-3.0** | sim | Copyleft forte + secao 13: se rodar como servico de rede, usuarios tem direito ao fonte correspondente. Incompativel com site proprietario. |
| **win7-ui** (Visnalize) | MIT | sim | Componentes Vue 3 sobre 7.css |
| **7-Aero-Stylesheet** (Z2r-YT) | MIT | sim | Tambem embarca `startup.mp3`, `logon.png`, `orb/*.png` - mesmo problema de relicenciamento |

Nota sobre o 7.css: o framework **nao embarca fonte**. Ele so declara `--w7-font: 9pt "Segoe UI", "SegoeUI", "Noto Sans", sans-serif` (lido em `gui/_variables.scss`). Ou seja, a parte tipografica do 7.css ja esta correta do ponto de vista legal.

---

## 8. Legal: aparencia de UI, copyright, trade dress

### 8.1 Estados Unidos

- **Lotus Development Corp. v. Borland Int'l** (1st Cir. 1996): hierarquia de menus e "method of operation" (17 U.S.C. 102(b)), nao copyrightable. A Supreme Court empatou 4-4, entao a decisao do 1st Circuit ficou valendo mas sem valor nacional vinculante.
- **Apple Computer v. Microsoft** (N.D. Cal. 1992; 9th Cir. 1994): a corte **disseccionou** a GUI do Mac em elementos e concluiu que a maioria era licenciada, funcional ou nao original. Sobrou so a teoria de "arrangement", avaliada sob padrao de **virtual identity** - e a Apple perdeu. Frase do Judge Walker, citada por analistas: a disposicao dos elementos "serves a functional purpose in the same way the visual displays and user commands of the dashboard, steering wheel... serve as the user interface of an automobile".
- **Trade dress**: existe teoria (Chicago U. L. Rev. sobre trade dress em UI), mas exige secondary meaning e nao protege functional design. Para uma UI de 2009, o custo de provar isso e proibitivo para qualquer autor.
- Analise de escritorio: WilmerHale, "Protecting a Company's Graphical User Interface" (2002) e o paper da Fenwick sobre look & feel - ambos descrevem o mesmo padrao: elementos isolados sao o que se protege, o "todo" nao.

Resumo pratico: **nenhuma corte americana deu a alguem o monopolio do "estilo Windows"**. Deram protecao a assets especificos.

### 8.2 Uniao Europeia

- **CJEU C-393/09 (BSA v. Ministerio da Cultura, 2010)**: a GUI **nao** e forma de expressao do programa (Software Directive), mas **pode** ser protegida como obra sob a Info Society Directive se for "author's own intellectual creation".
- **CJEU C-406/10 (SAS v. World Programming, 2012)**: funcionalidade, linguagem e formato de arquivo nao sao protegidos; a GUI pode, se original. O AG Bot: onde a expressao e ditada pela funcao tecnica, nao ha originalidade.
- **SAS v. WPL [2013] EWHC 69 (Ch)**: a corte inglesa aceitou que **telas individuais** podem ser obras artisticas - ou seja, um screenshot especifico e uma obra; o "estilo" nao.
- **Designs**: a aparencia de um produto pode ser protegida por desenho industrial registrado ou nao registrado (Garrigues, 2021). Desenho comunitario nao registrado dura 3 anos; registrado, ate 25. Uma UI de 2009 provavelmente ja expirou, mas isso e analise, nao certesa.

### 8.3 Brasil

`UNVERIFIED`. Nao ha precedente consolidado especifico sobre "look and feel" de UI. Lei 9.610/98 protege a obra; Lei 9.609/98 protege o programa. A leitura mais comum (e a que espelha EU/US) e: codigo e assets sim, layout funcional nao. Consulte advogado antes de monetizar.

### 8.4 Marca: o risco real

Diretrizes de marca da Microsoft (pagina de 2026, lida):

> "Microsoft's brand assets - including the Microsoft Trademarks..., logos, icons, designs, **trade dress, fonts, names of Microsoft software, products, services, sounds**, emojis... ('Brand Assets') - are proprietary assets owned exclusively by Microsoft."

Proibicoes explicitas:

- "Don't use Microsoft's Brand Assets in the name of your business, product, service, app, **domain name**, social media account..."
- "Don't use Microsoft's **logos, icons, or designs**, in any manner."
- "Don't imply an affiliation, endorsement, sponsorship, or approval."
- Em listagens de app: "Image/screenshots: <No Microsoft Content Featured>".

Traducao para o projeto:

| Uso | Veredito |
|---|---|
| "Um clone da interface do Windows 7" no corpo do texto | ok (nominativo, descritivo) |
| "Windows 7" / "Win7" no **dominio** ou nome do produto | nao |
| Logo/bandeira do Windows como favicon ou icone do app | nao |
| Icone de pasta/lixeira do Win7 como icone do site | nao (copyright + marca) |
| Screenshot do Win7 na home como "antes/depois" | risco; exige permissao |
| Screenshot no seu disco para comparar pixel | ok (pesquisa) |

Nome seguro: algo seu + "7" estilizado, ou "Aero-style", "2009 desktop", "Frutiger Aero". Nao registre marca parecida.

---

## 9. Aviso curto: o que nao vai para o site publico

**Nunca redistribua** (arquivo da Microsoft ou extraido dela):

- `segoeui.ttf`, `segoeuib.ttf` e qualquer `.woff/.woff2` gerado deles.
- `imageres.dll`, `shell32.dll`, `moricons.dll`, `pifmgr.dll`, `ddores.dll` e qualquer `.ico`/`.png` extraido deles.
- `aero_*.cur` / `aero_*.ani`.
- `Windows *.wav` de `C:\Windows\Media`.
- `img0.jpg` (Harmony) e qualquer wallpaper dos temas.
- `explorer.exe` bitmaps (Start orb), `authui.dll`, `oobefldr.dll`.
- Sprites da Microsoft que vieram junto de bibliotecas de terceiros (`7.css gui/icon/*`, `7-Aero-Stylesheet` orb/logon).

**Seguro para publicar**:

- **Selawik** (OFL 1.1), renomeado se convertido para WOFF2, com o `OFL.txt` junto.
- Noto Sans, Open Sans, Inter, Carlito (todas OFL).
- Icones **Tango** (dominio publico), Papirus (GPL-3), Lucide (ISC), Adwaita (LGPL-3) - respeitando a licenca de cada um (GPL/LGPL exigem dar o fonte da biblioteca, nao do site inteiro).
- Icones e walls desenhados por voce.
- Sons sintetizados por voce, ou CC0 do freesound.
- Cursores **Bibata** (GPL-3) ou **Adwaita** (LGPL-3/CC-BY-SA-3), ou os seus.
- CSS do **7.css** (MIT) e **win7-ui** (MIT), com os sprites substituidos.
- Recriacoes do **Project_7** (CC BY 4.0, com atribuicao e ciencia do risco de marca).

Regra de bolso: se o arquivo veio de dentro de um binario da Microsoft, ele nao vai para o repo publico. Se foi desenhado, gerado ou tem licenca propria, vai.

---

## 10. Ground truth visual licenciado

| Fonte | O que e | Licenca de uso |
|---|---|---|
| **Windows UX Interaction Guidelines PDF** (2010, 876 pp.) | a especificacao oficial: medidas, cores, estados, comportamento de controles | "© 2010, Microsoft Corporation. All rights reserved." - **sem grant**. Referencia de leitura, nao redistribute. Copias publicas: `aresluna.org/ui-style-guides/...`, `ics.uci.edu/~kobsa/courses/ICS104/course-notes/UXGuide.pdf` |
| **Wayback de `windows.microsoft.com/windows7`** | screenshots oficiais de marketing | copyright MS; uso como referencia |
| **`learn.microsoft.com/windows/apps/design/...`** | docs de design atuais, com heranca conceitual | docs sob CC BY 4.0 (padrao Learn) - verificar por pagina |
| **Captura do sistema real** | screenshot 1:1 do estado nativo | o melhor ground truth; use interno |
| **`docs/knowledge/windows-7-uxguide/`** (neste repo) | ja temos os capitulos convertidos | conferir a origem dos arquivos antes de publicar |

O UX Guide e o documento mais valioso do lote: ele da as medidas reais (altura de botao, padding, gradiente) em vez de voce medir pixel de screenshot. Ele mesmo diz, com humor, "use standard Windows icons... whenever possible (and legal!)" - a Microsoft sabia que a parte legal era o problema.

---

## Risco legal real vs pesquisa local

### Pode fazer sem drama

- Ler o UX Guide e medir as telas.
- Extrair icones/sons/cursores com `7z`/`wrestool` para uma pasta local e comparar.
- Recriar em CSS/SVG o desenho das janelas, botoes, taskbar, Start menu.
- Usar Selawik, Tango, Papirus, Bibata, Lucide.
- Usar 7.css (MIT), XP.css, 98.css, win7-ui.
- Dizer "recriacao da interface do Windows 7" em texto.
- Sintetizar seus proprios sons e desenhar seus proprios icones.

### Nao pode (ou e risco alto)

- Publicar qualquer item da lista "Nunca redistribua" (secao 9).
- Usar o CDN de Segoe UI da Microsoft.
- Colocar "Windows 7" ou logo no nome/dominio/favicon.
- Comitar `gui/icon/*.png` do 7.css como se fosse MIT.
- Usar web-aero (AGPL) em site fechado.
- Vender tema, pack ou app com assets da Microsoft.
- Rodar "Windows 7" na UI como se fosse produto Microsoft.

### Zona cinza

- Sprites de icone do 7.css: o autor publicou sob MIT, mas a licenca nao cobre a obra. Risco de takedown, nao de processo.
- Recriacoes (Project_7 CC BY 4.0): a camada de copyright do recriador e valida, a de marca/derivacao nao.
- Screenshot do Win7 na home: uso nominativo/descritivo pode se sustentar, mas as diretrizes dizem que screenshot com conteudo MS nao e aprovado.
- `wrestool` em DLL 64-bit: funciona na pratica, mas a doc oficial so promete 32-bit.

---

## O que e incerto (`UNVERIFIED`)

1. **Texto da licenca do IconsExtract / ResourcesExtract**: o site so diz "freeware". O texto real vem no `readme.txt` do zip. Nao abri.
2. **Tamanho em pixels dos cursores Aero** (`_l` 48? `_xl` 64?). Forum sugere 32 base, mas nao medi os arquivos. Resolvivel com `icotool -l`.
3. **`wrestool` em PE32+**: relato consistente de que funciona, doc oficial fala em 32-bit. Fallback sempre disponivel: copias `SysWOW64`.
4. **Politica de screenshots** (`microsoft.com/permissions`): a pagina retornou 403 e depois nao resolveu DNS nas tentativas. As diretrizes de marca dizem "screenshot: no Microsoft content" para app listing; o resto e inferencia.
5. **Se a Microsoft registrou design do Aero** em alguma jurisdicao. Nao achei registro. Se existir, expira no maximo em 2034 (25 anos) - e desenho nao registrado dura 3.
6. **Brasil**: nao ha jurisprudencia especifica que eu tenha lido. Tudo em 8.3 e inferencia por analogia.
7. **Se Selawik cobre todos os glifos pt-BR** que o site usa (Ç, ã, õ, €). A doc lista Latin 1 + Latin 2 + Turkish + Baltic, o que cobre pt-BR, mas vale testar renderizando a pagina inteira.
8. **Licenca exata do `Project_7`** sobre os arquivos PSD individuais vs o pacote. O README fala CC BY 4.0; nao ha LICENSE file separado.
9. **`@font-face { src: local("Segoe UI") }`**: nao ha clausula da Microsoft sobre esse caso especifico. A analogia com o stack e razoavel, mas nao e texto.

---

## Fontes

**Licencas e textos primarios (lidos)**

1. Microsoft, *Font redistribution FAQ* - https://learn.microsoft.com/en-us/typography/fonts/font-faq (secao Web: proibe self-host e WOFF)
2. Microsoft, *Segoe UI font family* - https://learn.microsoft.com/en-us/typography/font-list/segoe-ui ("Exclusively included with Microsoft products")
3. Microsoft, *Licenca do Segoe UI / Fabric CDN* - https://appsforoffice.microsoft.com/fabric/Segoe_UI_and_Fabric_CDN_License.txt
4. `microsoft/Selawik` LICENSE.txt - https://raw.githubusercontent.com/microsoft/Selawik/master/LICENSE.txt (OFL 1.1, definicao de Modified Version "by changing formats", Reserved Font Name)
5. `microsoft/Selawik` README - https://github.com/microsoft/Selawik (falta kerning)
6. Microsoft, *Typography in Windows* - https://learn.microsoft.com/en-us/windows/apps/design/signature-experiences/typography (Selawik "metrically compatible")
7. Microsoft, *Windows 7 Professional - Software License Terms* (PDF) - https://www.microsoft.com/content/dam/microsoft/usetm/documents/windows-7/professional/retail-packaged/Windows%207_Professional_English.pdf (secao 8: escopo, engenharia reversa, "publish the software for others to copy")
8. Microsoft, *Trademark and Brand Guidelines* - https://www.microsoft.com/en-us/legal/intellectualproperty/trademarks
9. `khang-nd/7.css` LICENSE + `gui/_variables.scss` + `gui/icon/` - https://github.com/khang-nd/7.css
10. `KasimAhmic/web-aero` LICENSE - https://github.com/KasimAhmic/web-aero (AGPL-3.0)
11. `Visnalize/win7-ui` LICENSE - https://github.com/Visnalize/win7-ui (MIT)
12. `ful1e5/Bibata_Cursor` LICENSE - https://github.com/ful1e5/Bibata_Cursor (GPL-3.0)
13. `PapirusDevelopmentTeam/papirus-icon-theme` LICENSE (GPL-3.0), `lucide-icons/lucide` (ISC), `GNOME/adwaita-icon-theme` COPYING (LGPL-3/CC-BY-SA-3), `Distrotech/tango-icon-theme` COPYING (public domain)
14. `Z2r-YT/7-Aero-Stylesheet` LICENSE - https://github.com/Z2r-YT/7-Aero-Stylesheet (MIT + assets)

**Politica e referencia**

15. Microsoft, *Desktop backgrounds* (Personalization Gallery, arquivado 2016-06-22) - http://web.archive.org/web/20160622155245/http://windows.microsoft.com/en-us/windows/wallpaper ("solely for your own personal use")
16. Microsoft, *Your PC is alive...with the sound of Windows* - https://blogs.windows.com/windowsexperience/2011/01/10/your-pc-is-alivewith-the-sound-of-windows/ (14 schemes, equipe)
17. VGMdb, *Windows 7 Ultimate* creditos - https://vgmdb.net/release/23711 (Fripp, Drescher, Ball)
18. Microsoft, *Windows UX Interaction Guidelines* (2010) - https://aresluna.org/ui-style-guides/Windows/User%20Experience%20Interaction%20Guidelines%20for%20Windows%207%20and%20Windows%20Vista%20(2010).pdf
19. Windows Wallpaper Wiki, *Harmony* - https://windowswallpaper.miraheze.org/wiki/Harmony (Chuck Anderson, Erik Attkisson)

**Extracao e assets**

20. NirSoft, *IconsExtract* - https://www.nirsoft.net/utils/iconsext.html
21. Angus Johnson, *Resource Hacker* - https://www.angusj.com/resourcehacker/ ("freeware")
22. icoutils, *wrestool(1)* man page - https://manpages.debian.org/bookworm/icoutils/wrestool.1.en.html (flags, tipos de recurso)
23. icoutils, *icotool(1)* man page - https://manpages.debian.org/bookworm/icoutils/icotool.1.en.html
24. icoutils, home oficial - https://www.nongnu.org/icoutils/ ("extract both icons and cursors from 32-bit (PE) and 16-bit (NE) executables"; GPL-3+)
25. Unix Stack Exchange, *Extract icons from Windows executable* - https://unix.stackexchange.com/questions/510338/extract-icons-from-windows-executable (`wrestool -x -t14`, `7z x .rsrc/ICON`, suporte a PE32+)
26. Visnalize, *How to get Windows resources* - https://visnalize.com/blog/windows-resources (mapa de DLLs + aviso de copyright)
27. `bartekl1/windows-ui-assets` - https://github.com/bartekl1/windows-ui-assets (aviso legal correto)
28. `maxik34/Project_7` - https://github.com/maxik34/Project_7 (recriacoes CC BY 4.0)
29. Internet Archive, *Windows 7 icons* - https://archive.org/details/windows-7-icons_202202
30. Internet Archive, *Windows 7 Cursor Pack* - https://archive.org/details/Windows7CursorPack
31. Internet Archive, *Microsoft: Windows 7 System sounds* - https://archive.org/details/Microsoft_Windows-7-System-Sounds
32. Internet Archive, *WinSounds.com Archive* - https://archive.org/details/winsounds
33. WinSounds, *Windows 7 default sounds* - https://winsounds.com/windows-7-default-sounds/ (46 arquivos)
34. Seven Forums, *Mouse Pointers - Change* - https://www.sevenforums.com/threads/mouse-pointers-change.2402/ (nomes dos esquemas e arquivos)

**Juridico**

35. WilmerHale, *Protecting a Company's Graphical User Interface* (2002) - https://www.wilmerhale.com/en/insights/publications/protecting-a-companys-graphical-user-interface-may-6-2002
36. Fenwick, *A Comprehensive Current Analysis of Software Look & Feel Protection* (PDF) - https://assets.fenwick.com/legacy/FenwickDocuments/Look_-_Feel.pdf
37. U. Chicago L. Rev., *Trade Dress Protection for Computer User Interface "Look and Feel"* - https://chicagounbound.uchicago.edu/cgi/viewcontent.cgi?article=4841&context=uclrev
38. Kluwer Copyright Blog, *Decrypting the code: CJEU SAS vs. World Programming* - https://legalblogs.wolterskluwer.com/copyright-blog/decrypting-the-code-cjeu-sas-vs-world-programming/
39. *SAS Institute v World Programming* [2013] EWCA Civ 1482 - https://mansfield.bailii.org/ew/cases/EWCA/Civ/2013/1482.html
40. Garrigues, *Software functionalities cannot be protected* (2021) - https://blogip.garrigues.com/en/intellectual-property/make-no-mistake-about-it-software-functionalities-cannot-be-protected (GUI como desenho industrial)
