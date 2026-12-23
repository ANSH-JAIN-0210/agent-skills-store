import ts from "typescript-eslint";
export default [
  ...ts.configs.recommended,
  { ignores: ["**/out/**", "**/dist/**", "**/.next/**", "**/next-env.d.ts"] },
];
