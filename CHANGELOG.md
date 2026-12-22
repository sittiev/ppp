# Changelog

Todas as mudanças notáveis deste projeto são registradas aqui.

O formato segue [Keep a Changelog 0.3.0](https://keepachangelog.com/pt-BR/0.3.0/)
e o versionamento segue [SemVer](https://semver.org/lang/pt-BR/).

## [A publicar]

Sumário: menu circular no topo (orb) em vidro Win7, scrollbar do guestbook
corrigida, plano de fundo fixo do Windows 7, jogos e personalização ocultos
atrás de flags, e2e local rápido com stubs de API.

### Adicionado

- Tela de logon (estilo Windows 7, medidas extraídas do win7simu): tile de
  `144x144` com moldura metálica em CSS (avatar `98x98`, raio 3px, borda
  `1px #3f3f3f`), brilho em `::after` (`radial-gradient` no topo + diagonal a
  135deg), nome e botão de vidro. Pane com `gap: 12px` e `translateY(-36px)`,
  marca no rodapé a `18px` com `text-shadow: 1px 3px 3px rgba(0,0,0,.53)`.
  O botão é `Entrar`, no lugar do `Guest` 22.5px e do `Mudar utilizador` do
  original, sem `outline` pontilhado no hover e no clique (o teclado ganha glow
  ciano no `:focus-visible`). O nome do usuário saiu do centro e a marca ficou
  `Windows® 7 Christmas Edition`. O gorro de Natal em SVG fica sobre a moldura
  do avatar: `santa-hat.png` (298x192, PNG transparente da Vecteezy, recortado
  no bbox) com `72px` de largura, `bottom: 92px`, `left: calc(25px + 93px / 2)`
  e `rotate(-6deg)`; mede `76x54`, fica na cabeça do avatar dentro da moldura e
  centrado na foto (`cx 720` contra `722` do avatar), com a base a `51px` do topo
  do frame. Clicar nele entra, como no tile.
- Entrar abre o profile card direto (`window.showMainWindow`), sem passar pelo
  desktop vazio. Minimizar ou fechar a janela devolve a tela de logon
  (`window.showLogonScreen`) em vez de mostrar o dock, que saiu do markup — o CSS
  de `.aero-dock` fica só como legado para o fixture do parity harness. No canto inferior direito, o botão de desligar é o sprite
  do win7simu (`shutdown.webp` 58x28 em `background-size: cover`), em `66x32` a
  `right: 24px` / `bottom: 18px`, decorativo (`pointer-events: none`). `Enter`, clique no tile
  ou no botão entram; o logon aparece em toda carga e em todo F5 (o estado vive
  só em memória, sem `sessionStorage`). Dock, orb e a camada de blur só aparecem
  depois de entrar; o danmaku do guestbook aparece já no logon (`z-index: 7400`
  acima da tela de entrada) e continua sumindo quando o card abre.
- Centro do logon usa a mesma moldura do card (`assets/images/frame.webp`
  139x139 em overlay) e o avatar em `93x93` deslocado `25/19`, igual ao
  `avatar-frame` do perfil. Sem hover: o tile não muda `filter`, `background`
  nem `box-shadow` no mouse (só anel pontilhado no teclado); `::before`/`::after`
  do 7.css desligados no tile e no botão, senão o gradiente de hover deles pintava
  um quadrado claro atrás da moldura. A bandeira da marca é o asset do
  win7simu (`windows-7-flag.webp` 256px), no lugar do SVG. O anel de energia do
  canto direito não entrou.
- Menu orb no topo direito: botão circular que vira X e abre um quarto de
  círculo com Instagram, GitHub, Guestbook, Jogos (gated), Personalizar (gated)
  e Sobre.
  Esc, clique fora e clique em item fecham; foco volta ao botão. Stagger nos
  itens, `prefers-reduced-motion` respeitado.
- `e2e/` com Playwright (`pnpm e2e`): config sobe dois servidores (jogos on/off),
  `helpers.mjs` stuba `/api/*` e bloqueia CDNs lentos, `fullyParallel`, timeout
  curto e trace só em falha. Specs de orb-menu e scrollbar.
- `GET /api/wallpapers`: lista os arquivos de `public/assets/images/wallpapers/` em
  ordem numérica. A grade de Personalização passou a ser montada dessa resposta, no
  lugar de um array fixo no cliente. Se a pasta estiver vazia, a seção "Plano de
  fundo" e a opção "Acompanhar o plano de fundo" não aparecem, e um wallpaper salvo
  que não existe mais volta para "Sem plano de fundo".
- `parity/tokens.json`, `parity/fixtures/controls.html`, `parity/spec/controls.spec.mjs`
  e script `pnpm parity`: asserções de caixa, raio, checkbox e hard stop do botão,
  lidas dos tokens em vez de literais.
- `docs/knowledge/win7-parity-research/`: 6 dossiês (formato `.msstyles`, clones web,
  Aero glass, harness, assets/licenças, métricas) e o plano `07`.
- `CHANGELOG.md`.

- Webring de userbars arquivada (WIP, fora do ar): markup em
  `archive/webring/webring.html`, CSS em `archive/webring/webring.scss` e spec em
  `e2e/archive/webring.spec.mjs`; as 22 imagens (13 userbars `350x19`, 8 banners
  do magneticdogz e o botão 88x31 do McAfee 1996) ficam em
  `public/assets/images/userbars/`. Saíram do `index.html` e do `styles.scss`,
  então não aparece nem no logon nem com o card aberto.

- Página `/jogos` branca e centralizada (`max-width: 720px`, `min-width:
  min(320px, 100%)`): tabela com os 11 jogos portados e, embaixo, um grid
  responsivo de 1 a 4 colunas (`repeat(auto-fill, minmax(150px, 1fr))`) com
  os **280** jogos de flash do flash-games.io — cards de 24 em 24 via
  `IntersectionObserver` (`assets/jogos.js`), thumbnail quadrada e clique
  abrindo o player num `<dialog>` com iframe `flash-games.io/<slug>.embed`
  (limpa o `src` ao fechar). Controles de filtro: busca por nome, ordenação
  A–Z/Z–A, filtro "clássicos" (40) e índice de letras A–Z. Lista de acervos
  (Flashpoint, Ruffle, Web Design Museum, Armor Games, Numuki, Wayback) e botão
  **Voltar** no lugar do link "cartão"; webring removida desta página. No orb,
  item "Jogos 90s" (`<a target="_blank">` para `/jogos`), dentro do mesmo gate
  `GAMES_ENABLED` do atalho de Jogos. A página e o item ficam atrás de
  `RETRO_ENABLED` (padrão off: `/jogos` responde 404 e o item não sai no HTML).

```diff
+ parity/tokens.json
+ parity/fixtures/controls.html
+ parity/playwright.config.mjs
+ parity/spec/controls.spec.mjs
+ docs/knowledge/win7-parity-research/00-report.md … 07-implementation-plan.md
+ public/assets/images/userbars/       : 13 userbars + 8 banners magneticdogz + botão McAfee 88x31
+ public/jogos.html                   : página branca com portados + grid de flash + filtros
+ public/assets/jogos.css             : página branca, grid 1-4 colunas, controles e dialog do player
+ public/assets/jogos.js              : lista infinita, busca, A–Z, filtros e player em dialog
+ e2e/spec/retro.spec.mjs             : 7 testes da página e do item no orb
~ src/server.js                       : + rota GET /jogos
~ public/index.html                   : + item "Jogos 90s" no orb (target=_blank)
+ archive/webring/{webring.html,webring.css} + e2e/archive/webring.spec.mjs : webring arquivada
+ CHANGELOG.md
+ e2e/spec/logon.spec.mjs     : logon padrão, Entrar, Enter, tile e reload
+ public/assets/logon.js      : entrada, sessionStorage e fade de saída
~ public/index.html           : + #logon-screen (tile, nome, Entrar, marca) e script de estado no head
~ public/assets/avatar.js     : avatar do card espelhado em #logon-avatar
~ public/assets/avatar.js     : + MutationObserver em #conteudo mostra o tooltip ao abrir o card
~ public/styles.scss          : bloco do logon (frame 139 + avatar 93, gap 12, -36, vidro do botão)
~ public/index.html           : centro do logon reusa frame.webp e o avatar do card, sem hover
+ public/assets/images/logon/windows-7-flag.webp : bandeira da marca (win7simu, 256x256)
+ public/assets/images/logon/santa-hat.png       : gorro na cabeça do avatar (298x192, PNG transparente)
+ public/assets/images/logon/shutdown.webp       : sprite do botão de desligar (win7simu, 58x28)
~ parity/fixtures/dock.html   : html.is-logged-in para o dock existir no fixture
```

### Modificado

- Botão "Jogar" do box de jogo: `132x42`, texto branco 15px/600 sobre verde escuro
  (`#2b7410`), brilho externo, estados hover/active/focus próprios. Ícone agora é
  glifo SVG de triângulo arredondado (`15x17`), no lugar do triângulo em `clip-path`.
  Camadas `::before`/`::after` do 7.css neutralizadas só nesse botão.
- Dock inferior (janela minimizada/fechada): cápsula virou vidro escuro com item
  `97x36`, label branco 13px/600 e ícone 26px. Antes era branco sobre branco.
  Ícone trocado de `preferences-system-windows.png` para `system-users.png`.
- Playwright usa o Chrome instalado (`channel: "chrome"`). O cache de browsers do
  Playwright desapareceu duas vezes nesta máquina e derrubava a suíte.
- `7.css` fixado em `0.21.1`.
- Atalho "Jogos" e o `<dialog id="games-dialog">` agora só saem do servidor com
  `GAMES_ENABLED=true`. Padrão é oculto, então visitante não vê o atalho nem o
  markup dos jogos. Desenvolvedor libera no `.env` local.
- Música ambiente ao abrir a página e o botão de volume do canto inferior direito
  removidos. Fica só o preview de 30s da faixa tocando, que já depende de gesto
  do usuário. Texto "não está ouvindo nada" ganhou reticências animadas, e a
  seção Atalhos ganhou 12px de respiro acima.
- Tooltip de visitantes do avatar some sozinho com fade de 0.5s depois de 5s e
  volta ao passar o mouse na moldura.
- Menu de contexto do botão direito passou a usar `--w7-font` (12px), a mesma
  escala de título e corpo das janelas. Antes herdava 16px do body e ficava com
  item de 31px de altura; agora tem 26px e a largura de 150px do 7.css.
- Plano de fundo fixo no wallpaper do Windows 7 (`wallpaper-1.jpg`). As outras
  seis imagens e o seletor de plano de fundo saíram: `localStorage` antigo com
  outro nome é ignorado e a página sempre aplica o mesmo fundo.
- Atalho "Personalizar" do orb e do menu de contexto, mais o
  `<dialog id="theme-dialog">`, só saem do servidor com `CUSTOMIZE_ENABLED=true`.
  Padrão é oculto, então o visitante vê só o fundo do Windows 7. O diálogo ficou
  com a opção de cor das janelas (avatar ou plano de fundo).
- `GET /api/wallpapers` removido: sem seletor, nenhum cliente consumia.

```diff
~ public/styles.scss        : .isp-actions .isp-btn + .isp-btn-icon reescritos
~ public/styles.scss        : .aero-dock e .dock-item em vidro escuro
~ public/styles.scss        : - volume-control/-slider/-track/-fill/-thumb/-mute-toggle
~ public/styles.scss        : + .np-dots (reticências animadas), .apps-box margin-top, .visitors.is-hidden
~ public/styles.css         : regenerado (build)
~ parity/playwright.config.mjs : + channel: "chrome"
~ public/index.html         : 7.css@0.21.1/dist/7.css
~ public/index.html         : - audio ambiente, - bloco #volume-control, marcadores <!-- games:start|end -->
~ public/assets/player.js   : - startAmbient, - toggleSound/setVolume/initGlobalMute, + isEmptyResponse
~ public/assets/avatar.js   : + fade do tooltip de visitantes
~ src/config.js             : + gamesEnabled
~ src/server.js             : sendHtml remove o bloco de Jogos quando desligado, + /api/wallpapers
~ src/api/now-playing.js    : estado vazio com .np-dots
~ public/assets/theme.js    : - array WALLPAPERS, + loadWallpapers()/hideWallpaperSection()
~ public/styles.scss        : + #desktop-menu font: var(--w7-font), + .theme-section[hidden]
~ .env.example, AGENTS.md   : + GAMES_ENABLED
~ package.json              : + script parity, + @playwright/test, lint inclui parity/
~ public/assets/theme.js    : - fetchWallpapers/loadWallpapers/renderWallpapers/hideWallpaperSection/setWallpaper, + WALLPAPER fixo
~ public/index.html         : marcadores <!-- customize:start|end --> no orb, no menu de contexto e no #theme-dialog; - fieldset Plano de fundo
~ src/server.js             : sendHtml com sectionGates (games, customize), - /api/wallpapers
~ src/config.js             : + customizeEnabled
~ public/styles.scss        : - .theme-wallpaper-grid/-item/-none/-none-mark
~ public/assets/images/wallpapers/ : - 2|6|7|10|11|13.jpg (fica só wallpaper-1.jpg)
~ .env.example              : + CUSTOMIZE_ENABLED
~ e2e/playwright.config.mjs : CUSTOMIZE_ENABLED on/off nos dois servidores
+ e2e/spec/orb-menu.spec.mjs  : Personalizar respeita CUSTOMIZE_ENABLED
+ e2e/spec/wallpaper.spec.mjs : fundo padrão, localStorage antigo, diálogo sem seletor
```

### Removido

- Variantes 3D das luzes do titlebar (`baubles3d`, `snowflakes3d`, `stars3d`):
  lustres, flocos e estrelas com `perspective: 380px`, `translateZ` e rotação
  saíram, junto com `render3dLights()`, o CSS `.nb-lights-3d`/`.nb-3d-frame`/
  `.nb-orn*`, os keyframes `nb-orn-swing`/`nb-orn-spin` e os 7 PNGs em
  `titlebar-lights/3d/`. Ficam as 6 variantes 2D e a troca por F5.

```diff
~ public/assets/neocities/seasonal.js : - LIGHTS_3D, - LIGHTS_3D_BASE, - BAUBLE_COLORS, - render3dLights()
~ public/styles.scss                  : - .nb-lights-3d/.nb-3d-frame/.nb-orn*, - @keyframes nb-orn-*
~ public/assets/images/neocities/titlebar-lights/3d/ : - ornament-{red,gold,blue,green,pearl}, snowflake, star
~ e2e/spec/neocities.spec.mjs        : - teste da variante 3D
```

### Consertado
- `runSqlFile` memoiza cada DDL por processo (antes rodava `CREATE TABLE IF NOT
  EXISTS` a cada request); `upsertPlaybackStart` só escreve quando a faixa muda;
  htmx de visitantes a cada 30s (era 10s) e now-playing a cada 15s (era 5s) —
  corte de tráfego pro Neon depois de estourar o egress de 5 GB do plano Free
  (6,3 GB). O egress é por projeto; a org é Vercel-managed e não deixa criar
  projeto via API.
- Banco novo em org Neon pessoal (`Rafael Personal`) com o schema completo de
  `src/db/` aplicado; o projeto antigo segue em 402 (reset em 01/01/2027) até o
  backfill dos dados. Com o banco novo, `/api/visitors` volta a renderizar
  `X vendo agora · N visitas · última há Y` e o guestbook/danmaku voltam a
  aceitar mensagens (histórico antigo fica para o backfill). Na Vercel,
  `PROFILE_DATABASE_URL` tem prioridade sobre `DATABASE_URL` (`src/config.js`)
  porque o runtime de produção continuava recebendo a URI antiga mesmo após
  editar a variável e fazer deploy novo.

- Tooltip de visitantes entra com fade-in depois do profile carregar: o logon
  some em `0.5s`, o card entra com `winSkewIn` de `0.45s` e o `MutationObserver`
  mantém `is-hidden` por `550ms` antes de soltar a classe; a transição de
  opacidade de `0.5s` faz o fade-in. Coberto por teste e2e que verifica
  `opacity` 0 na abertura do card e 1 depois da transição.

- Tooltip de visitantes aparece mesmo com a API fora: `/api/visitors` passou a
  responder `200` com `<span class="v-stat v-offline">visitas indisponíveis</span>`
  quando o request é htmx e o banco falha (antes 500 → nenhum swap → `#visitors`
  sem `.v-stat` → `display: none` por CSS). Com o banco de volta, o próximo poll
  (30s) troca pelos números reais. Teste novo cobre o fallback.

- Tooltip de visitantes volta a aparecer ao abrir o card (o `MutationObserver`
  em `#conteudo[hidden]` reexibe e rearma o fade de 5s) e o hover no
  `.avatar-wrap` cancela a saída enquanto o mouse está em cima. O `e2e/helpers`
  agora responde HTML (`.v-stat`) para o htmx, então dá para testar o tooltip.


- Scrollbar do guestbook não parece mais pressionada em repouso: `button::after` do
  7.css vazava `inset box-shadow` e `border-radius` para `.vsb-btn::after`, que fica
  com `opacity: 1` para mostrar a seta. O hover/active também usava
  `linear-gradient(to right, var(--w7-el-grad-h))`, gradiente aninhado inválido;
  agora aplica `var(--w7-el-grad-h)` / `var(--w7-el-grad-a)` direto.
- Contraste do CTA sobre fundo claro do box: verde com texto branco em faixa de
  contraste de 5.8:1 a 8.8:1 (medido por luminância WCAG nos stops do gradiente).
- Contraste e alvo de clique do dock: 5.4:1 no pior pixel (topo da cápsula sobre
  página branca), 9.5:1 no corpo, 13.6:1 sobre wallpaper escuro; alvo subiu de
  `86x32` para `97x36`.
- Danmaku não aparece mais com o card "Rafael" aberto: emissão bloqueada e overlay
  com `is-muted` (fade 0.25s) sincronizado por `MutationObserver` no `hidden` do card.

```diff
~ public/assets/guestbook.js : + isCardOpen(), syncDanmakuVisibility(), guarda em emitToDanmaku()
~ public/styles.scss         : .gb-danmaku-overlay + transição e .is-muted
```
