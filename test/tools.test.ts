// id: ADR-0001
// Proves rule 17 of docs/adr/ADR-0001.md: toolListProblems names each break of
// a body of GET /tools, and toolRequest builds the request of one tool call.
import { describe, expect, it } from "vitest";
import contract from "../src/contract.openapi.json" with { type: "json" };
import {
  MAX_TOOL_HOSTS,
  MAX_TOOLS,
  TOOL_HOST_PATTERN,
  type Tool,
  toolListProblems,
  toolPathArguments,
  toolRequest,
} from "../src/index.ts";

const transcript: Tool = {
  name: "read_transcript",
  description: "The transcript of one media file.",
  input: {
    type: "object",
    required: ["path"],
    properties: { path: { type: "string" } },
  },
  method: "GET",
  path: "/transcripts/text",
  kind: "read",
  external: false,
};

const jobState: Tool = {
  ...transcript,
  name: "job_state",
  input: { type: "object", required: ["id"], properties: { id: { type: "string" } } },
  path: "/jobs/{id}",
};

describe("toolListProblems", () => {
  it("finds nothing in a list that follows rule 17", () => {
    expect(toolListProblems({ tools: [transcript, jobState] })).toEqual([]);
    expect(toolListProblems({ tools: [] })).toEqual([]);
  });

  it("takes a tool of the AI service, which rule 18 puts below /tools", () => {
    const search: Tool = {
      name: "brave_search",
      description: "Searches the web.",
      input: { type: "object", required: ["query"], properties: { query: { type: "string" } } },
      method: "POST",
      path: "/tools/brave_search",
      kind: "read",
      external: true,
      hosts: ["api.search.brave.com"],
    };
    expect(toolListProblems({ tools: [search] })).toEqual([]);
    expect(toolRequest(search, { query: "a word" })).toEqual({
      method: "POST",
      path: "/tools/brave_search",
      body: { query: "a word" },
    });
  });

  it("finds a body without a list", () => {
    expect(toolListProblems({})).toEqual(["the body has no list tools"]);
    expect(toolListProblems(null)).toEqual(["the body has no list tools"]);
  });

  it("finds each wrong field of a tool", () => {
    const broken = {
      name: "Read-Transcript",
      description: "",
      input: { type: "string" },
      method: "PATCH",
      path: "transcripts",
      kind: "change",
      external: "no",
    };
    expect(toolListProblems({ tools: [broken] })).toEqual([
      "tools[0].name does not match ^[a-z][a-z0-9_]{0,39}$",
      "tools[0].description is not a text of 1 to 1000 characters",
      "tools[0].input is not a JSON Schema of type object",
      "tools[0].method is not one of GET, POST, PUT, DELETE",
      "tools[0].path does not start with /",
      "tools[0].kind is not one of read, write, delete",
      "tools[0].external is not a boolean",
    ]);
  });

  it("finds a path argument that the input does not require", () => {
    const tool = { ...jobState, input: { type: "object", properties: {} } };
    expect(toolListProblems({ tools: [tool] })).toEqual(['tools[0].input does not require "id"']);
  });

  it("takes the hosts of an external tool", () => {
    const sync = { ...transcript, external: true, hosts: ["instagram.com"] };
    expect(toolListProblems({ tools: [sync] })).toEqual([]);
  });

  it("finds hosts on a tool that is not external", () => {
    const tool = { ...transcript, hosts: ["instagram.com"] };
    expect(toolListProblems({ tools: [tool] })).toEqual([
      "tools[0].hosts is only for a tool with external true",
    ]);
  });

  it("finds hosts that are no list of 1 to 10 host names", () => {
    const eleven = Array.from({ length: MAX_TOOL_HOSTS + 1 }, (_, i) => `h${i}.example`);
    for (const hosts of ["instagram.com", [], [7], ["https://instagram.com"], ["a.b:443"], eleven])
      expect(toolListProblems({ tools: [{ ...transcript, external: true, hosts }] })).toEqual([
        "tools[0].hosts is not a list of 1 to 10 host names",
      ]);
  });

  it("has the same host form in TypeScript and in the OpenAPI file", () => {
    const { hosts } = contract.components.schemas.Tool.properties;
    expect(hosts.maxItems).toBe(MAX_TOOL_HOSTS);
    expect(hosts.items.pattern).toBe(TOOL_HOST_PATTERN.source);
  });

  it("finds a name twice and a list that is too long", () => {
    const tools = Array.from({ length: MAX_TOOLS + 1 }, (_, i) => ({
      ...transcript,
      name: `t${i}`,
    }));
    tools[1].name = "t0";
    expect(toolListProblems({ tools })).toEqual([
      `the list has more than ${MAX_TOOLS} tools`,
      'the name "t0" is in the list twice',
    ]);
  });

  it("has the most tools in TypeScript and in the OpenAPI file", () => {
    expect(MAX_TOOLS).toBe(contract.components.schemas.ToolList.properties.tools.maxItems);
  });
});

describe("toolRequest", () => {
  it("puts a path argument into the path, percent-encoded", () => {
    expect(toolPathArguments("/jobs/{id}/files/{name}")).toEqual(["id", "name"]);
    expect(toolRequest(jobState, { id: "a b/c" })).toEqual({
      method: "GET",
      path: "/jobs/a%20b%2Fc",
      body: undefined,
    });
  });

  it("sends the other arguments of GET as query parameters", () => {
    expect(toolRequest(transcript, { path: "x/Talk.mp4", limit: 3, gone: undefined })).toEqual({
      method: "GET",
      path: "/transcripts/text?path=x%2FTalk.mp4&limit=3",
      body: undefined,
    });
  });

  it("sends the arguments of POST as the JSON body", () => {
    const transcribe: Tool = { ...transcript, method: "POST", path: "/jobs/transcribe" };
    expect(toolRequest(transcribe, { path: "Talk.mp4", model: "small" })).toEqual({
      method: "POST",
      path: "/jobs/transcribe",
      body: { path: "Talk.mp4", model: "small" },
    });
  });

  it("throws when a path argument is missing", () => {
    expect(() => toolRequest(jobState, {})).toThrow(
      'The argument "id" of the tool job_state is missing.',
    );
  });
});

// id: ADR-0001
describe("toolRequest with a path argument that names another route", () => {
  it.each(["", ".", ".."])("refuses %j", (id) => {
    expect(() => toolRequest(jobState, { id })).toThrow(
      `The argument "id" of the tool ${jobState.name} is not a path part.`,
    );
  });

  it("keeps a name that only contains dots", () => {
    expect(toolRequest(jobState, { id: "..." }).path).toBe("/jobs/...");
  });
});
