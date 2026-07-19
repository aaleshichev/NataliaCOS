# Project status

Last verified: 2026-07-19 (Asia/Jerusalem)

## Current outcome

The dedicated Netlify production site is online at
`https://helpful-gumdrop-34d290.netlify.app`, but it still serves the **Stage 1
application**, not the Stage 2 implementation.

Stage 2 remains implemented locally on
`codex/stage3-conversion-foundation`. The committed HEAD at the start of the
current stabilization pass is `063798e1872f7360dd5fc59d6c5e6e6c2a032380`.
The working tree is not clean: it contains the owner-supplied documentation
update, local Netlify packaging/ignore changes, and the guarded Railway/Medusa
TEST-catalog seed layer. These uncommitted changes are not represented by any
deployed SHA and must not be reported as live.

Stage 3 T2.1 is complete locally at
`2a5c54e6bb2c0a88cd0e73cd9b3132b3afeb6667`; T2.2 is complete locally at
`0f9355508f8e6c3baa0259a1a8ac92bf398ab955`. Per `NEXT_TASK.md`, remaining
T2.x work is paused until this branch is clean and stable and the P1/P2 bug
sequence is complete. No Stage 3 route is deployed.

## Deployment checkpoint

| Target                       | Verified state                                                                     |
| ---------------------------- | ---------------------------------------------------------------------------------- |
| Production URL               | `https://helpful-gumdrop-34d290.netlify.app`                                       |
| Netlify site ID              | `9c89b30b-c062-4176-84dd-9f6f2673e5c2`                                             |
| Published production deploy  | `6a57bd55f8f98c0009528c3d`                                                         |
| Published production app SHA | `a9fdc259d2ab4f5aba85bcc1091db63cc50ee9df`                                         |
| Production content level     | Stage 1; Stage 2 photos, contacts, fifth service and shop code are not deployed    |
| Draft PR                     | [#53](https://github.com/topbnia-prog/Natalya-Milner/pull/53)                      |
| Deploy-preview URL           | `https://deploy-preview-53--helpful-gumdrop-34d290.netlify.app`                    |
| Deploy-preview deploy        | `6a5803211cd7da0008683a5b`                                                         |
| Deploy-preview commit        | `d32fc4ee83e62ae6e0b907f8fc30aab6f37e92a2`                                         |
| Deploy-preview state         | **error**; the URL returns HTTP 404                                                |
| Preview freshness            | stale even if restored: local Stage 2/T2.2 has advanced beyond the preview commit  |
| GitHub delivery              | **blocked**: the GitHub account is suspended and the latest push returned HTTP 403 |
| Manual Netlify delivery      | prepared and locally verified; blocked only on owner OAuth approval                 |
| Railway                      | **blocked before provisioning**: no project, service, database or domain exists    |

Production remains a safe noncommercial Stage 1 site. The Stage 2 TEST catalog
is intended only for a Netlify deploy preview and is not exposed on the current
production deploy.

## Stage 1 baseline

| Scope                   | Status                                                                                               |
| ----------------------- | ---------------------------------------------------------------------------------------------------- |
| T1.1–T1.15              | Complete in the Stage 1 repository baseline                                                          |
| T1.16 booking           | Complete in mock mode; Google Calendar activation and real-calendar UAT remain owner actions         |
| Production verification | Previously completed for the Stage 1 app; superseded screenshots and smoke data do not prove Stage 2 |

See `docs/reports/STAGE1-SUMMARY.md` for the ticket-level Stage 1 record.

## Stage 2 tickets

| Issue / ticket | Current status                                                                                                                                       |
| -------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| #44 / TC.1     | Implemented locally: verified photo library and photo-led hero/About/FromNatalyaBlock; production proof blocked                                      |
| #45 / TC.2     | Implemented locally: confirmed phone, email, WhatsApp, socials, taglines and dated trust snapshot; production proof blocked                          |
| #46 / TC.3     | Partial: bilingual route/photo/mock-booking integration exists; all unconfirmed service details stay explicit placeholders; production proof blocked |
| #47 / T3.1     | Done locally: data contracts, Sanity schema, clean dependency install, backend compile and Medusa Admin/Vite bundle all pass                         |
| #48 / T3.2     | Implemented locally: TEST categories, two-axis navigation and filters; preview proof blocked                                                         |
| #49 / T3.3     | Implemented locally: full TEST product-page anatomy and structured data; preview/LCP proof blocked                                                   |
| #50 / T3.4     | **Partial**: mock checkout and Store API contract are implemented; real Medusa runtime UAT is blocked                                                |
| #51 / T3.5     | Implemented locally: TEST Longevity bundle with computed component anchoring; preview proof blocked                                                  |
| #52 / T3.6     | Mock UI/flow implemented locally; real issuance/redemption remains intentionally blocked pending a separate Medusa v2 OSS module and owner decisions |

All nine issues were last known open before GitHub access was suspended. That
state cannot be refreshed without violating the current GitHub stop. They must
not be reported as live-complete until the current branch can be pushed and
fresh production/preview evidence exists.

## Stage 3 — Conversion Foundation

| Ticket    | Current status                                                                                                                                                                                                                        |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| T2.1      | **Done locally** at `2a5c54e`: bilingual conversion schemas, private-asset/PII contract, version-bound reviewer approvals, consent-bound media/PDF hashes, approval fingerprints and Studio sealing action; no real content published |
| T2.2      | **Done locally** at `0f93555`: deterministic bilingual TEST quiz, in-memory answers, accessible UI, typed server-only approved/fingerprint gates and production 503; no real quiz content published                                   |
| T2.3      | Next: mock-only `LeadStore` / `MessageProvider` boundaries and synthetic TEST lead-magnet flow; production PII and delivery stay 503                                                                                                  |
| T2.4–T2.8 | Pending after the dependency order in `NEXT_TASK.md`; all real reviews, protected cases and medical content remain fail-closed                                                                                                        |

## Local verification checkpoint

Fresh checks against the combined working tree on 2026-07-19 produced:

- web lint and typecheck: pass;
- web tests: 12 booking, 8 SEO, 34 shop, and 22 quiz tests pass;
- web production build: pass;
- Sanity: 3 approval tests, strict typecheck, and production Studio build pass;
- commerce TEST-catalog guard: 4 tests pass;
- commerce TypeScript and lint: pass;
- Medusa backend compilation: pass;
- complete Medusa backend + Admin production build: **not complete** — the
  Admin build process exhausted available memory.

The earlier committed checkpoints retain their recorded browser and
fail-closed verification in the ticket reports. The current working tree is
not stable until the full commerce/Admin build either passes in a controlled
environment or the resource failure is isolated and documented without
weakening the build. These are local checks only; live preview and Lighthouse
acceptance remain blocked.

## Broken or degraded

- The current branch has an uncommitted working tree. No current-tree SHA exists
  for deployment or review.
- The fresh commerce backend compile, guard tests, TypeScript and lint pass, but
  the full Admin production build exhausted available memory. This prevents a
  fully green stabilization claim.
- The production application is healthy as a Stage 1 baseline, but it is
  functionally stale relative to the local Stage 2 work.
- Draft PR #53's Netlify preview is in `error` state and returns HTTP 404, so
  no live shop route or integrated Stage 2 browser flow can currently be
  reviewed.
- GitHub account suspension prevents pushing the current local branch. The
  preview commit is consequently behind local work.
- The approved manual Netlify fallback cannot upload until the owner completes
  the short-lived Netlify OAuth ticket. No deploy was created or promoted
  during the pending authorization.
- Railway CLI is authenticated as `top.bnia@gmail.com` in workspace
  `topbnia-prog's Projects`, but project creation stopped before any resource
  was created with: `Your trial has expired. Please select a plan to continue
using Railway.`
- A real Medusa Store API order has not been exercised against Railway/Postgres.
  Production checkout remains deliberately fail-closed.
- Real gift-certificate issuance, code balance, redemption, resend and refund
  are not implemented; the current Stage 2 scope is an honest mock flow only.
- Stage 3 T2.1/T2.2 are not deployed. Production remains on Stage 1, and the
  TEST quiz is absent there; real quiz content remains blocked pending
  Natalya's approval and the dedicated private Sanity dataset.
- The local Vercel deployment file has been removed. Disconnecting the stale
  external Vercel Git integration/project still requires the owner and remains
  the external half of B2.

## Owner actions

1. Complete the pending Netlify OAuth approval for the manual release fallback.
   Separately resolve the GitHub account suspension so the branch and PR can
   return to the normal auditable Git-triggered deployment flow.
2. Select the intended Railway plan. Do not reuse another project or workspace;
   no Natalya Milner Railway resource currently exists.
3. Supply and approve the real catalog, prices, inventory, product photography,
   product claims, contraindications and personal recommendations.
4. Choose a real payment processor and obtain Israeli legal approval for
   privacy, delivery, returns, store terms and gift-certificate lifecycle.
5. Confirm the exact clinic address, public opening hours, service prices,
   credentials/certificates and any additional publication permissions.
6. Create the dedicated Sanity project and private production dataset with a
   least-privilege server viewer token. A public/free dataset may contain only
   obvious TEST records without real PII, protected files or consent evidence.
7. Select private asset storage, `LeadStore`, retention/deletion and the
   email/WhatsApp provider before T2.3 accepts a production contact or delivers
   a gated PDF.
8. Create the dedicated Google Calendar credentials before switching booking
   away from mock mode.
9. Supply and explicitly approve the real bilingual quiz questions, closed
   answers, results, disclaimer and routing before any live quiz activation.

## Evidence

- `docs/reports/STAGE2-SUMMARY.md`
- `docs/reports/TC.1.md` through `docs/reports/TC.3.md`
- `docs/reports/T3.1.md` through `docs/reports/T3.6.md`
- `docs/reports/HOSTING.md`
- `docs/reports/smoke.md`
- `docs/CONVERSION.md`
- `docs/reports/T2.1.md`
- `docs/reports/T2.2.md`
- `docs/reports/STAGE2-3-STATUS.md`

The current smoke report and 2026-07-16 screenshots must be treated as failed
or partial evidence while the Stage 2 preview returns 404 and production still
serves Stage 1.
