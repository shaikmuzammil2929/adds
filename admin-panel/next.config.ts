import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: { unoptimized: true },
  ...(process.env.STATIC_EXPORT === "true" ? { output: "export" } : {}),
  ...(process.env.BASE_PATH ? { basePath: process.env.BASE_PATH } : {}),
};

export default nextConfig;
