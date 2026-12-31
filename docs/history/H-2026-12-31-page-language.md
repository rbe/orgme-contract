---
id: H-2026-12-31-page-language
title: The shell gives a page its language, its margins, and the plain elements, rule 9
adrs: [ADR-0001]
skills: [r-plan, r-record, r-develop, r-node, r-review]
roadmap: []
proposals: []
---

# The shell gives a page its language, its margins, and the plain elements, rule 9

## Plan

The owner said on 2026-12-31 that all subsystems must look the same and integrate seamlessly with OrgMe, as an answer to the question whether the pages follow the language button. Rule 9 gets the prop `language`, the export `navGroups`, and one sentence on who gives the margins and the styles of plain elements. Out of scope: the pages of the subsystems, which change in their repositories.

- size: small, because it adds two optional members to the types and three facts to one rule.
- security, privacy, performance, observability: no route, no data, no message.
- ux-ui-design: two languages, `de` and `en`, as ADR-0026 of rbe/finanzdesk says.
- api-design: both members are optional, so a subsystem need not follow at once, and the contract version stays 4.

## Develop

node: the language skill. `SubsystemPageProps.language`, `SubsystemUiPackage.navGroups`, and the type `SubsystemLanguage` in `src/ui.ts`, and [ADR-0001](../adr/ADR-0001.md) rule 9. Decided: `navGroups` holds two whole groups and not a second label in each item, so an item keeps the shape of `NavItem` of @rbe/orgme-ui. If wrong: a shell reads the labels from another place. Package version `0.16.0`.

## Review

- plan: the change has the prop, the export, and the sentence, and nothing more.
- regression: none, the gates passed.

`make gates` passed. security, privacy, performance, observability: no route, no data, no message. ux-ui-design: no screen in this repository. api-design: optional members only.
