import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Build di VPS ringan (0.7.4): pemeriksaan TypeScript tidak
  // dijalankan saat `next build` — tahap itu pernah menghabiskan resource
  // VPS sampai SSH timeout. Keamanan tipe tidak hilang: `bun run typecheck`
  // wajib lolos di mesin pengembang sebelum push (lihat README).
  typescript: { ignoreBuildErrors: true },
  images: {
    // Allow images from any HTTPS source (for dynamic content from database)
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**",
      },
    ],
  },
};

export default nextConfig;
