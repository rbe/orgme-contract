---
id: H-2026-12-14-search-rule
title: Optional search route, rule 13
status: closed
adrs: [ADR-0001]
skills: [r-plan, r-record, r-develop, r-node, r-review]
roadmap: []
proposals: []
---

# Optional search route, rule 13

## Plan

rbe/finanzdesk W-35 connects reelbox. The owner chose on 2026-12-14: an optional search route, and OrgMe search asks each subsystem that announces it. No contract version raise.

## Develop

[ADR-0001](../adr/ADR-0001.md) rule 13: `"search": true` in health, `GET /search?q=` answers `{hits:[{title,text,href}]}`, at most 20 hits, empty `q` answers 400. The check reports each missing part. Package version `0.5.0`.

## Review

`make gates TOOLS=host` passed (30 tests). security, privacy, api-design, observability, performance: one optional read route, no new data. ux-ui-design: no screen.

## Release

Branch `claude/project-thread-owtw1i`. The owner sets tag `v0.5.0`.
