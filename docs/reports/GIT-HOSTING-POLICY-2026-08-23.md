# GIT-HOSTING-POLICY-2026-08-23 — owner-authorized migration policy

Status: done
Date: 2026-08-23

## What was done

- Updated `AGENTS.md` at the owner's explicit written request to permit a
  future, single-target migration away from the blocked GitHub account.
- Kept the existing GitHub remote as canonical until the owner names an exact
  replacement repository URL.
- Preserved the prohibitions on agent-created accounts, repositories, tokens,
  forks, webhooks and rapid retry behaviour.

## Files touched

- `AGENTS.md`
- `docs/STATUS.md`
- `docs/reports/GIT-HOSTING-POLICY-2026-08-23.md`

## Decisions / assumptions made

- The owner must create and control the destination account and empty
  repository before the agent is allowed to transfer local history.
- No remote or GitHub operation is authorized until the exact target URL is
  supplied in writing.

## Deviations from the spec in docs/TASKS.md or docs/ARCHITECTURE.md

- None. This is a project-governance update caused by the blocked hosting
  account.

## Open questions / blockers

- Exact replacement repository URL has not been supplied.
