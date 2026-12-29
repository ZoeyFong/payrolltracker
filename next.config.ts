import type { NextConfig } from "next";

// GitHub Pages 项目页部署在 /<repo> 子路径下，构建时通过环境变量注入
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

const nextConfig: NextConfig = {
  output: "export",
  basePath,
};

export default nextConfig;
