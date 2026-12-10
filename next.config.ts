import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [{ source: "/", destination: "/login", permanent: false }]
  },
  cacheComponents: true,
  partialPrefetching: true,
  experimental: {
    // Auth guard berjalan client-side (token di localStorage), jadi halaman
    // terlindungi tidak pernah ter-render saat prerender. Validasi instant
    // implisit hanya jadi noise; segmen boleh opt-in eksplisit via `instant`.
    instantInsights: { validationLevel: "manual-warning" },
  },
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
