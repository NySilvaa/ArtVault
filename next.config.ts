import type { NextConfig } from "next";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  // o navegador só aplica este em HTTPS
  { key: "Strict-Transport-Security", value: "max-age=31536000" },
];

const nextConfig: NextConfig = {
  /* config options here */
  poweredByHeader: false,

  images: {
    remotePatterns: [{
      hostname: "http://localhost:3000/",
      pathname: "public/image/**"
  }]
  },
   experimental: {
    viewTransition: true, // mantenha só se for usado (item 5)
    serverActions: { bodySizeLimit: "10mb" }, // confira o limite da sua hospedagem (item 4)
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
