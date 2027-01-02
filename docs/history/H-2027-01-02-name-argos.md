---
id: H-2027-01-02-name-argos
title: The subsystem emailtodisk has the name argos
adrs: [ADR-0001]
skills: [r-plan, r-develop, r-node, r-review, r-release, r-record]
roadmap: []
proposals: []
---

# The subsystem emailtodisk has the name argos

## Plan

The owner asked on 2027-01-01 to rename EmailToDisk, and chose the name Argos on 2027-01-02. Rule 8 and `SUBSYSTEM_PORTS` name `argos` at port 8447 instead of `emailtodisk`. Out of scope: a new contract version, because OrgMe compares the name with its own list, as for the three new names of 2027-01-01, and the repositories that use the name. They follow in their own pull requests: `rbe/argos`, `rbe/orgme-ai`, `rbe/orgme-login`, and `rbe/orgme`. That of `rbe/orgme` also adds the name to `make move-names`. Until then the command moves only the three earlier names.

- size: normal, because a public name of the package and a rule in force change.
- boundary: this package owns the list of names and ports. Each subsystem and OrgMe read it from here.
- rule change: [ADR-0001](../adr/ADR-0001.md): "Argos", 2027-01-02.

## Develop

`r-node` was used. `src/contract.ts`, its test, and rule 8 changed together. The version is 0.22.0.

## Review

All six gates passed on this machine with `TOOLS=host` after the last edit, and no test was skipped.

- security: no listener, secret, or input changes. The port stays 8447 on loopback.
- privacy: no personal data in the diff.
- ux-ui-design: no screen.
- api-design: a consumer that uses the key `emailtodisk` of `SUBSYSTEM_PORTS` no longer compiles and must use `argos`. An old name in stored data, a Makefile, or a text fails only when the program runs, so each repository is searched for it.
- observability: no message changes.
- performance: no data path changes.
- r-reviewer: 5 findings, all corrected: the condition for `make move-names`, this line, the consumers that do not fail at compile time, the current repository name in two reasons, and the table.
- regression: none, no code was wrong.
- plan: proven: the list has `argos` at 8447, `test/contract.test.ts`.
