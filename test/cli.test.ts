// id: ADR-0001
// Proves rule 10 of docs/adr/ADR-0001.md: the exit codes and the output of
// orgme-contract-check.
import { execFileSync } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const bin = join(import.meta.dirname, "..", "bin", "orgme-contract-check.mjs");
const contractFile = join(import.meta.dirname, "..", "src", "contract.openapi.json");

function run(args: string[]): { code: number; stdout: string; stderr: string } {
  try {
    const stdout = execFileSync(process.execPath, [bin, ...args], {
      encoding: "utf8",
      stdio: "pipe",
    });
    return { code: 0, stdout, stderr: "" };
  } catch (error) {
    const e = error as { status: number; stdout: string; stderr: string };
    return { code: e.status, stdout: e.stdout, stderr: e.stderr };
  }
}

function tempFile(content: string): string {
  const file = join(mkdtempSync(join(tmpdir(), "orgme-contract-")), "openapi.json");
  writeFileSync(file, content);
  return file;
}

describe("orgme-contract-check", () => {
  it("exits 0 for the contract file", () => {
    const result = run([contractFile]);
    expect(result.code).toBe(0);
    expect(result.stdout).toContain("follows contract version 1");
  });

  it("exits 1 and prints one line for each finding", () => {
    const result = run([tempFile(JSON.stringify({ openapi: "3.1.0", paths: {} }))]);
    expect(result.code).toBe(1);
    expect(result.stdout.trim().split("\n")).toEqual([
      "GET /health: is missing (ADR-0001 rule 2)",
      "components.securitySchemes: has no scheme of type http and scheme bearer (ADR-0001 rule 7)",
    ]);
  });

  it("exits 2 for a file that is not JSON", () => {
    const result = run([tempFile("not json")]);
    expect(result.code).toBe(2);
    expect(result.stderr).toContain("cannot read");
  });

  it("exits 2 without a file argument", () => {
    const result = run([]);
    expect(result.code).toBe(2);
    expect(result.stderr).toContain("usage");
  });
});
