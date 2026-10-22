# Windows 7 UX Guide — arquivo local

> Capturado em: 2026-10-11 via Lightpanda (`goto` + `markdown{selector:"main"}` + `evaluate`) com fallback Moli. Playwright não preciso.
> Origem: Microsoft Learn `win32/uxguide` (guia Windows 7, sem update p/ versões novas, princípios ainda válidos) + 1 artigo Mesta Automation WPF.
> Uso no projeto `eu`: referência p/ estética Windows 7 via 7.css — janelas, frames, dialogs, wizards, property windows.

## Arquivos

| Arquivo | Fonte | Tamanho | Imagens locais |
|---|---|---|---|
| `windows-design-basics.md` | https://learn.microsoft.com/en-us/windows/win32/uxguide/windows | 2,9K | 0 (página índice) |
| `win-window-mgt.md` | https://learn.microsoft.com/en-us/windows/win32/uxguide/win-window-mgt | 17K | 11 `win-window-mgt-image*.png` |
| `win-window-frames.md` | https://learn.microsoft.com/en-us/windows/win32/uxguide/win-window-frames | 8K | 12 `win-window-frames-image*.png` |
| `win-dialog-box.md` | https://learn.microsoft.com/en-us/windows/win32/uxguide/win-dialog-box | 71K | 51 `win-dialog-box-image*.png` |
| `win-common-dlg.md` | https://learn.microsoft.com/en-us/windows/win32/uxguide/win-common-dlg | 11K | 8 `win-common-dlg-image*.png` |
| `win-wizards.md` | https://learn.microsoft.com/en-us/windows/win32/uxguide/win-wizards | 38K | 19 `win-wizards-image*.png` |
| `win-property-win.md` | https://learn.microsoft.com/en-us/windows/win32/uxguide/win-property-win | 31K | 15 `win-property-win-image*.png` |
| `using-windows-7-dialogs-with-wpf-mesta.md` | https://www.mesta-automation.com/using-windows-7-dialogs-with-wpf/ | 8,8K | 6 `mesta-*.png/jpg` |

Total: 8 md + 122 imagens em `./images/` (~5,0M). URLs remotas `uxguide/images` = 0 (grep). Todas PNG/JPEG válidas via `file`.

## Notas coleta

- Lightpanda oscilou em `win-common-dlg` / `win-wizards` (mesmo `goto` retornava `main` de outra página). Fallback Moli resolveu.
- Mesta via Moli (`main` Lightpanda retornava conteúdo MS errado). Thumbnails `*-300x*` normalizados p/ full local. Logo + gravatar mantidos remotos (chrome, fora do conteúdo).
- Links imagem reescritos: `https://learn.microsoft.com/.../uxguide/images/XXX` → `./images/XXX`.

## Verificar

```bash
ls -lh docs/knowledge/windows-7-uxguide/*.md
ls docs/knowledge/windows-7-uxguide/images/ | wc -l
grep -r "learn.microsoft.com.*uxguide/images" docs/knowledge/windows-7-uxguide/*.md | wc -l  # esperado 0
```
