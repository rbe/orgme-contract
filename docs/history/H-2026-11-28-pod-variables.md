---
id: H-2026-11-28-pod-variables
title: Common variables for the start of a subsystem in the pod
status: started
adrs: [ADR-0001]
skills: [r-plan, r-record, r-develop, r-node, r-review]
roadmap: []
proposals: []
---

# Common variables for the start of a subsystem in the pod

## Plan

W-31 of rbe/finanzdesk starts the subsystems in one Podman pod. The owner chose on 2026-11-28 that the contract names one set of variables for every subsystem, and not a table in the OrgMe Makefile with the own variable of each subsystem. Declined: that table, because OrgMe would follow the internals of each subsystem. The name is `ORGME_SUBSYSTEM_DIR`, because `ORGME_DATADIR` is already the data root of OrgMe.

## Develop

[ADR-0001](../adr/ADR-0001.md) gets rule 12: with `ORGME_SUBSYSTEM_DIR` set, a subsystem keeps its data in that folder and listens with plain HTTP on `127.0.0.1` at its fixed port. The contract version is 2. `src/contract.ts` exports `SUBSYSTEM_DIR_VARIABLE`. The package version is `0.2.0`. 1 test is new, and 1 test now expects version 2. r-node: the language skill for the TypeScript files.

## Review

`make gates TOOLS=host` passed: 25 tests. `npm run build` passed. No subsystem follows rule 12 yet; `rbe/dashboard` is the first, in W-32 of rbe/finanzdesk.

## Release

Not invoked yet.
