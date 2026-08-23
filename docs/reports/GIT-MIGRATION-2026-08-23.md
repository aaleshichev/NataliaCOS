# GIT-MIGRATION-2026-08-23 — move to owner-selected repository

Status: blocked
Date: 2026-08-23

## What was done

- The owner explicitly selected
  `https://github.com/aaleshichev/NataliaCOS.git` as the single replacement
  repository.
- Updated `AGENTS.md` and `docs/PROJECT-MAP.md` before any network action, as
  required by the owner-authorized migration exception.
- Preserved `topbnia-prog/Natalya-Milner` as historical provenance only. It
  will not be contacted while blocked.
- Updated the local `origin` to the owner-selected target and made one
  owner-authorized two-ref push attempt. GitHub returned HTTP 403 with
  `Your account is suspended`; no refs were transferred and no retry was made.
- After the owner completed a browser sign-in, a second owner-authorized
  two-ref push attempt on the same day returned the identical HTTP 403
  suspension response. Browser sign-in did not clear the server-side account
  block. No refs were transferred; all future GitHub activity is stopped.
- Performed a read-only transfer audit before publishing any local history.
  The target repository is empty; the current branch contains local `main`
  and the full active Stage 2/3 implementation.

## Transfer audit

- Recommended transfer set: current `HEAD` (`codex/stage3-conversion-foundation`)
  to the new `main`, plus the same named working branch for traceability.
  This preserves every commit reachable from the active implementation while
  avoiding publication of obsolete branch names.
- Do not transfer the 21 non-merged historical branches without a separate
  review. They contain 1–10 commits each that are not reachable from the
  active branch; they remain preserved locally.
- Do not transfer the 14 unreachable commits or run `git gc`/pruning. They
  remain recoverable in the local object database pending a separate decision.
- Current reachable refs had no matches for common private-key, GitHub-token,
  AWS-key or live Stripe-key markers. This is a narrow marker scan, not a
  substitute for a formal security audit.
- The owner confirmed that untracked `color.pdf`, `output/` and `tmp/` are
  Natalya Milner materials for the NOMA Skin Longevity concept. They are not
  part of the minimal code transfer only because they are currently untracked
  and need an intentional project location and approval state before staging;
  they must not be deleted or treated as unrelated.

## Files touched

- `AGENTS.md`
- `docs/PROJECT-MAP.md`
- `docs/STATUS.md`
- `docs/reports/GIT-MIGRATION-2026-08-23.md`

## Decisions / assumptions made

- The supplied URL is an owner-created, owner-controlled destination, as
  required by `AGENTS.md`.
- The transfer must use explicit owner approval of the recommended two-ref
  payload; it must not use `push --all`.

## Deviations from the spec in docs/TASKS.md or docs/ARCHITECTURE.md

- None. This is a hosting-governance migration.

## Open questions / blockers

- Destination reachability was checked once and the repository was empty.
- The destination GitHub account is suspended. GitHub must resolve that owner
  account before any transfer can continue. Two attempted transfers returned
  the identical suspension response; do not retry the push.
