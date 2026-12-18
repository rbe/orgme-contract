---
id: H-2026-12-18-export-import-rules
title: Optional export and import rules 15 and 16
status: closed
adrs: [ADR-0001]
skills: [r-record, r-develop, r-node, r-review]
roadmap: []
proposals: []
---

# Optional export and import rules 15 and 16

## Plan

`r-plan` was not invoked: on 2026-12-18 the owner chose a button that sends reelbox downloads to emailtodisk, by one way for any two subsystems.

## Develop

[ADR-0001](../adr/ADR-0001.md) rule 15 `GET /export?path=`, rule 16 `POST /import`, `PUT /import/{id}/files/{name}`, `POST /import/{id}/done`, and the prop `sendTo` of rule 9. The check reports each missing part. Package version `0.7.0`.

## Review

`make gates TOOLS=host` passed (45 tests). security: OrgMe sends only on a button, and a file name is plain. privacy: no new stored data in this package. api-design: one file per request, 201, 204, 409. ux-ui-design, observability, performance: no screen, no log, no load.

## Release

The merge of the branch `claude/project-thread-xvrr6z` into `main` ships this slice.
