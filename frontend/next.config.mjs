/** @type {import('next').NextConfig} */
const nextConfig = {
  /* config options here */ output: "standalone",
    async rewrites() {
      return [
        { source: "/api/:path*", destination: "http://app:3000/admin/:path*" },
      ];
    },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
