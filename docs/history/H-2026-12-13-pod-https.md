---
id: H-2026-12-13-pod-https
title: HTTPS for a subsystem in the pod
status: closed
adrs: [ADR-0001]
skills: [r-develop, r-node, r-record]
roadmap: []
proposals: []
---

# HTTPS for a subsystem in the pod

## Plan

`r-plan` was not invoked. On 2026-12-13 the owner ruled that a container serves HTTPS only, inside the pod too. The owner chose that OrgMe trusts the certificate file in the data folder of a subsystem. Declined: accepting any certificate on a loopback port, because it does not detect another process on that port.

## Develop

[ADR-0001](../adr/ADR-0001.md) rule 12: with `ORGME_SUBSYSTEM_DIR` set, a subsystem serves HTTPS on `127.0.0.1` with `tls/cert.pem` and `tls/key.pem` of its data folder. Contract version 3, `TLS_CERT_FILE`, `TLS_KEY_FILE`, package `0.3.0`.

## Review

`TOOLS=host make gates` passed in a cloud session with Node 22: 26 tests.

## Release

The merge of the branch `claude/project-thread-liuxgr` into `main` ships this slice.
