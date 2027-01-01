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
- Question: does an app link equal names on its own, suggest them, or only take a choice by hand? Asked on 2027-01-01, no answer yet. The text follows the recommended option: the app suggests, and the owner confirms.
- Facts from the code on 2027-01-01: rbe/emailtodisk keeps `people.json`, rbe/ernaehrung keeps the persons of the planner, and rbe/erechnung keeps the buyer in each invoice. rbe/finance has names only as text of a booking, rbe/reelbox has the author of a post, and rbe/dashboard and rbe/odisee26 have no persons.
- size: large, because the change adds a route to the protocol and changes the props of a UI package.
- boundary: the subsystem owns its person and the link, OrgMe owns its person, and only the OrgMe server calls `GET /persons`. The pattern is the optional route with a flag in `GET /health`, as in rules 13 and 14.
- security: the id comes from a page and from OrgMe, and has at most 200 characters. The route needs the token of rule 5.
- privacy: a page gets the id, the name, and the page path of each person of OrgMe, and nothing else. All of it stays on the machine.
- ux-ui-design: a page names a missing person of OrgMe and offers to remove the link.
- api-design: `GET /persons?id=` answers 200 with a list, empty without a link, and 400 for a missing id. Exported: `PERSONS_PATH`, `MAX_LINKED_PERSONS`, `MAX_PERSON_ID`, `LinkedPerson`, `LinkedPersons`.
- observability: not touched, the package has no running program.
- performance: the list has at most 20 persons.

## Develop

Not invoked yet.

## Review

Not invoked yet.
