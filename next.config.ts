import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["neo4j-driver", "falkordb"],
  turbopack: {
    root: process.cwd(),
  },
};

export default nextConfig;
