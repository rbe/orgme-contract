// id: ADR-0001
// Proves rules 1, 4, 5, 6, 8, 12, 13, 14, 15, 16, 18, and 19 of docs/adr/ADR-0001.md: the TypeScript
// constants match the ADR and the OpenAPI file.
import { describe, expect, it } from "vitest";
import contract from "../src/contract.openapi.json" with { type: "json" };
import {
  AI_APPS,
  AI_ERROR_STATUS,
  AI_SERVICE,
  CONTRACT_VERSION,
  JOB_STATES,
  LOGIN_ANSWER_SECONDS,
  LOGIN_PATHS,
  LOGIN_SERVICE,
  MAX_EXPORT_FILES,
  MAX_LINKED_PERSONS,
  MAX_PERSON_ID,
  MAX_SEARCH_HITS,
  MAX_TIMELINE_ITEMS,
  ORGME_PORTS,
  SUBSYSTEM_DIR_VARIABLE,
  SUBSYSTEM_PORTS,
  TLS_CERT_FILE,
  TLS_KEY_FILE,
  TOKEN_FILE_NAME,
  TOKEN_FILE_VARIABLE,
  isPlainFileName,
} from "../src/index.ts";

describe("contract constants", () => {
  it("has contract version 4 in TypeScript and in the OpenAPI file", () => {
    expect(CONTRACT_VERSION).toBe(4);
    expect(contract.info.version).toBe(String(CONTRACT_VERSION));
  });

  it("has the same job states in TypeScript and in the OpenAPI file", () => {
    expect([...JOB_STATES]).toEqual(contract.components.schemas.JobState.properties.state.enum);
  });

  it("names the token file variable and file", () => {
    expect(TOKEN_FILE_VARIABLE).toBe("ORGME_TOKEN_FILE");
    expect(TOKEN_FILE_NAME).toBe("token");
  });

  it("names the data folder variable of the pod apart from the OrgMe data root", () => {
    expect(SUBSYSTEM_DIR_VARIABLE).toBe("ORGME_SUBSYSTEM_DIR");
    expect(SUBSYSTEM_DIR_VARIABLE).not.toBe("ORGME_DATADIR");
  });

  it("names the certificate and the key of a subsystem in the pod inside its data folder", () => {
    expect(TLS_CERT_FILE).toBe("tls/cert.pem");
    expect(TLS_KEY_FILE).toBe("tls/key.pem");
  });

  it("gives each subsystem and OrgMe a port of its own", () => {
    const ports = [...Object.values(SUBSYSTEM_PORTS), ...Object.values(ORGME_PORTS)];
    expect(new Set(ports).size).toBe(ports.length);
    expect(SUBSYSTEM_PORTS).toEqual({
      odisee: 8080,
      erechnung: 8082,
      reelbox: 8787,
      bookmarks: 4173,
      foodie: 4174,
      emailtodisk: 8447,
      finance: 4176,
    });
  });

  it("gives the AI service a port of its own and lets OrgMe and each subsystem ask it", () => {
    const ports: number[] = [...Object.values(SUBSYSTEM_PORTS), ...Object.values(ORGME_PORTS)];
    expect(ports).not.toContain(AI_SERVICE.port);
    expect(Object.keys(SUBSYSTEM_PORTS)).not.toContain(AI_SERVICE.name);
    expect(AI_APPS).toEqual(["orgme", ...Object.keys(SUBSYSTEM_PORTS)]);
  });

  it("gives the login service a host and a port that no app has", () => {
    const ports: number[] = [...Object.values(SUBSYSTEM_PORTS), ...Object.values(ORGME_PORTS)];
    expect([...ports, AI_SERVICE.port]).not.toContain(LOGIN_SERVICE.port);
    expect(new URL(LOGIN_SERVICE.address).hostname).toBe("localhost");
    for (const address of [LOGIN_SERVICE.address, LOGIN_SERVICE.serverAddress])
      expect(new URL(address).port).toBe(String(LOGIN_SERVICE.port));
  });

  it("lets a sign-out reach an app within a minute, on the two paths of the sign-in", () => {
    expect(LOGIN_ANSWER_SECONDS).toBe(60);
    expect(LOGIN_PATHS).toEqual({ start: "/login", callback: "/login/callback" });
  });

  it("answers every error code of the AI service with a status of 400 or more", () => {
    for (const status of Object.values(AI_ERROR_STATUS)) expect(status).toBeGreaterThanOrEqual(400);
  });

  it("has the same most hits and items in TypeScript and in the OpenAPI file", () => {
    const schemas = contract.components.schemas;
    expect(MAX_SEARCH_HITS).toBe(schemas.SearchHits.properties.hits.maxItems);
    expect(MAX_TIMELINE_ITEMS).toBe(schemas.TimelineItems.properties.items.maxItems);
  });

  it("has the same limits of the linked persons in TypeScript and in the OpenAPI file", () => {
    const [id] = contract.paths["/persons"].get.parameters;
    expect(MAX_LINKED_PERSONS).toBe(
      contract.components.schemas.LinkedPersons.properties.persons.maxItems,
    );
    expect(MAX_PERSON_ID).toBe(id?.schema.maxLength);
  });

  it("has the most files of an export in TypeScript and in the OpenAPI file", () => {
    const schemas = contract.components.schemas;
    expect(MAX_EXPORT_FILES).toBe(schemas.ExportRecord.properties.files.maxItems);
    expect(MAX_EXPORT_FILES).toBe(schemas.ImportRequest.properties.files.maxItems);
  });

  it("lets a record name its origin and its transcripts, and requires neither", () => {
    const schemas = contract.components.schemas;
    const origin = { $ref: "#/components/schemas/RecordOrigin" };
    const importFile = schemas.ImportRequest.properties.files.items;
    for (const record of [schemas.ExportRecord, schemas.ImportRequest]) {
      expect(record.properties.origin).toEqual(origin);
      expect(record.required).not.toContain("origin");
    }
    for (const file of [schemas.ExportFile, importFile]) {
      expect(file.properties.transcriptOf.type).toBe("string");
      expect(file.required).not.toContain("transcriptOf");
    }
    expect(Object.keys(schemas.RecordOrigin.properties)).toEqual(["url", "author", "published"]);
    expect(schemas.RecordOrigin).not.toHaveProperty("required");
  });

  it("takes a day or a moment with an offset as the publication of a record", () => {
    const { published } = contract.components.schemas.RecordOrigin.properties;
    const pattern = new RegExp(published.pattern);
    for (const text of ["2026-03-01", "2026-03-01T08:00:00Z", "2026-03-01T08:00:00+01:00"]) {
      expect(text).toMatch(pattern);
    }
    for (const text of ["20260301", "2026-03-01T08:00:00", "yesterday"]) {
      expect(text).not.toMatch(pattern);
    }
  });

  it("accepts only a plain file name for export and import", () => {
    expect(isPlainFileName("Talk [x].mp4")).toBe(true);
    for (const name of ["", ".hidden", "a/b.mp4", "a\\b.mp4", "x\u0000y", "n".repeat(256)]) {
      expect(isPlainFileName(name)).toBe(false);
    }
  });
});
