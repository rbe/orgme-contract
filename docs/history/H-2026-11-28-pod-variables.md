---
id: H-2026-11-28-pod-variables
title: Common variables for the start of a subsystem in the pod
status: closed
adrs: [ADR-0001]
skills: [r-plan, r-record, r-develop, r-node, r-review, r-release]
roadmap: []
proposals: []
---

# Common variables for the start of a subsystem in the pod

## Plan

For W-31 of rbe/finanzdesk the owner chose on 2026-11-28 one set of variables for every subsystem in the pod. Declined: a table in the OrgMe Makefile, because OrgMe would follow the internals of each subsystem.

## Develop

[ADR-0001](../adr/ADR-0001.md) rule 12: with `ORGME_SUBSYSTEM_DIR` set, a subsystem keeps its data in that folder and listens with HTTP on `127.0.0.1` at its fixed port. Contract version 2, `SUBSYSTEM_DIR_VARIABLE`, package `0.2.0`.

## Review

`make gates TOOLS=host` passed: 25 tests. `npm run build` passed. CI failed on the Actions storage quota.

## Release

PR 5 merged on 2026-11-28. The owner tags `v0.2.0` on `main`.
