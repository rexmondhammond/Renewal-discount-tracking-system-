/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: false, // the desk engine boots once into the DOM; double-mount would bind listeners twice
  poweredByHeader: false,
  serverExternalPackages: ["imapflow", "nodemailer", "mailparser"],
  env: { NEXT_PUBLIC_BUILD: (process.env.VERCEL_GIT_COMMIT_SHA || "dev").slice(0, 8) },
  async headers() {
    return [
      // desk.js/desk.css are requested with ?v=<commit>, so each deploy gets a fresh immutable URL
      { source: "/desk/:file(desk\\.js|desk\\.css)", headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }] },
      { source: "/brand/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }] },
      { source: "/desk/sample.json", headers: [{ key: "Cache-Control", value: "public, max-age=3600" }] },
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        ],
      },
    ];
  },
};
export default nextConfig;
