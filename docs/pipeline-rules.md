# Pipeline rules

The rules of the pipeline stand once, in the skills `r-project-setup` (the Make contract) and `r-github-pipeline` (the GitHub contract). This file does not repeat them. It holds only the facts of this repository and its divergences.

## This repository

|                |                                           |
| -------------- | ----------------------------------------- |
| Package        | `@rbe/orgme-contract`                     |
| Delivery       | Git tag `vX.Y.Z`                          |
| Default branch | `main`                                    |
| Toolchain      | Node 24 in Podman                         |

## Divergences

Each entry names the shared rule, what differs, and why.

- Rule: the workflow has a publish job. Here: the workflow has no publish job, and `build` saves no artifact. Why: a consumer installs the package from a Git tag ([ADR-0001](adr/ADR-0001.md) rule 11).
- Rule: `test-changed` selects the tests from the coverage map. Here: `vitest related --run` selects them. Why: the workers of Vitest write no V8 coverage per test file.
