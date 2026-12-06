---
id: H-2026-12-06-node-runner-and-glossary
title: Node runs through the RalfSkills runner, and the glossary
status: started
adrs: [ADR-0001]
skills: [r-develop, r-node, r-review, r-record]
roadmap: []
proposals: []
---

# Node runs through the RalfSkills runner, and the glossary

## Plan

`r-plan` was not invoked. On 6 December 2026 the owner asked to fix the adoption report findings. The own `NODE_RUN` of the Makefile did not carry `PODMAN_NET_ARGS`. Its host-mode block used `ifeq ($(TOOLS),host)`, not `$(value TOOLS)`. The project had no `docs/glossary.md`.

## Develop

The Makefile runs Node through `$(NODE)` of `node.mk`, and keeps no own `NODE_RUN`, `NODE_VERSION`, `NODE_IMAGE`, or host-mode block. `node.mk` has the host mode with `$(value TOOLS)`. `docs/glossary.md` has 18 rows, taken from [ADR-0001](../adr/ADR-0001.md) and `src/`.

## Review

`make gates` passed in Podman mode in a cloud session on 6 December 2026: editorconfig, format, lint, test with 25 tests, integration, and coverage. The log shows `PODMAN_NET_ARGS` in each `podman run` of Node. The change adds no listener, no secret, and no personal data.

## Release

Not invoked yet.
