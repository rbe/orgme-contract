# Pipeline rules

The rules of the pipeline stand once, in the skills `r-project-setup` (the Make contract) and `r-github-pipeline` (the GitHub contract). This file does not repeat them. It holds only the facts of this repository and its divergences.

## This repository

|                |                                           |
| -------------- | ----------------------------------------- |
| Package        | `@rbe/orgme-contract`                     |
| Delivery       | Git tag `vX.Y.Z`                          |
| Default branch | `main`                                    |
| Toolchain      | Node 24 in Podman                         |

A consumer installs the package from a Git tag ([ADR-0001](adr/ADR-0001.md) rule 11). So the workflow has no publish job, and `build` saves no artifact.

`TAG_VERSION_FILE` names `package.json`. After a merge to the default branch that raises the version there, the CI job `release-tag` creates the tag `vX.Y.Z`. The tag starts no workflow.

## Divergences

None.
