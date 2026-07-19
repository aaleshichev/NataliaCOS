# PROJECT-STORAGE — локальная граница хранения

Status: complete and locally verified

Date: 2026-07-19

Repository root on this machine: `D:\Natalya Milner`

## Результат

Все найденные project-specific caches, toolchains и временные артефакты
перенесены под ignored-каталог:

```text
D:\Natalya Milner\.local
```

В него входят project-specific npx/Netlify/Railway caches, ZIP, временные
screenshots/logs, Medusa home и Netlify Deno. Каталог `/.local/` добавлен в
`.gitignore` и не должен попадать в коммиты.

На `C:` намеренно оставлены только:

- общий защищённый Netlify `config.json`, который не является данными проекта;
- app-managed Codex state.

Они не читались как проектные данные, не переносились и не изменялись.
Другие проекты и каталоги не затрагивались.

## Проверенные локальные инструменты

| Tool | Version | Location under `.local` |
|---|---:|---|
| Node.js | 22.23.1 | `tools\netlify-cli-node22-26.2.0\node_modules\node\bin\node.exe` |
| Netlify CLI | 25.6.2 | `tools\netlify-cli-25.6.2\node_modules\.bin\netlify.cmd` |
| Railway CLI | 5.27.0 | `tools\railway-cli-5.27.0\node_modules\.bin\railway.cmd` |

`scripts/Enter-ProjectStorage.ps1`:

- вычисляет корень репозитория, не полагаясь на жёстко заданный диск;
- направляет `TEMP`, `TMP`, npm, Playwright и XDG cache/config/data/state в
  `<repo>\.local`;
- ставит проверенные D-local Node, Netlify 25.6.2 и Railway в начало `PATH`,
  если они присутствуют;
- не добавляет Netlify 26.2.0 CLI в `PATH`.

Надёжный запуск в Windows PowerShell, включая машины с restrictive execution
policy:

```powershell
powershell.exe -NoExit -NoProfile -ExecutionPolicy Bypass -Command ". .\scripts\Enter-ProjectStorage.ps1"
```

`ExecutionPolicy Bypass` действует только внутри нового процесса. Если текущая
policy уже разрешает локальные scripts, допустим прямой dot-source:
`. .\scripts\Enter-ProjectStorage.ps1`.

## Защитное ограничение

Скрипт намеренно не меняет глобально `HOME`, `USERPROFILE`, `APPDATA` или
`LOCALAPPDATA`: это могло бы скрыть реальные Git/npm credentials и общий
защищённый Netlify config. Если отдельной CLI-команде требуется локальный
home/appdata, перенаправление допускается только на время одного процесса с
обязательным восстановлением значений через `try/finally`.

## Внешние действия

Во время переноса и этого сведения:

- GitHub API/fetch/push/PR/issues не использовались;
- новых Netlify/Railway deploy-действий не выполнялось;
- production не изменялся.
