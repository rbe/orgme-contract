// ESLint is the one linter. This is the flat config.
import js from "@eslint/js";
import globals from "globals";
import tseslint from "typescript-eslint";

export default tseslint.config(
  { ignores: [".claude/", "apm_modules/", "build/", "coverage/", "dist/", "docs/"] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  { languageOptions: { globals: { ...globals.node } } },
  {
    files: ["src/check.mjs"],
    rules: { "@typescript-eslint/no-explicit-any": "off" },
  },
);
