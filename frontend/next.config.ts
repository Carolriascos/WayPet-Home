
import type { NextConfig } from "next";

const backendUrl = process.env.WAYPET_API_URL
  ? new URL(process.env.WAYPET_API_URL)
  : null;

const nextConfig: NextConfig = {
  output: "standalone",

  images: {
    remotePatterns: [
      {
        protocol: "http",
        hostname: "localhost",
        port: "3000",
        pathname: "/uploads/**",
      },
      {
        protocol: "http",
        hostname: "backend",
        port: "3000",
        pathname: "/uploads/**",
      },
      ...(backendUrl
        ? [
            {
              protocol: backendUrl.protocol.replace(":", "") as
                | "http"
                | "https",
              hostname: backendUrl.hostname,
              port: backendUrl.port,
              pathname: "/uploads/**",
            },
          ]
        : []),
    ],
  },

  experimental: {
    serverActions: {
      bodySizeLimit: "6mb",
    },
  },
};

export default nextConfig;
