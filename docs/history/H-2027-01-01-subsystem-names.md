---
id: H-2027-01-01-subsystem-names
title: Three subsystems have new names
adrs: [ADR-0001]
skills: [r-plan, r-develop, r-review, r-record, r-node, r-api-design]
roadmap: []
proposals: []
---

# Three subsystems have new names

## Plan

Rule 8 and `SUBSYSTEM_PORTS` name the subsystems `odisee`, `bookmarks`, and `foodie`. Before, the names were `odisee26`, `dashboard`, and `ernaehrung`. The ports stay. Out of scope: the three subsystems, `rbe/orgme-ai`, `rbe/erechnung`, and `rbe/orgme`, which follow in their own pull requests.

- size: normal, because it changes a public interface and few files.
- boundary: this package owns the names and the ports; each subsystem and OrgMe read them from here.
- security: no listener, no secret.
- privacy: no personal data.
- ux-ui-design: no screen.
- api-design: three keys of `SUBSYSTEM_PORTS` and three values of `SubsystemName` change. A consumer that writes an old name does not compile with the new version.
- observability: nothing runs here.
- performance: no data is read.

## Develop

`docs/adr/ADR-0001.md` rule 8, `src/contract.ts`, and its test. The package version is 0.19.0. The language skill is `r-node`.

- Decided: the contract version stays 4, because nothing changes for the other subsystems, and a renamed subsystem answers its new name in `GET /health`. If wrong: an old image of a renamed subsystem shows the right contract version, and only its name tells it from a new one.

## Review

Not invoked yet.
