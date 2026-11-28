import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: [
    "localhost:3000",
    "127.0.0.1:3000",
    "*.agent37.app",
    "*.freebuff.site",
  ],
  experimental: {
    serverActions: {
      bodySizeLimit: "2mb",
      // Behind the preview proxy, the forwarded host differs from the browser
      // origin. Keep the origin check, but trust our own hosts explicitly.
      allowedOrigins: [
        "localhost:3000",
        "127.0.0.1:3000",
        "*.freebuff.site",
        "*.agent37.app",
      ],
    },
  },
};

export default nextConfig;
