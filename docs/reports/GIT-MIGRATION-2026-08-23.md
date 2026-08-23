# GIT-MIGRATION-2026-08-23 — move to owner-selected repository

Status: partial
Date: 2026-08-23

## What was done

- The owner explicitly selected
  `https://github.com/aaleshichev/NataliaCOS.git` as the single replacement
  repository.
- Updated `AGENTS.md` and `docs/PROJECT-MAP.md` before any network action, as
  required by the owner-authorized migration exception.
- Preserved `topbnia-prog/Natalya-Milner` as historical provenance only. It
  will not be contacted while blocked.

## Files touched

- `AGENTS.md`
- `docs/PROJECT-MAP.md`
- `docs/STATUS.md`
- `docs/reports/GIT-MIGRATION-2026-08-23.md`

## Decisions / assumptions made

- The supplied URL is an owner-created, owner-controlled destination, as
  required by `AGENTS.md`.
- The transfer will use one validation and, only after it succeeds, one
  human-paced push of the existing local Git history.

## Deviations from the spec in docs/TASKS.md or docs/ARCHITECTURE.md

- None. This is a hosting-governance migration.

## Open questions / blockers

- Destination reachability and write authorization have not yet been checked.
