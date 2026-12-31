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

- The owner chose the name on 2026-12-31 (W-37 of rbe/finanzdesk).
- size: normal, because the change adds to the public interface.
- boundary: `src/contract.ts` owns the names and the ports, and each consumer reads them from there.

## Develop

r-node: the port table of the ADR, the constant, and its test changed together. The version is 0.17.0.

- Decided: port 4176, because it is the next free one after the AI service. If wrong: one more tag before the first image of `rbe/finance`.

## Review

Not invoked yet.
