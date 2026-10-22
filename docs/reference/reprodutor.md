# Reprodutor (referência)

Programa do Windows Media Player guardado para reaproveitar depois. Está fora da grade de Programas de propósito: o código continua no projeto, mas ninguém abre a janela pelo site.

## Onde está

- `public/index.html` - `<dialog id="wmp-dialog" class="window active">`, com barras, corpo e rodapé.
- `public/styles.scss` - `#wmp-dialog`, `.w7-body-player` e o bloco `.wmp-*` (arte, textos, `wmp-footer`, `wmp-pill`, `wmp-btn`, volume).
- `public/assets/app.js` - bloco do WMP: `setWmpPlaying`, `resetWmpAudio`, `renderWmpTrack`, `loadWmpTrack`, `toggleWmp`, `cpanelActions.wmp`.
- `src/api/now-playing.js` - JSON em `/api/now-playing` e o fragmento HTML do card.

## O que faz

- Lê a faixa atual do Last.fm e mostra capa 88x88, título, artista e álbum.
- Toca prévia de 30s da Deezer; quando a prévia acaba, continua no YouTube pelo `videoId`.
- Play/pausa, parar, aleatório, repetir, mudo e volume.
- Barra de progresso clicável e busca periódica da faixa.
- Layout de referência para o card "Tocando agora": arte alinhada ao topo do texto, título 14px/600, artista 12px, álbum 11px mais claro, rodapé com progresso full width e pill de controles.

## Como reativar

1. Voltar com o botão na grade de Programas:

```html
<button class="desktop-app" commandfor="wmp-dialog" command="show-modal">
    <img src="/assets/images/apps/player.d45d301d.webp" alt="" width="48" height="48" draggable="false">
    <span>Reprodutor</span>
</button>
```

2. Ou abrir por código: `loadWmpTrack()` e `document.getElementById("wmp-dialog").showModal()`.

## Cuidados

- O ícone `player.d45d301d.webp` veio da pasta de ícones do Windows 7.
- O áudio começa mudo por causa do autoplay dos navegadores.
- O card "Tocando agora" tem implementação própria em `player.js`; não depende desta janela.
