# orgme-contract

The common contract of every OrgMe subsystem. A subsystem is a program in its own repository that OrgMe shows as one group of its sidebar. The rules are in [ADR-0001](docs/adr/ADR-0001.md).

| Part                           | What it holds                                                                 |
| ------------------------------ | ----------------------------------------------------------------------------- |
| `docs/adr/ADR-0001.md`         | The rules: health, error body, jobs, token file, ports, UI package, the check |
| `src/contract.openapi.json`    | `GET /health`, `GET /jobs/{id}`, the bodies, and the bearer scheme as OpenAPI |
| `src/contract.ts`              | The same bodies as TypeScript types, the contract version, the ports          |
| `src/ui.ts`                    | The exports of a UI package                                                   |
| `bin/orgme-contract-check.mjs` | The check of a `shared/openapi.json`                                          |

## Use

```sh
npm install github:rbe/orgme-contract#v0.1.0
npx orgme-contract-check shared/openapi.json
```

The check prints one line for each break of the contract and exits with `1`. It exits with `0` when the file follows the contract, and with `2` when it cannot read the file as JSON.

A repository without Node runs the check in the Node image:

```sh
podman run --rm -v "$PWD":/work:Z -w /work docker.io/library/node:24-bookworm-slim \
  npx --yes github:rbe/orgme-contract#v0.1.0 shared/openapi.json
```

```ts
import { CONTRACT_VERSION, SUBSYSTEM_PORTS, type Health, type JobState } from "@rbe/orgme-contract";
```

## Develop

`make gates` runs the six gates. `make contract-check FILE=<path>` checks one OpenAPI file. `make help` lists every target.
