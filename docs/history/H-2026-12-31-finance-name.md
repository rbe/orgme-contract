---
id: H-2026-12-31-finance-name
title: The contract knows the subsystem finance
adrs: [ADR-0001]
skills: [r-plan, r-develop, r-review, r-node]
roadmap: []
proposals: []
---

# The contract knows the subsystem finance

## Plan

Rule 8 gets the name `finance` with port 4176, so that `rbe/finance` can follow the contract. Out of scope: a new rule, a new contract version, and any code of `rbe/finance`.

- The owner chose the name on 2026-12-31 on a decision card (W-37 of rbe/finanzdesk). The card said that the finance data stays in its folder.
- size: normal, because the change adds to the public interface.
- boundary: `src/contract.ts` owns the names and the ports, and each consumer reads them from there.

## Develop

r-node: the port table of the ADR, the constant, and its test changed together. The version is 0.17.0.

- Decided: port 4176, because it is the next free one after the AI service. If wrong: one more tag before the first image of `rbe/finance`.

- `finance` is also in `AI_APPS`, because that list follows the names of rule 8. The next contract upgrade of rbe/orgme-ai adds the name to its `shared/openapi.json`.

## Review

- security: a port number, no listener, no secret.
- privacy: no personal data. The file names a folder and no content of it.
- ux-ui-design: does not apply, no screen.
- api-design: one new name in the public port table. No name changed, so the contract version stays 4.
- observability: does not apply, no program starts or fails here.
- performance: does not apply, one constant.
- `r-reviewer` had two findings, both fixed: the ADR now says that only one program writes the folder, and the Develop section names the effect on `AI_APPS`.
- Gates: editorconfig, format, lint, test, integration, and coverage passed. Skipped tests: 0 in test, unknown in integration, which has no entry.
- Left alone: the old tag in the install examples of `README.md`.
- plan: proven: rule 8 names finance with port 4176, test/contract.test.ts "gives each subsystem and OrgMe a port of its own".
- plan: proven: the contract version stays 4, test/contract.test.ts "has contract version 4 in TypeScript and in the OpenAPI file".
- regression: none, this change fixes no fault.
