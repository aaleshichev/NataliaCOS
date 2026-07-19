# Natalya Milner

Start every session in this order:

1. `AGENTS.md` — project boundary and GitHub hard rules.
2. `docs/PROJECT-MAP.md` — repository and documentation map.
3. `NEXT_TASK.md` — current work sequence.

The storefront lives in `apps/web`, the Medusa backend in `commerce`, and the
Sanity Studio in `sanity`. Current local/live status is recorded in
`docs/STATUS.md`.

On Windows, start a process-scoped project shell with:

```powershell
powershell.exe -NoExit -NoProfile -ExecutionPolicy Bypass -Command ". .\scripts\Enter-ProjectStorage.ps1"
```

This keeps project-specific temporary data, caches, and optional CLI toolchains
inside the ignored `<repo>\.local` directory. See
`docs/reports/PROJECT-STORAGE.md` for the boundary and the deliberate exception
for shared protected application configuration.
