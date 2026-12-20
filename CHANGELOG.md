# Changelog

Todas as mudanças notáveis deste projeto são registradas aqui.

O formato segue [Keep a Changelog 0.3.0](https://keepachangelog.com/pt-BR/0.3.0/)
e o versionamento segue [SemVer](https://semver.org/lang/pt-BR/).

## [A publicar]

Sumário: menu circular no topo (orb) em vidro Win7, scrollbar do guestbook
corrigida, wallpapers dinâmicos, jogos ocultos atrás de flag, e2e local rápido
com stubs de API.

### Adicionado

- Menu orb no topo direito: botão circular que vira X e abre um quarto de
  círculo com Instagram, GitHub, Guestbook, Jogos (gated), Personalizar e Sobre.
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

```diff
+ parity/tokens.json
+ parity/fixtures/controls.html
+ parity/playwright.config.mjs
+ parity/spec/controls.spec.mjs
+ docs/knowledge/win7-parity-research/00-report.md … 07-implementation-plan.md
+ CHANGELOG.md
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
```

### Consertado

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
