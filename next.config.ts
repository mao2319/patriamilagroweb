import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  // Build WebGL de Unity (public/unity/Build): comprimido con Brotli y sin
  // descompresión de respaldo, así que el navegador necesita estos encabezados.
  async headers() {
    const build = "/unity/Build/firme";
    const brotli = (suffix: string, type: string) => ({
      source: `${build}${suffix}`,
      headers: [
        { key: "Content-Encoding", value: "br" },
        { key: "Content-Type", value: type },
        { key: "Cache-Control", value: "public, max-age=3600, must-revalidate" },
      ],
    });
    // Con la huella de la build en la dirección (?v=…, ver unityBuildVersion) el
    // archivo no cambia: se guarda un mes. Va de último para mandar sobre lo de arriba.
    const versioned = {
      source: "/unity/Build/:file*",
      has: [{ type: "query" as const, key: "v" }],
      headers: [{ key: "Cache-Control", value: "public, max-age=2592000, immutable" }],
    };
    return [
      brotli(".wasm.br", "application/wasm"),
      brotli(".framework.js.br", "application/javascript"),
      brotli(".data.br", "application/octet-stream"),
      {
        source: `${build}.loader.js`,
        headers: [{ key: "Cache-Control", value: "public, max-age=3600, must-revalidate" }],
      },
      versioned,
    ];
  },
  // El dominio del juego es patriamilagrogame.com: quien entra por la dirección
  // de Vercel (o por www) pasa al dominio, con la misma ruta (/jugar, /admin…).
  async redirects() {
    return ["patriamilagroweb.vercel.app", "www.patriamilagrogame.com"].map((host) => ({
      source: "/:path*",
      has: [{ type: "host" as const, value: host }],
      destination: "https://patriamilagrogame.com/:path*",
      permanent: true,
    }));
  },
  // /admin sube fotos de misiones (hasta 4 MB) con una Server Action.
  experimental: {
    serverActions: { bodySizeLimit: "4.5mb" },
    // Hay un layout raíz por idioma (app/(es) y app/(en)): la página 404 de todo
    // el sitio va aparte, en app/global-not-found.tsx.
    globalNotFound: true,
  },
  // Fotos de misiones y portada subidas en /admin (Blob del proyecto).
  images: {
    remotePatterns: [{ protocol: "https", hostname: "*.public.blob.vercel-storage.com", pathname: "/**" }],
  },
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
