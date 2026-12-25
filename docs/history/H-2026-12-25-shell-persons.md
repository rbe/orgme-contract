---
id: H-2026-12-25-shell-persons
title: The shell may offer its persons and its AI to a page, rule 9
adrs: [ADR-0001]
skills: [r-plan, r-record, r-develop, r-node, r-review]
roadmap: []
proposals: []
---

# The shell may offer its persons and its AI to a page, rule 9

## Plan

The food planner moves from OrgMe to rbe/ernaehrung (W-45 of rbe/finanzdesk). On 2026-12-25 the owner chose that ernaehrung keeps its own persons and works alone, and that its setup offers the persons of OrgMe. For the AI, the owner asked on 2026-12-25 for programs that work on their own and for a shared service for settings and AI. Both are later work. Until then OrgMe answers a prompt for the recipe suggestions. Chosen here: an optional prop of the page, as `sendTo`. Declined: a route that ernaehrung calls on the OrgMe server, because a subsystem does not know OrgMe.

## Develop

node: the language skill. [ADR-0001](../adr/ADR-0001.md) rule 9: the optional prop `persons` answers names, and the optional prop `askAi` sends one prompt to the AI of the shell. New types `ShellPerson` and `AiQuestion`. Package version `0.11.0`.

## Review

`make gates TOOLS=host` passed. No test: the change adds only types, and `npm run build` compiles them. security: no input, no route. A page calls `askAi` only on a control of the owner. privacy: a page gets only the names of the persons, in the browser on one machine. api-design: the prop is optional, so the contract version stays 4. observability, performance, ux-ui-design: no log, no request of its own, no screen.
