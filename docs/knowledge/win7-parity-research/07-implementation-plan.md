# Windows 7 UI parity - plano de implementação

> **Para quem executa:** use `subagent-driven-development` ou `executing-plans`
> tarefa por tarefa. Passos têm checkbox (`- [ ]`).

**Objetivo:** dar a este site uma camada de paridade verificável com a UI do Windows
7 (Aero): tokens com fonte citada, oráculo de navegador sem Windows, ledger de
cobertura, e correção dos desvios herdados do 7.css.

**Arquitetura:** `parity/tokens.json` é a única fonte de números (cada valor carrega
`source`, `confidence` e `status`). As asserções leem os tokens, não literais, para
que corrigir um número seja editar um JSON. O CSS consome os tokens como override de
`:root` sobre o 7.css. `parity/ledger.json` registra componente, parte, estado,
oráculo, asserção e status; `parity/coverage.mjs` calcula cobertura e lista
`unverifiable` com motivo. Nada disso precisa de Windows, VM ou ISO.

**Stack:** Node ESM (sem TS), `@playwright/test` (única dependência nova), Sass já
existente, Biome já existente. Extração de `.msstyles` é um script Python opcional
(`pefile` + `PIL`), fora do CI.

**Fora de escopo:** vidro por trás de janelas nativas, ClearType, Aero Peek, Flip 3D,
taskbar e Start menu (o 7.css nunca cobriu shell). Ver `00-report.md` §2.

**Regra do projeto que sobrescreve o template:** nunca commitar sem aprovação
explícita. Cada tarefa termina em "propor commit e aguardar"; o `git commit` só roda
depois do ok do dono.

---

## Estado da execução (2026-12-13)

Tarefas 1, 2 e 3 **executadas e verificadas**. Tarefas 4-7 não iniciadas.

| Item | Resultado |
|---|---|
| `pnpm parity` | 4 testes passando (1.4s), exit 0 |
| `pnpm exec biome check parity/` | 4 arquivos, exit 0 |
| `superhtml check parity/fixtures/controls.html` | exit 0 |
| `pnpm lint` no repo | **exit 1**, falha pré-existente em `src/api/covers.js` (não tocado) |

Desvios em relação ao plano, todos motivados:

1. Config em `parity/playwright.config.mjs` com `testDir: "./spec"` (o Playwright
   resolve `testDir` a partir do diretório do config, então `./parity/spec` viraria
   `parity/parity/spec`) e script com `-c parity/playwright.config.mjs`.
2. A fixture neutraliza o layout de `body` (`display: block; padding: 0`). O
   `styles.scss` global usa `body { display: flex }`, o que esticava o botão para
   752 px de altura como flex item. O token mede o controle, não a página.
3. `superhtml fmt` normaliza void elements sem `/>`; o `biome check --write` tinha
   adicionado. A fixture segue o padrão do `index.html`.
4. Playwright instalado em 1.66.0 (não 1.65.2); exigiu
   `playwright install chromium-headless-shell`.
5. `parity/` entrou no escopo do script `lint`.

Propostas de commit (aguardando aprovação, não executadas):

```
fix: pin 7.css to 0.21.1
test: add win7 parity tokens and playwright harness
```

---

## Estrutura de arquivos

| Arquivo | Responsabilidade |
|---|---|
| `parity/tokens.json` | números canônicos, cada um com fonte e status |
| `parity/ledger.json` | matriz componente/estado/oráculo/status |
| `parity/coverage.mjs` | lê o ledger e imprime cobertura |
| `parity/fixtures/controls.html` | página de fixture com os controles em todos os estados |
| `parity/spec/controls.spec.mjs` | asserções O3 (spec numérica) no browser |
| `parity/playwright.config.mjs` | config determinística (escala 1, sem LCD text) |
| `parity/tools/msstyles.py` | dump de bitmaps do `.msstyles` (manual, dev only) |
| `parity/assets/` | PNGs extraídos (gitignored, assets Microsoft/Wine) |
| `public/styles.scss` | bloco de override dos tokens no topo |

---

### Tarefa 1: Fixar a versão do 7.css

`https://unpkg.com/7.css` sem versão muda sozinho e quebra qualquer paridade de forma
silenciosa. Versão atual confirmada no header do arquivo: **0.21.1**.

**Arquivos:**
- Modificar: `public/index.html:18`
- Modificar: `public/broadcast.html`, `public/stream.html` (se carregarem 7.css)
- Teste: `parity/spec/controls.spec.mjs` (criado na Tarefa 3)

- [ ] **Passo 1: localizar todas as referências sem versão**

Run: `grep -rn "unpkg.com/7.css" public/`
Esperado: lista de arquivos. Anotar todos.

- [ ] **Passo 2: trocar por versão fixa**

```html
<link rel="stylesheet" href="https://unpkg.com/7.css@0.21.1/dist/7.css">
```

- [ ] **Passo 3: validar que o CSS carrega e não muda layout**

Run: `pnpm build:css && superhtml check public/index.html`
Esperado: exit 0 nos dois.

- [ ] **Passo 4: propor commit e aguardar aprovação**

Mensagem: `fix: pin 7.css to 0.21.1`

---

### Tarefa 2: Tokens com fonte

**Arquivos:**
- Criar: `parity/tokens.json`

- [ ] **Passo 1: escrever os tokens**

Só entram valores com fonte. O que é conflito entra como `conflict` e **não** vira
override de CSS ainda.

```json
{
  "button": {
    "box": { "w": 75, "h": 23, "source": "uxguide/vis-layout", "confidence": "high", "status": "confirmed" },
    "radius": { "px": 3, "source": "7css/0.21.1", "confidence": "high", "status": "confirmed" },
    "gradientHardStop": { "pct": 45, "candidate": 50, "source": "7css/0.21.1 vs 04-harness", "confidence": "medium", "status": "conflict" }
  },
  "checkbox": {
    "box": { "w": 14, "h": 14, "source": "7css/0.21.1", "confidence": "high", "status": "confirmed" },
    "uxguideBox": { "w": 17, "h": 17, "glyph": 13, "source": "uxguide/vis-layout", "confidence": "medium", "status": "conflict" }
  },
  "system": {
    "scrollbar": { "px": 17, "source": "wpf+measure/06", "confidence": "medium", "status": "confirmed" },
    "captionHeight": { "px": 21, "source": "wpf/SystemParameters", "confidence": "medium", "status": "confirmed" },
    "glassSigma": { "px": 3, "source": "openglass/D3DGlassRealizer.cpp", "confidence": "high", "status": "confirmed" }
  },
  "font": {
    "ui": { "family": "Segoe UI", "size": "9pt", "px": 12, "source": "uxguide+7css", "confidence": "high", "status": "confirmed" }
  }
}
```

- [ ] **Passo 2: validar o JSON**

Run: `node -e "JSON.parse(require('fs').readFileSync('parity/tokens.json'));console.log('ok')"`
Esperado: `ok`.

---

### Tarefa 3: Harness de asserção no browser

**Arquivos:**
- Criar: `parity/fixtures/controls.html`
- Criar: `parity/playwright.config.mjs`
- Criar: `parity/spec/controls.spec.mjs`
- Modificar: `package.json`

- [ ] **Passo 1: instalar a dependência**

Run: `pnpm add -D @playwright/test`
Esperado: entra em `devDependencies`; `pnpm-lock.yaml` atualizado.

Run: `pnpm exec playwright install chromium`
Esperado: download do Chromium.

- [ ] **Passo 2: fixture com os controles e estados**

```html
<!doctype html>
<html lang="pt-BR">
	<head>
		<meta charset="utf-8" />
		<link rel="stylesheet" href="https://unpkg.com/7.css@0.21.1/dist/7.css" />
		<link rel="stylesheet" href="../../public/styles.css" />
	</head>
	<body>
		<button id="btn-normal" type="button">OK</button>
		<button id="btn-default" type="button" class="default">OK</button>
		<button id="btn-disabled" type="button" disabled>OK</button>
		<input id="check" type="checkbox" /><label for="check">Marcar</label>
		<dialog class="window glass" id="win-glass" open>
			<div class="title-bar"><div class="title-bar-text">Janela</div></div>
			<div class="window-body">corpo</div>
		</dialog>
	</body>
</html>
```

- [ ] **Passo 3: config determinística**

```js
import { defineConfig } from "@playwright/test";

export default defineConfig({
	testDir: "./parity/spec",
	use: {
		viewport: { width: 1280, height: 800 },
		deviceScaleFactor: 1,
		launchOptions: {
			args: ["--force-device-scale-factor=1", "--disable-lcd-text"],
		},
	},
});
```

- [ ] **Passo 4: teste que falha se o CSS não estiver compilado, e asserções de caixa**

```js
import path from "node:path";
import { expect, test } from "@playwright/test";
import tokens from "../tokens.json" with { type: "json" };

const fixture = `file://${path.resolve("parity/fixtures/controls.html")}`;

test.beforeEach(async ({ page }) => {
	await page.goto(fixture);
});

test("botão tem a caixa canônica", async ({ page }) => {
	const box = await page.locator("#btn-normal").boundingBox();
	expect(Math.round(box.height)).toBe(tokens.button.box.h);
	expect(Math.round(box.width)).toBeGreaterThanOrEqual(tokens.button.box.w);
});

test("botão tem o raio canônico", async ({ page }) => {
	const radius = await page
		.locator("#btn-normal")
		.evaluate((el) => getComputedStyle(el).borderTopLeftRadius);
	expect(radius).toBe(`${tokens.button.radius.px}px`);
});

test("checkbox usa a caixa do 7.css", async ({ page }) => {
	const box = await page.locator("label[for=check]").evaluate((el) => {
		const s = getComputedStyle(el, "::before");
		return { w: s.width, h: s.height };
	});
	expect(parseFloat(box.w)).toBe(tokens.checkbox.box.w);
});
```

- [ ] **Passo 5: rodar e ver o estado real**

Run: `pnpm build:css && pnpm exec playwright test`
Esperado: 3 passando se o 7.css estiver no lugar, ou falha explícita em
`public/styles.css` ausente. Anotar o resultado real no ledger da Tarefa 5.

- [ ] **Passo 6: script npm**

```json
"parity": "pnpm build:css && playwright test",
"parity:coverage": "node parity/coverage.mjs"
```

- [ ] **Passo 7: propor commit e aguardar aprovação**

Mensagem: `test: add browser parity harness for win7 controls`

---

### Tarefa 4: Asserção do hard stop lida do token

O token está em `conflict` (45% no 7.css, 50% na referência secundária). O teste
**não escolhe**: ele exige que o CSS case com `pct`, e o ledger marca o conflito.

**Arquivos:**
- Modificar: `parity/spec/controls.spec.mjs`

- [ ] **Passo 1: escrever a asserção**

```js
test("gradiente do botão respeita o hard stop do token", async ({ page }) => {
	const bg = await page
		.locator("#btn-normal")
		.evaluate((el) => getComputedStyle(el).backgroundImage);
	expect(bg).toContain(`${tokens.button.gradientHardStop.pct}%`);
});
```

- [ ] **Passo 2: rodar**

Run: `pnpm parity`
Esperado: passa em 45% (valor atual do 7.css).

- [ ] **Passo 3: registrar que o valor é provisório**

No `parity/ledger.json` (Tarefa 5), a linha entra com
`"status": "conflict"` e `"note": "45% no 7.css; 50% na ref secundária; confirmar no sprite G1"`.

---

### Tarefa 5: Ledger e cobertura

**Arquivos:**
- Criar: `parity/ledger.json`
- Criar: `parity/coverage.mjs`

- [ ] **Passo 1: começar com as linhas já verificáveis**

```json
{
  "rows": [
    { "component": "button", "part": "root", "state": "normal", "viewport": "1280x800@1", "oracle": "O3", "assertion": "box 75x23", "tolerance": "0px", "status": "pass" },
    { "component": "button", "part": "root", "state": "normal", "viewport": "1280x800@1", "oracle": "O3", "assertion": "radius 3px", "tolerance": "0px", "status": "pass" },
    { "component": "button", "part": "gradient", "state": "normal", "viewport": "1280x800@1", "oracle": "O3", "assertion": "hard stop 45%", "tolerance": "0", "status": "conflict" },
    { "component": "checkbox", "part": "box", "state": "unchecked", "viewport": "1280x800@1", "oracle": "O3", "assertion": "14x14", "tolerance": "0px", "status": "conflict" },
    { "component": "window", "part": "frame", "state": "glass", "viewport": "1280x800@1", "oracle": "none", "assertion": "blur composição DWM", "tolerance": "n/a", "status": "unverifiable", "note": "backdrop-filter não amostra desktop; WebKit 245510" },
    { "component": "text", "part": "glyph", "state": "all", "viewport": "1280x800@1", "oracle": "none", "assertion": "ClearType", "tolerance": "n/a", "status": "unverifiable", "note": "rasterizador do browser não reproduz ClearType" }
  ]
}
```

- [ ] **Passo 2: script de cobertura**

```js
import { readFileSync } from "node:fs";

const { rows } = JSON.parse(readFileSync("parity/ledger.json", "utf8"));
const byStatus = rows.reduce((acc, row) => {
	acc[row.status] = (acc[row.status] ?? 0) + 1;
	return acc;
}, {});
const verified = (byStatus.pass ?? 0) + (byStatus.conflict ?? 0);
const rate = ((verified / rows.length) * 100).toFixed(1);

for (const row of rows.filter((r) => r.status === "unverifiable")) {
	console.log(`unverifiable: ${row.component}/${row.part} - ${row.note}`);
}
console.log(
	`cobertura ${rate}% (${verified}/${rows.length}) ${JSON.stringify(byStatus)}`,
);
```

- [ ] **Passo 3: rodar**

Run: `pnpm parity:coverage`
Esperado: imprime 2 linhas `unverifiable` e um total. Cobertura inicial ~66%.

- [ ] **Passo 4: propor commit e aguardar aprovação**

Mensagem: `feat: add parity ledger and coverage report`

---

### Tarefa 6: Alinhar o vidro do 7.css ao sigma do DWM

`.window.glass` usa `blur(4px)`; o DWM usa σ=3 (`filterRadius = ceil(3 × 2.3) = 7`).
Como `backdrop-filter: blur()` mapeia para `stdDeviation`, o valor fiel é 3px.

**Arquivos:**
- Modificar: `public/styles.scss` (bloco de override no topo)
- Teste: `parity/spec/controls.spec.mjs`

- [ ] **Passo 1: teste que falha**

```js
test("glass usa o sigma do DWM", async ({ page }) => {
	const filter = await page
		.locator("#win-glass")
		.evaluate((el) => getComputedStyle(el, "::after").backdropFilter);
	expect(filter).toContain(`blur(${tokens.system.glassSigma.px}px)`);
});
```

Run: `pnpm parity`
Esperado: FAIL com `blur(4px)`.

- [ ] **Passo 2: override no SCSS**

```scss
:root {
    --w7-glass-blur: 3px;
}

.window.glass::after {
    backdrop-filter: blur(var(--w7-glass-blur));
    -webkit-backdrop-filter: blur(var(--w7-glass-blur));
}
```

- [ ] **Passo 3: rodar**

Run: `pnpm parity`
Esperado: PASS.

- [ ] **Passo 4: confirmar que não há regressão visual no site**

Run: `pnpm lint && pnpm build:css && curl -s -o /dev/null -w "%{http_code}\n" http://localhost:3000/`
Esperado: lint exit 0, build exit 0, `200` (com `pnpm dev` rodando).

- [ ] **Passo 5: propor commit e aguardar aprovação**

Mensagem: `fix: match win7 dwm glass sigma in 7.css window`

---

### Tarefa 7 (opcional, dev only): oráculo de sprite

Só roda quando se quiser fechar um `conflict` com G1. Não entra no CI: depende de
Python e de um `.msstyles` local.

**Arquivos:**
- Criar: `parity/tools/msstyles.py`

- [ ] **Passo 1: script de dump**

```python
import io
import struct
import sys
from pathlib import Path

import pefile
from PIL import Image

src = Path(sys.argv[1])
out = Path(sys.argv[2])
out.mkdir(parents=True, exist_ok=True)

pe = pefile.PE(str(src), fast_load=True)
pe.parse_data_directories(
    directories=[pefile.DIRECTORY_ENTRY["IMAGE_DIRECTORY_ENTRY_RESOURCE"]]
)

count = 0
for entry in pe.DIRECTORY_ENTRY_RESOURCE.entries:
    if entry.struct.Id != 2:
        continue
    for name in entry.directory.entries:
        for lang in name.directory.entries:
            data = pe.get_data(
                lang.data.struct.OffsetToData, lang.data.struct.Size
            )
            header = struct.unpack_from("<I", data, 0)[0]
            width, height = struct.unpack_from("<ii", data, 4)
            bits = struct.unpack_from("<H", data, 14)[0]
            colors = struct.unpack_from("<I", data, 32)[0]
            palette = colors * 4 if bits <= 8 else 0
            offset = 14 + header + palette
            bmp = b"BM" + struct.pack("<IHHI", 14 + len(data), 0, 0, offset) + data
            image = Image.open(io.BytesIO(bmp))
            image.load()
            image.save(out / f"{name.struct.Id}_{width}x{abs(height)}.png")
            count += 1

print(f"{count} bitmaps em {out}")
```

- [ ] **Passo 2: rodar contra o tema do Wine**

Run: `python3 parity/tools/msstyles.py /usr/lib/wine/x86_64-windows/aero.msstyles parity/assets`
Esperado: `482 bitmaps em parity/assets` (verificado nesta sessão).

- [ ] **Passo 3: gitignore dos assets**

Adicionar `parity/assets/` ao `.gitignore`. Assets do tema não vão para o repo.

- [ ] **Passo 4: fechar um conflito**

Abrir o sprite do botão, medir a posição do hard stop em pixel, escrever o valor em
`parity/tokens.json` com `status: "confirmed"` e `source: "aero.msstyles sprite"`,
rodar `pnpm parity` e ajustar o override se o teste ficar vermelho.

---

## Backlog com gatilho declarado

| Item | Gatilho para começar |
|---|---|
| Oráculo O2 (screenshot) com `matchTemplate` | quando houver screenshot 1:1 de resolução conhecida |
| Modo `data-parity="strict"` com `border-image` | quando houver sprite livre (Selawik-like) para redistribuir |
| Taskbar e Start menu | decisão de produto: hoje o 7.css não cobre shell |
| Tokens de caption/scrollbar no CSS | depois de 2 conflitos fechados por G1 |

## Autorevisão

- Cobertura do escopo: geometria, cor, tipografia, ledger, licença e diagnóstico
  estão nas Tarefas 1-7. Vidro/ClearType estão como `unverifiable`, não como tarefa.
- Placeholders: nenhum "TODO"; todo passo tem comando ou código.
- Consistência: `tokens.button.box.h`, `tokens.button.radius.px`,
  `tokens.system.glassSigma.px` e `tokens.checkbox.box.w` são os mesmos nomes no
  JSON e nos testes.
- Conflito declarado: nenhum valor marcado `conflict` vira override de CSS antes de
  ser confirmado por G1.
