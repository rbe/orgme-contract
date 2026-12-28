---
id: H-2026-12-28-no-ask-ai-prop
title: A page gets no AI from the shell any more
adrs: [ADR-0001]
skills: [r-plan, r-record, r-develop, r-node, r-review]
roadmap: []
proposals: []
---

# A page gets no AI from the shell any more

## Plan

This is part of slice 3 of the plan P-2026-12-26-6tg of rbe/finanzdesk. The food planner of rbe/ernaehrung now asks the AI service of rule 18 itself, so nothing needs the prop `askAi`. Declined: keep the prop as a second way, because then two places could answer with two different AI settings.

## Develop

node: the language skill. [ADR-0001](../adr/ADR-0001.md) rule 9 and its reason, `AiQuestion` and `askAi` in `src/ui.ts`, and the export in `src/index.ts`. The prop was optional, so the contract version stays 4. Package version `0.15.0`. A shell that still gives the prop must drop it when it moves to `0.15.0`.

## Review

- security: the change removes a way to the AI and adds none.
- privacy: a page gets less from the shell than before.
- ux-ui-design: no page in this repository.
- api-design: an optional prop leaves the types. `src/contract.openapi.json` and `src/contract.ts` do not change, and the contract version stays 4. The only user, rbe/ernaehrung, asks the AI service since version 1.4.0.
- observability: no program starts here.
- performance: no code runs here.

The six gates passed. No finding.
