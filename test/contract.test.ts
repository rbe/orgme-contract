// id: ADR-0001
// Proves rules 1, 4, 5, 6, 8, and 12 of docs/adr/ADR-0001.md: the TypeScript
// constants match the ADR and the OpenAPI file.
import { describe, expect, it } from "vitest";
import contract from "../src/contract.openapi.json" with { type: "json" };
import {
  CONTRACT_VERSION,
  JOB_STATES,
  ORGME_PORTS,
  SUBSYSTEM_DIR_VARIABLE,
  SUBSYSTEM_PORTS,
  TLS_CERT_FILE,
  TLS_KEY_FILE,
  TOKEN_FILE_NAME,
  TOKEN_FILE_VARIABLE,
} from "../src/index.ts";

describe("contract constants", () => {
  it("has contract version 3 in TypeScript and in the OpenAPI file", () => {
    expect(CONTRACT_VERSION).toBe(3);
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
      odisee26: 8080,
      erechnung: 8082,
      reelbox: 8787,
      dashboard: 4173,
      ernaehrung: 4174,
      emailtodisk: 8766,
    });
  });
});
