---
id: H-2026-12-15-timeline-rule
title: Optional timeline route, rule 14
status: closed
adrs: [ADR-0001]
skills: [r-record, r-develop, r-node, r-review]
roadmap: []
proposals: []
---

# Optional timeline route, rule 14

## Plan

`r-plan` was not invoked: on 2026-12-15 the owner chose in the thread of rbe/finanzdesk that subsystem records show on their day in the OrgMe timeline, by one optional route as in rule 13.

## Develop

[ADR-0001](../adr/ADR-0001.md) rule 14: `"timeline": true` in health, `GET /timeline?from=&to=` answers `{items:[{date,title,text,href}]}`, newest first, at most 200 items, a wrong date answers 400. The check reports each missing part, with one function for rules 13 and 14. Package version `0.6.0`. `r-review` runs the gates.

## Review

`make gates TOOLS=host` passed (36 tests). security, privacy, observability, performance: one optional read route, no new data, at most 200 items. api-design: the same shape as rule 13, a date range in the query. ux-ui-design: no screen.

## Release

The merge of the branch `claude/project-thread-xvrr6z` into `main` ships this slice.
