---
id: H-2027-01-01-login-service
title: Rule for the login service
adrs: [ADR-0001]
skills: [r-plan, r-record, r-develop, r-node, r-review, r-security, r-privacy, r-ux-ui-design, r-api-design, r-observability, r-performance]
roadmap: [W-2027-01-01-cgy]
proposals: []
---

# Rule for the login service

## Plan

The contract says how OrgMe and each app that runs on its own sign the owner in at the login service `rbe/orgme-login`, and the package names its addresses, variables, and files. Out of scope: the code of an app, and a route in the OpenAPI file, because the login service describes its own routes.

- Question: which program signs in? Answer of the owner, 2027-01-01: "Own login service".
- Question: who signs in at a company? Answer of the owner, 2027-01-01: "One OrgMe for each person".
- rule change: [ADR-0001](../adr/ADR-0001.md): "Own login service", 2027-01-01.
- size: large, because the rule is an interface that each app follows.
- boundary: this package holds shapes and constants only. Each app owns its own routes of the sign-in, and the login service owns the sign-ins.
- security: the rule names the trust in the certificate, the form of the cookie, and the answer when the service is silent.
- privacy: no personal data.
- ux-ui-design: an app needs a link to the page of the login service, and a page that says how to start it.
- api-design: new constants, no new shape. The contract version stays 4, because the duty begins with a new variable.
- observability: none.
- performance: an app keeps an answer for 60 seconds at most.
- plan review: the rule follows the review of `rbe/orgme-login` by `r-reviewer` on the same day: the host `localhost`, the folder for reading only, and the step from `localhost` to `127.0.0.1`.

## Develop

Rule 20 of [ADR-0001](../adr/ADR-0001.md) and its reasons are new, and so are the constants in `src/contract.ts`, two tests, and a glossary row. Version 0.21.0.

- node: the language skill for the TypeScript files.
- Decided: a silent login service gives `503` and no old answer, because a sign-out must not fail without a sign. If wrong: an app is not usable while the login service is stopped.
- Decided: the sign-out is only on the page of the login service, because one place then ends every sign-in. If wrong: a sign-out needs one click more.

## Review

- security: one new trust, the certificate of the client folder. No secret in the diff.
- privacy: no personal data.
- ux-ui-design: no screen in this package.
- api-design: new exports only. No shape and no route changed.
- observability: no program changed.
- performance: no claim.

A first implementation in `rbe/orgme` proved the rule in a real browser with the image of `rbe/orgme-login`. It found one missing sentence: two tabs that sign in at the same time need a cookie each. The rule has it now.

`r-reviewer` did not read this branch. It read the rule of the login service and its fixes on the same day, and this rule repeats them for the app.

Gates: `make gates` passed after the last edit.

- plan: proven: the package names the addresses, the variables, and the files, `test/contract.test.ts`.
- plan: proven: the rule works for an app, `server/src/access/login.test.ts` of `rbe/orgme`, and a real browser.
- regression: none, this change fixes no fault.
