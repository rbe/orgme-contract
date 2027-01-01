---
id: H-2027-01-01-linked-persons
title: A person of a subsystem links to a person of OrgMe
adrs: [ADR-0001]
skills: [r-plan, r-develop, r-review, r-node, r-security, r-privacy, r-ux-ui-design, r-api-design, r-observability, r-performance]
roadmap: []
proposals: []
---

# A person of a subsystem links to a person of OrgMe

## Plan

The contract says how a subsystem stores the id of a person of OrgMe beside its own person, and how OrgMe asks for the linked persons. Out of scope: the code in the subsystems and in OrgMe, a route that creates a person in OrgMe, and a link for the names in bank bookings.

- Question: may a person of a subsystem point to a person of OrgMe? Answer of the owner, 2027-01-01: yes, in all apps, because OrgMe is the integration shell, and each app must still run alone. This answers W-42 of rbe/orgme.
- Question: does an app link equal names on its own, suggest them, or only take a choice by hand? Answer of the owner, 2027-01-01: the app suggests, and the owner confirms.
- Facts from the code on 2027-01-01: rbe/emailtodisk keeps `people.json`, rbe/ernaehrung keeps the persons of the planner, and rbe/erechnung keeps the buyer in each invoice. rbe/finance has names only as text of a booking, rbe/reelbox has the author of a post, and rbe/dashboard and rbe/odisee26 have no persons.
- size: large, because the change adds a route to the protocol and changes the props of a UI package.
- boundary: the subsystem owns its person and the link, OrgMe owns its person, and only the OrgMe server calls `GET /persons`. The pattern is the optional route with a flag in `GET /health`, as in rules 13 and 14.
- security: the id comes from a page and from OrgMe, and has at most 200 characters. The route needs the token of rule 5.
- privacy: a page gets the id, the name, and the page path of each person of OrgMe, and nothing else. All of it stays on the machine.
- ux-ui-design: a page names a missing person of OrgMe and offers to remove the link.
- api-design: `GET /persons?id=` answers 200 with a list, empty without a link, and 400 for a missing id. Exported: `PERSONS_PATH`, `MAX_LINKED_PERSONS`, `MAX_PERSON_ID`, `LinkedPerson`, `LinkedPersons`.
- observability: not touched, the package has no running program.
- performance: the list has at most 200 persons.
- Later in rbe/orgme: ADR-0025 decision 15 and its test say that a page gets only names, ADR-2026-12-19-pr2 lists the link of a buyer as out of scope, and W-42 closes.
- plan review: the agent `r-reviewer` found 8 points. Added to rule 19: persons that are copies inside records, a route for a page of the shell, the merge and the removal of a person, the order of the list, and the limit 200 in place of 20. Corrected in rule 9: a page that shows a link may ask for the persons, and a page may store the name and the id. Corrected in Why: the sentence that OrgMe gives only names. The open answer of the owner arrived.

## Develop

Rule 19 and the new fields of rule 9 are in [ADR-0001](../adr/ADR-0001.md), in `src/contract.ts`, `src/ui.ts`, and `src/contract.openapi.json`. The check finds a break of rule 19. The version is 0.18.0. node: the language skill for the TypeScript and JavaScript files. `make coverage` and `make test-changed` passed, and the changed lines have 100 percent coverage. `r-review` runs the gates.

- Decided: a merge of two persons with two different links is refused until one link is removed, because the owner makes each link. If wrong: one more click for the owner.
- Decided: a deleted person of the shell keeps its link in the subsystem until the owner removes it, because a restored person has the same id. If wrong: a link shows a deleted person.
- Decided: the list has at most 200 persons, as the timeline has 200 items. If wrong: a longer list is cut.

## Review

security: the id has 1 to 200 characters in each route, and the route needs the token. No secret in the diff.
privacy: no log and no real data. A page gets the id, the name, and the page path of a person, and nothing else.
ux-ui-design: the package has no screen. Rule 19 says what a page shows for a deleted person.
api-design: the ADR, the OpenAPI file, the types, and the check agree on `GET /persons`.
observability: does not apply, the package has no running program.
performance: does not apply, the package reads no data at run time.
Method rule, name rule, and pattern: the new route uses the existing check of an optional route.

The agents found four faults, and each is corrected: the id had no limit in a route that stores a link, the route for a page of the shell did not say who defines it, a comment in `src/ui.ts` had the old rule, and the last changes were not committed.

Gates with `TOOLS=host`: editorconfig, format, lint, test, integration, and coverage passed. No test is skipped. Left alone: the code of the subsystems and of OrgMe, which follows in their repositories.

- plan: proven: a subsystem stores the id beside its own person, docs/adr/ADR-0001.md rule 19.
- plan: proven: OrgMe asks with `GET /persons?id=`, and the check finds a break, test/check.test.ts.
- plan: proven: the limits of the list and of the id are equal in TypeScript and in the OpenAPI file, test/contract.test.ts.
- plan: proven: the app suggests and the owner confirms, docs/adr/ADR-0001.md rule 19.
- plan: proven: a page gets the id, the name, and the page path, src/ui.ts and `make build`.

regression: none, this change fixes no fault.
