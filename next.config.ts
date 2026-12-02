import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    // Wallet libraries mention node-only modules on code paths the browser never runs.
    resolveAlias: {
      fs: { browser: "./src/lib/client/empty.ts" },
      os: { browser: "./src/lib/client/empty.ts" },
      path: { browser: "./src/lib/client/empty.ts" },
    },
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
