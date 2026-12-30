import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  images: {
    // Serve static and external images directly on Cloudflare Workers without native sharp optimization.
    unoptimized: true,
  },
  async redirects() {
    return [
      {
        source: "/p/:slug/medicine-stock",
        destination: "/:slug/medicine-stock",
        permanent: true,
      },
      {
        source: "/p/:slug",
        destination: "/:slug",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
