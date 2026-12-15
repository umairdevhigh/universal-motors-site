/** @type {import('next').NextConfig} */
const nextConfig = {
  // Report p.10/15: one trailing-slash style. Every URL ends with "/"; the other form 308s to it.
  trailingSlash: true,
  // Trailing-slash and case redirects are issued as 301 by middleware.ts (report asks for 301s).
  skipTrailingSlashRedirect: true,
  // Keep middleware Location headers exactly as written (otherwise NextURL re-formats the slash).
  skipMiddlewareUrlNormalize: true,
  poweredByHeader: false,
  reactStrictMode: true,
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          // Pre-launch: noindex on every response (pages, sitemaps, API, redirects). Set NEXT_PUBLIC_NOINDEX=0 to lift.
          ...(process.env.NEXT_PUBLIC_NOINDEX !== '0' ? [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }] : [])
        ]
      }
    ];
  }
};
export default nextConfig;
