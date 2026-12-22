/** @type {import('next').NextConfig} */
const nextConfig = {
  async rewrites() {
    const upstream = process.env.NEXT_PUBLIC_AUTH_URL || process.env.NEXT_PUBLIC_API_URL;
    const site = process.env.NEXT_PUBLIC_SITE_URL;
    if (!site?.startsWith("https://") || !upstream || upstream === site) return [];
    return [
      { source: "/api/auth/:path*", destination: new URL("/api/auth/:path*", upstream).href },
    ];
  },
};

export default nextConfig;
