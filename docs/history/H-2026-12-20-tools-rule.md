---
id: H-2026-12-20-tools-rule
title: Optional tools route, rule 17
status: closed
adrs: [ADR-0001]
skills: [r-plan, r-record, r-develop, r-node, r-review]
roadmap: []
proposals: []
---

# Optional tools route, rule 17

## Plan

`r-plan` ran in rbe/finanzdesk for W-39 on 2026-12-20. The owner chose one optional route `GET /tools`, tools that read, write, and delete, and a dialog of OrgMe before a tool that reaches the internet.

## Develop

[ADR-0001](../adr/ADR-0001.md) rule 17: `"tools": true` in health, `GET /tools` answers at most 30 tools with name, description, input, method, path, kind, and external. The check reports a missing route and a missing field. `toolListProblems` checks a body, and `toolRequest` builds one call. Package version `0.8.0`.

## Review

`make gates TOOLS=host` passed (58 tests). security: OrgMe percent-encodes path arguments. privacy: no new data. api-design: same shape as rules 13 to 15. observability, performance, ux-ui-design: no log, at most 30 tools, no screen.

## Release

The merge of the branch `claude/project-thread-jh2fdb` into `main` ships this slice.
