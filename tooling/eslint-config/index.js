import tsPlugin from "@typescript-eslint/eslint-plugin";
import tsParser from "@typescript-eslint/parser";

/** @type {import("eslint").Linter.Config[]} */
export const base = [
  {
    ignores: ["dist/**", "node_modules/**", "*.config.js", "*.config.ts"]
  },
  {
    files: ["**/*.ts", "**/*.tsx"],
    languageOptions: {
      parser: tsParser,
      parserOptions: {
        ecmaVersion: "latest",
        sourceType: "module"
      }
    },
    plugins: {
      "@typescript-eslint": tsPlugin
    },
    rules: {
      "no-console": "warn",
      "@typescript-eslint/consistent-type-imports": "error"
    }
  }
];

/** @type {import("eslint").Linter.Config[]} */
export const react = [
  ...base,
  {
    files: ["**/*.tsx"],
    rules: {
      "react-refresh/only-export-components": "off"
    }
  }
];
