import ts from "typescript-eslint";
export default [
  ...ts.configs.recommended,
  { ignores: ["**/dist/**", "**/.next/**", "**/next-env.d.ts"] },
];
