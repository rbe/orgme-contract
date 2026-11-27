---
id: H-2026-11-27-common-contract
title: Common contract of an OrgMe subsystem
status: closed
adrs: [ADR-0001]
skills: [r-plan, r-develop, r-review, r-record, r-node, r-api-design, r-security]
roadmap: []
proposals: []
---

# Common contract of an OrgMe subsystem

## Plan

W-29 of rbe/finanzdesk, slice 2 of its proposal P-4. The owner chose on 2026-11-27 that the contract and its check live in this new repository, not in `rbe/orgme-ui` and not in `rbe/finanzdesk`. [ADR-0001](../adr/ADR-0001.md) is the contract.

Boundary: this package holds shapes, constants, and a check, and no server code. A subsystem owns its routes and its token file. The OrgMe server reads the types. Nothing in this package calls a subsystem.

Out of scope: the token code in each subsystem, the forwarding route of OrgMe (W-30), and the Make target `contract-check` in each subsystem repository, which each subsystem slice adds.

- security: the contract asks for the bearer token on every route, a token file with mode `0600`, a constant-time compare, and no token in logs. The package itself has no listener and no secret.
- privacy: no personal data. A `5xx` body carries no internal message.
- ux-ui-design: no screen. Rule 9 names the props of a page.
- api-design: the shapes are rules 2 to 9 of [ADR-0001](../adr/ADR-0001.md).
- observability: the check prints one line for each finding and exits with 0, 1, or 2.
- performance: the check reads one file once.

## Develop

`r-node`. `src/contract.openapi.json`, `src/contract.ts`, `src/ui.ts`, `src/check.mjs`, `bin/orgme-contract-check.mjs`, 3 test files. RalfSkills v0.9.0 copied from `rbe/dashboard`. Makefile and workflow from `rbe/orgme-ui`, with host mode and the target `contract-check`.

## Review

`make gates TOOLS=host` passed: 24 of 24 tests, 87% diff coverage. Not run: Podman mode, because the container has no Podman. CI failed on the Actions storage quota (W-7 of rbe/finanzdesk). The check found 2 breaks each in `rbe/dashboard`, `rbe/ernaehrung`, and `rbe/reelbox`, and 12 in `rbe/erechnung`.

## Release

The owner merged [PR 1](https://github.com/rbe/orgme-contract/pull/1) on 2026-11-27. No tag is set yet.
