# orgme-contract

orgme-contract is the package `@rbe/orgme-contract`: the common contract of every OrgMe subsystem, as a rule text, an OpenAPI file, TypeScript types, and the check `orgme-contract-check`.

This project ships as a Git tag `vX.Y.Z`. It publishes no image, no npm package, and no GitHub release.

| Product        | Value                                                                  |
| -------------- | ---------------------------------------------------------------------- |
| Package        | `@rbe/orgme-contract`, installed as `github:rbe/orgme-contract#vX.Y.Z` |
| Rule text      | `docs/adr/ADR-0001.md`                                                 |
| OpenAPI shapes | `src/contract.openapi.json`                                            |
| Check          | `bin/orgme-contract-check.mjs`, run by `make contract-check FILE=...`  |
| Default branch | `main`                                                                 |

A change of a shape changes `docs/adr/ADR-0001.md`, `src/contract.openapi.json`, `src/contract.ts`, and `src/check.mjs` in one commit. The system rule is [ADR-0025 of rbe/finanzdesk](https://github.com/rbe/finanzdesk/blob/main/docs/adr/0025-orgme-is-shell-and-core-of-subsystems.md). The pipeline facts are in `docs/pipeline-rules.md`.

@.claude/skills/r-project-setup/rules.md
