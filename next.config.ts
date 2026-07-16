import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
  async redirects() {
    return [
      {
        source: "/applications",
        destination: "/testing/applications",
        permanent: false,
      },
      {
        source: "/applications/:id",
        destination: "/testing/applications/:id",
        permanent: false,
      },
    ];
  },
};

export default nextConfig;
