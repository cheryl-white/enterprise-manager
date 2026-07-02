import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // async redirects() {
  //   return [
  //     {
  //       source: "/",
  //       destination: "/routes/login", // ✅ 加 /
  //       permanent: false, // ✅ 开发时用 false，上线后改为 true
  //     },
  //   ];
  // },
};

export default nextConfig;
