// ESLint covers plain JS/MJS config and script files using built-in rules.
// TypeScript & TSX linting runs via `npm run lint` (`tsc --noEmit`) and `npm run biome-lint` (`@biomejs/biome`).
export default [
  {
    ignores: [".next/**", "out/**", "build/**", "dist/**", "node_modules/**"],
  },
  {
    files: ["*.{js,mjs,cjs}", "scripts/**/*.{js,mjs,cjs}"],
    languageOptions: {
      ecmaVersion: "latest",
      sourceType: "module",
      globals: {
        process: "readonly",
        console: "readonly",
        URL: "readonly",
      },
    },
    rules: {
      "no-const-assign": "error",
      "no-dupe-keys": "error",
      "no-unreachable": "error",
      "no-unused-vars": ["error", { argsIgnorePattern: "^_" }],
      eqeqeq: ["error", "always"],
    },
  },
];
