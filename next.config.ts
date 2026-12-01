import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // O banco local (PGlite) traz arquivos próprios e precisa ser carregado como está,
  // sem passar pelo empacotador do Next.js.
  serverExternalPackages: ["@electric-sql/pglite"],
  // O app não usa fotos. Desligar a otimização de imagens evita que o Next.js carregue a
  // biblioteca "sharp", cujo arquivo nativo pode ser bloqueado pela segurança do Windows.
  images: { unoptimized: true },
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
  // Cabeçalhos de segurança (recomendados pelo guia de PWA do Next.js).
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        ],
      },
      {
        // O ajudante offline nunca pode ficar guardado em cache, senão as atualizações não chegam.
        source: "/sw.js",
        headers: [
          { key: "Content-Type", value: "application/javascript; charset=utf-8" },
          { key: "Cache-Control", value: "no-cache, no-store, must-revalidate" },
          { key: "Content-Security-Policy", value: "default-src 'self'; script-src 'self'" },
        ],
      },
    ];
  },
};

export default nextConfig;
