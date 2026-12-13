#!/usr/bin/env node
// orgme-contract-check <file>: checks an OpenAPI file against the common
// contract (docs/adr/ADR-0001.md rule 10). Exit 0: the file follows the
// rules. Exit 1: one line for each finding. Exit 2: no file, or the file is
// not JSON.
import { readFile } from "node:fs/promises";
import { checkOpenApi, formatFinding } from "../src/check.mjs";

const file = process.argv[2];
if (!file) {
  console.error("usage: orgme-contract-check <shared/openapi.json>");
  process.exit(2);
}

let doc;
try {
  doc = JSON.parse(await readFile(file, "utf8"));
} catch (error) {
  console.error(
    `orgme-contract-check: cannot read ${file} as JSON: ${error instanceof Error ? error.message : String(error)}`,
  );
  process.exit(2);
}

const findings = checkOpenApi(doc);
for (const f of findings) console.log(formatFinding(f));
if (findings.length > 0) {
  console.error(`orgme-contract-check: ${file} breaks the contract in ${findings.length} places.`);
  process.exit(1);
}
const contract = JSON.parse(
  await readFile(new URL("../src/contract.openapi.json", import.meta.url), "utf8"),
);
console.log(`orgme-contract-check: ${file} follows contract version ${contract.info.version}.`);
