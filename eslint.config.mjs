import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import prettier from "eslint-config-prettier/flat";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Desliga regras de estilo que brigariam com o Prettier (ele cuida da formatação).
  prettier,
  globalIgnores([".next/**", "out/**", "build/**", "next-env.d.ts", "dados-locais/**"]),
]);

export default eslintConfig;
