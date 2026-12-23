---
id: H-2026-12-23-record-origin
title: A record names its origin and its transcripts, rules 15 and 16
status: closed
adrs: [ADR-0001]
skills: [r-plan, r-record, r-develop, r-node, r-review]
roadmap: []
proposals: []
---

# A record names its origin and its transcripts, rules 15 and 16

## Plan

On 2026-12-23 the owner chose a better hand-over from rbe/reelbox to rbe/emailtodisk, with the transcript reused, the source kept, and no second record. Declined: one shared transcriber, because then neither subsystem transcribes alone.

## Develop

node: the language skill. [ADR-0001](../adr/ADR-0001.md) rules 15 and 16: optional `origin` (`url`, `author`, `published`) and `transcriptOf`, and one record for the same media bytes. Package version `0.10.0`.

## Review

`make gates TOOLS=host` passed. security: `url` is `http` or `https`, and the target checks it. privacy: an author name moves between two subsystems on one machine. api-design: optional fields, so the contract version stays 4. observability, performance, ux-ui-design: no log, no new request, no screen.

## Release

The owner merges the pull request and sets the tag `v0.10.0`.
