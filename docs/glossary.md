# Glossary

Each row is one term that the user and the agents use for one thing. `r-record` writes each row. The communication contract says when an agent reads this file.

| Term | Meaning | Path |
| --- | --- | --- |
| ADR | An architecture decision record: one file that states a rule for every change, with the reason. | `docs/adr/` |
| APM | The package tool that installs the skills from `rbe/ralfskills` into `.claude/skills/`, as `apm.yml` lists. | `apm.yml` |
| AI service | The program of `rbe/orgme-ai` that holds the AI settings and the tools of the owner; each app may ask it, and only it calls a provider (rule 18). | `src/contract.ts` |
| apiBase | The prop of each page of a UI package: the start of the URL of the API of that subsystem, without a slash at the end. | `src/ui.ts` |
| board | The files that record open work and rules: the roadmap, the ADRs, the history files, and the glossary. | `docs/` |
| check | The program `orgme-contract-check`, which prints one finding for each place where an OpenAPI file breaks a rule that it checks. | `bin/orgme-contract-check.mjs` |
| contract | The common outside shape of every OrgMe subsystem: the rules of [ADR-0001](adr/ADR-0001.md), the OpenAPI file, and the TypeScript types. | `docs/adr/ADR-0001.md` |
| contract version | The number that a subsystem reports in `contract` of `GET /health`; a change that a subsystem must follow raises it by one. | `src/contract.ts` |
| error body | The JSON body `{ "error": "<message>" }` of each answer with a status of 400 or more. | `src/contract.openapi.json` |
| finding | One line of the check: the rule number, the place in the OpenAPI file, and the text. | `src/check.mjs` |
| fixed port | The one loopback port of a subsystem, from the table of rule 8, so that no two subsystems in the pod use the same port. | `src/contract.ts` |
| health | The route `GET /health`, which answers with the name, the program version, and the contract version. | `src/contract.openapi.json` |
| job | Work that can take longer than one request; its start answers 202 with an id, and `GET /jobs/{id}` answers its state. | `src/contract.ts` |
| linked person | A person of a subsystem that the owner linked to a person of the shell; the subsystem stores the id of that person (rule 19). | `src/contract.ts` |
| login service | The program of `rbe/orgme-login` that signs the owner in; each app that runs on its own asks it whether a browser is signed in (rule 20). | `src/contract.ts` |
| OrgMe | The shell of the subsystems, in `rbe/orgme`, which starts them in one pod and mounts their UI packages. | none |
| pod | The Podman pod in which OrgMe starts the image of each subsystem, with `ORGME_SUBSYSTEM_DIR` and `ORGME_TOKEN_FILE` set. | none |
| subsystem | A program in its own repository that the owner can use without OrgMe, and that follows the contract. | `src/contract.ts` |
| subsystem dir | The data folder of a subsystem in the pod, named by `ORGME_SUBSYSTEM_DIR`. | `src/contract.ts` |
| token file | The file that `ORGME_TOKEN_FILE` names; it holds the bearer token of a subsystem, with mode `0600`. | `src/contract.ts` |
| tool | One function of a subsystem or of the AI service that `GET /tools` lists, so that an assistant can call it (rules 17 and 18). | `src/contract.ts` |
| UI package | The package of a subsystem that exports `navGroup` and `routes` for the OrgMe shell. | `src/ui.ts` |
