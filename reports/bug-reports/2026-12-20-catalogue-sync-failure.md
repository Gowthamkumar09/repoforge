# Bug Report — Catalogue / Sync Failure (2026-12-20)

## Summary

The central catalogue and daily reports claimed applications were published and passing, but four of the six catalogued application directories do not exist in this repository. The catalogue has been corrected to mark them **Not synced** and to remove the false Passing/test claims and broken links.

## Evidence

- `applications/` contains only:
  - `ai-resume-architect/`
  - `an-ai-expense-management/`
- Missing directories previously catalogued as “Passing / Passed (1 suite) / 0 open”:
  - `webhook-trace-inspector` (claimed 2026-12-20; no 2026-12-20 daily report exists)
  - `sprint-flow-kanban` (claimed 2026-12-19)
  - `expense-pulse-manager` (claimed 2026-12-18)
  - `ai-job-portal` (claimed 2026-12-18)
- `reports/daily-builds/2026-12-19.md` states sprint-flow-kanban was “Published & Verified” at `applications/sprint-flow-kanban/`, but that directory is absent.
- `reports/daily-builds/2026-12-18.md` states expense-pulse-manager sync was “Deferred / Local Committed”, yet the catalogue listed it as Passing.
- `reports/bug-reports/` and `reports/quality-reports/` contained only `.gitkeep`, despite the README claiming automated bug/quality scans.
- There are no GitHub Actions workflows in this repository (`.github/` contains only `CONTRIBUTING.md` and `ISSUE_TEMPLATE/`), so nothing in-repo runs or tests these applications daily; any automation is external and its sync step is what failed.

## Impact

- Broken catalogue links and unverifiable build/test/deployment claims.
- Readers (and recruiters) could not distinguish real, present applications from claimed-but-missing ones.

## Fix applied

- README catalogue corrected: only the two present applications are linked and marked present; the four missing applications are marked **Not synced — generation/sync failed**, with no build/test claims.
- This bug report added under `reports/bug-reports/`.
- Validation bug fixed in both present applications: `update()` in `backend/db.js` now rejects an empty title and a NaN/negative metric on PATCH, matching `create()`; regression tests added.
- Static-file path check in both `backend/server.js` files now requires a path-separator boundary (`frontendDir + path.sep`), not a bare prefix match.

## Remaining / prevention

- The external generation/sync automation should verify that `applications/<name>/` exists on the remote (and that its tests ran there) before writing “Published & Verified”, “Passing”, or a catalogue row. Until then, treat catalogue/report claims as unverified.
- Re-publish the four missing applications, or remove them from the catalogue entirely once it is confirmed they will not be synced.
