---
id: H-2026-12-13-emailtodisk-port
title: emailtodisk listens on 8447, contract version 4
status: closed
adrs: [ADR-0001]
skills: [r-plan, r-record, r-develop, r-node, r-review]
roadmap: []
proposals: []
---

# emailtodisk listens on 8447, contract version 4

## Plan

rbe/emailtodisk W-67 asked which port `corpus serve` uses in the OrgMe pod. Rule 8 named 8766, and the port table of RalfSkills names 8447. The owner chose on 2026-12-13: 8447 in the contract, so one port holds on its own and in the pod. Declined: 8766 in the pod and 8447 alone, because `corpus serve` would switch its port by a variable.

Boundary: only rule 8, the version, and the text of the check change. No other subsystem changes its port.

## Develop

[ADR-0001](../adr/ADR-0001.md) rule 1 names contract version 4, rule 2 shows `"contract": 4`, and rule 8 gives `emailtodisk` port 8447. `src/contract.ts` has `CONTRACT_VERSION = 4` and `emailtodisk: 8447`, and `src/contract.openapi.json` has the version `4`. `bin/orgme-contract-check.mjs` now prints the version of `src/contract.openapi.json`. Before, it printed the fixed text "contract version 1". Package version `0.4.0`. Main took version 3 and tag v0.3.0 for HTTPS in rule 12 ([H-2026-12-13-pod-https](H-2026-12-13-pod-https.md)), so the merge of main moved this change to version 4. `r-review` runs the gates.

## Review

`make gates` passed with `TOOLS=host` in a cloud session without Podman: editorconfig, format, lint, test (26 tests, after the merge of main), integration, and coverage. No gate was skipped.

- security: no listener, no secret, no input change.
- privacy: no personal data.
- ux-ui-design: no screen.
- api-design: the port of one subsystem and the contract version change; `CONTRACT_VERSION` is 4, and `SUBSYSTEM_PORTS.emailtodisk` is 8447.
- observability: the check prints the contract version of `src/contract.openapi.json`.
- performance: the check reads one more small file.

## Release

The owner merged PR 37 into `main` on 2026-12-13 at 14:23 UTC (merge commit 225d64f). The tag `v0.4.0` is not set yet. The owner sets it, and then rbe/emailtodisk and rbe/finanzdesk move their pins to `#v0.4.0`.
