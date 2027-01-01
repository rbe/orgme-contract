---
id: H-2027-01-01-ai-service-tools
title: The AI service offers tools to the apps
adrs: [ADR-0001]
skills: [r-plan, r-develop, r-review, r-record, r-node, r-api-design, r-security, r-privacy]
roadmap: []
proposals: []
---

# The AI service offers tools to the apps

## Plan

Rule 18 says how an app gets and calls the tools that the owner sets in the AI service. Out of scope: the service itself (`rbe/orgme-ai`) and the assistant (`rbe/orgme`), which follow in their own pull requests.

- size: normal, because it adds to a public interface and changes few files.
- boundary: the AI service owns the servers, their keys, and the calls; an app sees only the list of rule 17 and the answer of a call, and it asks the owner before an external call.
- Question to the owner: which MCP servers stay. Answer, 2027-01-01: Web Fetch and Brave Search built in, other servers by web address, "and add "Memory" with a solution to store memory in ~/OrgMe/agent-memory".
- rule change: [ADR-0001](../adr/ADR-0001.md): "We shall move their configuration into orgme-ai.", 2027-01-01.
- security: no listener here. An external call needs the header of the owner action.
- privacy: a tool gets only the arguments of one call, and for an external tool the owner sees them first.
- ux-ui-design: no screen here.
- api-design: the list has the form of rule 17, so an app reads it with the code that it has. The addition is optional: an older service answers `404`, which is no list, so the contract version stays 4.
- observability: nothing runs here.
- performance: the list needs no connection to another program.

## Develop

`docs/adr/ADR-0001.md` rule 18, `src/contract.ts` (`AiToolAnswer`, `AI_MEMORY_DIR_VARIABLE`), and one test. The language skill is `r-node`.

- Decided: an app gets at most 30 tools, as rule 17 says for a subsystem, because a small local model does not choose well among more. If wrong: the owner must switch a server off before the next one.
- Decided: a tool of an MCP server at a host without a dot leaves `hosts` out, and its description starts with the host, because the pattern of rule 17 takes no such host and old versions of the shell check it. If wrong: a dialog that reads only `hosts` names no host.

## Review

Not invoked yet.
