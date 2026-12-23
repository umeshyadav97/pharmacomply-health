import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  images: {
    // Serve static and external images directly on Cloudflare Workers without native sharp optimization.
    unoptimized: true,
  },
};

export default nextConfig;
