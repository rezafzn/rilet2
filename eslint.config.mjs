import js from "@eslint/js";
import tseslint from "typescript-eslint";

export default tseslint.config(
  {
    ignores: ["dist/**", "exp/**", "node_modules/**", ".codegraph/**"]
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ["src/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["**/exp/**", "../exp/**", "../../exp/**", "exp/**"],
              message: "Production code in src/ must not import from exp/."
            }
          ]
        }
      ]
    }
  },
  {
    files: ["src/compiler/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["**/exp/**", "../exp/**", "../../exp/**", "exp/**"],
              message: "Production code in src/ must not import from exp/."
            },
            {
              group: ["**/editor/**", "../editor/**", "../../editor/**", "react", "react-dom"],
              message: "src/compiler/ must not depend on src/editor/ or React."
            }
          ]
        }
      ]
    }
  },
  {
    files: ["scripts/**/*.mjs"],
    languageOptions: {
      globals: {
        console: "readonly",
        process: "readonly",
        URL: "readonly",
        fetch: "readonly",
        AbortSignal: "readonly",
        Buffer: "readonly",
        Uint8Array: "readonly"
      }
    }
  }
);
