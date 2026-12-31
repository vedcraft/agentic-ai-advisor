import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["neo4j-driver", "falkordb"],
  async redirects() {
    return [
      {
        source: "/dark-factory/:path*",
        destination: "/software-ai-factory/:path*",
        permanent: true,
      },
    ];
  },
  async rewrites() {
    // Forward legacy API clients without redirecting POST bodies or streams.
    return [
      {
        source: "/api/dark-factory/:path*",
        destination: "/api/software-ai-factory/:path*",
      },
    ];
  },
  turbopack: {
    root: process.cwd(),
  },
};

export default nextConfig;
