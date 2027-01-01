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
- api-design: three keys of `SUBSYSTEM_PORTS` and three values of `SubsystemName` change. `AiApp` and `AI_APPS` follow. TypeScript code with an old name does not compile with the new version. An old name in stored data, in a Makefile, or in a text fails only at run time, so the pull request of each consumer searches for it.
- A condition for `rbe/orgme`: its pull request brings the command that moves the data folders, the subsystem list, and the switches and client folders of the AI service.
- observability: nothing runs here.
- performance: no data is read.

## Develop

`docs/adr/ADR-0001.md` rule 8, `src/contract.ts`, and its test. The package version is 0.19.0. The language skill is `r-node`.

- Decided: the contract version stays 4, because OrgMe already refuses an old image by its name (`isHealthBody` of `rbe/orgme`), and version 5 would make four subsystems with the same name release again. Rule 1 says this now. If wrong: a later version 5 corrects it.

## Review

All six gates passed on this machine with `TOOLS=host`. No test was skipped. `make integration` runs nothing here, because `make test` runs every test.

- security: a name is no secret, and no listener changes.
- privacy: no personal data in the diff.
- ux-ui-design: no screen in the diff.
- api-design: the keys and values change as planned, and no internal name is exported.
- observability: no program in the diff.
- performance: no data is read.
- r-reviewer: five findings, all fixed here. Rule 1 says that a new name does not raise the version. The ADR says which stored data uses the name and who moves it. The line api-design names `AiApp` and the places that fail at run time. The table names the old names. The missing line `rule change:` stays open, because the owner has not written words about this rule here. So the merge waits for the owner.
- regression: none, this change fixes no fault.
- plan: proven: the contract names `odisee`, `bookmarks`, and `foodie` with the old ports, `test/contract.test.ts` compares the whole object.
- plan: proven: the package version is 0.19.0, `package.json` and `package-lock.json`.
- plan: proven: no old name is left outside the text about the rename, `git grep` over the repository.

Left alone: the other repositories.
