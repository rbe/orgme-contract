// Types of check.mjs for a consumer that compiles TypeScript without allowJs
// (docs/adr/ADR-0001.md rule 10). Keep them the same as the JSDoc of check.mjs.

/** One place where an OpenAPI file breaks a rule of the contract. */
export interface Finding {
  rule: number;
  where: string;
  text: string;
}

/** The findings of the OpenAPI document doc, rules 2, 3, 4, and 7. */
export function checkOpenApi(doc: Record<string, unknown>): Finding[];

/** One line for the finding f. */
export function formatFinding(f: Finding): string;
