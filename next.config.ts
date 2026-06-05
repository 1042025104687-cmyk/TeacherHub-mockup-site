import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Allow reading from the content directory at runtime
  serverExternalPackages: [],
  // Disable static export so API routes & fs writes work
  output: undefined,
};

export default nextConfig;
