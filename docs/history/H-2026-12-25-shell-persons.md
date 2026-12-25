---
id: H-2026-12-25-shell-persons
title: The shell may offer its persons to a page, rule 9
adrs: [ADR-0001]
skills: [r-plan, r-record, r-develop, r-node, r-review]
roadmap: []
proposals: []
---

# The shell may offer its persons to a page, rule 9

## Plan

The food planner moves from OrgMe to rbe/ernaehrung (W-45 of rbe/finanzdesk). On 2026-12-25 the owner chose that ernaehrung keeps its own persons and works alone, and that its setup offers the persons of OrgMe. Chosen here: an optional prop of the page, as `sendTo`. Declined: a route that ernaehrung calls on the OrgMe server, because a subsystem does not know OrgMe.

## Develop

node: the language skill. [ADR-0001](../adr/ADR-0001.md) rule 9: the optional prop `persons` answers names. New type `ShellPerson`. Package version `0.11.0`.

## Review

`make gates TOOLS=host` passed. No test: the change adds only types, and `npm run build` compiles them. security: no input, no route. privacy: a page gets only the names of the persons, in the browser on one machine. api-design: the prop is optional, so the contract version stays 4. observability, performance, ux-ui-design: no log, no request of its own, no screen.
