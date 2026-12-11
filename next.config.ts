import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  // The database driver and image library run on the server only.
  serverExternalPackages: ["mysql2", "sharp"],
  images: {
    // Pictures staff upload in the back office live on the image CDN (see src/lib/media-ref.ts).
    remotePatterns: [new URL("https://res.cloudinary.com/**")],
  },
  experimental: {
    // Transfer slips are photos: up to 8 MB before the server shrinks them.
    serverActions: { bodySizeLimit: "10mb" },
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
