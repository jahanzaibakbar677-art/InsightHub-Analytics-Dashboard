import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  eslint: {
    // Linting runs as its own step (`npm run lint` / `npm run verify`) so a
    // stylistic warning never blocks a production build.
    ignoreDuringBuilds: true,
  },
};

export default nextConfig;
