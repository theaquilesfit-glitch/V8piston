import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: ["192.168.1.36", "http://192.168.1.36:3000"],
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
