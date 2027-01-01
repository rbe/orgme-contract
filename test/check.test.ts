// id: ADR-0001
// Proves rules 2, 3, 4, 7, 10, 13, 14, 15, 16, 17, and 19 of docs/adr/ADR-0001.md: the check finds
// each break of the contract and finds nothing in a file that follows it.
import { describe, expect, it } from "vitest";
import contract from "../src/contract.openapi.json" with { type: "json" };
import { checkOpenApi, formatFinding } from "../src/check.mjs";

type Doc = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any

/** A fresh copy of the contract file, so that a test can break one part. */
function contractCopy(): Doc {
  return structuredClone(contract) as Doc;
}

function texts(doc: Doc): string[] {
  return checkOpenApi(doc).map(formatFinding);
}

const errorBody = {
  description: "Error",
  content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorBody" } } },
};

describe("checkOpenApi on the contract file", () => {
  it("finds nothing in src/contract.openapi.json", () => {
    expect(texts(contractCopy())).toEqual([]);
  });

  it("finds nothing when a route starts a job with 202 and the job id", () => {
    const doc = contractCopy();
    doc.paths["/download"] = {
      post: {
        responses: {
          "202": {
            description: "Started",
            content: {
              "application/json": { schema: { $ref: "#/components/schemas/JobStarted" } },
            },
          },
          "400": errorBody,
        },
      },
    };
    expect(texts(doc)).toEqual([]);
  });
});

describe("checkOpenApi rule 2: health", () => {
  it("finds a missing GET /health", () => {
    const doc = contractCopy();
    delete doc.paths["/health"];
    expect(texts(doc)).toEqual(["GET /health: is missing (ADR-0001 rule 2)"]);
  });

  it("finds a health body without contract", () => {
    const doc = contractCopy();
    doc.components.schemas.Health.required = ["name", "version"];
    expect(texts(doc)).toEqual(['GET /health 200: does not require "contract" (ADR-0001 rule 2)']);
  });

  it("finds a contract field that is not an integer", () => {
    const doc = contractCopy();
    doc.components.schemas.Health.properties.contract = { type: "string" };
    expect(texts(doc)).toEqual([
      'GET /health 200: "contract" is not of type integer (ADR-0001 rule 2)',
    ]);
  });
});

describe("checkOpenApi rule 3: error body", () => {
  it("finds an error answer with message in place of error", () => {
    const doc = contractCopy();
    doc.paths["/invoices"] = {
      post: {
        responses: {
          "200": { description: "OK" },
          "400": {
            description: "Bad",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["message"],
                  properties: { message: { type: "string" } },
                },
              },
            },
          },
        },
      },
    };
    expect(texts(doc)).toEqual(['POST /invoices 400: does not require "error" (ADR-0001 rule 3)']);
  });

  it("finds an error answer without a JSON body", () => {
    const doc = contractCopy();
    doc.paths["/jobs/{id}"].get.responses["500"] = { description: "Failed" };
    expect(texts(doc)).toEqual(["GET /jobs/{id} 500: has no JSON error body (ADR-0001 rule 3)"]);
  });
});

describe("checkOpenApi rule 4: jobs", () => {
  function withStartRoute(doc: Doc, schema: Doc): Doc {
    doc.paths["/transcribe"] = {
      post: {
        responses: {
          "202": { description: "Started", content: { "application/json": { schema } } },
        },
      },
    };
    return doc;
  }

  it("finds a 202 answer without the job id", () => {
    const doc = withStartRoute(contractCopy(), { type: "object", properties: {} });
    expect(texts(doc)).toEqual(['POST /transcribe 202: does not require "id" (ADR-0001 rule 4)']);
  });

  it("finds a missing state route when a route answers 202", () => {
    const doc = withStartRoute(contractCopy(), { $ref: "#/components/schemas/JobStarted" });
    delete doc.paths["/jobs/{id}"];
    expect(texts(doc)).toEqual([
      "GET /jobs/{id}: is missing, but a route answers 202 (ADR-0001 rule 4)",
    ]);
  });

  it("finds a state route without 404 and with other states", () => {
    const doc = withStartRoute(contractCopy(), { $ref: "#/components/schemas/JobStarted" });
    delete doc.paths["/jobs/{id}"].get.responses["404"];
    doc.components.schemas.JobState.properties.state.enum = ["pending", "running", "done"];
    expect(texts(doc)).toEqual([
      "GET /jobs/{id}: has no 404 answer for an unknown id (ADR-0001 rule 4)",
      'GET /jobs/{id} 200: "state" is not one of queued, running, done, failed (ADR-0001 rule 4)',
    ]);
  });

  it("finds a state body without progress", () => {
    const doc = withStartRoute(contractCopy(), { $ref: "#/components/schemas/JobStarted" });
    doc.components.schemas.JobState.required = ["id", "state", "result", "error"];
    expect(texts(doc)).toEqual([
      'GET /jobs/{id} 200: does not require "progress" (ADR-0001 rule 4)',
    ]);
  });

  it("asks for no state route when no route answers 202", () => {
    const doc = contractCopy();
    delete doc.paths["/jobs/{id}"];
    expect(texts(doc)).toEqual([]);
  });
});

describe("checkOpenApi rule 7: OpenAPI and bearer token", () => {
  it("finds a file without a bearer scheme", () => {
    const doc = contractCopy();
    delete doc.components.securitySchemes;
    expect(texts(doc)).toEqual([
      "components.securitySchemes: has no scheme of type http and scheme bearer (ADR-0001 rule 7)",
    ]);
  });

  it("finds an operation that opts out of the token", () => {
    const doc = contractCopy();
    doc.paths["/health"].get.security = [];
    expect(texts(doc)).toEqual([
      "GET /health: does not require the bearer token (ADR-0001 rule 7)",
    ]);
  });

  it("finds a file that is not OpenAPI 3", () => {
    const doc = contractCopy();
    doc.openapi = "2.0";
    expect(texts(doc)).toEqual(["openapi: is not an OpenAPI 3 version (ADR-0001 rule 7)"]);
  });

  it("finds a document that is not an object", () => {
    expect(checkOpenApi([] as unknown as Doc)).toEqual([
      { rule: 7, where: "document", text: "is not a JSON object" },
    ]);
  });
});

describe("checkOpenApi rule 13: search", () => {
  it("finds nothing when a subsystem has no search", () => {
    const doc = contractCopy();
    delete doc.paths["/search"];
    delete doc.components.schemas.Health.properties.search;
    expect(texts(doc)).toEqual([]);
  });

  it("finds a health body with search but no GET /search", () => {
    const doc = contractCopy();
    delete doc.paths["/search"];
    expect(texts(doc)).toEqual([
      'GET /search: is missing, but GET /health has "search" (ADR-0001 rule 13)',
    ]);
  });

  it("finds a GET /search that health does not announce", () => {
    const doc = contractCopy();
    delete doc.components.schemas.Health.properties.search;
    expect(texts(doc)).toEqual(['GET /health 200: has no property "search" (ADR-0001 rule 13)']);
  });

  it("finds a search without q, without 400, and a hit without href", () => {
    const doc = contractCopy();
    doc.paths["/search"].get.parameters = [];
    delete doc.paths["/search"].get.responses["400"];
    doc.components.schemas.SearchHit.required = ["title", "text"];
    expect(texts(doc)).toEqual([
      "GET /search: has no query parameter q (ADR-0001 rule 13)",
      "GET /search: has no 400 answer for an empty q (ADR-0001 rule 13)",
      'GET /search 200 hits[]: does not require "href" (ADR-0001 rule 13)',
    ]);
  });
});

describe("checkOpenApi rule 19: linked persons", () => {
  it("finds nothing when a subsystem links no persons", () => {
    const doc = contractCopy();
    delete doc.paths["/persons"];
    delete doc.components.schemas.Health.properties.persons;
    expect(texts(doc)).toEqual([]);
  });

  it("finds a health body with persons but no GET /persons", () => {
    const doc = contractCopy();
    delete doc.paths["/persons"];
    expect(texts(doc)).toEqual([
      'GET /persons: is missing, but GET /health has "persons" (ADR-0001 rule 19)',
    ]);
  });

  it("finds a route without id, without 400, and a person without href", () => {
    const doc = contractCopy();
    doc.paths["/persons"].get.parameters = [];
    delete doc.paths["/persons"].get.responses["400"];
    doc.components.schemas.LinkedPerson.required = ["title", "text"];
    expect(texts(doc)).toEqual([
      "GET /persons: has no query parameter id (ADR-0001 rule 19)",
      "GET /persons: has no 400 answer for a missing id (ADR-0001 rule 19)",
      'GET /persons 200 persons[]: does not require "href" (ADR-0001 rule 19)',
    ]);
  });
});

describe("checkOpenApi rule 14: timeline", () => {
  it("finds nothing when a subsystem has no timeline", () => {
    const doc = contractCopy();
    delete doc.paths["/timeline"];
    delete doc.components.schemas.Health.properties.timeline;
    expect(texts(doc)).toEqual([]);
  });

  it("finds a health body with timeline but no GET /timeline", () => {
    const doc = contractCopy();
    delete doc.paths["/timeline"];
    expect(texts(doc)).toEqual([
      'GET /timeline: is missing, but GET /health has "timeline" (ADR-0001 rule 14)',
    ]);
  });

  it("finds a GET /timeline that health does not announce", () => {
    const doc = contractCopy();
    delete doc.components.schemas.Health.properties.timeline;
    expect(texts(doc)).toEqual(['GET /health 200: has no property "timeline" (ADR-0001 rule 14)']);
  });

  it("finds a timeline without to, without 400, and an item without date", () => {
    const doc = contractCopy();
    doc.paths["/timeline"].get.parameters = [{ name: "from", in: "query" }];
    delete doc.paths["/timeline"].get.responses["400"];
    doc.components.schemas.TimelineItem.required = ["title", "text", "href"];
    expect(texts(doc)).toEqual([
      "GET /timeline: has no query parameter to (ADR-0001 rule 14)",
      "GET /timeline: has no 400 answer for a wrong date (ADR-0001 rule 14)",
      'GET /timeline 200 items[]: does not require "date" (ADR-0001 rule 14)',
    ]);
  });

  it("finds a timeline body without the list of items", () => {
    const doc = contractCopy();
    doc.components.schemas.TimelineItems.required = [];
    expect(texts(doc)).toEqual(['GET /timeline 200: does not require "items" (ADR-0001 rule 14)']);
  });
});

describe("checkOpenApi rule 15: export", () => {
  it("finds nothing when a subsystem has no export", () => {
    const doc = contractCopy();
    delete doc.paths["/export"];
    delete doc.components.schemas.Health.properties.export;
    expect(texts(doc)).toEqual([]);
  });

  it("finds a health body with export but no GET /export", () => {
    const doc = contractCopy();
    delete doc.paths["/export"];
    expect(texts(doc)).toEqual([
      'GET /export: is missing, but GET /health has "export" (ADR-0001 rule 15)',
    ]);
  });

  it("finds an export without path and a file without href", () => {
    const doc = contractCopy();
    doc.paths["/export"].get.parameters = [];
    doc.components.schemas.ExportFile.required = ["name", "size"];
    expect(texts(doc)).toEqual([
      "GET /export: has no query parameter path (ADR-0001 rule 15)",
      'GET /export 200 files[]: does not require "href" (ADR-0001 rule 15)',
    ]);
  });
});

describe("checkOpenApi rule 16: import", () => {
  it("finds nothing when a subsystem has no import", () => {
    const doc = contractCopy();
    delete doc.paths["/import"];
    delete doc.paths["/import/{id}/files/{name}"];
    delete doc.paths["/import/{id}/done"];
    delete doc.components.schemas.Health.properties.import;
    expect(texts(doc)).toEqual([]);
  });

  it("finds a health body with import but no import route", () => {
    const doc = contractCopy();
    delete doc.paths["/import"];
    delete doc.paths["/import/{id}/files/{name}"];
    delete doc.paths["/import/{id}/done"];
    expect(texts(doc)).toEqual([
      'POST /import: is missing, but GET /health has "import" (ADR-0001 rule 16)',
    ]);
  });

  it("finds import routes that health does not announce", () => {
    const doc = contractCopy();
    delete doc.components.schemas.Health.properties.import;
    expect(texts(doc)).toEqual(['GET /health 200: has no property "import" (ADR-0001 rule 16)']);
  });

  it("finds a missing step, a missing status, and a done body without href", () => {
    const doc = contractCopy();
    delete doc.paths["/import/{id}/files/{name}"];
    delete doc.paths["/import"].post.responses["201"];
    doc.components.schemas.ImportDone.required = ["title"];
    expect(texts(doc)).toEqual([
      "POST /import: has no 201 answer (ADR-0001 rule 16)",
      "PUT /import/{id}/files/{name}: is missing (ADR-0001 rule 16)",
      'POST /import/{id}/done 200: does not require "href" (ADR-0001 rule 16)',
    ]);
  });
});

describe("checkOpenApi rule 17: tools", () => {
  it("finds nothing when a subsystem has no tools", () => {
    const doc = contractCopy();
    delete doc.paths["/tools"];
    delete doc.components.schemas.Health.properties.tools;
    expect(texts(doc)).toEqual([]);
  });

  it("finds a health body with tools but no GET /tools", () => {
    const doc = contractCopy();
    delete doc.paths["/tools"];
    expect(texts(doc)).toEqual([
      'GET /tools: is missing, but GET /health has "tools" (ADR-0001 rule 17)',
    ]);
  });

  it("finds a tool without kind and with an input that is not an object", () => {
    const doc = contractCopy();
    doc.components.schemas.Tool.required = [
      "name",
      "description",
      "input",
      "method",
      "path",
      "external",
    ];
    doc.components.schemas.Tool.properties.input = { type: "string" };
    expect(texts(doc)).toEqual([
      'GET /tools 200 tools[]: does not require "kind" (ADR-0001 rule 17)',
      'GET /tools 200 tools[]: "input" is not of type object (ADR-0001 rule 17)',
    ]);
  });
});

// id: ADR-0001
describe("checkOpenApi rule 15: the whole export answer", () => {
  it("finds a file without size, a body without title, and a missing 404", () => {
    const doc = contractCopy();
    doc.components.schemas.ExportFile.required = ["name", "href"];
    doc.components.schemas.ExportRecord.required = ["files"];
    delete doc.paths["/export"].get.responses["404"];
    expect(texts(doc)).toEqual([
      "GET /export: has no 404 answer for an unknown record (ADR-0001 rule 15)",
      'GET /export 200: does not require "title" (ADR-0001 rule 15)',
      'GET /export 200 files[]: does not require "size" (ADR-0001 rule 15)',
    ]);
  });
});

// id: ADR-0001
describe("checkOpenApi rule 16: the body of done", () => {
  it("finds a done body without title", () => {
    const doc = contractCopy();
    doc.components.schemas.ImportDone.required = ["href"];
    expect(texts(doc)).toEqual([
      'POST /import/{id}/done 200: does not require "title" (ADR-0001 rule 16)',
    ]);
  });
});

// id: ADR-0001
describe("checkOpenApi rule 4: the types of progress and error", () => {
  const jobFields = (progress: Doc, error: Doc) => {
    const doc = contractCopy();
    // The check reads the job route only when a route starts a job.
    const id = { "application/json": { schema: { $ref: "#/components/schemas/JobStarted" } } };
    doc.paths["/download"] = {
      post: { responses: { "202": { description: "Started", content: id } } },
    };
    Object.assign(doc.components.schemas.JobState.properties, { progress, error });
    return texts(doc);
  };
  const where = "GET /jobs/{id} 200:";

  it("finds wrong types", () => {
    expect(jobFields({ type: "string" }, { type: "object" })).toEqual([
      `${where} "progress" is not of type number or null (ADR-0001 rule 4)`,
      `${where} "error" is not of type string or null (ADR-0001 rule 4)`,
    ]);
    expect(jobFields({ type: ["number", "string"] }, {})).toEqual([
      `${where} "progress" is not of type number or null (ADR-0001 rule 4)`,
      `${where} "error" is not of type string or null (ADR-0001 rule 4)`,
    ]);
  });

  it("takes nullable and anyOf as a form of null", () => {
    expect(
      jobFields(
        { type: "number", nullable: true },
        { anyOf: [{ type: "string" }, { type: "null" }] },
      ),
    ).toEqual([]);
  });
});

// id: ADR-0001
describe("checkOpenApi: query parameters of the path item", () => {
  it("counts them for the operation", () => {
    const doc = contractCopy();
    for (const path of ["/search", "/timeline", "/export"]) {
      doc.paths[path].parameters = doc.paths[path].get.parameters;
      delete doc.paths[path].get.parameters;
    }
    expect(texts(doc)).toEqual([]);
  });
});
