import type { NextConfig } from "next";

// Site estático para o GitHub Pages, servido na raiz do domínio (sem basePath).
const nextConfig: NextConfig = {
  output: "export",
  images: { unoptimized: true },
  trailingSlash: true,
  poweredByHeader: false,
};

export default nextConfig;
