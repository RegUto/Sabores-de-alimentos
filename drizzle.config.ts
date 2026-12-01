import { defineConfig } from "drizzle-kit";

export default defineConfig({
  dialect: "postgresql",
  schema: "./src/dados/schema.ts",
  out: "./drizzle",
});
