import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // O banco local (PGlite) traz arquivos próprios e precisa ser carregado como está,
  // sem passar pelo empacotador do Next.js.
  serverExternalPackages: ["@electric-sql/pglite"],
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
