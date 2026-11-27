# orgme-contract

orgme-contract is the package `@rbe/orgme-contract`: the common contract of every OrgMe subsystem, as a rule text, an OpenAPI file, TypeScript types, and the check `orgme-contract-check`.

`CLAUDE.md` is the only entry file. The skills are under `.claude/skills/`, installed from `rbe/ralfskills` by APM (see `apm.yml`; do not edit them).

Stages, in order: `r-plan`, `r-develop`, `r-review`, `r-release`. A new or vague request starts at `r-plan`. A request that names a source file, a failing test, or a roadmap defect starts at `r-develop`. Other skills: `r-record`, `r-project-report`, `r-project-setup`, `r-migrate-docs`, `r-github-pipeline`, `r-skills-review`, `r-component-upgrade`, `r-onboard`, `r-system-state-report` (say `state report`), `r-board-merge-report`, `r-board-merge`. Language skills: `r-node`, `r-shell`. Subskills `r-plan` asks and `r-review` checks: `r-security`, `r-privacy`, `r-ux-ui-design`, `r-api-design`, `r-observability`, `r-performance`. A project skill is an extra name listed here. If `CLAUDE.md` lists a project skill `<project>-<stage>`, the stage reads it after its own steps. The addendum holds only what is true for that project. There is no project skill.

This project ships as a Git tag `vX.Y.Z`. It publishes no image, no npm package, and no GitHub release.

| Product        | Value                                                                  |
| -------------- | ---------------------------------------------------------------------- |
| Package        | `@rbe/orgme-contract`, installed as `github:rbe/orgme-contract#vX.Y.Z` |
| Rule text      | `docs/adr/ADR-0001.md`                                                 |
| OpenAPI shapes | `src/contract.openapi.json`                                            |
| Check          | `bin/orgme-contract-check.mjs`, run by `make contract-check FILE=...`  |
| Default branch | `main`                                                                 |

A change of a shape changes `docs/adr/ADR-0001.md`, `src/contract.openapi.json`, `src/contract.ts`, and `src/check.mjs` in one commit. The system rule is [ADR-0025 of rbe/finanzdesk](https://github.com/rbe/finanzdesk/blob/main/docs/adr/0025-orgme-is-shell-and-core-of-subsystems.md). The pipeline facts are in `docs/pipeline-rules.md`.

The general rules, the Agents section, and the communication contract stand once, in `rules.md` of `r-project-setup`. The next line imports that file. Do not copy it here.

@.claude/skills/r-project-setup/rules.md
