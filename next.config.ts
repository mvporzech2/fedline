import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // fonts read at runtime by the link-preview images
  outputFileTracingIncludes: {
    "/[slug]/opengraph-image": ["./assets/og/**", "./public/logo-256.png"],
    "/e/[slug]/opengraph-image": ["./assets/og/**", "./public/logo-256.png"],
  },
};

export default nextConfig;
