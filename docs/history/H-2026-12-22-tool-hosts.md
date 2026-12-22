---
id: H-2026-12-22-tool-hosts
title: A tool names its hosts, rule 17
status: closed
adrs: [ADR-0001]
skills: [r-plan, r-record, r-develop, r-node, r-review]
roadmap: []
proposals: []
---

# A tool names its hosts, rule 17

## Plan

`r-plan` ran for the sync of saved posts in rbe/reelbox on 2026-12-22. The owner chose an assistant tool for it.

## Develop

[ADR-0001](../adr/ADR-0001.md) rule 17: the optional field `hosts` lists 1 to 10 host names of an external tool. `toolListProblems` reports a wrong list. Package version `0.9.0`.

## Review

`make gates TOOLS=host` passed (62 tests). security: `hosts` takes only host names, without port or path. privacy: no new data. api-design: an optional field, so an older list stays valid. observability, performance, ux-ui-design: no log, at most 10 hosts, no screen.

## Release

The merge of the branch `feature/project-thread-d73okq` into `main` ships this slice.
