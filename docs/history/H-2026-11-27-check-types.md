---
id: H-2026-11-27-check-types
title: Types of check.mjs for a consumer without allowJs
status: closed
adrs: [ADR-0001]
skills: [r-develop, r-node, r-review, r-record]
roadmap: []
proposals: []
---

# Types of check.mjs for a consumer without allowJs

## Plan

The defect showed in rbe/finanzdesk at the start of W-30, so the work started at `r-develop`; `r-plan` was not invoked. OrgMe compiles its server with `tsc` without `allowJs`. `tsc` then failed on `src/index.ts` with TS7016: no declaration file for `./check.mjs`.

## Develop

`src/check.d.mts` declares `Finding`, `checkOpenApi`, and `formatFinding` with the types of the JSDoc in `src/check.mjs`. `tsconfig.consumer.json` compiles `src/index.ts` without `allowJs`, as a consumer does. `npm run build` runs it after the existing `tsc`. Without `src/check.d.mts` that run fails with TS7016; with it, the run passes. [ADR-0001](../adr/ADR-0001.md) rule 11 already says that the types are a separate file, so no ADR changed.

## Review

`make gates TOOLS=host` passed. `npm run build` passed.

## Release

Merged as PR 3 on 2026-11-28. The owner had set the tag `v0.1.0` on commit `996f91b` before the merge, so `v0.1.0` does not hold this fix. PR 4 raises the version to `0.1.1`, and the tag `v0.1.1` holds the fix.
