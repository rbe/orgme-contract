---
id: H-2026-12-26-ai-service
title: The AI service gets its name, port, token folder, and routes, rule 18
status: closed
adrs: [ADR-0001]
skills: [r-plan, r-record, r-develop, r-node, r-review]
roadmap: []
proposals: []
---

# The AI service gets its name, port, token folder, and routes, rule 18

## Plan

The plan is P-2026-12-26-6tg of rbe/finanzdesk, slice 1. On 2026-12-26 the owner chose to build it now as rbe/orgme-ai. The owner chose an own container, AI settings only, one cloud switch for each app, and that an app without OrgMe starts the service with it.

## Develop

node: the language skill. [ADR-0001](../adr/ADR-0001.md) rule 18, the constants and types in `src/contract.ts`, and a glossary row. The service is not in `SUBSYSTEM_PORTS`, because OrgMe starts and lists each name of that table as a subsystem. `askAi` in rule 9 stays until rbe/ernaehrung asks the service. Package version `0.12.0`.

## Review

`make gates TOOLS=host` passed. security: one token for each app, and an app mounts only its own folder. privacy: an external request needs the header of the owner action. api-design: a new program and no new duty of a subsystem, so the contract version stays 4. observability, performance, ux-ui-design: no log, no new request, no screen.

## Release

The owner merges the pull request and sets the tag `v0.12.0`.
