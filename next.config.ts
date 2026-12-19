import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

const nextConfig: NextConfig = {
  images: {
    // WebP-first: small catalogue; AVIF on-demand encoding was slowing cold image hits.
    formats: ["image/webp"],
  },
  // Keep designs/ and prompts/ outside the public bundle.
  turbopack: {},
  allowedDevOrigins: ["127.0.0.1", "localhost"],
};

export default withNextIntl(nextConfig);
